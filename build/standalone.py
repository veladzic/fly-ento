"""Baut die ganze Seite in eine einzelne HTML-Datei (../Entomologie_Fliegenfischer.html).

Skripte und ihre Reihenfolge kommen aus site/index.html, neue Dateien sind also von selbst dabei.
Fotos, Fliegen- und Knotenbilder, Schriften und die nachgeladenen 3D-Skripte werden eingebettet; bricht ab, wenn etwas davon fehlt."""
import base64, json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
S = os.path.join(HERE, '..', 'site')
OUT = os.path.join(HERE, '..', 'Entomologie_Fliegenfischer.html')


def text(f):
    return open(os.path.join(S, f), encoding='utf8').read()


def data_uri(f, mime):
    return 'data:' + mime + ';base64,' + base64.b64encode(open(os.path.join(S, f), 'rb').read()).decode()


def swap(s, old, new, where):
    if s.count(old) != 1:
        sys.exit(f'{where}: Stelle {s.count(old)}-mal statt einmal gefunden: {old}')
    return s.replace(old, new)


def in_script(code):
    """Zeichenfolgen, die einen <script>-Block beenden oder umschalten würden"""
    if re.search(r'</script|<!--', code, re.I):
        sys.exit('Skript enthält </script oder <!--, das geht nicht in einem <script>-Block')
    return code


def js_json(x):
    return json.dumps(x, ensure_ascii=False, separators=(',', ':')).replace('<', '\\u003c')


html = text('index.html')
# Hier sind alle Skripte gleich da: das Nachladen (<template id="later"> samt Vorladen) und die Abfrage für die englischen Texte entfallen
html, n = re.subn(r'<template id="later">(.*?)</template>\s*<script>.*?</script>', lambda m: re.sub(r' data-\w="[^"]*"', '', m[1]), html, flags=re.S)
late, html = re.search(r'<!-- Beim Start laufen.*?(?=<script src="i18n\.js)', html, re.S)[0], re.sub(r'<!-- Beim Start laufen.*?(?=<script src="i18n\.js)', '', html, flags=re.S)
html, m2 = re.subn(r"<script>/\* Englische Texte[^\n]*document\.write\('(.*?)'\);</script>", lambda m: m[1].replace('<\\/script>', '</script>'), html)
if n != 1 or m2 != 1:
    sys.exit('index.html: Aufbau zum Nachladen nicht gefunden')
html = html.replace('</body>', '\n'.join(re.findall(r'<script src=[^\n]*</script>', late)) + '\n</body>')

# Fotos: alle aus site/fotos, viele Namen (st_, ty_, gear_) entstehen erst im Code
img = {f: data_uri('fotos/' + f, 'image/webp' if f.endswith('.webp') else 'image/jpeg') for f in sorted(os.listdir(os.path.join(S, 'fotos'))) if f.endswith(('.jpg', '.webp'))}
# Fliegenbilder des Baukastens
fly = {f: data_uri('fliegen/' + f, 'image/webp') for f in sorted(os.listdir(os.path.join(S, 'fliegen'))) if f.endswith('.webp')}
# Vorschaubilder der Knoten
knot = {f: data_uri('knoten/' + f, 'image/webp') for f in sorted(os.listdir(os.path.join(S, 'knoten'))) if f.endswith('.webp')}
if not fly or not knot:
    sys.exit('site/fliegen oder site/knoten ist leer')

# Skripte, die die Seite erst bei Bedarf nachlädt
scripts = re.findall(r'<script src="([^"?]+)(?:\?v=\w+)?"></script>', html)
lazy = sorted({m for f in scripts for m in re.findall(r'loadScript\("([^"?]+)\?v=', text(f))})
missing = [f for f in scripts + lazy if not os.path.exists(os.path.join(S, f))]
if missing or not scripts or not lazy:
    sys.exit('Skripte fehlen: ' + (', '.join(missing) or 'keine in index.html gefunden'))
lib = {f: text(f) for f in lazy}


def script(m):
    f = m.group(1)
    code = text(f)
    if f == 'app.js':
        code = swap(code, 'const photo = f => "fotos/" + f;', 'const photo = f => __IMG[f] || "";', f)
        code = swap(code, 'window.flySrc = f => "fliegen/" + f;', 'window.flySrc = f => __FLY[f] || "";', f)
        code = swap(code, 'function loadScript(src) { return new Promise((res, rej) => { const s = document.createElement("script");',
                    'function loadScript(src) { return new Promise((res, rej) => { const s = document.createElement("script"), own = __LIB[src.split("?")[0]];'
                    ' if (own) { s.textContent = own; document.head.appendChild(s); return res(); }', f)
    if f == 'knots.js':
        code = swap(code, 'const knotPic = f => "knoten/" + f;', 'const knotPic = f => __KNOT[f] || "";', f)
    return '<script>\n' + in_script(code) + '\n</script>'


# Jede Datei bleibt ein eigener Block: in einem gemeinsamen würden Abfragen wie typeof KNOTS vor der Zeile mit const abbrechen
body = re.sub(r'<script src="([^"?]+)(?:\?v=\w+)?"></script>', script, html)
first = body.index('<script>')
pre = '<script>\nconst __IMG=' + js_json(img) + ';\nconst __FLY=' + js_json(fly) + ';\nconst __KNOT=' + js_json(knot) + ';\nconst __LIB=' + js_json(lib) + ';\n</script>\n'
body = body[:first] + pre + body[first:]

css = re.sub(r'url\((fonts/[^)]+\.woff2)\)', lambda m: 'url(' + data_uri(m.group(1), 'font/woff2') + ')', text('style.css'))
body, n = re.subn(r'<link rel="stylesheet" href="style\.css(?:\?v=\w+)?">', lambda m: '<style>\n' + css + '\n</style>', body)
if n != 1:
    sys.exit('style.css nicht in index.html gefunden')
body = re.sub(r'<link rel="manifest"[^>]*>\s*', '', body)
body = re.sub(r'href="(icon-\d+\.png)"', lambda m: 'href="' + data_uri(m.group(1), 'image/png') + '"', body)

rest = re.findall(r'<(?:script|link|img)[^>]*(?:src|href)="(?!data:|https?:|#)[^"]+"', body.split('<script>')[0] + body.rsplit('</script>', 1)[1])
if rest:
    sys.exit('Noch externe Verweise: ' + ', '.join(rest))

open(OUT, 'w', encoding='utf8', newline='\n').write(body)
print(len(scripts), 'Skripte,', len(lazy), 'nachgeladene,', len(img), 'Fotos,', len(fly), 'Fliegenbilder,', len(knot), 'Knotenbilder,', os.path.getsize(OUT) // 1024, 'KB')
