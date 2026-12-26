"use strict";
/* Euronymphen-Würfe: nur Daten. Rechnen, Zeichnen und Abspielen: cast-anim.js, 3D: cast3d.js
   Keyframes und Schnurformen wie in overhead-data.js, dazu T = straff bis zur Fliege (Nymphen an gespanntem Vorfach).
   along = der Fluss läuft neben dir und kommt auf dich zu, shore = Uferlinie (x), rig = Vorfach mit Sighter: [Anfang, Ende, zweite Nymphe] von 122 Teilen,
   az = [von, bis, Text]: grün markiert, wo das Wasser am Vorfach zieht, rule = Linien auf dem Wasser [[x, y, x, y, Farbe], …] (180-Grad-Regel).
   Die Rute liegt in jedem Wurf schräg über dem Wasser, nie senkrecht. Jeder Wurf endet dort, wo er beginnt: Drift, Aufsteigen, nächster Wurf. */
const EURO_DATA = (function () {
  const {k, kt, sk, F, B, S, st} = OVERHEAD_DATA.kit;
  /* Rute: a = Wurfwinkel (0 = Mitte, + = zum Ziel, - = nach hinten; 30 = 11 bzw. 13 Uhr), s = Schräglage zur Seite (0 = senkrecht, 90 = flach) */
  const R = (t, a, s, l, ho) => kt(t, a < 0 ? 180 : 0, 90 - Math.abs(a), l, s, ho);
  /* dasselbe mit festen Schnurpunkten im Raum */
  const D = (t, a, s, pts, ho) => { const r = Math.PI / 180, x = Math.cos(a * r) * Math.sin(s * r), y = Math.sin(a * r), z = Math.cos(a * r) * Math.cos(s * r); return kt(t, Math.atan2(x, y) / r, Math.asin(z) / r, pts, 0, ho); };
  /* straff von der Spitze bis zur Punktfliege */
  const H = (fx, fy, fz, sag) => ({l: "T", fx, fy, fz, sag});
  const SIDE = T("von der Seite", "from the side"), PULL = T("Zug vom Wasser", "Pull of the water"), HIGH = T("Stopp hoch", "High stop"), SI = T("Sighter", "Sighter"), NOW = T("gestreckt: jetzt vor", "straight: now forward");
  const base = {along: 1, shore: 0.28, s: 1, rig: [72, 88, 111], deep: true, vs: ["seite", "hinten"], cv: "seite", bank: SIDE};
  /* X = Bahn der Nymphen, SL = übliche Schräglage der Rute */
  const X = 2.15, SL = 46;
  /* Hand vor dem Körper; in der Mitte des Schlags etwas tiefer, damit die Spitze gerade läuft */
  const HA = [0.05, 0.2, -0.1], MID = [0.05, 0.2, -0.26];
  /* Ausgangslage: Drift zu Ende, die Nymphen hängen stromab an der Oberfläche */
  const hang = t => R(t, -60, 60, H(X, -7.2, 0, 0.12), HA);
  /* Drift: die Spitze führt, die Nymphen treiben auf dich zu und an dir vorbei, am Ende steigen sie auf. d = Tiefe */
  const drift = (t, d = 0.9) => [R(t + 0.9, 27, 47, H(X, 3.6, -d, 0.02)), R(t + 1.8, 17, 48, H(X, 1.3, -d, 0.02)), R(t + 2.6, 0, 49, H(X, -0.9, -d, 0.02))];
  const swing = (t, d = 0.9) => [R(t, -24, 52, H(X, -3.3, -d * 0.8, 0.03)), R(t + 0.7, -46, 56, H(X, -5.7, -d * 0.3, 0.05)), hang(t + 1.25), hang(t + 1.5)];
  /* Vorwurf ab dem Stopp: Schlaufe rollt ab. o: a = Winkel im Stopp, s = Schräglage, L, L2 = Länge am Anfang und Ende, h = Schlaufe, r = Dauer */
  const roll = (t, {a = 28, s = SL, L = 5.6, L2 = L, h = 0.3, r = 0.63, down = -22} = {}) => [[0, 0.1, 1], [0.37, 0.45, 0.92], [0.72, 0.8, 0.84], [0.87, 0.93, 0.76]].map(([u, v, q]) => R(t + r * u, a, s, F(v, h * q, {L: L + (L2 - L) * v}))).concat([R(t + r, a, s, S(1, down, {L: L2, x: X}))]);
  /* Rückwurf ab dem Stopp, L wächst, weil die Nymphen erst nachkommen */
  const back = (t, {a = -30, s = 52, L = 5.2, L0 = L, h = 0.3, r = 0.66} = {}) => [[0, 0.1, 1], [0.37, 0.45, 0.92], [0.72, 0.8, 0.84], [0.87, 0.93, 0.76]].map(([u, v, q]) => R(t + r * u, a, s, B(v, h * q, {L: L0 + (L - L0) * Math.min(1, v * 1.25), low: 1.2}))).concat([R(t + r, a, s, S(-1, -5, {L, x: X}))]);
  /* Nymphen tauchen am Ziel ein */
  const land = (t, a = 28, s = SL) => [R(t + 0.18, a, s, H(X, 6.55, 0.7, 0.05)), R(t + 0.29, a, s, H(X, 6.3, 0, 0.04)), R(t + 0.67, a + 1, s, H(X, 5.6, -0.6, 0.03))];

  /* Tuck: die Nymphen schlagen unter dem Vorfach durch. g = Weite, d = Tiefe */
  const tuck = (g, d) => {
    const p = (t, a, l, ho) => D(t, a, 42, l.map(([x, y, z]) => [X + x, 0.9 + (y - 0.9) * g, z]), ho), TU = [0, -0.12, 0];
    return [hang(0), hang(0.7), sk(R(0.87, 0, 44, H(X, -5, 1.5, -0.1), MID), 0.7, 1.02), R(1.02, 22, 42, F(0.1, 0.36, {L: 5 * g, drop: 0})), R(1.2, 22, 42, F(0.5, 0.32, {L: 5 * g, drop: 0})),
      p(1.38, 21, [[0.05, 2, 3.5], [0.1, 3, 3.6], [0.1, 4, 3.55], [0.1, 5, 3.4], [0.1, 5.8, 3.15]], TU), p(1.5, 20, [[0, 1.95, 3.35], [0.05, 3, 3.3], [0.05, 4, 2.95], [0.05, 4.9, 2.4], [0.05, 5.4, 1.65]], TU),
      p(1.61, 20, [[0, 1.9, 3.2], [0, 2.9, 2.8], [0, 3.8, 2.2], [0, 4.6, 1.3], [0, 5, 0.5]]), p(1.7, 20, [[0, 1.85, 3.1], [0, 2.8, 2.5], [0, 3.7, 1.75], [0, 4.5, 0.75], [0, 4.85, -0.05]]),
      p(1.95, 20, [[0, 1.8, 2.85], [0, 2.7, 2.1], [0, 3.55, 1.1], [0, 4.3, 0.2], [0, 4.7, -0.55 * d]]), p(2.3, 20, [[0, 1.75, 2.65], [0, 2.5, 1.6], [0, 3.3, 0.55], [0, 3.9, 0.05], [0, 4.25, -0.95 * d]]),
      R(2.75, 24, 44, H(X, 0.9 + 2.9 * g, -d, 0.03)), R(3.5, 16, 47, H(X, 1.6, -d, 0.02)), R(4.3, 0, 49, H(X, -0.8, -d, 0.02)), ...swing(5.1, d)];
  };
  const TL = {tilt: 80, L: 4.5};
  /* Hand tief neben der Hüfte */
  const LO = [0.12, 0.05, -0.36];

  /* 180 Grad und Timing: Aufheben, Rückwurf; danach drei Fassungen */
  const RULE = [X, -7, X, 6.2], up0 = () => [R(0, 26, 46, H(X, 3.4, -0.7, 0.02)), R(0.35, 24, 45, H(X, 2.6, 0, 0))];
  const back0 = () => [sk(R(0.51, 0, 49, B(0, 0.34, {L: 3.4, low: 0.5}), MID), 0.35, 0.67), ...back(0.67, {L0: 3.8})];
  const again = t => [R(t, 28, 46, H(X, 4.6, -0.8, 0.02)), R(t + 0.6, 26, 46, H(X, 3.4, -0.7, 0.02))];

  const casts = {
    basis: Object.assign({name: T("Kompakter Grundwurf", "Compact basic cast"), cases: [["basis", T("Zug vom Wasser", "Water loaded")], ["air", T("Rückwurf in der Luft", "Aerial back cast")]], tr: 0.7, f: 1.05, e: 2.6, target: [X, 6.3], az: [0, 0.8, PULL],
      k: [hang(0), hang(0.7), sk(R(0.88, 0, 48, H(X, -5.5, 1.1, -0.1), MID), 0.7, 1.05), ...roll(1.05), ...land(1.68), ...drift(2.35), ...swing(5.7)],
      lab: [{t: [1.05, 1.62], i: 0, txt: HIGH, o: [54, -14]}, {t: [2, 3.6], i: 3.3, txt: SI, o: [34, 0]}],
      st: st([[0, "Drift zu Ende: Die Nymphen steigen auf und hängen stromab. Das Wasser spannt das Vorfach, das lädt die Rute", "End of the drift: the nymphs swing up and hang downstream. The water tightens the leader, that loads the rod"],
        [0.7, "Rute schräg zur Seite, Hand vor dem Körper: weich schneller werden, kein Leerwurf", "Rod canted to the side, hand in front of you: accelerate smoothly, no false cast"],
        [1.05, "Hoch stoppen, die Rute bleibt schräg. Die Nymphen laufen gerade von hinten zum Ziel", "Stop high, the rod stays canted. The nymphs travel in a straight line from behind to the target"],
        [1.97, "Die Nymphen tauchen ein, der Sighter bleibt über dem Wasser: sofort Kontakt", "The nymphs go in, the sighter stays off the water: contact at once"],
        [2.35, "Die Spitze führt, der Sighter bleibt straff. Viele Bisse kommen schon beim Absinken", "The tip leads, the sighter stays tight. Many takes come on the drop"],
        [5.7, "Unterhalb von dir steigen die Nymphen auf, der nächste Wurf ist schon geladen", "Below you the nymphs swing up, the next cast is already loaded"]])}, base),
    /* derselbe Wurf ohne Wasserzug: dünnes Mono (4X bis 5X), richtiger Rückwurf in der Luft */
    air: Object.assign({name: T("Rückwurf in der Luft", "Aerial back cast"), tr: 0.35, f: 1.85, e: 3.1, target: [X, 6.3],
      k: [R(0, 20, 48, H(X, 1.2, -0.5, 0.02)), R(0.35, 20, 47, H(X, 0.9, 0, 0)), sk(R(0.51, 0, 50, H(X, -1.6, 1.6, -0.05), MID), 0.35, 0.67), R(0.67, -30, 53, H(X, -4, 2.3, -0.1)), R(0.98, -30, 53, H(X, -6.2, 2.5, -0.08)), R(1.28, -30, 52, S(-1, -5, {L: 5.4, x: X})), R(1.53, -31, 52, S(-1, -8, {L: 5.4, x: X})),
        sk(R(1.69, 0, 48, F(0, 0.3, {L: 5.4}), MID), 1.53, 1.85), ...roll(1.85, {L: 5.4, L2: 5.6, h: 0.26}), ...land(2.48), R(4.05, 27, 47, H(X, 3.6, -0.9, 0.02)), R(4.9, 20, 48, H(X, 1.6, -0.8, 0.02)), R(5.3, 20, 48, H(X, 1.2, -0.5, 0.02))],
      lab: [{t: [1.2, 1.58], i: 3, txt: NOW, o: [0, -24]}, {t: [1.85, 2.4], i: 0, txt: HIGH, o: [54, -14]}, {t: [2.8, 3.8], i: 3.3, txt: SI, o: [34, 0]}],
      st: st([[0, "Dünnes Mono, 4X bis 5X: Es ist so leicht, dass die Nymphe es mitzieht. Nymphen anheben", "Thin mono, 4X to 5X: it is so light that the nymph pulls it along. Lift the nymphs"],
        [0.35, "Ein richtiger Rückwurf in der Luft, die Rute schräg, genau gegenüber dem Ziel", "A real back cast in the air, rod canted, exactly opposite the target"],
        [0.67, "Stopp und warten, bis Vorfach und Nymphen gestreckt sind", "Stop and wait until leader and nymphs are straight"],
        [1.53, "Vorwurf: weich schneller werden, die weiche Spitze lädt sich mit dem Gewicht der Nymphen", "Forward cast: accelerate smoothly, the soft tip loads with the weight of the nymphs"],
        [1.85, "Hoch stoppen, die enge Schlaufe rollt ab", "Stop high, the narrow loop unrolls"],
        [2.77, "Eintauchen mit straffem Sighter, sofort Kontakt", "In they go with a tight sighter, contact at once"]])}, base),
    oval: Object.assign({name: "Tight Oval Cast", tr: 0.35, f: 1.56, e: 3.1, vs: ["hinten", "seite"], target: [X, 6.3], az: [0, 0.4, PULL],
      k: [R(0, 15, 51, H(X, 0.4, -0.9, 0.02)), R(0.35, 17, 53, H(X, 0, -0.1, 0)), sk(R(0.53, -12, 57, H(X + 0.1, -2.6, 0.7, -0.02), [0, 0.05, -0.1]), 0.35, 0.72), R(0.72, -37, 60, H(X + 0.1, -5.4, 1.25, -0.04)), R(0.98, -39, 59, H(X, -7, 1.9, -0.04)), R(1.22, -38, 56, H(X, -7.05, 2.1, -0.02)),
        sk(R(1.39, 0, 49, F(0, 0.3, {L: 5.5}), [0, 0.05, -0.2]), 1.22, 1.56), ...roll(1.56, {h: 0.24, s: 44, r: 0.66}), ...land(2.22, 28, 44), R(3.8, 26, 46, H(X, 3.6, -0.9, 0.02)), R(4.7, 20, 49, H(X, 1.4, -0.9, 0.02)), R(5.1, 15, 51, H(X, 0.4, -0.9, 0.02)), R(5.2, 15, 51, H(X, 0.4, -0.9, 0.02))],
      lab: [{t: [0.45, 0.9], i: 0, txt: T("tief zurück", "low going back"), o: [50, 16]}, {t: [0.95, 1.24], i: 0, txt: NOW, o: [30, 22]}, {t: [1.5, 2.1], i: 0, txt: T("knapp darüber vor", "forward just above"), o: [-20, -26]}, {t: [2.6, 3.8], i: 3.3, txt: SI, o: [34, 0]}],
      st: st([[0, "Ende der Drift: Lift, bis die Nymphen aus dem Wasser kommen", "End of the drift: lift until the nymphs leave the water"],
        [0.35, "Rute flach zur Seite, tief zurück: Das Vorfach läuft unter der Rutenspitze nach hinten", "Rod low to the side, back it goes: the leader travels back under the rod tip"],
        [0.72, "Kein harter Stopp. Die Spitze zieht langsam weiter, bis Vorfach und Nymphen gestreckt sind", "No hard stop. The tip keeps drawing slowly until leader and nymphs are straight"],
        [1.22, "Erst jetzt nach vorne, nur wenig höher als zurück: Das Oval bleibt eng", "Only now forward, just a little higher than the way back: the oval stays tight"],
        [1.56, "Hoch stoppen, die enge Schlaufe rollt zum Ziel ab", "Stop high, the narrow loop unrolls toward the target"],
        [2.51, "Nymphen im Wasser, Sighter straff in der Luft", "Nymphs in the water, sighter tight in the air"]])}, base),
    false: Object.assign({name: T("Leerwurf (False Cast)", "False cast"), tr: 0.6, f: 3.22, e: 4.4, target: [X, 6.3], az: [0, 0.7, PULL], rule: [RULE],
      k: [hang(0), hang(0.6), sk(R(0.77, 0, 48, H(X, -5, 1.2, -0.1), MID), 0.6, 0.94), ...roll(0.94, {L: 4.8, down: -9}), R(1.7, 27, SL, S(1, -11, {L: 4.8, x: X})), sk(R(1.86, 0, 50, B(0, 0.32, {L: 4.8, low: 2}), MID), 1.7, 2.02),
        ...back(2.02, {L: 5}), R(2.9, -31, 52, S(-1, -8, {L: 5, x: X})), sk(R(3.06, 0, 48, F(0, 0.32, {L: 5}), MID), 2.9, 3.22), ...roll(3.22, {L: 5, L2: 5.6}), ...land(3.85), ...drift(4.52), ...swing(7.8)],
      lab: [{t: [1.4, 1.74], i: 5, txt: T("bleibt in der Luft", "stays in the air"), o: [-20, -22]}, {t: [2.62, 2.94], i: 3, txt: NOW, o: [0, -24]}, {t: [3.22, 3.8], i: 0, txt: HIGH, o: [54, -14]}],
      st: st([[0, "Das Wasser spannt das Vorfach, die Rute liegt schräg", "The water tightens the leader, the rod is canted"],
        [0.6, "Vorwurf, aber nicht ablegen: Stopp, die Nymphen bleiben in der Luft", "Forward cast, but don't lay it down: stop, the nymphs stay in the air"],
        [1.7, "Rückwurf genau gegenüber dem Ziel: 180 Grad", "Back cast exactly opposite the target: 180 degrees"],
        [2.02, "Stopp und warten, bis Vorfach und Nymphen hinter dir gestreckt sind", "Stop and wait until leader and nymphs are straight behind you"],
        [2.9, "Erst dann der letzte Vorwurf. Jetzt darf etwas Vorfach nachrutschen", "Only then the final forward cast. Now a little leader may slip out"],
        [4.14, "Nymphen im Wasser, sofort Kontakt", "Nymphs in the water, contact at once"]])}, base),
    tuck: Object.assign({name: T("Tuck Cast", "Tuck cast"), tr: 0.7, f: 1.02, e: 2.6, target: [X, 4.95], az: [0, 0.8, PULL], k: tuck(1.02, 1.25),
      lab: [{t: [1.02, 1.42], i: 0, txt: HIGH, o: [54, -14]}, {t: [1.45, 1.95], i: 5, txt: T("Nymphen zuerst", "nymphs first"), o: [0, 22]}, {t: [2, 2.6], i: 3.4, txt: T("freier Fall", "free fall"), o: [52, 0]}],
      st: st([[0, "Die Nymphen hängen stromab und spannen das Vorfach", "The nymphs hang downstream and tighten the leader"],
        [0.7, "Mehr Kraft als zum Strecken nötig, kurzer und scharfer Schlag mit schräger Rute", "More power than it takes to straighten the leader, a short, sharp stroke with the rod canted"],
        [1.02, "Hoch stoppen, die Spitze bleibt oben", "Stop high, the tip stays up"],
        [1.38, "Das Vorfach ist gestreckt, dazu ein kleiner Zug zurück: Die Nymphen klappen nach unten", "The leader is straight, add a slight pull back: the nymphs tuck under"],
        [1.7, "Sie treffen zuerst auf, der Sighter fällt darüber: Sie sinken im freien Fall", "They hit first, the sighter falls on top: they sink in free fall"],
        [2.75, "Kontakt aufnehmen und führen", "Pick up contact and lead"]])}, base),
    haul: Object.assign({name: T("Tuck Cast mit Zug", "Hauling tuck cast"), tr: 0.7, f: 1.02, e: 2.6, target: [X, 5.6], az: [0, 0.8, PULL], k: tuck(1.17, 1.6),
      hl: [[0, 0], [0.7, 0], [0.86, 0.35], [1.02, 1], [2.4, 1], [4.6, 0.6], [6.35, 0], [6.6, 0]],
      lab: [{t: [0.78, 1.3], at: "lh", txt: T("Zug", "Haul"), o: [-52, 0]}, {t: [1.02, 1.42], i: 0, txt: HIGH, o: [54, -14]}, {t: [1.45, 1.95], i: 5, txt: T("steil hinein", "steep entry"), o: [0, 22]}],
      st: st([[0, "Wie beim Grundwurf: Das Wasser spannt das Vorfach", "As in the basic cast: the water tightens the leader"],
        [0.7, "Derselbe weiche Schlag mit schräger Rute, dazu zieht die Schnurhand kurz nach unten", "The same smooth stroke with the rod canted, while the line hand gives a short downward haul"],
        [1.02, "Hoch stoppen: Das Tempo kommt aus dem Zug, nicht aus der Wurfhand", "Stop high: the speed comes from the haul, not from the casting hand"],
        [1.38, "Die Nymphen klappen unter den Sighter", "The nymphs tuck in under the sighter"],
        [1.7, "Steil hinein, sie kommen schnell auf Tiefe", "Steep entry, they get down fast"],
        [2.75, "Kontakt aufnehmen und führen", "Pick up contact and lead"]])}, base),
    frisbee: Object.assign({name: T("Frisbee-Wurf", "Frisbee cast"), tr: 0.2, f: 1.36, e: 2.6, tilt: 0, branch: [3.1, 6, 2.05, 1.5], vs: ["hinten", "seite"], target: [2, 6.7], az: [0, 1.15, PULL],
      k: [k(0, 160, 8, H(1.7, -7, 0, 0.12), LO), k(0.2, 160, 8, H(1.7, -7, 0, 0.12), LO), k(0.7, 138, 6, H(1.8, -6.1, 0, 0.06), LO), k(1.12, 116, 5, H(1.9, -5.1, 0, 0), LO),
        sk(k(1.24, 78, 6, H(2.2, -3.4, 0.45, 0), LO), 1.12, 1.36), k(1.36, 40, 8, F(0.1, 0.4, TL), LO), k(1.54, 36, 8, F(0.45, 0.36, Object.assign({x: 2.2}, TL)), LO), k(1.72, 34, 8, F(0.8, 0.3, Object.assign({x: 2.1}, TL)), LO),
        k(1.84, 32, 8, S(1, -7, {L: 4.5, x: 2}), LO), k(1.98, 32, 9, H(2, 6.75, 0.2, 0.05), LO), k(2.06, 32, 9, H(2, 6.7, 0, 0.05), LO), k(2.5, 34, 12, H(2, 5.8, -0.25, 0.22), LO), k(3.3, 48, 15, H(2, 3.9, -0.4, 0.3), LO), k(4.1, 78, 17, H(1.95, 1.4, -0.4, 0.3), LO),
        k(4.9, 115, 15, H(1.85, -1.6, -0.35, 0.2), LO), k(5.6, 145, 11, H(1.75, -4.6, -0.15, 0.12), LO), k(6.2, 160, 8, H(1.7, -7, 0, 0.12), LO), k(6.4, 160, 8, H(1.7, -7, 0, 0.12), LO)],
      lab: [{t: [0.3, 1.1], i: 0, txt: T("langsam, tief", "slow, low"), o: [0, -22]}, {t: [1.36, 2], i: 0, txt: T("kurz, flach", "short, flat"), o: [40, -20]}],
      st: st([[0, "Die Nymphen hängen stromab, die Rute zeigt tief hinterher", "The nymphs hang downstream, the rod points low after them"],
        [0.2, "Rute flach übers Wasser und langsam stromauf: Das Vorfach haftet am Wasser und lädt sie", "Rod flat over the water and slowly upstream: the leader grips the water and loads it"],
        [1.12, "Sobald die Nymphen an der Oberfläche sind: kurzer Schlag aus dem Handgelenk", "As soon as the nymphs reach the surface: a short flick of the wrist"],
        [1.36, "Früh stoppen, Vorfach freigeben. Alles bleibt flach unter den Ästen", "Stop early, release the leader. Everything stays low under the branches"],
        [2.06, "Das Vorfach landet gestreckt, der Kontakt ist sofort da", "The leader lands straight, contact is there at once"],
        [2.5, "Im flachen Wasser darf der Sighter aufliegen und mittreiben", "In shallow water the sighter may lie on the surface and drift along"]])}, base),
    wind: Object.assign({name: T("Wind: Wurf, Reach, Zug", "Wind: cast, reach, strip"), tr: 0.7, f: 1.02, e: 2.4, target: [X, 6.1], az: [0, 0.8, PULL], wind: {p: [1.4, 6.4, 2.6], d: [0, -1]},
      hl: [[0, 0], [0.7, 0], [1.9, 0], [2.3, 0.45], [3, 1], [4.8, 1], [6.4, 0], [6.6, 0]],
      k: [hang(0), hang(0.7), sk(R(0.86, 0, 54, H(X, -5.5, 0.9, -0.1), MID), 0.7, 1.02), R(1.02, 36, 56, F(0.1, 0.26, {L: 5})), R(1.2, 40, 62, F(0.45, 0.24, {L: 5}), [0.04, 0, -0.08]), R(1.4, 42, 70, F(0.8, 0.22, {L: 5}), [0.06, -0.06, -0.18]),
        R(1.54, 41, 76, S(1, -8, {L: 5, x: X}), [0.08, -0.12, -0.28]), R(1.7, 38, 80, H(X, 6.3, 0.35, 0.05), [0.1, -0.15, -0.3]), R(1.82, 36, 81, H(X, 6.1, 0, 0.04), [0.1, -0.15, -0.3]), R(2.3, 33, 81, H(X, 5.3, -0.5, 0.02), [0.1, -0.15, -0.3]),
        R(3, 24, 79, H(X, 3.6, -0.9, 0), [0.1, -0.12, -0.3]), R(3.8, 5, 76, H(X, 1.2, -0.95, 0), [0.1, -0.1, -0.28]), R(4.6, -22, 74, H(X, -1.6, -0.85, 0.02), [0.1, 0, -0.25]), R(5.4, -46, 68, H(X, -4.8, -0.45, 0.05), [0.08, 0.1, -0.15]), hang(6.2), hang(6.5)],
      lab: [{t: [1.15, 1.8], i: 0, txt: T("sofort mitgehen", "follow at once"), o: [44, -16]}, {t: [2, 3], at: "lh", txt: T("ein langer Zug", "one long pull"), o: [-84, 0]}],
      st: st([[0, "Alles gestreckt hinter dir, erst dann werfen", "Everything straight behind you, only then cast"],
        [0.7, "Hand hinaus, Handgelenk kippen: flacher Wurf mit enger Schlaufe", "Hand out, flip the wrist: a low cast with a narrow loop"],
        [1.02, "Sofort danach die Hand stromab ziehen wie beim Reach Cast", "Right after that, slide the hand downstream as in a reach cast"],
        [1.82, "Die Spitze ist tief, der Wind drückt keinen Bogen ins Vorfach", "The tip is low, the wind can't push a bow into the leader"],
        [2.3, "Ein langer, ruhiger Zug der Schnurhand nimmt die lose Schnur auf", "One long, calm pull of the line hand takes up the slack"],
        [3, "Tief führen, die Rutenhand folgt der Drift", "Lead low, the rod hand follows the drift"]])}, base),

    /* ---------- 180 Grad und Timing: richtig, zu früh, schief ---------- */
    timing: Object.assign({name: T("180 Grad und Timing", "180° and timing"), tr: 0.35, f: 1.85, e: 3, target: [X, 6.3], rule: [RULE], cases: [["timing", T("Gestreckt", "Straight")], ["early", T("Zu früh", "Too early")], ["skew", T("Schief", "Off line")]],
      k: [...up0(), ...back0(), R(1.53, -31, 52, S(-1, -8, {L: 5.2, x: X})), sk(R(1.69, 0, 48, F(0, 0.32, {L: 5.2}), MID), 1.53, 1.85), ...roll(1.85, {L: 5.2, L2: 5.6}), ...land(2.48), ...again(3.7)],
      lab: [{t: [1.24, 1.58], i: 3, txt: NOW, o: [0, -24]}, {t: [2.8, 3.6], i: 5, txt: T("trifft", "on target"), o: [44, 0]}],
      st: st([[0, "Nymphen aufheben, die Rute liegt schräg", "Pick up the nymphs, the rod is canted"],
        [0.35, "Rückwurf genau gegenüber dem Ziel: 180 Grad", "Back cast exactly opposite the target: 180 degrees"],
        [0.67, "Warten: Das Vorfach rollt hinter dir ab", "Wait: the leader unrolls behind you"],
        [1.33, "Vorfach und Nymphen sind gestreckt, erst jetzt nach vorne", "Leader and nymphs are straight, only now go forward"],
        [1.85, "Hoch stoppen, die Nymphen laufen auf der Linie zum Ziel", "Stop high, the nymphs travel along the line to the target"],
        [2.77, "Genau am Ziel, das Vorfach ist straff", "Right on target, the leader is tight"]])}, base),
    early: Object.assign({name: T("Zu früh", "Too early"), tr: 0.35, f: 1.32, e: 2.6, target: [X, 6.3], rule: [RULE], bad: 1,
      k: [...up0(), ...back0().slice(0, 3), R(1.02, -26, 51, B(0.55, 0.3, {L: 4.8, low: 1.2})), D(1.17, 4, 47, [[2.2, -0.9, 3.05], [2.2, -2.2, 2.85], [2.25, -2.9, 2.95], [2.3, -2.4, 3.3], [2.3, -1.5, 3.2]], MID), D(1.32, 28, 46, [[2.15, 0.6, 3.1], [2.2, -0.7, 3], [2.25, -1.4, 3.3], [2.3, -0.8, 3.6], [2.3, 0.3, 3.45]]),
        D(1.58, 28, 46, [[2.15, 2.6, 2.95], [2.05, 3.4, 2.85], [2.25, 2.7, 3.2], [2, 2, 2.9], [1.8, 2.7, 2.5]]), D(1.9, 26, 47, [[2.2, 2.7, 2.1], [1.85, 3.4, 1.25], [2.45, 3.3, 0.85], [1.75, 3.8, 0.45], [1.45, 4.4, 0.25]]), D(2.12, 24, 47, [[2.25, 2.5, 1.5], [1.95, 3.2, 0.4], [2.55, 3.4, 0.03], [1.75, 3.8, 0.02], [1.35, 4.5, 0]]),
        D(2.9, 24, 47, [[2.25, 2.35, 1.5], [2, 2.9, 0.4], [2.5, 3.1, 0.02], [1.8, 3.4, 0], [1.4, 3.9, -0.45]]), R(3.7, 25, 46, H(1.9, 3.5, -0.75, 0.06)), R(4, 26, 46, H(X, 3.4, -0.7, 0.02))],
      lab: [{t: [0.95, 1.3], i: 2.5, txt: T("rollt noch", "still unrolling"), o: [0, 26]}, {t: [2.12, 3.2], i: 5, txt: T("lose und daneben", "slack and off target"), o: [0, 24]}],
      st: st([[0, "Aufheben und Rückwurf, bis hierher ist alles richtig", "Pick up and back cast, so far everything is right"],
        [0.92, "Zu früh: Das Vorfach rollt noch, der Vorwurf beginnt schon", "Too early: the leader is still unrolling and the forward cast already starts"],
        [1.32, "Die Rute zieht ins Lose, die Nymphen schlagen um", "The rod pulls on slack, the nymphs flip over"],
        [2.12, "Lose Schnur, zu kurz und neben dem Ziel, oft verheddert", "Slack leader, short and off target, often tangled"]])}, base),
    skew: Object.assign({name: T("Schief", "Off line"), tr: 0.35, f: 1.85, e: 3, vs: ["oben", "hinten"], target: [X, 6.3], rule: [RULE, [2.3, -1.4, 5.1, -6.2, "#ff6a55"]], bad: 1,
      k: [...up0(), sk(kt(0.51, 90, 42, B(0, 0.34, {L: 3.4, low: 0.5, az: -12, tilt: 50}), 0, MID), 0.35, 0.67), ...[[0.67, 0.1, 4], [0.91, 0.45, 4.8], [1.14, 0.8, 5.2], [1.24, 0.93, 5.2]].map(([t, u, L]) => kt(t, 146, 36, B(u, 0.28, {L, low: 1.2, az: -30, tilt: 52}), 0)), kt(1.33, 146, 36, S(-1, -5, {L: 5.2, az: -30, tilt: 52}), 0), kt(1.53, 146, 36, S(-1, -8, {L: 5.2, az: -30, tilt: 52}), 0),
        R(1.69, 0, 48, F(0, 0.32, {L: 5.2, az: -22}), MID), R(1.85, 28, SL, F(0.1, 0.32, {L: 5.2, az: -15})), R(2.08, 28, SL, F(0.45, 0.32, {L: 5.3, az: -4})), R(2.32, 28, SL, F(0.8, 0.3, {L: 5.4, az: 0})), D(2.48, 28, SL, [[2.2, 2.6, 2.8], [2.3, 3.8, 2.5], [2.25, 4.9, 2.1], [1.7, 5.8, 1.6], [0.95, 6, 1.1]]), D(2.77, 28, SL, [[2.2, 2.4, 2.4], [2.25, 3.4, 1.6], [2.1, 4.3, 0.8], [1.6, 5.1, 0.2], [0.9, 5.4, 0]]), ...again(3.7)],
      lab: [{t: [0.9, 1.6], i: 4, txt: T("neben der Linie", "off the line"), o: [40, 0]}, {t: [2.6, 3.5], i: 5, txt: T("landet daneben", "lands off target"), o: [0, 24]}],
      st: st([[0, "Von oben gesehen: Die weiße Linie geht durchs Ziel", "Seen from above: the white line runs through the target"],
        [0.35, "Der Rückwurf geht schief nach außen, nicht gegenüber dem Ziel", "The back cast goes out at an angle, not opposite the target"],
        [1.53, "Der Vorwurf zielt richtig, aber die Nymphen kommen von der Seite", "The forward cast is aimed right, but the nymphs come from the side"],
        [2.48, "Sie schwingen über die Linie hinaus und landen daneben", "They swing past the line and land off target"]])}, base)
  };

  return {
    geo: Object.assign({}, OVERHEAD_DATA.geo, {L: 5.4, tilt: SL, water: 0.28, target: [X, 6.3], pdefault: "basis"}),
    aria: T("Animierter Euronymphen-Wurf", "Animated euro nymphing cast"),
    casts, player: ["basis", "oval", "false", "tuck", "haul", "frisbee", "wind", "timing"], cheat: ["basis", "oval", "tuck", "frisbee"],
    groups: [[T("Würfe", "Casts"), ["basis", "oval", "false", "tuck", "haul", "frisbee", "wind"]], [T("Grundlagen", "Fundamentals"), ["timing"]]]
  };
})();
