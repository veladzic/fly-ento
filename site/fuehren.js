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
    return {hand: h, d, tip, c: h.map((v, i) => v + d[i] * L * mix(.55, .66, b)), face: f, at, wade: w, free: o.free, lean: o.lean, rod: o.rod, lh: o.lh ? loc(...o.lh) : mix3(loc(.05, .40, 1.08 + .16 * Math.max(0, d[2])), loc(-.40, .04, .94), u), slack: o.slack || 0};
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
  const scripts3 = () => job3 || (job3 = loadThree(VER).then(() => window.PERSON || loadScript("person3d.js?v=" + VER)).then(() => PERSON.ready("none")).then(() => window.CAST3D || loadScript("cast3d.js?v=" + VER)).then(() => window.UW || loadScript("uw.js?v=" + VER)).then(() => { if (!CAST3D.supported()) throw noWebGL(); }).catch(e => { job3 = null; throw e; }));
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
    K.start = (t, hop) => { K.t = t; if (K.A && !hop) { K.A.cast(o.cast()); K.A.go(K.view, true); } if (K.S && K.S.v) K.S.v.kick(); o.tick(K.t); paint(); wake(); };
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
  const jump = (ol, times, K) => ol.addEventListener("click", e => { const li = e.target.closest("li"); if (li) K().start(times()[[...ol.children].indexOf(li)] || 0, true); });
  const dl = l => `<dl class="fz-dl">${l.map(([a, b]) => `<div><dt>${E(a)}</dt><dd>${E(b)}</dd></div>`).join("")}</dl>`, ul = (l, c) => `<ul class="lc-l${c || ""}">${l.map(x => `<li>${E(x)}</li>`).join("")}</ul>`, flies = l => `<div class="fb">${l.filter(id => FB.FLIES.some(f => f.id === id)).map(id => flyBtn(id)).join("")}</div>`;
  /* Schnur im Unterwasserbild: vom Öhr e schräg hinauf zur Oberfläche und zum Rand (d = -1 links, 1 rechts); tight 0..1 = straff, up = Rute angehoben */
  function lead(v, e, d, tight, up, al, sink) {
    const X = d * (v.W / 2 + .08), k = mix(sink || .30, .20, tight), xs = e[0] - d * e[1] / k * 1, over = d < 0 ? xs < X : xs > X, A = v.o.air, sag = (1 - tight) * .05, yE = mix(over ? e[1] + Math.abs(X - e[0]) * k : .004 + v.wave(X), A * .9, up);
    if (up > .02 || over) { const M = [mix(e[0], X, .5), mix(e[1], yE, .5) - sag * (1 - up), -.10]; v.line(0, [e, M, [X, yE, -.05]], 1.6, "#eef3df", al); v.line(1, null); return; }
    const S = [xs, .003 + v.wave(xs), -.08]; v.line(0, [e, [mix(e[0], xs, .5), mix(e[1], S[1], .5) - sag, -.10], S], 1.6, "#eef3df", al); v.line(1, [S, [mix(xs, X, .5), .006 + v.wave(mix(xs, X, .5)), -.07], [X, yE, -.05]], 2.6, "#d7e04a", al);
  }
  const mouth = f => [f.x - f.L * .352, f.y + f.L * .03, f.z + .14];
  const soft = (s, dt, flare, amp, hz) => { const k = 1 - Math.exp(-dt * 7); s.flare = mix(s.flare || 0, flare, k); s.amp = mix(s.amp || 0, amp, k); s.ph = (s.ph || 0) + dt * hz; };

  const SH = {};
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
    /* Biss und Anhieb beim Strippen zeigt auch die Seite „Anhieb, Drill & Landung“ */
    SH.as = (key, fn) => { const o = k; k = key; try { return fn(); } finally { k = o; } }; SH.strip = {M, frame, opts, scene: scene.strip};
    jump($("#fzSteps"), () => { const m = M[k], a = k === "jig" ? 2.4 : k === "swing" || k === "dead" ? 2 : m.z[0][0] - .05; return [0, .8, a, m.T - .6, m.T]; }, () => K);
    host.addEventListener("click", e => {
      let b = e.target.closest("[data-fz]"); if (b) { k = b.dataset.fz; draw(true); return; }
      b = e.target.closest("[data-ft]"); if (b) { tab = b.dataset.ft; card(); host.querySelector(`[data-ft="${tab}"]`).focus({preventScroll: true}); }
    });
    addSrc("strip", [["The Catch and the Hatch: Strip, Swing, Drift or Jig a Streamer", "https://thecatchandthehatch.com/strip-swing-drift-or-jig-a-streamer/"], ["Orvis: Streamer Retrieves", "https://howtoflyfish.orvis.com/video-lessons/the-basics-of-fly-fishing/355-streamer-retrieves"], ["Orvis: How to Present a Streamer", "https://howtoflyfish.orvis.com/video-lessons/advanced-intermediate-fly-fishing-lessons/3-streamers/1376-9-how-to-present-a-streamer"], ["Orvis: Is It Better to Swing Streamers or Strip Them?", "https://www.orvis.com/is-it-better-to-swing-streamers-or-strip-them.html"], ["Troutbitten: Streamer Presentations", "https://troutbitten.com/2023/11/08/streamer-presentations-let-them-eat-it/"], ["Scientific Anglers: Streamer Tactics for Trout", "https://scientificanglers.com/streamer-tactics-trout/"], ["MidCurrent: How to Fish Winter Streamers", "https://midcurrent.com/?p=68453"], ["California Fly Fisher: Hooking Up", "https://calflyfisher.com/tips-and-techniques/under-the-alders-hooking-up/"],
      [T("Rudi Heger: Fliegenfischen auf Huchen", "Rudi Heger: Fly Fishing for Huchen (German)"), "https://www.rudiheger.eu/erlebniswelten/fliegenfischen/fliegenfischen-auf-huchen.html"], [T("Simfisch: Angeln auf Huchen", "Simfisch: Fishing for Huchen (German)"), "https://www.simfisch.de/angeln-auf-huchen/"], ["Fly Fishing Odec: Huchen", "https://www.flyfishingodec.com/en/huchen-fly-fishing-slovenia/"], ["Streamerfishing: Hucho hucho", "https://streamerfishing.com/hucho-hucho-europes-ultimate-streamer-fish/"]]);
    (window.SX_LISTS = window.SX_LISTS || []).push({tab: "strip", skip: "#tab-strip .uw-g", items: () => D.map(x => ({t: x.t, sub: T("Streamer führen", "Working a streamer"), text: [x.s, ...x.d, x.w, ...x.x].join(" "), show: () => { k = x.k; draw(true); return host.querySelector(".tpick"); }}))});
    draw(true);
  })();

  /* ========== Anhieb, Drill & Landung ========== */
  (function drill() {
    const host = $("#tab-drill"); if (!host || typeof FB === "undefined" || !SH.strip) return;
    const D = [
      {k: "dry", g: 1, t: T("Trockenfliege", "Dry fly"), h: T("Anhieb mit der Trockenfliege", "Setting the hook with a dry fly"), s: T("Zügig und weich nach oben", "Quick and smooth, upward"), img: cut("adams"),
        ph: [T("Fliege treibt frei, lose Schnur einholen", "Fly drifts freely, take in slack"), T("Der Fisch steigt und nimmt", "The fish rises and takes"), T("Er dreht ab: Jetzt ist das Maul zu", "It turns down: now the mouth is closed"), T("Rute zügig und weich heben", "Lift the rod quickly and smoothly")],
        d: [[T("Auslöser", "Trigger"), T("Du siehst den Ring, oder die Fliege verschwindet.", "You see the ring, or the fly disappears.")], [T("Bewegung", "Motion"), T("Rute nach oben und hinten heben, weich, ohne Reißen.", "Lift the rod up and back, smoothly, without yanking.")], [T("Kraft", "Force"), T("Wenig. Bei Haken Größe 18 und kleiner reicht es, wenn sich die Schnur streckt. Größe 8 und größer braucht mehr. Je weiter weg die Fliege liegt, desto kräftiger.", "Little. With hooks of size 18 and smaller it is enough if the line straightens. Size 8 and larger needs more. The farther the fly, the firmer the lift.")], [T("Zeitpunkt", "Timing"), T("Spritzt es, sofort. Nimmt ein großer Fisch langsam, warte, bis er abdreht, und zähle dabei ruhig bis drei.", "If it splashes, at once. If a big fish takes slowly, wait until it turns down and calmly count to three.")]],
        x: [T("Lose Schnur auf dem Wasser: Der Anhieb kommt nicht an", "Slack line on the water: the strike never arrives"), T("Zu hart bei feinem Vorfach: Es reißt", "Too hard on a fine leader: it breaks"), T("Steht der Fisch direkt unter dir, zieht ein Ruck nach oben die Fliege aus dem Maul", "If the fish is directly below you, yanking upward pulls the fly out of its mouth")]},
      {k: "euro", g: 1, t: T("Euronymphe", "Euro nymph"), h: T("Anhieb mit der Euronymphe", "Setting the hook when Euro nymphing"), s: T("Kurzer Ruck aus dem Handgelenk", "A short flick of the wrist"), img: cut("perdigon"),
        ph: [T("Schnur straff, Sighter mitführen", "Line tight, lead the sighter"), T("Der Sighter stoppt oder zuckt", "The sighter stops or twitches"), T("Kleiner Ruck, schräg stromab", "Small flick, angled downstream"), T("Fisch dran: Rute heben. Sonst treiben lassen", "Fish on: raise the rod. If not, let it drift")],
        d: [[T("Auslöser", "Trigger"), T("Jeder Stopp, jedes Zucken und jeder Sprung des Sighters. Etwa die Hälfte der Bisse kommt beim Absinken.", "Every stop, twitch or jump of the sighter. About half of the takes come while the nymph is sinking.")], [T("Bewegung", "Motion"), T("Kleiner Ruck aus dem Handgelenk, schräg stromab. Ist die Nymphe schon unter dir, schräg stromauf.", "A small flick of the wrist, angled downstream. If the nymph is already below you, angle it upstream.")], [T("Kraft", "Force"), T("Wenig, denn die Schnur ist schon straff. In kaltem Wasser oder mit winzigen Haken nur halb anziehen und spüren: Ist nichts da, Spitze senken und weitertreiben lassen.", "Little, because the line is already tight. In cold water or with tiny hooks, tighten only halfway and feel: if nothing is there, drop the tip and let it drift on.")], [T("Zeitpunkt", "Timing"), T("Sofort. Aus dem Ruck kann gleich der nächste Wurf werden.", "At once. The flick can turn straight into the next cast.")]],
        x: [T("Auf einen harten Ruck warten: Die meisten Bisse sind leise", "Waiting for a hard pull: most takes are quiet"), T("Durchhang zwischen Spitze und Nymphe", "Slack between tip and nymph"), T("Nur anschlagen, wenn du sicher bist: Ein Stopp am Grund kostet nichts", "Striking only when you are sure: a stop on the bottom costs you nothing")]},
      {k: "streamer", g: 1, t: "Streamer", h: T("Anhieb mit dem Streamer", "Setting the hook with a streamer"), s: T("Mit der Schnurhand, Rute bleibt tief", "With the line hand, rod stays low"), img: cut("zonker"),
        ph: [T("Rute zeigt tief auf die Fliege", "Rod low, pointing at the fly"), T("Biss: einfach weiterstrippen", "Take: simply keep stripping"), T("Mit der Schnurhand lang und fest durchziehen", "Pull long and firmly with the line hand"), T("Sitzt der Haken, Rute heben", "Once the hook is in, raise the rod")],
        d: [[T("Auslöser", "Trigger"), T("Gewicht oder ein Ruck in der Schnurhand.", "Weight or a tug in your line hand.")], [T("Bewegung", "Motion"), T("Weiterstrippen und dann lang durchziehen. Die Rute bleibt gerade und zeigt zum Fisch.", "Keep stripping, then pull long. The rod stays straight and points at the fish.")], [T("Kraft", "Force"), T("Viel. Dicke Haken brauchen Druck, dafür ist das Vorfach stärker.", "A lot. Thick hooks need pressure, and the leader is stronger in return.")], [T("Zeitpunkt", "Timing"), T("Erst wenn du Gewicht spürst, nicht beim ersten Zupfen.", "Only when you feel weight, not at the first nip.")], [T("Im Schwung", "On the swing"), T("Eine kleine Schlaufe Schnur halten und den Fisch sie strammziehen lassen. Dann die Rute tief zur Seite führen.", "Hold a small loop of line and let the fish pull it tight. Then sweep the rod low to the side.")]],
        x: [T("Rute hochreißen: Das zieht die Fliege vom Fisch weg", "Yanking the rod up: it pulls the fly away from the fish"), T("Nach einem Fehlbiss aufhören: Oft kommt der Fisch noch einmal", "Stopping after a missed take: the fish often comes back"), T("Lose Schnur zwischen Spitze und Fliege", "Slack between tip and fly")]},
      {k: "fight", t: T("Drill", "Fight"), h: T("Der Drill", "Fighting the fish"), s: T("Rutenwinkel und Seitendruck", "Rod angle and side pressure"), img: cut("f_rainbow"),
        ph: [T("Rute auf etwa 45 Grad, Schnur straff", "Rod at about 45 degrees, line tight"), T("Flucht: Rute tiefer, Hand weg von der Kurbel", "Run: lower the rod, hand off the reel handle"), T("Sprung: Spitze zum Fisch senken", "Jump: drop the tip toward the fish"), T("Seitendruck: flache Rute zieht den Kopf herum", "Side pressure: a low rod turns the head"), T("Er wird müde: Rute heben, beim Senken kurbeln", "It tires: raise the rod, reel while lowering")],
        d: [[T("Etwa 45°", "About 45°"), T("Grundhaltung. Der starke untere Teil der Rute arbeitet.", "The basic position. The strong lower part of the rod does the work.")], [T("30 bis 40°", "30 to 40°"), T("Mehr Zug, wenn der Fisch steht.", "More pull when the fish holds.")], [T("Fast flach", "Nearly flat"), T("Am meisten Zug. Zur Seite geführt dreht die Rute den Kopf und bringt den Fisch aus dem Gleichgewicht.", "The most pull. Swept to the side, the rod turns the head and throws the fish off balance.")], [T("Steil", "Steep"), T("Am wenigsten Zug. Gut bei feinem Vorfach und kleinen Fliegen oder um Schnur über Steine zu heben. Nie weiter als senkrecht.", "The least pull. Good with a fine leader and small flies, or to lift line over rocks. Never past vertical.")], [T("Schnur", "Line"), T("Kleine Fische über den Finger der Rutenhand einstrippen, große über die Rolle.", "Strip in small fish under the finger of your rod hand, play big ones off the reel.")], [T("Stellung", "Position"), T("Neben dem Fisch bleiben. Zieht er stromab, geh mit.", "Stay beside the fish. If it heads downstream, go with it.")]],
        x: [T("Zu lange drillen: Eine normale Forelle gehört in unter einer Minute in den Kescher, eine große in höchstens fünf", "Playing it too long: an ordinary trout belongs in the net in under a minute, a big one in five at most"), T("Die Rute weit nach hinten reißen: So bricht die Spitze", "Pulling the rod far back: that is how tips break"), T("Den Blank oberhalb des Griffs anfassen", "Holding the blank above the grip"), T("Bei der Flucht die Kurbel festhalten", "Holding on to the reel handle during a run")]},
      {k: "net", t: T("Keschern", "Netting"), h: T("Keschern", "Netting the fish"), s: T("Der Fisch kommt zum Netz, nicht umgekehrt", "The fish comes to the net, not the other way round"), img: flySrc("ag_net.webp"),
        ph: [T("Netz ins Wasser, ruhig halten", "Net in the water, hold it still"), T("Einen Schritt zurück, Kopf nach oben führen", "Take a step back, bring the head up"), T("Kopf voran über den Rahmen gleiten lassen", "Let it glide over the rim head first"), T("Netz anheben, Fisch bleibt im Wasser", "Raise the net, the fish stays in the water")],
        d: [[T("Netz", "Net"), T("Weiches Gumminetz mit großer Öffnung. Es schont Schleimhaut und Flossen.", "A soft rubber net with a wide opening. It protects slime and fins.")], [T("Haltung", "Position"), T("Vor dir, knapp unter der Oberfläche und ganz ruhig.", "In front of you, just below the surface and perfectly still.")], [T("Fisch", "Fish"), T("Erst wenn er müde ist: Kopf an die Oberfläche, dann voran über den Rahmen. Die Strömung trägt ihn hinein.", "Only when it is tired: head to the surface, then forward over the rim. The current carries it in.")], [T("Rute", "Rod"), T("Zur Seite und nach hinten. Geh lieber einen Schritt zurück, als die Rute steil zu stellen.", "To the side and back. Take a step back rather than pointing the rod straight up.")]],
        x: [T("Dem Fisch mit dem Netz nachjagen: Das löst die nächste Flucht aus", "Chasing the fish with the net: that triggers the next run"), T("Von hinten schöpfen", "Scooping from behind"), T("Zu früh keschern, solange er noch kämpft", "Netting too early, while it is still fighting")]},
      {k: "free", t: T("Zurücksetzen", "Release"), h: T("Schonend zurücksetzen", "Releasing with care"), s: T("Im Wasser lassen, bis er selbst schwimmt", "Keep it in the water until it swims off"), img: cut("f_trout"),
        ph: [T("Hände nass machen, Fisch im Wasser lassen", "Wet your hands, keep the fish in the water"), T("An der Schnur entlang zum Haken, lösen", "Follow the line to the hook and slip it out"), T("Aufrecht halten, Kopf in die sanfte Strömung", "Hold it upright, head into gentle current"), T("Warten, bis er von selbst losschwimmt", "Wait until it swims off by itself")],
        d: [[T("Hände", "Hands"), T("Nass, locker unter Bauch und Schwanzwurzel. Nicht drücken, nie an Kiemen, Augen oder Maul.", "Wet, loosely under the belly and at the tail wrist. Don’t squeeze, and never touch gills, eyes or mouth.")], [T("Haken", "Hook"), T("Schonhaken gehen am schnellsten heraus. Sitzt er tief, das Tippet knapp am Öhr abschneiden.", "Barbless hooks come out fastest. If it sits deep, cut the tippet close to the eye.")], [T("Luft", "Air"), T("Maul und Kiemen bleiben unter Wasser. Schon 10 bis 20 Sekunden an der Luft können manchen Arten schaden.", "Mouth and gills stay under water. Even 10 to 20 seconds in the air can harm some species.")], [T("Wärme", "Heat"), T("Ab etwa 21 °C ist ein Drill für Forellen oft tödlich. Dann besser nicht fischen.", "From about 21 °C (70 °F) a fight is often fatal for trout. Better not to fish then.")]],
        x: [T("Den Fisch anschieben oder ins Wasser werfen", "Pushing the fish or throwing it back"), T("Mit trockenen Händen oder trockenem Netz anfassen", "Touching it with dry hands or a dry net"), T("Loslassen, solange er noch zur Seite kippt", "Letting go while it still tips onto its side")]}
    ];
    /* Zeiten: P = Länge, s = Beginn der Schritte */
    const O = 4.1, M = {dry: {P: 8.2, T: 3.9, s: [0, 3.55, 3.98, 4.35]}, euro: {P: 7.8, T: 3.9, s: [0, 3.86, 4.12, 4.7]}, streamer: {P: 6.6, T: SH.strip.M.strip.T - O, s: [0, SH.strip.M.strip.T - O - .05, SH.strip.M.strip.T - O + .12, SH.strip.M.strip.T - O + .95]}, fight: {P: 17.5, s: [0, 2.6, 5.9, 7.9, 11.4]}, net: {P: 9.6, s: [0, 1.5, 3.3, 5.9]}, free: {P: 11.4, s: [0, 1.6, 3.4, 5.6]}};

    /* ---------- Weg des Fisches im Drill, Angler-Szene: [Zeit, x stromab, y, z] ---------- */
    const key = (K, t) => { let i = 0; while (i < K.length - 2 && t > K[i + 1][0]) i++; const a = K[i], b = K[i + 1], u = ease((t - a[0]) / (b[0] - a[0])); return a.slice(1).map((v, j) => mix(v, b[j + 1], u)); };
    const FP = [[0, 2.7, 2.4, -.3], [2.6, 2.6, 2.4, -.3], [5.4, 4.2, 2.9, -.35], [6.3, 3.9, 2.4, -.2], [7.7, 3.4, 2.2, -.2], [8.3, 3.9, 2.7, -.35], [11.2, 2.6, 2.7, -.25], [17.5, 1.7, 2.0, -.06]];
    /* Sprung zwischen J0 und J1 */
    const J0 = 6.35, J1 = 7.55, leap = t => t > J0 && t < J1 ? Math.sin(PI * (t - J0) / (J1 - J0)) : 0;
    const ROD = [[0, 45, 0, .72], [2.6, 45, 0, .72], [3.3, 24, 0, .62], [5.8, 24, 0, .55], [6.3, 6, 0, .10], [7.6, 6, 0, .08], [8.0, 18, -.2, .5], [8.8, 7, -1.0, .95], [11.0, 7, -1.05, .9], [11.8, 40, -.2, .72], [12.7, 62, -.1, .85], [13.4, 36, -.1, .55], [14.3, 62, -.1, .85], [15.0, 38, -.1, .55], [16.0, 64, -.1, .85], [16.9, 52, -.1, .7], [17.5, 50, 0, .7]];
    const reel = t => (t > 12.7 && t < 13.5) || (t > 14.3 && t < 15.1) || t > 16.1;
    const land = t => 1 - ease(t / .75), hold = (t, a, b, P) => ramp(t, a, b) * (1 - ramp(t, P - .8, P - .1));
    const scene = {
      dry: () => { const m = M.dry, F = t => [mix(-6.0, -3.3, clamp((t - .75) / (m.T - .75), 0, 1)), 4.2, mix(.02, 1.8, land(t))], S = t => hold(t, m.s[3], m.s[3] + .38, m.P);
        return {F, up: true, rod: t => { const f = F(t), u = S(t); return pose(Math.atan2(f[0], f[1]) - .15 - u * .15, mix(13, 62, u) * RAD, .05 + .5 * ramp(t, 1, m.T) * (.5 + .5 * Math.sin(t * 3.1)) * (1 - u) + .2 * u, {bend: u * .6, pull: f, slack: .5 + ramp(t, 1, m.T)}); }, sl: t => .85 * (1 - S(t)), belly: t => -.35 * (1 - S(t))}; },
      euro: () => { const m = M.euro, F = t => [mix(-4.4, -1.9, clamp((t - .75) / (m.T - .75), 0, 1)), 2.7, mix(-.6, 1.5, land(t))], S = t => hold(t, m.s[2], m.s[2] + .22, m.P), R = t => hold(t, m.s[3], m.s[3] + .6, m.P);
        return {F, up: true, rig: [50, 74, 104], rod: t => { const f = F(t), u = S(t), v = R(t); return pose(Math.atan2(f[0], f[1]) + .06 + u * .40 - v * .45, (27 + u * 7 + v * 22) * RAD, .15, {bend: u * .35 + v * .35, pull: f, slack: .3}); }, sl: () => 0, belly: () => 0}; },
      streamer: () => { const S = SH.strip.scene("strip"); return {F: t => S.F(t + O), rod: t => S.rod(t + O), sl: t => S.sl(t + O), belly: () => 0}; },
      fight: () => { const F = t => { const p = key(FP, t); p[2] += leap(t) * .85; return p; };
        return {F, rod: t => { const f = F(t), [el, da, b] = key(ROD, t), sh = .05 * Math.sin(t * 9) * (leap(t) ? 0 : 1); return pose(Math.atan2(f[0], f[1]) + da, el * RAD, 0, {bend: clamp(b + sh, 0, 1), pull: f, free: true, lh: t > 2.8 && t < 5.9 ? [-.24, .16, .98] : reel(t) ? [.15 + .05 * Math.cos(t * 13), .30 + .05 * Math.sin(t * 13), 1.02 + .16 * Math.sin(el * RAD)] : [.12, .30, 1.00 + .18 * Math.sin(el * RAD)], face: Math.atan2(f[0], f[1]) * .7 + da * .35}); }, sl: t => leap(t) * .75, belly: () => 0, fish: F}; },
      net: () => { const m = M.net, F = t => key([[0, 2.0, 3.1, -.10], [1.5, 1.8, 2.8, -.08], [3.3, 1.0, 1.75, -.04], [5.4, .09, .97, -.05], [9.6, .09, .97, -.02]], t);
        return {F, near: true, rod: t => { const u = ramp(t, 1.4, 4.6); return pose(-.55 - u * .35, mix(48, 58, u) * RAD, 0, {bend: .75 - .15 * u, pull: F(t), free: true, face: .12, wade: .62, lh: [-.28, .72, mix(.62, .42, ramp(t, 0, 1)) + .08 * ramp(t, 5.8, 7)], lean: .20 + .05 * u}); }, sl: () => 0, belly: () => 0, fish: F, net: t => [.24, 1.10, mix(.25, -.08, ramp(t, 0, 1)) + .09 * ramp(t, 5.8, 7)]}; },
      free: () => { const m = M.free, F = t => { const g = t - 7.2, q = g > 0 ? Math.min(1.7, g * g * .55) : 0; return [-q, .80 + q * .25, -.012 - q * .19]; };
        return {F, near: true, rod: t => { const u = ramp(t, 6.6, 7.4), w = bump(t, 1.6, 3.2); return pose(0, 0, 0, {rod: false, free: true, face: 0, lean: .30, wade: .95, hand: [mix(.12, .30, u) + .14 * w, mix(.77, .62, u), .945 + .10 * u + .05 * w], lh: [mix(-.17, -.32, u), mix(.77, .62, u), .945 + .10 * u]}); }, sl: () => 0, belly: () => 0, fish: F}; }
    };
    /* Fisch und Kescher am Angler */
    const std = (X, c, o) => new X.MeshStandardMaterial(Object.assign({color: c, roughness: .7, metalness: 0, side: X.DoubleSide}, o));
    /* Kescher: Rahmen in der Ebene y = 0 um den Ursprung, Stiel nach +x, Netz hängt nach unten */
    function netMesh(X, wood, mesh, deep) {
      const g = new X.Group(), a = .175, b = .135, V = (x, y, z) => new X.Vector3(x, y, z), rim = n => Array.from({length: n}, (_, i) => { const f = i / n * 2 * PI, c = Math.cos(f), s = Math.sin(f); return [a * c * (c > 0 ? 1.12 : 1), b * s * (c > 0 ? 1 - .22 * c * c : 1)]; });
      const tube = (P, r, m, close, n) => g.add(new X.Mesh(new X.TubeGeometry(new X.CatmullRomCurve3(P, close), n || P.length * 2, r, 6, close), m));
      tube(rim(30).map(([x, z]) => V(x, 0, z)), .0075, wood, true, 72); tube([V(a * 1.1, 0, 0), V(a * 1.1 + .06, 0, 0), V(a * 1.1 + .18, 0, 0), V(a * 1.1 + .34, 0, 0)], .0135, wood, false, 14);
      const N = 22, R = 7, at = (i, j) => { const [x, z] = rim(N)[i % N], u = j / R, k = Math.pow(1 - Math.pow(u, 2.3), .5) * (1 - .08 * u); return V(x * k, -deep * Math.sin(u * PI / 2), z * k); };
      for (let i = 0; i < N; i++) tube(Array.from({length: R + 1}, (_, j) => at(i, j)), .0016, mesh, false, 12); for (let j = 1; j < R; j++) tube(Array.from({length: N}, (_, i) => at(i, j)), .0016, mesh, true, 44); return g;
    }
    const prop = (S, sp) => S.fish ? {build: X => { const g = new X.Group(), q = UW.fish(sp), f = new X.Mesh(q.geo, std(X, "#ffffff", {map: q.tex, transparent: true, alphaTest: .3, roughness: .45})); f.castShadow = true; g.add(f); g.f = f; if (S.net) { g.n = netMesh(X, std(X, "#8a5a2c"), std(X, "#e8ece6"), .20); g.n.traverse(o => { o.castShadow = true; }); g.add(g.n); } return g; },
      draw: (g, t, q) => { const p = S.fish(t), e = .02, p2 = S.fish(t + e), L = S.near ? .46 : .62, J = S.near ? 0 : leap(t), f = g.f; f.visible = p[2] > -.28; f.position.copy(q.P(mir(p))); f.scale.setScalar(L / 1.18);
        if (S.net) { /* Kopf zum Kescher, müde */ f.rotation.set(0, PI + .55 - .3 * ramp(t, 3, 5), .10 * (1 - ramp(t, 4.6, 5.4)), "YXZ"); f.position.y += .02; const c = S.net(t), h = q.lh, o = q.P(mir(c)), d = h.clone().sub(o), n = g.n; const u = d.clone().normalize(); n.position.copy(h).addScaledVector(u, -.47); n.quaternion.setFromUnitVectors(new q.X.Vector3(1, 0, 0), u); }
        else if (S.near) { f.rotation.set(0, 0 + .06 * Math.sin(t * 5), 0, "YXZ"); f.rotation.y += PI; }
        else { const vz = (p2[2] - p[2]) / e; f.rotation.set(0, PI + .5 + J * .3, clamp(-vz * .30, -1.1, 1.1), "YXZ"); if (J) f.rotation.x = .5 * Math.sin(t * 16); } if (!S.near || S.net) f.translateX(L * .345); }} : null;
    const casts = {}, fishSp = q => q === "fight" ? "rainbow" : "trout";
    const cast = k => casts[k] || (casts[k] = (() => {
      const S = scene[k](), m = M[k], up = !!S.up, c = {id: "dr-" + k, s: -1, dur: m.P, e: 1, a: 1e9, f: 0, tr: 1e9, deep: true, target: mir(S.F(m.T || 0)).slice(0, 2), rod: S.rod, line: t => { const r = S.rod(t), f = S.F(t); return lay(r.tip, f, S.sl(t), S.belly(t), k !== "streamer" && m.T && t < .75 ? land(t) * 1.1 : 0); }, cam: {nah: k === "net" ? [196, 17] : k === "free" ? [180, 16] : up ? [186, 9] : k === "fight" ? [170, 9] : [166, 9], oben: [180, 84]}, inn: up || S.near || k === "fight" ? "tr" : "bl", fit: {}, prop: prop(S, fishSp(k))};
      const tips = [], way = []; for (let t = 0; t < m.P; t += .25) { const r = S.rod(t); tips.push(r.tip); way.push(mir(S.F(t)).slice(0, 2).concat(0)); }
      c.fit.nah = k === "net" ? [[-.7, 1.1, 0], [.7, 1.1, 0], [0, 0, 1.22], [.6, .4, 1.4], [-.9, 1.6, 0]] : k === "free" ? [[-.72, .9, 0], [.72, .9, 0], [0, .3, .82], [0, 1.35, -.1]] : [[0, .5, 0], [-.3, .3, 0], [.3, .3, 0], [0, 0, 1.6], [up ? -1.7 : 1.5, 0, .3]].concat(tips, k === "euro" ? [mir(S.F(m.T)).map((v, i) => i === 1 ? v - .5 : i === 2 ? .05 : v)] : k === "fight" ? [mir(S.F(6.6)).map((v, i) => i ? v : v - .45)] : []); c.fit.oben = [[-.5, -.5, 0], [.5, -.5, 0]].concat(k === "free" ? [[-1.5, 1.6, 0], [1.5, 1.6, 0]] : tips, way);
      c.src = {shore: -1.5, hoop: !S.fish}; if (S.near) c.src.flow = .5; if (S.rig) c.src.rig = S.rig; return c;
    })());

    let k = "dry", tab = "how", K = null; const cur = () => D.find(x => x.k === k);
    const TABS = [["how", T("So geht’s", "How to")], ["err", T("Fehler", "Mistakes")]];
    host.innerHTML = `<div><div class="page-head"><h2>${T("Anhieb, Drill & Landung", "Hook set, fight & landing")}</h2><p>${T("Vom Biss bis zum Zurücksetzen: oben du mit der Rute, darunter der Fisch im selben Moment.", "From the take to the release: you and the rod on top, the fish at the same moment below.")}</p></div>
      <div class="tpick fz-p six" role="tablist" aria-label="${T("Abschnitt", "Section")}">${D.map(x => `<button type="button" role="tab" data-dr="${x.k}"><img src="${x.img}" alt=""><b>${x.g ? `<small>${T("Anhieb", "Hook set")}</small> ` : ""}${E(x.t)}</b></button>`).join("")}</div>
      <div class="uw-g"><div>${frames("dr", T("Angler beim Anhieb, Drill und Landen", "Angler setting the hook, fighting and landing the fish"))}
        <ol class="tst" id="drSteps"></ol></div><div id="drCard" aria-live="polite"></div></div>
      <h3 class="sub">${T("Anhieb im Vergleich", "Hook sets compared")}</h3>
      ${cmpTbl([T("Technik", "Technique"), T("Auslöser", "Trigger"), T("Bewegung", "Motion"), T("Kraft", "Force"), T("Zeitpunkt", "Timing")], [
        [T("Trockenfliege", "Dry fly"), T("Ring an der Oberfläche", "ring on the surface"), T("Rute weich nach oben und hinten", "rod smoothly up and back"), T("wenig", "little"), T("wenn der Fisch abdreht", "when the fish turns down")],
        [T("Euronymphe", "Euro nymph"), T("Sighter stoppt oder zuckt", "sighter stops or twitches"), T("kurzer Ruck schräg stromab", "short flick angled downstream"), T("wenig", "little"), T("sofort", "at once")],
        [T("Streamer, gestrippt", "Streamer, stripped"), T("Gewicht in der Schnurhand", "weight in the line hand"), T("lang durchziehen, Rute bleibt tief", "long pull, rod stays low"), T("viel", "a lot"), T("wenn du Gewicht spürst", "when you feel weight")],
        [T("Streamer, im Schwung", "Streamer, swung"), T("Schnur zieht sich stramm", "line pulls tight"), T("Rute tief zur Seite", "rod low to the side"), T("mittel", "medium"), T("wenn die Schlaufe weg ist", "when the loop is gone")]])}
      <h3 class="sub">${T("Vor dem ersten Wurf", "Before the first cast")}</h3>
      ${ul([T("Haken leicht über den Daumennagel ziehen: Rutscht die Spitze, ist sie stumpf. Dann nachschärfen oder die Fliege wechseln.", "Draw the hook lightly across your thumbnail: if the point slides, it is dull. Sharpen it or change the fly."), T("Bremse vorher einstellen, nicht im Drill: auf etwa ein Drittel bis die Hälfte der Tragkraft des Tippets.", "Set the drag beforehand, not during the fight: to about a third to half of the tippet’s breaking strength."), T("Tippet zur Hakengröße wählen: etwa 3X für Größe 6 bis 8, 4X für 12, 5X für 14 und 6X für 20 bis 22. Feineres reißt leichter beim Anhieb.", "Match the tippet to the hook size: about 3X for sizes 6 to 8, 4X for 12, 5X for 14 and 6X for 20 to 22. Finer tippet breaks more easily on the hook set.")])}</div>`;
    foldSections(host.firstElementChild, []);
    const uB = $("#drU"), ph = phaser(uB.querySelector(".uw-cap"), $("#drSteps")), bB = $("#drB"), ang = document.createElement("div"); ang.className = "fz-ang"; ang.setAttribute("aria-hidden", "true"); $("#drA").appendChild(ang);
    function card() {
      const x = cur(); host.querySelectorAll("[data-dr]").forEach(b => b.setAttribute("aria-selected", b.dataset.dr === k));
      $("#drCard").innerHTML = `<article class="lc"><div class="lc-t"><h3>${E(x.h)}</h3><span>${E(x.s)}</span></div>
        <div class="seg lc-s" role="tablist">${TABS.map(([a, l]) => `<button type="button" role="tab" data-dt="${a}" aria-selected="${a === tab}" class="${a === tab ? "on" : ""}">${l}</button>`).join("")}</div>
        ${tab === "how" ? dl(x.d) : ul(x.x, " x")}</article>`;
    }
    const seg = () => { const m = M[k], s = m.s, W = T("Drift", "Drift"), B = [m.T, m.T + .16, "b", T("Biss", "Take")];
      if (k === "dry") return [[0, .75, "c", T("Wurf", "Cast")], [.8, m.T - .02, "d", W], B, [s[2] + .1, s[3], "p", ""], [s[3], s[3] + .8, "s", T("Anhieb", "Set")]];
      if (k === "euro") return [[0, .75, "c", T("Wurf", "Cast")], [.8, m.T - .02, "d", W], B, [s[2], s[2] + .5, "s", T("Anhieb", "Set")], [s[3], m.P - .5, "m", ""]];
      if (k === "streamer") return SH.strip.M.strip.z.filter(z => z[0] >= O).map(([a, d], i) => [a - O, a + d - O, "z", i ? "" : T("Zug", "Pull")]).concat([B, [m.T + .2, m.T + .9, "s", T("Anhieb", "Set")], [m.T + .95, m.P - .5, "m", T("Rute heben", "Raise rod")]]);
      const L = {fight: [["c", T("Halten", "Hold")], ["z", T("Flucht", "Run")], ["b", T("Sprung", "Jump")], ["m", T("Seitlich", "Side")], ["d", T("Heben und kurbeln", "Raise and reel")]], net: [["c", T("Netz", "Net")], ["p", T("Führen", "Lead")], ["z", T("Hinein", "In")], ["s", T("Anheben", "Lift")]], free: [["c", T("Nass", "Wet")], ["z", T("Haken", "Hook")], ["p", T("Halten", "Hold")], ["s", T("Warten", "Wait")]]}[k];
      return L.map(([c, t], i) => [s[i] + (i ? .03 : 0), s[i + 1] || m.P, c, t]); };
    const tick = t => { const m = M[k]; let i = m.s.length - 1; while (i && t < m.s[i]) i--; ph(i, cur().ph); const b = bB.lastElementChild; if (b) b.style.left = (t / m.P * 100).toFixed(2) + "%";
      ang.hidden = k !== "fight"; if (k === "fight") { const a = Math.round(key(ROD, t)[0] / 5) * 5; if (ang._a !== a) { ang._a = a; ang.textContent = T("Rute ", "Rod ") + a + "°"; } } };

    /* ---------- Unter Wasser ---------- */
    const mo = f => { const c = Math.cos(f.yaw) * Math.cos(f.pit), l = f.L * .352; return [f.x - l * c, f.y + f.L * .02 + l * Math.sin(f.pit), f.z + l * Math.sin(f.yaw) + .06]; };
    const eyeOf = s => { const a = UWK.at(s.id), dx = (a[0] - .5) * s.w * (s.flip ? -1 : 1), dy = (.5 - a[1]) * s.w * s.ar, c = Math.cos(s.rot), n = Math.sin(s.rot); return [s.x + dx * c - dy * n, s.y + dx * n + dy * c, s.z]; };
    const shake = (f, g) => { const q = Math.exp(-g * .5); f.x += Math.sin(g * 11) * .018 * q; f.yaw += Math.sin(g * 9) * .3 * q * ease(g / .3); f.hz = 3.2; f.amp = 1.3 * q + .5; };
    const swim = (f, x, y, z, yaw, pit, dt, base) => { const sp = dt > 0 ? Math.min(2.5, Math.hypot(x - f.x, y - f.y) / dt) : 0; f.s = mix(f.s || 0, sp, .15); f.x = x; f.y = y; f.z = z; f.yaw = yaw; f.pit = pit; f.hz = (base || 1.3) + f.s * 2.4; f.amp = .55 + Math.min(1.1, f.s * 1.4); f.mo = 0; };
    /* Wasserweg im Drill: [Zeit, x, y (Anteil der Tiefe), Drehung, Neigung]; Drehung 0 = Kopf nach links zum Angler, 3,1 = nach rechts weg */
    const UP = [[0, .12, -.60, .10, .02], [2.5, .10, -.58, .05, .06], [3.1, .06, -.60, 2.75, -.04], [5.3, .50, -.70, 2.95, -.05], [6.0, .46, -.56, 1.0, .35], [6.35, .40, -.10, .25, .95]], UQ = [[7.55, .18, -.08, .15, -.95], [8.0, .20, -.55, 1.6, -.25], [8.7, .38, -.62, 2.75, -.05], [9.6, .30, -.58, 1.9, .02], [11.3, -.05, -.48, .35, .10], [12.6, -.12, -.36, .1, .22], [13.4, -.08, -.38, .1, .08], [14.3, -.22, -.26, .1, .26], [15.0, -.19, -.28, .1, .10], [16.0, -.32, -.16, .05, .24], [17.5, -.34, -.14, .05, .12]];
    const U = {
      dry(v, t, dt, tau) {
        const m = M.dry, f = v.fish[0], s = v.spr.adams, W = v.W / 2, De = v.D, A = v.o.air, al = ease(tau / .25) * (1 - ease((tau - m.P + .6) / .45)), got = tau > m.T, home = [W * .12 + f.L * .36, -De * .55, -.30], q = [W * .12, -.004, -.16], g = clamp((tau - .75) / (m.T - .75), 0, 1), fall = ease(tau / .75), set = hold(tau, m.s[3], m.s[3] + .38, m.P);
        s.on = s.flip = true; s.x = mix(-W * .84, q[0], g); s.y = (tau < .75 ? mix(A * .8, v.wave(s.x), fall) : v.wave(s.x)) + (UWK.at("adams")[2] - .5) * s.w * s.ar; s.z = -.16; s.rot = .035 * Math.sin(t * 2.2); s.a = al * (got ? 1 - ease((tau - m.T) / .08) : 1);
        hunt(f, home, q, tau, m.T, dt, {lead: 1.5, back: 1.5, pit: null}); if (got && f.l0 < m.T) v.ring(q[0], .018); f.l0 = tau; if (tau > m.s[3]) shake(f, tau - m.s[3]);
        const e = got ? mo(f) : eyeOf(s), sl = 1 - set, top = [W + .08, A * .9, -.05]; if (e[1] < -.02 && sl > .05) { const X0 = [e[0] + .10, .004 + v.wave(e[0] + .1), -.1]; v.line(0, [e, [mix(e[0], X0[0], .4), mix(e[1], X0[1], .55), -.13], X0], 1.5, "#eef3df", al); v.line(1, [X0, [mix(X0[0], top[0], .4), mix(.006 + .015 * Math.sin(tau * 2), A * .4, set), -.08], [mix(X0[0], top[0], .75), mix(A * .16, A * .7, set), -.06], top], 2, "#d7e04a", al); }
        else { v.line(0, null); v.line(1, [e, [mix(e[0], top[0], .35), mix(mix(e[1], top[1], .35), .006 + v.wave(e[0] + .2), sl), -.1], [mix(e[0], top[0], .7), mix(mix(e[1], top[1], .7), A * .14, sl), -.07], top], 2, "#d7e04a", al); }
      },
      euro(v, t, dt, tau) {
        const m = M.euro, f = v.fish[0], s = v.spr.perdigon, W = v.W / 2, De = v.D, A = v.o.air, al = ease(tau / .25) * (1 - ease((tau - m.P + .6) / .45)), got = tau > m.T, q = [W * .02, -De + .13, -.17], home = [q[0] + f.L * .60, -De + .10 + f.L * .1, -.34], g = clamp((tau - .75) / (m.T - .75), 0, 1), fall = ease(tau / .75), bite = ease((tau - m.T) / .15) * (1 - ease((tau - m.s[2]) / .2)), flick = hold(tau, m.s[2], m.s[2] + .2, m.P), up = hold(tau, m.s[3], m.s[3] + .7, m.P);
        s.on = s.flip = true; s.x = mix(-W * .84, q[0], g); s.y = tau < .75 ? mix(A * .8, -.01, fall) : mix(-.01, q[1], ease((tau - .75) / 1.5)); s.z = -.17; s.rot = -.25 + .05 * Math.sin(t * 2.4); s.a = al * (got ? 1 - ease((tau - m.T) / .08) : 1);
        hunt(f, home, q, tau, m.T, dt, {lead: 1.1, back: 3, pit: -.06}); if (tau > m.s[2]) shake(f, tau - m.s[2]);
        const e = got ? mo(f) : eyeOf(s), R = [Math.max(e[0], -W * .9) + .24 + flick * .20 - bite * .012 - up * .06, A * .74 - flick * .03 + up * A * .2 - bite * .015, -.05], y0 = .05 + bite * -.012 + up * .06, y1 = y0 + (R[1] - y0) * .58, at = y => { const u = clamp((R[1] - y) / (R[1] - e[1] || 1), 0, 1); return [mix(R[0], e[0], u), mix(R[1], e[1], u), -.12]; }, ym = (y0 + y1) / 2;
        if (tau < .75) { v.line(5, [R, e], 1.5, "#eef3df", al); [6, 7, 8].forEach(i => v.line(i, null)); } else { v.line(5, [R, at(y1)], 1.6, "#e9efe2", al); v.line(6, [at(y1), at(ym)], 3.6, "#ff4f9a", al); v.line(7, [at(ym), at(y0)], 3.6, "#d8f03a", al); v.line(8, [at(y0), at(mix(y0, e[1], .5)), e], 1.4, "#eef3df", al * .95); }
        v.line(2, [[W * 1.2, A * 1.2, -.05], [mix(W * 1.1, R[0], .55), mix(A * 1.2, R[1], .66), -.05], R], 3.6, "#23211f", 1);
      },
      streamer(v, t, dt, tau) { SH.as("strip", () => SH.strip.frame(v, t, dt, tau + O)); },
      fight(v, t, dt, tau) {
        const f = v.fish[0], W = v.W / 2, De = v.D, A = v.o.air, air = tau > 6.35 && tau < 7.55; let x, y, yaw, pit;
        if (air) { const u = (tau - 6.35) / 1.2; x = mix(.40, .18, u) * W; y = -.09 * De + Math.sin(PI * u) * (A * .52 + .09 * De); yaw = .2 + .5 * Math.sin(tau * 17) * Math.sin(PI * u); pit = mix(.95, -.95, u); }
        else { const p = key(tau <= 6.35 ? UP : UQ, tau); x = p[0] * W; y = p[1] * De; yaw = p[2] + .12 * Math.sin(tau * 7); pit = p[3]; x += .010 * Math.sin(tau * 8.2); }
        if (air !== f.air && f.l0 < tau) v.ring(f.x, .034); f.air = air; f.l0 = tau; swim(f, x, y, -.30, yaw, pit, dt, 2.2); if (air) { f.hz = 5; f.amp = 1.6; }
        const e = mo(f), [el, da, b] = key(ROD, tau), X = -(W + .08), lj = air ? 1 : 0, yE = clamp(mix(.05, A * 1.05, (el - 5) / 60), .03, A * 1.1); f.sg = mix(f.sg || 0, lj, 1 - Math.exp(-dt * 9)); const P = [e, [mix(e[0], X, .5), mix(e[1], yE, .5) - f.sg * .16, -.12], [X, yE - f.sg * .05, -.06]];
        /* über Wasser gelbe Schnur, darunter das Vorfach */
        const c = e[1] < 0 && yE > 0 ? clamp(-e[1] / (yE - e[1]), .02, .95) : 0, S = c ? [mix(e[0], X, c), .002, -.1] : null; if (S && f.sg < .3) { v.line(0, [e, S], 1.7, "#eef3df", 1); v.line(1, [S, [mix(S[0], X, .5), mix(0, yE, .5), -.08], P[2]], 2.5, "#d7e04a", 1); } else { v.line(0, null); v.line(1, P, 2, "#d7e04a", 1); }
      },
      net(v, t, dt, tau) {
        const m = M.net, f = v.fish[0], W = v.W / 2, De = v.D, A = v.o.air, N = v.net, nx = -W * .14, dip = ramp(tau, 0, 1), lift = ramp(tau, 5.9, 7.2), ny = mix(A * .6, -.21, dip) + .20 * lift, p = key([[0, .66, -.24, .25, .02], [1.5, .56, -.20, .2, .06], [3.3, .16, -.11, .1, .20], [5.3, -.13, -.135, .0, .04], [9.6, -.13, -.125, .0, .0]], tau);
        if (N) { N.visible = true; N.position.set(nx, ny + .006 * Math.sin(t * 1.3) * dip, -.32); N.rotation.set(0, PI - .10, 0, "YXZ"); N.rotation.z = -.20 * (1 - lift * .7); N.scale.setScalar(1.72 * v.H / 1.5); }
        swim(f, p[0] * W + .006 * Math.sin(t * 3), p[1] * De / 1.02 + .006 * Math.sin(t * 1.7) + .01 * lift, -.32, p[2] + .05 * Math.sin(t * 2.3), p[3], dt, 1.1); f.amp *= .8;
        const e = mo(f), go = 1 - .0 * lift, X = [mix(-W * .1, -W * .55, ramp(tau, 1, 4)), A * 1.15, -.05], c = clamp(-e[1] / (X[1] - e[1]), .02, .95), S = [mix(e[0], X[0], c), .002, -.12]; v.line(0, [e, S], 1.7, "#eef3df", go); v.line(1, [S, X], 1.7, "#eef3df", go);
      },
      free(v, t, dt, tau) {
        const f = v.fish[0], W = v.W / 2, De = v.D, H = v.hands, off = ramp(tau, 6.5, 7.4), g = Math.max(0, tau - 7.0), go = g * g * .42, y = -De * .44, s = v.spr.adams, un = ramp(tau, 2.0, 3.0), life = ramp(tau, 3.4, 6.6);
        swim(f, W * .10 - go - .004 * Math.sin(t * 2), y + .006 * Math.sin(t * 1.4) - Math.min(.16, go * .22), -.36, .04 * Math.sin(t * 2.2) * (1 + life), 0, dt, .9 + life * .9); f.amp = .30 + .5 * life + Math.min(1, go * 2); f.on = f.x > -W - f.L; f.mo = .35 + .35 * Math.sin(t * 5.2);
        const e = mo(f), hk = bump(tau, 1.7, 3.3); s.on = tau < 3.6; s.a = 1 - ease((tau - 3.1) / .4); s.flip = false; s.x = e[0] - .010 - un * .16; s.y = e[1] + un * .26; s.z = -.22; s.rot = .5 - un * .9; const l = eyeOf(s); v.line(0, s.on ? [l, [l[0] - .02, mix(l[1], v.o.air, .5), -.18], [l[0] - .05 - un * .1, v.o.air * 1.1, -.15]] : null, 1.5, "#eef3df", s.a);
        if (H) { const q = f.L / .42; const back = off * .55; /* Bauch: Handfläche nach oben; Schwanzwurzel: von oben */
          H.a.position.set(W * .10 - f.L * .09 - hk * .15 * f.L, y - f.L * .115 + back * .55 - hk * .0, -.44 - back * .9); H.a.rotation.set(0, 0, 0); H.a.scale.setScalar(q * 1.02); H.b.position.set(W * .10 + f.L * .385, y + f.L * .055 + back * .55, -.46 - back * .9); H.b.scale.setScalar(q * 1.02); }
      }
    };
    /* eigene Körper der Bühne: Kescher und Hände */
    function build(v) {
      const X = window.THREE, add = o => { UW.state.S.set.add(o); return o; }; v.net = v.hands = null; if (k !== "net" && k !== "free") return;
      /* Hand und Unterarm drehen sich getrennt am Handgelenk; Finger zeigen zum Betrachter, rh und ra = Neigung nach unten, down = Handfläche nach unten */
      const parts = (s, curl, rh, ra, down) => { const [h, a] = PERSON.hand(s, curl), g = new X.Group(), put = (m, rx, sx) => { const i = new X.Group(), o = new X.Group(); m.rotation.y = -PI / 2; m.scale.x = sx; i.add(m); if (down) i.rotation.z = PI; o.add(i); o.rotation.x = rx; g.add(o); }; put(new X.Mesh(h, UW.solid("#a87a60")), rh, 1); put(new X.Mesh(a, UW.solid("#3d626b")), ra, 2.4); return add(g); };
      if (k === "net") { /* linke Hand am Stiel, der Arm kommt von oben */
        v.net = add(netMesh(X, UW.solid("#8a5a2c"), UW.solid("#e6ebe4"), .20)); const [h, a] = PERSON.hand(-1, [.95, 1.0]), g = new X.Group(), q = .77, am = new X.Mesh(a, UW.solid("#3d626b")); am.scale.x = 2.4; am.rotation.z = -.35; g.add(new X.Mesh(h, UW.solid("#a87a60")), am);
        g.matrixAutoUpdate = false; g.matrix.makeBasis(new X.Vector3(0, -1, 0), new X.Vector3(0, 0, -1), new X.Vector3(1, 0, 0)).scale(new X.Vector3(q, q, q)).setPosition(.42, .062 * q, .027 * q); v.net.add(g); v.hands = {}; }
      else v.hands = {a: parts(1, [.10, .22], -.10, .95, false), b: parts(1, [.55, .62], .30, .95, true)};
    }
    const opts = () => {
      if (k === "streamer") return Object.assign(SH.as("strip", () => SH.strip.opts()), {build});
      const asp = uB.clientWidth / Math.max(1, uB.clientHeight) || 1.5, big = asp < 1.4 ? .92 : 1, dry = k === "dry", euro = k === "euro", D1 = euro ? .95 : k === "net" || k === "free" ? .80 : 1.02, air = euro ? .52 : k === "fight" ? .44 : .34, H = air + D1 * 1.12 + .03;
      const st = k === "net" || k === "free" ? [[-.92, -1.0, .14], [.62, -1.3, .16], [.95, -.8, .12], [-.30, -1.8, .2]] : [[-.86, -.95, .17], [.30, -1.15, .22], [.88, -.75, .15], [-.25, -1.9, .24]];
      return {D: D1, air, fresh: 1, flow: k === "net" || k === "free" ? .22 : .42, rough: k === "free" ? .010 : .014, murk: .22, weed: 18, seed: dry ? 21 : 31, stones: st, build, sprites: dry || k === "free" ? [{id: "adams", src: cut("adams"), w: (dry ? .155 : .10) * H * big, on: false, order: 7}] : euro ? [{id: "perdigon", src: cut("perdigon"), w: .135 * H * big, on: false}] : [], fish: [{sp: fishSp(k), L: (k === "free" ? .50 : k === "net" ? .37 : .36) * H * big, x: 9, y: -.8, z: -.4}]};
    };
    function frame(v, t, dt, tau) { if (!v.fish[0]) return; for (const i in v.spr) v.spr[i].on = false; if ((k === "dry" || k === "free") && !v.spr.adams || k === "euro" && !v.spr.perdigon) return; U[k](v, t, dt, tau); }
    function draw(fresh) {
      card(); const x = cur(), m = M[k]; if (!fresh) return; steps($("#drSteps"), x.ph); beat(bB, seg(), m.P);
      if (!K) { K = kit({host, a: $("#drA"), P: () => M[k].P, cast: () => cast(k), frame, tick}); K.S = stage(uB, Object.assign(opts(), {frame: (v, t, dt) => K.frame(v, t, dt), label: T("Fisch unter Wasser: Biss, Drill, Keschern, Zurücksetzen", "Fish under water: take, fight, netting, release")})); uB._s = K.S; } else K.S.set(opts());
      K.start(RM.matches ? (m.T ? m.T - .4 : m.P * .5) : 0);
    }
    jump($("#drSteps"), () => M[k].s.map((a, i) => i === 1 && M[k].T ? M[k].T - .7 : a), () => K);
    host.addEventListener("click", e => {
      let b = e.target.closest("[data-dr]"); if (b) { k = b.dataset.dr; draw(true); return; }
      b = e.target.closest("[data-dt]"); if (b) { tab = b.dataset.dt; card(); host.querySelector(`[data-dt="${tab}"]`).focus({preventScroll: true}); }
    });
    window.FUEHREN = Object.assign(window.FUEHREN || {}, {drill: D});
    (window.SX_LISTS = window.SX_LISTS || []).push({tab: "drill", skip: "#tab-drill .uw-g", items: () => D.map(x => ({t: x.h, sub: T("Anhieb, Drill & Landung", "Hook set, fight & landing"), text: [x.s, ...x.d.map(y => y.join(" ")), ...x.x].join(" "), show: () => { k = x.k; draw(true); return host.querySelector(".tpick"); }}))});
    addSrc("drill", [["MidCurrent: Trout Setting vs. Strip Setting", "https://midcurrent.com/techniques/ask-midcurrent-trout-setting-vs-strip-setting/"], ["Hatch Magazine: 5 Tips for Better Hook Sets", "https://www.hatchmag.com/articles/sealing-deal-5-tips-better-hook-sets/7715942"], ["MidCurrent: Big Dry, Little Dry, Making the Set", "https://midcurrent.com/experts/big-dry-little-dry-making-the-set/"], ["California Fly Fisher: Hooking Up", "https://calflyfisher.com/tips-and-techniques/under-the-alders-hooking-up/"], ["Tackle Village: How to Set the Hook", "https://tacklevillage.com/how-to-set-the-hook-fly-fishing/"], ["Red’s Fly Fishing: Half Check Set", "https://redsflyfishing.com/blogs/yakima-river-fishing-report/half-check-set-for-light-takes-and-cold-water"], ["Fly Fisherman: Tactics for Contact Nymphing", "https://www.flyfisherman.com/editorial/tips-tactics-for-contact-nymphing/384816"], ["Field & Stream: Euro Nymphing for Trout", "https://www.fieldandstream.com/stories/fishing/fly-fishing/euro-nymphing-for-trout-fishing"],
      ["Fly Fisherman: 10 Tips for Fighting Trout", "https://www.flyfisherman.com/editorial/10-tips-fighting-trout/505304"], ["Fly Fisherman: How to Fight Fish", "https://www.flyfisherman.com/editorial/how-to-fight-fish/151710"], ["Vail Valley Anglers: How to Play, Land and Net Trout", "https://blog.vailvalleyanglers.com/how-to-play-land-and-net-trout/"], ["Tackle Village: How to Net a Fish", "https://tacklevillage.com/how-to-net-a-fish/"], ["Virginia DWR: Catch-and-Release Best Practices", "https://dwr.virginia.gov/blog/grab-a-big-net-and-keep-your-hands-wet-catch-and-release-best-practices/"], ["USGS: Air Exposure and Survival of Cutthroat Trout", "https://www.usgs.gov/publications/effects-air-exposure-survival-yellowstone-cutthroat-trout-angled-a-stream-warm-water"], ["Keep Fish Wet: Principles", "https://www.keepfishwet.org/principles"], ["Keep Fish Wet: Tips", "https://www.keepfishwet.org/tips"], ["California Fly Fisher: Staying Sharp", "https://calflyfisher.com/tips-and-techniques/gearhead-staying-sharp/"], ["MidCurrent: How to Set Fly Reel Drags", "https://midcurrent.com/?p=10363"]]);
    draw(true);
  })();
})();
