// PROTOTYPE - NOT FOR PRODUCTION
// Question: Is setting up a bicycle kick with a lob fun enough to want again and again?
// Date: 2026-12-25
// Everything you see in 3D: toon materials, the park, the kids, day and night, and the effects.
'use strict';
const V3 = THREE.Vector3, C3 = THREE.Color;
const FX = 16, FZ = 9, GZ = 2.5, GY = 2.4; // half pitch length and depth, half goal width, goal height
let vseed = 77; // looks only: never touches the game's own random numbers
function fr(a = 0, b = 1) {
  vseed = (vseed + 0x6D2B79F5) | 0;
  let t = Math.imul(vseed ^ (vseed >>> 15), vseed | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return a + (b - a) * (((t ^ (t >>> 14)) >>> 0) / 4294967296);
}
const lerp = (a, b, k) => a + (b - a) * k, clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const smooth = k => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };

// ---- Toon look ---------------------------------------------------------------------------
const ramp = new THREE.DataTexture(new Uint8Array([105, 105, 190, 255, 255]), 5, 1, THREE.RedFormat);
ramp.minFilter = ramp.magFilter = THREE.NearestFilter; ramp.needsUpdate = true;
const rimU = { value: new C3(0xfff0c8) }, rimK = { value: 0.35 };
function toon(opts = {}, rim = 0) {
  const m = new THREE.MeshToonMaterial({ gradientMap: ramp, ...opts });
  if (rim) m.onBeforeCompile = s => {
    s.uniforms.rimC = rimU; s.uniforms.rimK = rimK;
    s.fragmentShader = 'uniform vec3 rimC; uniform float rimK;\n' + s.fragmentShader.replace('#include <opaque_fragment>',
      'float rimF = 1.0 - clamp(dot(normalize(vViewPosition), normalize(normal)), 0.0, 1.0);\n' +
      'outgoingLight += rimC * rimK * smoothstep(0.62, 0.7, rimF) * clamp(normal.y * 0.6 + 0.6, 0.0, 1.0);\n#include <opaque_fragment>');
  };
  return m;
}
function ink(width, color = 0x2a1a2e) { // the outline: the same shape, pushed out and seen from behind
  const m = new THREE.MeshBasicMaterial({ color, side: THREE.BackSide });
  m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', `vec3 transformed = position + normalize(normal) * ${width.toFixed(4)};`); };
  m.customProgramCacheKey = () => 'ink' + width;
  return m;
}
const kidMat = toon({ vertexColors: true }, 1), sceneMat = toon({ vertexColors: true }), inkKid = ink(0.022), inkScene = ink(0.045);

// Join coloured parts into one shape: far fewer things to draw.
const M4 = new THREE.Matrix4(), Q4 = new THREE.Quaternion(), E3 = new THREE.Euler();
function part(geo, color, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx, line = true) {
  return { geo, color, line, m: new THREE.Matrix4().compose(new V3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new V3(sx, sy, sz)) };
}
function moved(parts, x, y, z, ry = 0, s = 1) {
  M4.compose(new V3(x, y, z), Q4.setFromEuler(E3.set(0, ry, 0)), new V3(s, s, s));
  const at = M4.clone(); return parts.map(p => ({ ...p, m: at.clone().multiply(p.m) }));
}
function join(parts) {
  const pos = [], nor = [], col = [], c = new C3();
  for (const p of parts) {
    const g = (p.geo.index ? p.geo.toNonIndexed() : p.geo.clone()).applyMatrix4(p.m);
    const a = g.attributes.position.array, b = g.attributes.normal.array; c.set(p.color);
    for (let i = 0; i < a.length; i++) { pos.push(a[i]); nor.push(b[i]); }
    for (let i = 0; i < a.length / 3; i++) col.push(c.r, c.g, c.b);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  return g;
}
function mesh(parts, mat, inkMat, cast = true) {
  const m = new THREE.Mesh(join(parts), mat); m.castShadow = cast; m.receiveShadow = true;
  const lined = parts.filter(p => p.line);
  if (inkMat && lined.length) m.add(new THREE.Mesh(join(lined), inkMat));
  return m;
}
const G = {
  ball: new THREE.SphereGeometry(1, 18, 14), low: new THREE.SphereGeometry(1, 10, 8), blob: new THREE.IcosahedronGeometry(1, 2),
  cone: new THREE.ConeGeometry(1, 1, 9), spike: new THREE.ConeGeometry(1, 1, 6), box: new THREE.BoxGeometry(1, 1, 1),
  cyl: new THREE.CylinderGeometry(1, 1, 1, 12), taper: new THREE.CylinderGeometry(0.7, 1, 1, 10), ring: new THREE.TorusGeometry(1, 0.12, 8, 24),
  cap: (r, l) => new THREE.CapsuleGeometry(r, l, 5, 12),
  half: new THREE.SphereGeometry(1, 18, 10, 0, Math.PI * 2, 0, Math.PI * 0.52),
};

// ---- Kids: four players, each with a silhouette of their own ------------------------------
const TEAM = [
  { name: 'KOMET', shirt: 0xff5a3c, trim: 0xffd23f, shorts: 0x35245e, css: '#ff5a3c', fx: 0xffa52e },
  { name: 'BADAI', shirt: 0x14b8b0, trim: 0xf4fff8, shorts: 0x20406e, css: '#14b8b0', fx: 0x4fe6ff },
];
const LOOKS = [
  { name: 'RAKA', team: 0, skin: 0xd99763, hair: 0x33211f, style: 'spiky', shoe: 0xffd23f, size: 1 },
  { name: 'SARI', team: 0, skin: 0xc47e4e, hair: 0x6b2c22, style: 'tail', shoe: 0xffffff, size: 0.96 },
  { name: 'BIMA', team: 1, skin: 0x9a5c3a, hair: 0x241a2b, style: 'puff', shoe: 0xff7ab8, size: 1.05 },
  { name: 'LULU', team: 1, skin: 0xf0bd92, hair: 0xe0a43a, style: 'cap', shoe: 0xffd23f, size: 0.93 },
  { name: 'TONO', team: 0, skin: 0xf0ad7c, hair: 0x9a5b2e, style: 'spiky', shoe: 0x3a3644, size: 1, role: 'keeper' }, // the keepers play by themselves
  { name: 'DEWI', team: 1, skin: 0xd98a58, hair: 0xa8432c, style: 'tail', shoe: 0xf4eeec, size: 1, role: 'keeper' },
];
function hairParts(k) {
  const h = k.hair, P = [];
  if (k.style === 'spiky') {
    P.push(part(G.half, h, 0, 0.05, -0.03, -0.28, 0, 0, 0.31, 0.3, 0.31));
    [[0, .3, .12, .7], [-.15, .29, .06, .5], [.15, .29, .06, .5], [0, .34, -.08, -.1], [-.2, .24, -.1, -.4], [.2, .24, -.1, -.4], [0, .22, -.25, -1.2], [-.13, .1, -.27, -1.6], [.13, .1, -.27, -1.6]]
      .forEach(([x, y, z, r]) => P.push(part(G.spike, h, x * 1.25, y + .05, z * 1.1, r, 0, -x * 3, 0.125, 0.42, 0.125)));
  } else if (k.style === 'tail') {
    P.push(part(G.half, h, 0, 0.03, -0.03, -0.3, 0, 0, 0.315, 0.31, 0.32));
    P.push(part(G.ball, h, -.17, .2, .19, 0, 0, .5, .13, .08, .08), part(G.ball, h, .1, .22, .21, 0, 0, -.4, .16, .08, .07));
    P.push(part(G.ring, TEAM[k.team].trim, .2, .29, -.12, .9, .6, -.5, .085));
    P.push(part(G.ball, h, .31, .36, -.17, 0, 0, -.8, .14, .15, .14), part(G.ball, h, .44, .2, -.2, 0, 0, .25, .12, .2, .12), part(G.spike, h, .47, -.05, -.2, Math.PI, 0, .12, .1, .3, .1));
  } else if (k.style === 'puff') {
    [[0, .27, -.02, .22], [-.2, .2, .02, .17], [.2, .2, .02, .17], [-.24, .06, -.1, .17], [.24, .06, -.1, .17], [0, .12, -.24, .22], [-.13, .3, .1, .14], [.13, .3, .1, .14], [0, .4, -.05, .16], [-.16, .34, -.12, .16], [.16, .34, -.12, .16]]
      .forEach(([x, y, z, r]) => P.push(part(G.blob, h, x, y, z, 0, 0, 0, r)));
    P.push(part(G.cyl, TEAM[k.team].trim, 0, .13, 0, -.12, 0, 0, .295, .06, .295));
  } else {
    P.push(part(G.half, TEAM[k.team].shirt, 0, .07, -.01, -.1, 0, 0, .305, .27, .305));
    P.push(part(G.cyl, TEAM[k.team].trim, 0, .12, .3, .16, 0, 0, .19, .025, .16), part(G.low, TEAM[k.team].trim, 0, .345, -.01, 0, 0, 0, .035));
    [-1, 1].forEach(s => P.push(part(G.ball, h, s * .25, -.02, -.05, 0, 0, s * .2, .09, .16, .15), part(G.ball, h, s * .27, -.2, -.05, 0, 0, 0, .075, .12, .075), part(G.spike, h, s * .28, -.35, -.05, Math.PI, 0, 0, .055, .14, .055)));
    P.push(part(G.ball, h, 0, -.02, -.16, 0, 0, 0, .25, .18, .15));
  }
  return P;
}
function headParts(k) {
  const P = [part(G.ball, k.skin, 0, 0, 0, 0, 0, 0, .28, .275, .27)];
  [-1, 1].forEach(s => {
    P.push(part(G.low, k.skin, s * .275, -.02, -.01, 0, 0, 0, .05, .07, .045));
    P.push(part(G.low, 0xffffff, s * .105, .005, .238, -.05, s * .36, 0, .062, .082, .03, false));
    P.push(part(G.low, 0x3a2018, s * .1, 0, .259, -.05, s * .36, 0, .042, .064, .02, false));
    P.push(part(G.low, 0xffffff, s * .1 + .014, .027, .276, 0, 0, 0, .015, .018, .008, false));
    P.push(part(G.low, k.hair, s * .11, .11, .247, 0, s * .4, s * -.16, .062, .015, .02, false));
    P.push(part(G.low, 0xff8d7a, s * .17, -.085, .212, 0, s * .65, 0, .04, .02, .01, false));
  });
  P.push(part(G.low, k.skin, 0, -.05, .275, 0, 0, 0, .022, .018, .02, false));
  P.push(part(G.low, 0x7a2230, 0, -.125, .245, -.35, 0, 0, .062, .032, .02, false), part(G.low, 0xffffff, 0, -.11, .255, -.35, 0, 0, .05, .012, .015, false));
  return P.concat(hairParts(k));
}
const HIP = 0.64;
// Poses read off references/sari-run.png and references/sari-kick.png.
const RUN = [
  [.36, 0, .62, .15, -.3, 1.45, -.75, 1.0, .7, 1.6, -.14, .1],
  [.44, 0, .85, 1.1, .05, 1.75, -.65, 1.0, .55, 1.5, -.06, .1],
  [.42, .09, -.72, .12, 1.3, 1.35, .75, 1.6, -.85, 1.0, .14, .1],
];
const KICK = [ // the right leg swings: back, knee up, snap, follow through, step down
  [0, [.12, 0, .1, .15, -.45, 1.6, 1.25, .1, -1.2, .1, -.28, .3]], [.05, [.05, 0, .02, .12, 1.25, 1.35, 1.3, .1, -1.2, .15, .1, .3]],
  [.11, [-.04, 0, -.08, .05, 1.2, .1, 1.2, .1, -1.05, .1, .3, .3]], [.22, [-.08, 0, -.1, .05, 1.42, .06, 1.2, .1, -1.0, .1, .32, .3]], [.4, [.1, 0, -.3, .3, .35, .1, .4, .5, -.4, .3, 0, .1]],
];
const FAKE = [ // the same swing, stopped above the ball, then a drop of the shoulder
  [0, KICK[0][1]], [.09, [.02, 0, .15, .2, -.5, 1.65, 1.25, .1, -1.2, .1, -.28, .3]], [.16, [.06, 0, -.05, .16, .55, .9, 1.0, .1, -.9, .2, .1, .3]], [.34, [.2, 0, -.35, -.2, .2, .5, .5, .5, -.5, .4, .2, .1]],
];
const tv = new V3(), len2 = Math.hypot;
class Kid {
  constructor(look) {
    this.L1 = .33; this.L2 = .31; this.hip = HIP;
    if (SHEETS[look.name]) { this.look = look; this.root = new THREE.Group(); buildKid(this, look.name); this.root.scale.setScalar(1.26 * look.size); this.p = new Array(18).fill(0); this.ph = fr(0, 6); this.blink = 2; return; }
    this.look = look; const T = TEAM[look.team], k = look;
    this.root = new THREE.Group(); this.body = new THREE.Group(); this.root.add(this.body); this.root.scale.setScalar(1.18 * k.size);
    const J = this.J = {}, mk = (name, parent, x, y, z, parts) => { const g = mesh(parts, kidMat, inkKid); g.position.set(x, y, z); parent.add(g); J[name] = g; return g; };
    const torso = mk('torso', this.body, 0, 0, 0, [
      part(G.cap(.165, .17), T.shirt, 0, .2, 0, 0, 0, 0, 1, 1, .82), part(G.cyl, T.shirt, 0, .04, 0, 0, 0, 0, .18, .12, .145),
      part(G.cap(.15, .04), T.shorts, 0, -.02, 0, 0, 0, Math.PI / 2, 1, 1, .92), part(G.cyl, T.trim, 0, .13, 0, 0, 0, 0, .172, .045, .142, false),
      part(G.ring, T.trim, 0, .395, 0, Math.PI / 2, 0, 0, .085, .085, .12, false), part(G.cyl, k.skin, 0, .42, 0, 0, 0, 0, .06, .1, .06)]);
    mk('head', torso, 0, .68, .01, headParts(k));
    [['L', 1], ['R', -1]].forEach(([n, s]) => {
      const a = mk('arm' + n, torso, s * .185, .34, 0, [part(G.cap(.062, .1), T.shirt, 0, -.05, 0), part(G.cap(.045, .13), k.skin, 0, -.13, 0)]);
      mk('fore' + n, a, 0, -.22, 0, [part(G.cap(.043, .13), k.skin, 0, -.08, 0), part(G.low, k.skin, 0, -.2, 0, 0, 0, 0, .058)]);
      const l = mk('leg' + n, this.body, s * .095, -.03, 0, [part(G.cap(.098, .1), T.shorts, 0, -.08, 0), part(G.cap(.063, .16), k.skin, 0, -.18, 0)]);
      mk('shin' + n, l, 0, -.3, 0, [part(G.cap(.055, .1), k.skin, 0, -.05, 0), part(G.cap(.064, .1), T.trim, 0, -.16, 0),
        part(G.cap(.07, .11), k.shoe, 0, -.265, .05, Math.PI / 2, 0, 0, 1, 1, .8), part(G.box, 0xffffff, 0, -.31, .05, 0, 0, 0, .13, .025, .25, false)]);
    });
    this.p = new Array(18).fill(0); this.ph = fr(0, 6);
  }
  // t: [lift, lean, twist, roll, headX, headY, legL, shinL, legR, shinR, armLx, armLz, foreL, armRx, armRz, foreR, legLz, legRz]
  set(t, k = 1) {
    if (this.snap) { k = 1; this.snap = false; } else if (this.dtk !== undefined) k = 1 - Math.pow(1 - k, this.dtk * 60); // the same speed on every screen
    const p = this.p, J = this.J; if (J.chest) J.chest.rotation.set(0, -p[2] * (this.mode === 'kick' ? 1.5 : 0), 0); for (let i = 0; i < 18; i++) p[i] += ((t[i] || 0) - p[i]) * k;
    this.body.position.y = this.hip + p[0]; this.body.position.x = this.body.position.z = 0; this.body.rotation.set(p[1], p[2], p[3], 'XYZ');
    J.head.rotation.set(p[4], p[5], 0, 'XYZ');
    J.legL.rotation.set(p[6], 0, p[16], 'XYZ'); J.shinL.rotation.x = p[7]; J.legR.rotation.set(p[8], 0, p[17], 'XYZ'); J.shinR.rotation.x = p[9];
    J.armL.rotation.set(p[10], 0, p[11], 'XYZ'); J.foreL.rotation.x = p[12]; J.armR.rotation.set(p[13], 0, p[14], 'XYZ'); J.foreR.rotation.x = p[15];
    if (J.footL) for (const [n, l, q] of [['L', 6, 7], ['R', 8, 9]]) { const v = p[1] + p[l] + p[q]; J['foot' + n].rotation.x = -clamp(v, -.55, .55) * (1 - smooth((Math.abs(v) - .55) / .7)); } // soles stay flat near the grass
  }
  // Legs and arms in the world's own angles (forward is +, knees and elbows bend), with the lowest foot kept on the grass.
  // k: [lean, air, thighL, kneeL, thighR, kneeR, armL, elbowL, armR, elbowR, twist, armsOut]
  frame(k) {
    const reach = (th, kn) => this.L1 * Math.cos(th) + this.L2 * Math.cos(th - kn), low = Math.max(reach(k[2], k[3]), reach(k[4], k[5])), n = k[0];
    return [low + k[1] - this.L1 - this.L2, n, k[10], 0, -n * .85, -k[10] * .7, -k[2] - n, k[3], -k[4] - n, k[5], -k[6] - n, .12 + k[11], -k[7], -k[8] - n, -.12 - k[11], -k[9]];
  }
  // Six drawn poses a cycle: land, sink, push off, then the same on the other leg.
  stride(a, r) {
    const u = ((a / (Math.PI * 2)) % 1 + 1) % 1 * 6, i = Math.floor(u), f = smooth(u - i), side = n => { const k = RUN[n % 3]; return n % 6 < 3 ? k : [k[0], k[1], k[4], k[5], k[2], k[3], k[8], k[9], k[6], k[7], -k[10], k[11]]; }, A = side(i), B = side(i + 1);
    return this.frame(A.map((v, n) => lerp(v, B[n], f) * (n === 7 || n === 9 ? 1 : r)));
  }
  keys(K, t) { let i = 0; while (i < K.length - 2 && t > K[i + 1][0]) i++; const f = smooth((t - K[i][0]) / (K[i + 1][0] - K[i][0])); return this.frame(K[i][1].map((v, n) => lerp(v, K[i + 1][1][n], f))); }
  pose(anim, t, speed, dt) { // whatever the move, the body flows into it from where it was
    const rig = this.rig ||= Object.keys(this.J).filter(n => n !== 'torso' && this.J[n]).map(n => this.J[n]), fresh = anim !== this.mode || t < this.modeT - .05;
    if (fresh) { this.from = this.drawn ? rig.map(b => b.quaternion.clone()) : null; this.fromY = this.body.position.clone(); this.fade = 0; this.fadeFor = { kick: .05, bike: .07, dive: .07, slide: .08, tumble: .07, wobble: .08, trick: .05, run: .16, cheer: .2, sad: .4 }[anim] || (typeof FADES !== 'undefined' && FADES[anim]) || .13; this.mode = anim; }
    this.modeT = t; this.dtk = dt; this.act(anim, t, speed, dt, fresh); this.fade = Math.min(1, this.fade + dt / this.fadeFor);
    if (this.from && this.fade < 1) { const k = this.fade * this.fade * (3 - 2 * this.fade); rig.forEach((b, i) => { Q4.copy(this.from[i]).slerp(b.quaternion, k); b.quaternion.copy(Q4); }); this.body.position.lerpVectors(this.fromY, this.body.position, k); }
    this.drawn = true;
  }
  // Running, walking, standing, shielding: every foot that is down stays where it landed while the body travels over it.
  gait(M, dt) {
    const J = this.J, s = Math.sin, c = Math.cos, R = Math.PI / 180, S = this.root.scale.x, vf = M.vf / S, vs = M.vs / S, v = len2(vf, vs), T = this.clockT = (this.clockT || 0) + dt, g = 1 - Math.exp(-11 * dt), O = this.o ||= { lean: 0, roll: 0, yaw: 0, ready: 0, duel: 0, wind: 0, look: 0, reach: 0 };
    const ease = (k, to, f = g) => (O[k] += (to - O[k]) * f), go = smooth((v - .12) / 1.1), jog = clamp(v / 4.3, 0, 1), fast = smooth((v - 4.2) / 1.9), stand = 1 - go;
    const cyc = .92 + .3 * v; this.st = ((this.st ?? this.ph) + v * dt / cyc) % 1; const d = this.st * Math.PI * 2, f = c(d), f2 = c(d - .45), bob = c(d * 2 - 1.75), n = this.ph, breath = s(T * 2.6 + n), sway = s(T * 1.1 + n);
    const ready = ease('ready', M.ready || 0), duel = ease('duel', M.duel || 0, 1 - Math.exp(-14 * dt)), wind = ease('wind', M.wind || 0, 1 - Math.exp(-16 * dt)), look = ease('look', clamp(M.look, -1.15, 1.15) * (Math.abs(M.look) > 2.5 ? .25 : 1));
    const lean = ease('lean', (lerp(lerp(.12, .36, fast), 0, stand) * Math.sign(vf || 1) + clamp(M.af * .0075, -.3, .24)) * (vf < -.5 ? .5 : 1)), roll = ease('roll', clamp(M.as * .0095, -.34, .34) + duel * (M.duelSide || 0) * .3);
    // trunk: hips swing with the legs, chest against them, head steady
    const low = stand * (.014 + .13 * ready + .006 * breath * (1 - ready) + .03 * wind) + go * (.035 * jog + .035 * fast + .05 * ready * (1 - fast)) + .05 * duel + .028 * bob * go * jog + (M.brake || 0) * .07, B = this.body; B.position.set(sway * (.012 + .03 * ready) * stand, this.hip - low, -.05 * ready * stand);
    B.rotation.set(lean * .6 + stand * ready * .3 + .05 * duel, 9 * R * f * go - wind * .55, -roll * .75 + sway * .03 * stand, 'YXZ');
    J.chest.rotation.set(lean * .5 + .05 * bob * go * jog + stand * (.02 * breath + .06 * ready), -(9 * f + 14 * f2) * R * go * lerp(.7, 1, fast) + wind * 1.05, -roll * .35 - sway * .03 * stand - 2.5 * R * s(d) * go, 'YXZ');
    J.head.rotation.set(-lean * .85 - .3 * ready * stand + (M.brake || 0) * .1, look * .9 + 13 * f2 * R * go - wind * .5, roll * .6, 'YXZ');
    // arms: elbows bent, swinging from the shoulder; a duel sticks out the near one
    const swing = lerp(lerp(.2, .95, jog), 1.15, fast) * go, out = lerp(.16 + .55 * ready, .3 + .08 * fast + (M.own ? .16 : 0), go), bend = lerp(.35 + .7 * ready, 1.45, go);
    for (const [q, sg] of [['L', 1], ['R', -1]]) { const near = duel * (sg === (M.duelSide || 0) ? 1 : 0), br = M.brake || 0, w = wind;
      J['arm' + q].rotation.set(lerp(lerp(.12 - .25 * ready * stand - sg * swing * f2 - lean * .4, -.35, near), sg > 0 ? -1.0 : .9, w * .85) - br * .3, 0, sg * lerp(out + .5 * br + .45 * duel, 1.25, Math.max(near * .85, w * .75)), 'ZXY');
      J['fore' + q].rotation.set(-lerp(bend + sg * .42 * f2 * go, .55, Math.max(near, w)), 0, 0); }
    // legs: from where the foot must be, back to the knee and the hip
    const len = this.L1 + this.L2 - this.ank, step = Math.min(.5 + .16 * jog + .16 * fast, cyc * .62), duty = step / cyc, fore = step * lerp(.52, .44, fast), aft = fore - step, lift = lerp(.1, lerp(.2, .34, fast), jog), ux = v > .05 ? vs / v : 0, uz = v > .05 ? vf / v : 0;
    const reach = ease('reach', M.reach || 0, 1 - Math.exp(-24 * dt)), tw = this.bl ? M.tw || 0 : 0; if (tw < .12) this.foot = 0; else if (!this.foot) this.foot = M.tq || ((this.st + .5) % 1 > this.st ? 1 : -1); if (M.reach && reach < .15) this.lead = M.bx > 0 ? 'L' : 'R';
    for (const [q, sg] of [['L', 1], ['R', -1]]) {
      const k = (this.st + (sg > 0 ? .5 : 0)) % 1; let r, up = 0, tip = 0;
      if (k < duty) { const e = k / duty, off = smooth((e - .5) / .5); r = lerp(fore, aft, e); tip = -.24 * (1 - smooth(e / .25)) + .85 * off * off; up = .085 * off * off; }
      else { const e = (k - duty) / (1 - duty), h = e * e * (3 - 2 * e); r = lerp(aft, fore, h) + .06 * Math.sin(Math.PI * e) * (e - .2); up = lerp(.085, 0, smooth(e / .5)) + lift * Math.pow(Math.sin(Math.PI * Math.pow(e, .72)), 1.3); tip = lerp(.85 + .3 * fast, -.24, smooth((e - .15) / .7)); if (M.tap && e > .55) { r += .07 * M.tap; tip += .25 * M.tap; } }
      let x = sg * lerp(this.hipX * (1.05 + .9 * ready + .5 * duel), this.hipX * lerp(.8, .5, fast), go) + r * ux * go, y = this.ank + up * go, z = r * uz * go + (sg > 0 ? .04 : -.05) * stand * (1 + ready); tip *= go;
      const br = M.brake || 0; if (br > .02) { const F = q === (this.st < .5 ? 'L' : 'R'); x = lerp(x, sg * this.hipX * 1.5, br); z = lerp(z, F ? .42 : -.02, br); y = lerp(y, this.ank + (F ? .02 : 0), br); tip = lerp(tip, F ? -.35 : 0, br); }
      if (q === 'R' && wind > .01) { x = lerp(x, -.14, wind); y = lerp(y, .42, wind); z = lerp(z, -.44, wind); tip = lerp(tip, 1.0, wind); }
      if (q === this.lead && reach > .02) { x = lerp(x, clamp(M.bx / S, -.5, .5), reach); z = lerp(z, clamp(M.bz / S, .1, .66), reach); y = lerp(y, this.ank + .07, reach); tip = lerp(tip, .1, reach); }
      if (tw > .02 && this.foot) { // on the ball: 0 pushed with the toes, 1 brought round with the inside, 2 rolled under the sole
        if (sg === this.foot) { const b = this.bl, m = Math.round(M.tm), bx = clamp(b.x, -.55, .55); x = lerp(x, m === 1 ? bx + sg * .19 : bx, tw); y = lerp(y, m === 2 ? b.y + .06 + .155 + this.ank * .8 : this.ank + .03, tw); z = lerp(z, clamp(b.z - (m === 1 ? .02 : m === 2 ? .1 : .27), -.3, .68), tw); tip = lerp(tip, m === 2 ? -.12 : .1, tw); }
        else { y = lerp(y, this.ank + .02, tw * .85); if (Math.round(M.tm)) { const near = clamp(1 - Math.abs(this.bl.z) / .6, 0, 1); z = lerp(z, Math.min(z, this.bl.z - .26), tw); x = lerp(x, sg * Math.max(sg * x, this.hipX * (1 + near)), tw); } } }
      this.leg(q, sg, x, y, z, tip);
    }
    if (J.tail) { const a = this.air.value; J.tail.rotation.set(clamp(-a.z * 4.6 - a.y * 3 + .1 * bob * go, -.5, 1.35), 0, clamp(a.x * 3, -.7, .7) + .12 * s(d) * go); }
  }
  leg(q, sg, x, y, z, tip) { // two bones to a point: which way the thigh goes and how far the knee bends
    const J = this.J, B = this.body, A = this.L1, C = this.L2 - this.ank, p = tv.set(x, y, z).sub(B.position).applyQuaternion(Q4.copy(B.quaternion).invert()).sub(J['leg' + q].position), far = clamp(p.length(), .2, A + C - .004); p.setLength(far);
    const kn = Math.acos(clamp((far * far - A * A - C * C) / (2 * A * C), -1, 1)), arm = A + C * Math.cos(kn), rz = Math.asin(clamp(p.x / arm, -.9, .9)), rx = Math.atan2(-p.z, -p.y) - Math.atan2(C * Math.sin(kn), Math.cos(rz) * arm);
    J['leg' + q].rotation.set(rx, 0, rz, 'XYZ'); J['shin' + q].rotation.set(kn, 0, 0); J['foot' + q].rotation.set(clamp(tip - (rx + kn + B.rotation.x), -1.1, 1.1), 0, 0);
  }
  act(anim, t, speed, dt, fresh) { if (this.air) blow(this, dt); if (fresh) this.snap = true;
    if (this.faces) { this.blink -= dt; if (this.blink < -.12) this.blink = 2 + (this.ph * 7 % 3 + 3) % 3; const m = MOOD[anim] || (anim === 'lemas' || anim === 'sepak' || anim === 'jongkok' || anim === 'pala' ? 'sad' : 0) || (anim === 'cheer' || anim === 'plane' ? 'happy' : anim === 'kick' || anim === 'bike' || anim === 'slide' || anim === 'tumble' || anim === 'save' || anim === 'dive' ? 'effort' : anim === 'sad' ? 'sad' : this.blink < 0 ? 'blink' : 'calm'); this.faceMat.map = this.faces[m]; }
    if (this.J.tail && anim !== 'run') { const q = this.J.tail.rotation, a = this.air.value; q.x += (clamp(-a.z * 4.6 - a.y * 5 + (anim === 'cheer' ? .5 + .5 * Math.sin(t * 10.4) : .15), -.5, 1.4) - q.x) * .2; q.z *= .85; }
    const s = Math.sin, c = Math.cos;
    if (this.J.chest && PLAY[anim]) { PLAY[anim](this, t, this.m || { vf: speed, vs: 0, af: 0, as: 0, brake: 0, tap: 0, ready: 0, look: 0 }, dt); return; }
    if (anim === 'run') {
      this.gait(this.m || { vf: speed, vs: 0, af: 0, as: 0, brake: 0, tap: 0, ready: 0, look: s(this.ph * .3) * .2 }, dt); return;
    } else if (anim === 'kick') this.set(this.keys(KICK, t), .6);
    else if (anim === 'fake') this.set(this.keys(FAKE, t), .6);
else if (anim === 'bike') { // leap, flip backwards, scissor over the head, land on both feet
      const turn = t < .3 ? -2.95 * smooth(t / .3) : -2.95 - 3.333 * smooth((t - .3) / .42), hit = smooth((t - .2) / .1), done = smooth((t - .4) / .3);
      this.set([0, 0, 0, 0, -.35, 0, lerp(-1.5, .25, hit) * (1 - done), lerp(1.4, .7, hit) * (1 - done), lerp(.7, -.35, hit) * (1 - done), lerp(1.3, .02, hit) * (1 - done), -.4, 1.5, -.3, -.4, -1.5, -.3], .6);
      this.body.rotation.x = turn; this.p[1] = turn < -6.2 ? 0 : turn;
    } else if (anim === 'slide') this.set([-.36, -.95, .2, 0, .7, 0, -.5, .15, -.35, 2.1, .9, .6, -.2, .7, -.9, -.2], .4);
    else if (anim === 'trick') { this.ph += dt * 14; this.set([-.05, .15, t * 21, 0, 0, 0, s(this.ph) * .6, .5, -s(this.ph) * .6, .5, -.2, 1.2, -.4, -.2, -1.2, -.4], .7); if (t > .28) this.p[2] = 0; }
    else if (anim === 'tumble') this.set([-.4 + .2 * Math.abs(s(t * 7)), 1.4 + t * 1.5, 0, s(t * 9) * .4, .3, 0, -.9, 1.3, -.5, 1.2, -2.3, .5, -.5, -2.2, -.5, -.5], .35);
    else if (anim === 'dive') { // off one foot, flat out, hands first, then up again
      const up = smooth(t / .16) * (1 - smooth((t - .62) / .3)), q = this.side || 1; this.set([-.3 * smooth((t - .2) / .25) * up, .05, 0, -1.42 * q * up, -.15, 0, -.25 * up, .5 * up, .2 * up, .9 * up, -2.95 * up, .25, -.12, -2.95 * up, -.25, -.12, .2 * up, -.2 * up], .5);
    } else if (anim === 'hold') this.set([-.03, .06, 0, 0, .1, 0, -.12, .2, .1, .15, -1.05, -.28, -.75, -1.05, .28, -.75], .35);
    else if (anim === 'wobble') this.set([-.1, -.28, 0, s(t * 11) * .3, -.1, 0, -.7, .9, .35, .5, -1.1 + s(t * 16) * .6, 1.1, -.4, -1.1 - s(t * 16) * .6, -1.1, -.4, .3, -.3], .35); // wrong-footed
    else if (anim === 'save') this.set([.05, -.1, 0, s(t * 3) * .9 + .5, 0, 0, -.3, .9, .3, .4, -2.8, .2, -.1, -2.8, -.2, -.1], .45);
    else if (anim === 'cheer') { // jumping star, fists up
      const h = Math.abs(s(t * 5.2)); this.set([h * .5, -.15, s(t * 2.6) * .5, 0, -.35, 0, -.2 - h * .5, h * 1.5, h * .3, h * 1.5, -2.75, .35 + h * .35, -.2, -2.75, -.35 - h * .35, -.2, h * .3, -h * .3], .4);
    } else if (anim === 'plane') { this.ph += dt * 13; const a = this.ph; this.set([0, .4, 0, s(t * 3) * .3, -.4, 0, s(a) * .9, .7, -s(a) * .9, .7, 0, 1.55, 0, 0, -1.55, 0], .4); }
    else if (anim === 'sad') this.set([-.06, .45, 0, 0, .5, s(t * 2.4) * .25, -.12, .25, .1, .2, -.15, .1, -.2, -.15, -.1, -.2], .15);
  }
}

// ---- Scene, sky and lights ----------------------------------------------------------------
const scene3 = new THREE.Scene(), camera = new THREE.PerspectiveCamera(38, 16 / 9, 0.1, 320);
scene3.fog = new THREE.Fog(0xbfe8ff, 45, 170);
const hemi = new THREE.HemisphereLight(0xffffff, 0x88aa66, 1), sun = new THREE.DirectionalLight(0xffffff, 2);
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03;
Object.assign(sun.shadow.camera, { left: -24, right: 24, top: 18, bottom: -18, near: 1, far: 90 });
scene3.add(hemi, sun, sun.target);
const sky = new THREE.Mesh(new THREE.SphereGeometry(280, 32, 20), new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, fog: false,
  uniforms: { top: { value: new C3() }, low: { value: new C3() }, sunC: { value: new C3() }, sunD: { value: new V3() }, night: { value: 0 } },
  vertexShader: 'varying vec3 d; void main(){ d = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
  fragmentShader: `varying vec3 d; uniform vec3 top, low, sunC, sunD; uniform float night;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.99,78.23))) * 43758.5); }
    void main(){ vec3 n = normalize(d); vec3 c = mix(low, top, smoothstep(0.0, 0.5, n.y));
      float s = dot(n, normalize(sunD)); c += sunC * (smoothstep(0.9972, 0.9976, s) * 0.9 + pow(max(s, 0.0), 24.0) * 0.28);
      vec2 g = vec2(atan(n.z, n.x) * 60.0, n.y * 90.0), f = fract(g) - 0.5; float r = h(floor(g));
      c += night * step(0.94, r) * smoothstep(0.16, 0.05, length(f)) * smoothstep(0.05, 0.25, n.y);
      gl_FragColor = vec4(c, 1.0);
      #include <colorspace_fragment>
    }`,
}));
sky.renderOrder = -10; scene3.add(sky);

// Day to night: four looks, blended.
const DAY = [
  { at: 0, top: 0x2f95ee, low: 0xc9f1ff, sunC: 0xfff3c4, sun: 0xfff2d6, sunI: 2.7, hs: 0xd9f1ff, hg: 0x9cc06a, hI: 1.35, lamp: 0, rim: 0xfff0c8, rk: .3, dir: [-14, 26, 15] },
  { at: .45, top: 0x4a7fd6, low: 0xffd59a, sunC: 0xffc060, sun: 0xffc98a, sunI: 2.6, hs: 0xffe3c4, hg: 0x9aa35c, hI: 1.15, lamp: 0, rim: 0xffc070, rk: .5, dir: [-24, 13, 12] },
  { at: .7, top: 0x3a3478, low: 0xff8a6a, sunC: 0xff7048, sun: 0xff8a78, sunI: 1.4, hs: 0xb99be0, hg: 0x5a5a70, hI: 1.15, lamp: .75, rim: 0xff9a80, rk: .6, dir: [-28, 8, 8] },
  { at: 1, top: 0x0a1238, low: 0x2a4a86, sunC: 0xcfe0ff, sun: 0x9fbcff, sunI: .85, hs: 0x6f8fe0, hg: 0x2c3a58, hI: .95, lamp: 1, rim: 0x9fd0ff, rk: .55, dir: [12, 24, 12] },
];
DAY.forEach(d => ['top', 'low', 'sunC', 'sun', 'hs', 'hg', 'rim'].forEach(k => { d[k] = new C3(d[k]); }));
const lamps = [], glows = [], cloudMat = new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false }), windowMat = new THREE.MeshBasicMaterial({ color: 0x445 }), bulbMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
const sunV = new V3();
function setDay(v) {
  let i = 0; while (i < DAY.length - 2 && v > DAY[i + 1].at) i++;
  const a = DAY[i], b = DAY[i + 1], k = smooth((v - a.at) / (b.at - a.at)), U = sky.material.uniforms, mix = (o, n) => o.copy(a[n]).lerp(b[n], k), num = n => lerp(a[n], b[n], k);
  mix(U.top.value, 'top'); mix(U.low.value, 'low'); mix(U.sunC.value, 'sunC'); mix(sun.color, 'sun'); mix(hemi.color, 'hs'); mix(hemi.groundColor, 'hg'); mix(rimU.value, 'rim'); rimK.value = num('rk');
  sun.intensity = num('sunI'); hemi.intensity = num('hI'); scene3.fog.color.copy(U.low.value);
  sunV.set(lerp(a.dir[0], b.dir[0], k), lerp(a.dir[1], b.dir[1], k), lerp(a.dir[2], b.dir[2], k)); sun.position.copy(sunV);
  U.sunD.value.set(sunV.x * 1.2, Math.max(3.5, sunV.y * .45), -34); U.night.value = smooth((v - .7) / .3);
  const L = num('lamp'); lamps.forEach(l => { l.intensity = L * 70; }); glows.forEach(g => { g.material.opacity = L * g.userData.o; g.visible = L > .02; });
  bulbMat.color.setRGB(lerp(.75, 1.6, L), lerp(.75, 1.35, L), lerp(.7, .8, L)); windowMat.color.setRGB(lerp(.22, 1.3, L), lerp(.32, .95, L), lerp(.42, .4, L));
  cloudMat.color.copy(U.low.value).lerp(new C3(0xffffff), lerp(.75, .08, smooth(v)));
}

// ---- The park -----------------------------------------------------------------------------
const wave = []; // things that sway or bob
function dot(size, inner, outer) { // a soft round light, drawn once
  const c = document.createElement('canvas'); c.width = c.height = size; const x = c.getContext('2d'), g = x.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, inner); g.addColorStop(1, outer); x.fillStyle = g; x.fillRect(0, 0, size, size); return new THREE.CanvasTexture(c);
}
function pitchTexture() {
  const S = 60, w = (FX * 2 + 4) * S, h = (FZ * 2 + 2) * S, c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d');
  for (let i = 0; i < 18; i++) { x.fillStyle = i % 2 ? '#7ccf4b' : '#6cc043'; x.fillRect(i * w / 18, 0, w / 18 + 1, h); }
  for (let i = 0; i < 5200; i++) { x.strokeStyle = fr() < .5 ? 'rgba(48,120,40,.35)' : 'rgba(190,240,110,.35)'; x.lineWidth = 2; const a = fr(0, w), b = fr(0, h); x.beginPath(); x.moveTo(a, b); x.lineTo(a + fr(-4, 4), b - fr(6, 15)); x.stroke(); }
  const P = (X, Z) => [(X + FX + 2) * S, (Z + FZ + 1) * S];
  [[-15, 0, 95], [15, 0, 95], [0, 0, 60]].forEach(([X, Z, r]) => { const [a, b] = P(X, Z); for (let i = 0; i < 46; i++) { x.fillStyle = `rgba(196,160,96,${fr(.06, .17)})`; x.beginPath(); x.ellipse(a + fr(-r, r) * .7, b + fr(-r, r) * 1.2, fr(14, 44), fr(9, 26), 0, 0, 7); x.fill(); } });
  x.strokeStyle = 'rgba(255,255,248,.92)'; x.lineWidth = 7;
  const box = (x0, z0, x1, z1) => { const [a, b] = P(x0, z0), [d, e] = P(x1, z1); x.strokeRect(a, b, d - a, e - b); };
  box(-FX, -FZ, FX, FZ); box(-FX, -4.6, -FX + 4.4, 4.6); box(FX - 4.4, -4.6, FX, 4.6);
  let [a, b] = P(0, -FZ); x.beginPath(); x.moveTo(a, b); x.lineTo(a, b + FZ * 2 * S); x.stroke();
  [a, b] = P(0, 0); x.beginPath(); x.arc(a, b, 2.7 * S, 0, 7); x.stroke(); x.fillStyle = '#fff'; x.beginPath(); x.arc(a, b, 10, 0, 7); x.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
function tree(x, z, s, hues) {
  const P = [part(G.taper, 0x8a5a3a, 0, 1.1, 0, 0, 0, 0, .3, 2.3, .3), part(G.cyl, 0x8a5a3a, .4, 2, 0, 0, 0, -.8, .11, 1.1, .11)];
  [[0, 3.7, 0, 1.5], [-1.1, 3, .3, 1.1], [1.15, 3.05, .1, 1.15], [.2, 2.9, 1, 1], [-.2, 3, -1, 1.05], [.5, 4.6, -.1, 1], [-.6, 4.4, .3, .95]]
    .forEach(([a, b, c, r], i) => P.push(part(G.blob, hues[i % hues.length], a + fr(-.15, .15), b + fr(-.1, .1), c, fr(0, 3), fr(0, 3), 0, r, r * .9, r)));
  return moved(P, x, 0, z, fr(0, 6), s);
}
const GREEN = [0x4fae3f, 0x63c14a, 0x3f9a44], LIME = [0x9bd04a, 0x86c241, 0xb3dc5c], PINK = [0xff9fbe, 0xffb7cf, 0xf787ab], GOLD = [0xffc845, 0xffb13a, 0xffd86a];
const crowd = [];
function buildPark() {
  const ground = new THREE.Mesh(new THREE.CircleGeometry(190, 48), toon({ color: 0x74c24c })); ground.rotation.x = -Math.PI / 2; ground.position.y = -.03; ground.receiveShadow = true; scene3.add(ground);
  const pitch = new THREE.Mesh(new THREE.PlaneGeometry(FX * 2 + 4, FZ * 2 + 2), toon({ map: pitchTexture() })); pitch.rotation.x = -Math.PI / 2; pitch.receiveShadow = true; scene3.add(pitch);
  const S = [], far = [], win = [], bulbs = [];
  // path behind the pitch, flower beds and boards
  far.push(part(G.box, 0xecd3a0, 0, -.01, -14.6, 0, 0, 0, 110, .06, 3.2, false));
  const paint = [0xff6f59, 0xffd23f, 0x35c4b5, 0xfff6e0, 0x5b8def];
  for (let i = 0; i < 16; i++) S.push(part(G.box, paint[i % 5], -15 + i * 2, .42, -FZ - .75, 0, 0, 0, 1.94, .72, .12), part(G.cyl, 0x7a4a34, -16 + i * 2, .45, -FZ - .82, 0, 0, 0, .07, .95, .07));
  for (const s of [-1, 1]) for (let i = 0; i < 7; i++) { const z = -8 + i * 2.67; if (Math.abs(z) > 2.4) S.push(part(G.box, paint[(i + 2) % 5], s * (FX + 2.1), .42, z, 0, 0, 0, .12, .72, 2.5)); }
  // goals
  for (const s of [-1, 1]) {
    for (const z of [-GZ, GZ]) S.push(part(G.cap(.09, GY), 0xffffff, s * FX, GY / 2, z), part(G.cap(.05, 1.9), 0xe8eef5, s * (FX + .75), 1.2, z, 0, 0, s * .67));
    S.push(part(G.cap(.09, GZ * 2), 0xffffff, s * FX, GY, 0, Math.PI / 2, 0, 0));
    const pts = []; const N = 14, M = 8, bk = (u) => [s * (FX + .12 + 1.35 * u), GY * (1 - u * u * .98)];
    for (let i = 0; i <= N; i++) { const z = -GZ + i * GZ * 2 / N; for (let j = 0; j < M; j++) { const a = bk(j / M), b = bk((j + 1) / M); pts.push(a[0], a[1], z, b[0], b[1], z); } }
    for (let j = 0; j <= M; j++) { const a = bk(j / M); pts.push(a[0], a[1], -GZ, a[0], a[1], GZ); for (const z of [-GZ, GZ]) pts.push(a[0], a[1], z, s * FX, a[1], z); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    const net = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: .62 })); scene3.add(net); nets.push({ m: net, s, k: 0, base: Float32Array.from(pts) });
  }
  // trees: a full back row, thinner wings
  [[-25, -19, 1.3, GREEN], [-17.5, -20.5, 1.45, PINK], [-9.5, -19.2, 1.2, GREEN], [-1.5, -22, 1.5, LIME], [7, -19.6, 1.25, GREEN], [14, -21, 1.45, GOLD], [21.5, -19.3, 1.3, GREEN], [29, -17, 1.4, LIME], [-32, -15, 1.4, LIME],
    [-25.5, -7, 1.15, PINK], [-27, 4, 1.3, GREEN], [26, -6, 1.2, GREEN], [27, 5, 1.3, PINK], [-36, -4, 1.5, GREEN], [37, -5, 1.5, LIME], [-14, -29, 1.7, GREEN], [4, -31, 1.8, GREEN], [23, -30, 1.8, GREEN], [-30, -28, 1.8, LIME], [38, -24, 1.7, GREEN], [-42, -20, 1.8, GREEN]]
    .forEach(([x, z, s, h]) => (z < -25 || Math.abs(x) > 34 ? far : S).push(...tree(x, z, s, h)));
  // bushes and flowers
  for (let i = 0; i < 26; i++) { const x = -31 + i * 2.5 + fr(-.6, .6), z = -17.2 + fr(-.4, .4), r = fr(.5, .85); S.push(part(G.blob, GREEN[i % 3], x, r * .6, z, 0, fr(0, 3), 0, r * 1.2, r, r)); }
  for (let i = 0; i < 130; i++) { const side = i % 3, x = side ? (side === 1 ? -1 : 1) * fr(19, 24) : fr(-22, 22), z = side ? fr(-11, 9) : fr(-12.6, -11.4), c = [0xffffff, 0xffd23f, 0xff7fb0, 0xb58cff][i % 4]; far.push(part(G.low, c, x, .22, z, 0, 0, 0, .1, .07, .1, false), part(G.cyl, 0x3f9a44, x, .1, z, 0, 0, 0, .015, .2, .015, false)); }
  // hills and town
  [[-70, -95, 46, 15, 0x7fc47a], [0, -120, 62, 20, 0x8fcf96], [75, -100, 50, 17, 0x79bd80], [-120, -80, 45, 18, 0x95d0a4], [125, -70, 42, 14, 0x8fcf96]].forEach(([x, z, r, h, c]) => far.push(part(G.ball, c, x, -2, z, 0, 0, 0, r, h, r * .5, false)));
  for (let i = 0; i < 22; i++) { const x = -78 + i * 7.4 + fr(-1.5, 1.5), h = fr(6, 15), w = fr(4, 6.5), z = -62 + fr(-7, 5), c = [0xffd9b0, 0xf5b8a0, 0xcfe3ef, 0xf7e7b5][i % 4];
    far.push(part(G.box, c, x, h / 2, z, 0, 0, 0, w, h, 5, false), part(G.spike, 0xd9694f, x, h + .9, z, 0, Math.PI / 6, 0, w * .75, 2.2, 4, false));
    for (let a = 0; a < 3; a++) for (let b = 0; b < Math.floor(h / 2.4); b++) if (fr() < .75) win.push(part(G.box, 0xffffff, x + (a - 1) * w * .28, 1.6 + b * 2.2, z + 2.52, 0, 0, 0, .8, 1.1, .05, false)); }
  // lamp posts with a real light for each of the four corners
  const glow = dot(128, 'rgba(255,236,170,1)', 'rgba(255,200,90,0)');
  [[-12, -11.8], [0, -12.4], [12, -11.8], [-19.6, 5], [19.6, 5]].forEach(([x, z], i) => {
    S.push(part(G.cyl, 0x33475e, x, 2.5, z, 0, 0, 0, .08, 5, .08), part(G.taper, 0x33475e, x, .2, z, 0, 0, 0, .24, .4, .24), part(G.cone, 0x33475e, x, 5.65, z, 0, 0, 0, .5, .35, .5)); bulbs.push(part(G.ball, 0xffffff, x, 5.25, z, 0, 0, 0, .3, .32, .3, false));
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false })); sp.position.set(x, 5.25, z); sp.scale.setScalar(5); sp.userData.o = .75; scene3.add(sp); glows.push(sp);
    const pool = new THREE.Mesh(new THREE.CircleGeometry(5.5, 24), new THREE.MeshBasicMaterial({ map: glow, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); pool.rotation.x = -Math.PI / 2; pool.position.set(x, .03, z); pool.userData.o = .3; scene3.add(pool); glows.push(pool);
    if (i !== 1) { const l = new THREE.PointLight(0xffd488, 0, 30, 1.7); l.position.set(x * .93, 5.4, z < 0 ? z + 1.6 : z + 2); scene3.add(l); lamps.push(l); }
  });
  // benches, a parked bicycle, a kite
  for (const x of [-7, 7]) { for (let i = 0; i < 3; i++) S.push(part(G.box, 0xc9803f, x, .5, -12.4 + i * .17, 0, 0, 0, 2.6, .07, .14), part(G.box, 0xc9803f, x, .72 + i * .18, -12.62, .1, 0, 0, 2.6, .13, .06)); for (const s of [-1, 1]) S.push(part(G.box, 0x33475e, x + s * 1.1, .35, -12.35, 0, 0, 0, .09, .7, .6)); }
  const bx = -3.2, bz = -12.2; for (const s of [-.55, .55]) S.push(part(G.ring, 0x2d2d3a, bx + s, .42, bz, -.12, 0, 0, .38, .38, .3)); [[-.27, .62, .8, .75], [.05, .82, .75, 1.5], [.28, .62, .7, -.7], [-.08, .55, .55, -.35]].forEach(([x, y, l, r]) => S.push(part(G.cyl, 0x35c4b5, bx + x, y, bz, 0, 0, r, .035, l, .035))); S.push(part(G.box, 0x7a4a34, bx - .22, .98, bz, 0, 0, 0, .28, .07, .13), part(G.cyl, 0x2d2d3a, bx + .45, 1.08, bz, Math.PI / 2, 0, 0, .03, .5, .03));
  scene3.add(mesh(S, sceneMat, inkScene), mesh(far, sceneMat, null, false)); scene3.add(new THREE.Mesh(join(win), windowMat), new THREE.Mesh(join(bulbs), bulbMat));
  // bunting between the lamps
  const flags = []; for (const [a, b] of [[-12, 0], [0, 12]]) for (let i = 1; i < 14; i++) { const k = i / 14; flags.push(part(G.spike, paint[i % 5], lerp(a, b, k), 4.75 - Math.sin(k * Math.PI) * .9, -12.1, Math.PI, 0, 0, .2, .45, .03)); }
  scene3.add(mesh(flags, sceneMat, null));
  const kite = mesh([part(G.spike, 0xff5a3c, 0, .5, 0, 0, 0, 0, .8, 1, .05), part(G.spike, 0xffd23f, 0, -.7, 0, Math.PI, 0, 0, .8, 1.4, .05), ...[0, 1, 2, 3].map(i => part(G.low, paint[i], Math.sin(i) * .15, -1.7 - i * .45, 0, 0, 0, 0, .16, .09, .05))], sceneMat, inkScene, false); kite.position.set(13, 15, -26); kite.scale.setScalar(1.5); scene3.add(kite); wave.push(t => { kite.position.x = 13 + Math.sin(t * .5) * 3; kite.position.y = 14.5 + Math.sin(t * .9) * 1.2; kite.rotation.z = Math.sin(t * .8) * .35; });
  // clouds
  for (let i = 0; i < 9; i++) { const P = []; for (let j = 0; j < 6; j++) P.push(part(G.blob, 0xffffff, (j - 2.5) * 3.2, fr(-.5, 1.6) + (j > 0 && j < 5 ? 1.2 : 0), fr(-1, 1), 0, 0, 0, fr(2.2, 3.9), fr(1.7, 2.6), 2, false)); const m = new THREE.Mesh(join(P), cloudMat); m.position.set(-130 + i * 32, fr(34, 58), fr(-165, -130)); m.scale.setScalar(fr(1, 1.6)); scene3.add(m); wave.push((t, dt) => { m.position.x += dt * .7; if (m.position.x > 160) m.position.x = -160; }); }
  // tufts of grass around the pitch
  const tuft = new THREE.InstancedMesh(new THREE.ConeGeometry(.07, .42, 4), toon({ color: 0x5bb544 }), 900); for (let i = 0; i < 900; i++) { const s = fr(); let x, z; if (s < .5) { x = fr(-30, 30); z = fr(-13, -10); } else if (s < .72) { x = fr(-30, 30); z = fr(10.3, 12.5); } else { x = (fr() < .5 ? -1 : 1) * fr(18.6, 28); z = fr(-11, 10); } M4.compose(new V3(x, .15, z), Q4.setFromEuler(E3.set(fr(-.3, .3), 0, fr(-.3, .3))), new V3(1, fr(.6, 1.4), 1)); tuft.setMatrixAt(i, M4); } scene3.add(tuft);
  // kids who came to watch
  const skins = [0xd99763, 0x9a5c3a, 0xf0bd92, 0xc47e4e], hairs = [0x33211f, 0x6b2c22, 0x241a2b, 0xe0a43a], styles = ['spiky', 'tail', 'puff', 'cap'], shirts = [0xffd23f, 0xb58cff, 0xfff6e0, 0xff7fb0, 0x5b8def, 0x8bd04a];
  [[-13.2, -10.9], [-10.4, -11.2], [-7.4, -11], [-5, -11.1], [2.6, -11.1], [5.2, -10.9], [7.6, -11.1], [10.2, -11], [13.6, -11]].forEach(([x, z], i) => {
    const k = { skin: skins[i % 4], hair: hairs[(i + 1) % 4], style: styles[(i * 3 + 1) % 4], team: i % 2 }, sh = shirts[i % 6];
    const P = [...moved(headParts(k), 0, 1.33, 0), part(G.cap(.165, .2), sh, 0, .84, 0, 0, 0, 0, 1, 1, .85), part(G.cap(.15, .05), 0x3a4a78, 0, .6, 0, 0, 0, Math.PI / 2)];
    for (const s of [-1, 1]) P.push(part(G.cap(.07, .42), k.skin, s * .1, .3, 0), part(G.cap(.07, .12), 0xffffff, s * .1, .05, .05, Math.PI / 2, 0, 0), part(G.cap(.05, .3), k.skin, s * .28, 1.12, .04, .2, 0, s * -.55));
    const m = mesh(P, kidMat, inkKid); m.position.set(x, 0, z); m.rotation.y = fr(-.25, .25); m.scale.setScalar(fr(.95, 1.15)); scene3.add(m); crowd.push({ m, ph: fr(0, 6) });
  });
}
const nets = [];
function shakeNet(s) { nets.forEach(n => { if (n.s === s) n.k = 1; }); }

// ---- Ball ---------------------------------------------------------------------------------
const ballMesh = (() => {
  const g = new THREE.SphereGeometry(.27, 28, 20), c = [], w = new C3(0xffffff), k = new C3(0x2b2440), p = g.attributes.position, v = new V3(), ico = new THREE.IcosahedronGeometry(1, 0).attributes.position, dirs = [];
  for (let i = 0; i < ico.count; i++) { const d = new V3().fromBufferAttribute(ico, i).normalize(); if (!dirs.some(e => e.dot(d) > .99)) dirs.push(d); }
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).normalize(); const q = dirs.some(d => d.dot(v) > .93) ? k : w; c.push(q.r, q.g, q.b); }
  g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); const m = new THREE.Mesh(g, toon({ vertexColors: true }, 1)); m.castShadow = true; m.add(new THREE.Mesh(g, ink(.025))); return m;
})();
const blobTex = dot(64, 'rgba(20,20,50,.55)', 'rgba(20,20,50,0)');
function blobShadow(r) { const m = new THREE.Mesh(new THREE.PlaneGeometry(r * 2, r * 2), new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.y = .02; scene3.add(m); return m; }

// ---- Effects: sparks, smoke, confetti, shock rings, spike bursts, the ball's trail --------
function cloud(max, additive) {
  const g = new THREE.BufferGeometry(), a = { p: new Float32Array(max * 3), c: new Float32Array(max * 4), s: new Float32Array(max * 3) };
  g.setAttribute('position', new THREE.BufferAttribute(a.p, 3)); g.setAttribute('aC', new THREE.BufferAttribute(a.c, 4)); g.setAttribute('aS', new THREE.BufferAttribute(a.s, 3));
  const m = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending, uniforms: { px: { value: 600 } },
    vertexShader: 'attribute vec4 aC; attribute vec3 aS; varying vec4 c; varying vec2 k; uniform float px; void main(){ c = aC; k = aS.yz; vec4 q = modelViewMatrix * vec4(position,1.0); gl_PointSize = aS.x * px / max(0.1, -q.z); gl_Position = projectionMatrix * q; }',
    fragmentShader: `varying vec4 c; varying vec2 k; void main(){ vec2 p = gl_PointCoord - 0.5; float s = sin(k.y), o = cos(k.y); p = mat2(o,-s,s,o) * p; float a;
      if (k.x < 0.5) a = smoothstep(0.5, 0.1, length(p)); else if (k.x < 1.5) { vec2 q = abs(p); a = step(sqrt(q.x) + sqrt(q.y), 0.7); }
      else if (k.x < 2.5) a = step(abs(p.x), 0.4) * step(abs(p.y), 0.22); else a = step(length(p), 0.48);
      if (a * c.a < 0.01) discard; gl_FragColor = vec4(c.rgb, a * c.a);
      #include <colorspace_fragment>
    }` }));
  m.frustumCulled = false; m.renderOrder = 5; scene3.add(m); return { max, a, g, m, list: [] };
}
const sparks = cloud(700, true), solids = cloud(700, false), tmpC = new C3();
const DOT = 0, STAR = 1, PAPER = 2, PUFF = 3;
function emit(sys, n, o) {
  for (let i = 0; i < n; i++) {
    if (sys.list.length >= sys.max) sys.list.shift();
    const th = fr(0, 6.283), up = o.flat ? fr(0, .25) : fr(-.6, 1), h = Math.sqrt(1 - up * up), v = fr(o.v0 ?? 1, o.v1 ?? 4); tmpC.set(Array.isArray(o.c) ? o.c[Math.floor(fr(0, o.c.length))] : o.c);
    sys.list.push({ x: o.x + fr(-1, 1) * (o.r || 0), y: o.y + fr(-1, 1) * (o.ry ?? (o.r || 0)), z: o.z + fr(-1, 1) * (o.r || 0), vx: Math.cos(th) * h * v + (o.vx || 0), vy: up * v + (o.vy || 0), vz: Math.sin(th) * h * v + (o.vz || 0),
      g: o.g ?? 0, d: o.d ?? 1.5, t: 0, l: fr(o.l0 ?? .3, o.l1 ?? .7), s: fr(o.s0 ?? .2, o.s1 ?? .5), k: o.k ?? DOT, a: fr(0, 6), w: fr(-6, 6), cr: tmpC.r, cg: tmpC.g, cb: tmpC.b, o: o.o ?? 1, grow: o.grow ?? -1 });
  }
}
function stepCloud(sys, dt) {
  const L = sys.list, A = sys.a; let n = 0;
  for (let i = 0; i < L.length; i++) { const p = L[i]; p.t += dt; if (p.t >= p.l) continue; const f = Math.exp(-p.d * dt); p.vx *= f; p.vz *= f; p.vy = p.vy * f - p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.a += p.w * dt; if (p.g && p.y < .05) { p.y = .05; p.vy = 0; p.vx *= .9; p.vz *= .9; } L[n++] = p; }
  L.length = n;
  for (let i = 0; i < n; i++) { const p = L[i], k = p.t / p.l, s = p.grow > 0 ? p.s * (1 + p.grow * k) : p.s * (1 - k * k); A.p.set([p.x, p.y, p.z], i * 3); A.c.set([p.cr, p.cg, p.cb, p.o * (p.grow > 0 ? 1 - k : Math.min(1, (1 - k) * 3))], i * 4); A.s.set([s, p.k, p.a], i * 3); }
  sys.g.setDrawRange(0, n); for (const k of ['position', 'aC', 'aS']) sys.g.attributes[k].needsUpdate = true;
}
const rings = [], bursts = [];
for (let i = 0; i < 10; i++) { const m = new THREE.Mesh(new THREE.RingGeometry(.78, 1, 40), new THREE.MeshBasicMaterial({ transparent: true, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending })); m.visible = false; m.renderOrder = 6; scene3.add(m); rings.push({ m, t: 1, l: 1 }); }
for (let i = 0; i < 6; i++) { // a flat jagged star, always facing you: the comic-book hit
  const N = 14, sh = new THREE.Shape(); for (let j = 0; j < N * 2; j++) { const a = j * Math.PI / N, r = j % 2 ? .34 : (j % 4 ? .72 : 1); sh[j ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); }
  const g = new THREE.ShapeGeometry(sh), grp = new THREE.Group(), mk = (c, s, o) => { const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: c, transparent: true, depthWrite: false, depthTest: false })); m.scale.setScalar(s); m.renderOrder = o; grp.add(m); return m; };
  const outer = mk(0xff7a1a, 1, 7), core = mk(0xffffff, .62, 8); grp.visible = false; scene3.add(grp); bursts.push({ m: grp, outer, core, t: 1, l: 1 });
}
let ringI = 0, burstI = 0;
function ring(x, y, z, size, color, life = .45, up = true, dirX = 0) { const r = rings[ringI++ % rings.length]; r.m.position.set(x, y, z); r.m.rotation.set(up ? -Math.PI / 2 : 0, up ? 0 : (dirX ? Math.PI / 2 : 0), 0); r.m.material.color.set(color); r.size = size; r.t = 0; r.l = life; r.m.visible = true; }
function burst(x, y, z, size, color, life = .28) { const b = bursts[burstI++ % bursts.length]; b.m.position.set(x, y, z); b.size = size; b.t = 0; b.l = life; b.spin = fr(0, 6); b.outer.material.color.set(color); b.m.visible = true; }
const TR = 26, newTrail = () => { const g = new THREE.BufferGeometry(), p = new Float32Array(TR * 6), c = new Float32Array(TR * 8), ix = []; for (let i = 0; i < TR - 1; i++) { const a = i * 2; ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } g.setIndex(ix); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('color', new THREE.BufferAttribute(c, 4)); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending })); m.frustumCulled = false; m.renderOrder = 4; scene3.add(m); return { g, p, c, m, pts: [] }; }, trail = newTrail();
function setTrail(x, y, z, width, color, T = trail) { const trail = T;
  const P = trail.pts; P.unshift({ x, y, z, w: width }); if (P.length > TR) P.length = TR; tmpC.set(color);
  const a = new V3(), side = new V3(), view = new V3();
  for (let i = 0; i < TR; i++) { const q = P[Math.min(i, P.length - 1)], n = P[Math.min(i + 1, P.length - 1)], f = 1 - i / TR; a.set(q.x - n.x, q.y - n.y, q.z - n.z); view.set(camera.position.x - q.x, camera.position.y - q.y, camera.position.z - q.z); side.crossVectors(a, view); if (side.lengthSq() < 1e-6) side.set(0, 1, 0); side.normalize().multiplyScalar(q.w * f);
    trail.p.set([q.x + side.x, q.y + side.y, q.z + side.z, q.x - side.x, q.y - side.y, q.z - side.z], i * 6); const al = q.w > .01 ? f * .85 : 0; trail.c.set([tmpC.r, tmpC.g, tmpC.b, al, tmpC.r, tmpC.g, tmpC.b, al], i * 8); }
  trail.g.attributes.position.needsUpdate = trail.g.attributes.color.needsUpdate = true;
}
function stepFx(dt, real, t) {
  stepCloud(sparks, dt); stepCloud(solids, dt);
  for (const r of rings) if (r.m.visible) { r.t += dt; const k = r.t / r.l; if (k >= 1) r.m.visible = false; else { r.m.scale.setScalar(r.size * (1 - Math.pow(1 - k, 3)) + .05); r.m.material.opacity = (1 - k) * .9; } }
  for (const b of bursts) if (b.m.visible) { b.t += dt; const k = b.t / b.l; if (k >= 1) b.m.visible = false; else { b.m.scale.setScalar(b.size * (.45 + .55 * Math.min(1, k * 4)) * (1 - k * k * .5)); b.m.quaternion.copy(camera.quaternion); b.m.rotateZ(b.spin + k * .4); b.outer.material.opacity = b.core.material.opacity = 1 - k * k; b.core.scale.setScalar(.62 * (1 - k)); } }
  for (const n of nets) if (n.k > 0) { n.k = Math.max(0, n.k - real * .7); const p = n.m.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const x = n.base[i * 3], y = n.base[i * 3 + 1], z = n.base[i * 3 + 2], d = Math.abs(x) - FX; p.array[i * 3] = x + n.s * Math.max(0, d) * n.k * (.55 + .4 * Math.sin(t * 22 + y * 2 + z)); } p.needsUpdate = true; }
  wave.forEach(f => f(t, real));
}
