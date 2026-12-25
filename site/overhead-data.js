"use strict";
/* Einhandwürfe (Überkopfwurf und Varianten): nur Daten. Rechnen, Zeichnen und Abspielen: cast-anim.js
   Keyframe = [Zeit in s, Rute Richtung in Grad (0 = zum Ziel, + = rechts), Rute Höhe in Grad (90 = senkrecht), Schnur, Handversatz].
   Schnurformen (berechnet in cast-anim.js aus der Lage der Rutenspitze): W liegt auf dem Wasser, S gestreckt,
   F Schlaufe nach vorne, B Schlaufe nach hinten. 12 Uhr = Rute senkrecht, jede Stunde 30 Grad: 11 Uhr = Höhe 60 nach vorne,
   13 Uhr = Höhe 60 nach hinten. Normale Würfe laufen von 13 bis 11 Uhr, weite von 14 bis 10 Uhr, nur der Steeple stoppt hinten bei 12 Uhr.
   f = Ende der Rutenbewegung (Spur), e = ab hier wird die Spur blass, s = Strömung nach rechts (1), lab = Beschriftungen.
   Die Rute ist in allen Würfen leicht zur Seite gekippt (geo.tilt), damit die Schlaufe auch von oben und von hinten zu sehen ist. */
const OVERHEAD_DATA = (function () {
  const k = (t, az, el, l, ho) => ho ? [t, az, el, l, ho] : [t, az, el, l];
  /* mit eigener Kippung der Rute (Grad zur Seite der Rutenhand), für Würfe, die die Ebene wechseln */
  const kt = (t, az, el, l, ti, ho) => [t, az, el, l, ho || null, ti];
  /* Schlag von a bis b: die Rute biegt sich, die Spitze läuft gerade (cast-anim.js, prep) */
  const sk = (kf, a, b) => Object.assign(kf, {sk: [a, b]});
  const W = o => Object.assign({l: "W"}, o);
  const S = (g, a, o) => Object.assign({l: "S", g, a}, o);
  const F = (u, h, o) => Object.assign({l: "F", u, h}, o);
  const B = (u, h, o) => Object.assign({l: "B", u, h}, o);
  /* In der Mitte des Schlags sinkt die Hand etwas, damit die Spitze gerade läuft */
  const mid = dz => [0, 0.05, dz];
  /* Abheben: Spitze tief, langsam bis 10:30 heben */
  const lift = (t0, o) => [k(t0, 0, 8, W(o)), k(t0 + 0.5, 0, 45, W(o))];
  /* Rückwurf: hoch und zurück, Stopp bei 13 Uhr, Schlaufe rollt ab, Pause mit leichter Drift */
  const backcast = (t0, o) => [sk(k(t0 + 0.16, 0, 82, B(0, 0.5, o), mid(-0.24)), t0, t0 + 0.32), k(t0 + 0.32, 180, 60, B(0.1, 0.45, o)),
    k(t0 + 0.55, 180, 59, B(0.45, 0.4, o)), k(t0 + 0.8, 180, 58, B(0.8, 0.35, o)), k(t0 + 0.88, 180, 57, B(0.93, 0.3, o)), k(t0 + 0.95, 180, 57, S(-1, -7, o)), k(t0 + 1.15, 180, 57, S(-1, -8, o))];
  /* Vorwurf: Stopp bei 11 Uhr, Schlaufe rollt zum Ziel, die Spitze geht mit der Schnur nach unten; air = die Schnur bleibt in der Luft (Leerwurf) */
  const forward = (t0, o, air) => [sk(k(t0 + 0.16, 0, 89, F(0, 0.5, o), mid(-0.3)), t0, t0 + 0.32), k(t0 + 0.32, 0, 60, F(0.1, 0.4, o)),
    k(t0 + 0.55, 0, 57, F(0.45, 0.38, o)), k(t0 + 0.8, 0, air ? 56 : 52, F(0.8, 0.35, o)), k(t0 + 0.88, 0, air ? 56 : 49, F(0.93, 0.3, o)), k(t0 + 0.95, 0, air ? 56 : 45, S(1, air ? -4 : -8, o))];
  /* nur bis zum Stopp vorne (für Würfe, die danach etwas anderes machen) */
  const toStop = (t0, o) => forward(t0, o).slice(0, 2);
  const laydown = (t0, o) => [k(t0 + 0.4, 0, 10, W(o)), k(t0 + 1, 0, 8, W(o))];
  const st = list => list.map(([t, de, en]) => [t, T(de, en)]);
  const same = [0, "Abheben und Rückwurf wie beim Überkopfwurf", "Lift and back cast as in the overhead cast"];
  const LOOP = T("Schlaufe", "Loop"), SIDE = T("von der Seite", "from the side"), BEHIND = T("von hinten", "from behind");
  /* Seitwurf: Wurfebene um 75 Grad zur Seite gekippt */
  const TL = {tilt: 75};
  /* Weiter Wurf: die Hand geht hinten zurück und vorne weit nach vorne */
  const HB = [0, -0.3, 0.02], HF = [0, 0.35, 0];
  /* Umgedrehte Schlaufe: Fliegenschenkel unten, der obere Schenkel fällt steil von der Spitze ab */
  const IV = {inv: 1, drop: 0.7, L: 4.8};
  /* Schlangenwurf: Schnur in Bögen, die die Strömung nach und nach gerade zieht */
  const wig = [[[0.5, 3.8, 0.45], [0, 4.75, 0], [0.65, 5.75, 0], [0, 6.7, 0], [0.3, 7.6, 0]],
    [[0.8, 3.85, 0.45], [0.6, 4.8, 0], [1.2, 5.75, 0], [0.9, 6.7, 0], [1.15, 7.6, 0]],
    [[1.1, 3.8, 0.45], [1.45, 4.75, 0], [1.75, 5.7, 0], [1.95, 6.65, 0], [2.05, 7.6, 0]]];

  const casts = {
    pick: {name: T("Überkopfwurf", "Overhead cast"), arcs: [[0.5, 0.82, 1.6], [1.65, 1.97, 2.6]], vs: ["seite", "hinten"], f: 2.05, cv: "seite", bank: SIDE,
      k: [...lift(0), ...backcast(0.5), ...forward(1.65), ...laydown(2.6)],
      lab: [{t: [0.82, 1.6], i: 0, txt: T("Stopp: 13 Uhr", "Stop: 1 o'clock"), v: "seite", dx: -10, dy: -10, a: "end", o: [22, -34]},
        {t: [1.97, 2.6], i: 0, txt: T("Stopp: 11 Uhr", "Stop: 11 o'clock"), v: "seite", dx: 10, dy: -18},
        {t: [0.9, 1.4], i: 2, txt: LOOP, v: "seite", dx: -8, dy: 4, a: "end"}, {t: [2.05, 2.5], i: 2, txt: LOOP, v: "seite", dx: 0, dy: 20, a: "middle"}],
      st: st([[0, "Spitze tief, keine lose Schnur. Langsam bis 10:30 heben, die Schnur gleitet vom Wasser", "Tip low, no slack. Lift slowly to 10:30, the line slides off the water"],
        [0.5, "Rückwurf: nach oben und hinten beschleunigen, knackiger Stopp bei 13 Uhr", "Back cast: accelerate up and back, crisp stop at 1 o'clock"],
        [0.82, "Die Schlaufe rollt hinter dir ab", "The loop unrolls behind you"],
        [1.45, "Kurze Pause, bis die Schnur fast gestreckt ist", "Brief pause until the line is almost straight"],
        [1.65, "Vorwurf: beschleunigen, Stopp bei 11 Uhr", "Forward cast: accelerate, stop at 11 o'clock"],
        [1.97, "Die Schlaufe rollt zum Ziel ab", "The loop unrolls toward the target"],
        [2.6, "Spitze senken, die Schnur legt sich gestreckt ab", "Lower the tip, the line lays down straight"]])},
    false: {name: T("Leerwurf", "False cast"), vs: ["seite", "hinten"], f: 4.25, bank: BEHIND,
      k: [...lift(0), ...backcast(0.5), ...forward(1.65, {}, true), k(2.7, 0, 55, S(1, -5)), ...backcast(2.7, {low: 3}), ...forward(3.85), ...laydown(4.8)],
      st: st([[0, "Schnur vom Wasser heben bis 10:30", "Lift the line off the water to 10:30"],
        [0.5, "Rückwurf, Stopp bei 13 Uhr", "Back cast, stop at 1 o'clock"],
        [1.65, "Vorwurf, aber nicht ablegen: die Schnur bleibt in der Luft", "Forward cast, but don't lay it down: the line stays in the air"],
        [2.7, "Kurz bevor die Schnur vorne gestreckt ist oder fällt: nächster Rückwurf", "Just before the line straightens in front or starts to fall: next back cast"],
        [3.85, "Letzter Vorwurf zum Ziel", "Final forward cast to the target"],
        [4.8, "Spitze senken, ablegen", "Lower the tip, lay down"]])},
    haul: {name: T("Doppelzug", "Double haul"), arcs: [[0.5, 0.82, 1.6], [1.65, 1.97, 2.6]], vs: ["seite", "hinten"], f: 2.05,
      /* Schnurhand: 0 an der Rutenhand, 1 ganz nach unten gezogen */
      hl: [[0, 0], [0.5, 0], [0.66, 0.3], [0.82, 1], [1.1, 0.55], [1.45, 0.2], [1.65, 0.15], [1.81, 0.4], [1.97, 1], [3.6, 1]],
      k: [...lift(0, {fy: 6.2}),
        sk(k(0.66, 180, 82, B(0, 0.5, {L: 4}), [0, -0.1, -0.4]), 0.5, 0.82), k(0.82, 180, 30, B(0.1, 0.42, {L: 4}), HB), k(1.05, 180, 29, B(0.45, 0.38, {L: 4}), HB), k(1.3, 180, 28, B(0.8, 0.34, {L: 4}), HB),
        k(1.38, 180, 28, B(0.93, 0.3, {L: 4}), HB), k(1.45, 180, 28, S(-1, -2, {L: 4}), HB), k(1.65, 180, 28, S(-1, -3, {L: 4}), HB),
        sk(k(1.81, 0, 90, F(0, 0.5, {L: 4}), [0, 0.1, -0.45]), 1.65, 1.97), k(1.97, 0, 30, F(0.1, 0.4, {L: 4.4}), HF), k(2.2, 0, 29, F(0.45, 0.38, {L: 4.9}), HF),
        k(2.45, 0, 27, F(0.8, 0.35, {L: 5.2}), HF), k(2.53, 0, 26, F(0.93, 0.3, {L: 5.1}), HF), k(2.6, 0, 25, S(1, -5, {L: 5}), HF), ...laydown(2.6)],
      lab: [{t: [0.82, 1.6], i: 0, txt: T("Stopp: 14 Uhr", "Stop: 2 o'clock"), v: "seite", dx: -10, dy: -10, a: "end", o: [22, -34]}, {t: [1.97, 2.6], i: 0, txt: T("Stopp: 10 Uhr", "Stop: 10 o'clock"), v: "seite", dx: 10, dy: -18}],
      st: st([[0, "Abheben, die Schnurhand hält die Schnur nah an der Rutenhand", "Lift, the line hand holds the line close to the rod hand"],
        [0.5, "Rückwurf mit Zug: die Schnurhand zieht die Schnur nach unten durch die Ringe, Stopp für den weiten Wurf bei 14 Uhr", "Back cast with a haul: the line hand pulls the line down through the guides, stop at 2 o'clock for the long cast"],
        [0.82, "Pause: die Schnurhand geht zurück Richtung Rolle, nicht bis zum ersten Ring", "Pause: the line hand drifts back toward the reel, not up to the stripping guide"],
        [1.65, "Vorwurf mit zweitem, festerem Zug", "Forward cast with a second, firmer haul"],
        [1.97, "Stopp bei 10 Uhr und loslassen: die Schnur schießt durch die Ringe", "Stop at 10 o'clock and let go: the line shoots through the guides"],
        [2.6, "Ablegen", "Lay down"]])},
    side: {name: T("Seitwurf", "Side cast"), vs: ["hinten", "seite"], f: 2.05, tilt: 0, branch: [2.5, 6.5, 3.1], cv: "hinten", bank: BEHIND,
      k: [k(0, 40, 6, W()), k(0.5, 75, 15, W()),
        sk(k(0.66, 95, 18, B(0, 0.5, TL), [-0.6, 0, 0]), 0.5, 0.82), k(0.82, 135, 18, B(0.1, 0.45, TL)), k(1.05, 138, 17, B(0.45, 0.4, TL)), k(1.3, 140, 16, B(0.8, 0.35, TL)),
        k(1.45, 140, 16, S(-1, -3, TL)), k(1.65, 140, 16, S(-1, -3, TL)),
        sk(k(1.81, 90, 18, F(0, 0.5, TL), [-0.7, 0, 0]), 1.65, 1.97), k(1.97, 35, 15, F(0.1, 0.4, TL)), k(2.2, 32, 14, F(0.45, 0.38, TL)), k(2.45, 30, 12, F(0.8, 0.35, TL)),
        k(2.6, 28, 10, S(1, -4, TL)), k(3, 25, 6, W()), k(3.6, 25, 5, W())],
      st: st([[0, "Rute flach zur Seite kippen, fast waagerecht", "Tilt the rod flat to the side, almost horizontal"],
        [0.5, "Rückwurf flach und parallel zum Wasser", "Back cast low and parallel to the water"],
        [0.82, "Die Schlaufe rollt seitlich ab, unter den Ästen hindurch", "The loop unrolls to the side, under the branches"],
        [1.65, "Vorwurf in derselben flachen Ebene, enge Schlaufe", "Forward cast on the same flat plane, narrow loop"],
        [2.6, "Spitze nach unten, die Fliege landet weich", "Tip down, the fly lands softly"]])},
    reach: {name: T("Reach Cast", "Reach cast"), s: 1, cx: 0, vs: ["hinten", "seite"], f: 2.55, e: 2.95, cv: "hinten", bank: BEHIND,
      k: [...lift(0), ...backcast(0.5), ...toStop(1.65),
        k(2.17, -40, 50, F(0.4, 0.38, {x: 0.3})), k(2.37, -70, 36, F(0.7, 0.35, {x: 0.3})), k(2.52, -85, 25, S(1, -6, {x: 0.3})),
        k(2.9, -85, 10, W()), k(3.7, -55, 10, W({fx: 1})), k(4.5, -20, 10, W({fx: 1.9})), k(5, -20, 10, W({fx: 1.9}))],
      st: st([same, [1.65, "Vorwurf, Stopp mit der Rute zum Ziel", "Forward cast, stop with the rod aimed at the target"],
        [1.97, "Während die Schnur schießt: Rute etwa 90° stromauf schwenken, etwas Schnur durch die Hand gleiten lassen", "As the line shoots: swing the rod about 90° upstream, let a little line slip through your hand"],
        [2.52, "Spitze senken, während die Schnur landet", "Lower the tip as the line lands"],
        [2.9, "Die Schnur liegt stromauf der Fliege, die Fliege treibt frei stromab", "The line lies upstream of the fly, which drifts freely downstream"]])},
    wiggle: {name: T("Schlangenwurf", "S-cast"), s: 1, cx: 0.6, vs: ["hinten", "seite"], f: 2.55, e: 2.9, cv: "hinten", bank: BEHIND,
      k: [...lift(0), ...backcast(0.5), ...toStop(1.65),
        k(2.08, 14, 56, F(0.3, 0.38)), k(2.19, -14, 50, F(0.5, 0.36)), k(2.3, 12, 42, F(0.7, 0.34)),
        k(2.41, -10, 33, [[0.5, 3.3, 2.5], [0, 4.2, 2.2], [0.7, 5.2, 2], [0, 6.2, 1.9], [0.4, 7.1, 1.8]]),
        k(2.52, 0, 22, [[0.5, 3.5, 1.4], [0, 4.5, 0.9], [0.65, 5.5, 0.7], [0, 6.6, 0.5], [0.3, 7.5, 0.4]]),
        k(2.85, 0, 10, wig[0]), k(3.65, 8, 10, wig[1]), k(4.45, 16, 10, wig[2]), k(4.95, 16, 10, wig[2])],
      st: st([same, [1.65, "Vorwurf, Rute stoppen", "Forward cast, stop the rod"],
        [1.97, "Während die Schnur schießt: Spitze seitlich hin und her wackeln", "As the line shoots: waggle the tip from side to side"],
        [2.52, "Rute senken, die Schnur landet in Schlangenlinien", "Lower the rod, the line lands in S-curves"],
        [2.85, "Die Strömung zieht erst die Bögen gerade, so lange treibt die Fliege frei", "The current first pulls the curves straight; until then the fly drifts freely"]])},
    /* Tuck: Rute senkrecht, seitlich gekippt wäre hier der typische Fehler */
    tuck: {name: T("Tuck Cast", "Tuck cast"), vs: ["seite", "hinten"], f: 2.05, tilt: 0, deep: true, target: [0.3, 5.6], cv: "seite", bank: SIDE,
      k: [...lift(0, {fy: 5.6}), ...backcast(0.5, {L: 4}),
        sk(k(1.81, 180, 86, F(0, 0.5, {L: 4}), mid(-0.3)), 1.65, 1.97), k(1.97, 0, 74, F(0.1, 0.4, {L: 4, drop: 0})), k(2.15, 0, 72, F(0.5, 0.35, {L: 4, drop: 0})),
        k(2.3, 0, 68, [[0.22, 2.35, 3.85], [0.22, 3.4, 3.6], [0.22, 4.2, 3.5], [0.22, 5, 3.4], [0.22, 5.7, 3.2]]),
        k(2.42, 0, 58, [[0.22, 2.5, 3.6], [0.22, 3.6, 3.3], [0.22, 4.5, 2.9], [0.22, 5.1, 2.1], [0.22, 5.3, 1.1]]),
        k(2.55, 0, 44, [[0.22, 2.85, 3.05], [0.22, 3.8, 2.5], [0.22, 4.6, 1.8], [0.22, 5.3, 0.8], [0.22, 5.6, -0.1]]),
        k(2.85, 0, 25, [[0.22, 3.4, 1.6], [0.22, 4.2, 0.7], [0.22, 4.9, 0.1], [0.22, 5.4, -0.25], [0.22, 5.6, -0.6]]),
        k(3.6, 0, 22, [[0.22, 3.5, 1.1], [0.22, 4.3, 0.2], [0.22, 5, 0], [0.22, 5.45, -0.35], [0.22, 5.65, -1]]),
        k(4.1, 0, 22, [[0.22, 3.5, 1.1], [0.22, 4.3, 0.2], [0.22, 5, 0], [0.22, 5.45, -0.35], [0.22, 5.65, -1]])],
      st: st([same, [1.65, "Vorwurf gerade über Kopf, Daumen oben", "Forward cast straight overhead, thumb on top"],
        [1.97, "Höher stoppen als sonst, kurz und scharf", "Stop higher than normal, short and sharp"],
        [2.42, "Die Nymphe schlägt unter dem Vorfach durch und taucht zuerst ein", "The nymph tucks under the leader and enters the water first"],
        [2.85, "Spitze oben lassen und Kontakt halten, die Nymphe sinkt", "Keep the tip up and stay in contact, the nymph sinks"]])},
    steeple: {name: T("Steeple Cast", "Steeple cast"), vs: ["seite", "hinten"], f: 1.8, tree: [-4.4, 3.4, 5.2], target: [0.3, 7], cv: "seite", bank: SIDE,
      k: [k(0, 0, 8, W({fy: 7})), k(0.4, 0, 30, W({fy: 7})),
        sk(k(0.55, 0, 70, [[0.22, 2.2, 3], [0.22, 3.2, 2], [0.22, 4.2, 1], [0.22, 5.2, 0.3], [0.22, 6.2, 0]]), 0.4, 0.72),
        k(0.72, 180, 88, [[0.22, 0.1, 4.8], [0.22, 0.2, 5.4], [0.22, 0.5, 5], [0.22, 1.7, 3.4], [0.22, 3, 1.6]]),
        k(1, 180, 86, [[0.22, -0.2, 5.3], [0.22, -0.4, 6.3], [0.22, -0.15, 6], [0.22, 0.4, 4.6], [0.22, 1.1, 3.2]]),
        k(1.12, 180, 84, [[0.22, -0.83, 4.98], [0.22, -1.44, 5.77], [0.22, -1.9, 6.36], [0.22, -1.39, 6.19], [0.22, -0.98, 5.75]]),
        k(1.25, 180, 82, S(-1, 52, {L: 4.8})), k(1.4, 180, 80, S(-1, 48, {L: 4.8})),
        sk(k(1.57, 0, 72, F(0, 0.5, {L: 4.8}), mid(-0.3)), 1.4, 1.73), k(1.73, 0, 62, F(0.1, 0.4, {L: 4.8})), k(1.96, 0, 59, F(0.45, 0.38, {L: 4.8})),
        k(2.21, 0, 53, F(0.8, 0.35, {L: 4.8})), k(2.36, 0, 45, S(1, -8, {L: 4.8})), k(2.76, 0, 10, W({fy: 7})), k(3.36, 0, 8, W({fy: 7}))],
      lab: [{t: [0.72, 1.25], i: 0, txt: T("Stopp: 12 Uhr", "Stop: 12 o'clock"), v: "seite", dx: 12, dy: 4}],
      st: st([[0, "Spitze tief beginnen", "Start with the tip low"],
        [0.4, "Spitze fast senkrecht nach oben treiben, Stopp bei 12 Uhr", "Drive the tip almost straight up, stop at 12 o'clock"],
        [0.72, "Die Schnur steigt steil über das Hindernis", "The line climbs steeply above the obstacle"],
        [1.25, "Kurz bevor sie oben gestreckt ist: Arm etwas senken", "Just before it straightens overhead: lower your arm slightly"],
        [1.4, "Vorwurf, eher hoch gezielt", "Forward cast, aimed rather high"],
        [2.36, "Ablegen", "Lay down"]])},
    /* Ovalwurf: Rückwurf flach zur Seite (Schnur läuft unter der Spitze), ohne Stopp hoch und über Kopf in den Vorwurf */
    oval: {name: T("Ovalwurf", "Oval cast"), vs: ["hinten", "seite"], f: 1.6, cv: "hinten", bank: BEHIND,
      k: [kt(0, 0, 8, W(), 30), kt(0.45, 0, 30, W(), 60),
        kt(0.62, 0, 80, B(0, 0.6, {inv: 1}), 65, mid(-0.2)), kt(0.8, 180, 35, B(0.15, 0.7, {inv: 1}), 65),
        kt(1, 180, 45, B(0.45, 0.7, {inv: 1, tilt: 55}), 50), kt(1.18, 180, 70, B(0.7, 0.6, {inv: 1, tilt: 35}), 30),
        kt(1.36, 0, 88, F(0, 0.6), 15, mid(-0.3)), kt(1.52, 0, 64, F(0.1, 0.55), 15), kt(1.75, 0, 60, F(0.45, 0.5), 15),
        kt(2, 0, 53, F(0.8, 0.45), 15), kt(2.15, 0, 45, S(1, -8), 15), kt(2.55, 0, 10, W(), 15), kt(3.15, 0, 8, W(), 15)],
      lab: [{t: [0.8, 1.3], i: 0, txt: T("kein Stopp", "no stop"), dx: 10, dy: -8}],
      st: st([[0, "Rückwurf flach zur Seite, die Spitze knapp über waagerecht", "Back cast low to the side, the tip just above horizontal"],
        [0.8, "Kein Stopp hinten: die Rute bleibt in Bewegung, die Schnur unter Spannung", "No stop at the back: the rod keeps moving, the line stays under tension"],
        [1, "Die Spitze steigt in einem Bogen nach oben und über den Kopf", "The tip climbs in an arc, up and over your head"],
        [1.36, "Vorwurf fast senkrecht über Kopf, die Rute etwas schräg", "Forward cast almost straight overhead, the rod tilted a little"],
        [1.52, "Hoch stoppen, die weite Schlaufe rollt ab", "Stop high, the wide loop unrolls"],
        [2.15, "Ablegen", "Lay down"]])},
    /* ---------- Fortgeschritten (adv: eigene Reihe mit Badge im Player) ---------- */
    /* Kurvenwurf: Seitwurf mit zu viel Kraft und hartem Stopp, das Schnurende schlägt nach links um den Stein (Rechtshänder) */
    curve: {name: T("Kurvenwurf", "Curve cast"), adv: 1, vs: ["hinten", "seite"], f: 2.05, tilt: 0, rock: [0.25, 5.85, 0.4], target: [-0.45, 6.85], cv: "hinten", bank: BEHIND,
      k: [k(0, 40, 6, W({fx: 0.9, fy: 7.4})), k(0.5, 75, 15, W({fx: 0.9, fy: 7.4})),
        sk(k(0.66, 95, 18, B(0, 0.5, TL), [-0.6, 0, 0]), 0.5, 0.82), k(0.82, 135, 18, B(0.1, 0.45, TL)), k(1.05, 138, 17, B(0.45, 0.4, TL)), k(1.3, 140, 16, B(0.8, 0.35, TL)),
        k(1.45, 140, 16, S(-1, -3, TL)), k(1.65, 140, 16, S(-1, -3, TL)),
        sk(k(1.81, 90, 18, F(0, 0.4, TL), [-0.7, 0, 0]), 1.65, 1.97), k(1.97, 35, 15, F(0.1, 0.35, TL)), k(2.2, 32, 14, F(0.45, 0.33, TL)), k(2.4, 30, 13, F(0.8, 0.3, TL)),
        k(2.5, 30, 13, [[1.55, 4.3, 1.6], [1.45, 5.8, 1.4], [1.4, 6.75, 1.25], [1, 7.1, 1.15], [0.5, 6.9, 1.1]]),
        k(2.62, 30, 11, [[1.5, 4.2, 1.1], [1.3, 5.5, 0.8], [1, 6.4, 0.6], [0.35, 6.95, 0.5], [-0.4, 6.9, 0.45]]),
        k(2.9, 28, 6, [[1.45, 3.9, 0], [1.2, 5.1, 0], [0.85, 6.1, 0], [0.25, 6.75, 0], [-0.45, 6.85, 0]]),
        k(3.6, 28, 6, [[1.45, 3.9, 0], [1.2, 5.1, 0], [0.85, 6.1, 0], [0.25, 6.75, 0], [-0.45, 6.85, 0]])],
      lab: [{t: [1.97, 2.6], i: 0, txt: T("harter Stopp", "hard stop"), dx: 10, dy: -10}],
      st: st([[0, "Rute flach zur Seite kippen, Rückwurf flach wie beim Seitwurf", "Tilt the rod flat to the side, low back cast as in the side cast"],
        [1.65, "Vorwurf mit zu viel Kraft, spät und plötzlich beschleunigen", "Forward cast with too much power, accelerate late and suddenly"],
        [1.97, "Hart stoppen und die Rute dort halten, keine Schnur schießen lassen", "Stop hard and hold the rod there, don't shoot any line"],
        [2.4, "Die Schlaufe schlägt am Ende nach links um", "The loop kicks over to the left at the end"],
        [2.9, "Die Fliege liegt hinter dem Stein, die Schnur daneben", "The fly lies behind the rock, the line beside it"]])},
    /* Parachute: hoch stoppen, Rute oben lassen, die Schnur fällt mit einem Bauch zwischen Spitze und Wasser;
       dann die Spitze mit der stromab treibenden Fliege langsam senken. Punkte ungekippt (x = 0.22 wie die Rute), cast-anim.js kippt sie mit */
    para: {name: T("Parachute Cast", "Parachute cast"), adv: 1, vs: ["seite", "hinten"], f: 2.05, e: 3.2, target: [0.3, 4.1], cv: "seite", bank: SIDE,
      k: [...lift(0, {fy: 5.8}), ...backcast(0.5),
        sk(k(1.81, 180, 82, F(0, 0.45), mid(-0.3)), 1.65, 1.97), k(1.97, 0, 76, F(0.1, 0.4, {drop: 0})), k(2.2, 0, 75, F(0.5, 0.38, {drop: 0})),
        k(2.45, 0, 75, F(0.85, 0.34, {drop: 0})), k(2.6, 0, 75, S(1, 4)),
        k(2.85, 0, 75, [[0.22, 2, 3.7], [0.22, 3, 3.3], [0.22, 4, 2.7], [0.22, 4.8, 1.9], [0.25, 5.4, 1.1]]),
        k(3.15, 0, 75, [[0.22, 1.3, 2.5], [0.22, 1.7, 1.1], [0.25, 2.3, 0.15], [0.28, 3.2, 0], [0.3, 4.1, 0]]),
        k(3.95, 0, 52, [[0.22, 2.25, 2.1], [0.25, 2.55, 0.7], [0.28, 3.2, 0], [0.3, 4.1, 0], [0.3, 5, 0]]),
        k(4.75, 0, 28, [[0.24, 3.05, 1.3], [0.27, 3.5, 0.2], [0.3, 4.4, 0], [0.3, 5.3, 0], [0.3, 6.2, 0]]),
        k(5.25, 0, 28, [[0.24, 3.05, 1.3], [0.27, 3.5, 0.2], [0.3, 4.4, 0], [0.3, 5.3, 0], [0.3, 6.2, 0]])],
      lab: [{t: [1.97, 3.9], i: 0, txt: T("Rute oben lassen", "keep the rod up"), v: "seite", dx: 10, dy: -6}],
      st: st([same, [1.65, "Vorwurf, hoch stoppen: die Spitze steht fast senkrecht", "Forward cast, stop high: the tip points almost straight up"],
        [1.97, "Rute oben lassen, die Schnur streckt sich in der Luft", "Keep the rod up, the line straightens in the air"],
        [2.6, "Die Schnur sinkt wie ein Fallschirm aufs Wasser", "The line sinks to the water like a parachute"],
        [3.15, "Zwischen Spitze und Wasser hängt ein Bauch Schnur", "A belly of line hangs between the tip and the water"],
        [3.95, "Die Fliege treibt stromab, die Spitze langsam mit ihr senken", "The fly drifts downstream, lower the tip slowly with it"]])},
    /* Slack Leader: weicher, hoher Vorwurf mit weiter Schlaufe, gleich nach dem Stopp die Rute senken,
       die Schnurspitze und das Vorfach fallen senkrecht und landen in Wellen (von oben zu sehen) */
    slack: {name: T("Slack-Leader-Wurf", "Slack-leader cast"), adv: 1, vs: ["seite", "hinten"], f: 2.05, e: 3, target: [0.4, 7.1], cv: "seite", bank: SIDE,
      k: [...lift(0, {fy: 7.1}), ...backcast(0.5),
        sk(k(1.81, 180, 86, F(0, 0.7), mid(-0.3)), 1.65, 1.97), k(1.97, 0, 72, F(0.1, 0.68, {drop: 0})),
        k(2.15, 0, 48, [[0.22, 3.4, 3.95], [0.22, 4.6, 4.35], [0.22, 4.7, 4.75], [0.22, 3.9, 4.95], [0.22, 3, 5]]),
        k(2.35, 0, 22, [[0.22, 4.2, 3.2], [0.22, 6, 3.95], [0.22, 6.15, 4.3], [0.22, 5.7, 4.4], [0.22, 5.2, 4.4]]),
        k(2.5, 0, 10, [[0.22, 4.3, 2.4], [0.22, 5.6, 3], [0.22, 6.7, 3.3], [0.25, 7, 2.7], [0.28, 7.1, 2.1]]),
        k(2.7, 0, 6, [[0.25, 4.2, 1.2], [0.28, 5.4, 1.4], [0.35, 6.4, 1.3], [0.5, 6.9, 0.9], [0.35, 7.1, 0.5]]),
        k(2.9, 0, 6, [[0.28, 4.1, 0], [0.3, 5.4, 0], [0.6, 6.15, 0], [0, 6.6, 0], [0.4, 7.1, 0]]),
        k(3.6, 0, 6, [[0.28, 4.1, 0], [0.3, 5.4, 0], [0.6, 6.15, 0], [0, 6.6, 0], [0.4, 7.1, 0]])],
      lab: [{t: [1.97, 2.35], i: 0, txt: T("Stopp hoch", "high stop"), v: "seite", dx: 10, dy: -8}],
      st: st([same, [1.65, "Vorwurf hoch gezielt, mit weicher Kraft und weiter Schlaufe", "Forward cast aimed high, with soft power and a wide loop"],
        [1.97, "Gleich nach dem Stopp die Rute zum Wasser senken", "Right after the stop, lower the rod toward the water"],
        [2.5, "Schnurspitze und Vorfach fallen senkrecht herunter", "The line tip and leader fall straight down"],
        [2.9, "Das Vorfach liegt in Wellen, die Fliege genau am Ziel", "The leader lies in waves, the fly right on target"]])},
    /* Umgedrehte Schlaufe: flacher Rückwurf, vorne läuft die Spitze fast waagerecht und hakt am Ende kurz nach oben (zwei Schläge: die Hand
       sinkt in der Mitte und kommt wieder hoch). Die Schlaufe rollt kopfüber: Fliegenschenkel unten, knapp über dem Wasser unter dem Ast hindurch */
    inv: {name: T("Umgedrehte Schlaufe", "Inverted loop"), adv: 1, vs: ["seite", "hinten"], f: 1.9, branch: [5.4, 8.6, 1.6], target: [0.3, 7.2], cv: "seite", bank: SIDE,
      k: [k(0, 0, 8, W({fy: 7.2})), k(0.4, 0, 30, W({fy: 7.2})),
        sk(k(0.56, 0, 84, B(0, 0.4, {L: 4.8}), mid(-0.35)), 0.4, 0.72), k(0.72, 180, 44, B(0.1, 0.38, {L: 4.8})), k(0.95, 180, 42, B(0.45, 0.34, {L: 4.8})),
        k(1.2, 180, 41, B(0.8, 0.3, {L: 4.8})), k(1.28, 180, 40, B(0.93, 0.28, {L: 4.8})), k(1.35, 180, 40, S(-1, -11, {L: 4.8})), k(1.5, 180, 40, S(-1, -11, {L: 4.8})),
        sk(k(1.68, 0, 58, F(0, 0.3, IV), [0, 0.25, -0.6]), 1.5, 1.68), sk(k(1.8, 0, 55, F(0.05, 0.3, IV), [0, 0.3, 0]), 1.68, 1.8),
        k(2, 0, 50, F(0.45, 0.3, IV)), k(2.2, 0, 46, F(0.8, 0.3, IV)), k(2.3, 0, 44, F(0.93, 0.28, IV)),
        k(2.4, 0, 40, [[0.6, 3.4, 2], [0.45, 4.8, 1], [0.35, 6, 0.55], [0.3, 6.8, 0.4], [0.3, 7.25, 0.35]]),
        k(2.65, 0, 22, [[0.4, 3.6, 0.6], [0.33, 4.8, 0], [0.3, 5.8, 0], [0.3, 6.6, 0], [0.3, 7.2, 0]]),
        k(3.3, 0, 15, [[0.4, 3.6, 0.3], [0.33, 4.8, 0], [0.3, 5.8, 0], [0.3, 6.6, 0], [0.3, 7.2, 0]])],
      lab: [{t: [1.95, 2.18], i: 4, txt: T("Fliege unten", "fly below"), v: "seite", dx: 0, dy: 16, a: "middle"}],
      st: st([[0, "Spitze tief beginnen", "Start with the tip low"],
        [0.4, "Flacher Rückwurf, die Schnur läuft nicht hoch über den Kopf", "Low back cast, the line does not travel high overhead"],
        [1.5, "Vorwurf: die Hand sinkt in der Mitte und kommt wieder hoch, die Spitze läuft fast waagerecht", "Forward cast: your hand dips in the middle and comes back up, the tip travels almost level"],
        [1.68, "Am Ende hakt die Spitze kurz nach oben, kräftiger Stopp", "At the end the tip hooks up briefly, firm stop"],
        [2, "Die Schlaufe rollt kopfüber ab, die Fliege läuft unten knapp über dem Wasser", "The loop unrolls upside down, the fly travels below, just above the water"],
        [2.4, "Die Fliege landet unter dem Ast", "The fly lands under the branch"]])},
    /* Grundlagen: nur der Vorwurf, einmal mit gerader und einmal mit gebogener Bahn der Spitze */
    tight: {name: T("Enge Schlaufe", "Tight loop"), vs: ["seite"], f: 0.75, tr: 0.35, arcs: [[0.35, 0.67, 1.6]],
      lab: [{t: [0.72, 1.25], i: 2.5, o: [24, 0], txt: T("eng", "narrow")}],
      st: st([[0, "Die Schnur ist hinten gestreckt, die Rute steht bei 13 Uhr", "The line is straight behind you, the rod is at 1 o'clock"], [0.35, "Beschleunigen: Die Spitze läuft gerade", "Accelerate: the tip travels straight"],
        [0.67, "Fester Stopp bei 11 Uhr: enge Schlaufe", "Firm stop at 11 o'clock: tight loop"], [1.3, "Spitze senken, die Schnur legt sich gestreckt ab", "Lower the tip, the line lays down straight"]]),
      k: [k(0, 180, 60, S(-1, -8)), k(0.35, 180, 60, S(-1, -8)), sk(k(0.51, 0, 90, F(0, 0.3), mid(-0.3)), 0.35, 0.67), k(0.67, 0, 60, F(0.1, 0.3)),
        k(0.9, 0, 57, F(0.45, 0.3)), k(1.15, 0, 52, F(0.8, 0.3)), k(1.3, 0, 45, S(1, -8)), k(1.7, 0, 10, W()), k(2.6, 0, 8, W())]},
    wide: {name: T("Weite Schlaufe", "Wide loop"), vs: ["seite"], f: 0.75, tr: 0.35, arcs: [[0.35, 0.67, 1.6]],
      lab: [{t: [0.72, 1.25], i: 2.5, o: [24, 0], txt: T("weit", "wide")}],
      st: st([[0, "Die Rute ist hinten zu weit abgefallen, weiter als 14 Uhr", "The rod has dropped too far back, past 2 o'clock"], [0.35, "Die Spitze läuft im Bogen", "The tip travels in an arc"],
        [0.67, "Vorne zu spät gestoppt, tiefer als 10 Uhr: weite, offene Schlaufe", "Stopped too late in front, lower than 10 o'clock: wide, open loop"], [1.3, "Die Schnur legt sich ab", "The line lays down"]]),
      k: [k(0, 180, 20, S(-1, -8)), k(0.35, 180, 20, S(-1, -8)), k(0.51, 0, 90, F(0, 1)), k(0.59, 0, 52, F(0.04, 1.1, {drop: 0.12})), k(0.67, 0, 16, F(0.1, 1.2, {drop: 0.15})),
        k(0.9, 0, 15, F(0.45, 1.3, {drop: 0.18})), k(1.15, 0, 13, F(0.8, 1.3, {drop: 0.2})), k(1.3, 0, 12, S(1, -12)), k(1.7, 0, 8, W()), k(2.6, 0, 8, W())]}
  };

  /* Grundlagen: ein Bild mit drei Varianten */
  casts.basics = Object.assign({}, casts.pick, {name: T("Grundlagen", "Basics"), cases: [["pick", T("Ganzer Wurf", "Whole cast")], ["tight", T("Richtig: enge Schlaufe", "Right: tight loop")], ["wide", T("Falsch: weite Schlaufe", "Wrong: wide loop")]]});

  return {
    /* Bausteine auch für die Bilder im Werf-Lexikon (castlex-data.js) */
    kit: {k, kt, sk, W, S, F, B, lift, laydown, st, mid},
    /* Bildmaße: Seitenansicht (Breite, Höhe, x bei y = 0, Maßstab, Boden, Uferkante), von hinten (Mitte, Perspektive, Augenhöhe, Horizont, Ufer), von oben */
    geo: {L: 5.2, tilt: 20, water: 0.85, target: [0.3, 7.6], side: {w: 480, h: 280, x: 240, k: 27, gy: 236, bank: 264}, back: {cx: 240, f: 560, d: 20, ch: 8, hy: 12, bg: [136, 145, 226]},
      top: {k: 21, y: 185, bank: 166}, pviews: ["seite", "hinten"], pdefault: "pick"},
    aria: T("Animierter Einhandwurf", "Animated single-hand cast"),
    casts,
    basics: {title: T("Jeder Überkopfwurf: Rückwurf, Pause, Vorwurf. Die Bahn der Rutenspitze formt die Schlaufe", "Every overhead cast: back cast, pause, forward cast. The path of the rod tip shapes the loop")},
    player: ["pick", "false", "haul", "side", "oval", "reach", "wiggle", "tuck", "steeple", "curve", "para", "slack", "inv"],
    cheat: ["pick", "steeple", "tuck", "false", "side", "oval", "reach", "wiggle"]
  };
})();
