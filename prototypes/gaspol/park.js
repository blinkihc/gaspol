'use strict';
// The meadow with its leaf shade and flowers, the goals and lamps, and the painted town behind them.
// Nothing here changes play.
const windT = { value: 0 }, shadeK = { value: 1 }, shadeC = { value: new C3(.20, .37, .40) };
const sheet2d = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const KEEP = { x: 4.4, z: 4.6 }; // the keeper's own area
const SHADE = { w: 72, h: 48 }; // metres the leaf shade covers, centred on the spot
const hash2 = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); }, noise2 = (a, b) => { const i = Math.floor(a), j = Math.floor(b), u = smooth(a - i), v = smooth(b - j); return lerp(lerp(hash2(i, j), hash2(i + 1, j), u), lerp(hash2(i, j + 1), hash2(i + 1, j + 1), u), v); };
// Shade from trees you do not see: broad pools with a leafy edge and a few holes of light. Green holds the shade, red the lighter and darker grass.
const shadeTex = (() => {
  const s = 16, [c, x] = sheet2d(SHADE.w * s, SHADE.h * s), I = x.createImageData(c.width, c.height), D = I.data, W = c.width;
  // above 0 is shade: open light across the middle, shade at the near side, under the far trees and at the ends
  const pool = (X, Z) => noise2(X * .15 + 3, Z * .21 + 7) * .7 + noise2(X * .37 + 11, Z * .5) * .3 + clamp((Z - 3) / 22, -.13, .34) + clamp((Math.abs(X) - 15) / 40, 0, .2) + clamp((-8.5 - Z) / 12, 0, .34) - .655;
  for (let v = 0; v < c.height; v += 2) for (let u = 0; u < W; u += 2) { const X = u / s - SHADE.w / 2, Z = v / s - SHADE.h / 2, k = pool(X, Z) + (noise2(X * 1.5, Z * 1.9) - .5) * .13, g = 255 * (1 - smooth((k + .012) / .035)), n = (noise2(X * .23 + 9, Z * .23) * .6 + noise2(X * .8, Z * .8 + 5) * .4) * 255; for (const q of [0, 4, W * 4, W * 4 + 4]) { const o = (v * W + u) * 4 + q; D[o] = n; D[o + 1] = g; D[o + 3] = 255; } }
  x.putImageData(I, 0, 0); // then leaves along the edge, dark ones outside, light ones inside
  for (let i = 0; i < 60000; i++) { const X = fr(-SHADE.w / 2 + 1, SHADE.w / 2 - 1), Z = fr(-SHADE.h / 2 + 1, SHADE.h / 2 - 1), k = pool(X, Z); if (Math.abs(k) > .075) continue; const l = fr(.1, .24); x.globalCompositeOperation = k < 0 ? 'multiply' : 'lighter'; x.fillStyle = k < 0 ? 'rgb(255,60,255)' : 'rgb(0,150,0)'; x.beginPath(); x.ellipse((X + SHADE.w / 2) * s, (Z + SHADE.h / 2) * s, l * s, l * .5 * s, fr(0, 6.3), 0, 7); x.fill(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping; return t;
})();
// Adds leaf shade and large soft patches of lighter and darker grass to a material. k: how much of it is chalk, which stays pale in the shade.
const FIELD = `uniform sampler2D shadeT; uniform float shadeK, windT; uniform vec3 shadeC; varying vec3 vW;
  vec2 fieldAt(){ vec2 q = vW.xz, w = vec2(sin(windT * .9 + q.y * .4), cos(windT * .7 + q.x * .3)) * .07, d = vec2(1. / ${SHADE.w}.0, -1. / ${SHADE.h}.0); return vec2(texture2D(shadeT, q * d + .5).r, texture2D(shadeT, (q + w) * d + .5).g); }
  vec3 field(vec3 c, float k){ vec2 f = fieldAt(); c *= mix(mix(vec3(.80, .88, .86), vec3(1.16, 1.06, .92), smoothstep(.25, .75, f.x)), vec3(1.), k);
    return c * mix(vec3(1.), mix(mix(shadeC, vec3(.42, .51, .55), k), mix(vec3(1.62, 1.36, .92), vec3(1.15, 1.12, 1.02), k), smoothstep(.15, .85, f.y)), shadeK); }\n`;
function meadow(m, wind) {
  m.onBeforeCompile = s => { Object.assign(s.uniforms, { shadeT: { value: shadeTex }, shadeK, shadeC, windT });
    s.vertexShader = 'varying vec3 vW; uniform float windT;\n' + s.vertexShader.replace('#include <begin_vertex>', wind ? `#include <begin_vertex>
      vec4 wp0 = modelMatrix * instanceMatrix * vec4(0., 0., 0., 1.); vW = wp0.xyz; float gust = sin(windT * 1.7 + wp0.x * .35 + wp0.z * .22) * .6 + sin(windT * 3.9 + wp0.x * 1.3) * .25; transformed.x += gust * .13 * position.y / .3;` : '#include <begin_vertex>\nvW = (modelMatrix * vec4(position, 1.)).xyz;');
    s.fragmentShader = FIELD + s.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight = field(outgoingLight, 0.);\n#include <opaque_fragment>'); };
  m.customProgramCacheKey = () => 'meadow' + !!wind; return m;
}
// ---- Painted ground ------------------------------------------------------------------------------------------------
const TILE = 7; // metres one square of painted grass covers
const grassTile = (() => { // fine tapering blades, far ones first; long in z because the camera looks along the ground. They wrap round, so squares meet without a seam
  const n = 1536, s = n / TILE, [c, x] = sheet2d(n, n); x.fillStyle = '#5d8c30'; x.fillRect(0, 0, n, n); const B = [];
  for (let i = 0; i < 15000; i++) { const a = fr(0, n), b = fr(0, n); B.push([a, b, noise2(a / n * 6, b / n * 6)]); } B.sort((p, q) => p[1] - q[1]);
  const deep = ['#44752a', '#4f8230', '#3c6b2b'], mid = ['#639433', '#6f9f38', '#5c8d32'], tip = ['#86b041', '#97bc49', '#a9c955'];
  for (const [a, b, q] of B) { const l = fr(.13, .34) * s, w = fr(.007, .015) * s, bend = fr(-.07, .07) * s, h = fr() * .75 + q * .4, set = h < .36 ? deep : h < .82 ? mid : tip; x.fillStyle = set[Math.floor(fr(0, 3))]; for (const dx of a < 40 ? [0, n] : a > n - 40 ? [0, -n] : [0]) for (const dy of b < l ? [0, n] : [0]) { const X = a + dx, Y = b + dy; x.beginPath(); x.moveTo(X - w, Y); x.quadraticCurveTo(X - w + bend * .3, Y - l * .6, X + bend, Y - l); x.quadraticCurveTo(X + w + bend * .4, Y - l * .5, X + w, Y); x.fill(); } }
  return c;
})();
// The pitch markings and the bare earth are worked out for every pixel, so they stay thin, straight and sharp at any distance.
const MARKS = `
  float box2(vec2 p, vec2 b){ vec2 d = abs(p) - b; return length(max(d, 0.)) + min(max(d.x, d.y), 0.); }
  float marks(vec2 p){ vec2 a = abs(p), F = vec2(${'$'}{FX.toFixed(2)}, ${'$'}{FZ.toFixed(2)}); float in1 = box2(p, F), d = abs(in1);
    d = min(d, max(a.x, a.y - F.y)); float r = length(p); d = min(d, abs(r - 3.4)); d = min(d, max(r - .09, 0.));
    vec2 g = vec2(F.x - a.x, a.y); d = min(d, abs(box2(g - vec2(3.6, 0.), vec2(3.6, 7.4)))); d = min(d, abs(box2(g - vec2(${'$'}{(KEEP.x / 2).toFixed(2)}, 0.), vec2(${'$'}{(KEEP.x / 2).toFixed(2)}, ${'$'}{KEEP.z.toFixed(2)}))));
    d = min(d, max(length(g - vec2(5.4, 0.)) - .08, 0.)); if (g.x > 7.2) d = min(d, abs(length(g - vec2(5.4, 0.)) - 3.4)); if (in1 < 0.) d = min(d, abs(length(a - F) - .8)); return d; }
  float earth(vec2 p, float n, float t){ vec2 g = vec2(${'$'}{FX.toFixed(2)} - abs(p.x), p.y); float e = 1. - length((g - vec2(1.5, 0.)) / vec2(2.3, 3.)); e = max(e, .62 - length((g - vec2(5.4, 0.)) / vec2(1.3, 1.))); e = max(e, .62 - length(p / vec2(1.7, 1.2))); return smoothstep(.12, .5, e + (n - .5) * .8 + (.42 - t) * .5); }`.replace(/\$\{(.*?)\}/g, (_, q) => eval(q));
function ground() { // the lawn, near and far, in one sheet
  const t = new THREE.CanvasTexture(grassTile); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(384 / TILE, 384 / TILE); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; const m = meadow(toon({ map: t })), f = m.onBeforeCompile;
  m.onBeforeCompile = s => { f(s); s.fragmentShader = s.fragmentShader.replace('void main() {', MARKS + '\nvoid main() { float chalk = 0.;').replace('#include <map_fragment>', `#include <map_fragment>
      float blade = diffuseColor.g; vec2 fa = fieldAt(); float mud = earth(vW.xz, fa.x, blade); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.36, .215, .105) * (.72 + blade * 1.35), mud * .88);
      float md = marks(vW.xz) + (blade - .27) * .05, aa = max(fwidth(vW.x), fwidth(vW.z) * .5) * .7; chalk = (1. - smoothstep(.052 - aa * .5, .06 + aa, md)) * mix(1., .72, smoothstep(.3, .5, blade)) * .94; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.86, .85, .76), chalk);`).replace('field(outgoingLight, 0.)', 'field(outgoingLight, chalk)'); };
  m.customProgramCacheKey = () => 'ground'; return m;
}
// ---- The town: one painting stood up behind the pitch ------------------------------------------------------------------
// It runs round three sides, every other copy mirrored so the edges meet, and drifts with the camera like something far away.
const TOWN = { w: 49, h: 49 * 821 / 1915, z: -40, x: 66, foot: 58 / 821 }, townU = { map: { value: null }, tint: { value: new C3(1, 1, 1) }, lit: { value: 0 }, on: { value: 0 } };
const PANES = [[402, 336, 27, 34], [570, 336, 22, 30], [450, 562, 130, 52], [788, 410, 18, 26], [840, 558, 24, 32], [1313, 558, 25, 32], [1473, 558, 25, 32], [1618, 562, 13, 34], [1750, 548, 17, 34], [401, 0, 0, 0]].slice(0, 9); // windows in the picture: middle and half size
function town() {
  const g = new THREE.Group(), tall = 1.95, mat = new THREE.ShaderMaterial({ uniforms: townU, transparent: true, depthWrite: false, side: THREE.DoubleSide,
    vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform sampler2D map; uniform vec3 tint; uniform float lit, on; varying vec2 u;
      void main(){ vec3 p = texture2D(map, u).rgb; float m = mod(u.x, 2.); vec2 q = vec2((m > 1. ? 2. - m : m) * 1915., (1. - u.y) * 821.); float w = 0.;
        p = mix(p, vec3(0.003, 0.117, 0.646), max(smoothstep(1.02, 1.3, u.y), step(1., u.y) * smoothstep(260., 150., q.x))); vec3 c = p * tint; // above the picture: a little more tree and cloud, then its own blue, never a house upside down
        ${PANES.map(a => `w = max(w, smoothstep(5., -2., max(abs(q.x - ${a[0]}.) - ${a[2]}., abs(q.y - ${a[1]}.) - ${a[3]}.)));`).join(' ')}
        float g = dot(p, vec3(.3, .6, .1)); c = mix(c, vec3(1., .62, .24) * (.35 + g * 1.5), w * lit * .9); gl_FragColor = vec4(c, on * (1. - smoothstep(1.4, 1.93, u.y)));
        #include <colorspace_fragment>
      }` });
  const wall = (len, x, z, ry, u0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(len, TOWN.h * tall), mat), uv = m.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, u0 + (uv.getX(i) - .5) * len / TOWN.w, uv.getY(i) * tall); m.position.set(x, TOWN.h * tall / 2 - TOWN.h * TOWN.foot, z); m.rotation.y = ry; m.renderOrder = -8; g.add(m); };
  const L = TOWN.x * 2, D = 100; wall(L, 0, TOWN.z, 0, .5); wall(D, -TOWN.x, TOWN.z + D / 2, Math.PI / 2, .5 - (L + D) / 2 / TOWN.w); wall(D, TOWN.x, TOWN.z + D / 2, -Math.PI / 2, .5 + (L + D) / 2 / TOWN.w);
  scene3.add(g); wave.push(() => { g.position.x = camera.position.x * .42; });
  if (window.PAINT) createImageBitmap(new Blob([Uint8Array.from(atob(PAINT.day), c => c.charCodeAt(0))], { type: 'image/webp' })).then(b => { const [c, x] = sheet2d(b.width, b.height); x.drawImage(b, 0, 0); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping; t.anisotropy = 8; townU.map.value = t; townU.on.value = 1; });
}
const crowd = [], nets = [], wave = [], lawns = [];
function shakeNet(s) { nets.forEach(n => { if (n.s === s) n.k = 1; }); }

function buildPark() {
  const flat = (w, h, mat, y) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.rotation.x = -Math.PI / 2; m.position.y = y; m.receiveShadow = true; scene3.add(m); return m; };
  flat(384, 384, ground(), 0); wave.push(t => { windT.value = t; });
  const bulbs = [], BZ = -FZ - 5.2;
  // goals: a box of net on posts
  const posts = [];
  for (const s of [-1, 1]) {
    const bx = s * (FX + 1.5), R = .075; for (const z of [-GZ, GZ]) posts.push(part(G.cap(.1, GY), 0xffffff, s * FX, GY / 2, z), part(G.cap(R, GY * .82), 0xe3e8ee, bx, GY * .41, z), part(G.cap(R, 1.52), 0xe3e8ee, s * (FX + .75), GY * .92, z, 0, 0, Math.PI / 2 - s * .28), part(G.cap(.05, 1.5), 0xe3e8ee, s * (FX + .75), .06, z, 0, 0, Math.PI / 2));
    posts.push(part(G.cap(.1, GZ * 2), 0xffffff, s * FX, GY, 0, Math.PI / 2, 0, 0), part(G.cap(R, GZ * 2), 0xe3e8ee, bx, GY * .84, 0, Math.PI / 2, 0, 0), part(G.cap(.05, GZ * 2), 0xe3e8ee, bx, .06, 0, Math.PI / 2, 0, 0));
    const pts = [], N = 22, M = 9, K = 6, seg = (...a) => pts.push(...a), rh = u => GY * (1 - .16 * u); // back wall, sides, top
    for (let i = 0; i <= N; i++) { const z = -GZ + i * GZ * 2 / N; for (let j = 0; j < M; j++) seg(bx, rh(1) * j / M, z, bx, rh(1) * (j + 1) / M, z); for (let j = 0; j < K; j++) seg(s * (FX + 1.5 * j / K), rh(j / K), z, s * (FX + 1.5 * (j + 1) / K), rh((j + 1) / K), z); }
    for (let j = 0; j <= M; j++) { const y = rh(1) * j / M; for (let i = 0; i < 8; i++) seg(bx, y, -GZ + i * GZ / 4, bx, y, -GZ + (i + 1) * GZ / 4); for (const z of [-GZ, GZ]) for (let i = 0; i < K; i++) seg(s * (FX + 1.5 * i / K), rh(i / K) * j / M, z, s * (FX + 1.5 * (i + 1) / K), rh((i + 1) / K) * j / M, z); }
    for (let j = 0; j <= K; j++) { const X = s * (FX + 1.5 * j / K), y = rh(j / K); seg(X, y, -GZ, X, y, GZ); for (const z of [-GZ, GZ]) seg(X, 0, z, X, y, z); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)); const net = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: .72 })); scene3.add(net); nets.push({ m: net, s, k: 0, base: Float32Array.from(pts) });
  }
  town();
  // lamps, each with a real light
  const glow = dot(128, 'rgba(255,236,170,1)', 'rgba(255,200,90,0)');
  [[-14, BZ + .6], [2.6, BZ + .3], [18.5, BZ + .6], [-FX - 4.6, 6], [FX + 4.6, 6]].forEach(([x, z], i) => {
    posts.push(part(G.cyl, 0x33475e, x, 2.5, z, 0, 0, 0, .07, 5, .07), part(G.taper, 0x33475e, x, .2, z, 0, 0, 0, .22, .4, .22), part(G.cone, 0x33475e, x, 5.65, z, 0, 0, 0, .45, .32, .45)); bulbs.push(part(G.ball, 0xffffff, x, 5.25, z, 0, 0, 0, .28, .3, .28, false));
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false })); sp.position.set(x, 5.25, z); sp.scale.setScalar(5); sp.userData.o = .75; scene3.add(sp); glows.push(sp);
    const pool = new THREE.Mesh(new THREE.CircleGeometry(6.5, 24), new THREE.MeshBasicMaterial({ map: glow, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); pool.rotation.x = -Math.PI / 2; pool.position.set(x, .04, z); pool.userData.o = .3; scene3.add(pool); glows.push(pool);
    if (i !== 1) { const l = new THREE.PointLight(0xffd488, 0, 42, 1.6); l.position.set(x * .9, 5.6, z < 0 ? z + 3.4 : z + 1); scene3.add(l); lamps.push(l); }
  });
  scene3.add(mesh(posts, sceneMat, inkKid), new THREE.Mesh(join(bulbs), bulbMat));
  // grass you can see: short on the pitch, long and full of flowers outside it
  if (!CHEAP) {
    const blade = (h, w, n) => { const p = [], c = []; for (let i = 0; i < n; i++) { const a = i / n * 6.283 + .4, o = .05, x = Math.cos(a) * o, z = Math.sin(a) * o, lx = Math.cos(a) * h * .42, lz = Math.sin(a) * h * .3, k = h * (.75 + .25 * (i % 2)); p.push(x - w, 0, z, x + w, 0, z, x + lx, k, z + lz); c.push(.62, .74, .58, .62, .74, .58, 1.16, 1.12, .9); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(p.map((_, i) => i % 3 === 1 ? 1 : 0), 3)); return g; };
    const field = (geo2, n, place, tone) => { const m = new THREE.InstancedMesh(geo2, meadow(toon({ vertexColors: true, side: THREE.DoubleSide }), true), n), col = new C3(); m.material.onBeforeCompile = (f => s => { f(s); s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', THREE.ShaderChunk.normal_fragment_begin.split('gl_FrontFacing ? 1.0 : - 1.0').join('1.0')); })(m.material.onBeforeCompile); m.material.customProgramCacheKey = () => 'blades'; for (let i = 0; i < n; i++) { const [x, z, s] = place(i); M4.compose(new V3(x, 0, z), Q4.setFromEuler(E3.set(0, fr(0, 6.3), 0)), new V3(fr(.8, 1.3), s, fr(.8, 1.3))); m.setMatrixAt(i, M4); col.set(tone[Math.floor(fr(0, tone.length))]); m.setColorAt(i, col); } m.frustumCulled = false; m.receiveShadow = true; scene3.add(m); lawns.push(m); };
    const outside = () => { for (;;) { const x = fr(-36, 36), z = fr(-24, FZ + 7); if (Math.abs(x) > FX + .5 || Math.abs(z) > FZ + .35) { const d = Math.max(Math.abs(x) - FX, Math.abs(z) - FZ); if (Math.abs(x) > FX && Math.abs(x) < FX + 1.8 && Math.abs(z) < GZ + .2) continue; return [x, z, fr(.6, 1.1) * clamp(.55 + d * .28, .5, 1.5)]; } } };
    const inside = () => { for (;;) { const x = fr(-FX - .4, FX + .4), z = fr(-FZ - .4, FZ + .4), g = FX - Math.abs(x); if (Math.hypot((g - 1.5) / 1.9, z / 2.5) < 1 || Math.hypot(x / 1.1, z / .8) < 1 || Math.min(Math.abs(Math.abs(z) - FZ), Math.abs(g), Math.abs(x)) < .09) continue; return [x, z, fr(.5, 1.15)]; } }; // none on bare earth or on the lines
    field(blade(.17, .02, 4), 9500, inside, [0x5f9032, 0x74a43a, 0x54852e, 0x8cb646]); const edge = i => i < 900 ? [fr(-64, 64), TOWN.z + fr(.1, 1.6), fr(1.4, 3)] : outside(); // tufts along the foot of the painting hide its straight edge
    field(blade(.36, .028, 5), 7100, edge, [0x5a8c30, 0x6f9f38, 0x4b7b2c, 0x86b143]);
    const daisy = (() => { const [c, x] = sheet2d(64, 64); x.fillStyle = '#fff'; for (let i = 0; i < 8; i++) { x.save(); x.translate(32, 32); x.rotate(i * Math.PI / 4); x.beginPath(); x.ellipse(0, -18, 7, 12, 0, 0, 7); x.fill(); x.restore(); } x.fillStyle = '#f2b51e'; x.beginPath(); x.arc(32, 32, 8.5, 0, 7); x.fill(); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
    const bloom = new THREE.InstancedMesh(new THREE.PlaneGeometry(.2, .2), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, map: daisy, alphaTest: .5 }), 1100), col = new C3(); bloomMat.push(bloom.material); for (let i = 0; i < 1100; i++) { const on = i < 170, [x, z] = on ? [fr(-FX, FX), fr(-FZ, FZ)] : outside(); M4.compose(new V3(x, on ? .1 : fr(.24, .42), z), Q4.setFromEuler(E3.set(fr(-1.2, -.5), 0, fr(-.4, .4))), new V3(1, 1, 1).multiplyScalar(on ? .6 : fr(.8, 1.35))); bloom.setMatrixAt(i, M4); bloom.setColorAt(i, col.set([0xffffff, 0xffffff, 0xffe04a, 0xffb0cc][Math.floor(fr(0, on ? 3 : 4))])); } bloom.frustumCulled = false; scene3.add(bloom);
  }
  // kids who came to watch
  const skins = [0xd99763, 0x9a5c3a, 0xf0bd92, 0xc47e4e], hairs = [0x33211f, 0x6b2c22, 0x241a2b, 0xe0a43a], styles = ['spiky', 'tail', 'puff', 'cap'], shirts = [0xffd23f, 0xb58cff, 0xfff6e0, 0xff7fb0, 0x5b8def, 0x8bd04a];
  [[-19.6, .9], [-17.8, .5], [-10.4, .8], [-2.6, .6], [-.9, 1], [5.6, .7], [13.2, .9], [20.4, .7]].forEach(([x, dz], i) => {
    const k = { skin: skins[i % 4], hair: hairs[(i + 1) % 4], style: styles[(i * 3 + 1) % 4], team: i % 2 }, sh = shirts[i % 6];
    const P = [...moved(headParts(k), 0, 1.33, 0), part(G.cap(.165, .2), sh, 0, .84, 0, 0, 0, 0, 1, 1, .85), part(G.cap(.15, .05), 0x3a4a78, 0, .6, 0, 0, 0, Math.PI / 2)];
    for (const s of [-1, 1]) P.push(part(G.cap(.07, .42), k.skin, s * .1, .3, 0), part(G.cap(.07, .12), 0xffffff, s * .1, .05, .05, Math.PI / 2, 0, 0), part(G.cap(.05, .3), k.skin, s * .28, 1.12, .04, .2, 0, s * -.55));
    const m = mesh(P, kidMat, inkKid); m.position.set(x, 0, BZ + dz); m.rotation.y = fr(-.25, .25); m.scale.setScalar(fr(.95, 1.15)); scene3.add(m); crowd.push({ m, ph: fr(0, 6) });
  });
  if (!CHEAP) bough();
}
// A leafy bough hanging into the top left corner of every shot, swaying a little.
const boughAt = new THREE.Group();
function bough() {
  const p = [], n = [], c = [], u = [], col = new C3(), lo = new C3(0x3f7d1e), hi = new C3(0xeef25a), a = new V3(), b = new V3(), w = [], leaf = (() => { const [c, x] = sheet2d(64, 128); x.fillStyle = '#e4e4e4'; x.beginPath(); x.moveTo(32, 2); x.bezierCurveTo(66, 40, 58, 96, 32, 126); x.bezierCurveTo(6, 96, -2, 40, 32, 2); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.moveTo(32, 2); x.bezierCurveTo(66, 40, 58, 96, 32, 126); x.fill(); x.strokeStyle = '#b9b9b9'; x.lineWidth = 3; x.beginPath(); x.moveTo(32, 6); x.lineTo(32, 122); x.stroke(); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  // twigs: from, to (in picture halves: x right from the left edge, y down from the top)
  const twigs = [[-.1, .02, .62, .1], [.1, .04, .3, .3], [.3, .05, .52, .27], [.5, .08, .86, .13], [-.08, .1, .16, .34], [.62, .1, .74, .24]];
  for (const [x0, y0, x1, y1] of twigs) { w.push(part(G.cyl, 0x3f2a1c, (x0 + x1) / 2, -(y0 + y1) / 2, 0, 0, 0, Math.atan2(y0 - y1, x1 - x0) - Math.PI / 2, .008, Math.hypot(x1 - x0, y1 - y0), .008));
    const N = Math.round(Math.hypot(x1 - x0, y1 - y0) * 135); for (let i = 0; i < N; i++) { const k = i / N, X = lerp(x0, x1, k) + fr(-.05, .05), Y = -lerp(y0, y1, k) + fr(-.06, .05), z = fr(-.06, .06), q = fr(0, 6.3), s = fr(.034, .056), lit = clamp(fr(-.15, .7) + (z > 0 ? .2 : -.05), 0, 1); col.copy(lo).lerp(hi, lit); a.set(Math.cos(q), Math.sin(q), fr(-.5, .5)).multiplyScalar(s); b.set(-Math.sin(q), Math.cos(q), fr(-.6, .6)).multiplyScalar(s * .5);
      for (const [e, f] of [[-1, 0], [1, 0], [1, 2], [-1, 0], [1, 2], [-1, 2]]) { p.push(X + b.x * e + a.x * f, Y + b.y * e + a.y * f, z + b.z * e + a.z * f); n.push(-.35, .72, .6); c.push(col.r, col.g, col.b); u.push(e * .5 + .5, f * .5); } } }
  const g = new THREE.BufferGeometry(); for (const [k, v, d] of [['position', p, 3], ['normal', n, 3], ['color', c, 3], ['uv', u, 2]]) g.setAttribute(k, new THREE.Float32BufferAttribute(v, d)); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, map: leaf, alphaTest: .5, side: THREE.DoubleSide, fog: false })); m.frustumCulled = false; m.material.color = townU.tint.value;
  const tw = new THREE.Mesh(join(w), toon({ vertexColors: true, fog: false })); tw.frustumCulled = false; boughAt.add(m, tw); camera.add(boughAt); scene3.add(camera);
  wave.push(t => { const d = 1.1, h = Math.tan(camera.fov * Math.PI / 360) * d; boughAt.position.set(-h * camera.aspect, h, -d); boughAt.scale.setScalar(h); boughAt.rotation.z = Math.sin(t * .8) * .012 + Math.sin(t * 1.9) * .006; });
}
