// PROTOTYPE - NOT FOR PRODUCTION
// The four players, sculpted part by part. Sizes are pixels measured on references/*-sheet.png:
// y is up from the soles, x is the kid's left, z is forward. No picture is pasted on: every face is drawn below.
'use strict';
const SHEETS = {
  RAKA: { tall: 1.75, px: 877, head: 1.12, skin: '#ea9c69', skinD: '#c06f48', hair: '#33272a', shirt: '#f0623a', shirtD: '#c9472a', trim: '#ffd22e', shorts: '#4a2f63', stripe: '#74486f', sock: '#ffd22e', sockD: '#e0ab1c', shoe: '#ece5dc', sole: '#c9b9a6', mark: '#8d8580', toe: '#ece5dc',
    chin: 674, skull: 836, eyeY: 739, W: 57, F: 68, B: 76, ear: [-10, 727, 20], eye: { x: 29, w: 13.5, h: 13, iris: '#3a2a22' }, brow: { y: 23, tilt: .2, t: 7.6, l: 17 }, mouth: { y: 700, w: 13, smile: -1 }, nose: 714,
    collar: 658, arm: 622, hem: 424, shortHem: 297, hip: 399, knee: 258, sock0: 220, ankle: 62, chest: 67, waist: 65, hemW: 77, deep: 53, cz: 8, shoulder: 66, sleeve: [27, 31, 60], elbow: 112, wrist: 172, limb: [19, 17, 12], thigh: [44, 28], calf: [52, 30], shank: [56, 20], shoeL: [-42, 104], shoeW: 34, neck: 24 },
  SARI: { tall: 1.6, px: 660, head: 1.0, skin: '#f7a06e', skinD: '#cf7650', hair: '#3a2a2c', shirt: '#f36a45', shirtD: '#cf4c30', trim: '#ffd22e', shorts: '#4f2c66', stripe: '#7f4a72', sock: '#ffd22e', sockD: '#e0ab1c', shoe: '#ece5dc', sole: '#c9b9a6', mark: '#8d8580', toe: '#ece5dc', blush: '#f07a58',
    chin: 499, skull: 650, eyeY: 559, W: 58, F: 70, B: 70, ear: [-12, 546, 19], eye: { x: 31, w: 13, h: 14, iris: '#4a2a1e', lash: 1 }, brow: { y: 25, tilt: -.1, t: 4.2, l: 12 }, mouth: { y: 522, w: 11, smile: 1 }, nose: 537,
    collar: 489, arm: 462, hem: 329, shortHem: 244, hip: 312, knee: 200, sock0: 163, ankle: 54, chest: 50, waist: 49, hemW: 62, deep: 42, cz: 6, shoulder: 50, sleeve: [22, 26, 44], elbow: 84, wrist: 128, limb: [15, 14, 10], thigh: [38, 26], calf: [46, 28], shank: [50, 19], shoeL: [-37, 92], shoeW: 32, neck: 19 },
  BIMA: { tall: 1.76, px: 794, head: 1.0, skin: '#ef965b', skinD: '#c0693c', hair: '#2a2122', shirt: '#1f8583', shirtD: '#14615f', trim: '#f6f4f2', shorts: '#37406b', stripe: '#525c8c', sock: '#f1eded', sockD: '#cfc9cc', shoe: '#c8372f', sole: '#ddd0bd', mark: '#f1eae0', toe: '#efe7db', blush: '#e8703f',
    chin: 581, skull: 742, eyeY: 648, W: 62, F: 70, B: 74, ear: [-10, 636, 22], eye: { x: 31, w: 14, h: 14, iris: '#5a2c18' }, brow: { y: 21, tilt: .42, t: 5.6, l: 14 }, mouth: { y: 612, w: 25, smile: 9 }, nose: 628,
    collar: 575, arm: 533, hem: 376, shortHem: 260, hip: 352, knee: 218, sock0: 188, ankle: 62, chest: 79, waist: 82, hemW: 93, deep: 71, cz: 8, shoulder: 78, sleeve: [33, 37, 54], elbow: 96, wrist: 150, limb: [27, 25, 16], thigh: [53, 40], calf: [60, 41], shank: [63, 28], shoeL: [-46, 118], shoeW: 41, neck: 27 },
  LULU: { tall: 1.62, px: 752, head: 1.08, skin: '#f0a06c', skinD: '#c5744c', hair: '#33282a', shirt: '#17968e', shirtD: '#0f6f69', trim: '#f4eeec', shorts: '#2f3a68', stripe: '#565d8c', sock: '#efe6e6', sockD: '#cdc2c6', shoe: '#f4cc22', sole: '#dcd3c8', mark: '#c79a10', toe: '#f4cc22',
    chin: 573, skull: 732, eyeY: 632, W: 55, F: 70, B: 72, ear: [-8, 620, 17], eye: { x: 30, w: 13.5, h: 13.5, iris: '#33261f', lash: 1 }, brow: { y: 20, tilt: .42, t: 4.2, l: 14 }, mouth: { y: 596, w: 10.5, smile: -1 }, nose: 610,
    collar: 560, arm: 521, hem: 361, shortHem: 264, hip: 340, knee: 226, sock0: 187, ankle: 55, chest: 53, waist: 52, hemW: 66, deep: 43, cz: 6, shoulder: 54, sleeve: [25, 29, 50], elbow: 100, wrist: 155, limb: [15, 14, 10], thigh: [40, 25], calf: [47, 29], shank: [51, 19], shoeL: [-38, 94], shoeW: 32, neck: 19 },
};
// The two keepers: same clay, their own height, hair, kit and gloves.
SHEETS.TONO = { ...SHEETS.RAKA, base: 'RAKA', tall: 1.9, hair: '#9a5b2e', skin: '#f0ad7c', skinD: '#cb8056', shirt: '#ffc928', shirtD: '#d99f12', trim: '#4a2f63', shorts: '#33313f', stripe: '#5b586b', sock: '#ffc928', sockD: '#d99f12', shoe: '#3a3644', sole: '#ece5dc', mark: '#ffc928', toe: '#3a3644', glove: '#f7f3ea' };
SHEETS.DEWI = { ...SHEETS.SARI, base: 'SARI', tall: 1.78, hair: '#a8432c', skin: '#d98a58', skinD: '#ad6238', shirt: '#9a6bf0', shirtD: '#7446c4', trim: '#f4eeec', shorts: '#2b2947', stripe: '#565089', sock: '#9a6bf0', sockD: '#7446c4', shoe: '#f4eeec', sole: '#c9b9a6', mark: '#9a6bf0', toe: '#f4eeec', glove: '#ffd84a' };
const BONE = { body: 0, head: 1, armL: 2, foreL: 3, armR: 4, foreR: 5, legL: 6, shinL: 7, legR: 8, shinR: 9, footL: 10, footR: 11, tail: 12, chest: 13 };
const OLDKIDS = /oldkids/.test(location.search); // ?oldkids=1 shows the kids as they were, for side by side pictures
const ss = (a, b, x) => smooth((x - a) / (b - a));
// A value read off a list of [at, value] pairs, eased between them.
function along(list, x) { let i = 0; while (i < list.length - 2 && x > list[i + 1][0]) i++; const [a, b] = [list[i], list[i + 1]], at = n => list[clamp(n, 0, list.length - 1)][1], k = clamp((x - a[0]) / (b[0] - a[0]), 0, 1), m1 = (b[1] - at(i - 1)) / 2, m2 = (at(i + 2) - a[1]) / 2, k2 = k * k, k3 = k2 * k; return a[1] * (2 * k3 - 3 * k2 + 1) + m1 * (k3 - 2 * k2 + k) + b[1] * (-2 * k3 + 3 * k2) + m2 * (k3 - k2); }
const spow = (v, e) => Math.sign(v) * Math.pow(Math.abs(v), e);

class Clay { // one mesh being built from closed, coloured skins stretched over grids of points
  constructor() { this.pos = []; this.nor = []; this.col = []; this.uv = []; this.bi = []; this.bw = []; this.idx = []; this.lined = []; this.flap = []; }
  // grid[row][column] = [x, y, z]; columns wrap round. opt: color (or function(row, col)), bone (or function(p) -> [[bone, weight]]), uv, soft (centre to round the shading), flip
  skin(grid, opt) {
    const R = grid.length, C = grid[0].length, base = this.pos.length / 3, key = p => `${Math.round(p[0] * 50)},${Math.round(p[1] * 50)},${Math.round(p[2] * 50)}`, sum = new Map(), wrap = opt.open ? C - 1 : C;
    let vol = 0, cx = 0, cy = 0, cz = 0; for (const r of grid) for (const p of r) { cx += p[0]; cy += p[1]; cz += p[2]; } cx /= R * C; cy /= R * C; cz /= R * C;
    const tris = []; const add = (a, b, c) => {
      const A = grid[a[0]][a[1]], B = grid[b[0]][b[1]], D = grid[c[0]][c[1]], ux = B[0] - A[0], uy = B[1] - A[1], uz = B[2] - A[2], vx = D[0] - A[0], vy = D[1] - A[1], vz = D[2] - A[2], n = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx];
      if (n[0] * n[0] + n[1] * n[1] + n[2] * n[2] < 1e-6) return; vol += n[0] * (A[0] - cx) + n[1] * (A[1] - cy) + n[2] * (A[2] - cz); tris.push([a, b, c]);
      for (const P of [A, B, D]) { const k = key(P), s = sum.get(k); if (s) { s[0] += n[0]; s[1] += n[1]; s[2] += n[2]; } else sum.set(k, n.slice()); }
    };
    for (let i = 0; i < R - 1; i++) for (let j = 0; j < wrap; j++) { const k = (j + 1) % C; add([i, j], [i + 1, j], [i + 1, k]); add([i, j], [i + 1, k], [i, k]); }
    const sg = (vol < 0 ? -1 : 1) * (opt.flip ? -1 : 1), c = new C3();
    grid.forEach((row, i) => row.forEach((p, j) => {
      let n = (sum.get(key(p)) || [0, 1, 0]).map(v => v * sg), l = Math.hypot(...n) || 1; n = n.map(v => v / l);
      if (opt.soft) { const q = [p[0] - opt.soft[0], p[1] - opt.soft[1], p[2] - opt.soft[2]], m = Math.hypot(...q) || 1, w = opt.soft[3]; n = n.map((v, a) => v * (1 - w) + q[a] / m * w); l = Math.hypot(...n) || 1; n = n.map(v => v / l); }
      this.pos.push(...p); this.nor.push(...n); c.set(typeof opt.color === 'function' ? opt.color(i, j, p) : opt.color); this.col.push(c.r, c.g, c.b); this.flap.push(typeof opt.flap === 'function' ? opt.flap(p) : opt.flap || 0); this.uv.push(...(opt.uv ? opt.uv(i, j, p) : [.998, .002]));
      const b = typeof opt.bone === 'function' ? opt.bone(p) : [[opt.bone, 1]]; for (let a = 0; a < 4; a++) { this.bi.push(b[a] ? b[a][0] : 0); this.bw.push(b[a] ? b[a][1] : 0); }
    }));
    for (const [a, b, d] of tris) { const v = q => base + q[0] * C + q[1], t = sg > 0 ? [v(a), v(b), v(d)] : [v(a), v(d), v(b)]; this.idx.push(...t); if (!opt.plain) this.lined.push(...t); }
  }
  // Rings stacked along y: {y, x, z, a (half width), b (half depth), e (1 round, less is squarer)}
  stack(rings, opt, seg = 20) {
    this.skin(rings.map(r => Array.from({ length: seg }, (_, j) => { const t = j / seg * Math.PI * 2, e = r.e || 1; return [(r.x || 0) + r.a * spow(Math.sin(t), e), r.y, (r.z || 0) + r.b * spow(Math.cos(t), e)]; })), { ...opt, color: typeof opt.color === 'function' ? opt.color : i => rings[i].c || opt.color });
  }
  // A tapering lock, finger or cord. path: points; w, t: [at, size] lists for half width and half thickness; out: which way its flat side faces
  lock(path, w, t, out, opt, n = 12, seg = 8) {
    const cv = new THREE.CatmullRomCurve3(path.map(p => new V3(...p))), O = new V3(...out), g = [];
    for (let i = 0; i <= n; i++) {
      const k = i / n, p = cv.getPoint(k), T = cv.getTangent(k), S = new V3().crossVectors(T, O).normalize(), N = new V3().crossVectors(S, T).normalize(), a = Math.max(.01, along(w, k)), b = Math.max(.01, along(t, k));
      g.push(Array.from({ length: seg }, (_, j) => { const q = j / seg * Math.PI * 2, c = Math.cos(q) * a, s = Math.sin(q) * b; return [p.x + S.x * c + N.x * s, p.y + S.y * c + N.y * s, p.z + S.z * c + N.z * s]; }));
    }
    this.skin([g[0].map(() => path[0]), ...g, g[n].map(() => path[path.length - 1])], opt);
  }
  ball(x, y, z, a, b, c, opt, seg = 14) { const g = []; for (let i = 0; i <= 9; i++) { const v = i / 9 * Math.PI; g.push(Array.from({ length: seg }, (_, j) => { const t = j / seg * Math.PI * 2; return [x + a * Math.sin(v) * Math.sin(t), y + b * Math.cos(v), z + c * Math.sin(v) * Math.cos(t)]; })); } this.skin(g, opt); }
  geometry(U) {
    const g = new THREE.BufferGeometry(), F = THREE.Float32BufferAttribute; g.setAttribute('position', new F(this.pos.map(v => v * U), 3)); g.setAttribute('normal', new F(this.nor, 3)); g.setAttribute('color', new F(this.col, 3)); g.setAttribute('uv', new F(this.uv, 2));
    g.setAttribute('skinIndex', new THREE.Uint8BufferAttribute(this.bi, 4)); g.setAttribute('skinWeight', new F(this.bw, 4)); g.setAttribute('flap', new F(this.flap, 1)); g.setIndex(this.idx); const o = new THREE.BufferGeometry(); for (const n of ['position', 'normal', 'skinIndex', 'skinWeight', 'flap']) o.setAttribute(n, g.attributes[n]); o.setIndex(this.lined); return [g, o];
  }
}

// ---- Head shape: a profile from chin to crown, wide at the cheeks, with a nose -----------------------
const HW = [[0, .1], [.04, .5], [.1, .71], [.2, .89], [.32, .98], [.45, 1.01], [.6, 1.01], [.75, .94], [.87, .74], [.95, .48], [1, .02]];
const HF = [[0, .66], [.04, .83], [.1, .9], [.2, .94], [.32, .95], [.45, .95], [.6, 1], [.75, .94], [.87, .73], [.95, .46], [1, .02]];
const HB = [[0, .3], [.04, .12], [.1, -.12], [.2, -.5], [.32, -.8], [.45, -.95], [.6, -1], [.75, -.95], [.87, -.76], [.95, -.5], [1, -.02]];
function headAt(D, f, y, off = 0) {
  const v = clamp((y - D.chin) / (D.skull - D.chin), 0, 1), a = D.W * along(HW, v) + off, F = D.F * along(HF, v) + off, B = D.B * along(HB, v) - off, zc = lerp(D.F * .45, 0, ss(0, .32, v)), c = Math.cos(f);
  let z = zc + (c > 0 ? (F - zc) * spow(c, .86) : (zc - B) * spow(c, .92)); const x = a * spow(Math.sin(f), .94);
  if (!off && c > 0) { const dy = y - D.nose; z += 8.5 * Math.exp(-(x * x) / 75 - dy * dy / (dy > 0 ? 150 : 50)) - 2.2 * Math.exp(-Math.pow((Math.abs(x) - D.eye.x) / 13, 2) - Math.pow((y - D.eyeY) / 12, 2)); }
  return [x, y, z];
}
const FACE = { s: 92, below: 10, tall: 184 }; // the part of the head the face picture covers
function sculptHead(D) {
  const k = new Clay(), g = [], fs = [], N = 56, M = 34; for (let j = 0; j < N; j++) { const t = j / N * Math.PI * 2 - Math.PI; fs.push(t - .38 * Math.sin(t)); }
  for (let i = 0; i <= M; i++) { const v = i / M, y = D.chin + (D.skull - D.chin) * (v + .05 * Math.sin(v * Math.PI * 2) * -1); g.push(fs.map(f => headAt(D, f, y))); }
  k.skin(g, { color: '#ffffff', bone: BONE.head, soft: [0, D.chin + 78, -6, .72], uv: (i, j, p) => [clamp(.5 + fs[j] * D.W / (2 * FACE.s), .004, .996), clamp((p[1] - D.chin + FACE.below) / FACE.tall, .004, .996)] });
  return k;
}

// ---- Faces, drawn --------------------------------------------------------------------------------
function drawFace(D, mood) {
  const c = document.createElement('canvas'), P = 512; c.width = c.height = P; const x = c.getContext('2d'); x.fillStyle = D.skin; x.fillRect(0, 0, P, P);
  x.setTransform(P / (2 * FACE.s), 0, 0, -P / FACE.tall, P / 2, P * (1 - (FACE.below - D.chin) / FACE.tall)); x.lineCap = x.lineJoin = 'round'; // now in sheet pixels, y up
  const E = D.eye, INK = '#241619', line = (w, col, f) => { x.beginPath(); f(); x.lineWidth = w; x.strokeStyle = col; x.stroke(); };
  if (D.blush) for (const s of [-1, 1]) { const g = x.createRadialGradient(s * 41, D.eyeY - 19, 1, s * 41, D.eyeY - 19, 15); g.addColorStop(0, D.blush + '99'); g.addColorStop(1, D.blush + '00'); x.fillStyle = g; x.fillRect(s * 41 - 16, D.eyeY - 36, 32, 34); }
  x.fillStyle = D.skinD + '66'; x.beginPath(); x.ellipse(0, D.nose - 7, 7, 3, 0, 0, 7); x.fill();
  line(1.1, D.skinD, () => { x.moveTo(-4.5, D.nose - 7); x.quadraticCurveTo(-3, D.nose - 9, -1.5, D.nose - 7.5); x.moveTo(4.5, D.nose - 7); x.quadraticCurveTo(3, D.nose - 9, 1.5, D.nose - 7.5); });
  const shut = mood === 'blink', wink = mood === 'smug', wlee = mood === 'melet', hard = mood === 'effort', sad = mood === 'sad';
  for (const s of [-1, 1]) { const glad = mood === 'happy' || (wink && s === 1) || (wlee && s === -1);
    x.save(); x.translate(s * E.x, D.eyeY); x.scale(s, 1); // inner corner is -x, outer is +x
    const w = E.w * 1.17, h = E.h * 1.17 * (hard ? .86 : 1);
    if (glad) line(3.4, INK, () => { x.moveTo(-w * .95, -3); x.quadraticCurveTo(0, h * 1.25, w * 1.05, -3); });
    else if (shut) line(3, INK, () => { x.moveTo(-w * .95, 0); x.quadraticCurveTo(0, -h * .5, w * 1.05, 0); });
    else {
      const lid = () => { x.beginPath(); x.moveTo(-w, -h * .1); x.bezierCurveTo(-w * .8, h * .95, w * .55, h * 1.15, w * 1.02, h * .3); x.bezierCurveTo(w * 1.0, -h * .55, w * .55, -h * .98, 0, -h * .98); x.bezierCurveTo(-w * .6, -h * .98, -w * .95, -h * .6, -w, -h * .1); x.closePath(); };
      lid(); x.fillStyle = '#fffaf4'; x.fill(); x.save(); lid(); x.clip();
      const ix = -w * .08; x.fillStyle = E.iris; x.beginPath(); x.ellipse(ix, -.4, w * .62, h * .84, 0, 0, 7); x.fill();
      const g = x.createLinearGradient(0, h * .8, 0, -h * .9); g.addColorStop(0, '#120a0cee'); g.addColorStop(.55, '#120a0c55'); g.addColorStop(1, '#ffb27a55'); x.fillStyle = g; x.beginPath(); x.ellipse(ix, -.4, w * .62, h * .84, 0, 0, 7); x.fill();
      x.fillStyle = '#120a0c'; x.beginPath(); x.ellipse(ix, 0, w * .3, h * .46, 0, 0, 7); x.fill(); x.fillStyle = '#4a2c3055'; x.fillRect(-w, h * .5, w * 2.2, h); x.restore();
      x.fillStyle = '#fff'; x.beginPath(); x.ellipse(ix - s * w * .24, h * .36, w * .19, h * .2, 0, 0, 7); x.fill(); x.beginPath(); x.ellipse(ix + s * w * .24, -h * .4, w * .09, h * .1, 0, 0, 7); x.fill();
      x.fillStyle = INK; x.beginPath(); x.moveTo(-w * 1.06, -h * .12); x.bezierCurveTo(-w * .8, h * 1.02, w * .55, h * 1.24, w * 1.16, h * .22); x.lineTo(w * 1.0, h * .1); x.bezierCurveTo(w * .5, h * .9, -w * .6, h * .8, -w * 1.06, -h * .12); x.fill();
      if (E.lash) line(2, INK, () => { x.moveTo(w * .98, h * .4); x.lineTo(w * 1.36, h * .66); x.moveTo(w * .76, h * .66); x.lineTo(w * 1.06, h * .98); });
      line(1.1, INK + '99', () => { x.moveTo(-w * .5, -h * .97); x.quadraticCurveTo(w * .4, -h * 1.12, w * .92, -h * .4); });
      line(1, D.skinD, () => { x.moveTo(-w * .5, h * 1.12); x.quadraticCurveTo(w * .3, h * 1.45, w * .95, h * .85); });
    }
    const B = D.brow, up = B.y + 1.5 + (glad ? 5 : hard ? -2 : sad ? 3 : 0), tl = hard ? B.tilt + .22 : glad ? -.12 : sad ? -.4 : B.tilt;
    x.translate(1, up); x.rotate(tl); x.fillStyle = D.hair; x.beginPath(); x.moveTo(-B.l, -B.t * .85); x.quadraticCurveTo(-B.l * 1.05, B.t * .7, -B.l * .7, B.t * .75); x.quadraticCurveTo(B.l * .2, B.t * 1.5, B.l * 1.12, -B.t * .5); x.quadraticCurveTo(B.l * .1, B.t * .1, -B.l, -B.t * .85); x.fill(); x.restore();
  }
  const m = D.mouth, y = m.y, glad = mood === 'happy';
  if (wink) { line(2.4, '#6e3226', () => { x.moveTo(-10, y - 1); x.quadraticCurveTo(2, y - 9, 15, y + 5); }); line(1.8, '#6e3226', () => { x.moveTo(13, y + 7); x.lineTo(17.5, y + 3); }); }
  else if (wlee) { line(2.4, '#6e3226', () => { x.moveTo(-14, y + 4); x.quadraticCurveTo(0, y - 4, 14, y + 4); }); x.beginPath(); x.moveTo(-7, y); x.lineTo(-7, y - 11); x.quadraticCurveTo(0, y - 20, 7, y - 11); x.lineTo(7, y); x.closePath(); x.fillStyle = '#f0686a'; x.fill(); line(1.8, '#8e2c34', () => { x.moveTo(-7, y); x.lineTo(-7, y - 11); x.quadraticCurveTo(0, y - 20, 7, y - 11); x.lineTo(7, y); x.moveTo(0, y - 2); x.lineTo(0, y - 9); }); }
  else
  if (glad || hard) { // open mouth
    const w = glad ? 17 : 11, d = glad ? 17 : 8; x.save(); x.beginPath(); x.moveTo(-w, y + 4); x.quadraticCurveTo(0, y + (glad ? 0 : 6), w, y + 4); x.bezierCurveTo(w * .9, y - d, -w * .9, y - d, -w, y + 4); x.closePath(); x.fillStyle = '#6a1f26'; x.fill(); x.clip();
    x.fillStyle = '#f07a72'; x.beginPath(); x.ellipse(0, y - d * .75, w * .62, d * .45, 0, 0, 7); x.fill(); x.fillStyle = '#fffaf4'; x.fillRect(-w, y + (glad ? -2.2 : .6), w * 2, 9); x.restore();
    line(2, '#4a1c1f', () => { x.moveTo(-w, y + 4); x.quadraticCurveTo(0, y + (glad ? 0 : 6), w, y + 4); x.bezierCurveTo(w * .9, y - d, -w * .9, y - d, -w, y + 4); });
  } else { const sm = sad ? -5 : m.smile; line(2, '#6e3226', () => { x.moveTo(-m.w, y + sm * .6); x.quadraticCurveTo(0, y - sm, m.w, y + sm * .6); }); if (m.smile > 4 && !sad) line(1.6, '#6e3226', () => { x.moveTo(m.w - 2, y + sm * .6 + 3); x.lineTo(m.w + 2.5, y + sm * .6 - .5); x.moveTo(-m.w + 2, y + sm * .6 + 3); x.lineTo(-m.w - 2.5, y + sm * .6 - .5); }); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
// Shirt front and back: collar, a few folds. The bottom right corner stays white for everything else.
function drawShirt(D) {
  const c = document.createElement('canvas'), P = 1024; c.width = P; c.height = 512; const x = c.getContext('2d'), top = D.collar + 6, H = top - D.hem + 6;
  for (const back of [0, 1]) {
    x.save(); x.beginPath(); x.rect(back * 512, 0, 512, 512); x.clip(); x.fillStyle = D.shirt; x.fillRect(back * 512, 0, 512, 512);
    x.translate(back * 512 + 256, 512); x.scale(500 / (2 * D.hemW * 1.08), -512 / H); x.translate(0, -(D.hem - 6)); x.lineCap = 'round';
    const fold = (a, b, c2, d, e, f, w) => { x.beginPath(); x.moveTo(a, b); x.quadraticCurveTo(c2, d, e, f); x.quadraticCurveTo(c2 + w * .3, d - w, a, b); x.fillStyle = D.shirtD + '8c'; x.fill(); }, h = D.hem, w = D.hemW;
    fold(-w * .75, h + 34, -w * .2, h + 14, w * .1, h + 30, 9); fold(w * .8, h + 52, w * .35, h + 22, -w * .02, h + 20, 9); fold(w * .85, h + 78, w * .6, h + 62, w * .34, h + 62, 7); fold(-w * .85, h + 70, -w * .6, h + 52, -w * .42, h + 52, 6);
    x.strokeStyle = D.shirtD; x.lineWidth = 1.6; x.beginPath(); x.moveTo(-w * 1.1, h + 7); x.lineTo(w * 1.1, h + 7); x.stroke();
    const n = D.neck * 1.22, t = D.collar + 14, v = D.collar - (back ? 7 : D.neck * 1.35); x.beginPath(); x.moveTo(-n, t); x.lineTo(-n, D.collar - 1); back ? x.quadraticCurveTo(0, v - 6, n, D.collar - 1) : (x.lineTo(0, v), x.lineTo(n, D.collar - 1)); x.lineTo(n, t); x.closePath(); x.fillStyle = D.skin; if (!back) x.fill();
    x.lineJoin = 'round'; x.strokeStyle = '#2a1a2e'; x.lineWidth = 9; x.stroke(); x.strokeStyle = D.trim; x.lineWidth = 7; x.stroke(); x.restore();
  }
  x.fillStyle = '#fff'; x.fillRect(P - 16, 496, 16, 16); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

// Cloth for the modelled kids: shirt above, shorts below, front on the left, back on the right. Creases are cut-out shapes, like the sheet.
function drawCloth(K) { // drawn at RAKA's size in this kid's colours; the model carries it over
  const D = { ...SHEETS.RAKA, shirt: K.shirt, shirtD: K.shirtD, shorts: K.shorts };
  const c = document.createElement('canvas'), P = 1024; c.width = c.height = P; const x = c.getContext('2d'); x.lineCap = x.lineJoin = 'round';
  const field = (col, sx, sy, y0, h, wd, f) => { for (const back of [0, 1]) { x.save(); x.beginPath(); x.rect(back * 512, sy, 512, 512); x.clip(); x.fillStyle = col; x.fillRect(back * 512, sy, 512, 512); x.translate(back * 512 + 256, sy + 512); x.scale(500 / (2 * wd), -512 / h); x.translate(0, -y0); f(back); x.restore(); } };
  const crease = (col, a, b, w) => { const [x0, y0, x1, y1, bx, by] = [...a, ...b]; x.beginPath(); x.moveTo(x0, y0); x.quadraticCurveTo(bx, by, x1, y1); x.quadraticCurveTo(bx + w * .35, by - w * 1.5, x0, y0); x.fillStyle = col; x.fill(); }, thin = (col, w, ...p) => { x.beginPath(); x.moveTo(p[0], p[1]); x.quadraticCurveTo(...p.slice(2)); x.lineWidth = w; x.strokeStyle = col; x.stroke(); };
  field(D.shirt, 0, 0, D.hem - 6, 252, D.hemW * 1.08, back => { const S = D.shirtD, h = D.hem;
    if (!back) { crease(S, [-70, h + 74, -20, h + 40], [-52, h + 50], 11); crease(S, [-68, h + 48, -34, h + 26], [-54, h + 34], 7); crease(S, [66, h + 82, 14, h + 26], [48, h + 42], 13); crease(S, [68, h + 50, 38, h + 22], [58, h + 32], 7); crease(S, [-62, h + 146, -36, h + 116], [-54, h + 128], 7); crease(S, [62, h + 152, 34, h + 128], [52, h + 134], 8); crease(S, [60, h + 128, 44, h + 112], [54, h + 116], 5); }
    else { crease(S, [-58, h + 142, 6, h + 74], [-20, h + 96], 13); crease(S, [66, h + 66, 14, h + 30], [44, h + 40], 11); crease(S, [-66, h + 62, -30, h + 30], [-52, h + 40], 9); crease(S, [62, h + 100, 36, h + 78], [54, h + 84], 7); }
    for (const s of [-1, 1]) thin(S, 1.3, s * 47, h + 232, s * 60, h + 190, s * 64, h + 146); thin(S, 1.3, -90, h + 8.5, 0, h + 7, 90, h + 8.5); });
  field(D.shorts, 0, 512, 290, 164, 104, back => { const S = '#' + new C3(D.shorts).multiplyScalar(.56).getHexString(), g = D.shortHem;
    crease(S, [8, g + 88, 40, g + 30], [14, g + 56], 9); crease(S, [-8, g + 88, -40, g + 30], [-14, g + 56], 9); crease(S, [14, g + 100, 58, g + 84], [36, g + 86], 6); crease(S, [-14, g + 100, -58, g + 84], [-36, g + 86], 6); if (back) { crease(S, [70, g + 60, 40, g + 22], [60, g + 36], 8); crease(S, [-70, g + 60, -40, g + 22], [-60, g + 36], 8); }
    thin(S, 1.5, 0, g + 130, 1, g + 100, 0, g + 74); thin(S, 1.1, -100, g + 8, 0, g + 7, 100, g + 8); });
  x.fillStyle = '#fff'; x.fillRect(P - 20, P - 20, 20, 20); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

// ---- Hair ------------------------------------------------------------------------------------------
const HAIR = {
  // A close cap from a hairline up to the crown. line: [angle from the front, height]
  cap(k, D, line, th, flute = 0) {
    const g = [], n = 16, N = 48; for (let i = -1; i <= n; i++) g.push(Array.from({ length: N }, (_, j) => { const f = j / N * Math.PI * 2 - Math.PI, y0 = along(line, Math.abs(f)), t = Math.max(0, i) / n, y = lerp(y0, D.skull, 1 - Math.pow(1 - t, 1.5)), o = i < 0 ? -3 : th * (.55 + .45 * ss(0, .2, t)) + flute * Math.abs(Math.sin(f * 6)) * (1 - t); const p = headAt(D, f, y, o); if (i > 0) p[1] += th * ss(.45, 1, t); return p; }));
    k.skin(g, { color: D.hair, bone: BONE.head });
  },
  tuft(k, D, path, w, t = w * .55, bone = BONE.head) {
    const e = path[path.length - 1], m = path[1], c = [0, D.chin + 85, -4], out = [m[0] - c[0], m[1] - c[1], m[2] - c[2]]; k.lock(path, [[0, w * .55], [.3, w], [.62, w * .8], [.88, w * .3], [1, 0]], [[0, t * .8], [.35, t], [.7, t * .7], [1, 0]], out, { color: D.hair, bone, flap: p => .85 * ss(78, 122, Math.hypot(p[0] - c[0], (p[1] - c[1]) * .9, p[2] - c[2])) + (p[1] < D.chin + 50 ? .25 : 0) }, 12, 9);
  },
  RAKA(k, D) {
    this.cap(k, D, [[0, 800], [.7, 795], [1.0, 768], [1.25, 730], [1.45, 740], [1.75, 745], [2.1, 705], [3.2, 690]], 9);
    const T = (w, ...p) => this.tuft(k, D, p, w);
    // fringe, swept across from the parting
    T(26, [34, 826, 30], [-18, 838, 66], [-52, 800, 66], [-66, 748, 46]); T(21, [38, 826, 36], [14, 828, 72], [-10, 798, 82], [-24, 758, 80]); T(10, [36, 822, 44], [34, 812, 72], [24, 796, 78], [14, 778, 80]); T(20, [34, 826, 28], [58, 822, 52], [70, 792, 50], [71, 748, 36]); T(15, [-40, 812, 30], [-66, 790, 38], [-68, 760, 34], [-62, 728, 26]); T(13, [44, 810, 25], [68, 780, 28], [68, 750, 26], [61, 728, 22]);
    // the wave on top, tips flicking up
    T(22, [34, 826, 6], [22, 862, -2], [-4, 868, -2], [-30, 880, 4]); T(23, [16, 826, 26], [0, 852, 40], [-30, 850, 44], [-64, 862, 40]); T(20, [-4, 828, 40], [-20, 846, 66], [-40, 838, 80], [-60, 850, 88]); T(21, [-20, 822, 6], [-52, 840, 8], [-78, 824, 6], [-100, 824, 6]); T(19, [28, 828, -14], [38, 856, -26], [30, 866, -44], [16, 872, -62]); T(18, [30, 828, 4], [56, 846, 0], [78, 832, -4], [98, 800, -4]);
    T(18, [-44, 806, -4], [-74, 806, -6], [-88, 790, -8], [-99, 774, -8]); T(16, [50, 806, -8], [76, 798, -10], [84, 780, -12], [90, 758, -14]); T(12, [28, 832, 14], [44, 848, 14], [54, 846, 12], [64, 850, 10]);
    // layers down the sides and back
    for (const s of [-1, 1]) { T(19, [s * 40, 816, 0], [s * 68, 806, -22], [s * 72, 792, -46], [s * 70, 780, -74]); T(16, [s * 58, 790, 10], [s * 72, 768, -4], [s * 70, 752, -22], [s * 70, 742, -42]); T(17, [s * 34, 814, -40], [s * 48, 806, -72], [s * 52, 784, -90], [s * 58, 758, -100]); T(16, [s * 50, 776, -40], [s * 60, 750, -58], [s * 54, 728, -72], [s * 52, 708, -78]); T(14, [s * 26, 752, -72], [s * 30, 726, -82], [s * 24, 706, -80], [s * 20, 684, -74]); }
    T(21, [0, 826, -34], [4, 822, -78], [2, 800, -98], [-4, 768, -116]); T(20, [6, 800, -66], [0, 770, -92], [4, 746, -98], [2, 718, -100]); T(14, [0, 746, -76], [0, 720, -84], [0, 702, -82], [0, 680, -74]);
  },
  SARI(k, D) {
    this.cap(k, D, [[0, 622], [.5, 618], [.9, 590], [1.2, 556], [1.4, 562], [1.7, 566], [2.1, 530], [3.2, 512]], 11, 1.6);
    const T = (w, t, ...p) => this.tuft(k, D, p, w, t);
    T(33, 8, [32, 650, 26], [-12, 643, 60], [-47, 612, 60], [-62, 558, 38]); T(24, 7, [34, 648, 32], [14, 634, 65], [-8, 608, 74], [-26, 582, 72]); T(20, 7, [30, 650, 26], [54, 632, 46], [64, 598, 44], [60, 546, 32]); for (const s of [-1, 1]) T(13, 8, [s * 46, 632, 30], [s * 66, 600, 30], [s * 65, 566, 26], [s * 58, 532, 24]);
    const w = [[0, 17], [.16, 27], [.45, 38], [.7, 33], [.88, 17], [1, 0]], t = [[0, 16], [.16, 22], [.45, 26], [.7, 23], [.88, 12], [1, 0]], loose = p => ss(640, 490, p[1]) * .8, tail = p => { const q = ss(6, 34, Math.hypot(p[1] - 652, p[2] + 46)); return [[BONE.tail, q], [BONE.head, 1 - q]]; };
    k.lock([[0, 644, -38], [0, 678, -60], [0, 672, -108], [0, 616, -130], [0, 550, -120], [0, 508, -108], [0, 484, -124]], w, t, [0, .8, -.6], { color: D.hair, bone: tail, flap: loose }, 22, 14);
    for (const s of [-1, 1]) k.lock([[s * 6, 654, -46], [s * 17, 680, -72], [s * 25, 660, -116], [s * 27, 600, -132], [s * 20, 548, -122], [s * 14, 520, -122]], [[0, 5], [.3, 13], [.7, 12], [1, 0]], [[0, 5], [.3, 13], [.7, 11], [1, 0]], [s, .3, -.5], { color: D.hair, bone: tail, flap: loose }, 16, 8);
    const g = []; for (let i = 0; i <= 8; i++) { const q = i / 8 * Math.PI * 2; g.push(Array.from({ length: 18 }, (_, j) => { const a = j / 18 * Math.PI * 2, r = 17 + 5.5 * Math.cos(q), u = 7 * Math.sin(q), y = r * Math.cos(a); return [r * Math.sin(a), 656 + y * .72 + u * .7, -48 + y * .7 - u * .72]; })); } k.skin(g, { color: D.trim, bone: BONE.head });
  },
  BIMA(k, D) {
    const band = z => 664 + .5 * z; this.cap(k, D, [[0, 712], [.6, 700], [.95, 672], [1.2, 634], [1.42, 640], [1.7, 640], [2.1, 606], [3.2, 596]], 5);
    const g = [[-3, -13], [4.5, -13], [6.5, -6], [6.5, 6], [4.5, 13], [-3, 13]].map(([o, u]) => Array.from({ length: 48 }, (_, j) => { const f = j / 48 * Math.PI * 2 - Math.PI; let p = headAt(D, f, 668, 2); p = headAt(D, f, band(p[2]) + u * .55, o + 5); p[1] = band(p[2]) + u; return p; })); k.skin(g, { color: D.trim, bone: BONE.head });
    const N = 46, c = [0, 712, -8]; for (let i = 0; i < N; i++) { const v = 1 - (i + .5) / N * 1.62, r = Math.sqrt(1 - v * v), a = i * 2.39996, d = [r * Math.sin(a), v, r * Math.cos(a)], R = 26 + 7 * Math.abs(Math.sin(i * 12.9898) * 43758.5 % 1), p = [c[0] + d[0] * 82, c[1] + d[1] * 58, c[2] + d[2] * 84]; if (p[1] - R * .8 < band(p[2]) + 8) continue; k.ball(p[0], p[1], p[2], R, R * .92, R, { color: D.hair, bone: BONE.head }, 12); }
    for (const [x, y, z, r] of [[-26, 720, 70, 20], [14, 734, 72, 24], [48, 722, 54, 21], [-60, 720, 42, 22], [-84, 700, 4, 22], [84, 700, 4, 22], [-86, 684, -28, 21], [86, 684, -28, 21], [-76, 666, -56, 21], [76, 666, -56, 21], [-44, 656, -84, 24], [44, 656, -84, 24], [0, 652, -94, 26], [-84, 728, -20, 22], [84, 728, -20, 22]]) k.ball(x, y, z, r, r * .95, r, { color: D.hair, bone: BONE.head }, 12);
  },
  LULU(k, D) {
    this.cap(k, D, [[0, 700], [.8, 690], [1.1, 640], [1.4, 640], [2.0, 600], [3.2, 590]], 5);
    const prof = [[0, .02], [.08, .4], [.2, .66], [.4, .84], [.62, .95], [.82, 1], [.94, .95], [1, .84]], N = 120, fs = Array.from({ length: N }, (_, j) => j / N * Math.PI * 2 - Math.PI), g = [];
    const low = f => { const a = Math.abs(f); return a < .93 ? 663 + (Math.abs(Math.cos(f * 5)) > .985 ? 9 : 0) : a < 1.08 ? 664 - (a - .93) / .15 * 78 : 580 - 13 * ss(1.08, 1.7, a) + 3 * Math.cos(f * 14); };
    const shell = (f, t, inn) => { const y = lerp(753, low(f), t), v = (753 - y) / 186, r = along(prof, clamp(v, 0, 1)), a = Math.abs(f), fl = 1 - .035 * Math.pow(Math.abs(Math.cos(f * 7)), 10) * ss(.1, .4, t), wx = 101 * r * fl - inn, front = lerp(94, 78, ss(.2, .8, v)) * Math.min(1, r * 1.22) * fl - inn, back = 103 * r * fl - inn, cc = Math.cos(f); return [wx * spow(Math.sin(f), .95), y + 3 * ss(.0, .2, t) * Math.cos(f * 2) * (1 - t) - (a < .05 ? 2 * (1 - t) : 0), (cc > 0 ? front : back) * spow(cc, .95)]; };
    for (let i = 0; i <= 18; i++) g.push(fs.map(f => shell(f, i / 18, 0))); g.push(fs.map(f => { const p = shell(f, 1, 9); p[1] += 1; return p; })); for (const t of [.8, .5]) g.push(fs.map(f => shell(f, t, 17))); k.skin(g, { color: (i, j) => i > 18 ? '#211a1d' : i > 3 && Math.abs(Math.cos(fs[j] * (Math.abs(fs[j]) < .95 ? 5 : 7) + (Math.abs(fs[j]) < .95 ? 0 : 1.2))) > .985 ? '#1b1416' : D.hair, bone: BONE.head, flap: p => .9 * ss(690, 580, p[1]) });
    for (const s of [-1, 1]) this.tuft(k, D, [[s * 44, 700, 46], [s * 64, 664, 38], [s * 64, 620, 28], [s * 55, 574, 30]], 11, 7);
  },
};

// ---- Body, clothes, hands and shoes ------------------------------------------------------------------
function sculptBody(D, name) {
  const k = new Clay(), dark = c => '#' + new C3(c).multiplyScalar(.5).getHexString(), B = BONE;
  // neck and ears
  k.stack([[D.collar - 26, 1.25], [D.collar - 8, 1.08], [D.collar + 6, 1], [D.chin + 26, 1], [D.chin + 44, .9]].map(([y, r]) => ({ y, a: D.neck * r, b: D.neck * r, z: -4 })), { color: (i, j, p) => p[1] > D.collar + 8 ? D.skinD : D.skin, bone: p => { const w = ss(D.collar - 4, D.chin + 20, p[1]); return [[B.head, w], [B.chest, 1 - w]]; } });
  for (const s of [-1, 1]) { const [ez, ey, er] = D.ear, x = headAt(D, Math.PI / 2, ey)[0]; k.lock([[s * (x - 6), ey - er * .95, ez + 5], [s * (x + 6), ey - er * .5, ez + 1], [s * (x + 13), ey + er * .35, ez - 3], [s * (x + 9), ey + er * .95, ez - 4], [s * (x - 5), ey + er * .8, ez + 2]], [[0, 5], [.3, 10], [.65, 12.5], [1, 5]], [[0, 5], [.4, 7], [1, 4]], [s, 0, .25], { color: D.skin, bone: B.head }, 12, 12); k.ball(s * (x + 10.5), ey + er * .05, ez + 4, 4.6, er * .52, 6, { color: D.skinD, bone: B.head, plain: 1 }, 10); }
  // shirt
  const h = D.hem, c = D.collar, rows = [[c + 5, .44, .5], [c - 1, .5, .56], [c - 8, .68, .7], [c - 17, .87, .86], [c - 32, .99, .97], [c - 58, 1, 1]].map(([y, a, b]) => ({ y, a: D.chest * a, b: D.deep * b })).concat([[.5, D.waist, 1], [.4, D.waist, 1], [.3, lerp(D.waist, D.hemW, .25), 1.015], [.2, lerp(D.waist, D.hemW, .5), 1.03], [.12, lerp(D.waist, D.hemW, .78), 1.05], [.06, D.hemW, 1.08], [0, D.hemW, 1.08]].map(([t, a, b]) => ({ y: h + t * (c - h), a, b: D.deep * b }))).concat([{ y: h + 3, a: D.hemW * .9, b: D.deep * .96, c: dark(D.shirtD) }, { y: h + 22, a: D.hemW * .8, b: D.deep * .85, c: dark(D.shirtD) }]);
  const last = rows.length - 2, H = c + 6 - h + 6;
  k.stack(rows.map((r, i) => ({ ...r, e: .86, z: lerp(-3, D.cz, ss(c, c - 50, r.y)) })), { color: (i) => i >= last ? rows[i].c : '#ffffff', flap: p => Math.pow(1 - ss(h - 10, h + .62 * (c - h), p[1]), 1.15), bone: p => { const w = ss(h + .12 * (c - h), h + .55 * (c - h), p[1]); return [[B.chest, w], [B.body, 1 - w]]; }, uv: (i, j, p) => { if (i >= last) return [.998, .002]; const back = j > 9 && j < 27 ? 1 : 0, u = .5 + (back ? -1 : 1) * p[0] / (2 * D.hemW * 1.08) * (500 / 512); return [(back + clamp(u, .01, .985)) / 2, clamp((p[1] - (h - 6)) / H, .04, .99)]; } }, 36);
  // shorts, legs, socks, shoes
  const sh = D.shortHem, wst = h + 24, cr = lerp(sh, wst, .42), out = D.hemW + 14 * (D.hemW / 77); k.stack([[wst + 1, .04, .04], [wst, .9, .92], [h, .95, .97], [D.hip, 1.03, 1.02], [cr + 6, 1.02, .98], [cr - 8, .7, .7], [cr - 12, .05, .05]].map(([y, a, b]) => ({ y, a: D.hemW * a, b: D.deep * b, z: D.cz * .7, e: .9 })), { color: (i) => i ? D.shorts : dark(D.shirtD), bone: B.body }, 28);
  for (const [n, s] of [['L', 1], ['R', -1]]) {
    const LG = B['leg' + n], SH = B['shin' + n], FT = B['foot' + n], hipW = p => { const w = 1 - ss(D.hip - 34, D.hip + 12, p[1]); return [[LG, w], [B.body, 1 - w]]; }, kneeW = p => { const w = 1 - ss(D.knee - 20, D.knee + 20, p[1]); return [[SH, w], [LG, 1 - w]]; };
    const c0 = out / 2 + .5, st = (y, f, col) => ({ y, x: s * lerp(c0 * .86, c0, ss(D.hip, sh, y)), z: D.cz * .55, a: out / 2 * f, b: D.deep * .93 * f, e: .88, c: col });
    k.stack([st(D.hip + 16, .7), st(D.hip - 4, .9), st(D.hip - 40, .95), st(sh + 8, 1), st(sh, 1.01), { ...st(sh + 2, .86), c: dark(D.shorts) }, { ...st(sh + 24, .74), c: dark(D.shorts) }], { bone: hipW, flap: p => -.5 * ss(sh + 46, sh, p[1]), color: (i, j) => i > 4 ? dark(D.shorts) : (s > 0 ? j === 6 || j === 7 : j === 17 || j === 18) && name !== 'BIMA' ? D.stripe : D.shorts }, 24);
    const [tx, tr] = D.thigh, [cx, crd] = D.calf, [ax, ar] = D.shank, s0 = D.sock0, X = y => s * along([[D.ankle, ax], [lerp(D.ankle, s0, .6), cx], [D.knee, (tx + cx) / 2], [sh + 30, tx]], y);
    k.stack([[sh + 34, tr * .95, 0], [sh + 4, tr * 1.08, 0], [D.knee + 24, tr * 1.03, 2], [D.knee + 4, tr * 1.05, 5], [D.knee - 14, tr * .96, 3], [s0 - 2, crd * .92, 0], [s0 - 16, crd * .9, 0]].map(([y, r, z]) => ({ y, x: X(y), z, a: r, b: r * 1.06 })), { color: D.skin, bone: kneeW }, 20);
    const cf = Math.max(17, (s0 - D.ankle) * .15); k.stack([[s0 - 4, .84, D.sockD], [s0 + 1, .97], [s0 - 1, 1.09], [s0 - cf, 1.09], [s0 - cf - 2, 1.0, D.sockD], [s0 - cf - 5, 1.0]].map(([y, f, col]) => ({ y, x: X(y), a: crd * f, b: crd * f * 1.06, z: 0, c: col })).concat([[.62, crd * .97, -3], [.4, lerp(crd, ar, .55), -3], [.2, ar * 1.06, -1], [0, ar * .92, 2], [-.3, ar * .6, 4]].map(([t, r, z]) => ({ y: lerp(D.ankle, s0, t), x: X(Math.max(D.ankle, lerp(D.ankle, s0, t))), a: r, b: r * 1.1, z }))), { color: D.sock, bone: p => { const w = 1 - ss(D.ankle - 8, D.ankle + 14, p[1]), q = 1 - ss(D.knee - 20, D.knee + 20, p[1]); return [[FT, w], [SH, (1 - w) * q], [LG, (1 - w) * (1 - q)]]; } }, 20);
    const [z0, z1] = D.shoeL, L = z1 - z0, W = D.shoeW, hi = D.ankle / 62, ring = (z, w, y0, y1, e) => Array.from({ length: 20 }, (_, j) => { const q = j / 20 * Math.PI * 2, sx = Math.sin(q), cy = Math.cos(q); return [s * ax + w * spow(sx, e) + s * 3 * ss(z0 + L * .4, z1, z), (y0 + y1) / 2 + (y1 - y0) / 2 * spow(cy, cy < 0 ? .5 : .9), z]; });
    const up = [[0, .3, 30], [.03, .62, 58], [.12, .76, 70], [.24, .8, 74], [.36, .82, 72], [.48, .86, 60], [.6, .94, 48], [.72, 1, 41], [.8, .99, 38], [.801, .99, 38], [.9, .86, 32], [.965, .6, 25], [.995, .2, 18]], top = t => along(up.map(u => [u[0], u[2] * hi]), t);
    k.skin(up.map(([t, w, y]) => ring(z0 + L * t, W * w, 12 * hi, y * hi, .9)), { color: i => i > 8 ? D.toe : D.shoe, bone: FT });
    k.skin([[-.014, .01, .8], [-.012, .2, .5], [.0, .55, .2], [.04, .8, .06], [.15, .93, 0], [.4, .92, 0], [.7, 1.1, 0], [.86, 1.02, 0], [.95, .8, .05], [1.0, .5, .2], [1.015, .15, .5], [1.017, .01, .8]].map(([t, w, u]) => ring(z0 + L * t, W * w, u * 12 * hi, (19 - u * 6) * hi, .72)), { color: D.sole, bone: FT });
    for (const t of [.44, .53, .62]) { const z = z0 + L * t, y = top(t) + 1, w = W * .42; k.lock([[s * ax - w, y - 5, z - 3], [s * ax - w * .4, y + 1, z], [s * ax + w * .4, y + 1, z], [s * ax + w, y - 5, z - 3]], [[0, 2.6], [1, 2.6]], [[0, 2.4], [1, 2.4]], [0, 1, 0], { color: name === 'BIMA' || name === 'LULU' ? '#fbf6ee' : '#a89f98', bone: FT, plain: 1 }, 6, 6); }
    for (const q of [-1, 1]) for (const t of [.33, .45]) { const z = z0 + L * t, w = W * .84; k.lock([[s * ax + q * (w + .4), 20 * hi, z + 12], [s * ax + q * (w + .2), 34 * hi, z + 3], [s * ax + q * w * .84, 50 * hi, z - 6]], [[0, 4], [1, 3.4]], [[0, 1.6], [1, 1.6]], [q, .2, 0], { color: D.mark, bone: FT, plain: 1 }, 6, 6); }
    // sleeves, arms, hands: built hanging down from the shoulder
    const AR = B['arm' + n], FR = B['fore' + n], X0 = D.shoulder + D.sleeve[0] * .42, [r0, r1, sl] = D.sleeve, Y = d => D.arm - d, zA = D.cz * .3, elb = p => { const w = ss(D.elbow - 16, D.elbow + 16, D.arm - p[1]); return [[FR, w], [AR, 1 - w]]; }, G2 = (d, a, b, col, dx = 0) => ({ y: Y(d), x: s * (X0 + dx), z: zA, a, b, c: col });
    k.stack([G2(-r0 * .98, r0 * .1, r0 * .1, 0, -r0 * .5), G2(-r0 * .84, r0 * .5, r0 * .56, 0, -r0 * .36), G2(-r0 * .5, r0 * .84, r0 * .9, 0, -r0 * .14), G2(0, r0 * .98, r0 * 1.04), G2(sl * .6, lerp(r0, r1, .6), lerp(r0, r1, .6) * 1.04), G2(sl - 11, r1 * .98, r1 * 1.02), G2(sl - 11, r1 * 1.04, r1 * 1.08, D.trim), G2(sl, r1 * 1.06, r1 * 1.1, D.trim), G2(sl - 1, r1 * .9, r1 * .93, dark(D.shirtD)), G2(sl - 18, r1 * .76, r1 * .78, dark(D.shirtD))], { color: D.shirt, bone: p => { const w = ss(-r0 * .9, r0 * .6, D.arm - p[1]); return [[AR, w], [B.body, 1 - w]]; } }, 20);
    const [a0, a1, a2] = D.limb, e = D.elbow, w = D.wrist, hs = a2 / 12 * (D.glove ? 1.5 : 1.12); k.stack([G2(sl - 22, a0, a0), G2(sl + 4, a0, a0), G2(e - 10, a0 * .95, a0 * .95), G2(e + 6, a1, a1 * 1.04), G2(lerp(e, w, .45), a1 * .98, a1 * 1.02), G2(w - 4, a2, a2 * 1.1), G2(w + 8 * hs, a2 * .95, a2 * 1.15)], { color: D.skin, bone: elb }, 16);
    const f = { color: D.glove || D.skin, bone: FR }, hx = s * X0, P = (x, d, z) => [hx + s * x * hs, Y(w + d * hs), zA + z * hs]; k.ball(hx, Y(w + 17 * hs), zA, 9.5 * hs, 16 * hs, 14.5 * hs, f, 14);
    for (let i = 0; i < 4; i++) { const z = 10.5 - i * 7, l = [0, 2.5, 1.5, -2][i]; k.lock([P(2, 22, z), P(3.5, 33 + l, z * 1.02), P(-1.5, 41 + l, z), P(-8.5, 38 + l, z * .96)], [[0, 4.4 * hs], [.6, 4.3 * hs], [1, 3.2 * hs]], [[0, 4.4 * hs], [1, 3.6 * hs]], [1, 0, 0], f, 8, 8); }
    k.lock([P(-2, 8, 11), P(-5, 17, 17), P(-7, 27, 17.5)], [[0, 5 * hs], [.6, 4.7 * hs], [1, 3.2 * hs]], [[0, 5 * hs], [1, 3.4 * hs]], [1, 0, 0], f, 7, 8);
  }
  HAIR[name](k, D); return k;
}

const kidRamp = new THREE.DataTexture(new Uint8Array([140, 140, 214, 255, 255, 255]), 6, 1, THREE.RedFormat); kidRamp.minFilter = kidRamp.magFilter = THREE.NearestFilter; kidRamp.needsUpdate = true;
// ---- Wind: the loose parts of shirt and hair lag behind the kid, stream back in a run and swing past on a stop --------
function wear(kid) { kid.air = { value: new V3() }; kid.airT = { value: 0 }; kid.airV = new V3(); kid.seen = null; }
const BLOW = `
  float gust = length(uAir); vec3 lee = gust > .001 ? uAir / gust : vec3(0.0); float open = max(flap, 0.0);
  float side = clamp(.42 + .75 * dot(normalize(normal + vec3(0.0, .0001, 0.0)), lee), .06, 1.0); // pressed flat on the windy side, free on the other
  float wave = sin(uT * 21.0 - position.y * 26.0 + position.x * 13.0) * .6 + sin(uT * 33.0 + position.x * 31.0 - position.z * 17.0) * .4;
  transformed += uAir * open * side + vec3(position.x * .5, .9, 0.0) * gust * open * side * .38;
  transformed += (normalize(normal) * .15 + vec3(0.0, .2, 0.0) * side) * wave * abs(flap) * min(gust, .3) * mix(1.0, side, step(0.0, flap));`;
function blown(s, kid) { s.uniforms.uAir = kid.air; s.uniforms.uT = kid.airT; s.vertexShader = 'attribute float flap; uniform vec3 uAir; uniform float uT;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>' + BLOW); }
function blownInk(kid, width) { const m = ink(width); m.onBeforeCompile = s => { s.uniforms.uAir = kid.air; s.uniforms.uT = kid.airT; s.vertexShader = 'attribute float flap; uniform vec3 uAir; uniform float uT;\n' + s.vertexShader.replace('#include <begin_vertex>', `vec3 transformed = position + normalize(normal) * ${width.toFixed(4)};` + BLOW); }; m.customProgramCacheKey = () => 'inkblown' + width; return m; }
function blow(kid, dt) { // dt in game time, so slow motion slows the cloth too
  const r = kid.root, p = r.position; if (dt <= 0) return; if (!kid.seen) kid.seen = p.clone();
  const w = new V3().subVectors(kid.seen, p).divideScalar(dt); kid.seen.copy(p); if (w.length() > 30) w.set(0, 0, 0);
  const a = -r.rotation.y, c = Math.cos(a), s = Math.sin(a), want = new V3(w.x * c + w.z * s, w.y * .8, -w.x * s + w.z * c).multiplyScalar(.034); if (want.length() > .26) want.setLength(.26);
  for (let left = Math.min(dt, .05); left > 0; left -= .01) { const h = Math.min(left, .01); for (const k of ['x', 'y', 'z']) { kid.airV[k] += ((want[k] - kid.air.value[k]) * 150 - kid.airV[k] * 13) * h; kid.air.value[k] += kid.airV[k] * h; } }
  kid.airT.value += dt * (.5 + clamp(want.length() * 3, 0, .8));
}
// A kid modelled in Blender (blender/*.py writes the numbers): the same joints, arms lifted by `lift` degrees while the skin is tied on.
function readModel(o, U, D, palette, lift) {
  const raw = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)).buffer, g = new THREE.BufferGeometry(), A = THREE.BufferAttribute, F = THREE.Float32BufferAttribute;
  g.setAttribute('position', new F(Float32Array.from(new Int16Array(raw(o.pos)), v => v / 32 * U), 3)); g.setAttribute('normal', new F(Float32Array.from(new Int8Array(raw(o.nor)), v => v / 127), 3)); const pal = new Uint8Array(raw(o.pal)), N = pal.length / 2, col = new Float32Array(N * 3), P = g.attributes.position, shades = palette.map(n => new C3({ white: '#ffffff', lace: '#fffaf0', hand: D.glove || D.skin }[n] || D[n] || '#ffffff'));
  const a = lift * Math.PI / 180, S = [D.shoulder + D.sleeve[0] * .2, D.arm, D.cz * .3], dx = D.sleeve[0] * .22, W = [(S[0] + dx * Math.cos(a) + D.wrist * Math.sin(a)) * U, (S[1] + dx * Math.sin(a) - D.wrist * Math.cos(a)) * U, S[2] * U], hand = palette.indexOf('hand');
  for (let i = 0; i < N; i++) { const c = shades[pal[i * 2]], s = pal[i * 2 + 1] / 255; col[i * 3] = c.r * s ** .85; col[i * 3 + 1] = c.g * s; col[i * 3 + 2] = c.b * s ** .9; if (D.glove && pal[i * 2] === hand) { const q = Math.sign(P.getX(i)), G = 1.3; P.setXYZ(i, q * W[0] + (P.getX(i) - q * W[0]) * G, W[1] + (P.getY(i) - W[1]) * G, W[2] + (P.getZ(i) - W[2]) * G); } } g.setAttribute('color', new F(col, 3)); // gloves: the same hand, bigger
  g.setAttribute('uv', new A(new Uint16Array(raw(o.uv)), 2, true)); g.setAttribute('skinIndex', new A(new Uint8Array(raw(o.bi)), 4)); g.setAttribute('flap', new F(Float32Array.from(new Int8Array(raw(o.flap)), v => v / 100), 1));
  const w = Float32Array.from(new Uint8Array(raw(o.bw))); for (let i = 0; i < w.length; i += 4) { const s = w[i] + w[i + 1] + w[i + 2] + w[i + 3]; for (let j = 0; j < 4; j++) w[i + j] /= s; } g.setAttribute('skinWeight', new F(w, 4)); g.setIndex(new A(new Uint16Array(raw(o.idx)), 1));
  const l = new THREE.BufferGeometry(); for (const n of ['position', 'normal', 'skinIndex', 'skinWeight', 'flap']) l.setAttribute(n, g.attributes[n]); l.setIndex(new A(new Uint16Array(raw(o.idx)).slice(0, o.lined), 1)); return [g, l];
}
const modelOf = name => !OLDKIDS && window.MODELS ? MODELS[SHEETS[name].base || name] : null;
function buildKid(kid, name) {
  const D = SHEETS[name], U = D.tall / D.px, J = kid.J = {}, bones = [], at = {}, mk = (n, parent, x, y, z) => { const b = new THREE.Bone(), p = at[parent] || [0, 0, 0]; b.position.set((x - p[0]) * U, (y - p[1]) * U, (z - p[2]) * U); (parent ? J[parent] : kid.root).add(b); J[n] = b; at[n] = [x, y, z]; bones[BONE[n]] = b; };
  mk('body', '', 0, D.hip, 0); mk('chest', 'body', 0, lerp(D.hem, D.collar, .3), 0); mk('head', 'chest', 0, D.collar + 8, -2);
  for (const [n, s] of [['L', 1], ['R', -1]]) { mk('arm' + n, 'chest', s * (D.shoulder + D.sleeve[0] * .2), D.arm, D.cz * .3); mk('fore' + n, 'arm' + n, s * (D.shoulder + D.sleeve[0] * .42), D.arm - D.elbow, D.cz * .3); mk('leg' + n, 'body', s * D.thigh[0], D.hip, 0); mk('shin' + n, 'leg' + n, s * (D.thigh[0] + D.calf[0]) / 2, D.knee, 0); mk('foot' + n, 'shin' + n, s * D.shank[0], D.ankle, 0); }
  mk('tail', 'head', 0, 652, -46); if ((D.base || name) !== 'SARI') J.tail = null;
  kid.body = J.torso = J.body; kid.hip = D.hip * U; kid.L1 = (D.hip - D.knee) * U; kid.L2 = D.knee * U; kid.ank = D.ankle * U; kid.belly = (D.deep + D.cz) * U; kid.grip = (D.wrist - D.elbow + 17 * D.limb[2] / 12 * (D.glove ? 1.5 : 1.12)) * U; kid.hipX = D.thigh[0] * U; kid.shoulderY = D.collar * U; wear(kid);
  const own = m => { m.customProgramCacheKey = () => 'kid'; m.onBeforeCompile = s => { blown(s, kid); s.uniforms.rimC = rimU; s.uniforms.rimK = rimK; s.fragmentShader = 'uniform vec3 rimC; uniform float rimK;\n' + s.fragmentShader.replace('#include <opaque_fragment>',
    'float fv = dot(normalize(vViewPosition), normalize(normal)); outgoingLight += (diffuseColor.rgb * 0.9 + vec3(0.42, 0.15, 0.05)) * rimC * rimK * smoothstep(0.66, 0.74, 1.0 - fv) * smoothstep(0.0, 0.06, fv) * clamp(normal.y * 0.8 + 0.35, 0.0, 1.0);\n#include <opaque_fragment>'); }; return m; }; kid.faces = {}; for (const m of ['calm', 'blink', 'happy', 'effort', 'sad', 'smug', 'melet']) kid.faces[m] = drawFace(D, m);
  const face = kid.faceMat = own(new THREE.MeshToonMaterial({ gradientMap: kidRamp, map: kid.faces.calm })), cloth = own(new THREE.MeshToonMaterial({ gradientMap: kidRamp, map: modelOf(name) ? drawCloth(D) : drawShirt(D), vertexColors: true })), sk = new THREE.Skeleton(bones), all = [];
  const model = modelOf(name), skins = model ? [readModel(model.head, U, D, model.palette, model.lift), readModel(model.body, U, D, model.palette, model.lift)] : [sculptHead(D).geometry(U), sculptBody(D, D.base || name).geometry(U)];
  for (const [[g, o], m] of [[skins[0], face], [skins[1], cloth]]) { const a = new THREE.SkinnedMesh(g, m), b = new THREE.SkinnedMesh(o, blownInk(kid, .0085)); a.castShadow = true; a.receiveShadow = !(model && m === face); /* a clean face: no leaf or fringe shade on it */ a.frustumCulled = b.frustumCulled = false; kid.root.add(a, b); all.push(a, b); }
  const lift = model ? model.lift * Math.PI / 180 : 0; J.armL.rotation.z = lift; J.armR.rotation.z = -lift; kid.root.updateMatrixWorld(true); sk.calculateInverses(); for (const m of all) m.bind(sk, m.matrixWorld); J.armL.rotation.z = J.armR.rotation.z = 0; J.head.scale.setScalar(D.head);
}
