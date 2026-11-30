import os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
def rd(p): return open(os.path.join(R, p), encoding='utf8').read()
def wr(p, s): open(os.path.join(R, p), 'w', encoding='utf8').write(s)
def rep(s, a, b):
    assert a in s, 'fehlt: ' + a[:70]
    return s.replace(a, b, 1)

f = rd('site/features.js')
f = rep(f, '''  const WARM_LAND = new Set(["caelifera", "cicadidae", "tettigonia", "gryllus", "isoptera"]);''',
'''  const WARM_LAND = new Set(["caelifera", "cicadidae", "tettigonia", "gryllus", "isoptera"]);
  /* Bedeutung für den Fliegenfischer: Kerngruppen bevorzugen, selten befischte Gruppen dämpfen */
  const CORE = new Set(["baetidae", "ephemerellidae", "heptageniidae", "ephemeridae", "leptophlebiidae", "limnephilidae", "hydropsychidae", "brachycentridae", "perlidae", "perlodidae", "midge_larva", "midge_pupa", "midge_adult", "gammarus", "lasius", "caelifera"]);
  const REL = {gryllus: .5, isoptera: .5, cicadidae: .6, pentatomidae: .6, araneae: .6, geometridae: .7, operophtera: .8, moth: .8, chrysomelidae: .7, cantharidae: .7, muscidae: .7, cercopidae: .8, cicadellidae: .7, dytiscidae: .8, notonectidae: .8, corixidae: .8, snail: .7, aphididae: .8, vespula: .7, apis: .8, syrphidae: .8, chaoboridae: .8, asellus: .8};''')
f = rep(f, '''    if (["caenidae", "leptohyphidae", "hydroptilidae"].includes(g.id)) { if (t >= 14) s += 2; else if (t < 9) s -= 2; }''',
'''    if (["caenidae", "leptohyphidae"].includes(g.id)) { if (t >= 14) s += 2; else if (t < 9) s -= 2; }
    if (g.id === "hydroptilidae" && t < 9) s -= 2;
    if (CORE.has(g.id) && season >= 2) s += 2;''')
f = rep(f, '''    if (f.r.value) { const geo = g.geo[f.r.value]; if (!geo) return null; s *= geo / 3; if (geo === 3) why.push(["Region", "Schwerpunkt"]); }
    return s > 0 ? {g, s, why} : null;''',
'''    const reg = f.r.value || "EU", geo = g.geo[reg];    /* ohne Auswahl gilt Europa */
    if (!geo) return null; s *= geo / 3; if (f.r.value && geo === 3) why.push(["Region", "Schwerpunkt"]);
    s *= REL[g.id] || 1;
    return s > 0 ? {g, s, why} : null;''')
wr('site/features.js', f)

h = rd('site/features.js')
h = rep(h, '`<option value="">egal / Mitteleuropa</option>`', '`<option value="">Europa (Standard)</option>`')
wr('site/features.js', h)

d = rd('site/data_extra.js') if False else None
dd = rd('site/data.js')
import re
m = re.search(r'gryllus[^\n]*', dd)
print(m.group(0)[:200] if m else 'gryllus nicht in data.js')
