'use strict';
// Whole-body moves: keepers who dive and really hold the ball, taunts after a goal, and the feelings of the side that let it in.
// Angles in degrees. A pose P: y (hip height, 1 = standing), root/chest/head [forward, turn, tilt to the left], and for each side
// t [thigh forward, thigh out], k (knee), f (foot), a [arm forward, arm out], e (elbow). foot: [x, y, z, tip] plants a foot instead of angles.
const RAD = Math.PI / 180, hA = new V3(), hB = new V3(), hC = new V3(), hD = new V3(), hX = new V3(), hM = new THREE.Matrix4(), hQ = new THREE.Quaternion();
Object.assign(Kid.prototype, {
  put(P, flip = false) {
    const J = this.J, m = flip ? -1 : 1, B = this.body, r = P.root || [0, 0, 0], c = P.chest || [0, 0, 0], h = P.head || [0, 0, 0];
    B.position.set((P.x || 0) * m, this.hip * (P.y ?? 1) - (P.y === undefined ? .012 : 0), P.z || 0); B.rotation.set(r[0] * RAD, r[1] * m * RAD, -r[2] * m * RAD, 'YXZ'); J.chest.rotation.set(c[0] * RAD, c[1] * m * RAD, -c[2] * m * RAD, 'YXZ'); J.head.rotation.set(h[0] * RAD, h[1] * m * RAD, -h[2] * m * RAD, 'YXZ');
    for (const [q, sg] of [['L', 1], ['R', -1]]) { const n = flip ? (q === 'L' ? 'R' : 'L') : q, a = P['a' + n] || [4, 12], foot = P['foot' + n];
      J['arm' + q].rotation.set(-a[0] * RAD, (a[2] || 0) * sg * RAD, sg * a[1] * RAD, 'ZXY'); J['fore' + q].rotation.set(-(P['e' + n] ?? 14) * RAD, 0, 0);
      if (P['t' + n]) { const t = P['t' + n]; J['leg' + q].rotation.set(-t[0] * RAD, 0, sg * t[1] * RAD, 'ZXY'); J['shin' + q].rotation.set((P['k' + n] || 0) * RAD, 0, 0); J['foot' + q].rotation.set((P['f' + n] || 0) * RAD, 0, 0); }
      else { const F = foot || [0, 0, 0, 0]; this.leg(q, sg, sg * this.hipX * 1.15 + F[0] * m, this.ank + F[1], F[2], (F[3] || 0) * RAD); } }
  },
  // Where a point on a bone is, seen from the kid's own feet.
  spot(bone, x, y, z) { const J = this.J, v = new V3(x, y, z); if (bone === 'head') v.multiplyScalar(J.head.scale.x).applyQuaternion(J.head.quaternion).add(J.head.position); return v.applyQuaternion(J.chest.quaternion).add(J.chest.position).applyQuaternion(this.body.quaternion).add(this.body.position); },
  // Bring a hand to a point: shoulder and elbow follow. out says where the elbow likes to go.
  hand(q, t, w = 1, out = [.7, -1, -.35]) {
    if (w <= .01) return; const J = this.J, a = J['arm' + q], f = J['fore' + q], sg = q === 'L' ? 1 : -1, A = f.position.length(), C = this.grip;
    hA.copy(t).sub(this.body.position).applyQuaternion(hQ.copy(this.body.quaternion).invert()).sub(J.chest.position).applyQuaternion(hQ.copy(J.chest.quaternion).invert()).sub(a.position);
    const d = clamp(hA.length(), Math.abs(A - C) + .03, A + C - .004); hA.normalize(); const ca = clamp((A * A + d * d - C * C) / (2 * A * d), -1, 1), sa = Math.sqrt(1 - ca * ca);
    hB.set(sg * out[0], out[1], out[2]); hB.addScaledVector(hA, -hB.dot(hA)); if (hB.lengthSq() < 1e-5) hB.set(sg, 0, 0); hB.normalize(); hC.copy(hA).multiplyScalar(ca).addScaledVector(hB, sa); hD.copy(hA).multiplyScalar(d).addScaledVector(hC, -A).divideScalar(C);
    const k = clamp(hC.dot(hD), -1, 1); hB.copy(hD).addScaledVector(hC, -k); if (hB.lengthSq() < 1e-6) hB.set(0, 0, 1).addScaledVector(hC, -hC.z); hB.normalize(); hC.negate(); hX.crossVectors(hC, hB); hM.makeBasis(hX, hC, hB); hQ.setFromRotationMatrix(hM);
    Q4.copy(a.quaternion).slerp(hQ, w); a.quaternion.copy(Q4); f.rotation.set(lerp(f.rotation.x, -Math.acos(k), w), 0, 0);
  },
  // Both gloves on the ball, one each side and a little under it.
  grab(w = 1, slack = 1.25) {
    const b = this.bl; if (!b) return; const r = .165 / this.root.scale.x * 1.26, right = hold1.set(1, 0, 0).applyQuaternion(this.body.quaternion).applyQuaternion(Q4.copy(this.body.quaternion).multiply(this.J.chest.quaternion).multiply(hQ.copy(this.body.quaternion).invert())), up = hold2.set(0, 1, 0);
    for (const [q, sg] of [['L', 1], ['R', -1]]) { const p = new V3().copy(b).addScaledVector(right, sg * r).addScaledVector(up, -r * .35), far = p.distanceTo(this.spot('chest', this.J['arm' + q].position.x, this.J['arm' + q].position.y, 0)) / (this.J['fore' + q].position.length() + this.grip); this.hand(q, p, w * (1 - smooth((far - slack) / .5)), [1, -.55, -.1]); }
  },
  clip(K, t) { // between drawn poses, easing through each one
    let i = 0; while (i < K.length - 2 && t > K[i + 1][0]) i++; const a = K[i][1], b = K[i + 1][1], u = clamp((t - K[i][0]) / (K[i + 1][0] - K[i][0]), 0, 1), f = lerp(u, smooth(u), .6), o = {};
    for (const n in b) { const x = a[n], y = b[n]; o[n] = Array.isArray(y) ? y.map((v, j) => lerp(x ? x[j] || 0 : 0, v, f)) : lerp(x ?? y, y, f); } return o;
  },
  look3(yaw, pitch = 0, w = 1) { const h = this.J.head.rotation; h.y = lerp(h.y, clamp(yaw, -1.1, 1.1), w); h.x += pitch * w; },
  // Everything below is drawn on top of the legs from gait(), so nobody slides or stands frozen while they feel something.
  upper(P) { const J = this.J, c = P.chest, h = P.head; if (c) { J.chest.rotation.x += c[0] * RAD; J.chest.rotation.y += c[1] * RAD; J.chest.rotation.z -= c[2] * RAD; } if (h) { J.head.rotation.x += h[0] * RAD; J.head.rotation.y += h[1] * RAD; J.head.rotation.z -= h[2] * RAD; }
    for (const [q, sg] of [['L', 1], ['R', -1]]) if (P['a' + q]) { const a = P['a' + q]; J['arm' + q].rotation.set(-a[0] * RAD, 0, sg * a[1] * RAD, 'ZXY'); J['fore' + q].rotation.set(-(P['e' + q] ?? 14) * RAD, 0, 0); } },
});
const hold1 = new V3(), hold2 = new V3();

// ---- The dive, to the kid's left: sink on the near leg, drive off it, fly stretched and turned to the ball, land on hip and shoulder, roll up ----
const STAND = { y: .9, root: [10, 0, 0], chest: [6, 0, 0], head: [-10, 0, 0], tL: [30, 14], kL: 46, fL: -4, tR: [30, 14], kR: 46, fR: -4, aL: [30, 26], aR: [30, 26], eL: 50, eR: 50 };
const DIVE = [
  [0, { y: .74, root: [16, 6, 12], chest: [10, 8, -4], head: [-16, 14, -6], tL: [52, 26], kL: 88, fL: 18, tR: [30, 20], kR: 62, fR: 26, aL: [10, 40], aR: [-18, 40], eL: 40, eR: 46 }],
  [.09, { y: .8, root: [18, 20, 42], chest: [6, 12, 10], head: [-14, 18, -18], tL: [2, 16], kL: 18, fL: 48, tR: [74, 20], kR: 96, fR: 20, aL: [70, 100], aR: [112, 28], eL: 28, eR: 40 }],
  [.24, { y: .74, root: [8, 24, 82], chest: [-10, 22, 12], head: [-20, 24, -30], tL: [-16, 4], kL: 22, fL: 56, tR: [38, 34], kR: 74, fR: 46, aL: [40, 158], aR: [166, 6], eL: 6, eR: 8 }],
  [.38, { y: .5, root: [2, 16, 95], chest: [-12, 24, 10], head: [-16, 22, -34], tL: [-8, 2], kL: 34, fL: 50, tR: [22, 40], kR: 50, fR: 48, aL: [44, 156], aR: [160, 8], eL: 10, eR: 14 }],
  [.5, { y: .26, root: [-4, 4, 97], chest: [4, 18, -10], head: [-4, 14, -26], tL: [26, 4], kL: 52, fL: 34, tR: [46, 30], kR: 78, fR: 38, aL: [70, 124], aR: [134, 10], eL: 40, eR: 40 }],
  [.66, { y: .22, root: [-10, -18, 88], chest: [22, 4, -6], head: [10, 8, -16], tL: [58, 6], kL: 84, fL: 20, tR: [66, 16], kR: 96, fR: 26, aL: [66, 34], aR: [66, 18], eL: 84, eR: 86 }],
  [.86, { y: .42, root: [30, -10, 40], chest: [18, 6, -14], head: [-14, 4, -8], tL: [74, 20], kL: 118, fL: 24, tR: [84, 12], kR: 82, fR: -20, aL: [40, 40], aR: [50, 22], eL: 56, eR: 80 }],
  [1.02, { y: .68, root: [30, 0, 8], chest: [10, 0, 0], head: [-18, 0, 0], tL: [66, 14], kL: 92, fL: 4, tR: [52, 14], kR: 80, fR: 6, aL: [40, 28], aR: [40, 28], eL: 60, eR: 60 }],
  [1.18, STAND],
];
const PLAY = { // what a named move looks like at time t; returns true when it drew the kid itself
  dive(K, t, M, dt) { const q = K.side || 1; K.put(K.clip(DIVE, t), q < 0); K.body.position.y = Math.max(K.body.position.y, .17); const reach = smooth((t - .08) / .1) * (1 - smooth((t - .5) / .25)); K.grab(M && M.own ? smooth((t - .06) / .08) : reach, M && M.own ? 1.35 : 1.15); },
  hold(K, t, M, dt) { const s = Math.sin(K.clockT * 2.2 || 0), dip = Math.sin(Math.PI * clamp(t / .4, 0, 1)); K.gait({ ...(M || { vf: 0, vs: 0, af: 0, as: 0, brake: 0, tap: 0 }), own: false, duel: 0, wind: 0, reach: 0, ready: .3 + .7 * dip, look: Math.sin((K.clockT || 0) * 1.7) * .5 }, dt); K.upper({ chest: [6 * dip + s, 0, 0], head: [10 * (1 - smooth(t / .5)), 0, 0] }); K.grab(1, 1.5); },
  parry(K, t, M, dt) { const k = smooth(t / .08) * (1 - smooth((t - .2) / .3)); K.gait({ ...M, ready: 1, own: false, wind: 0, reach: 0 }, dt); K.upper({ chest: [-10 * k, 0, 0] }); for (const [q, sg] of [['L', 1], ['R', -1]]) K.hand(q, new V3(sg * .1, K.shoulderY + .16, .42), k, [1, -.4, 0]); K.grab(k * (1 - smooth((t - .06) / .08)), 1); },
  throw(K, t, M, dt) { // over the arm, hips first, the free hand points the way
    const w = smooth(t / .2) * (1 - smooth((t - .22) / .16)), go = smooth((t - .2) / .14), end = 1 - smooth((t - .46) / .24); K.gait({ ...M, own: false, wind: 0, reach: 0, ready: .3 * end, look: 0 }, dt); K.upper({ chest: [-8 * w + 20 * go * end, -46 * w + 30 * go * end, 8 * w], head: [0, 34 * w - 20 * go * end, 0], aL: [96 * w + 10 * end, 14 + 20 * go * end], eL: 12 + 30 * go, aR: [lerp(20, 60, go) * end, 14], eR: 24 });
    if (t < .32) { K.grab(1 - smooth(t / .1), 1.4); if (K.bl) K.hand('R', hold1.copy(K.bl).add(hold2.set(-.02, -.06, -.1)), smooth(t / .08), [1, -.2, -.5]); } },
  punt(K, t, M, dt) { // let it fall from the hands, swing through it
    const back = smooth(t / .18) * (1 - smooth((t - .2) / .1)), hit = smooth((t - .2) / .12), end = 1 - smooth((t - .5) / .24), fz = lerp(lerp(-.05, -.5, back), .62, hit) * end, fy = (.34 * back + .5 * hit * smooth((t - .26) / .12)) * end; K.put({ y: .95 + .03 * hit * end, z: .05 * hit * end, root: [4 * back - 12 * hit * end, -18 * back + 22 * hit * end, 4 * hit * end], chest: [10 * back - 2 * hit, 22 * back - 26 * hit * end, 0], head: [16 * (1 - hit), 0, 0], footL: [0, 0, .06, 0], footR: [.02 * hit, fy, fz, (40 * back + 16 * hit) * end], aL: [lerp(40, 20, hit), lerp(20, 88, hit * end)], eL: 20, aR: [lerp(40, -40, hit), lerp(20, 50, hit * end)], eR: 24 }); K.grab(1 - smooth((t - .06) / .1), 1.2); },

  // -- taunts: cheeky, never mean ------------------------------------------------------------------------------------
  siu(K, t) { // run-up, a full turn in the air, stamp down wide with the arms thrown back
    const u = clamp((t - .16) / .46, 0, 1), air = Math.sin(Math.PI * u), down = smooth((t - .6) / .1), sink = smooth(t / .14) * (1 - smooth((t - .14) / .08)) + smooth((t - .6) / .06) * (1 - smooth((t - .72) / .22)), puff = Math.sin(t * 7) * down, w = Math.max(.02, down);
    K.put({ y: 1 - .16 * sink - .06 * down + .62 * air, root: [6 * sink - 6 * down, 360 * smooth(u), 0], chest: [-14 * down + 2 * puff, 0, 0], head: [-10 * down, 0, 0], ...(air > .04 ? { tL: [10 + 26 * air, 12], kL: 50 * air, fL: 26, tR: [-6 - 10 * air, 12], kR: 66 * air, fR: 30 } : { footL: [.17 * w, 0, .02, 0], footR: [-.17 * w, 0, .02, 0] }), aL: [lerp(lerp(30, 150 * air, u > 0 ? 1 : 0), -34, down), lerp(24, 44, down)], aR: [lerp(lerp(30, 150 * air, u > 0 ? 1 : 0), -34, down), lerp(24, 44, down)], eL: lerp(40, 6, down), eR: lerp(40, 6, down) }); },
  kuping(K, t) { // cannot hear you
    const n = Math.sin(t * 5.2), lean = smooth(t / .25); K.put({ y: .95, x: -.05 * lean, root: [8 * lean, 12 * lean, -6 * lean], chest: [12 * lean + 2 * n, 14 * lean, -12 * lean + 2 * n], head: [2, 12 * lean, -14 * lean + 3 * n], footL: [.09, 0, -.08, 0], footR: [-.08, 0, .12, 0], aL: [-28, 44], eL: 86 }); K.hand('R', K.spot('head', -.21, .13, .03), lean, [1.2, -.2, .1]); K.hand('L', K.spot('chest', K.hipX * 1.9, -K.shoulderY * .24, .02), .9, [1.3, .1, -.6]); },
  sst(K, t) { // finger on the lips, rocking on the heels
    const n = Math.sin(t * 3.4), k = smooth(t / .22); K.put({ y: .96 - .02 * Math.abs(n), x: .035 * n, root: [4, 6 * n, 3 * n], chest: [8 * k, 0, -3 * n], head: [4, 13 * Math.sin(t * 6.4) * smooth((t - .4) / .3), 6], footL: [.05, 0, .02, 0], footR: [-.05, 0, .02, 0], aL: [-28, 44], eL: 86 }); K.hand('R', K.spot('head', -.02, .05, .24), k, [.12, -1, .25]); K.hand('L', K.spot('chest', K.hipX * 1.9, -K.shoulderY * .24, .02), .9, [1.3, .1, -.6]); },
  melet(K, t) { // tongue out, waggling ears
    const n = Math.sin(t * 9), b = Math.abs(Math.sin(t * 4.5)), k = smooth(t / .2); K.put({ y: .9 + .05 * b, root: [16 * k, 0, 5 * n], chest: [8 * k, 0, -7 * n], head: [-20 * k, 0, 13 * Math.sin(t * 4.5)], footL: [.1, .05 * Math.max(0, Math.sin(t * 4.5)), .02, 0], footR: [-.1, .05 * Math.max(0, -Math.sin(t * 4.5)), .02, 0] }); for (const [q, sg] of [['L', 1], ['R', -1]]) K.hand(q, K.spot('head', sg * (.245 + .035 * Math.sin(t * 24)), .17 + .03 * Math.cos(t * 24), .02), k, [1.2, -.3, -.1]); },
  joget(K, t) { // hips one way, straight arms the other, front and back
    const f = t * 7.4, n = Math.sin(f), k = Math.sign(Math.sin(f / 2)) * .5 + .5, sw = clamp(n * 1.7, -1, 1), zf = Math.cos(f / 2) > 0 ? 1 : -1; K.put({ y: .93 + .03 * Math.cos(f * 2), x: .085 * sw, root: [4, 0, -9 * sw], chest: [2, 6 * sw, 15 * sw], head: [-2, 0, -7 * sw], footL: [.09, 0, 0, 0], footR: [-.09, 0, 0, 0] }); for (const [q, sg] of [['L', 1], ['R', -1]]) K.hand(q, hold1.set(sg * .1 - sw * .36, K.hip * 1.0, (sg > 0 ? zf : -zf) * (K.belly + .1)), smooth(t / .15), [1, 0, -.2]); },
  ayam(K, t) { // the chicken: thumbs in the armpits, elbows beating, pecking and strutting
    const f = t * 9, n = Math.sin(f), st = Math.sin(t * 4.5), k = smooth(t / .2); K.put({ y: .8 + .035 * Math.abs(st), x: .05 * st, root: [22 * k, 8 * st, 0], chest: [10, -6 * st, 5 * st], head: [-28 + 17 * Math.max(0, n), 0, 0], footL: [.08, .15 * Math.max(0, st), .06, 10], footR: [-.08, .15 * Math.max(0, -st), .06, 10] }); for (const [q, sg] of [['L', 1], ['R', -1]]) K.hand(q, K.spot('chest', sg * .13, K.J['arm' + q].position.y - .07, .13), k, [1.4, n * 1.1, -.2]); },
  dadah(K, t) { // bye-bye
    const n = Math.sin(t * 9), s = Math.sin(t * 2.4); K.put({ y: .96, x: .03 * s, root: [0, 10, 4 * s], chest: [2, 6, -8], head: [2, 0, 12 + 3 * s], footL: [.05, 0, .06, 0], footR: [-.05, 0, -.05, 0], aR: [6, 138 + 24 * n], eR: 16, aL: [-28, 44], eL: 86 }); K.hand('L', K.spot('chest', K.hipX * 1.9, -K.shoulderY * .24, .02), .9, [1.3, .1, -.6]); },
  debu(K, t) { // dust off the shoulder, then a shrug
    const c = t % 2.1, k = smooth(c / .2) * (1 - smooth((c - 1.15) / .2)), sh = smooth((c - 1.3) / .15) * (1 - smooth((c - 1.85) / .2)), n = Math.sin(t * 15); K.put({ y: .965, root: [-3, -8 * k, 0], chest: [-6, -10 * k, 4 * k], head: [4 * k - 4 * sh, 34 * k, -8 * k + 10 * sh], footL: [.07, 0, .05, 0], footR: [-.07, 0, -.05, 0], aL: [lerp(4, 26, sh), lerp(12, 36, sh)], eL: 14 + 86 * sh, aR: [lerp(4, 26, sh), lerp(12, 36, sh)], eR: 14 + 86 * sh }); K.hand('R', K.spot('chest', K.J.armL.position.x + .02 + .055 * n, K.J.armL.position.y + .075, .05), k, [.7, .4, .9]); },
  tidur(K, t) { // so easy, nodding off
    const s = Math.sin(t * 2.1), nod = Math.max(0, Math.sin(t * 2.1)) ** 3, k = smooth(t / .3); K.put({ y: .95 - .02 * nod, x: .03 * s, root: [2, 0, 3 * s], chest: [4 + 5 * nod, 0, 5 * k], head: [6 + 12 * nod, 0, 27 * k], footL: [.03, 0, .03, 0], footR: [-.03, 0, -.02, 0] }); K.hand('L', K.spot('head', .2, .05, .1), k, [.9, -1, .4]); K.hand('R', K.spot('head', .15, .015, .19), k, [.8, -1, .5]); },

  // -- the side that let it in ----------------------------------------------------------------------------------------
  pala(K, t, M, dt) { K.gait({ ...M, own: false }, dt); const k = smooth(t / .18), s = Math.sin(t * 2.6); K.upper({ chest: [-6 * k + 4 * s, 0, 0], head: [-14 * k + 5 * s, 9 * Math.sin(t * 3.4), 0] }); for (const [q, sg] of [['L', 1], ['R', -1]]) K.hand(q, K.spot('head', sg * .15, .3, .06), k, [1.3, .1, .1]); },
  lemas(K, t, M, dt) { const s = Math.sin((K.st || 0) * Math.PI * 4); K.gait({ ...M, own: false }, dt); K.upper({ chest: [19, 0, 0], head: [20, 15 * Math.sin(t * 3.1), 0], aL: [6 + 9 * s, 7], aR: [6 - 9 * s, 7], eL: 8, eR: 8 }); },
  protes(K, t, M, dt) { const n = Math.max(0, Math.sin(t * 6.5)), turnA = Math.sin(t * 1.9); K.gait({ ...M, own: false }, dt); K.upper({ chest: [6 + 7 * n, 14 * turnA, 0], head: [-6 * n, 16 * turnA, 6 * turnA], aL: [36 + 20 * n, 36 + 16 * n], aR: [36 + 20 * n, 36 + 16 * n], eL: 62 - 34 * n, eR: 62 - 34 * n }); },
  ngamuk(K, t) { // a proper tantrum
    const f = t * 11, a = Math.max(0, Math.sin(f)), b = Math.max(0, -Math.sin(f)), n = Math.sin(f); K.put({ y: .93, x: .02 * n, root: [10, 6 * n, 0], chest: [12, -10 * n, 0], head: [-10, 10 * Math.sin(t * 7), 0], footL: [.05, .2 * a, .03 + .08 * a, 0], footR: [-.05, .2 * b, .03 + .08 * b, 0], aL: [30 + 46 * b, 26], aR: [30 + 46 * a, 26], eL: 96 - 40 * b, eR: 96 - 40 * a }); },
  sepak(K, t) { // kicks at the turf, hands on the hips
    const c = t % 1.25, back = smooth(c / .25) * (1 - smooth((c - .28) / .1)), hit = smooth((c - .28) / .12) * (1 - smooth((c - .55) / .35)); K.put({ y: .96, root: [8, -8 * back + 10 * hit, 0], chest: [9 - 6 * hit, 8 * back - 10 * hit, 0], head: [18, 10 * Math.sin(t * 2), 0], footL: [.03, 0, .02, 0], footR: [0, .16 * back + .1 * hit, -.32 * back + .42 * hit, 38 * back], aL: [-28, 44], eL: 86, aR: [-28, 44], eR: 86 }); for (const [q, sg] of [['L', 1], ['R', -1]]) K.hand(q, K.spot('chest', sg * K.hipX * 1.9, -K.shoulderY * .24, .02), .9, [1.3, .1, -.6]); },
  gebuk(K, t) { // on both knees, beating the grass
    const k = smooth(t / .35), n = Math.sin(t * 8), up = [Math.max(0, n), Math.max(0, -n)]; K.put({ y: lerp(.9, .44, k), z: -.06 * k, root: [34 * k, 0, 0], chest: [20 * k + 5 * Math.abs(n), 6 * n, 0], head: [10 * k, 12 * Math.sin(t * 2.7), 0], tL: [lerp(20, 34, k), 10], kL: lerp(40, 100, k), fL: 60 * k, tR: [lerp(20, 34, k), 10], kR: lerp(40, 100, k), fR: 60 * k }); for (const [q, sg, i] of [['L', 1, 0], ['R', -1, 1]]) K.hand(q, hold1.set(sg * .15, .09 + .38 * up[i], .4 - .08 * up[i]), k, [1, .5, -.4]); },
  jongkok(K, t) { // squat and hide
    const k = smooth(t / .35), s = Math.sin(t * 3); K.put({ y: lerp(.95, .54, k), z: -.13 * k, root: [34 * k, 0, 0], chest: [22 * k + 2 * s, 0, 2 * s], head: [16 * k, 7 * Math.sin(t * 4), 0], footL: [.02, 0, .04, 0], footR: [-.02, 0, .04, 0] }); for (const [q, sg] of [['L', 1], ['R', -1]]) K.hand(q, K.spot('head', sg * .13, .3, .06), k, [1.2, -.3, .3]); },
};
const FADES = { hold: .09, throw: .06, punt: .07, parry: .05, siu: .1, pala: .2, lemas: .3, protes: .2, gebuk: .22, jongkok: .28 };
const MOOD = { dive: 'effort', parry: 'effort', punt: 'effort', throw: 'effort', siu: 'happy', kuping: 'smug', sst: 'smug', melet: 'melet', joget: 'happy', ayam: 'happy', dadah: 'happy', debu: 'smug', tidur: 'blink', ngamuk: 'effort', protes: 'effort', gebuk: 'effort' };

// ---- What the scorers do and say; what the others do about it ------------------------------------------------------------
const TAUNT = { siu: ['GASPOOOL!', 'WUUUS!'], kuping: ['MANA SUARANYA?', 'HAH? GAK DENGER!'], sst: ['SSST...', 'DIEM DULU YA~'], melet: ['WLEEE!', 'WLE WLE!'], joget: ['ASIK ASIK!', 'JOGET DULU!'], ayam: ['PETOK PETOK!', 'TAKUT YAA?'], dadah: ['DADAH KIPER!', 'BABAY~'], debu: ['ENTENG!', 'GITU DOANG?'], tidur: ['NGANTUK AH...', 'GAMPANG BANGET'] };
const GRUMBLE = { ngamuk: ['CURANG!', 'AWAS KAMU!'], protes: ['KOK BISA?!', 'JAGAIN DONG!'], sepak: ['HUH!'], pala: ['ADUUUH!'], gebuk: ['TIDAAAK!'], jongkok: ['MALU AKU...'] };
function say(p, s, l = 1.3) { state.bubble = { p, t: 0, s, l }; }
function strut(q, tx, tz, v, dt) { // walk or run there with real steps; true on arrival
  const dx = tx - q.x, dz = tz - q.z, d = len(dx, dz), go = d < .18 ? 0 : Math.min(v, d * 3.2), k = 1 - Math.exp(-9 * dt); q.vx += ((d ? dx / d : 0) * go - q.vx) * k; q.vz += ((d ? dz / d : 0) * go - q.vz) * k; q.x += q.vx * dt; q.z += q.vz * dt; if (go > .5) turn(q, Math.atan2(q.vx, q.vz), 9, dt); return d < .3;
}
const face2 = (q, x, z, dt, r = 8) => turn(q, Math.atan2(x - q.x, z - q.z), r, dt), as = (q, a) => { if (q.anim !== a) setAnim(q, a); };
function castParty() { // who does what this time: never the same taunt twice in a row
  const s = state, all = Object.keys(TAUNT).filter(k => !(s.lastTaunts || []).includes(k)), pick = () => all.splice(Math.floor(fr(0, all.length)), 1)[0], a = s.kind === 'shot' ? pick() : 'siu', rest = all.filter(k => k !== a), b = rest[Math.floor(fr(0, rest.length))]; s.lastTaunts = [a, b];
  const rivals = s.players.filter(p => p.team !== s.scoredBy), field = rivals.filter(p => !p.role).sort((p, q) => dist(p, s.scorer) - dist(q, s.scorer)); s.cast = { a, b, field, keeper: rivals.find(p => p.role), wait: rivals.map(() => fr(.05, .3)), said: 0, sulk: pick1(['sepak', 'jongkok', 'protes']) };
}
function feelings(t, dt) { // t in real seconds since the goal
  const s = state, C = s.cast, p = s.scorer, sd = Math.sign(s.gx) || 1, X = clamp(s.gx * .6, -9, 9), Z = 2.3, mine = s.players.filter(q => q.team === s.scoredBy), pal = mine.find(q => q !== p && !q.role), own = mine.find(q => q.role), busy = q => s.bike && s.bike.p === q, second = t > 3.7, T1 = 1.5;
  const lineNow = (n, f) => { if (C.said < n) { C.said = n; f(); } };
  if (!busy(p) && p.role !== 'keeper' || p === own) { if (t < T1) { as(p, 'plane'); strut(p, X, Z, 7.5, dt); } else { const there = p.set || strut(p, X, Z, 7, dt); if (there || t > 2.1) { p.set = true; p.vx = p.vz = 0; as(p, second ? C.b : C.a); if (p.anim !== 'siu' || p.at < .1 || p.at > .9) face2(p, X + sd * 2.6, Z + 5, dt, 6); } } }
  if (pal && !busy(pal)) { const x = X - sd * 1.75, z = Z - .35; if (!pal.set && !(pal.set = strut(pal, x, z, 7.6, dt) && t > 1)) as(pal, 'run'); else { pal.vx = pal.vz = 0; as(pal, t < 2.1 ? 'cheer' : second ? C.b : C.a === 'siu' ? 'joget' : C.a); face2(pal, X + sd * 2.4, Z + 5, dt); } }
  if (own && own !== p) { as(own, t > 3 ? 'joget' : 'cheer'); }
  // the nearest rival walks up and loses it; the other wanders off with it; the keeper takes it out on the grass
  const [A, B] = C.field; [A, B, C.keeper].forEach((q, i) => { if (busy(q) || (q.anim === 'dive' && q.at < 1.16) || (q.anim === 'tumble' && q.at < .85)) { q.vx *= Math.exp(-6 * dt); q.vz *= Math.exp(-6 * dt); return; }
    if (t < .35 + C.wait[i]) { q.vx *= Math.exp(-5 * dt); q.vz *= Math.exp(-5 * dt); q.x += q.vx * dt; q.z += q.vz * dt; if (q.anim !== 'dive') as(q, 'run'); return; }
    if (i === 0) { const near2 = q.set || strut(q, X + sd * 2.35, Z - .9, t < T1 ? 2.2 : 3.4, dt); if (!near2 && t < 3) as(q, t < T1 ? 'pala' : 'lemas'); else { q.set = true; q.vx = q.vz = 0; face2(q, p.x + 1.2 * sd, p.z + 2.6, dt); as(q, t < 3.1 ? 'protes' : 'ngamuk'); } }
    else if (i === 1) { if (t < T1 + .5) { as(q, 'pala'); strut(q, X - sd * 3.6, Z - 3.2, 1.6, dt); } else if (!(q.set ||= strut(q, X - sd * 3.6, Z - 3.2, 1.9, dt) || t > 4)) as(q, 'lemas'); else { q.vx = q.vz = 0; as(q, C.sulk); face2(q, X, Z + 4, dt, 4); } }
    else if (t < 3.4) { q.vx = q.vz = 0; as(q, 'gebuk'); face2(q, q.x - sd * 2, q.z + 3, dt, 5); } else { as(q, 'protes'); strut(q, sd * (FX - 2.4), clamp(q.z, -1.5, 1.5), 1.6, dt); }
  });
  if (t > 1.45) lineNow(1, () => say(C.keeper, pick1(GRUMBLE.gebuk), .8)); if (t > 2.25) lineNow(2, () => { say(p, pick1(TAUNT[C.a]), 1.6); jeer(C.a); }); if (t > 3.85) lineNow(3, () => { say(p, pick1(TAUNT[C.b]), 1.4); jeer(C.b); }); if (t > 5.05) lineNow(4, () => say(A, pick1(GRUMBLE.ngamuk), 1.2));
  for (const q of s.players) if ((q.anim === 'ngamuk' && Math.floor(q.at * 3.5) !== Math.floor((q.at - dt) * 3.5)) || (q.anim === 'sepak' && q.at % 1.25 > .3 && (q.at - dt) % 1.25 <= .3) || (q.anim === 'gebuk' && Math.floor(q.at * 2.55) !== Math.floor((q.at - dt) * 2.55)) || (q.anim === 'siu' && q.at > .62 && q.at - dt <= .62)) { const f = q.anim === 'gebuk' ? .5 : .15, big = q.anim === 'siu'; emit(solids, big ? 12 : 3, { x: q.x + Math.sin(q.face) * f, y: .08, z: q.z + Math.cos(q.face) * f, c: big ? 0xf4ecd8 : [0x6fc23a, 0xe9e3bd], v0: 1, v1: big ? 4 : 2, vy: 1, g: big ? 0 : 7, flat: big, k: big ? PUFF : PAPER, s0: big ? .3 : .08, s1: big ? .6 : .18, grow: big ? 1 : -1, o: .8 }); if (big) { ring(q.x, .08, q.z, 2.6, TEAM[q.team].fx, .4); s.shake = Math.max(s.shake, .45); buzz(70); noise(.16, .5, 260, 90); } }
}
function jeer(k) { if (k === 'ayam') [0, .16, .32, .6].forEach((w, i) => tone(i === 3 ? 520 : 380, i === 3 ? .22 : .07, 'square', .1, i === 3 ? 760 : 300, w)); else if (k === 'melet') tone(420, .5, 'sawtooth', .09, 210); else if (k === 'tidur') tone(180, .7, 'sawtooth', .05, 90); else if (k === 'sst') noise(.6, .22, 5200, 6200, 1.5); else if (k === 'joget') [523, 659, 523, 784].forEach((f, i) => tone(f, .1, 'square', .08, f, i * .14)); else tone(500, .2, 'triangle', .14, 900); }
