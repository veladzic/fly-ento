"use strict";
/* Spey-Würfe mit der Einhandrute: nur Daten. Rechnen, Zeichnen und Abspielen: cast-anim.js
   Keyframe = [Zeit in s, Rute Richtung in Grad (0 = zum Ziel, + = stromab rechts), Rute Höhe in Grad,
               dann 5 Schnurpunkte je x (quer), y (zum Ziel), z (Höhe)].
   ks = Keyframes bis vor den D-Loop; D-Loop (d, fx, fy), Vorschwung und das Abtreiben ergänzt cast-anim.js.
   a = Anker ab, d = D-Loop steht, s = Strömung (-1 nach links, 1 nach rechts, 0 ohne Richtungswechsel),
   flip = Schalter fürs andere Ufer (gespiegelt, Rute bleibt in der rechten Hand). */
const SPEY_DATA = (function () {
  const k = (t, a) => [t].concat(a);
  /* Schlag von a bis b: die Rute biegt sich, die Spitze läuft gerade (cast-anim.js, prep) */
  const sk = (kf, a, b) => Object.assign(kf, {sk: [a, b]});
  const dangleL = [-80, 5, -3.3, 0.8, 0.5, -4.1, 1, 0.02, -5.4, 1.1, 0, -6.7, 1.2, 0, -7.9, 1.3, 0];
  const liftL = [-75, 48, -2.7, 0.75, 2.4, -3.8, 0.9, 1.4, -5, 1.1, 0.5, -6.2, 1.2, 0.02, -7.3, 1.3, 0];
  const dangleR = el => [78, el, 3.8, 0.9, 0.5, 4.6, 1.1, 0.02, 5.8, 1.2, 0, 7, 1.3, 0, 8.2, 1.4, 0];
  const layL = [-80, 0, -1.9, 1.7, 0.1, -0.8, 2.3, 0, 0.3, 2.6, 0, 1.3, 2.5, 0, 2.2, 2.3, 0];
  const layR = [-80, 0, -1.7, 1.7, 0.2, -0.5, 2.4, 0, 0.7, 2.7, 0, 1.8, 2.6, 0, 2.7, 2.4, 0];
  const peelA = [-5, 13, -0.8, 2.7, 1, -0.7, 2.4, 0.3, 0.3, 2.6, 0, 1.4, 2.5, 0, 2.3, 2.35, 0];
  const peelB = [75, 30, 2, 1.5, 1.7, 1.2, 2, 0.8, 1.1, 2.45, 0.15, 1.6, 2.5, 0, 2.2, 2.35, 0];
  const pile = [10, 15, 1.1, 3.1, 1, 0.9, 2.6, 0.1, 0.1, 2.5, 0, 0.3, 3.1, 0, -0.3, 2.7, 0];
  const rollStart = [5, 30, 0.5, 3.3, 1.3, 0.7, 3.9, 0.05, 0.8, 5, 0, 0.8, 6.2, 0, 0.8, 7.4, 0];
  const rollHang = [165, 62, 1, -1.9, 2.8, 1.2, -1.7, 1.3, 1.2, -0.6, 0.15, 1.2, 1.6, 0, 1.2, 3.6, 0];
  const land = [0, 8, 0.3, 4, 0.6, 0.3, 4.9, 0, 0.3, 6, 0, 0.3, 7.1, 0, 0.3, 8.2, 0];
  const stop = [T("Hoher Stopp, die Schnur rollt zum Ziel", "High stop, the line rolls out to the target")];
  const loopOn = [T("D-Loop steht: nach vorne", "The D-loop is formed: go forward")];
  const st = list => list.map(([t, de, en]) => [t, T(de, en)]);

  const casts = {
    /* tr = Spur erst ab hier: das langsame Zurückziehen lädt die Rute kaum, gezeigt wird der Wurf nach vorne */
    roll: {name: T("Rollwurf", "Roll cast"), s: 0, vs: ["seite", "hinten"], a: 1.4, d: 1.5, f: 2.3, tr: 1.4,
      k: [k(0, rollStart), k(1.4, rollHang), k(1.9, rollHang),
        sk([2.3, 3, 58, 0.6, 0.7, 3.4, 0.9, -0.4, 2.6, 1.1, -0.5, 1.2, 1.2, 1.4, 0.1, 1.2, 3.6, 0], 1.9, 2.3),
        [2.7, 2, 54, 0.5, 3, 3.3, 0.6, 4.3, 2.9, 0.8, 4.7, 1.7, 1, 4, 0.6, 1.1, 3.6, 0.05],
        [3.2, 2, 46, 0.4, 3.3, 2.9, 0.4, 4.6, 2.4, 0.4, 5.9, 1.8, 0.4, 7, 1.2, 0.4, 7.8, 0.6], k(3.9, land), k(4.6, land)],
      st: st([[0, "Rute langsam zurückziehen, die Fliege bleibt im Wasser", "Draw the rod back slowly, the fly stays in the water"],
        [1.4, "Pause: Die Schnur hängt hinter dir", "Pause: the line hangs behind you"],
        [1.9, "Gerade nach vorne beschleunigen", "Accelerate straight forward"],
        [2.3, "Hoher Stopp, die Schnur rollt ab", "High stop, the line rolls out"]])},
    switch: {name: T("Switch Cast", "Switch cast"), s: 0, vs: ["seite", "hinten"], a: 1.75, d: 1.8, fx: 1.6, fy: 1.9,
      ks: [k(0, rollStart), [1, 5, 58, 0.5, 2.6, 2.5, 0.7, 3.6, 1.3, 0.8, 4.7, 0.4, 0.8, 5.8, 0, 0.8, 6.9, 0],
        [1.4, 90, 48, 2, 1.1, 2.8, 1.7, 2.3, 2.1, 1.5, 3.5, 1.5, 1.3, 4.6, 1, 1.2, 5.6, 0.6]],
      st: st([[0, "Rute ruhig heben, die Schnur bleibt gespannt", "Lift the rod smoothly, keep the line tight"],
        [1, "Zügig zurückschwingen, die Fliege hebt ab", "Swing back briskly, the fly lifts off"],
        [1.8, "Fliege tippt neben dir auf: sofort nach vorne", "The fly touches down beside you: go forward at once"]]).concat([[2.2].concat(stop)])},
    single: {name: "Single Spey", adv: 1, s: -1, vs: ["hinten", "seite"], a: 2.3, d: 2.35, fx: 1.6, fy: 1.9, sweep: 0, bank: T("linkes Ufer", "left bank"),
      ks: [k(0, dangleL), k(1, liftL), [1.5, -10, 34, -1, 2.2, 2.3, -2.2, 2, 1.7, -3.4, 1.8, 1.2, -4.6, 1.6, 0.7, -5.7, 1.5, 0.35],
        [1.95, 70, 45, 2.4, 1.5, 2.8, 2.1, 2.5, 2.1, 1.2, 3.2, 1.4, 0, 3.4, 0.8, -1.2, 3.1, 0.5]],
      st: st([[0, "Spitze ruhig heben, die Schnur löst sich vom Wasser", "Lift the tip smoothly until the line comes off the water"],
        [1, "Ohne Pause stromauf schwingen, die Spitze taucht leicht ab", "Swing upstream without a pause, the tip dips slightly"],
        [1.95, "Spitze steigt hinter die rechte Schulter", "The tip climbs behind your right shoulder"],
        [2.35, "Fliege tippt auf: sofort nach vorne", "The fly touches down: go forward at once"]]).concat([[2.75].concat(stop)])},
    double: {name: "Double Spey", s: 1, vs: ["hinten", "seite"], a: 1.9, d: 3.45, fx: 1.9, fy: 2.3, sweep: 2.3, bank: T("rechtes Ufer", "right bank"),
      ks: [k(0, dangleR(5)), [0.9, 70, 50, 3, 0.9, 2.4, 4.1, 1, 1.4, 5.3, 1.15, 0.5, 6.5, 1.3, 0.02, 7.6, 1.4, 0],
        [1.4, 0, 60, 1.3, 1.8, 3, 2.6, 1.8, 2.1, 3.9, 1.7, 1.2, 5.1, 1.6, 0.4, 6.2, 1.6, 0.05], k(1.9, layR), k(2.3, layR), k(2.7, peelA), k(3.05, peelB)],
      st: st([[0, "Spitze heben, bis die Schnur frei ist", "Lift the tip until the line is free"],
        [0.9, "In hohem Bogen stromauf auf deine linke Seite", "In a high arc upstream to your left side"],
        [1.9, "Schnur liegt, die Fliege bleibt stromab. Kurz warten", "The line lies on the water, the fly stays downstream. Wait briefly"],
        [2.3, "Sweep zurück: tief beginnen, außen herum, steigend", "Sweep back: start low, go round the outside, rising"]]).concat([[3.45].concat(loopOn), [3.85].concat(stop)])},
    snake: {name: "Snake Roll", adv: 1, s: 1, flip: true, vs: ["stromab", "hinten", "seite"], a: 2.1, d: 2.15, fx: 1.7, fy: 1.9, sweep: 0, sb: true,
      bank: T("rechtes Ufer, Blick stromab", "right bank, looking downstream"),
      ks: [k(0, dangleR(12)), [0.5, 92, 25, 3.9, 0.8, 0.9, 4.7, 1, 0.2, 5.9, 1.15, 0, 7, 1.3, 0, 8.1, 1.4, 0],
        [0.8, 80, 48, 3.2, 0.7, 2.5, 4.2, 0.9, 1.5, 5.4, 1.1, 0.6, 6.6, 1.3, 0.05, 7.7, 1.4, 0],
        [1.1, 35, 40, 2.5, 1.7, 3, 3.6, 1.4, 2.4, 4.7, 1.3, 1.6, 5.8, 1.3, 0.9, 6.8, 1.4, 0.3],
        [1.4, 42, 8, 2.4, 2.6, 2.5, 3, 2.3, 3.1, 4, 1.9, 2.8, 5, 1.7, 2.1, 5.9, 1.6, 1.5],
        [1.68, 88, 14, 2.8, 1.2, 1.7, 2.4, 2.3, 1.9, 2.6, 3, 2.5, 3.4, 2.9, 2.6, 4.2, 2.5, 2.2],
        [1.92, 130, 35, 2.2, -0.6, 2.2, 2.2, 0.7, 1.5, 2.1, 2, 1.2, 2.1, 2.9, 1.3, 2.4, 3.4, 1.6]],
      st: st([[0, "Rute zeigt stromab entlang der Schnur", "The rod points downstream along the line"],
        [0.5, "Das „e“: hoch und oben herum Richtung Ziel", "The “e”: up and over the top toward the target"],
        [1.1, "Unten herum zurück, immer schneller", "Back round underneath, faster and faster"],
        [1.92, "Stopp hinter der Schulter, Fliege tippt auf", "Stop behind your shoulder, the fly touches down"],
        [2.15, "Sofort nach vorne", "Go forward at once"]]).concat([[2.55].concat(stop)])},
    snap: {name: "Snap-T", s: -1, flip: true, vs: ["hinten", "seite"], a: 2.2, d: 3.75, fx: 1.8, fy: 2.3, sweep: 2.6, bank: T("linkes Ufer", "left bank"),
      ks: [k(0, dangleL), [1.1, 40, 68, -0.3, 1, 3, -1.7, 1.1, 2.1, -3.2, 1.2, 1.3, -4.7, 1.3, 0.6, -6.1, 1.4, 0.15],
        [1.42, -70, 0, -1.4, 1.3, 2.2, -0.1, 1.5, 3.1, -0.5, 1.8, 3.9, -2, 1.8, 3.6, -3.6, 1.7, 3],
        [1.8, -80, -4, -1.6, 1.6, 0.6, -0.3, 2, 0.8, 0.9, 2.2, 1.6, 1.6, 2.2, 2.3, 0.6, 2.2, 2.9], k(2.2, layL), k(2.6, layL), k(3, peelA), k(3.35, peelB)],
      st: st([[0, "Spitze hoch und stromauf heben", "Lift the tip up and upstream"],
        [1.1, "Snap: schnell unter der Schnur zurück", "Snap: quickly back under the line"],
        [1.42, "Die Fliege fliegt vor dir stromauf", "The fly flies upstream in front of you"],
        [2.2, "Anker liegt. Kurz warten", "The anchor is set. Wait briefly"],
        [2.6, "Sweep stromauf: tief beginnen, außen herum, steigend", "Sweep upstream: start low, go round the outside, rising"]]).concat([[3.75].concat(loopOn), [4.15].concat(stop)])},
    circle: {name: "Circle-C", s: -1, flip: true, vs: ["hinten", "seite"], a: 2.5, d: 4, fx: 1.8, fy: 2.3, sweep: 2.85, bank: T("linkes Ufer", "left bank"),
      ks: [k(0, dangleL), [1, 30, 66, -0.3, 1.1, 3, -1.7, 1.2, 2.1, -3.2, 1.2, 1.3, -4.7, 1.3, 0.6, -6.1, 1.4, 0.15],
        [1.4, 55, 15, 1.4, 1.6, 2.6, 0, 1.5, 2.9, -1.5, 1.5, 2.5, -3, 1.5, 1.8, -4.4, 1.5, 1.2],
        [1.75, -20, -2, 0.3, 2.6, 1.4, 1.4, 2.2, 1.9, 1.3, 2, 2.7, 0, 1.9, 3, -1.4, 1.8, 2.7],
        [2.15, -80, -3, -1.6, 1.9, 0.4, -0.4, 2.6, 0.2, 0.8, 2.9, 0.5, 1.8, 2.6, 1.2, 1.6, 2.2, 2], k(2.5, layL), k(2.85, layL), k(3.25, peelA), k(3.6, peelB)],
      st: st([[0, "Spitze hoch und stromauf heben", "Lift the tip up and upstream"],
        [1, "Runder Bogen: außen hinunter und unten zurück", "Round arc: down on the outside and back underneath"],
        [1.75, "Die Fliege fliegt im Bogen stromauf", "The fly flies upstream in an arc"],
        [2.5, "Anker liegt. Kurz warten", "The anchor is set. Wait briefly"],
        [2.85, "Sweep stromauf: tief beginnen, außen herum, steigend", "Sweep upstream: start low, go round the outside, rising"]]).concat([[4].concat(loopOn), [4.4].concat(stop)])},
    poke: {name: "Perry Poke", adv: 1, s: -1, flip: true, vs: ["hinten", "seite"], a: 2.3, d: 3.5, fx: 1, fy: 2.6, sweep: 2.65, bank: T("linkes Ufer", "left bank"),
      ks: [k(0, dangleL), k(0.9, liftL), [1.35, 0, 65, -0.7, 1.5, 3, -1.8, 1.6, 2.1, -3, 1.6, 1.3, -4.2, 1.6, 0.6, -5.3, 1.6, 0.2],
        [1.85, 120, 65, 1.2, 0.4, 3, 0.9, 1.1, 2, 0.5, 1.7, 1.1, 0, 2.2, 0.3, -0.5, 2.6, 0], k(2.3, pile), k(2.65, pile),
        [3.05, 75, 20, 2.3, 1.5, 1.3, 1.5, 2.1, 0.4, 0.8, 2.5, 0, 0.3, 2.8, 0, -0.1, 2.7, 0]],
      st: st([[0, "Spitze heben", "Lift the tip"],
        [0.9, "Rute fast senkrecht zur rechten Schulter ziehen", "Pull the rod almost vertically to your right shoulder"],
        [1.85, "Poke: Spitze locker nach vorne fallen lassen", "Poke: let the tip drop loosely forward"],
        [2.3, "Die Schnur liegt als Haufen vor dir", "The line lies in a pile in front of you"],
        [2.65, "Sweep in weitem Bogen außen herum", "Sweep round the outside in a wide arc"]]).concat([[3.5].concat(loopOn), [3.9].concat(stop)])}
  };

  /* Grundlagen: derselbe Wurf mit sauberem und mit querliegendem Anker */
  const start = [0, 75, 40, 2.1, 1.2, 2.6, 2, 2.1, 1.9, 1.8, 3, 1.2, 1.5, 3.8, 0.7, 1.2, 4.5, 0.3];
  const good = [165, 62, 1.05, -2.2, 3.1, 1.35, -2.5, 1.9, 1.5, -1.5, 0.7, 1.57, 0.2, 0.03, 1.6, 1.9, 0];
  const cross = [165, 62, 1.05, -2.2, 3.1, 1.35, -2.5, 1.9, 1.5, -1.5, 0.7, 1.65, 0.9, 0.02, 3.5, 1.2, 0];
  const heap = [0, 8, 0.5, 3.8, 0.3, 1.2, 4.3, 0, 1.9, 3.9, 0, 1.4, 3.4, 0, 2.1, 3.6, 0];
  /* Anker-Box: auf der Wurfseite, 0,5 bis 1,5 Rutenlängen neben der Linie zum Ziel, bis 1,5 Rutenlängen nach vorne; ab = der Anker beginnt bei diesem Schnurpunkt */
  const BX = {s: 0, a: 0.55, d: 0.7, f: 2, vs: ["hinten", "seite"], abox: [1.35, 0.55, 4.05, 4.05]};
  const clock = [{t: [0.55, 1.6], i: 0, o: [92, 30], only: "seite", txt: T("hinten: etwa 13 Uhr", "back: about 1 o'clock")}, {t: [1.95, 2.7], i: 0, o: [0, -26], only: "seite", txt: T("Stopp: 10 bis 11 Uhr", "stop: 10 to 11 o'clock")}];
  casts.good = Object.assign({name: T("Anker richtig", "Anchor right"), ab: 4, lab: clock, k: [start, k(0.6, good), k(1.6, good), sk([2, 3, 60, 0.7, 0.5, 3.5, 1.1, -0.9, 2.8, 1.4, -1, 1.5, 1.55, 0.3, 0.35, 1.6, 1.9, 0], 1.6, 2),
    [2.3, 2, 58, 0.4, 3.2, 3.95, 0.5, 4.8, 4, 0.7, 5.2, 3.5, 0.9, 4, 3.1, 1.1, 2.6, 2.8],
    [2.75, 2, 52, 0.3, 3.2, 3.4, 0.3, 4.6, 3.2, 0.3, 5.9, 3, 0.3, 7.1, 2.8, 0.3, 8.2, 2.6], k(3.5, land), k(4.4, land)],
    st: st([[0, "Schwung: Die Schnur geht nach hinten, der Anker setzt in der Anker-Box auf", "Swing: the line goes back, the anchor lands in the anchor box"], [0.6, "Der D-Loop steht hinten, der Anker zeigt zum Ziel", "The D-loop stands behind you, the anchor points at the target"],
      [1.6, "Vorschwung entlang des Ankers, hoher Stopp", "Forward stroke along the anchor, high stop"], [2.3, "Die Schnur rollt zum Ziel", "The line rolls out to the target"], [3.3, "Sie liegt gestreckt auf der Linie zum Ziel", "It lies straight on the line to the target"]])}, BX);
  casts.cross = Object.assign({name: T("Anker quer", "Anchor crosswise"), ab: 3, bad: 1, lab: clock, k: [start, k(0.6, cross), k(1.6, cross), sk([2, 3, 60, 0.7, 0.5, 3.5, 1.1, -0.9, 2.8, 1.4, -1, 1.5, 1.6, 0.6, 0.3, 3.3, 1.2, 0], 1.6, 2),
    [2.3, 2, 58, 0.5, 2.8, 3.4, 1, 3.6, 2.8, 1.7, 3.2, 2, 2.3, 2.4, 1.2, 2.8, 1.7, 0.6],
    [2.75, 2, 52, 0.5, 3.3, 2, 1, 4.2, 1.2, 1.7, 3.9, 0.6, 1.5, 3.2, 0.3, 2.2, 3.5, 0.1], k(3.5, heap), k(4.4, heap)],
    st: st([[0, "Schwung: Die Schnur geht nach hinten", "Swing: the line goes back"], [0.6, "Der Anker liegt quer zur Linie zum Ziel", "The anchor lies across the line to the target"],
      [1.6, "Vorschwung quer über den Anker", "Forward stroke across the anchor"], [2.3, "Der Wurf verpufft", "The cast fizzles out"], [3.3, "Die Schnur landet als Haufen", "The line lands in a heap"]])}, BX);
  casts.basics = Object.assign({}, casts.good, {name: T("Grundlagen", "Basics"), cases: [["good", T("Richtig: Anker zum Ziel", "Right: anchor to target")], ["cross", T("Falsch: Anker quer", "Wrong: anchor crosswise")]]});
  const basics = {title: T("Jeder Spey-Wurf endet gleich: D-Loop hinten, Anker vorne, eine Linie zum Ziel", "Every spey cast ends the same way: D-loop behind, anchor in front, one line to the target")};

  return {
    /* Bildmaße: Seitenansicht (Breite, Höhe, x bei y = 0, Maßstab, Boden, Uferkante), von hinten (Mitte, Perspektive, Horizont, Ufer), von oben */
    geo: {water: 0.5, target: [0.3, 8.2], side: {w: 360, h: 226, x: 120, k: 27, gy: 182, bank: 106}, back: {cx: 180, f: 336, d: 12, hy: 42, bg: [98, 107, 177]},
      top: {k: 28, y: 250, bank: 236}, pviews: ["hinten", "seite"], pdefault: "double"},
    aria: T("Animierter Spey-Wurf", "Animated spey cast"),
    casts, basics, land,
    drift: T("Die Strömung treibt die Schnur stromab, dann folgt der nächste Wurf", "The current carries the line downstream, then the next cast follows"),
    player: ["roll", "switch", "double", "circle", "snap", "snake", "single", "poke"],
    cheat: ["single", "double", "snake", "snap", "circle", "poke"]
  };
})();
