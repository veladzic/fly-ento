"use strict";
/* Euronymphen-Würfe: nur Daten. Rechnen, Zeichnen und Abspielen: cast-anim.js, 3D: cast3d.js
   Keyframes und Schnurformen wie in overhead-data.js, dazu T = straff bis zur Fliege (Nymphen an gespanntem Vorfach).
   along = der Fluss läuft neben dir und kommt auf dich zu, shore = Uferlinie (x), rig = Vorfach mit Sighter: [Anfang, Ende, zweite Nymphe] von 122 Teilen,
   az = [von, bis, Text]: grün markiert, wo das Wasser am Vorfach zieht. Jeder Wurf endet dort, wo er beginnt: Drift, Aufsteigen, nächster Wurf. */
const EURO_DATA = (function () {
  const {k, kt, sk, F, S, st} = OVERHEAD_DATA.kit;
  /* straff von der Spitze bis zur Punktfliege */
  const H = (fx, fy, fz, sag) => ({l: "T", fx, fy, fz, sag});
  const SIDE = T("von der Seite", "from the side"), PULL = T("Zug vom Wasser", "Pull of the water"), HIGH = T("Stopp hoch", "High stop"), SI = T("Sighter", "Sighter"), TAUT = T("straff", "tight");
  const base = {along: 1, shore: 0.28, s: 1, rig: [72, 88, 111], deep: true, vs: ["seite", "hinten"], cv: "seite", bank: SIDE};
  /* Hand vor dem Körper */
  const HA = [0.05, 0.2, -0.1];
  /* Ausgangslage: Drift zu Ende, die Nymphen hängen stromab an der Oberfläche */
  const hang = t => k(t, 172, 30, H(1.3, -7.2, 0, 0.12), HA);
  /* Drift: die Spitze führt, die Nymphen treiben auf dich zu und an dir vorbei, am Ende steigen sie auf. d = Tiefe */
  const drift = (t, d = 0.9) => [k(t + 0.9, 8, 64, H(1.2, 3.6, -d, 0.02)), k(t + 1.8, 28, 61, H(1.3, 1.3, -d, 0.02)), k(t + 2.6, 72, 51, H(1.4, -0.9, -d, 0.02))];
  const swing = (t, d = 0.9) => [k(t, 120, 41, H(1.45, -3.3, -d * 0.8, 0.03)), k(t + 0.7, 158, 33, H(1.4, -5.7, -d * 0.3, 0.05)), hang(t + 1.25), hang(t + 1.5)];

  /* Tuck: die Nymphen schlagen unter dem Vorfach durch. g = Weite, d = Tiefe */
  const tuck = (g, d) => {
    const p = (t, el, l, ho) => k(t, 10, el, l.map(([x, y, z]) => [x, 0.9 + (y - 0.9) * g, z]), ho);
    return [hang(0), hang(0.7), sk(k(0.87, 180, 89, H(1, -5, 1.7, -0.1), [0.05, 0.15, -0.32]), 0.7, 1.02), k(1.02, 10, 74, F(0.1, 0.42, {L: 5 * g, drop: 0, az: 8})), k(1.2, 10, 74, F(0.5, 0.36, {L: 5 * g, drop: 0, az: 8})),
      p(1.38, 74, [[0.5, 2, 4.25], [0.65, 3, 4.35], [0.8, 4, 4.3], [0.95, 5, 4.1], [1, 5.8, 3.8]], [0, -0.12, 0]), p(1.5, 73, [[0.5, 1.95, 4.05], [0.65, 3, 3.95], [0.8, 4, 3.5], [0.95, 4.9, 2.8], [1.05, 5.4, 1.9]], [0, -0.12, 0]),
      p(1.61, 73, [[0.5, 1.9, 3.85], [0.7, 2.9, 3.35], [0.85, 3.8, 2.6], [1, 4.6, 1.5], [1.1, 5, 0.55]]), p(1.7, 72, [[0.5, 1.85, 3.7], [0.7, 2.8, 3], [0.9, 3.7, 2.1], [1.05, 4.5, 0.9], [1.1, 4.85, -0.05]]),
      p(1.95, 72, [[0.55, 1.8, 3.4], [0.8, 2.7, 2.5], [0.95, 3.55, 1.3], [1.1, 4.3, 0.25], [1.1, 4.7, -0.55 * d]]), p(2.3, 71, [[0.55, 1.75, 3.15], [0.8, 2.5, 1.9], [1, 3.3, 0.65], [1.1, 3.9, 0.05], [1.12, 4.25, -0.95 * d]]),
      k(2.75, 8, 68, H(1.15, 0.9 + 2.9 * g, -d, 0.03))].concat([k(3.5, 22, 63, H(1.25, 1.6, -d, 0.02)), k(4.3, 70, 51, H(1.35, -0.8, -d, 0.02))], swing(5.1, d));
  };
  const TL = {tilt: 80, L: 4.5};
  /* Hand tief neben der Hüfte */
  const LO = [0.12, 0.05, -0.36];

  const casts = {
    basis: Object.assign({name: T("Kompakter Grundwurf", "Compact basic cast"), tr: 0.7, f: 1.05, e: 2.6, target: [1.1, 6.3], az: [0, 0.8, PULL],
      k: [hang(0), hang(0.7), sk(k(0.88, 180, 88, H(1.15, -5.5, 1.1, -0.1), [0.05, 0.2, -0.3]), 0.7, 1.05), k(1.05, 0, 62, F(0.1, 0.36, {L: 5.6})), k(1.28, 0, 62, F(0.45, 0.33, {L: 5.6})), k(1.5, 0, 62, F(0.8, 0.3, {L: 5.6})),
        k(1.6, 0, 62, F(0.93, 0.27, {L: 5.6})), k(1.68, 0, 62, S(1, -18, {L: 5.6})), k(1.86, 0, 62, H(1.1, 6.55, 0.7, 0.05)), k(1.97, 0, 62, H(1.1, 6.3, 0, 0.04)), k(2.35, 2, 62, H(1.12, 5.6, -0.6, 0.03)), ...drift(2.35), ...swing(5.7)],
      lab: [{t: [1.05, 1.62], i: 0, txt: HIGH, o: [54, 26]}, {t: [2, 3.6], i: 3.3, txt: SI, o: [34, 0]}],
      st: st([[0, "Drift zu Ende: Die Nymphen steigen auf und hängen stromab. Das Wasser spannt das Vorfach, das lädt die Rute", "End of the drift: the nymphs swing up and hang downstream. The water tightens the leader, that loads the rod"],
        [0.7, "Hand vor dem Körper, Ellbogen nah: weich schneller werden, kein Leerwurf", "Hand in front of you, elbow in: accelerate smoothly, no false cast"],
        [1.05, "Hoch stoppen und oben bleiben. Die Nymphen laufen gerade von hinten zum Ziel", "Stop high and stay high. The nymphs travel in a straight line from behind to the target"],
        [1.97, "Die Nymphen tauchen ein, der Sighter bleibt über dem Wasser: sofort Kontakt", "The nymphs go in, the sighter stays off the water: contact at once"],
        [2.35, "Die Spitze führt, der Sighter bleibt straff. Viele Bisse kommen schon beim Absinken", "The tip leads, the sighter stays tight. Many takes come on the drop"],
        [5.7, "Unterhalb von dir steigen die Nymphen auf, der nächste Wurf ist schon geladen", "Below you the nymphs swing up, the next cast is already loaded"]])}, base),
    oval: Object.assign({name: T("Unten zurück, oben vor", "Under and over"), tr: 0.35, f: 1.4, e: 2.9, vs: ["hinten", "seite"], target: [1.1, 6.3], az: [0, 0.4, PULL],
      k: [kt(0, 72, 51, H(1.4, -0.9, -0.9, 0.02), 15), kt(0.35, 88, 46, H(1.5, -1.7, -0.15, 0), 15), kt(0.62, 122, 32, H(1.8, -3.2, 0.9, -0.05), 15), kt(0.86, 156, 41, H(1.5, -5.6, 1.7, -0.1), 15),
        kt(1.07, 178, 60, H(1.1, -6.6, 2.7, -0.15), 15), sk(kt(1.23, 0, 90, F(0, 0.55, {L: 5.4}), 13, [0, 0.05, -0.28]), 1.07, 1.4), kt(1.4, 0, 62, F(0.1, 0.52, {L: 5.6}), 13), kt(1.62, 0, 62, F(0.45, 0.48, {L: 5.6}), 14),
        kt(1.84, 0, 62, F(0.8, 0.42, {L: 5.6}), 15), kt(1.94, 0, 62, F(0.93, 0.36, {L: 5.6}), 15), kt(2.02, 0, 62, S(1, -18, {L: 5.6}), 15), kt(2.2, 0, 62, H(1.1, 6.55, 0.7, 0.05), 15), kt(2.31, 0, 62, H(1.1, 6.3, 0, 0.04), 15),
        kt(2.7, 2, 62, H(1.12, 5.6, -0.6, 0.03), 15), kt(3.6, 8, 64, H(1.2, 3.6, -0.9, 0.02), 15), kt(4.5, 28, 61, H(1.3, 1.3, -0.9, 0.02), 15), kt(5.3, 72, 51, H(1.4, -0.9, -0.9, 0.02), 15), kt(5.4, 72, 51, H(1.4, -0.9, -0.9, 0.02), 15)],
      lab: [{t: [0.5, 1], i: 0, txt: T("kein Halt", "no stop"), o: [30, -16]}, {t: [1.4, 1.96], i: 0, txt: HIGH, o: [54, 26]}, {t: [2.35, 3.8], i: 3.3, txt: SI, o: [34, 0]}],
      st: st([[0, "Ende der Drift: Lift, bis die Nymphen aus dem Wasser kommen", "End of the drift: lift until the nymphs leave the water"],
        [0.35, "Zurück geht es tief: Das Vorfach läuft unter der Rutenspitze nach hinten", "The way back is low: the leader travels back under the rod tip"],
        [0.86, "Hinten ausrollen lassen und straff herumführen, die Rute bleibt in Bewegung", "Let it unroll behind you and swing it round tight, the rod keeps moving"],
        [1.07, "Nach vorne über die Spitze, mehr von oben: So wird der Wurf genauer", "Forward over the tip, more from above: that makes the cast more accurate"],
        [1.4, "Hoch stoppen, das Vorfach rollt zum Ziel ab", "Stop high, the leader unrolls toward the target"],
        [2.31, "Nymphen im Wasser, Sighter straff in der Luft", "Nymphs in the water, sighter tight in the air"]])}, base),
    tuck: Object.assign({name: T("Tuck Cast", "Tuck cast"), tr: 0.7, f: 1.02, e: 2.6, tilt: 0, target: [1.1, 4.95], az: [0, 0.8, PULL], k: tuck(1.02, 1.25),
      lab: [{t: [1.02, 1.42], i: 0, txt: HIGH, o: [54, 26]}, {t: [1.45, 1.95], i: 5, txt: T("Nymphen zuerst", "nymphs first"), o: [0, 22]}, {t: [2, 2.6], i: 3.4, txt: T("freier Fall", "free fall"), o: [52, 0]}],
      st: st([[0, "Die Nymphen hängen stromab und spannen das Vorfach", "The nymphs hang downstream and tighten the leader"],
        [0.7, "Mehr Kraft als zum Strecken nötig, kurzer und scharfer Schlag", "More power than it takes to straighten the leader, a short, sharp stroke"],
        [1.02, "Hoch stoppen, die Spitze bleibt oben", "Stop high, the tip stays up"],
        [1.38, "Das Vorfach ist gestreckt, dazu ein kleiner Zug zurück: Die Nymphen klappen nach unten", "The leader is straight, add a slight pull back: the nymphs tuck under"],
        [1.7, "Sie treffen zuerst auf, der Sighter fällt darüber: Sie sinken im freien Fall", "They hit first, the sighter falls on top: they sink in free fall"],
        [2.75, "Kontakt aufnehmen und führen", "Pick up contact and lead"]])}, base),
    haul: Object.assign({name: T("Tuck Cast mit Zug", "Hauling tuck cast"), tr: 0.7, f: 1.02, e: 2.6, tilt: 0, target: [1.1, 5.6], az: [0, 0.8, PULL], k: tuck(1.17, 1.6),
      hl: [[0, 0], [0.7, 0], [0.86, 0.35], [1.02, 1], [2.4, 1], [4.6, 0.6], [6.35, 0], [6.6, 0]],
      lab: [{t: [0.78, 1.3], at: "lh", txt: T("Zug", "Haul"), o: [-52, 0]}, {t: [1.02, 1.42], i: 0, txt: HIGH, o: [54, 26]}, {t: [1.45, 1.95], i: 5, txt: T("steil hinein", "steep entry"), o: [0, 22]}],
      st: st([[0, "Wie beim Grundwurf: Das Wasser spannt das Vorfach", "As in the basic cast: the water tightens the leader"],
        [0.7, "Derselbe weiche Schlag, dazu zieht die Schnurhand kurz nach unten", "The same smooth stroke, while the line hand gives a short downward haul"],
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
    wind: Object.assign({name: T("Wind: Wurf, Reach, Zug", "Wind: cast, reach, strip"), tr: 0.7, f: 1.02, e: 2.4, target: [1.2, 6.1], az: [0, 0.8, PULL], wind: {p: [0.4, 6.4, 2.6], d: [0, -1]},
      hl: [[0, 0], [0.7, 0], [1.9, 0], [2.3, 0.45], [3, 1], [4.8, 1], [6.4, 0], [6.6, 0]],
      k: [hang(0), hang(0.7), sk(k(0.86, 180, 85, H(1.15, -5.5, 0.9, -0.1), [0.05, 0.2, -0.3]), 0.7, 1.02), k(1.02, 0, 50, F(0.1, 0.28, {L: 5})), k(1.2, 10, 42, F(0.45, 0.26, {L: 5, x: 1})), k(1.4, 28, 28, F(0.8, 0.24, {L: 5, x: 1.1}), [0.05, -0.05, -0.15]),
        k(1.54, 44, 17, S(1, -7, {L: 5, x: 1.2}), [0.08, -0.12, -0.28]), k(1.7, 52, 12, H(1.2, 6.3, 0.35, 0.05), [0.1, -0.15, -0.3]), k(1.82, 54, 11, H(1.2, 6.1, 0, 0.04), [0.1, -0.15, -0.3]), k(2.3, 56, 11, H(1.22, 5.3, -0.5, 0.02), [0.1, -0.15, -0.3]),
        k(3, 62, 14, H(1.28, 3.6, -0.9, 0), [0.1, -0.12, -0.3]), k(3.8, 80, 18, H(1.35, 1.2, -0.95, 0), [0.1, -0.1, -0.28]), k(4.6, 110, 18, H(1.45, -1.6, -0.85, 0.02), [0.1, 0, -0.25]), k(5.4, 145, 22, H(1.4, -4.8, -0.45, 0.05), [0.08, 0.1, -0.15]), hang(6.2), hang(6.5)],
      lab: [{t: [1.15, 1.8], i: 0, txt: T("sofort mitgehen", "follow at once"), o: [44, -16]}, {t: [2, 3], at: "lh", txt: T("ein langer Zug", "one long pull"), o: [-84, 0]}],
      st: st([[0, "Alles gestreckt hinter dir, erst dann werfen", "Everything straight behind you, only then cast"],
        [0.7, "Hand hinaus, Handgelenk kippen: flacher Wurf mit enger Schlaufe", "Hand out, flip the wrist: a low cast with a narrow loop"],
        [1.02, "Sofort danach die Hand stromab ziehen wie beim Reach Cast", "Right after that, slide the hand downstream as in a reach cast"],
        [1.82, "Die Spitze ist tief, der Wind drückt keinen Bogen ins Vorfach", "The tip is low, the wind can't push a bow into the leader"],
        [2.3, "Ein langer, ruhiger Zug der Schnurhand nimmt die lose Schnur auf", "One long, calm pull of the line hand takes up the slack"],
        [3, "Tief führen, die Rutenhand folgt der Drift", "Lead low, the rod hand follows the drift"]])}, base)
  };

  return {
    geo: Object.assign({}, OVERHEAD_DATA.geo, {L: 5.4, tilt: 15, water: 0.28, target: [1.1, 6.3], pdefault: "basis"}),
    aria: T("Animierter Euronymphen-Wurf", "Animated euro nymphing cast"),
    casts, player: ["basis", "oval", "tuck", "haul", "frisbee", "wind"], cheat: ["basis", "oval", "tuck", "frisbee"]
  };
})();
