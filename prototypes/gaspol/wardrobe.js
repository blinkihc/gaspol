'use strict';
// Lemari Gaspol: dresses any Gaspol kid from a recipe ("tokoh") and the manifest (manifest.js).
// Load after the game's vendor/three.js, config.js, world.js, kids3d.js, moves.js and skills.js; it uses their clay, faces, wind and joints.
//   await LEMARI.muat(tokoh)            fetch the pieces this character wears
//   dress(kid, tokoh)                   build them on a kid (same joints as buildKid, so every move of the game still fits)
//   LEMARI.pasang({ RAKA: tokoh })      in the game: new Kid({ name: 'RAKA', ... }) now wears the recipe
// Every garment is modelled once at RAKA's size (blender/wardrobe.py). fitTo() below carries it over to the measures in SHEETS.

const LEMARI = {
  dasar: 'lemari/', isi: new Map(), tunggu: new Map(), dandanan: {},
  barang(slot, id) { return id && (MANIFEST.barang.find(b => b.slot === slot && b.id === id) || null); },
  // One file per piece, kept once fetched.
  ambil(file) {
    if (this.isi.has(file)) return Promise.resolve(this.isi.get(file)); if (this.tunggu.has(file)) return this.tunggu.get(file);
    const p = (this.baca ? this.baca(file) : fetch(this.dasar + file + '.json').then(r => { if (!r.ok) throw new Error(file + ' ' + r.status); return r.json(); })).then(j => { const v = j.map(unpackPiece); this.isi.set(file, v); this.tunggu.delete(file); return v; }, e => { this.tunggu.delete(file); throw e; });
    this.tunggu.set(file, p); return p;
  },
  berkas(t) { const f = ['kulit.kepala-' + t.badan, 'kulit.lengan', 'kulit.badan', 'kulit.kaki']; for (const s in t.pakai) { const b = this.barang(s, t.pakai[s] && t.pakai[s].id); if (b) f.push(b.berkas); } return f; },
  muat(t, kabar) { const f = this.berkas(t); let n = 0; return Promise.all(f.map(x => this.ambil(x).then(v => { kabar && kabar(++n, f.length); return v; }))); },
  pasang(d) { this.banyak = true; Object.assign(this.dandanan, d); }, // many kids at once: each keeps faces of its own
};

// ---- Unpacking ------------------------------------------------------------------------------------------------------
const PALET = ['white', 'skin', 'hand', 'hair', 'c1', 'c2', 'c3', 'c4', 'c5', 'lace', 'gelap', 'kaca'];
function unpackPiece(o) {
  const raw = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)).buffer, pos = Float32Array.from(new Int16Array(raw(o.pos)), v => v / 32), n = pos.length / 3, pal = new Uint8Array(raw(o.pal)), bw = Float32Array.from(new Uint8Array(raw(o.bw)));
  for (let i = 0; i < bw.length; i += 4) { const s = bw[i] + bw[i + 1] + bw[i + 2] + bw[i + 3] || 1; for (let j = 0; j < 4; j++) bw[i + j] /= s; }
  return { nama: o.nama, fit: o.fit, garis: o.garis, n, pos, nor: Float32Array.from(new Int8Array(raw(o.nor)), v => v / 127), pal, uv: o.uv ? new Uint16Array(raw(o.uv)) : null, bi: new Uint8Array(raw(o.bi)), bw, flap: o.flap ? Float32Array.from(new Int8Array(raw(o.flap)), v => v / 100) : null, idx: new Uint16Array(raw(o.idx)) };
}

// ---- From RAKA's size to this kid's -----------------------------------------------------------------------------------
const TPL = { LIFT: 48 * Math.PI / 180, ax: 71.4, ay: 622, az: 2.4, fx: 77.3 };
const pwl = (x, a, b) => { if (x <= a[0]) return b[0]; const n = a.length - 1; if (x >= a[n]) return b[n]; let i = 0; while (x > a[i + 1]) i++; return b[i] + (b[i + 1] - b[i]) * (x - a[i]) / (a[i + 1] - a[i]); };
const pwx = (x, a, b) => pwl(x, a, b) + (x < a[0] ? x - a[0] : x > a[a.length - 1] ? x - a[a.length - 1] : 0); // goes on at the same rate past the ends
const spin = (p, px, py, a) => { const c = Math.cos(a), s = Math.sin(a), x = p[0] - px, y = p[1] - py; return [c * x - s * y + px, s * x + c * y + py, p[2]]; };
function fitTo(K, extra = {}) {
  const HEM = K.hemW / 77, DEEP = K.deep / 53, NCK = K.neck / 24, HS = (K.skull - K.chin) / 162, AX = K.shoulder + K.sleeve[0] * .2, AY = K.arm, AZ = K.cz * .3, FX_ = K.shoulder + K.sleeve[0] * .42, big = K.belly || 0, L = TPL.LIFT;
  const badan = p => { const y = p[1], sx = pwl(y, [297, 424, 490, 570, 622, 648, 670], [HEM, HEM, K.waist / 65, K.chest / 67, K.shoulder / 66, (NCK + K.shoulder / 66) / 2, NCK]), sz = pwl(y, [297, 600, 650, 670], [DEEP, DEEP, (DEEP + NCK) / 2, NCK]), bel = big && p[2] > 0 ? big * Math.exp(-(((y - 480) / 46) ** 2)) * Math.min(1, p[2] / 50) : 0;
    return [p[0] * sx, pwx(y, [297, 399, 424, 622, 658, 674], [K.shortHem, K.hip, K.hem, K.arm, K.collar, K.chin]), p[2] * sz + bel]; };
  const armBy = (p, at, th) => { const d = 622 - p[1], t = pwl(d, at, th) * (extra.lebar || 1), e = d > 172 ? K.wrist + (d - 172) * K.limb[2] / 12 : pwx(d, [0, 60, 112, 172], [0, K.sleeve[2], K.elbow, K.wrist]); return [FX_ + (p[0] - 77.3) * t, K.arm - e, AZ + (p[2] - 2.4) * t]; };
  const l0 = K.limb[0] / 19, l1 = K.limb[1] / 17, l2 = K.limb[2] / 12, r0 = K.sleeve[0] / 27, r1 = K.sleeve[1] / 31;
  const side = f => p => { const s = p[0] < 0 ? -1 : 1, q = f([p[0] * s, p[1], p[2]]); q[0] *= s; return q; };
  const lengan = side(p => spin(armBy(p, [40, 112, 172], [l0, l1, l2]), AX, AY, L));
  const baju = side(p => { const a = spin(p, TPL.ax, TPL.ay, -L), w = smooth((622 - a[1] + (a[0] - 74) * .3 + 8) / 48) * smooth((p[0] - 58) / 34), q = badan(p); if (w <= 0) return q; const m = spin(armBy(a, [0, 60, 112, 172], [r0, r1, Math.max(r1 * .97, l1), Math.max(r1 * .85, l2)]), AX, AY, L); return [lerp(q[0], m[0], w), lerp(q[1], m[1], w), lerp(q[2], m[2], w)]; });
  const kaki = side(p => { const y = p[1], cR = pwl(y, [62, 110, 220, 258, 336], [56, 54, 49.5, 47, 44]), cK = pwl(y, [62, 160, 220, 258, 336], [K.shank[0], lerp(K.shank[0], K.calf[0], .65), K.calf[0], (K.thigh[0] + K.calf[0]) / 2, K.thigh[0]]), g = pwl(y, [62, 150, 220, 258, 336], [K.shank[1] / 20, K.calf[1] / 30, K.calf[1] / 30, (K.calf[1] / 30 + K.thigh[1] / 28) / 2, K.thigh[1] / 28]);
    return [cK + (p[0] - cR) * g, pwx(y, [0, 62, 220, 258, 297], [0, K.ankle, K.sock0, K.knee, K.shortHem]), p[2] * g]; });
  const celana = p => { const w = smooth((p[1] - 262) / 66); if (w >= 1) return badan(p); const a = kaki(p); if (w <= 0) return a; const b = badan(p); return [lerp(a[0], b[0], w), lerp(a[1], b[1], w), lerp(a[2], b[2], w)]; };
  const rok = p => { const b = badan(p); return [b[0], p[1] < 297 ? pwx(p[1], [0, 62, 220, 258, 297], [0, K.ankle, K.sock0, K.knee, K.shortHem]) : b[1], b[2]]; };
  const [s0, s1] = K.shoeL, sepatu = side(p => [K.shank[0] + (p[0] - 56) * K.shoeW / 34, p[1] * K.ankle / 62, s0 + (p[2] + 42) / 146 * (s1 - s0)]);
  const kepala = p => [p[0] * K.W / 57, K.chin + (p[1] - 674) * HS, p[2] * K.F / 68];
  return { asli: p => p, badan, baju, lengan, kaki, celana, rok, sepatu, kepala };
}

// ---- Which skin and which layers can be seen ------------------------------------------------------------------------------
const armD = p => { const a = spin([Math.abs(p[0]), p[1], p[2]], TPL.ax, TPL.ay, -TPL.LIFT); return 622 - a[1]; }; // how far down the lifted arm
const onArm = (o, i) => { let w = 0; for (let j = 0; j < 4; j++) { const b = o.bi[i * 4 + j]; if (b >= BONE.armL && b <= BONE.foreR) w += o.bw[i * 4 + j]; } return w; };
function layers(t) { // slot -> { keep(piece, vertex index, point) , drop: Set of piece names, thick }
  const get = s => LEMARI.barang(s, t.pakai[s] && t.pakai[s].id), A = get('atasan'), O = get('luaran'), C = get('bawahan'), S = get('sepatu'), KK = get('kaus'), G = get('tangan'), tut = (b, k, d) => b && b.tutup && b.tutup[k] !== undefined ? b.tutup[k] : d;
  const arm = Math.max(tut(A, 'lengan', 0), tut(O, 'lengan', 0)), hand = tut(G, 'pergelangan', 999), leg = tut(C, 'kaki', 999), low = Math.max(tut(KK, 'betis', 0), tut(S, 'betis', 0)), R = {};
  R.lengan = p => { const d = 622 - p[1]; return d >= arm - 15 && d <= hand; }; R.kaki = p => p[1] <= leg + 15 && p[1] >= low; R.badan = !tut(A, 'badan', true) ? () => true : null;
  const L = O && O.lapis; // what an open or sleeveless outer layer leaves in view of the shirt under it
  R.atasan = !L ? null : (p, o, i) => onArm(o, i) > .5 ? armD(p) > (L.lengan || 0) - 10 : L.belah ? p[2] > 6 && Math.abs(p[0]) < L.belah : L.rompi ? p[1] < 447 || p[1] > 594 || Math.abs(p[0]) > pwl(p[1], [470, 500, 540, 580], [90, 68, 52, 47]) : true;
  R.kaus = leg < 200 ? p => p[1] < leg + 14 : null; R.buangAtasan = new Set(L ? ['pocket', 'saku', ...(L.belah ? ['placket', 'buttons'] : [])] : []); R.buangLuaran = new Set(A && A.tag.includes('tudung') ? ['stand', 'collar'] : []);
  R.tebal = Math.max(tut(A, 'tebal', 0), tut(O, 'tebal', 0)); R.lebar = (O && O.lenganLebar) || (A && A.lenganLebar) || 1; return R;
}

// ---- Colours, faces, cloth --------------------------------------------------------------------------------------------------
const hexOf = c => '#' + c.getHexString(), shadeHex = (h, r, g, b) => { const v = parseInt(h.slice(1), 16), f = (n, k) => Math.round(clamp((v >> n & 255) * k, 0, 255)).toString(16).padStart(2, '0'); return '#' + f(16, r) + f(8, g) + f(0, b); };
const WAJAH = { // choices of the face; numbers in sheet pixels, as in SHEETS
  alis: { tegas: { tilt: .42, t: 5.8, l: 15 }, tebal: { tilt: .2, t: 7.6, l: 17 }, lembut: { tilt: -.1, t: 4.2, l: 12 }, datar: { tilt: .04, t: 5.4, l: 15 }, sangar: { tilt: .55, t: 7.2, l: 15 } },
  mulut: { datar: { w: 12, smile: -1 }, senyum: { w: 15, smile: 4 }, lebar: { w: 24, smile: 9 }, cemberut: { w: 12, smile: -4 } },
  mata: { biasa: [1, 1], besar: [1.1, 1.16], sipit: [1.04, .74] },
};
function measures(t) { // SHEETS of the chosen body with this character's own skin, face and height
  const base = SHEETS[t.badan], w = t.wajah || {}, D = { ...base, base: t.badan, belly: t.badan === 'BIMA' ? 5 : 0, tall: base.tall * (t.tinggi || 1), skin: t.kulit || base.skin }; D.skinD = shadeHex(D.skin, .82, .71, .69);
  const hair = t.pakai.rambut && t.pakai.rambut.warna && t.pakai.rambut.warna[0]; D.hair = w.warnaAlis || hair || base.hair; const [mw, mh] = WAJAH.mata[w.bentukMata] || WAJAH.mata.biasa;
  D.eye = { ...base.eye, w: base.eye.w * mw, h: base.eye.h * mh, iris: w.mata || base.eye.iris, lash: w.bulu ? 1 : 0 }; if (WAJAH.alis[w.alis]) D.brow = { ...base.brow, ...WAJAH.alis[w.alis] }; if (WAJAH.mulut[w.mulut]) D.mouth = { ...base.mouth, ...WAJAH.mulut[w.mulut] }; D.blush = w.pipi ? (w.warnaPipi || '#f07a58') : null;
  D.glove = t.pakai.tangan && t.pakai.tangan.id === 'sarung-tangan' ? 1 : undefined; return D;
}
const HIASAN = { // drawn on the face in sheet pixels, y up
  bintik(x, D) { x.fillStyle = D.skinD + 'b0'; for (const [a, b, r] of [[-41, -17, 1.7], [-34, -21, 1.4], [-46, -23, 1.3], [-38, -26, 1.6], [-30, -15, 1.2], [-5, -17, 1.2], [6, -19, 1.3], [41, -17, 1.6], [34, -22, 1.4], [46, -22, 1.4], [38, -27, 1.5], [30, -15, 1.2]]) { x.beginPath(); x.ellipse(a, D.eyeY + b, r, r, 0, 0, 7); x.fill(); } },
  'plester-hidung'(x, D, c) { plaster(x, 0, D.nose + 3, 0, c); }, 'plester-pipi'(x, D, c) { plaster(x, 39, D.eyeY - 24, .5, c); },
  'coret-tim'(x, D, c) { for (const s of [-1, 1]) for (const [i, k] of [[0, c[0]], [1, c[1]]]) { x.save(); x.translate(s * 40, D.eyeY - 20 - i * 8); x.rotate(s * -.12); x.fillStyle = k; x.beginPath(); x.roundRect(-11, -3, 22, 5.6, 2.4); x.fill(); x.restore(); } },
  'tahi-lalat'(x, D) { x.fillStyle = '#3b2320'; x.beginPath(); x.ellipse(21, D.mouth.y + 5, 1.9, 1.9, 0, 0, 7); x.fill(); },
  kumis(x, D) { x.fillStyle = D.hair; const y = D.mouth.y + 7; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(0, y - 1); x.quadraticCurveTo(s * 9, y + 8, s * 21, y - 3); x.quadraticCurveTo(s * 10, y + 1, 0, y - 4); x.fill(); } },
  lumpur(x, D) { x.fillStyle = '#6b472ccc'; for (const [a, b, r, q] of [[-43, -26, 7, 4], [-36, -30, 4, 3], [36, 27, 8, 4], [44, 22, 4, 3], [12, -46, 6, 3]]) { x.beginPath(); x.ellipse(a, D.eyeY + b, r, q, .4, 0, 7); x.fill(); } },
};
function plaster(x, a, b, r, c) { x.save(); x.translate(a, b); x.rotate(r); x.fillStyle = c[0] || '#ffd6a0'; x.strokeStyle = '#2a1a2e66'; x.lineWidth = .8; x.beginPath(); x.roundRect(-14, -4.6, 28, 9.2, 4); x.fill(); x.stroke(); x.fillStyle = '#ffffff88'; x.fillRect(-5, -4.4, 10, 8.8); x.fillStyle = '#2a1a2e44'; for (const q of [-2.4, 2.4]) for (const v of [-2, 2]) { x.beginPath(); x.ellipse(q, v, .7, .7, 0, 0, 7); x.fill(); } x.restore(); }
function drawFaceOf(D, t, mood) { const tex = drawFace(D, mood), w = t.wajah || {}, x = tex.image.getContext('2d'); for (const h of w.hiasan || []) if (HIASAN[h]) HIASAN[h](x, D, w.warnaHiasan || ['#ffd23f', '#ff5a3c']); return tex; }

// Patterns for the front and back of shirts, sarongs and outer layers. x across, y up, both in sheet pixels; w: half width; b: 1 on the back.
const MOTIF = {
  polos: { nama: 'Polos' },
  garis: { nama: 'Garis tegak', f(x, c, w, y0, h) { x.fillStyle = c; for (let i = -3; i <= 3; i++) x.fillRect(i * w * .3 - w * .07, y0 - 9, w * .14, h + 20); } },
  lorong: { nama: 'Garis melintang', f(x, c, w, y0, h) { x.fillStyle = c; for (let y = y0 + 22; y < y0 + h; y += 52) x.fillRect(-w * 1.2, y, w * 2.4, 24); } },
  dada: { nama: 'Garis dada', f(x, c, w, y0, h) { x.fillStyle = c; x.fillRect(-w * 1.2, y0 + h * .5, w * 2.4, 26); x.fillRect(-w * 1.2, y0 + h * .5 - 14, w * 2.4, 7); } },
  selempang: { nama: 'Selempang', f(x, c, w, y0, h, b) { const s = b ? -1 : 1; x.fillStyle = c; x.beginPath(); x.moveTo(s * w * 1.1, y0 + h * .98); x.lineTo(s * w * .5, y0 + h * 1.1); x.lineTo(-s * w * 1.1, y0 + h * .18); x.lineTo(-s * w * 1.1, y0 - h * .1); x.fill(); } },
  belah: { nama: 'Belah dua', f(x, c, w, y0, h, b) { x.fillStyle = c; b ? x.fillRect(-w * 1.2, y0 - 9, w * 1.2, h + 20) : x.fillRect(0, y0 - 9, w * 1.2, h + 20); } },
  petir: { nama: 'Petir', f(x, c, w, y0, h, b) { const s = b ? -1 : 1, P = [[.12, 1.05], [-.62, .46], [-.1, .46], [-.36, -.06], [.62, .62], [.08, .62], [.56, 1.05]]; x.fillStyle = c; x.beginPath(); P.forEach(([a, v], i) => x[i ? 'lineTo' : 'moveTo'](s * a * w, y0 + v * h)); x.fill(); } },
  kotak: { nama: 'Kotak-kotak', f(x, c, w, y0, h) { x.globalAlpha = .5; x.fillStyle = c; const s = 40; for (let a = -4; a <= 4; a++) x.fillRect(a * s - 9, y0 - 9, 18, h + 20); for (let y = y0; y < y0 + h + 9; y += s) x.fillRect(-w * 1.2, y, w * 2.4, 18); x.globalAlpha = .9; for (let a = -4; a <= 4; a++) x.fillRect(a * s + 18, y0 - 9, 2, h + 20); for (let y = y0; y < y0 + h + 9; y += s) x.fillRect(-w * 1.2, y + 27, w * 2.4, 2); x.globalAlpha = 1; } },
  kawung: { nama: 'Batik kawung', f(x, c, w, y0, h) { const s = 33; x.fillStyle = c; x.strokeStyle = c; for (let i = -4; i <= 4; i++) for (let j = 0; j * s < h + 40; j++) { const a = i * s, b = y0 + j * s; for (const q of [0, 1, 2, 3]) { x.save(); x.translate(a, b); x.rotate(q * Math.PI / 2 + Math.PI / 4); x.beginPath(); x.ellipse(11.5, 0, 9.6, 5.6, 0, 0, 7); x.fill(); x.fillStyle = '#00000055'; x.beginPath(); x.ellipse(11.5, 0, 4.6, 1.1, 0, 0, 7); x.fill(); x.fillStyle = c; x.restore(); } x.beginPath(); x.ellipse(a + s / 2, b + s / 2, 2, 2, 0, 0, 7); x.fill(); } } },
  parang: { nama: 'Batik parang', f(x, c, w, y0, h) { x.save(); x.beginPath(); x.rect(-w * 1.2, y0 - 9, w * 2.4, h + 20); x.clip(); x.translate(0, y0 + h / 2); x.rotate(.78); x.fillStyle = c; for (let i = -7; i <= 7; i++) { x.fillRect(-w * 3, i * 34 - 3, w * 6, 3.4); for (let j = -11; j <= 11; j++) { x.beginPath(); x.ellipse(j * 21, i * 34 + 16, 11, 6.4, .75, 0, 7); x.fill(); } } x.restore(); } },
  polkadot: { nama: 'Polkadot', f(x, c, w, y0, h) { x.fillStyle = c; for (let j = 0; j * 26 < h + 30; j++) for (let i = -4; i <= 4; i++) { x.beginPath(); x.ellipse(i * 30 + (j % 2) * 15, y0 + j * 26, 7, 7, 0, 0, 7); x.fill(); } } },
};
const BIDANG = { atasan: 0, bawahan: 512, luaran: 1024 }, CREASE = '#d3c4cd';
function drawClothOf(t, only) { // three bands: shirt, bottoms, outer layer; fronts on the left, backs on the right
  const c = document.createElement('canvas'); c.width = 1024; c.height = 1536; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 1024, 1536); x.lineCap = x.lineJoin = 'round';
  for (const slot in BIDANG) {
    const u = t.pakai[slot], b = LEMARI.barang(slot, u && u.id); if (!b || !b.kain || (only && only !== slot)) continue; const [y0, h, wd] = b.kain, C = warnaOf(b, u), oy = BIDANG[slot], m = MOTIF[u.motif || b.motif || 'polos'] || MOTIF.polos, mc = u.warnaMotif || C.c2 || '#ffffff', HM = 424;
    for (const back of [0, 1]) {
      x.save(); x.beginPath(); x.rect(back * 512, oy, 512, 512); x.clip(); x.fillStyle = C.c1; x.fillRect(back * 512, oy, 512, 512); x.translate(back * 512 + 256, oy + 512); x.scale(500 / (2 * wd), -512 / h); x.translate(0, -y0);
      if (m.f) m.f(x, mc, wd, y0, h, back);
      const no = u.nomor === undefined || u.nomor === null ? '' : String(u.nomor); // number and name, written the right way up
      if (b.nomor && (no !== '' || (u.punggung && back))) { const put = (s, a, y, size, fit) => { x.save(); x.translate(a, y); x.scale(1, -1); x.font = `${size}px Bangers, Impact, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; const k = Math.min(1, fit / Math.max(1, x.measureText(s).width)); x.scale(k, 1); x.lineWidth = size * .13; x.strokeStyle = '#2a1a2e'; x.strokeText(s, 0, 0); x.fillStyle = u.warnaNomor || mc; x.fillText(s, 0, 0); x.restore(); };
        const top = b.nomor; if (back) { if (no !== '') put(no, 0, top - 62, 104, 104); if (u.punggung) put(String(t.nama || '').toUpperCase().slice(0, 12), 0, top + 4, 25, 100); } else if (no !== '') put(no, b.nomorDepan ? b.nomorDepan[0] : 31, b.nomorDepan ? b.nomorDepan[1] : 578, b.nomorDepan ? b.nomorDepan[2] : 27, 60); }
      x.globalCompositeOperation = 'multiply'; const S = CREASE, crease = (a, q, w) => { const [X0, Y0, X1, Y1] = a, [bx, by] = q; x.beginPath(); x.moveTo(X0, Y0); x.quadraticCurveTo(bx, by, X1, Y1); x.quadraticCurveTo(bx + w * .35, by - w * 1.5, X0, Y0); x.fillStyle = S; x.fill(); }, thin = (w, ...p) => { x.beginPath(); x.moveTo(p[0], p[1]); x.quadraticCurveTo(...p.slice(2)); x.lineWidth = w; x.strokeStyle = S; x.stroke(); };
      if (slot !== 'bawahan') { const H = HM; if (!back) { crease([-70, H + 74, -20, H + 40], [-52, H + 50], 11); crease([-68, H + 48, -34, H + 26], [-54, H + 34], 7); crease([66, H + 82, 14, H + 26], [48, H + 42], 13); crease([68, H + 50, 38, H + 22], [58, H + 32], 7); crease([-62, H + 146, -36, H + 116], [-54, H + 128], 7); crease([62, H + 152, 34, H + 128], [52, H + 134], 8); }
        else { crease([-58, H + 142, 6, H + 74], [-20, H + 96], 13); crease([66, H + 66, 14, H + 30], [44, H + 40], 11); crease([-66, H + 62, -30, H + 30], [-52, H + 40], 9); crease([62, H + 100, 36, H + 78], [54, H + 84], 7); }
        for (const s of [-1, 1]) thin(1.3, s * 47, H + 232, s * 60, H + 190, s * 64, H + 146); if (b.jahit) thin(1.6, -120, b.jahit, 0, b.jahit - 1, 120, b.jahit); }
      else { const g = 297; crease([8, g + 88, 40, g + 30], [14, g + 56], 9); crease([-8, g + 88, -40, g + 30], [-14, g + 56], 9); crease([14, g + 100, 58, g + 84], [36, g + 86], 6); crease([-14, g + 100, -58, g + 84], [-36, g + 86], 6); if (back) { crease([70, g + 60, 40, g + 22], [60, g + 36], 8); crease([-70, g + 60, -40, g + 22], [-60, g + 36], 8); } if (b.id !== 'sarung' && b.id !== 'rok') thin(1.5, 0, g + 130, 1, g + 100, 0, g + 74); if (b.jahit) thin(1.4, -110, b.jahit, 0, b.jahit - 1, 110, b.jahit); }
      x.restore();
    }
  }
  x.fillStyle = '#fff'; x.fillRect(1024 - 20, 1536 - 20, 20, 20); const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; return tex;
}
function warnaOf(b, u) { const o = {}; b.warna.forEach((w, i) => { o[w.untuk] = (u && u.warna && u.warna[i]) || w.awal; }); return o; }

// ---- One geometry out of all the pieces ----------------------------------------------------------------------------------------
function squash(h) { // hair under a hat or band is pressed inside it, and flares out again below. h: { y, k, c, r, pita }
  return p => { const e = p[1] - (h.y + h.k * p[2]), out = h.pita ? Math.max(0, Math.abs(e) - h.pita) : Math.max(0, -e), q = [p[0] - h.c[0], p[1] - h.c[1], p[2] - h.c[2]], n = Math.hypot(q[0] / h.r[0], q[1] / h.r[1], q[2] / h.r[2]), lim = 1 + out * (h.pita ? .02 : .013); if (n > lim) for (let a = 0; a < 3; a++) p[a] = h.c[a] + q[a] / n * lim; return clamp(1 - out / 14, 0, 1); };
}
class Tailor { // gathers pieces, fitted, coloured and tied to the joints
  constructor(D, U) { this.D = D; this.U = U; this.fits = fitTo(D); this.pos = []; this.nor = []; this.col = []; this.uv = []; this.bi = []; this.bw = []; this.flap = []; this.idx = []; this.soft = []; this.spans = []; }
  add(o, slot, colours, opt = {}) { // opt: keep(point, piece, i), press, thick, wide, mirror
    const D = this.D, F = opt.wide && opt.wide !== 1 ? fitTo(D, { lebar: opt.wide }) : this.fits, f = F[o.fit] || F.asli, base = this.pos.length / 3, map = new Int32Array(o.n).fill(-1), P = [0, 0, 0], c = new C3(), flat = o.fit === 'asli', see = new Uint8Array(o.n), pt = i => [o.pos[i * 3], o.pos[i * 3 + 1], o.pos[i * 3 + 2]];
    if (opt.keep) for (let i = 0; i < o.n; i++) see[i] = opt.keep(pt(i), o, i) ? 1 : 0; else see.fill(1);
    const place = p => { const lipit = o.nama === 'under' ? [340, .24] : /skirt|sarong/.test(o.nama) ? [396, .1] : [404, .09]; if (slot === 'bawahan' && p[1] > lipit[0]) { const k = 1 - lipit[1] * smooth((p[1] - lipit[0]) / 24); p = [p[0] * k, p[1], 5 + (p[2] - 5) * k]; } /* tucked in under the shirt */ if (opt.thick && o.fit === 'baju') { const l = Math.hypot(p[0] / 66, p[2] / 50) || 1, k = opt.thick * smooth((668 - p[1]) / 22); p = [p[0] + p[0] / 66 / l * k, p[1], p[2] + p[2] / 50 / l * k]; } return f(p); };
    const put = i => { if (map[i] >= 0) return map[i]; let p = pt(i), press = 0; if (opt.press) press = opt.press(p, i, o); const y_ = opt.turned ? -1 : 1; let n = [o.nor[i * 3] * y_, o.nor[i * 3 + 1], o.nor[i * 3 + 2] * y_]; const q = place(p);
      if (!flat) { // the normal goes along: two short steps on the surface, fitted, then crossed
        const a = Math.abs(n[1]) < .8 ? [n[2], 0, -n[0]] : [0, -n[2], n[1]], la = Math.hypot(...a) || 1, t = a.map(v => v / la), b = [n[1] * t[2] - n[2] * t[1], n[2] * t[0] - n[0] * t[2], n[0] * t[1] - n[1] * t[0]], q1 = place([p[0] + t[0], p[1] + t[1], p[2] + t[2]]), q2 = place([p[0] + b[0], p[1] + b[1], p[2] + b[2]]), u = [q1[0] - q[0], q1[1] - q[1], q1[2] - q[2]], v = [q2[0] - q[0], q2[1] - q[1], q2[2] - q[2]], m = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...m); if (l > 1e-6) n = m.map(k => k / l); }
      const s = opt.mirror ? -1 : 1, U = this.U; this.pos.push(q[0] * U * s, q[1] * U, q[2] * U); this.nor.push(n[0] * s, n[1], n[2]);
      const pi = o.pal[i * 2], sh = o.pal[i * 2 + 1] / 255; let u = .998, v = .002, pic = false; if (o.uv) { const a = o.uv[i * 2], b = o.uv[i * 2 + 1]; pic = !(a > 65300 && b < 300); if (pic || flat) { u = a / 65535; v = b / 65535; } }
      c.set(pic && !flat ? '#ffffff' : colours[PALET[pi]] || '#ffffff'); this.col.push(c.r * sh ** .85, c.g * sh, c.b * sh ** .9); this.uv.push(u, v); this.flap.push((o.flap ? o.flap[i] : 0) * (1 - press));
      for (let j = 0; j < 4; j++) { let b = o.bi[i * 4 + j], w = o.bw[i * 4 + j]; if (press > .5 && b === BONE.tail) b = BONE.head; if (opt.mirror) b = MIRROR[b] ?? b; this.bi.push(b); this.bw.push(w); } return map[i] = this.pos.length / 3 - 1; };
    const HOL = opt.hollow, inner = HOL ? i => { const p = pt(i), n = [o.nor[i * 3], o.nor[i * 3 + 1], o.nor[i * 3 + 2]], s = p[0] < 0 ? -1 : 1; let v; // the lining: seen, but never outlined, or its ink shows through a deep bend
      if (o.fit === 'baju' && onArm(o, i) > .55) { const a = spin([p[0] * s, p[1], p[2]], TPL.ax, TPL.ay, -TPL.LIFT), m = spin([n[0] * s, n[1], n[2]], 0, 0, -TPL.LIFT); v = m[0] * (a[0] - 77.3) + m[2] * (a[2] - 2.4); } else if (o.fit === 'celana' && p[1] < 340) v = n[0] * (p[0] - s * pwl(p[1], [80, 220, 340], [55, 49, 45])) + n[2] * p[2]; else if (o.fit === 'badan' && slot === 'bawahan' && p[1] < 345 && o.nama !== 'skirt') v = n[0] * (p[0] - s * 47) + n[2] * (p[2] - 5); else v = n[0] * p[0] + n[2] * (p[2] - 4); return v < -4; } : null, lining = [];
    const from = this.idx.length; for (let k = 0; k < o.idx.length; k += 3) { const [a, b, d] = [o.idx[k], o.idx[k + 1], o.idx[k + 2]]; if (!(see[a] || see[b] || see[d])) continue; const A = put(a), B_ = put(b), D_ = put(d), to = inner && inner(a) + inner(b) + inner(d) > 1 ? lining : this.idx; opt.mirror ? to.push(A, D_, B_) : to.push(A, B_, D_); }
    this.spans.push({ slot, nama: o.nama, from, to: this.idx.length, garis: o.garis }); if (lining.length) { const f0 = this.idx.length; for (const v of lining) this.idx.push(v); this.spans.push({ slot, nama: o.nama, from: f0, to: this.idx.length, garis: 0 }); } return this;
  }
  meshes() { // [shape, its outline]
    const F = THREE.Float32BufferAttribute, g = new THREE.BufferGeometry(), set = (n, a, s) => g.setAttribute(n, new F(a, s)); set('position', this.pos, 3); set('normal', this.nor, 3); set('color', this.col, 3); set('uv', this.uv, 2); set('skinWeight', this.bw, 4); set('flap', this.flap, 1); g.setAttribute('skinIndex', new THREE.Uint8BufferAttribute(this.bi, 4)); g.setIndex(this.idx);
    const l = new THREE.BufferGeometry(), li = []; for (const n of ['position', 'normal', 'skinIndex', 'skinWeight', 'flap']) l.setAttribute(n, g.attributes[n]); for (const s of this.spans) if (s.garis) for (let i = s.from; i < s.to; i++) li.push(this.idx[i]); l.setIndex(li); return [g, l];
  }
}
const MIRROR = { [BONE.armL]: BONE.armR, [BONE.foreL]: BONE.foreR, [BONE.armR]: BONE.armL, [BONE.foreR]: BONE.foreL };
// The kids' own material, with rim light and wind, from kids3d.js.
function kidMaterial(kid, opts) {
  const m = new THREE.MeshToonMaterial({ gradientMap: kidRamp, ...opts }); m.customProgramCacheKey = () => 'kid'; m.onBeforeCompile = s => { blown(s, kid); s.uniforms.rimC = rimU; s.uniforms.rimK = rimK; s.fragmentShader = 'uniform vec3 rimC; uniform float rimK;\n' + s.fragmentShader.replace('#include <opaque_fragment>',
    'float fv = dot(normalize(vViewPosition), normalize(normal)); outgoingLight += (diffuseColor.rgb * 0.9 + vec3(0.42, 0.15, 0.05)) * rimC * rimK * smoothstep(0.66, 0.74, 1.0 - fv) * smoothstep(0.0, 0.06, fv) * clamp(normal.y * 0.8 + 0.35, 0.0, 1.0);\n#include <opaque_fragment>'); }; return m;
}
const FEEL = ['calm', 'blink', 'happy', 'effort', 'sad', 'smug', 'melet'];

// Everything worn, as pieces in the tailor's hands. Used by dress() and for the shop pictures.
function sew(t, D, U) {
  const R = layers(t), hat = LEMARI.barang('topi', t.pakai.topi && t.pakai.topi.id), press = hat && hat.tekan ? squash(hat.tekan) : null, skin = { skin: D.skin, hand: D.skin, white: '#ffffff' }, body = new Tailor(D, U), head = new Tailor(D, U), held = new Tailor(D, U), get = f => LEMARI.isi.get(f) || [];
  for (const o of get('kulit.kepala-' + t.badan)) head.add(o, 'kulit', { white: '#ffffff' });
  for (const o of get('kulit.lengan')) body.add(o, 'tangan', skin, { keep: R.lengan }); for (const o of get('kulit.kaki')) body.add(o, 'kaki', skin, { keep: R.kaki }); if (R.badan) for (const o of get('kulit.badan')) body.add(o, 'badan', skin, { keep: R.badan });
  for (const slot of MANIFEST.slot.map(s => s.id)) {
    const u = t.pakai[slot], b = LEMARI.barang(slot, u && u.id); if (!b) continue; const C = { ...skin, lace: '#fffaf0', gelap: '#1b1622', kaca: '#1d1a2b', ...warnaOf(b, u) }; if (C.hair === undefined) C.hair = D.hair;
    if (slot === 'sepatu') { const k = t.pakai.kaus, kb = LEMARI.barang('kaus', k && k.id); if (kb) C.skin = warnaOf(kb, k).c1; } // socks inside sandals
    for (const o of get(b.berkas)) { if ((slot === 'atasan' && R.buangAtasan.has(o.nama)) || (slot === 'luaran' && R.buangLuaran.has(o.nama))) continue;
      if (slot === 'pegangan') { held.add(o, slot, C, { mirror: true }); continue; }
      const opt = { hollow: slot === 'atasan' || slot === 'luaran' || slot === 'bawahan' }; if (slot === 'atasan' && R.atasan && !['hood', 'cords', 'collar', 'lapel'].includes(o.nama)) opt.keep = R.atasan; if (slot === 'kaus' && R.kaus) opt.keep = R.kaus; if (slot === 'leher' || slot === 'tas') opt.thick = R.tebal; if (b.ikutLengan) opt.wide = R.lebar;
      if (slot === 'rambut' && press) { opt.press = press; if (!hat.tekan.pita) opt.keep = p => p[1] - (hat.tekan.y + hat.tekan.k * p[2]) < 16; }
      if (b.putar) { opt.turned = true; opt.press = p => { p[1] -= 2 * b.tekan.k * Math.min(82, p[2] + 9) * (1 - smooth((p[1] - 772) / 46)); p[0] = -p[0]; p[2] = -18 - p[2]; return 0; }; } // worn back to front, the rim still low behind
      body.add(o, slot, C, opt); }
  }
  return { head, body, held };
}

function dress(kid, t) {
  const D = measures(t), U = D.tall / D.px, J = kid.J = {}, bones = [], at = {}, mk = (n, parent, x, y, z) => { const b = new THREE.Bone(), p = at[parent] || [0, 0, 0]; b.position.set((x - p[0]) * U, (y - p[1]) * U, (z - p[2]) * U); (parent ? J[parent] : kid.root).add(b); J[n] = b; at[n] = [x, y, z]; bones[BONE[n]] = b; };
  mk('body', '', 0, D.hip, 0); mk('chest', 'body', 0, lerp(D.hem, D.collar, .3), 0); mk('head', 'chest', 0, D.collar + 8, -2);
  for (const [n, s] of [['L', 1], ['R', -1]]) { mk('arm' + n, 'chest', s * (D.shoulder + D.sleeve[0] * .2), D.arm, D.cz * .3); mk('fore' + n, 'arm' + n, s * (D.shoulder + D.sleeve[0] * .42), D.arm - D.elbow, D.cz * .3); mk('leg' + n, 'body', s * D.thigh[0], D.hip, 0); mk('shin' + n, 'leg' + n, s * (D.thigh[0] + D.calf[0]) / 2, D.knee, 0); mk('foot' + n, 'shin' + n, s * D.shank[0], D.ankle, 0); }
  const hair = LEMARI.barang('rambut', t.pakai.rambut && t.pakai.rambut.id), tl = (hair && hair.ekor) || [0, 838, -45]; mk('tail', 'head', ...fitTo(D).kepala(tl)); if (!(hair && hair.ekor)) J.tail = null;
  kid.body = J.torso = J.body; kid.hip = D.hip * U; kid.L1 = (D.hip - D.knee) * U; kid.L2 = D.knee * U; kid.ank = D.ankle * U; kid.belly = (D.deep + D.cz) * U; kid.grip = (D.wrist - D.elbow + 17 * D.limb[2] / 12 * (D.glove ? 1.5 : 1.12)) * U; kid.hipX = D.thigh[0] * U; kid.shoulderY = D.collar * U; wear(kid);
  const key = JSON.stringify([t.badan, t.kulit, D.hair, t.wajah]), L = LEMARI; // faces are kept while nothing about the face changes
  if (L.ringkas) { const calm = drawFaceOf(D, t, 'calm'); kid.faces = {}; for (const m of FEEL) kid.faces[m] = calm; kid.ownFaces = true; } else if (L.muka && L.muka.key === key) kid.faces = L.muka.faces; else { if (L.muka) for (const m of FEEL) L.muka.faces[m].dispose(); const faces = {}; for (const m of FEEL) faces[m] = drawFaceOf(D, t, m); L.muka = { key, faces }; kid.faces = faces; } const made = sew(t, D, U), face = kid.faceMat = kidMaterial(kid, { map: kid.faces.calm }), cloth = kidMaterial(kid, { map: drawClothOf(t), vertexColors: true }), sk = new THREE.Skeleton(bones), all = []; kid.cloth = cloth; kid.parts = { spans: made.body.spans };
  const pair = (T, m, clean) => { const [g, l] = T.meshes(), a = new THREE.SkinnedMesh(g, m), b = new THREE.SkinnedMesh(l, blownInk(kid, .0085)); a.castShadow = true; a.receiveShadow = !clean; a.frustumCulled = b.frustumCulled = false; kid.root.add(a, b); all.push(a, b); return [a, b]; };
  kid.meshHead = pair(made.head, face, true); kid.meshBody = pair(made.body, cloth); kid.held = made.held.idx.length ? pair(made.held, cloth) : null; kid.heldId = t.pakai.pegangan && t.pakai.pegangan.id;
  const lift = TPL.LIFT; J.armL.rotation.z = lift; J.armR.rotation.z = -lift; kid.root.updateMatrixWorld(true); sk.calculateInverses(); for (const m of all) m.bind(sk, m.matrixWorld); J.armL.rotation.z = J.armR.rotation.z = 0; J.head.scale.setScalar(D.head); kid.tokoh = t; return kid;
}
function undress(kid) { // free what one character used on the graphics card
  const drop = []; kid.root.traverse(o => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); if (o.skeleton) o.skeleton.dispose(); drop.push(o); } }); if (kid.ownFaces || kid.root.userData.inGame) for (const n in kid.faces) kid.faces[n].dispose(); if (kid.cloth && kid.cloth.map) kid.cloth.map.dispose(); kid.root.clear();
}

// ---- In the game ----------------------------------------------------------------------------------------------------------------
{ const plain = buildKid; buildKid = function (kid, name) { const t = LEMARI.dandanan[name]; if (!t) return plain(kid, name); if (LEMARI.banyak) LEMARI.muka = null; return dress(kid, t); }; }
// A held thing is carried with the elbow bent, and put away for moves that need the hands or turn the kid over.
const HELD_IN = new Set(['run', 'cheer', 'dadah', 'siu', 'plane', 'protes', 'sad']);
{ const act = Kid.prototype.act, gait = Kid.prototype.gait; Kid.prototype.act = function (anim, ...a) { if (this.held) { const on = HELD_IN.has(anim); for (const m of this.held) m.visible = on; } return act.call(this, anim, ...a); };
  Kid.prototype.gait = function (M, dt) { gait.call(this, M, dt); if (this.held && this.mode === 'run' && this.held[0].visible) { const s = Math.sin((this.st || 0) * Math.PI * 2), k = Math.min(1, Math.hypot(M.vf || 0, M.vs || 0) / 4), up = this.heldId === 'bendera' ? 1 : 0; this.J.armR.rotation.set(-(8 + 16 * up + 10 * s * k) * RAD, 0, -(10 + 8 * up) * RAD, 'ZXY'); this.J.foreR.rotation.set(-(82 + 6 * s * k) * RAD, 0, 0); } }; }

// Is the manifest sound? Returns a list of what is wrong, empty when all is well.
function periksaManifest(M = MANIFEST) {
  const salah = [], slot = new Set(M.slot.map(s => s.id)), lihat = new Set(); for (const b of M.barang) { const n = b.slot + '/' + b.id; if (lihat.has(n)) salah.push(n + ': id dobel'); lihat.add(n); if (!slot.has(b.slot)) salah.push(n + ': slot tidak dikenal'); if (!b.nama) salah.push(n + ': belum ada nama'); if (!b.berkas) salah.push(n + ': belum ada berkas'); if (!Array.isArray(b.tag) || !b.tag.length) salah.push(n + ': belum ada tag'); for (const g of b.tag || []) if (!M.tag[g]) salah.push(n + ': tag "' + g + '" belum terdaftar'); for (const w of b.warna || []) if (!PALET.includes(w.untuk) || !/^#[0-9a-f]{6}$/i.test(w.awal)) salah.push(n + ': warna ' + w.untuk + ' keliru'); if (b.motif && !MOTIF[b.motif]) salah.push(n + ': motif tidak dikenal'); }
  for (const p of M.paket || []) for (const s in p.pakai) if (p.pakai[s] && !M.barang.some(b => b.slot === s && b.id === p.pakai[s].id)) salah.push('paket ' + p.nama + ': ' + s + '/' + p.pakai[s].id + ' tidak ada'); return salah;
}

// ---- Data from outside: a save, a paste, another page --------------------------------------------------------------------
const pakaiAwal = b => { const u = { id: b.id, warna: b.warna.map(w => w.awal) }; if (b.motif) u.motif = b.motif; return u; };
LEMARI.rapikan = function (t) { // any data that comes in (a save, an import) becomes a character we can draw, or an error that says why
  if (!t || typeof t !== 'object' || !t.pakai || typeof t.pakai !== 'object') throw new Error('Datanya bukan tokoh Gaspol.'); const hex = (v, d) => /^#[0-9a-f]{6}$/i.test(v) ? v.toLowerCase() : d, pick = (v, o, d) => Object.prototype.hasOwnProperty.call(o, v) ? v : d, w = t.wajah && typeof t.wajah === 'object' ? t.wajah : {}, badan = ['RAKA', 'SARI', 'BIMA', 'LULU'].includes(t.badan) ? t.badan : 'RAKA';
  const n = { versi: 1, nama: String(t.nama || 'Tanpa nama').slice(0, 24), badan, tinggi: clamp(+t.tinggi || 1, .85, 1.15), kulit: hex(t.kulit, SHEETS[badan].skin), wajah: { mata: hex(w.mata, '#3a2a22'), bentukMata: pick(w.bentukMata, WAJAH.mata, 'biasa'), alis: pick(w.alis, WAJAH.alis, 'tegas'), mulut: pick(w.mulut, WAJAH.mulut, 'datar'), bulu: !!w.bulu, pipi: !!w.pipi, warnaPipi: hex(w.warnaPipi, '#f07a58'), hiasan: (Array.isArray(w.hiasan) ? w.hiasan : []).filter(h => Object.prototype.hasOwnProperty.call(HIASAN, h)).slice(0, 8), warnaHiasan: (Array.isArray(w.warnaHiasan) ? w.warnaHiasan : []).slice(0, 2).map((v, i) => hex(v, ['#ffd23f', '#ff5a3c'][i])) }, pakai: {} };
  while (n.wajah.warnaHiasan.length < 2) n.wajah.warnaHiasan.push(['#ffd23f', '#ff5a3c'][n.wajah.warnaHiasan.length]); if (w.warnaAlis) n.wajah.warnaAlis = hex(w.warnaAlis, '#33272a');
  for (const s of MANIFEST.slot) { const u = t.pakai[s.id], b = u && LEMARI.barang(s.id, u.id); if (!b) { if (s.wajib) n.pakai[s.id] = pakaiAwal(MANIFEST.barang.find(q => q.slot === s.id)); continue; } const v = { id: b.id, warna: b.warna.map((q, i) => hex(u.warna && u.warna[i], q.awal)) }; if (b.kain) v.motif = pick(u.motif, MOTIF, b.motif || 'polos'); if (u.warnaMotif) v.warnaMotif = hex(u.warnaMotif, '#ffffff'); if (b.nomor) { if (u.nomor !== undefined && u.nomor !== null && u.nomor !== '' && Number.isFinite(+u.nomor)) v.nomor = clamp(Math.round(+u.nomor), 0, 99); if (u.punggung) v.punggung = true; if (u.warnaNomor) v.warnaNomor = hex(u.warnaNomor, '#ffffff'); } n.pakai[s.id] = v; }
  return n;
};
