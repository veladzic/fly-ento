import os
p = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'site', 'builder', 'index.html')
s = open(p, encoding='utf8').read()
def rep(a, b):
    global s
    assert a in s, 'fehlt: ' + a[:70]
    s = s.replace(a, b, 1)

# Einbettungsmodus: eigene Marke ausblenden, Seite füllt den Rahmen
rep('<div style="display:flex;align-items:center;gap:11px;cursor:pointer" onClick="{{ goHome }}">',
    '<div class="ff-brand" style="display:flex;align-items:center;gap:11px;cursor:pointer" onClick="{{ goHome }}">')
rep("  button { font-family: inherit; }",
    "  button { font-family: inherit; }\n  .embed .ff-brand { display: none !important; }\n  .embed body { background: #0b0d0f; }")

# Muster per Name oder Kennung öffnen (URL ?fly=… oder Nachricht der Seite)
rep("    this.setState(patch);\n  }\n  persistScratch(build)",
    """    const sp = new URLSearchParams(location.search);
    if (sp.get('embed')) document.documentElement.classList.add('embed');
    this._openByQuery = (q) => {
      q = String(q || '').toLowerCase().trim(); if (!q) return false;
      const f = this.FLIES.find(x => x.id.toLowerCase() === q) || this.FLIES.find(x => x.name.toLowerCase() === q) || this.FLIES.find(x => x.name.toLowerCase().includes(q));
      if (f) this.setState({ screen:'builder', activeFlyId:f.id, build:this.cloneBuild(f), showResult:false, navOpen:false });
      return !!f;
    };
    if (!this._onMsg) { this._onMsg = (ev) => { const d = ev.data; if (ev.origin === location.origin && d && d.type === 'flyento:open') this._openByQuery(d.q); }; window.addEventListener('message', this._onMsg); }
    this.setState(patch, () => { if (sp.get('fly')) this._openByQuery(sp.get('fly')); });
  }
  persistScratch(build)""")
rep("componentWillUnmount(){ this.teardown3D();", "componentWillUnmount(){ this.teardown3D(); if(this._onMsg){ window.removeEventListener('message',this._onMsg); this._onMsg=null; }")
open(p, 'w', encoding='utf8').write(s)
print('ok')
