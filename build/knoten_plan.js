/* Wie jeder Knoten festgezogen wird (für knoten_ziehen.js), alle Maße wie in knot-art.js. from = Schritt mit der lockeren Lage (ab 0), it = Rechenschritte;
   ropes: je Schnur ends = [Ziel am Anfang, Ziel am Ende] (null = bleibt), ten = [von, bis, Zug] entlang der Schnur in Punkten (negativ = vom Ende
   her; 1 = straff, klein = legt sich um die straffe Schnur), hold = steht fest; push = {x, f, t}: Windungen zur Stelle x schieben;
   end = Anteil des Wegs, nach dem Schluss ist (die Rechnung kennt keine Reibung, zu lange gezogen rutschen Windungen übereinander);
   pins = [x, y, z, halbe Breite, halbe Höhe, ab]: Form, um die eine Schlaufe offen bleibt; grabs = Griff, der eine Schlaufe hält oder führt: path = [Zeit, x, y, z] */
module.exports = {
  clinch: { from: 3, end: 0.88, it: 24000, ropes: { a: { ends: [null, [92, 126]], ten: [[270, 1e9, .12]] } }, push: { x: 128, f: .006, t: 12000 } },
  palomar: { from: 2, end: 0.95, it: 16000, ropes: { a: { ends: [[330, 104], null] } }, wind: [{ x: [30, 280], y: [186, 300], z: 26, till: 9000 }] },
  uni: { from: 3, end: 0.8, it: 26000, ropes: { a: { ends: [null, [300, 126]], ten: [[270, 1e9, .12]] } }, push: { x: 118, f: .02, t: 9000 } },
  eugene: { from: 2, end: 0.8, it: 26000, ropes: { a: { ends: [null, [300, 140]], ten: [[270, 1e9, .12]] } }, push: { x: 118, f: .02, t: 9000 } },
  nonslip: { from: 4, it: 24000, ropes: { a: { ends: [null, [140, 20]], ten: [[-330, 0, .2]] } }, pins: [[250, 82, 0, 44, 13]] },
  perfection: { from: 3, it: 26000, ropes: { a: { ends: [null, [130, 156]], ten: [[-60, 0, .2]] } }, grabs: [{ rope: "a", at: [200, 116, 20], r: 17, grow: 6000, w: 90, ten: .3, path: [[0, 200, 116, 14], [1200, 200, 112, -36], [4000, 200, 62, -34], [7000, 200, 40, 0], [26000, 200, 40, 0]] }], pins: [[200, 82, 0, 13, 40, 12000]] },
  dropper: { from: 2, it: 40000, end: .6, ropes: { a: {} }, grabs: [{ rope: "a", at: [196, 20, 0], r: 17, w: 90, ten: .2, path: [[0, 196, 20, 0], [40000, 196, 16, 0]] }], pins: [[196, 54, 0, 13, 36]], push: { x: 196, f: .005, t: 14000 } },
  blood: { from: 3, end: 0.56, it: 24000, ropes: { a: { ends: [null, [206, 118]], ten: [[205, 1e9, .12]] }, b: { ends: [null, [194, 42]], ten: [[205, 1e9, .12]] } }, push: { x: 200, f: .012, t: 6000 } },
  surgeon: { from: 2, it: 24000, ropes: { a: { ends: [null, [300, 106]] }, b: { ends: [[120, 100], null] } }, push: { x: 205, f: .01, t: 6000 } },
  doubleuni1: { id: "doubleuni", from: 1, it: 16000, frames: 6, ropes: { a: { ends: [null, [292, 44]], ten: [[230, 1e9, .15]] }, b: { hold: true } }, push: { x: 236, f: .006, t: 4000 } },
  doubleuni: { from: 2, end: 0.775, it: 26000, ropes: { a: { ten: [[215, 1e9, .15]] }, b: { ends: [[108, 116], null], ten: [[0, -215, .15]] } }, push: { x: 200, f: .015, t: 12000 } },
  nail: { from: 5, it: 24000, ropes: { f: { hold: true }, a: { ends: [null, [110, 52]] } }, push: { x: 230, f: .008, t: 6000 } },
  albright: { from: 3, it: 16000, ropes: { f: { hold: true }, a: { ends: [null, [340, 118]], ten: [[190, 1e9, .5]] } }, push: { x: 290, f: .003, t: 3000 } },
  stopper: { from: 2, end: 0.85, it: 20000, ropes: { a: { hold: true }, b: { ends: [[130, 112], [284, 50]] } }, push: { x: 205, f: .004, t: 6000 } }
};
