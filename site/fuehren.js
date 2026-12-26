"use strict";
/* Zwei Seiten unter „Techniken“: „Streamer führen“ (#tab-strip) und „Anhieb, Drill & Landung“ (#tab-drill).
   Oben der Angler am Fluss (cast3d.js: Rute, Schnurhand, kleines Bild von oben), darunter dieselbe Szene unter Wasser (uw.js). Beide laufen nach einer Uhr (kit).
   Blick auf den Angler vom Fluss aus: So sieht man Rutenhand und Schnurhand, und stromab ist in beiden Bildern rechts.
   Maße der Angler-Szene: x aus Sicht des Anglers nach rechts (= stromauf), y quer über den Fluss, z Höhe, in Metern; Angler bei 0, 0.
   Wege der Fliege sind mit x stromab angegeben, mir() dreht sie um.
   Quellen stehen nicht auf der Seite, sie gehen an das Quellen-Verzeichnis (Ressourcen) */
(function handlingPages() {
  if (!window.UWK) return;
  const E = esc, VER = UWK.VER, {stage, hunt, PAUSE, cut} = UWK, PI = Math.PI, RAD = PI / 180;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), mix = (a, b, u) => a + (b - a) * u, ease = u => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); }, mix3 = (a, b, u) => a.map((v, i) => mix(v, b[i], u));
  const ramp = (t, a, b) => ease((t - a) / (b - a)), bump = (t, a, b) => t <= a || t >= b ? 0 : Math.sin(PI * (t - a) / (b - a)) ** 2;
  const RM = matchMedia("(prefers-reduced-motion: reduce)");

  const mir = p => [-p[0], p[1], p[2]];
  /* ---------- Angler: Haltung aus Richtung und Höhe der Rute ----------
     az = Richtung (0 = quer über den Fluss, + stromab), el = Höhe der Rute, u = Schnurhand (0 = an der Rutenhand, 1 = an der Hüfte), o.pull = Punkt, der die Rute biegt, o.bend = wie stark */
  function pose(az, el, u, o) {
    o = o || {}; az = -az; const f = o.face == null ? clamp(az * .72, -1.25, 1.1) : -o.face, c = Math.cos(f), s = Math.sin(f), w = o.wade == null ? .38 : o.wade, at = o.at || [0, 0], loc = (r, v, z) => [r * c + v * s + at[0], v * c - r * s + at[1], z - w], ce = Math.cos(el);
    const d = [Math.sin(az) * ce, Math.cos(az) * ce, Math.sin(el)], h = o.hand ? loc(...o.hand) : loc(.20, .36, 1.12 + .22 * Math.max(0, d[2])), L = 2.7, b = o.bend || 0; let tip = h.map((v, i) => v + L * d[i]);
    if (b && o.pull) { const q = mir(o.pull).map((v, i) => v - tip[i]), l = Math.hypot(...q) || 1; tip = tip.map((v, i) => v + q[i] / l * L * .52 * b); const k = tip.map((v, i) => v - h[i]), m = Math.hypot(...k), n = L * (1 - .10 * b); if (m > n) tip = h.map((v, i) => v + k[i] / m * n); }
    return {hand: h, d, tip, c: h.map((v, i) => v + d[i] * L * mix(.55, .66, b)), face: f, at, wade: w, lh: mix3(loc(.05, .40, 1.08 + .16 * Math.max(0, d[2])), loc(-.40, .04, .94), u), slack: o.slack || 0};
  }
  /* Schnur von der Spitze zur Fliege F: legt sich aufs Wasser (sl = locker 1 bis straff 0), belly = Bogen quer zur Schnur (+ = stromab) */
  function lay(tip, F, sl, belly, air) {
    F = mir(F); belly = -(belly || 0);
    const n = [F[1] - tip[1], tip[0] - F[0]], l = Math.hypot(...n) || 1;
    return [.14, .36, .62, .84].map((u, i) => { const p = mix3(tip, F, u), b = belly * Math.sin(PI * u); p[0] += n[0] / l * b; p[1] += n[1] / l * b; const flat = i === 3 ? Math.min(.0, F[2] * .4) : .02; if (!air) p[2] = mix(p[2], flat, sl * [.72, .95, 1, 1][i]); else p[2] = mix(p[2], flat, sl) + air * [.25, .6, .8, .5][i]; return p; }).concat([F]);
  }

  /* ---------- Uhr und beide Bilder ----------
     o: {host, a: Rahmen des Anglers, u: Rahmen unter Wasser, P(): Länge, cast(): Szene für cast3d, rod(tau), line(tau), frame(v, t, dt, tau), tick(tau)} */
  const N3 = {ziel: T("Fisch", "Fish"), str: T("Strömung", "Current"), anker: "", dl: "", box: ""};
  let job3 = null;
  const scripts3 = () => job3 || (job3 = loadThree(VER).then(() => window.PERSON || loadScript("person3d.js?v=" + VER)).then(() => PERSON.ready("none")).then(() => window.CAST3D || loadScript("cast3d.js?v=" + VER)).then(() => { if (!CAST3D.supported()) throw noWebGL(); }).catch(e => { job3 = null; throw e; }));
  function kit(o) {
    const K = {t: 0, w: 0, run: !RM.matches, S: null, A: null, view: "nah"}, box = o.a.querySelector(".cs-box"), inset = o.a.querySelector(".cs-in"), re = o.a.querySelector(".cs-re"); let raf = 0, last = 0, seen = true, on = false, more = 0;
    const NAME = {nah: T("Angler", "Angler"), oben: T("Von oben", "From above")}, second = v => v === "oben" ? "nah" : "oben";
    const label = () => { inset.querySelector("span").textContent = NAME[second(K.view)]; inset.setAttribute("aria-label", NAME[second(K.view)] + ": " + T("groß zeigen", "show large")); };
    const paint = () => { if (K.A) K.A.draw(K.t, K.w); };
    const tick = now => {
      raf = 0; if (!on || document.hidden || !o.host.offsetParent) { last = 0; return; }
      const dt = last ? Math.min(.05, (now - last) / 1000) : .016; last = now; K.run = K.S && K.S.v ? K.S.v.run : !RM.matches;
      if (K.run) { K.t += dt; K.w += dt; if (K.t >= o.P()) { K.t -= o.P(); K.n = (K.n || 0) + 1; } o.tick(K.t); if (seen) paint(); } else if (K.A && K.A.moving() && seen) paint();
      raf = requestAnimationFrame(tick);
    };
    const wake = () => { on = !!o.host.offsetParent; if (on && !raf && !document.hidden) { last = 0; raf = requestAnimationFrame(tick); } };
    K.go = v => { K.view = v; label(); if (K.A) { K.A.go(v); paint(); } };
    /* neue Auswahl: von vorn, bei angehaltener Bewegung das Bild kurz vor dem Biss */
    K.start = t => { K.t = t; if (K.A) { K.A.cast(o.cast()); K.A.go(K.view, true); } if (K.S && K.S.v) K.S.v.kick(); o.tick(K.t); paint(); wake(); };
    K.frame = (v, t, dt) => o.frame(v, t, dt, K.t); o.host._k = K; K.tick = o.tick;
    lazy3D(o.a, () => scripts3().then(() => {
      const v = CAST3D.view(box, {src: f => photo("ufer_" + f + ".webp"), rod: (c, t) => c.rod(t), line: (c, t) => c.line(t), num: () => 0, names: N3, bank: .8, inset: () => inset, second, bar: () => 0, onturn: x => { re.hidden = !x; }});
      v.cast(o.cast()); v.go(K.view, true); return v.ready().then(() => { K.A = v; v.cast(o.cast()); v.go(K.view, true); o.a.classList.remove("load"); paint(); wake(); });
    }), () => { o.a.classList.remove("load"); o.a.classList.add("flat"); });
    label(); inset.addEventListener("click", () => K.go(second(K.view))); re.addEventListener("click", () => K.go(K.view));
    /* Ziehen dreht die Szene, senkrechtes Wischen scrollt weiter die Seite */
    let p0 = null; box.addEventListener("pointerdown", e => { if (!K.A) return; p0 = [e.clientX, e.clientY]; try { box.setPointerCapture(e.pointerId); } catch (x) {} });
    box.addEventListener("pointermove", e => { if (!p0 || !K.A) return; K.A.turn(-(e.clientX - p0[0]) * .35, e.pointerType === "touch" ? 0 : (e.clientY - p0[1]) * .25); p0 = [e.clientX, e.clientY]; paint(); });
    ["pointerup", "pointercancel", "lostpointercapture"].forEach(k => box.addEventListener(k, () => { p0 = null; }));
    if (window.ResizeObserver) new ResizeObserver(() => { if (K.A && o.host.offsetParent) { K.A.size(); paint(); } wake(); }).observe(box);
    if (window.IntersectionObserver) new IntersectionObserver(es => { seen = es[es.length - 1].isIntersecting; wake(); }).observe(o.a);
    document.addEventListener("visibilitychange", wake);
    return K;
  }
  /* Rahmen beider Bilder, dazu die Taktleiste */
  const frames = (id, aria) => `<div class="fz-a cs-stage load" id="${id}A"><div class="cs-box" role="img" aria-label="${aria}"></div><button type="button" class="cs-re" hidden>${T("Zurücksetzen", "Reset")}</button><button type="button" class="cs-in"><span></span></button></div>
        <div class="uw fz-u" id="${id}U"><div class="uw-cap" aria-hidden="true"></div>${PAUSE}</div>
        <div class="fz-b" id="${id}B" aria-hidden="true"></div>`;
  /* Takt: Abschnitte [von, bis, Art, Text] als Leiste mit Zeiger */
  const beat = (el, seg, P) => { el.innerHTML = seg.map(([a, b, k, t]) => `<i class="${k}" style="left:${(a / P * 100).toFixed(2)}%;width:${((b - a) / P * 100).toFixed(2)}%">${t ? `<span>${E(t)}</span>` : ""}</i>`).join("") + "<b></b>"; };
  const steps = (el, l) => { el.innerHTML = l.map(x => `<li>${E(x)}</li>`).join(""); };
  const phaser = (cap, ol) => { let n0 = -1, l0 = null; return (n, l) => { if (n === n0 && l === l0) return; n0 = n; l0 = l; cap.textContent = l[n]; [...ol.children].forEach((x, i) => x.classList.toggle("on", i === n)); }; };
  const dl = l => `<dl class="fz-dl">${l.map(([a, b]) => `<div><dt>${E(a)}</dt><dd>${E(b)}</dd></div>`).join("")}</dl>`, ul = (l, c) => `<ul class="lc-l${c || ""}">${l.map(x => `<li>${E(x)}</li>`).join("")}</ul>`, flies = l => `<div class="fb">${l.filter(id => FB.FLIES.some(f => f.id === id)).map(id => flyBtn(id)).join("")}</div>`;
  /* Schnur im Unterwasserbild: vom Öhr e schräg hinauf zur Oberfläche und zum Rand (d = -1 links, 1 rechts); tight 0..1 = straff, up = Rute angehoben */
  function lead(v, e, d, tight, up, al, sink) {
    const X = d * (v.W / 2 + .08), k = mix(sink || .30, .20, tight), xs = e[0] - d * e[1] / k * 1, over = d < 0 ? xs < X : xs > X, A = v.o.air, sag = (1 - tight) * .05, yE = mix(over ? e[1] + Math.abs(X - e[0]) * k : .004 + v.wave(X), A * .9, up);
    if (up > .02 || over) { const M = [mix(e[0], X, .5), mix(e[1], yE, .5) - sag * (1 - up), -.10]; v.line(0, [e, M, [X, yE, -.05]], 1.6, "#eef3df", al); v.line(1, null); return; }
    const S = [xs, .003 + v.wave(xs), -.08]; v.line(0, [e, [mix(e[0], xs, .5), mix(e[1], S[1], .5) - sag, -.10], S], 1.6, "#eef3df", al); v.line(1, [S, [mix(xs, X, .5), .006 + v.wave(mix(xs, X, .5)), -.07], [X, yE, -.05]], 2.6, "#d7e04a", al);
  }
  const mouth = f => [f.x - f.L * .352, f.y + f.L * .03, f.z + .14];
  const soft = (s, dt, flare, amp, hz) => { const k = 1 - Math.exp(-dt * 7); s.flare = mix(s.flare || 0, flare, k); s.amp = mix(s.amp || 0, amp, k); s.ph = (s.ph || 0) + dt * hz; };

  /* ========== Streamer führen ========== */
  (function strip() {
    const host = $("#tab-strip"); if (!host || typeof FB === "undefined") return;
    /* Bilder: weiches Material ab x, Ende des Hakens, Mittellinie, Hakenlinie (Anteile, y von unten) */
    const SOFT = {zonker: [.26, .62, .70, .48], woolly: [.36, .50, .50, .30], maraboumuddler: [.16, .62, .60, .42], gulpsculp: [.48, .72, .64, .38], bunnyleech: [.22, .60, .62, .42]}, EYE = {zonker: [.02, .34], woolly: [.02, .49], maraboumuddler: [.02, .50], gulpsculp: [.035, .30], bunnyleech: [.02, .30]};
    const SET = T("Weiterstrippen, bis du Gewicht spürst, dann mit der Schnurhand lang durchziehen. Erst danach die Rute heben.", "Keep stripping until you feel weight, then pull long with your line hand. Only then raise the rod.");
    const D = [
      {k: "strip", t: T("Strippen", "Strip"), s: T("Gleichmäßige Züge, die Beute flieht", "Steady pulls, the prey flees"), fly: "zonker",
        ph: [T("Quer oder schräg stromab werfen", "Cast across or down and across"), T("Kurz sinken lassen, Rutenspitze tief", "Let it sink briefly, rod tip low"), T("Züge von etwa 15 cm, gleichmäßig", "Pulls of about 15 cm (6 in), steady"), T("Biss: oft genau zwischen zwei Zügen", "Take: often right between two pulls"), T("Mit der Schnurhand anschlagen, dann erst heben", "Set with the line hand, only then lift")],
        d: [T("Quer zur Strömung oder etwa 45 Grad stromab. Im flachen Wasser stromab, dann sieht der Fisch die Fliege vor der Schnur.", "Across the current or about 45 degrees downstream. In shallow water cast downstream, so the fish sees the fly before the line."), T("Tief über dem Wasser, sie zeigt auf die Fliege. So spürst du jeden Biss direkt in der Hand.", "Low over the water, pointing at the fly. That way you feel every take directly in your hand."), T("Züge von etwa 15 cm in gleichmäßigem Tempo. Folgt nichts, werde schneller und unregelmäßiger.", "Pulls of about 15 cm (6 in) at a steady pace. If nothing follows, get faster and more erratic."), T("Oft in der kurzen Pause zwischen zwei Zügen.", "Often in the short pause between two pulls."), SET],
        w: T("Aktive Fische in strömendem, klarem Wasser, vor allem im späten Frühjahr und im Herbst. In trübem Wasser langsamer und mit einem bulligen Muster, das viel Wasser verdrängt.", "Active fish in moving, clear water, above all in late spring and fall. In murky water go slower, with a bulky pattern that pushes a lot of water."),
        x: [T("Mit der Rute anschlagen: Das zieht dem Fisch die Fliege weg", "Striking with the rod: it pulls the fly away from the fish"), T("Immer dasselbe Tempo fischen", "Always fishing the same pace"), T("Die Fliege zu früh herausheben: Oft folgt ein Fisch bis vor deine Füße", "Lifting the fly out too soon: a fish often follows right up to your feet")], f: ["zonker", "clouser", "sparkleminnow", "mickeyfinn"]},
      {k: "pause", t: T("Strippen mit Pause", "Strip and pause"), s: T("Zwei, drei Züge, dann sackt er ab", "Two or three pulls, then it drops"), fly: "woolly",
        ph: [T("Quer oder schräg stromab werfen", "Cast across or down and across"), T("Bis nah an den Grund sinken lassen", "Let it sink close to the bottom"), T("Kurze Züge, dann warten: Er sinkt und öffnet sich", "Short pulls, then wait: it drops and opens up"), T("Biss: in der Pause", "Take: during the pause"), T("Mit der Schnurhand anschlagen, dann erst heben", "Set with the line hand, only then lift")],
        d: [T("Wie beim Strippen quer oder schräg stromab.", "As with the plain strip, across or down and across."), T("Tief und auf die Fliege gerichtet. Die Schnur bleibt auch in der Pause straff.", "Low and pointing at the fly. The line stays tight even during the pause."), T("Zwei bis drei kurze Züge, dann warten. In sehr kaltem Wasser ruhig bis fünf oder sechs zählen.", "Two or three short pulls, then wait. In very cold water count to five or six."), T("In der Pause, wenn die Fliege sinkt oder schwebt. Achte auf jedes Zucken der Schnur.", "During the pause, when the fly sinks or hovers. Watch for every twitch of the line."), SET],
        w: T("Wasser unter etwa 10 °C, träge Fische und Koppenmuster nah am Grund. Auch wenn Fische folgen, aber nicht nehmen: Mach die Pause länger.", "Water below about 10 °C (50 °F), sluggish fish and sculpin patterns close to the bottom. Also when fish follow but won’t take: make the pause longer."),
        x: [T("Zu kurze Pausen", "Pauses that are too short"), T("Lose Schnur in der Pause: Du merkst den Biss nicht", "Slack line during the pause: you miss the take"), T("Zu hoch fischen: Im Winter gehört der Streamer nah an den Grund", "Fishing too high: in winter the streamer belongs close to the bottom")], f: ["woolly", "dubsculpin", "cdcjigstreamer", "sexdungeon"]},
      {k: "swing", t: T("Schwingen lassen", "Swing"), s: T("Die Strömung führt ihn im Bogen", "The current swings it in an arc"), fly: "maraboumuddler",
        ph: [T("Quer oder leicht stromab werfen", "Cast across or slightly downstream"), T("Schnur stromauf menden, damit er sinkt", "Mend the line upstream so it sinks"), T("Schnur straff halten, die Strömung macht den Rest", "Keep the line tight, the current does the rest"), T("Biss: ein harter Zug im Bogen oder am Ende", "Take: a hard pull during the swing or at its end"), T("Nicht hochreißen: Rute tief zur Seite führen", "Don’t yank up: sweep the rod low to the side")],
        d: [T("Quer oder leicht stromab. Danach einen großen Bogen Schnur stromauf legen (Mending), damit die Fliege sinkt.", "Across or slightly downstream. Then lay a big curve of line upstream (a mend) so the fly sinks."), T("Tief, sie folgt der Schnur. Schwingt die Fliege zu schnell, noch einmal menden.", "Low, following the line. If the fly swings too fast, mend again."), T("Schnur nur halten. Erst wenn die Fliege unter dir hängt, ein paar kurze Züge.", "Just hold the line. Only when the fly hangs below you, add a few short pulls."), T("Als harter Zug im Bogen oder am Ende, wenn die Fliege langsamer wird.", "As a hard pull during the swing or at its end, when the fly slows down."), T("Den Fisch die Schnur spannen lassen, dann die Rute tief zur Seite führen. Wer sie hochreißt, zieht die Fliege oft heraus.", "Let the fish tighten the line, then sweep the rod low to the side. Yanking it up often pulls the fly out.")],
        w: T("Lange Züge, Rinnen und Pool-Ausläufe. Nach jedem Schwung zwei, drei Schritte stromab gehen, so suchst du viel Wasser ab. Im Winter besonders langsam und tief.", "Long runs, seams and pool tailouts. Take two or three steps downstream after every swing and you cover a lot of water. In winter especially slow and deep."),
        x: [T("Ohne Mending: Die Fliege rast durch und bleibt oben", "No mend: the fly races through and stays high"), T("Zu früh strippen, bevor die Fliege unter dir hängt", "Stripping too early, before the fly hangs below you"), T("Stehen bleiben: Dann fischst du immer dieselbe Bahn", "Standing still: you keep fishing the same path")], f: ["maraboumuddler", "blackghost", "muddler", "grayghost"]},
      {k: "jig", t: T("Jiggen", "Jig"), s: T("Heben und fallen lassen", "Lift and let it drop"), fly: "gulpsculp",
        ph: [T("Kurz und genau stromauf in die Tasche werfen", "Cast short and accurately upstream into the pocket"), T("Sinken lassen, bis er den Grund berührt", "Let it sink until it touches the bottom"), T("Rutenspitze kurz anheben, dann fallen lassen", "Pop the rod tip up, then let it drop"), T("Biss: fast immer im Fallen", "Take: almost always on the drop"), T("Sofort anheben", "Lift at once")],
        d: [T("Kurz und genau stromauf, direkt in die Tasche.", "Short and accurate, upstream, right into the pocket."), T("Kurz und kräftig anheben, dann mit der fallenden Fliege absenken. Drei bis vier Hübe je Stelle.", "Lift briefly and sharply, then lower it with the falling fly. Three or four lifts per spot."), T("Lose Schnur einholen, damit du auch im Fallen Kontakt hast.", "Take in slack so you keep contact even on the drop."), T("Fast immer im Fallen: plötzlich Gewicht, oder die Schnur wird zu früh schlaff.", "Almost always on the drop: sudden weight, or the line goes slack too early."), T("Sofort anheben, der Fisch hält die Fliege nicht lange.", "Lift at once, the fish won’t hold the fly for long.")],
        w: T("Tiefe Taschen, Gumpen unter Stufen und Ausläufe, wenn die Fische am Grund stehen. Im Winter auch tiefe Löcher mit Deckung.", "Deep pockets, plunge pools and tailouts when the fish hold at the bottom. In winter also deep holes with cover."),
        x: [T("Zu früh anheben: Die Fliege muss zuerst den Grund erreichen", "Lifting too soon: the fly has to reach the bottom first"), T("Zu weit werfen: Kontakt hast du nur auf kurze Distanz", "Casting too far: you only have contact at short range"), T("Schnur durchhängen lassen: Der Biss im Fallen geht verloren", "Letting the line sag: you miss the take on the drop")], f: ["gulpsculp", "jiggyfat", "cdcjigstreamer", "crayjig"]},
      {k: "dead", t: T("Treiben lassen", "Dead drift"), s: T("Wie eine große Nymphe", "Like a big nymph"), fly: "bunnyleech",
        ph: [T("Schräg stromauf werfen", "Cast up and across"), T("Menden, bis nichts mehr an der Fliege zieht", "Mend until nothing pulls on the fly"), T("Mit der Strömung treiben lassen, nah am Grund", "Let it drift with the current, close to the bottom"), T("Biss: Die Schnur stoppt oder tickt", "Take: the line stops or ticks"), T("Bei jedem Stopp anheben", "Lift at every stop")],
        d: [T("Schräg stromauf, danach menden, bis nichts mehr zieht.", "Up and across, then mend until nothing pulls."), T("Sie wandert mit der Drift mit, ohne an der Fliege zu ziehen.", "It travels along with the drift without pulling on the fly."), T("Nur lose Schnur aufnehmen. Bevor die Fliege hängen bleibt, ein oder zwei kurze Züge.", "Only take in slack. Before the fly snags, add one or two short pulls."), T("Leise: Die Schnur stoppt, zuckt oder tickt.", "Quiet: the line stops, twitches or ticks."), T("Bei jedem Stopp anheben, wie bei der Nymphe.", "Lift at every stop, as with a nymph.")],
        w: T("Kaltes Wasser, träge Fische, langsame Pools und Flüsse unterhalb von Stauseen. Am besten mit Egel- und Kleinfischmustern.", "Cold water, sluggish fish, slow pools and tailwaters. Best with leech and baitfish patterns."),
        x: [T("Zug auf der Schnur: Die Fliege schießt davon und steigt", "Drag on the line: the fly shoots off and rises"), T("Auf einen harten Zug warten: Der Biss ist oft nur ein Ticken", "Waiting for a hard pull: the take is often just a tick"), T("Zu weit oben fischen", "Fishing too high in the water")], f: ["bunnyleech", "eggleech", "woolly", "gulpsculp"]}
    ];
    /* Bewegung: Züge [Beginn, Dauer, Meter], Hübe [Beginn, Dauer], T = Biss, P = Länge */
    const pulls = (t0, n, gap, dur, len) => Array.from({length: n}, (_, i) => [t0 + i * gap, dur, len]);
    const M = {
      strip: {P: 11, T: 6.55, z: pulls(2, 6, .75, .42, .17)},
      pause: {P: 12.4, T: 7.75, z: [].concat(pulls(2.2, 2, .62, .36, .16), pulls(4.75, 2, .62, .36, .16))},
      swing: {P: 11.6, T: 7.0, z: []},
      jig: {P: 11, T: 6.75, z: [], h: [[2.5, 1.35], [3.95, 1.35], [5.4, 1.35]]},
      dead: {P: 10.6, T: 6.3, z: []}
    };
    const sets = m => m === M.strip || m === M.pause ? [[m.T + .10, .42, .5]] : [];
    /* Weg, den die Fliege durch Züge zurückgelegt hat, und Lage der Schnurhand */
    const gone = (m, t) => m.z.reduce((a, [t0, d, l]) => a + l * ease((t - t0) / d), 0);
    const handU = (m, t) => { let u = 0; const l = m.z.concat(sets(m)); l.forEach(([t0, d], i) => { const nx = l[i + 1] ? l[i + 1][0] - .03 : t0 + d + .5, last = i === l.length - 1; if (t >= t0) u = ease((t - t0) / d) * (last && sets(m).length ? 1 : 1 - ease((t - t0 - d - .02) / Math.max(.12, Math.min(.5, nx - t0 - d - .02)))); }); return u; };
    const hop = (m, t) => { let y = 0; (m.h || []).forEach(([a, d]) => { const u = (t - a) / d; if (u > 0 && u < 1) y = u < .30 ? ease(u / .30) : 1 - ease((u - .30) / .70); }); return y; };
    const pulling = (m, t) => m.z.concat(sets(m)).some(([a, d]) => t > a && t < a + d) || (m.h || []).some(([a, d]) => t > a && t < a + d * .3);

    /* Angler-Szene je Führung: Lage der Fliege F(t), Rute und Schnur */
    const land = t => 1 - ease(t / .75);
    const scene = {
      strip: k => { const m = M[k], az = 46 * RAD, F = t => { const r = 8.6 - gone(m, t) * 1.9 - ramp(t, m.T + .1, m.T + .5) * .5, q = t > m.T + .1 ? .06 * Math.sin(t * 13) * (1 - ramp(t, m.T + 1, m.T + 4)) : 0; return [Math.sin(az + q) * r, Math.cos(az + q) * r, mix(-.45, 1.7, land(t))]; };
        return {F, rod: t => { const up = ramp(t, m.T + .95, m.T + 1.7) * (1 - ramp(t, m.P - .9, m.P - .1)), b = ramp(t, m.T + .1, m.T + .35) * .35 + up * .45; return pose(az, mix(-18, 37, up) * RAD, handU(m, t), {bend: b * (1 - ramp(t, m.P - .9, m.P - .2)), pull: F(t), slack: .5 + gone(m, t) * 1.3}); }, sl: t => (1 - ramp(t, m.T, m.T + .2)), belly: () => 0}; },
      swing: () => { const m = M.swing, A = t => mix(24, 82, ease((t - 1.9) / 5.6)) * RAD, F = t => { const a = A(Math.min(t, m.T + .3)), r = 8.4; return [Math.sin(a) * r, Math.cos(a) * r, mix(-.4, 1.7, land(t))]; };
        return {F, rod: t => { const md = bump(t, .85, 1.85), sw = ramp(t, m.T + .25, m.T + 1.1) * (1 - ramp(t, m.P - .9, m.P - .1)), a = Math.min(A(t), 72 * RAD) - md * .55 + sw * .62; return pose(a, (mix(-13, 30, md) + sw * 8) * RAD, 0, {bend: sw * .75 + ramp(t, m.T, m.T + .2) * .2 * (1 - ramp(t, m.P - .9, m.P - .2)), pull: F(t), slack: .3, face: clamp(A(t) * .72, -1, 1.1)}); }, sl: t => 1 - ramp(t, m.T, m.T + .4), belly: t => mix(mix(.2, -1.25, ramp(t, 1.05, 1.75)), .5, ramp(t, 2.6, 6)) * (1 - ramp(t, m.T, m.T + .4))}; },
      jig: () => { const m = M.jig, F = t => [mix(-3.7, .7, clamp((t - .75) / (m.T - .75), 0, 1)), 3.5, mix(-.55 + .25 * hop(m, t), 1.4, land(t))];
        return {F, rod: t => { const f = F(t), a = Math.atan2(f[0], f[1]) * .92, st = ramp(t, m.T + .08, m.T + .4) * (1 - ramp(t, m.P - .9, m.P - .1)); return pose(a, (mix(20, 42, hop(m, t)) * (1 - st) + 48 * st) * RAD, .12, {bend: st * .75, pull: f, slack: .6 + ramp(t, 1, m.T) * .8}); }, sl: t => .28 * (1 - ramp(t, m.T, m.T + .2)), belly: () => 0}; },
      dead: () => { const m = M.dead, F = t => [mix(-4.4, 1.9, clamp((t - .75) / (m.T - .75), 0, 1)), 5.6, mix(-.55, 1.6, land(t))];
        return {F, rod: t => { const f = F(t), md = bump(t, 1.05, 2), st = ramp(t, m.T + .12, m.T + .55) * (1 - ramp(t, m.P - .9, m.P - .1)); return pose(Math.atan2(f[0], f[1]) * .85 - md * .5, (mix(5, 32, md) * (1 - st) + 48 * st) * RAD, .1 + .5 * ramp(t, 2.4, m.T) * (Math.sin(t * 3) * .5 + .5), {bend: st * .7, pull: f, slack: .5 + ramp(t, 2, m.T) * 1}); }, sl: t => 1 - ramp(t, m.T + .1, m.T + .5), belly: t => mix(.9, -.7, ramp(t, 1.25, 1.95)) * (1 - ramp(t, m.T + .1, m.T + .5)) * (t < .75 ? .3 : 1)}; }
    };
    const casts = {};
    /* Szene für cast3d.js: Ausschnitt nah = Angler mit ganzer Rute, oben = auch die Schnur und ihr Weg */
    const cast = k => casts[k] || (casts[k] = (() => {
      const S = (scene[k] || scene.strip)(k), m = M[k], up = k === "jig" || k === "dead", c = {id: "fz-" + k, s: -1, dur: m.P, e: 1, a: 1e9, f: 0, tr: 1e9, deep: true, target: mir(S.F(m.T)).slice(0, 2), rod: S.rod, line: t => { const r = S.rod(t); return lay(r.tip, S.F(t), S.sl(t), S.belly(t), t < .75 ? land(t) * 1.1 : 0); }, cam: {nah: up ? [186, 9] : [166, 9], oben: [180, 84]}, inn: up ? "tr" : "bl", fit: {}};
      const tips = [], way = []; for (let t = 0; t < m.P; t += .25) { const r = S.rod(t); tips.push(r.tip); way.push(mir(S.F(t)).slice(0, 2).concat(0)); }
      c.fit.nah = [[0, .5, 0], [-.3, .3, 0], [.3, .3, 0], [0, 0, 1.6], [up ? -1.7 : 1.5, 0, .3]].concat(tips); c.fit.oben = [[-.5, -.5, 0], [.5, -.5, 0]].concat(tips, way);
      /* Weg der Fliege gestrichelt auf dem Wasser */
      const dash = []; for (let t = 1; t < m.T - .1; t += .5) { const a = mir(S.F(t)), b = mir(S.F(Math.min(m.T, t + .5))); if (Math.hypot(a[0] - b[0], a[1] - b[1]) > .15) dash.push([a[0], a[1], b[0], b[1], "#ffb24a"]); }
      c.src = {dash, shore: -1.5}; return c;
    })());

    window.FUEHREN = Object.assign(window.FUEHREN || {}, {strip: D, stripTake: [T("Oft zwischen zwei Zügen", "Often between two pulls"), T("In der Pause, wenn er sinkt", "During the pause, while it sinks"), T("Als harter Zug im Bogen oder am Ende", "As a hard pull during the swing or at its end"), T("Im Fallen, nach dem Anheben", "On the drop, after the lift"), T("Leise: Die Schnur stoppt oder tickt", "Quietly: the line stops or ticks")]});
    let k = "strip", tab = "how", K = null; const cur = () => D.find(x => x.k === k);
    const TABS = [["how", T("So geht’s", "How to")], ["when", T("Wann", "When")], ["err", T("Fehler", "Mistakes")]], HD = [T("Wurf", "Cast"), T("Rutenspitze", "Rod tip"), T("Schnurhand", "Line hand"), T("Biss", "Take"), T("Anhieb", "Hook set")];
    host.innerHTML = `<div><div class="page-head"><h2>${T("Streamer führen", "Working a streamer")}</h2><p>${T("Fünf Führungsarten: oben Rute und Schnurhand, darunter die Fliege im selben Moment.", "Five retrieves: rod and line hand on top, the fly at the same moment below.")}</p></div>
      <div class="tpick fz-p" role="tablist" aria-label="${T("Führungsart", "Retrieve")}">${D.map(x => `<button type="button" role="tab" data-fz="${x.k}"><img src="${cut(x.fly)}" alt=""><b>${E(x.t)}</b></button>`).join("")}</div>
      <div class="uw-g"><div>${frames("fz", T("Angler führt den Streamer", "Angler working the streamer"))}
        <ol class="tst" id="fzSteps"></ol></div><div id="fzCard" aria-live="polite"></div></div>
      <h3 class="sub">${T("Alle fünf im Vergleich", "All five compared")}</h3>
      ${cmpTbl([T("Führung", "Retrieve"), T("Wurf", "Cast"), T("Schnurhand", "Line hand"), T("Biss", "Take"), T("Anhieb", "Hook set"), T("Stark bei", "Good for")], [
        [D[0].t, T("quer oder 45° stromab", "across or 45° down"), T("Züge um 15 cm, gleichmäßig", "pulls around 15 cm (6 in), steady"), T("zwischen den Zügen", "between pulls"), T("Schnurhand", "line hand"), T("aktive Fische, Frühjahr und Herbst", "active fish, spring and fall")],
        [D[1].t, T("quer oder 45° stromab", "across or 45° down"), T("2–3 Züge, dann warten", "2–3 pulls, then wait"), T("in der Pause", "during the pause"), T("Schnurhand", "line hand"), T("kaltes Wasser, Koppenmuster", "cold water, sculpin patterns")],
        [D[2].t, T("quer, dann stromauf menden", "across, then mend upstream"), T("nur halten", "just hold"), T("im Bogen oder am Ende", "during the swing or at its end"), T("Rute tief zur Seite", "rod low to the side"), T("lange Züge, viel Wasser absuchen", "long runs, covering water")],
        [D[3].t, T("kurz stromauf", "short, upstream"), T("lose Schnur einholen", "take in slack"), T("im Fallen", "on the drop"), T("sofort anheben", "lift at once"), T("tiefe Taschen und Gumpen", "deep pockets and plunge pools")],
        [D[4].t, T("schräg stromauf, menden", "up and across, mend"), T("lose Schnur einholen", "take in slack"), T("Stopp oder Ticken", "a stop or a tick"), T("bei jedem Stopp anheben", "lift at every stop"), T("träge Fische, langsame Pools", "sluggish fish, slow pools")]])}
      <h3 class="sub">${T("Das gilt immer", "This always applies")}</h3>
      ${ul([T("Führung wechseln, bis eine fängt. Was gestern ging, kann heute falsch sein.", "Change the retrieve until one works. What worked yesterday can be wrong today."), T("Folgt ein Fisch, nimmt aber nicht: langsamer werden und länger pausieren.", "If a fish follows but won’t take: slow down and pause longer."), T("Tiefer kommst du mit beschwerter Fliege, Sinkspitze oder Sinkschnur. Mit Sinkschnur reicht ein kurzes Vorfach.", "A weighted fly, a sink tip or a sinking line gets you deeper. With a sinking line a short leader is enough."), T("Schwere Streamer langsamer werfen, mit weiter Schlaufe und kürzerem, stärkerem Vorfach.", "Cast heavy streamers more slowly, with a wide loop and a shorter, stronger leader."), T("Vor dem nächsten Wurf noch ein Stück weiterführen: Fische folgen oft quer über den Fluss.", "Keep working the fly a little longer before the next cast: fish often follow across the river.")])}
      <h3 class="sub">${T("Auf Huchen", "For huchen")}</h3>
      ${ul([T("Streamer von 15 bis 25 cm, langsam und dicht am Grund, mit Pausen. Oft kommt der Biss genau dann, manchmal schon beim ersten Wurf.", "Streamers of 15 to 25 cm (6 to 10 in), slow and close to the bottom, with pauses. The take often comes right then, sometimes on the very first cast."), T("Sinkschnur oder Schusskopf mit wechselbarer Sinkspitze, dazu ein starkes Vorfach.", "A sinking line or a shooting head with changeable sink tips, plus a strong leader."), T("Hart mit der Schnurhand anschlagen, der Haken muss scharf und stabil sein.", "Set hard with the line hand; the hook has to be sharp and strong."), T("Gut sind Morgen und Abend, trübe Tage und die Zeit nach einem kleinen Anstieg. Gesucht wird an Kanten, Pool-Ausläufen, unterspülten Ufern und hinter Blöcken.", "Mornings and evenings, overcast days and the time after a small rise are good. Look along drop-offs, pool outlets, undercut banks and behind boulders.")])}
      ${flies(["huchennase", "huchenaesche", "huchenforelle", "huchenkanin", "huchenschwarzgelb", "circuspeanut"])}</div>`;
    foldSections(host.firstElementChild, []);
    const uB = $("#fzU"), ph = phaser(uB.querySelector(".uw-cap"), $("#fzSteps")), bB = $("#fzB");
    function card() {
      const x = cur(); host.querySelectorAll("[data-fz]").forEach(b => b.setAttribute("aria-selected", b.dataset.fz === k));
      $("#fzCard").innerHTML = `<article class="lc"><div class="lc-t"><h3>${E(x.t)}</h3><span>${E(x.s)}</span></div>
        <div class="seg lc-s" role="tablist">${TABS.map(([a, l]) => `<button type="button" role="tab" data-ft="${a}" aria-selected="${a === tab}" class="${a === tab ? "on" : ""}">${l}</button>`).join("")}</div>
        ${tab === "how" ? dl(HD.map((h, i) => [h, x.d[i]])) : tab === "when" ? `<p>${E(x.w)}</p>` : ul(x.x, " x")}
        <h4>${T("Passende Muster", "Matching patterns")}</h4>${flies(x.f)}</article>`;
    }
    /* Takt je Führung */
    const seg = () => { const m = M[k], l = [[0, .8, "c", T("Wurf", "Cast")]], Z = T("Zug", "Pull"), Pz = T("Pause", "Pause");
      if (k === "strip") m.z.forEach(([a, d], i) => l.push([a, a + d, "z", i ? "" : Z]));
      else if (k === "pause") { m.z.forEach(([a, d], i) => l.push([a, a + d, "z", i ? "" : Z])); l.push([3.2, 4.7, "p", Pz], [5.75, m.T, "p", Pz]); }
      else if (k === "swing") l.push([.85, 1.85, "m", T("Menden", "Mend")], [1.95, m.T, "d", T("Schwingen", "Swing")]);
      else if (k === "jig") m.h.forEach(([a, d], i) => l.push([a, a + d * .3, "z", i ? "" : T("Hub", "Lift")], [a + d * .3 + .03, a + d - .03, "p", i ? "" : T("Fallen", "Drop")]));
      else l.push([1.05, 2, "m", T("Menden", "Mend")], [2.1, m.T, "d", T("Treiben", "Drift")]);
      l.push([m.T, m.T + .16, "b", T("Biss", "Take")], [m.T + .2, m.T + 1.1, "s", T("Anhieb", "Set")]); return l; };
    const phaseOf = t => { const m = M[k], s = k === "jig" ? 2.4 : k === "swing" || k === "dead" ? 2 : m.z[0][0] - .05; return t < .8 ? 0 : t < s ? 1 : t < m.T - .05 ? 2 : t < m.T + .22 ? 3 : 4; };
    const tick = t => { ph(phaseOf(t), cur().ph); const b = bB.lastElementChild; if (b) b.style.left = (t / M[k].P * 100).toFixed(2) + "%"; };

    /* ---------- Unter Wasser ---------- */
    const D0 = 1.02, st = [[-.86, -.95, .17], [.30, -1.15, .22], [.88, -.75, .15], [-.25, -1.9, .24]];
    const eye = (s, id) => { const a = EYE[id], dx = (a[0] - .5) * s.w * (s.flip ? -1 : 1), dy = (.5 - a[1]) * s.w * s.ar * (s.inv ? -1 : 1), c = Math.cos(s.rot), n = Math.sin(s.rot); return [s.x + dx * c - dy * n, s.y + dx * n + dy * c, s.z]; };
    function frame(v, t, dt, tau) {
      const m = M[k], x = cur(), f = v.fish[0], s = v.spr[x.fly], W = v.W / 2, De = v.D, A = v.o.air; if (!f || !s) return; for (const i in v.spr) v.spr[i].on = false;
      const al = ease(tau / .25) * (1 - ease((tau - m.P + .6) / .45)), fall = ease(tau / .75), got = tau > m.T, right = k === "jig" || k === "dead", pull = pulling(m, tau), w = s.w;
      /* Ort der Fliege zur Zeit u */
      const pos = u => { const sk = ease((u - .75) / 1.9);
        if (k === "strip" || k === "pause") { const X0 = k === "pause" ? .34 : .46, g = gone(m, u), lo = k === "pause" ? .74 : .52, tot = gone(m, m.T), dr = k === "pause" ? .10 * (clamp((u - 3.2) / 1.5, 0, 1) - ease((u - 4.75) / .5) + clamp((u - 5.75) / 2, 0, 1)) : 0; return [mix(W * X0, W * X0 - Math.min(W * (X0 + .52), tot * 1.25), g / tot), -De * lo * sk - dr * De + (k === "strip" ? .05 * Math.sin(u * 2) * sk : 0), -.17]; }
        if (k === "swing") { const q = ease((u - 1.2) / (m.T - 1.0)); return [mix(-W * .50, W * .20, q), -De * mix(.50, .40, q) * sk, mix(-1.75, -.17, q)]; }
        const g = clamp((u - .75) / (m.T - .75), 0, 1), bot = -De + .10; if (k === "jig") return [mix(-W * .74, W * .16, g), mix(-.01, bot, ease((u - .75) / 1.55)) + .30 * De * hop(m, u), -.17];
        return [mix(-W * .86, W * .20, g), mix(-.01, bot + .04, ease((u - .75) / 1.9)) + .02 * Math.sin(u * 2.3), -.17]; };
      const p = pos(Math.min(tau, m.T)), q = pos(m.T); s.on = true; s.flip = right; s.inv = k === "jig"; s.x = p[0]; s.y = tau < .75 ? mix(A * .75, -.01, fall) : p[1]; s.z = p[2]; s.a = al * (got ? 1 - ease((tau - m.T) / .08) : 1);
      /* Neigung: im Zug waagerecht, in der Pause kippt der Kopf nach unten */
      const dive = k === "pause" ? .34 : k === "strip" ? .06 : k === "jig" ? .42 : 0, want = pull ? (k === "jig" ? -.38 : -.05) : tau > 1 ? dive : 0; s.r0 = mix(s.r0 || 0, want, 1 - Math.exp(-dt * 6)); s.rot = (right ? -1 : 1) * s.r0 + (k === "swing" ? -.10 + .05 * Math.sin(t * 2.1) : .03 * Math.sin(t * 2.4));
      if (pull) soft(s, dt, -.42, .012, 9); else if (k === "swing") soft(s, dt, -.10, .055, 6.5); else soft(s, dt, k === "strip" ? 0 : .16, k === "strip" ? .035 : .050, 3.4);
      const home = k === "swing" ? [W * .52, -De * .66, -.62] : right ? [q[0] + f.L * .62, -De + .09 + f.L * .1, -.34] : [W * (k === "pause" ? .70 : .60), -De + .12 + f.L * .1, -.42], hard = k === "strip" || k === "swing";
      hunt(f, home, [q[0] + (right ? 0 : w * .42), q[1], -.17], tau, m.T, dt, {lead: hard ? 1.15 : 1.5, back: 5, pit: k === "swing" ? .22 : undefined});
      if (got) { const g = tau - m.T, kick = Math.exp(-g * .55) * (1 - ease((g - .05) / .1) * 0); f.x += Math.sin(g * 11) * .018 * kick; f.yaw += Math.sin(g * 9) * .30 * kick * ease(g / .3); f.hz = 3.2; f.amp = 1.3 * kick + .5; }
      const e = got ? mouth(f) : eye(s, x.fly), up = right || k === "swing" ? 0 : ramp(tau, m.T + .95, m.T + 1.7), set = ramp(tau, m.T + .08, m.T + .3);
      if (tau < .75) { v.line(0, [e, [mix(e[0], (right ? 1 : -1) * W, .5), A * .8, -.1], [(right ? 1 : -1) * (W + .08), A * .7, -.05]], 1.6, "#eef3df", al); v.line(1, null); }
      else if (k === "jig") { /* kurze, steile Schnur zur Rutenspitze */ const R = [W * .80, A * .62 + hop(m, tau) * A * .36 + set * A * .4, -.05], sg = (pull ? 0 : .03) * (1 - set); v.line(0, [e, [mix(e[0], R[0], .5), mix(e[1], R[1], .5) - sg, -.1], R], 1.6, "#eef3df", al); v.line(1, null); v.line(2, [[W * 1.2, A * 1.12, -.05], [mix(W * 1.1, R[0], .55), mix(A * 1.12, R[1], .6), -.05], R], 3.6, "#23211f", 1); }
      else lead(v, e, right ? 1 : -1, clamp((pull ? 1 : k === "swing" ? .75 : .35) + set, 0, 1), right ? ramp(tau, m.T + .15, m.T + .7) : up, al, k === "dead" ? .42 : k === "pause" ? .36 : .30);
      if (k !== "jig") v.line(2, null);
      if (got && f.l0 < m.T && q[1] > -.4 * De) v.ring(q[0], .012); f.l0 = tau;
    }
    const opts = () => { const x = cur(), H = .34 + D0 * 1.12 + .03, asp = uB.clientWidth / Math.max(1, uB.clientHeight) || 1.5, big = asp < 1.4 ? .92 : 1; return {D: D0, air: .34, fresh: 1, flow: k === "dead" ? .34 : .42, rough: .014, murk: .24, weed: 18, seed: 31, stones: st, sprites: [{id: x.fly, src: cut(x.fly), w: .235 * H * big, soft: SOFT[x.fly], on: false}], fish: [{sp: "trout", L: .36 * H * big, x: 9, y: -.8, z: -.4}]}; };
    function draw(fresh) {
      card(); const x = cur(), m = M[k]; if (!fresh) return; steps($("#fzSteps"), x.ph); beat(bB, seg(), m.P);
      if (!K) { K = kit({host, a: $("#fzA"), P: () => M[k].P, cast: () => cast(k), frame, tick}); K.S = stage(uB, Object.assign(opts(), {frame: (v, t, dt) => K.frame(v, t, dt), label: T("Streamer unter Wasser: sinken, führen, Biss, Anhieb", "Streamer under water: sink, retrieve, take, hook set")})); uB._s = K.S; } else K.S.set(opts());
      K.start(RM.matches ? m.T - .4 : 0);
    }
    host.addEventListener("click", e => {
      let b = e.target.closest("[data-fz]"); if (b) { k = b.dataset.fz; draw(true); return; }
      b = e.target.closest("[data-ft]"); if (b) { tab = b.dataset.ft; card(); host.querySelector(`[data-ft="${tab}"]`).focus({preventScroll: true}); }
    });
    addSrc("strip", [["The Catch and the Hatch: Strip, Swing, Drift or Jig a Streamer", "https://thecatchandthehatch.com/strip-swing-drift-or-jig-a-streamer/"], ["Orvis: Streamer Retrieves", "https://howtoflyfish.orvis.com/video-lessons/the-basics-of-fly-fishing/355-streamer-retrieves"], ["Orvis: How to Present a Streamer", "https://howtoflyfish.orvis.com/video-lessons/advanced-intermediate-fly-fishing-lessons/3-streamers/1376-9-how-to-present-a-streamer"], ["Orvis: Is It Better to Swing Streamers or Strip Them?", "https://www.orvis.com/is-it-better-to-swing-streamers-or-strip-them.html"], ["Troutbitten: Streamer Presentations", "https://troutbitten.com/2023/11/08/streamer-presentations-let-them-eat-it/"], ["Scientific Anglers: Streamer Tactics for Trout", "https://scientificanglers.com/streamer-tactics-trout/"], ["MidCurrent: How to Fish Winter Streamers", "https://midcurrent.com/?p=68453"], ["California Fly Fisher: Hooking Up", "https://calflyfisher.com/tips-and-techniques/under-the-alders-hooking-up/"],
      [T("Rudi Heger: Fliegenfischen auf Huchen", "Rudi Heger: Fly Fishing for Huchen (German)"), "https://www.rudiheger.eu/erlebniswelten/fliegenfischen/fliegenfischen-auf-huchen.html"], [T("Simfisch: Angeln auf Huchen", "Simfisch: Fishing for Huchen (German)"), "https://www.simfisch.de/angeln-auf-huchen/"], ["Fly Fishing Odec: Huchen", "https://www.flyfishingodec.com/en/huchen-fly-fishing-slovenia/"], ["Streamerfishing: Hucho hucho", "https://streamerfishing.com/hucho-hucho-europes-ultimate-streamer-fish/"]]);
    (window.SX_LISTS = window.SX_LISTS || []).push({tab: "strip", skip: "#tab-strip .uw-g", items: () => D.map(x => ({t: x.t, sub: T("Streamer führen", "Working a streamer"), text: [x.s, ...x.d, x.w, ...x.x].join(" "), show: () => { k = x.k; draw(true); return host.querySelector(".tpick"); }}))});
    draw(true);
  })();
})();
