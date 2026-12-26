'use strict';
// Panggung: the corner of the park where a kid tries things on, the moves that can be played, and the shop pictures.
// Uses the game's own Kid, PLAY, DRIBBLE and VOLLEY, so what moves here is what moves in the match.
const PANGGUNG = (() => {
  const kanvas = document.getElementById('gl'), R = new THREE.WebGLRenderer({ canvas: kanvas, antialias: true, alpha: true, powerPreference: 'high-performance' }); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap;
  const S = new THREE.Scene(), cam = new THREE.PerspectiveCamera(24, 1, .1, 80), putar = new THREE.Group(); S.add(putar); rimU.value.set(0xfff0c8);
  const cahaya = (scene, bayang) => { const h = new THREE.HemisphereLight(0xdff0ff, 0xa9b87a, 1.35), s = new THREE.DirectionalLight(0xffedc4, 2.7); s.position.set(-4.5, 8.5, 7); if (bayang) { s.castShadow = true; s.shadow.mapSize.set(1024, 1024); s.shadow.normalBias = .03; s.shadow.bias = -.0006; Object.assign(s.shadow.camera, { left: -4.2, right: 4.2, top: 4, bottom: -3.4, near: 1, far: 24 }); } scene.add(h, s, s.target); };
  cahaya(S, true);

  // ---- The place: grass, chalk, the painted town out of focus, coloured boards, and washing on the line --------------------------
  const gambar = async (f, pakai) => { try { const b = await createImageBitmap(await (await fetch('latar/' + f)).blob()), c = document.createElement('canvas'); c.width = b.width; c.height = b.height; c.getContext('2d').drawImage(b, 0, 0); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; pakai(t); } catch (e) { console.warn('latar', f, e); } };
  S.background = new C3(0x3d8fe2);
  const kota = new THREE.Mesh(new THREE.PlaneGeometry(29, 29 * 600 / 1400), new THREE.MeshBasicMaterial({ color: 0xbfd9ee })); kota.position.set(1.5, 4.7, -10); S.add(kota); gambar('taman.webp', t => { kota.material.map = t; kota.material.color.set(0xffffff); kota.material.needsUpdate = true; });
  const kapur = (() => { const c = document.createElement('canvas'); c.width = c.height = 1024; const x = c.getContext('2d'); x.clearRect(0, 0, 1024, 1024); x.strokeStyle = '#f7f3df'; x.lineWidth = 15; x.beginPath(); x.arc(512, 512, 250, 0, 7); x.stroke(); x.fillStyle = '#f7f3df'; x.beginPath(); x.arc(512, 512, 15, 0, 7); x.fill(); x.fillRect(0, 505, 1024, 15); x.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 2600; i++) { x.fillStyle = `rgba(0,0,0,${fr(.2, .7)})`; x.fillRect(fr(0, 1024), fr(0, 1024), fr(1, 3), fr(3, 11)); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; })();
  const rumput = new THREE.Mesh(new THREE.PlaneGeometry(26, 15), new THREE.MeshToonMaterial({ color: 0x79b53c, gradientMap: ramp })); rumput.rotation.x = -Math.PI / 2; rumput.position.z = 1; rumput.receiveShadow = true; S.add(rumput); gambar('rumput.webp', t => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(7, 4); t.anisotropy = 8; rumput.material.map = t; rumput.material.color.set(0xffffff); rumput.material.needsUpdate = true; });
  const garis = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 6.4), new THREE.MeshToonMaterial({ map: kapur, transparent: true, gradientMap: ramp, polygonOffset: true, polygonOffsetFactor: -2 })); garis.rotation.x = -Math.PI / 2; garis.position.y = .004; garis.receiveShadow = true; S.add(garis);
  const papan = [], WP = [0xff5a3c, 0xffd23f, 0x35c4a6, 0xfff3dc, 0x5b8fe0]; for (let i = -6; i <= 6; i++) papan.push(part(G.box, WP[(i + 60) % 5], i * 1.72, .42, -5.6, 0, 0, 0, 1.66, .72, .09), part(G.cyl, 0x7b4a2d, i * 1.72 - .86, .46, -5.55, 0, 0, 0, .06, .96, .06)); const Mp = mesh(papan, sceneMat, ink(.022), false); S.add(Mp);
  const tiang = []; for (const x of [-3.3, 3.3]) tiang.push(part(G.cyl, 0x9a6a3c, x, 1.34, -2.7, 0, 0, 0, .055, 2.68, .055), part(G.cyl, 0x9a6a3c, x, 2.54, -2.7, 0, 0, Math.PI / 2, .04, .6, .04)); S.add(mesh(tiang, sceneMat, ink(.016)));
  const tali = x => 2.4 - .22 * (1 - (x / 3.3) ** 2), kurva = new THREE.CatmullRomCurve3(Array.from({ length: 13 }, (_, i) => { const x = -3.3 + i * .55; return new V3(x, tali(x), -2.7); })); S.add(new THREE.Mesh(new THREE.TubeGeometry(kurva, 40, .014, 5), new THREE.MeshBasicMaterial({ color: 0x3a2a3e })));
  ballMesh.scale.setScalar(.78); ballMesh.position.set(1.02, .21, .1); ballMesh.castShadow = true; S.add(ballMesh);
  const cucian = []; // real pieces from the wardrobe, pegged out to dry
  async function jemur() {
    for (const [x, slot, id, warna, motif, ry] of [[-1.5, 'atasan', 'jersey', ['#14b8b0', '#f4fff8'], 'garis', .12], [1.55, 'atasan', 'jersey', ['#ffd23f', '#4a2f63'], 'dada', -.1], [-2.75, 'atasan', 'singlet', ['#fff3dc', '#ff5a3c'], 'polos', .2], [2.8, 'atasan', 'kaos', ['#ff8fb0', '#fff3dc'], 'polkadot', -.18]]) {
      const u = { id, warna, motif }, b = LEMARI.barang(slot, id); await LEMARI.ambil(b.berkas); const g = barangMesh(slot, u, 1.2), top = 2.02 * 1.2 * 668 / 877; g.position.y = -2.02; const p = new THREE.Group(); p.add(g); p.position.set(x, tali(x), -2.7); p.rotation.y = ry; for (const s of [-1, 1]) { const peg = new THREE.Mesh(G.box, new THREE.MeshToonMaterial({ color: 0xffd23f, gradientMap: ramp })); peg.scale.set(.03, .11, .05); peg.position.set(s * .16, -.02, 0); p.add(peg); } g.traverse(o => { if (o.isMesh) o.castShadow = true; }); S.add(p); cucian.push(p);
    }
  }

  // ---- One piece on its own ---------------------------------------------------------------------------------------------------------
  const diam = { air: { value: new V3() }, airT: { value: 0 } };
  function barangMesh(slot, u, skala = 1, kepala = false) {
    const t = { badan: 'RAKA', nama: '', kulit: '#ea9c69', wajah: {}, pakai: { [slot]: u } }, D = measures(t), U = D.tall / D.px * 1.26 * skala, b = LEMARI.barang(slot, u.id), T = new Tailor(D, U), g = new THREE.Group(), C = { skin: D.skin, hand: D.skin, white: '#ffffff', lace: '#fffaf0', gelap: '#1b1622', kaca: '#1d1a2b', ...warnaOf(b, u) }, kain = BIDANG[slot] !== undefined && b.kain ? drawClothOf(t, slot) : null;
    for (const o of LEMARI.isi.get(b.berkas)) T.add(o, slot, C, { hollow: BIDANG[slot] !== undefined, ...(b.putar ? { turned: true, press: p => { p[1] -= 2 * b.tekan.k * Math.min(82, p[2] + 9) * (1 - smooth((p[1] - 772) / 46)); p[0] = -p[0]; p[2] = -18 - p[2]; return 0; } } : {}) });
    const [a, l] = T.meshes(); g.add(new THREE.Mesh(a, kidMaterial(diam, { map: kain, vertexColors: true })), new THREE.Mesh(l, blownInk(diam, .0085)));
    if (kepala && LEMARI.isi.get('kulit.kepala-RAKA')) { const H = new Tailor(D, U); for (const o of LEMARI.isi.get('kulit.kepala-RAKA')) H.add(o, 'kulit', { white: '#ffffff' }); const [ha, hl] = H.meshes(); g.add(new THREE.Mesh(ha, kidMaterial(diam, { map: drawFaceOf(D, t, 'calm') })), new THREE.Mesh(hl, blownInk(diam, .0085))); }
    g.userData.buang = () => g.traverse(o => { if (o.isMesh) { o.geometry.dispose(); if (o.material.map) o.material.map.dispose(); o.material.dispose(); } }); return g;
  }

  // ---- A whole kid -----------------------------------------------------------------------------------------------------------------------
  function buatAnak(t, ringkas) { LEMARI.ringkas = !!ringkas; LEMARI.dandanan.__S = t; SHEETS.__S = SHEETS[t.badan]; const k = new Kid({ name: '__S', size: 1 }); LEMARI.ringkas = false; return k; }
  let anak = null, pantul = 1;
  function pasang(t, kaget) { const lama = anak; anak = buatAnak(t); if (lama) { for (const n of ['st', 'clockT', 'ph', 'blink', 'lead', 'foot']) anak[n] = lama[n]; if (lama.o) anak.o = { ...lama.o }; anak.p = lama.p.slice(); anak.air.value.copy(lama.air.value); anak.airV.copy(lama.airV); anak.airT.value = lama.airT.value; anak.side = lama.side; putar.remove(lama.root); undress(lama); } putar.add(anak.root); if (kaget) pantul = 0; ukurVoli(); }
  const pukul = {}; function ukurVoli() { const K = anak, r = K.root; r.position.set(0, 0, 0); r.rotation.y = 0; const s0 = K.side; K.side = 1; for (const n in VOLLEY) { const V = VOLLEY[n]; PLAY[n](K, V.hit / V.rate); K.root.updateMatrixWorld(true); const at = f => K.root.worldToLocal(K.J['foot' + f].localToWorld(V.foot === 'both' ? new V3(0, .02, -.05) : new V3(0, -.06, .1))).multiplyScalar(K.root.scale.x); pukul[n] = V.foot === 'both' ? at('L').add(at('R')).multiplyScalar(.5) : at('R'); } K.side = s0; }

  // ---- Moves -------------------------------------------------------------------------------------------------------------------------------
  const M0 = { vf: 0, vs: 0, af: 0, as: 0, brake: 0, tap: 0, ready: 0, look: 0 }, GERAK = [], g = (id, nama, grup, o = {}) => GERAK.push({ id, nama, grup, lama: 0, ...o });
  g('diam', 'Santai', 'Dasar', { M: {} }); g('jalan', 'Jalan', 'Dasar', { M: { vf: 1.7 } }); g('lari', 'Lari', 'Dasar', { M: { vf: 4.6 } }); g('ngebut', 'Ngebut', 'Dasar', { M: { vf: 7.6 } }); g('waspada', 'Waspada', 'Dasar', { M: { ready: 1 } }); g('kick', 'Tendang', 'Dasar', { lama: .46, jeda: .7 }); g('fake', 'Tipuan', 'Dasar', { lama: .42, jeda: .7 }); g('slide', 'Tekel', 'Dasar', { lama: .75, jeda: .7 });
  for (const n in DRIBBLE) g(n, { roulette: 'Putar badan', gunting: 'Gunting', lidahUlar: 'Lidah ular', pelangi: 'Pelangi' }[n] || n, 'Gocek', { lama: DRIBBLE[n].len / DRIBBLE[n].rate, jeda: .7, gocek: n, jauh: 1.2 });
  for (const n in VOLLEY) g(n, { saltoBelakang: 'Salto belakang', guntingSamping: 'Gunting samping', kalajengking: 'Kalajengking' }[n] || n, 'Salto', { lama: VOLLEY[n].len / VOLLEY[n].rate, jeda: .8, voli: n, jauh: 1.5, naik: .5 });
  g('dive', 'Terbang', 'Kiper', { lama: 1.18, jeda: .6, jauh: 1.35 }); g('hold', 'Peluk bola', 'Kiper', { peluk: true }); g('parry', 'Tepis', 'Kiper', { lama: .5, jeda: .6 }); g('throw', 'Lempar', 'Kiper', { lama: .7, jeda: .6 }); g('punt', 'Tendang jauh', 'Kiper', { lama: .74, jeda: .6 });
  for (const [n, a, l] of [['siu', 'Lompat puas', 1.9], ['cheer', 'Sorak', 0], ['joget', 'Joget', 0], ['ayam', 'Ayam', 0], ['kuping', 'Mana suaranya', 0], ['sst', 'Sst', 0], ['melet', 'Wlee', 0], ['dadah', 'Dadah', 0], ['debu', 'Enteng', 0], ['tidur', 'Ngantuk', 0]]) g(n, a, 'Selebrasi', { lama: l, jeda: l ? .4 : 0, jauh: n === 'siu' || n === 'cheer' ? 1.2 : 1, naik: n === 'siu' || n === 'cheer' ? .25 : 0 });
  for (const [n, a] of [['pala', 'Pegang kepala'], ['lemas', 'Lemas'], ['protes', 'Protes'], ['ngamuk', 'Ngamuk'], ['sepak', 'Sepak rumput'], ['gebuk', 'Gebuk rumput'], ['jongkok', 'Jongkok']]) g(n, a, 'Kecewa', n === 'lemas' ? { M: { vf: 1.3 }, anim: 1 } : {});
  let gerak = GERAK[0], waktu = 0, laju = 1, jeda = false, muka = null;
  function mainkan(id) { gerak = GERAK.find(q => q.id === id) || GERAK[0]; waktu = 0; anak && (anak.snap = true); }
  const bola0 = new V3(1.02, .21, .1), bT = new V3(), axis = new V3();
  function langkah(dt) { // one step of the current move
    const K = anak; if (!K) return; const r = K.root, q = gerak, putaran = q.lama + (q.jeda || 0); waktu += dt; if (q.lama && waktu > putaran) waktu -= putaran; const t = waktu, main = !q.lama || t <= q.lama; let ada = false; K.m = { ...M0, ...(q.M || {}) }; r.position.set(0, 0, 0); r.rotation.y = 0; const v = K.m.vf;
    if (dt > 0) K.seen = new V3(r.position.x, r.position.y, r.position.z - v * dt); K.bl = null;
    if (!main) { K.m = { ...M0 }; K.pose('run', t - q.lama, 0, dt); }
    else if (q.gocek) { const D_ = DRIBBLE[q.gocek], u = Math.min(D_.len, t * D_.rate), P = skillAt(D_, u, 1), E = D_.way[D_.way.length - 1]; r.position.set(P.x - E[1] / 2, 0, P.z - E[2] / 2); r.rotation.y = P.yaw; K.seen = null; K.pose(q.gocek, t, 0, dt); bT.set(P.ball[0] - E[1] / 2, P.ball[1] + .02, P.ball[2] - E[2] / 2); ada = true; }
    else if (q.voli) { const V = VOLLEY[q.voli], u = Math.min(V.len, t * V.rate), [x, z] = flow(V.way, u), [hx, hz] = flow(V.way, V.hit), s = pukul[q.voli]; r.position.set(x, 0, z); K.seen = null; K.pose(q.voli, t, 0, dt); if (u < V.hit) { const f = smooth(u / V.hit); bT.set(lerp(V.from[0], hx + s.x, f), lerp(V.from[1], s.y + .05, f) + .5 * Math.sin(Math.PI * f) * (1 - f), lerp(V.from[2], hz + s.z, f)); } else { const w = (u - V.hit) / V.rate; bT.set(hx + s.x + V.to[0] * 17 * w, s.y + V.high * w * 2, hz + s.z + V.to[1] * 17 * w); } ada = true; }
    else if (q.peluk) { K.bl = new V3(0, K.shoulderY * .84, K.belly + .1); K.pose('hold', t, 0, dt); bT.copy(K.bl).multiplyScalar(r.scale.x); ada = true; }
    else if (q.M && !q.anim) K.pose('run', t, v, dt); else K.pose(q.id, t, v, dt);
    if (muka && K.faces) K.faceMat.map = K.faces[muka];
    if (ada) { axis.copy(bT).applyAxisAngle(tv.set(0, 1, 0), putar.rotation.y); const d = axis.clone().sub(ballMesh.position); if (d.length() < 1) ballMesh.rotateOnWorldAxis(tv.set(d.z, 0, -d.x).normalize(), Math.min(1, Math.hypot(d.x, d.z) / .21)); ballMesh.position.copy(axis); } else ballMesh.position.lerp(bola0, 1 - Math.exp(-8 * dt));
    pantul = Math.min(1, pantul + dt * 3.2); const e = 1 - .055 * Math.sin(pantul * Math.PI * 2.5) * (1 - pantul); r.scale.set(1.26 / e, 1.26 * e, 1.26 / e);
  }

  // ---- Camera: the kid turns, the park stays ---------------------------------------------------------------------------------------------------
  const PAN = { depan: [0, 0, 0], serong: [.62, 0, 0], samping: [Math.PI / 2, 0, 0], belakang: [Math.PI, 0, 0], atas: [.35, .85, 0], muka: [.3, 0, 1] }, C = { yaw: .5, yawT: .5, pitch: .05, pitchT: .05, dekat: 0, dekatT: 0, zoom: 1, zoomT: 1, jauh: 1, naik: 0, bagian: 'badan' };
  const pandang = n => { const p = PAN[n]; if (!p) return; const two = Math.PI * 2; C.yawT = p[0] + Math.round((C.yaw - p[0]) / two) * two; C.pitchT = p[1] || .05; C.dekatT = p[2]; C.zoomT = 1; C.bagian = p[2] ? 'kepala' : 'badan'; };
  const fokus = b => { C.bagian = b; C.dekatT = b === 'badan' ? 0 : 1; C.zoomT = 1; };
  let W = 1, H = 1, rasio = 1, aman = 0;
  function ukur() { const b = kanvas.parentElement.getBoundingClientRect(), w = Math.max(2, Math.round(b.width)), h = Math.max(2, Math.round(b.height)), d = Math.min(devicePixelRatio || 1, 1.8); if (w === W && h === H && d === rasio) return; W = w; H = h; rasio = d; R.setPixelRatio(d); R.setSize(w, h, false); }
  function bidik(dt) {
    const k = 1 - Math.exp(-7 * dt), tall = anak ? anak.shoulderY * 1.26 + .82 : 2.2; C.yaw += (C.yawT - C.yaw) * k; C.pitch += (C.pitchT - C.pitch) * k; C.dekat += (C.dekatT - C.dekat) * k; C.zoom += (C.zoomT - C.zoom) * k; C.jauh += ((gerak.jauh || 1) - C.jauh) * k; C.naik += ((gerak.naik || 0) - C.naik) * k; C.by ??= 0; const near = C.bagian === 'kaki' ? [.42, 1.15] : [tall - .43, 1.15]; C.ny ??= near[0]; C.ny += (near[0] - C.ny) * k; putar.rotation.y = C.yaw;
    const a = W / H, span = lerp(tall * 1.22 * C.jauh, near[1], C.dekat) / C.zoom, perlu = Math.max(span, (lerp(1.5 * C.jauh, 1.05, C.dekat) / C.zoom) / a), d = perlu / 2 / Math.tan(cam.fov * Math.PI / 360), ty = lerp(tall * .5 + .0 + C.naik * .8, C.ny, C.dekat); cam.aspect = a; cam.position.set(0, ty + Math.sin(C.pitch) * d + .12, Math.cos(C.pitch) * d); if (cam.position.y < .12) cam.position.y = .12; cam.lookAt(0, ty, 0); cam.updateProjectionMatrix();
  }

  // ---- Shop pictures: drawn in a corner of the same canvas just before the frame that is shown -------------------------------------------------------
  const toko = new THREE.Scene(), tcam = new THREE.PerspectiveCamera(20, 1, .1, 40), antre = []; cahaya(toko); let latarFoto = new C3('#fff3dc');
  const BIDIK = { sepatu: [.75, .34], kaus: [.6, .1], tas: [0, .1], topi: [.55, .1], kacamata: [.5, .06], masker: [.5, .05], pegangan: [.5, .2], tangan: [.4, .15], rambut: [.55, .08], leher: [.25, .15], luaran: [.3, .08], atasan: [.3, .08], bawahan: [.3, .06] };
  // tugas: { siap: Promise, buat(): Group, yaw, pitch, muat, selesai(canvas), batal() }
  function foto(t) { antre.push(t); }
  function satuFoto() {
    while (antre.length) { const t = antre.shift(); if (t.batal && t.batal()) continue; if (!t.beres) { t.siap.then(() => { t.beres = true; antre.unshift(t); }, () => t.gagal && t.gagal()); continue; }
      const obj = t.buat(); toko.add(obj); obj.rotation.y = t.yaw || 0; obj.updateMatrixWorld(true); const bx = t.kotak ? t.kotak() : new THREE.Box3().setFromObject(obj), c = bx.getCenter(new V3()), z = bx.getSize(new V3()), px = Math.min(Math.round((t.besar || 168) * Math.min(rasio, 1.5)), Math.floor(Math.min(W, H) * rasio)), s = px / rasio, a = (t.asp || 1), rad = Math.max(z.y, Math.hypot(z.x, z.z * .5) / a) * .56, d = rad / Math.tan(tcam.fov * Math.PI / 360); tcam.aspect = 1; tcam.position.set(c.x, c.y + Math.sin(t.pitch || 0) * d, c.z + Math.cos(t.pitch || 0) * d); tcam.lookAt(c); tcam.updateProjectionMatrix();
      R.shadowMap.autoUpdate = false; R.setScissorTest(true); R.setScissor(0, 0, s, s); R.setViewport(0, 0, s, s); toko.background = latarFoto; R.render(toko, tcam); R.setScissorTest(false); R.setViewport(0, 0, W, H); R.shadowMap.autoUpdate = true;
      const k = document.createElement('canvas'); k.width = k.height = px; k.getContext('2d').drawImage(kanvas, 0, kanvas.height - px, px, px, 0, 0, px, px); toko.remove(obj); t.buang ? t.buang(obj) : obj.userData.buang && obj.userData.buang(); t.selesai(k); return; }
  }
  const fotoBarang = (slot, u, o) => ({ siap: LEMARI.ambil(LEMARI.barang(slot, u.id).berkas), buat: () => barangMesh(slot, u, 1, slot === 'rambut'), yaw: u.id === 'ransel' ? 2.6 : BIDIK[slot][0], pitch: BIDIK[slot][1], ...o });
  const fotoAnak = (t, o = {}) => { let K; return { siap: LEMARI.muat(t), buat: () => { K = buatAnak(t, true); K.m = { ...M0 }; K.ph = 1; for (let i = 0; i < 8; i++) K.pose(o.anim || 'run', (o.saat || .3) * (i + 1) / 8, 0, .04); K.root.position.set(0, 0, 0); return K.root; }, buang: () => { undress(K); }, yaw: .45, pitch: .05, kotak: () => { const h = K.shoulderY * 1.26; return o.wajah ? new THREE.Box3(new V3(-.42, h - .1, -.3), new V3(.42, h + .82, .3)) : new THREE.Box3(new V3(-.6, 0, -.3), new V3(.6, h + .82, .3)); }, ...o }; };

  // A clean picture without the park, for the website or the start screen.
  function potret(w = 1080, h = 1350) { const bg = S.background, sembunyi = S.children.filter(o => o !== putar && !o.isLight && o.visible && o.type !== 'Object3D'); sembunyi.forEach(o => { o.visible = false; }); S.background = null; const a = [W, H, rasio]; R.setPixelRatio(1); R.setSize(w, h, false); W = w; H = h; bidik(1); R.setClearColor(0, 0); R.render(S, cam); const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(kanvas, 0, 0); sembunyi.forEach(o => { o.visible = true; }); S.background = bg; [W, H, rasio] = a; R.setPixelRatio(rasio); R.setSize(W, H, false); bidik(0); R.render(S, cam); return c; }

  // Which part was tapped: the slot of the triangle under the finger.
  const sinar = new THREE.Raycaster(); function sentuh(x, y) { if (!anak) return null; const b = kanvas.getBoundingClientRect(); sinar.setFromCamera(new THREE.Vector2((x - b.left) / b.width * 2 - 1, 1 - (y - b.top) / b.height * 2), cam); if (anak.held && anak.held[0].visible && sinar.intersectObject(anak.held[0]).length) return 'pegangan'; const m = [anak.meshHead[0], anak.meshBody[0]]; for (const o of m) { o.boundingSphere = null; o.boundingBox = null; } const h = sinar.intersectObjects(m, false)[0]; if (!h) return null; if (h.object === m[0]) return 'wajah'; const i = h.faceIndex * 3, s = anak.parts.spans.find(q => i >= q.from && i < q.to); return s ? s.slot : null; }

  let lalu = 0, tampil = true; document.addEventListener('visibilitychange', () => { tampil = !document.hidden; lalu = 0; });
  function gambarSatu(ms) { const dt = lalu ? Math.min(.05, (ms - lalu) / 1000) : 1 / 60; lalu = ms; ukur(); if (anak) langkah(jeda ? 0 : dt * laju); bidik(dt); for (const [i, p] of cucian.entries()) p.rotation.x = .05 * Math.sin(ms / 900 + i * 1.7) + .02 * Math.sin(ms / 370 + i); satuFoto(); R.render(S, cam); }
  function mulai() { const f = ms => { requestAnimationFrame(f); if (tampil) gambarSatu(ms); }; requestAnimationFrame(f); }
  return { pasang, mulai, gambarSatu, jemur, foto, fotoBarang, fotoAnak, potret, sentuh, pandang, fokus, mainkan, GERAK, C, get anak() { return anak; }, get gerak() { return gerak; }, set laju(v) { laju = v; }, get laju() { return laju; }, set jeda(v) { jeda = v; }, get jeda() { return jeda; }, set muka(v) { muka = v; }, get muka() { return muka; }, set latar(v) { latarFoto = new C3(v); }, antre, R, S, cam };
})();
