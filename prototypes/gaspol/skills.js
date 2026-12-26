'use strict';
// Skills: four ways past a man, three ways to volley out of the air. The button stays the same; the situation picks the move (design/skills.md).
// A dribble is drawn on the ground it covers (metres from where it starts: x the kid's left, z ahead): the way of the body, of the ball and of both feet.
// A foot key is [t, x, y, z, tip] on the grass, or [t, 'b', dx, y, dz, tip] beside the ball, so whatever moves the ball is always a foot.
// A volley is drawn as poses for put() (see moves.js); the ball is met where the boot really is at `hit`.
const flow = (K, t) => { // through every key without stopping at any (monotone-ish cubic), numbers or lists
  let i = 0; while (i < K.length - 2 && t > K[i + 1][0]) i++; const a = K[i], b = K[i + 1], h = b[0] - a[0], u = clamp((t - a[0]) / h, 0, 1), p = K[Math.max(0, i - 1)], n = K[Math.min(K.length - 1, i + 2)], u2 = u * u, u3 = u2 * u;
  const one = (v, w, pv, nv) => { const d = (w - v) / h, l = i > 0 ? (v - pv) / (a[0] - p[0]) : d, r = i < K.length - 2 ? (nv - w) / (n[0] - b[0]) : d, m0 = l * d <= 0 ? 0 : i > 0 ? 2 * l * d / (l + d) : d, m1 = r * d <= 0 ? 0 : i < K.length - 2 ? 2 * r * d / (r + d) : d; return (2 * u3 - 3 * u2 + 1) * v + (u3 - 2 * u2 + u) * h * m0 + (3 * u2 - 2 * u3) * w + (u3 - u2) * h * m1; };
  return a.slice(1).map((v, j) => one(v, b[j + 1], p[j + 1], n[j + 1]));
};
const mixPose = (K, t) => { // the same for poses: every key names every joint it moves
  const names = Object.keys(K[0][1]), o = {}; for (const n of names) { const list = Array.isArray(K[0][1][n]), r = flow(K.map(([at, P]) => list ? [at, ...P[n]] : [at, P[n]]), t); o[n] = list ? r : r[0]; } return o;
};
const DRIBBLE = {
  // 1. Marseille turn: stop it with one sole, turn your back on him, roll it on with the other
  roulette: { rate: 1.25, safe: [0, .66], win: ['MUTER!', 'DIPUTERIN!'], len: .82, name: 'PUTAR BADAN', when: 'Lawan menghadang tepat di depan saat kamu lari kencang', man: [0, 1.75], beat: .3, touch: [.07, .33],
    way: [[0, 0, 0], [.14, .02, .3], [.26, .06, .44], [.36, .16, .64], [.5, .34, 1.04], [.64, .52, 1.6], [.82, .62, 2.5]], yaw: [[0, 0], [.1, 14], [.3, 150], [.5, 300], [.64, 358], [.82, 360]],
    ball: [[0, -.08, .21, .5], [.08, -.08, .21, .66], [.22, -.06, .21, .74], [.34, .1, .21, .99], [.44, .28, .21, 1.27], [.54, .48, .21, 1.56], [.82, .74, .21, 3.0]],
    R: [[0, -.1, .06, -.1, 20], [.08, 'b', 0, .43, -.05, 0], [.23, 'b', 0, .43, -.03, 4], [.34, .2, 0, .78, 0], [.56, .22, 0, .82, 20], [.7, .5, .16, 1.75, 30], [.82, .55, 0, 2.55, 0]],
    L: [[0, .1, 0, .22, 0], [.21, .1, 0, .24, 10], [.32, 'b', 0, .43, -.03, 0], [.54, 'b', 0, .43, -.08, 6], [.64, .62, 0, 1.72, 0], [.76, .64, .04, 1.78, 30], [.82, .66, .14, 2.1, 40]],
    body: [[0, { y: .92, root: [12, 0, 0], chest: [4, 0, 0], head: [6, 0, 0], aL: [20, 40], aR: [-10, 40], eL: 50, eR: 50 }], [.12, { y: .9, root: [4, 0, -6], chest: [2, 14, 4], head: [10, 20, 0], aL: [30, 66], aR: [-20, 58], eL: 40, eR: 44 }], [.32, { y: .92, root: [6, 0, -8], chest: [6, 16, 6], head: [10, 48, 0], aL: [10, 80], aR: [24, 74], eL: 34, eR: 34 }], [.54, { y: .92, root: [10, 0, 7], chest: [6, 6, -5], head: [10, 26, 0], aL: [-10, 62], aR: [40, 54], eL: 44, eR: 44 }], [.82, { y: .94, root: [16, 0, 0], chest: [6, 0, 0], head: [-6, 0, 0], aL: [40, 20], aR: [-34, 20], eL: 80, eR: 80 }]] },
  // 2. Double step-over: two circles round the ball, the shoulders sell each one, then off the outside of the boot
  gunting: { rate: 1.3, safe: [.3, .95], win: ['KEGUNTING!', 'KIRI? KANAN?'], len: .95, name: 'GUNTING', when: 'Lawan menunggu di depan, kamu pelan atau diam', man: [0, 2.35], beat: .6, touch: [.65],
    way: [[0, 0, 0], [.2, -.1, .34], [.32, -.12, .54], [.5, .12, .84], [.6, .13, 1.04], [.72, -.12, 1.34], [.95, -.72, 2.3]], yaw: [[0, 0], [.18, -10], [.32, -12], [.5, 12], [.6, 13], [.74, -26], [.95, -24]],
    ball: [[0, 0, .21, .4], [.3, 0, .21, .86], [.6, .0, .21, 1.38], [.66, -.06, .21, 1.46], [.95, -.95, .21, 2.85]],
    R: [[0, -.12, 0, -.06, 10], [.07, 'b', .06, .16, -.3, 16], [.13, 'b', .31, .28, -.1, 6], [.19, 'b', .1, .42, .17, -6], [.25, 'b', -.3, .22, .12, 0], [.31, -.34, 0, .78, 0], [.54, -.32, 0, .8, 12], [.65, 'b', .27, .03, -.12, 14], [.74, 'b', .27, .05, -.1, 16], [.86, -.6, 0, 1.95, 0], [.95, -.6, .03, 2.0, 20]],
    L: [[0, .1, 0, .16, 0], [.29, .1, 0, .3, 14], [.37, 'b', -.06, .16, -.3, 16], [.43, 'b', -.31, .28, -.1, 6], [.49, 'b', -.1, .42, .17, -6], [.55, 'b', .3, .22, .1, 0], [.61, .34, 0, 1.2, 0], [.77, .32, 0, 1.24, 24], [.95, -.4, .1, 2.3, 10]],
    body: [[0, { y: .92, root: [12, 0, 0], chest: [4, 0, 0], head: [8, 0, 0], aL: [30, 34], aR: [0, 34], eL: 50, eR: 50 }], [.18, { y: .86, root: [12, 0, -12], chest: [6, -16, -8], head: [4, 8, 8], aL: [34, 62], aR: [-14, 54], eL: 44, eR: 40 }], [.31, { y: .82, root: [12, 0, -15], chest: [6, -20, -9], head: [2, 10, 10], aL: [44, 70], aR: [-20, 50], eL: 40, eR: 40 }], [.5, { y: .84, root: [12, 0, 14], chest: [6, 18, 9], head: [2, -8, -9], aL: [-18, 54], aR: [40, 68], eL: 40, eR: 42 }], [.61, { y: .8, root: [14, 0, 15], chest: [6, 18, 8], head: [2, -14, -8], aL: [-20, 50], aR: [44, 66], eL: 40, eR: 42 }], [.76, { y: .84, root: [18, 0, -12], chest: [6, -10, -4], head: [0, 0, 4], aL: [40, 30], aR: [-30, 40], eL: 70, eR: 60 }], [.95, { y: .94, root: [18, 0, 0], chest: [6, 0, 0], head: [-6, 0, 0], aL: [-30, 20], aR: [40, 20], eL: 80, eR: 80 }]] },
  // 3. Snake: out with the outside of the boot and, before it has gone, back in with the inside of the same one
  lidahUlar: { rate: 1.15, safe: [0, .6], win: ['LIDAH ULAR!', 'KEGOCEK!'], len: .66, name: 'LIDAH ULAR', when: 'Lawan mengejar atau menutup dari samping depan', man: [-.35, 1.75], beat: .28, touch: [.05, .3],
    way: [[0, 0, 0], [.15, -.2, .36], [.26, -.26, .58], [.38, -.06, .84], [.5, .3, 1.2], [.66, .74, 1.9]], yaw: [[0, 0], [.14, -16], [.24, -14], [.36, 22], [.5, 32], [.66, 26]],
    ball: [[0, -.1, .21, .4], [.06, -.18, .21, .52], [.18, -.56, .21, .8], [.25, -.62, .21, .9], [.32, -.48, .21, .98], [.44, .06, .21, 1.2], [.66, .98, .21, 2.25]],
    R: [[0, 'b', .27, .04, -.18, 14], [.05, 'b', .27, .02, -.11, 14], [.18, 'b', .27, .03, -.09, 14], [.22, 'b', .1, .34, .02, 4], [.27, 'b', -.26, .06, -.04, 8], [.44, 'b', -.26, .04, -.1, 10], [.56, .24, 0, 1.42, 0], [.66, .3, .06, 1.5, 34]],
    L: [[0, .1, 0, .02, 0], [.06, .1, 0, .04, 20], [.15, .02, 0, .56, 0], [.4, .02, 0, .58, 26], [.54, .4, .16, 1.3, 16], [.66, .72, 0, 1.95, 0]],
    body: [[0, { y: .92, root: [12, 0, 0], chest: [4, 0, 0], head: [10, 0, 0], aL: [20, 36], aR: [0, 36], eL: 50, eR: 50 }], [.16, { y: .84, root: [12, 0, -15], chest: [6, -14, -10], head: [8, 0, 10], aL: [34, 74], aR: [-16, 46], eL: 36, eR: 44 }], [.27, { y: .8, root: [12, 0, -13], chest: [6, 4, -4], head: [8, 6, 8], aL: [24, 80], aR: [6, 56], eL: 34, eR: 40 }], [.42, { y: .84, root: [16, 0, 13], chest: [6, 14, 4], head: [4, 4, -6], aL: [-24, 44], aR: [44, 56], eL: 56, eR: 44 }], [.66, { y: .94, root: [17, 0, 3], chest: [6, 0, 0], head: [-6, 0, 0], aL: [-34, 22], aR: [40, 22], eL: 80, eR: 80 }]] },
  // 4. Rainbow: squeeze it between the feet, roll it up the calf, heel it over both your heads
  pelangi: { rate: 1.2, safe: [0, 1], win: ['PELANGI!', 'LEWAT ATAS!'], len: 1.0, name: 'PELANGI', when: 'Lawan meluncur tekel, atau dua lawan rapat di depan', man: [0, 2.0], beat: .5, touch: [.32],
    way: [[0, 0, 0], [.16, 0, .4], [.3, .02, .72], [.44, .08, .98], [.7, .5, 1.8], [1.0, .55, 3.15]], yaw: [[0, 0], [.4, 4], [.6, 22], [.8, 6], [1.0, -4]],
    ball: [[0, 0, .21, .36], [.1, 0, .21, .46], [.2, 0, .27, .5], [.28, 0, .46, .52], [.33, 0, .72, .62], [.45, .04, 1.72, 1.12], [.6, .1, 2.42, 1.76], [.74, .18, 2.3, 2.38], [.88, .26, 1.4, 3.0], [1.0, .34, .23, 3.5]],
    R: [[0, -.1, 0, -.02, 0], [.07, 'b', -.02, .05, -.32, 26], [.2, 'b', -.02, .08, -.3, 34], [.28, 'b', -.03, .2, -.27, 40], [.35, -.1, 0, .72, 0], [.5, -.08, 0, .76, 20], [.66, .3, .16, 1.6, 20], [.76, .42, 0, 2.05, 0], [.9, .42, .05, 2.2, 36], [1.0, .45, .2, 2.8, 40]],
    L: [[0, .1, 0, .12, 0], [.05, .1, .04, .3, 0], [.13, 'b', .03, 0, .3, 0], [.2, 'b', .03, .06, .29, 24], [.28, 'b', .02, .24, .26, 60], [.33, 'b', .02, .34, .22, 76], [.4, .08, .4, .82, 60], [.52, .2, 0, 1.36, 0], [.68, .22, .02, 1.42, 30], [.84, .62, .16, 2.4, 20], [1.0, .62, 0, 3.15, 0]],
    body: [[0, { y: .92, root: [12, 0, 0], chest: [4, 0, 0], head: [12, 0, 0], aL: [24, 36], aR: [0, 36], eL: 50, eR: 50 }], [.18, { y: .86, root: [20, 0, 4], chest: [12, 8, 0], head: [16, 10, 0], aL: [10, 64], aR: [4, 60], eL: 36, eR: 36 }], [.32, { y: .92, root: [26, 0, 3], chest: [10, 4, 0], head: [-6, 0, 0], aL: [-24, 74], aR: [-24, 74], eL: 20, eR: 20 }], [.5, { y: .9, root: [10, 0, 0], chest: [-4, 0, 0], head: [-34, -4, 0], aL: [30, 58], aR: [-10, 54], eL: 40, eR: 44 }], [.74, { y: .92, root: [12, 0, 4], chest: [2, 0, 0], head: [-26, -8, 0], aL: [-30, 30], aR: [40, 26], eL: 70, eR: 70 }], [1.0, { y: .94, root: [15, 0, 0], chest: [4, 0, 0], head: [2, 0, 0], aL: [40, 22], aR: [-34, 22], eL: 80, eR: 80 }]] },
};
const VOLLEY = {
  // 1. Bicycle kick: the ball still high. The free leg goes up first, the kicking leg whips past it, and the turn carries on over the head onto both feet
  saltoBelakang: { rate: 1.3, word: 'SALTO!', goal: 'GOL SALTO!', speed: 27, high: 1.1, late: 1, len: 1.12, hit: .42, foot: 'R', name: 'SALTO BELAKANG', when: 'Bola masih tinggi', to: [0, -1], from: [.4, 2.2, 5], way: [[0, 0, 0], [.42, 0, -.12], [.8, 0, -.62], [1.12, 0, -.8]],
    body: [[0, { y: .78, root: [14, 0, 0], chest: [-4, 0, 0], head: [-34, 0, 0], tL: [44, 9], kL: 78, fL: 0, tR: [40, 9], kR: 74, fR: 0, aL: [-46, 20], aR: [-46, 20], eL: 16, eR: 16 }], [.12, { y: 1.06, root: [-14, 0, 0], chest: [-12, 0, 0], head: [-26, 0, 0], tL: [66, 9], kL: 70, fL: 30, tR: [-8, 7], kR: 14, fR: 48, aL: [70, 50], aR: [70, 50], eL: 30, eR: 30 }], [.26, { y: 1.52, root: [-60, 0, 0], chest: [-6, 0, 0], head: [-2, 0, 0], tL: [98, 10], kL: 34, fL: 34, tR: [2, 6], kR: 96, fR: 44, aL: [16, 86], aR: [16, 86], eL: 20, eR: 20 }], [.35, { y: 1.72, root: [-94, 0, 0], chest: [6, 0, 0], head: [14, 0, 0], tL: [66, 11], kL: 36, fL: 36, tR: [50, 5], kR: 82, fR: 46, aL: [0, 96], aR: [0, 96], eL: 14, eR: 14 }], [.42, { y: 1.76, root: [-116, 0, 0], chest: [14, 0, 0], head: [22, 0, 0], tL: [18, 12], kL: 48, fL: 36, tR: [98, 3], kR: 4, fR: 46, aL: [14, 104], aR: [14, 104], eL: 10, eR: 10 }], [.54, { y: 1.68, root: [-160, 0, 0], chest: [4, 0, 0], head: [6, 0, 0], tL: [22, 12], kL: 62, fL: 34, tR: [74, 7], kR: 22, fR: 40, aL: [150, 24], aR: [150, 24], eL: 12, eR: 12 }], [.68, { y: 1.42, root: [-222, 0, 0], chest: [-8, 0, 0], head: [-12, 0, 0], tL: [44, 10], kL: 66, fL: 30, tR: [50, 9], kR: 56, fR: 34, aL: [168, 14], aR: [168, 14], eL: 18, eR: 18 }], [.84, { y: 1.12, root: [-300, 0, 0], chest: [8, 0, 0], head: [-4, 0, 0], tL: [58, 12], kL: 62, fL: 6, tR: [54, 12], kR: 60, fR: 6, aL: [112, 34], aR: [112, 34], eL: 24, eR: 24 }], [.95, { y: .66, root: [-336, 0, 0], chest: [14, 0, 0], head: [-14, 0, 0], tL: [74, 15], kL: 100, fL: 2, tR: [74, 15], kR: 100, fR: 2, aL: [50, 48], aR: [50, 48], eL: 40, eR: 40 }], [1.12, { y: .9, root: [-350, 0, 0], chest: [6, 0, 0], head: [-10, 0, 0], tL: [30, 14], kL: 46, fL: -4, tR: [30, 14], kR: 46, fR: -4, aL: [30, 26], aR: [30, 26], eL: 50, eR: 50 }]] },
  // 2. Side scissors: the goal at the shoulder, the ball coming across. Lie down in the air, sweep the leg round, land on hip and hand
  guntingSamping: { rate: 1.3, word: 'GUNTING!', goal: 'GOL GUNTING!', speed: 29, high: .8, late: 1, turn: Math.PI / 2, len: 1.2, hit: .43, foot: 'R', name: 'GUNTING SAMPING', when: 'Umpan dari sisi lapangan, gawang di samping badanmu', to: [1, 0], from: [-.6, 1.9, 5.4], way: [[0, 0, 0], [.43, .3, .02], [.7, .62, .04], [1.2, .8, .06]],
    body: [[0, { y: .82, root: [12, -16, 0], chest: [4, -8, 0], head: [-14, 14, 0], tL: [36, 10], kL: 62, fL: 0, tR: [32, 12], kR: 58, fR: 0, aL: [30, 40], aR: [-20, 40], eL: 40, eR: 40 }], [.12, { y: 1.0, root: [2, -36, 18], chest: [0, -18, 6], head: [-10, 34, -10], tL: [-4, 6], kL: 10, fL: 44, tR: [46, 22], kR: 72, fR: 30, aL: [50, 76], aR: [30, 66], eL: 24, eR: 30 }], [.27, { y: 1.3, root: [-6, -46, 54], chest: [-4, -20, 10], head: [-4, 44, -26], tL: [34, 12], kL: 34, fL: 36, tR: [-24, 34], kR: 88, fR: 44, aL: [30, 104], aR: [-14, 84], eL: 16, eR: 24 }], [.36, { y: 1.36, root: [-8, -28, 74], chest: [-2, -8, 10], head: [2, 34, -30], tL: [14, 14], kL: 44, fL: 36, tR: [30, 26], kR: 78, fR: 46, aL: [36, 112], aR: [-34, 78], eL: 14, eR: 26 }], [.43, { y: 1.33, root: [-6, 4, 80], chest: [2, 6, 6], head: [6, 22, -28], tL: [-14, 16], kL: 56, fL: 36, tR: [88, 10], kR: 5, fR: 46, aL: [44, 116], aR: [-46, 66], eL: 12, eR: 30 }], [.54, { y: 1.1, root: [0, 52, 82], chest: [6, 16, 2], head: [6, 10, -26], tL: [-22, 12], kL: 62, fL: 34, tR: [112, 2], kR: 18, fR: 40, aL: [58, 120], aR: [-40, 56], eL: 16, eR: 40 }], [.7, { y: .36, root: [4, 82, 84], chest: [12, 10, -10], head: [2, 4, -22], tL: [26, 8], kL: 64, fL: 30, tR: [78, 12], kR: 48, fR: 34, aL: [70, 112], aR: [20, 40], eL: 34, eR: 50 }], [.84, { y: .23, root: [8, 94, 72], chest: [18, 4, -10], head: [2, 0, -18], tL: [62, 8], kL: 96, fL: 20, tR: [74, 16], kR: 84, fR: 26, aL: [60, 66], aR: [46, 26], eL: 60, eR: 70 }], [1.02, { y: .5, root: [30, 92, 28], chest: [16, 4, -10], head: [-12, 0, -8], tL: [80, 18], kL: 116, fL: 20, tR: [72, 12], kR: 82, fR: -10, aL: [40, 40], aR: [46, 24], eL: 56, eR: 74 }], [1.2, { y: .9, root: [10, 90, 0], chest: [6, 0, 0], head: [-10, 0, 0], tL: [30, 14], kL: 46, fL: -4, tR: [30, 14], kR: 46, fR: -4, aL: [30, 26], aR: [30, 26], eL: 50, eR: 50 }]] },
  // 3. Scorpion: you waited, the ball is dropping behind you. Dive onto the hands, both heels come up over the back
  kalajengking: { rate: 1.25, word: 'KALAJENGKING!', goal: 'GOL KALAJENGKING!', speed: 23.5, high: 1.5, late: 1.45, len: 1.2, hit: .4, foot: 'both', name: 'KALAJENGKING', when: 'Bola sudah turun di belakang badanmu', to: [0, 1], from: [.3, 2.4, -4.6], way: [[0, 0, 0], [.4, 0, .42], [.66, 0, .72], [1.2, 0, .8]],
    body: [[0, { y: .84, root: [18, 0, 0], chest: [4, 0, 0], head: [-26, 10, 0], tL: [38, 9], kL: 56, fL: 0, tR: [30, 9], kR: 54, fR: 0, aL: [20, 40], aR: [20, 40], eL: 40, eR: 40 }], [.14, { y: .98, root: [48, 0, 0], chest: [0, 0, 0], head: [-34, 6, 0], tL: [2, 8], kL: 14, fL: 46, tR: [-14, 8], kR: 40, fR: 46, aL: [96, 24], aR: [96, 24], eL: 14, eR: 14 }], [.28, { y: 1.06, root: [86, 0, 0], chest: [-14, 0, 0], head: [-40, 0, 0], tL: [-16, 9], kL: 62, fL: 40, tR: [-22, 9], kR: 70, fR: 40, aL: [134, 18], aR: [134, 18], eL: 8, eR: 8 }], [.4, { y: .98, root: [106, 0, 0], chest: [-24, 0, 0], head: [-42, 0, 0], tL: [-36, 8], kL: 112, fL: 16, tR: [-36, 8], kR: 112, fR: 16, aL: [150, 14], aR: [150, 14], eL: 6, eR: 6 }], [.52, { y: .74, root: [100, 0, 0], chest: [-24, 0, 0], head: [-42, 0, 0], tL: [-30, 10], kL: 74, fL: 34, tR: [-30, 10], kR: 78, fR: 34, aL: [144, 20], aR: [144, 20], eL: 16, eR: 16 }], [.68, { y: .34, root: [84, 0, 0], chest: [-22, 0, 0], head: [-36, 0, 0], tL: [-6, 10], kL: 30, fL: 44, tR: [-6, 10], kR: 34, fR: 44, aL: [110, 40], aR: [110, 40], eL: 80, eR: 80 }], [.86, { y: .46, root: [58, 0, 0], chest: [-10, 0, 0], head: [-36, 0, 0], tL: [84, 16], kL: 118, fL: 24, tR: [2, 10], kR: 66, fR: 40, aL: [70, 30], aR: [70, 30], eL: 30, eR: 30 }], [1.03, { y: .72, root: [32, 0, 0], chest: [4, 0, 0], head: [-22, 0, 0], tL: [66, 14], kL: 88, fL: 0, tR: [16, 12], kR: 60, fR: 26, aL: [34, 30], aR: [20, 30], eL: 50, eR: 50 }], [1.2, { y: .9, root: [10, 0, 0], chest: [6, 0, 0], head: [-10, 0, 0], tL: [30, 14], kL: 46, fL: -4, tR: [30, 14], kR: 46, fR: -4, aL: [30, 26], aR: [30, 26], eL: 50, eR: 50 }]] },
};
// Where body, ball and feet are at time t, in metres from the start. side -1 plays it the other way round.
function skillAt(S, t, side = 1) {
  const [x, z] = flow(S.way, t), yaw = S.yaw ? flow(S.yaw, t)[0] * RAD : 0, b = S.ball && flow(S.ball, t); return { x: x * side, z, yaw: yaw * side, ball: b && [b[0] * side, b[1], b[2]] };
}
function skillFoot(S, q, t) { // unmirrored
  const K = S[q], [x, z] = flow(S.way, t), yaw = flow(S.yaw, t)[0] * RAD, b = flow(S.ball, t), c = Math.cos(yaw), s = Math.sin(yaw);
  const at = k => k[1] === 'b' ? [b[0] + k[2] * c + k[4] * s, k[3], b[2] - k[2] * s + k[4] * c, k[5]] : k.slice(1); // beside the ball, turned with the hips
  let i = 0; while (i < K.length - 2 && t > K[i + 1][0]) i++; const A = at(K[i]), B = at(K[i + 1]), u = clamp((t - K[i][0]) / (K[i + 1][0] - K[i][0]), 0, 1), f = lerp(u, smooth(u), .75), p = A.map((v, j) => lerp(v, B[j], f));
  const free = K[i][1] !== 'b' && K[i + 1][1] !== 'b' && Math.hypot(A[0] - B[0], A[2] - B[2]) > .12; if (free) p[1] += .09 * Math.sin(Math.PI * u) * (A[1] < .03 && B[1] < .03 ? 1 : 0); // a step clears the grass
  const dx = p[0] - x, dz = p[2] - z; return { x: dx * c - dz * s, y: Math.max(0, p[1]), z: dx * s + dz * c, tip: p[3], down: p[1] < .03, px: p[0], pz: p[2] };
}
// A foot put anywhere the leg can reach, sideways with a bent knee too: hip, knee and a level sole.
const sA = new V3(), sB = new V3(), sC = new V3(), sD = new V3(), sX = new V3(), sM = new THREE.Matrix4(), sQ = new THREE.Quaternion(), sR = new THREE.Quaternion(), sI = new THREE.Quaternion();
Kid.prototype.tread = function (q, x, y, z, tip) {
  const J = this.J, sg = q === 'L' ? 1 : -1, A = this.L1, C = this.L2 - this.ank, leg = J['leg' + q], B = this.body; sA.set(x, y + this.ank, z).sub(B.position).applyQuaternion(sQ.copy(B.quaternion).invert()).sub(leg.position);
  const d = clamp(sA.length(), Math.abs(A - C) + .02, A + C - .004), u = sA.normalize(), ca = clamp((A * A + d * d - C * C) / (2 * A * d), -1, 1); sB.set(sg * .3, .25, 1); sB.addScaledVector(u, -sB.dot(u)).normalize();
  sC.copy(u).multiplyScalar(ca).addScaledVector(sB, Math.sqrt(1 - ca * ca)); sD.copy(u).multiplyScalar(d).addScaledVector(sC, -A).divideScalar(C); const kn = Math.acos(clamp(sC.dot(sD), -1, 1)); // thigh, shin, knee
  sB.copy(sD).addScaledVector(sC, -sC.dot(sD)).negate(); if (sB.lengthSq() < 1e-6) sB.set(0, 0, 1).addScaledVector(sC, -sC.z); sB.normalize(); sC.negate(); sX.crossVectors(sC, sB); leg.quaternion.setFromRotationMatrix(sM.makeBasis(sX, sC, sB)); J['shin' + q].rotation.set(kn, 0, 0);
  sQ.copy(B.quaternion).multiply(leg.quaternion).multiply(J['shin' + q].quaternion).invert().multiply(sR.setFromAxisAngle(sX.set(1, 0, 0), tip * RAD)); const a = 2 * Math.acos(clamp(Math.abs(sQ.w), 0, 1)); if (a > .95) sQ.slerp(sI, 1 - .95 / a); J['foot' + q].quaternion.copy(sQ); // an ankle only turns so far
};
for (const n in DRIBBLE) PLAY[n] = (K, at) => {
  const S = DRIBBLE[n], t = Math.min(at * S.rate, S.len), sd = K.side || 1, P = mixPose(S.body, t), F = { L: skillFoot(S, 'L', t), R: skillFoot(S, 'R', t) }, reach = K.L1 + K.L2 - K.ank - .006; let y = K.hip * P.y;
  const cx = (F.L.x * (F.L.down ? 1 : .25) + F.R.x * (F.R.down ? 1 : .25)) / ((F.L.down ? 1 : .25) + (F.R.down ? 1 : .25)), sway = clamp(cx * .35, -.09, .09); // the hips go over the foot that stands
  for (const [q, sg] of [['L', 1], ['R', -1]]) { const f = F[q], h = Math.hypot(f.x - sg * K.hipX - sway, f.z); y = Math.min(y, f.y + K.ank + Math.sqrt(Math.max(.02, reach * reach - Math.min(h * h, reach * reach * .92)))); } // sink until both feet can get there
  K.sinkY = K.skillT !== undefined && t > K.skillT ? lerp(K.sinkY, y, .55) : y; K.skillT = t;
  K.put({ ...P, y: K.sinkY / K.hip, x: sway, tL: [0, 0], tR: [0, 0] }, sd < 0); K.body.position.x = sway * sd; for (const q of ['L', 'R']) { const f = F[sd < 0 ? (q === 'L' ? 'R' : 'L') : q]; K.tread(q, f.x * sd, f.y, f.z, f.tip); }
};
for (const n in VOLLEY) PLAY[n] = (K, at) => K.put(mixPose(VOLLEY[n].body, Math.min(at * VOLLEY[n].rate, VOLLEY[n].len)), (K.side || 1) < 0);
for (const n of [...Object.keys(DRIBBLE), ...Object.keys(VOLLEY)]) FADES[n] = .06;
for (const n of [...Object.keys(DRIBBLE), ...Object.keys(VOLLEY)]) MOOD[n] = 'effort';

// ---- Past a man ----------------------------------------------------------------------------------------------------------
function pickTrick(p, ux, uz) { // which move fits: who is where, seen along the way you are going
  const v = len(p.vx, p.vz), ahead = foes(p).filter(q => !q.role && q.stun <= 0).map(q => { const x = q.x - p.x, z = q.z - p.z; return { q, d: len(x, z), a: Math.atan2(x * uz - z * ux, x * ux + z * uz) }; }).filter(o => o.d < 4).sort((a, b) => a.d - b.d), f = ahead[0]; // a: + is to the left
  if (ahead.some(o => o.q.anim === 'slide' && o.d < 3.6 && Math.abs(o.a) < 1.3) || (ahead.length > 1 && ahead[1].d < 3 && ahead.every(o => Math.abs(o.a) < 1))) return ['pelangi', f];
  const bend = angle(Math.atan2(ux, uz) - p.face); if (f && ((Math.abs(f.a) > .42 && Math.abs(f.a) < 2) || (Math.abs(bend) > .4 && Math.abs(bend) < 1.7))) return ['lidahUlar', f, bend];
  return [f && v > 3.2 ? 'roulette' : 'gunting', f];
}
function trick(p, how = '') { // the button, or a rival's idea
  if (p.wait > 0 || DRIBBLE[p.anim]) return; const s = state, [ix, iz] = p.team ? [p.mx, p.mz] : move(), l = len(ix, iz); let ux = l > .2 ? ix / l : Math.sin(p.face), uz = l > .2 ? iz / l : Math.cos(p.face);
  if (how === 'fake') { p.wait = tune.trick_wait; p.safe = .42; p.how = how; setAnim(p, 'fake'); return fool(p); }
  const [name, f, bend = 0] = pickTrick(p, ux, uz); p.how = how || name; const S = DRIBBLE[p.how]; let out = f ? -Math.sign(f.a) || 1 : 1; // leave on the side he is not
  if (p.how === 'lidahUlar' && Math.abs(bend) > .4) { out = Math.sign(bend); ux = Math.sin(p.face + bend * .4); uz = Math.cos(p.face + bend * .4); } // you asked for that side
  const wide = p.z + -ux * out * 1.6; if (Math.abs(wide) > FZ - .3 && Math.abs(wide) > Math.abs(p.z)) out = -out; // not over the touchline
  const b = s.ball, base = Math.atan2(ux, uz), side = out * Math.sign(S.way[S.way.length - 1][1]), c = Math.cos(base), n = Math.sin(base), dx = b.x - p.x, dz = b.z - p.z, B = S.ball[0];
  p.wait = S.len / S.rate + tune.trick_wait * .6; p.side = side; p.skill = { base, off: angle(p.face - base), fooled: false, bx: dx * c - dz * n - B[1] * side, bz: dx * n + dz * c - B[3], by: b.y - .27 }; setAnim(p, p.how); if (!p.team) s.near = S.len / S.rate + .15; s.used[p.how] = (s.used[p.how] || 0) + 1; noise(.2, .25, 900, 2500, 2);
}
function stepSkill(p, dt) { // the body goes the way it was drawn; the feet were drawn on that ground
  const S = DRIBBLE[p.anim], k = p.skill, t = p.at * S.rate; if (!k || state.ball.owner !== p) { p.anim = 'run'; return; }
  const A = skillAt(S, Math.min(S.len, Math.max(0, t - dt * S.rate)), p.side), B = skillAt(S, Math.min(S.len, t), p.side), c = Math.cos(k.base), n = Math.sin(k.base), dx = B.x - A.x, dz = B.z - A.z; p.vx = (dx * c + dz * n) / dt; p.vz = (dz * c - dx * n) / dt;
  p.face = k.base + B.yaw + k.off * (1 - smooth(p.at / .14)); if (t > S.safe[0] && t < S.safe[1]) p.safe = Math.max(p.safe, .08);
  if (!k.fooled && t >= S.beat) { k.fooled = true; fool(p); }
  if (t >= S.len) { const a = k.base + B.yaw + Math.atan2(dx, dz) * .5; p.vx = Math.sin(a) * tune.trick_exit; p.vz = Math.cos(a) * tune.trick_exit; p.face = angle(k.base + B.yaw); p.anim = 'run'; p.at = 0; p.safe = Math.max(p.safe, .18); state.ball.trap = null; }
}
function skillBall(o, dt) { // the ball is where the drawn foot has it, eased in from where it really was
  const b = state.ball, k = o.skill, S = DRIBBLE[o.anim], P = skillAt(S, Math.min(S.len, o.at * S.rate), o.side), w = 1 - smooth(o.at / .11), x = P.ball[0] - P.x + k.bx * w, z = P.ball[2] - P.z + k.bz * w, c = Math.cos(k.base), n = Math.sin(k.base), ox = b.x, oy = b.y, oz = b.z;
  b.x = o.x + x * c + z * n; b.z = o.z + z * c - x * n; b.y = P.ball[1] + .06 + k.by * w; b.vx = (b.x - ox) / dt; b.vz = (b.z - oz) / dt; b.vy = (b.y - oy) / dt; b.tch = 0; b.trap = null;
}
function fool(p) { // who falls for it
  const s = state, d0 = dirOf(p.team); ring(p.x, .15, p.z, 1.7, TEAM[p.team].fx, .3); emit(sparks, 10, { x: p.x, y: .5, z: p.z, r: .3, c: TEAM[p.team].fx, v0: 1, v1: 4, k: STAR, s0: .2, s1: .4 });
  const F = p.seenTricks ||= {}, h = F[p.how] ||= { n: 0, t: 0 }; h.n = h.n * Math.exp(-(s.t - h.t) / 8) + 1; h.t = s.t; let beat = 0; // the same trick again and again fools nobody
  for (const q of foes(p)) if (!q.role && q.stun <= 0 && dist(p, q) < (p.how === 'fake' ? 2.9 : 2.5) && rng() < (p.team ? .4 : .85) / (1 + .45 * (h.n - 1))) { q.stun = .55; q.poke = 0; q.act = null; beat++; if (q.anim === 'slide') q.won = true; else setAnim(q, 'wobble'); }
  if (p.how === 'fake') for (const q of foes(p)) if (q.role && q.anim === 'run' && dist(p, q) < 7.5 && rng() < (p.team ? .25 : .5) / h.n) { setAnim(q, 'dive'); q.noBall = .5; q.side = rng() < .5 ? -1 : 1; const d = dirOf(q.team); q.face = d * Math.PI / 2; q.vx = 0; q.vz = -q.side * d * 3; q.seen = null; beat++; } // the keeper bites too
  if (!beat) return; fill(p.team, tune.meter_trick); thrill(.7); s.shake = Math.max(s.shake, .2);
  if (p.team) word(pick1(['YAH, KETIPU!', 'YAH, KEGOCEK!']), '#ffffff', 62, .7); else { word(beat > 1 ? 'DUA SEKALIGUS!' : pick1(p.how === 'fake' ? ['KETIPU!', 'PALSU!'] : DRIBBLE[p.how].win), '#ff8fb0', 80, .7); s.punch = .4; s.ts = .4; s.phaseSlow = .22; buzz(35); for (let i = 0; i < 9; i++) emit(solids, 1, { x: p.x, y: .5, z: p.z, vx: Math.cos(i * .7) * 4, vy: 4, vz: Math.sin(i * .7) * 4, c: [0xffd23f, 0xfff3dc, 0xff8fb0], v0: 0, v1: .6, g: 12, k: STAR, s0: .22, s1: .36, l0: .5, l1: .8 }); }
}

// ---- Out of the air --------------------------------------------------------------------------------------------------------
function measureVolleys(list = kids) { // where each kid's own boot meets the ball, taken from the pose itself
  list.forEach(K => { K.strike = {}; const q = K.root.rotation.y, p = K.root.position.clone(); K.root.position.set(0, 0, 0); K.root.rotation.y = 0; K.side = 1;
    for (const n in VOLLEY) { const V = VOLLEY[n]; PLAY[n](K, V.hit / V.rate); K.root.updateMatrixWorld(true); const at = f => K.J['foot' + f].localToWorld(V.foot === 'both' ? new V3(0, .02, -.05) : new V3(0, -.06, .1)); K.strike[n] = V.foot === 'both' ? at('L').add(at('R')).multiplyScalar(.5) : at('R'); }
    K.root.position.copy(p); K.root.rotation.y = q; });
}
function pickVolley(p) { // how the ball comes, and how long you waited
  const b = state.ball, d = dirOf(p.team), back = !p.team && move()[0] * d < -.3; if (Math.abs(b.vz) > Math.abs(b.vx) * .75 && Math.abs(b.z - p.z) > .15) return 'guntingSamping'; // across the pitch
  return (b.x - p.x) * d < 0 && !back && (p.team ? rng() < .25 : b.y < 2) ? 'kalajengking' : 'saltoBelakang'; // still high: over the head; already dropping behind you: the heels
}
function startBike(p, how = pickVolley(p)) {
  const s = state, b = s.ball, d = dirOf(p.team), V = VOLLEY[how], from = Math.sign(b.z - p.z) || 1; release(p, .6);
  const face = how === 'guntingSamping' ? (from > 0 ? 0 : Math.PI) : Math.atan2(how === 'kalajengking' ? d : -d, 0); p.side = how === 'guntingSamping' ? d * from : 1; // the goal at the leading shoulder
  s.bike = { p, how, face, t: 0, done: false, fx: b.x, fy: b.y, fz: b.z, x: p.x, z: p.z, turn: angle(p.face - face) }; s.volley = how; s.used[how] = (s.used[how] || 0) + 1; setAnim(p, how); p.vx = p.vz = 0; p.safe = 1.2; s.buffer = 0; s.window = false; s.charge = -1; s.ts = tune.bike_slow; sfx.leap(); thrill(1); word(V.word, TEAM[p.team].css, V.word.length > 8 ? 105 : 135, .8); s.lines = .9; s.bikes += p.team ? 0 : 1; events.push('bike');
  ring(p.x, .1, p.z, 2.4, TEAM[p.team].fx, .4); emit(solids, 10, { x: p.x, y: .2, z: p.z, c: 0xf4ecd8, v0: 2, v1: 5, flat: true, k: PUFF, s0: .3, s1: .7, grow: 1, o: .8 });
}
function stepBike(dt) {
  const s = state, k = s.bike, b = s.ball; if (!k) return; const p = k.p, d = dirOf(p.team), V = VOLLEY[k.how], c = Math.cos(k.face), n = Math.sin(k.face); k.t += dt; const t = Math.min(V.len, k.t * V.rate), at = u => { const [x, z] = flow(V.way, u); return [k.x + x * p.side * c + z * n, k.z + z * c - x * p.side * n]; }, [px, pz] = at(t);
  p.x = clamp(px, -FX + .3, FX - .3); p.z = clamp(pz, -FZ - OUT, FZ + OUT); p.face = k.face + k.turn * (1 - smooth(k.t / .12));
  if (!k.done) {
    const f = clamp(t / V.hit, 0, 1), g = smooth(f), S = kids[p.i].strike[k.how], [hx, hz] = at(V.hit), X = hx + S.x * p.side * c + S.z * n, Z = hz + S.z * c - S.x * p.side * n; b.x = lerp(k.fx, X, g); b.z = lerp(k.fz, Z, g); b.y = lerp(k.fy, S.y + .06, g) + .5 * Math.sin(Math.PI * f) * (1 - f); b.vx = b.vy = b.vz = 0; s.ts = tune.bike_slow;
    emit(sparks, 1, { x: b.x, y: b.y, z: b.z, r: .5, c: TEAM[p.team].fx, v0: 0, v1: 1, k: STAR, s0: .15, s1: .4 });
    if (t >= V.hit) { k.done = true; const steer = p.team ? 0 : move()[1], guard = near(d * FX, 0, foes(p)), tz = clamp((Math.abs(steer) > .3 ? Math.sign(steer) : guard.z > 0 ? -1 : 1) * 1.75 + (rng() - .5) * (p.team ? 1.6 : .5), -2.8, 2.8);
      aimAt(d * FX, tz, V.high, tune.bike_speed * V.speed / 27); b.last = p; b.shot = { team: p.team, kind: 'bike', late: V.late, power: 1, tried: [], by: p, from: Math.abs(d * FX - b.x) }; tape.strike = s.t; freeze(.1); if (!p.team) buzz(160); boom(b.x, b.y, b.z, p.team ? 0x22d3ff : 0xff6a1a, 3.8); s.ts = .5;
      foes(p).forEach(q => { if (dist(p, q) < 2.6) knock(q, q.x - p.x, q.z - p.z); }); if (!p.team) fill(0, 20); }
  } else s.ts = Math.min(1, s.ts + .03);
  if (t >= V.len) { p.face = angle(k.face + (V.turn || 0) * p.side); p.pf = p.face; p.anim = 'run'; p.at = 0; s.bike = null; if (s.phase === 'play') s.ts = 1; emit(solids, 6, { x: p.x, y: .1, z: p.z, c: 0xf4ecd8, v0: 1, v1: 3, flat: true, k: PUFF, s0: .3, s1: .5, grow: 1, o: .7 }); }
}
