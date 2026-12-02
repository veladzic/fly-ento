import os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
def rd(p): return open(os.path.join(R, p), encoding='utf8').read()
def wr(p, s): open(os.path.join(R, p), 'w', encoding='utf8').write(s)
def rep(s, a, b):
    assert a in s, 'fehlt: ' + a[:70]
    return s.replace(a, b, 1)

# Menü
a = rd('site/app.js')
a = rep(a, '["atlas", "Muster-Atlas"], ', '["atlas", "Muster-Atlas"], ["builder", "Fliegen bauen"], ')
a = rep(a, 'Binderezepte, deine Fliegenbox, das Fangbuch und die Starter-Box.', 'Binderezepte, Muster-Atlas, Fliegen-Baukasten mit 2D/3D-Vorschau, deine Box und das Fangbuch.')
wr('site/app.js', a)

h = rd('site/index.html')
h = rep(h, '<section class="panel-sec hidden" id="tab-atlas" role="tabpanel"></section>', '<section class="panel-sec hidden" id="tab-atlas" role="tabpanel"></section>\n<section class="panel-sec hidden" id="tab-builder" role="tabpanel"></section>')
wr('site/index.html', h)

# neu.js: Atlas verknüpfen, Baukasten laden
n = rd('site/neu.js')
ids = {"Pheasant Tail": "ptn", "Prince Nymph": "prince", "Copper John": "copperjohn", "Zebra Midge": "zebra", "Perdigon": "perdigon", "Frenchie": "frenchie", "Czech Nymph": "czech", "Flohkrebs (Scud)": "scud", "Damselfly Nymph": "damsel", "San Juan Worm": "sanjuan", "Partridge & Orange": "partridgeorange", "Klinkhamer": "klinkhammer", "RS2": "rs2", "Adams": "adams_std", "Parachute Adams": "adams", "Rusty Spinner": "rustyspinner", "Light Cahill": "cahill", "Elk Hair Caddis": "caddis", "Goddard Caddis": "goddard", "Stimulator": "stimulator", "Royal Wulff": "wulff", "Humpy": "humpy", "Foam Beetle": "beetle", "Woolly Bugger": "woolly", "Muddler Minnow": "muddler", "BWO Comparadun": "comparadun"}
for name, bid in ids.items():
    key = '["' + name.replace('’', '’') + '", '
    i = n.find(key)
    assert i >= 0, name
    j = n.find('\n', i)
    line = n[i:j]
    assert line.rstrip().endswith('],') or line.rstrip().endswith(']'), line[-20:]
    end = line.rstrip()
    comma = end.endswith(',')
    core = end[:-1] if comma else end
    assert core.endswith(']')
    core = core[:-1] + ', "' + bid + '"]'
    n = n[:i] + core + (',' if comma else '') + n[j:]

n = rep(n, '''${p[6] ? ` <button type="button" class="pill" data-rec="${p[6]}">Rezept</button>` : ""}''',
        '''${p[6] ? ` <button type="button" class="pill" data-rec="${p[6]}">Rezept</button>` : ""}${p[7] ? ` <button type="button" class="pill" data-bfly="${p[7]}">Im Baukasten</button>` : ""}''')
n = rep(n, '''  openDelegate($("#tab-atlas")); drawAtlas();''', '''  openDelegate($("#tab-atlas")); drawAtlas();
  $("#tab-atlas").addEventListener("click", e => { const b = e.target.closest("[data-bfly]"); if (b) openBuilder(b.dataset.bfly); });

  /* ---------- Fliegen-Baukasten (eingebettet) ---------- */
  let bframe = null;
  function loadBuilder(fly) {
    const host = $("#tab-builder");
    if (!host.dataset.ready) {
      host.dataset.ready = "1";
      if (location.protocol === "file:") {
        host.innerHTML = `<div class="page-head"><h2>Fliegen bauen</h2><p>Der Baukasten braucht die Web-Version der Seite und läuft nicht aus der Einzeldatei. Öffne die Seite im Browser über ihre Internetadresse.</p></div>`;
        return;
      }
      host.innerHTML = `<div class="page-head"><h2>Fliegen bauen</h2><p>Setze eine Fliege Komponente für Komponente zusammen: Material, Farbe, Größe, Beschwerung, mit 2D- und 3D-Vorschau, Bindeanleitung und Einkaufsliste. Über 100 Muster zum Anpassen. Der Baukasten läuft auch offline, sobald du die Seite gespeichert hast.</p></div>
        <div class="bframe-wrap"><iframe id="bframe" class="bframe" title="Fliegen-Baukasten" src="builder/index.html?embed=1${fly ? "&fly=" + encodeURIComponent(fly) : ""}"></iframe></div>`;
      bframe = $("#bframe"); return;
    }
    if (fly && bframe) bframe.contentWindow.postMessage({type: "flyento:open", q: fly}, location.origin);
  }
  function openBuilder(fly) { const first = !$("#tab-builder").dataset.ready; showTab("builder"); if (!first) loadBuilder(fly); else if (fly) { $("#bframe") && $("#bframe").remove(); $("#tab-builder").dataset.ready = ""; loadBuilder(fly); } }
  const prevOnTab = window.onTab;
  window.onTab = id => { if (prevOnTab) prevOnTab(id); if (id === "builder") loadBuilder(); };''')
wr('site/neu.js', n)

c = rd('site/style.css')
c += '''
/* ---------- Fliegen-Baukasten (eingebettet) ---------- */
.bframe-wrap{border:1px solid var(--border);border-radius:16px;overflow:hidden;background:#0b0d0f}
.bframe{display:block;width:100%;height:max(620px,calc(100vh - var(--hh,64px) - 190px));border:0;background:#0b0d0f}
@media(max-width:700px){.bframe{height:max(560px,calc(100vh - var(--hh,64px) - 220px))}}
'''
wr('site/style.css', c)

s = rd('site/sw.js')
s = rep(s, '"builder/lib/OrbitControls.js"]', '"builder/lib/OrbitControls.js", "builder/lib/react.production.min.js", "builder/lib/react-dom.production.min.js", "builder/lib/babel.min.js"]')
wr('site/sw.js', s)
print('ok')
