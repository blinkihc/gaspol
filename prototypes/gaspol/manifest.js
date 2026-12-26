'use strict';
// Daftar isi Lemari Gaspol. Semua yang tampil di studio berasal dari file ini, jadi menambah barang cukup satu entri di sini.
//
// Satu barang:
//   id        nama unik di dalam slotnya, huruf kecil dan tanda hubung
//   slot      salah satu dari `slot` di bawah
//   nama      yang dibaca pemain
//   tag       kata kunci untuk dicari, diacak, dan dipasangkan. Harus terdaftar di `tag`
//   berkas    file 3D di folder lemari/ (tanpa .json). Dua barang boleh memakai file yang sama
//   warna     bagian yang bisa diwarnai: { untuk: c1..c5 atau hair, nama, awal: '#rrggbb' }
//   kain      [y bawah, tinggi, setengah lebar] bidang motif, untuk atasan, bawahan, luaran. Samakan dengan `cloth` di wardrobe.py
//   motif     motif awal (lihat MOTIF di wardrobe.js)
//   nomor     tinggi nomor punggung, kalau barangnya bisa diberi nomor
//   tutup     kulit yang tertutup: lengan (jarak dari bahu), kaki (sampai setinggi), betis, badan: false kalau bahu terbuka, tebal, pergelangan
//   lapis     untuk luaran: bagian atasan yang masih kelihatan di bawahnya
//   tekan     untuk topi: garis tepi { y, k } dan rongga { c, r } tempat rambut masuk. pita: setengah lebar ikat kepala
//   ekor      untuk rambut: titik ayun kuncir
//   bentrok   slot yang harus dikosongkan
//
// Cara menambah: 1) kalau bentuknya sudah ada, salin satu entri, ganti id, nama, tag, warna. 2) kalau bentuknya baru, tambah satu blok
// `if item('...')` di blender/wardrobe.py, jalankan `python wardrobe.py <grup> <id>`, lalu tulis entrinya di sini.
// Ukurannya selalu ukuran RAKA. Studio dan game yang memaskannya ke badan lain.
const KAIN = { atasan: [418, 252, 83.2], luaran: [406, 266, 92], celana: [290, 164, 104] };
const MANIFEST = {
  versi: 1,
  slot: [
    { id: 'rambut', nama: 'Rambut', grup: 'kepala', wajib: false }, { id: 'topi', nama: 'Topi', grup: 'kepala' }, { id: 'kacamata', nama: 'Kacamata', grup: 'kepala' }, { id: 'masker', nama: 'Masker', grup: 'kepala' },
    { id: 'atasan', nama: 'Atasan', grup: 'badan', wajib: true }, { id: 'luaran', nama: 'Luaran', grup: 'badan' }, { id: 'leher', nama: 'Leher', grup: 'badan' }, { id: 'tas', nama: 'Tas', grup: 'badan' },
    { id: 'tangan', nama: 'Tangan', grup: 'badan' }, { id: 'pegangan', nama: 'Pegangan', grup: 'badan' }, { id: 'bawahan', nama: 'Bawahan', grup: 'kaki', wajib: true }, { id: 'kaus', nama: 'Kaus kaki', grup: 'kaki' }, { id: 'sepatu', nama: 'Sepatu', grup: 'kaki', wajib: true },
  ],
  tag: { bola: 'Bola', latihan: 'Latihan', kampung: 'Kampung', santai: 'Santai', kiper: 'Kiper', juara: 'Juara', suporter: 'Suporter', dingin: 'Dingin', panas: 'Panas', hujan: 'Hujan', rapi: 'Rapi', batik: 'Batik', sekolah: 'Sekolah', pendek: 'Pendek', panjang: 'Panjang', keriting: 'Keriting', diikat: 'Diikat', tudung: 'Bertudung', kapten: 'Kapten', pelatih: 'Pelatih', keren: 'Keren', lucu: 'Lucu' },
  barang: [
    // ---- Rambut
    { id: 'acak', slot: 'rambut', nama: 'Acak', tag: ['pendek', 'keren'], berkas: 'rambut.acak', warna: [{ untuk: 'hair', nama: 'Rambut', awal: '#33272a' }] },
    { id: 'kuncir', slot: 'rambut', nama: 'Kuncir kuda', tag: ['panjang', 'diikat'], berkas: 'rambut.kuncir', ekor: [0, 838, -45], warna: [{ untuk: 'hair', nama: 'Rambut', awal: '#3a2a2c' }, { untuk: 'c1', nama: 'Karet', awal: '#ffd22e' }] },
    { id: 'kribo', slot: 'rambut', nama: 'Kribo', tag: ['keriting', 'keren'], berkas: 'rambut.kribo', warna: [{ untuk: 'hair', nama: 'Rambut', awal: '#2a2122' }] },
    { id: 'bob', slot: 'rambut', nama: 'Bob', tag: ['pendek', 'rapi'], berkas: 'rambut.bob', warna: [{ untuk: 'hair', nama: 'Rambut', awal: '#33282a' }] },
    { id: 'cepak', slot: 'rambut', nama: 'Cepak', tag: ['pendek', 'rapi', 'sekolah'], berkas: 'rambut.cepak', warna: [{ untuk: 'hair', nama: 'Rambut', awal: '#2b2224' }] },
    { id: 'jambul', slot: 'rambut', nama: 'Jambul', tag: ['pendek', 'keren'], berkas: 'rambut.jambul', warna: [{ untuk: 'hair', nama: 'Rambut', awal: '#7a3b22' }] },
    { id: 'kepang-dua', slot: 'rambut', nama: 'Kepang dua', tag: ['panjang', 'diikat', 'sekolah', 'lucu'], berkas: 'rambut.kepang-dua', warna: [{ untuk: 'hair', nama: 'Rambut', awal: '#33272a' }, { untuk: 'c1', nama: 'Pita', awal: '#ff5a3c' }] },
    { id: 'gondrong', slot: 'rambut', nama: 'Gondrong', tag: ['panjang', 'santai'], berkas: 'rambut.gondrong', warna: [{ untuk: 'hair', nama: 'Rambut', awal: '#4a2f22' }] },
    // ---- Topi
    { id: 'topi', slot: 'topi', nama: 'Topi', tag: ['panas', 'santai', 'latihan'], berkas: 'kepala.topi', tekan: { y: 757, k: .24, c: [0, 768, -9], r: [63, 71, 71] }, warna: [{ untuk: 'c1', nama: 'Badan', awal: '#ff5a3c' }, { untuk: 'c2', nama: 'Depan', awal: '#fff3dc' }, { untuk: 'c3', nama: 'Lidah', awal: '#4a2f63' }] },
    { id: 'topi-balik', slot: 'topi', nama: 'Topi terbalik', tag: ['santai', 'keren'], berkas: 'kepala.topi', putar: true, tekan: { y: 757, k: .24, c: [0, 768, -9], r: [63, 71, 71] }, warna: [{ untuk: 'c1', nama: 'Badan', awal: '#14b8b0' }, { untuk: 'c2', nama: 'Depan', awal: '#14b8b0' }, { untuk: 'c3', nama: 'Lidah', awal: '#ffd23f' }] },
    { id: 'kupluk', slot: 'topi', nama: 'Kupluk', tag: ['dingin', 'lucu'], berkas: 'kepala.kupluk', tekan: { y: 772, k: .16, c: [0, 768, -9], r: [62, 72, 71] }, warna: [{ untuk: 'c1', nama: 'Rajutan', awal: '#4a7fd6' }, { untuk: 'c2', nama: 'Lipatan', awal: '#fff3dc' }, { untuk: 'c3', nama: 'Pompom', awal: '#ff5a3c' }] },
    { id: 'ember', slot: 'topi', nama: 'Topi ember', tag: ['panas', 'santai', 'pelatih'], berkas: 'kepala.ember', tekan: { y: 772, k: .1, c: [0, 768, -9], r: [63, 70, 70] }, warna: [{ untuk: 'c1', nama: 'Topi', awal: '#e3c98f' }, { untuk: 'c2', nama: 'Pita', awal: '#7b4a2d' }] },
    { id: 'peci', slot: 'topi', nama: 'Peci', tag: ['rapi', 'kampung'], berkas: 'kepala.peci', tekan: { y: 774, k: .14, c: [0, 768, -9], r: [60, 70, 68] }, warna: [{ untuk: 'c1', nama: 'Beludru', awal: '#26222e' }, { untuk: 'c2', nama: 'Bis', awal: '#e0ab1c' }] },
    { id: 'caping', slot: 'topi', nama: 'Caping', tag: ['panas', 'kampung', 'hujan'], berkas: 'kepala.caping', tekan: { y: 790, k: .06, c: [0, 763, -9], r: [66, 74, 74] }, warna: [{ untuk: 'c1', nama: 'Anyaman', awal: '#e8bf6a' }, { untuk: 'c2', nama: 'Tepi', awal: '#a5672e' }] },
    { id: 'ikat-kepala', slot: 'topi', nama: 'Ikat kepala', tag: ['bola', 'latihan'], berkas: 'kepala.ikat-kepala', tekan: { y: 776, k: .3, c: [0, 763, -9], r: [65, 76, 73], pita: 9 }, warna: [{ untuk: 'c1', nama: 'Kain', awal: '#f6f4f2' }] },
    { id: 'bandana', slot: 'topi', nama: 'Bandana', tag: ['keren', 'suporter'], berkas: 'kepala.bandana', tekan: { y: 776, k: .3, c: [0, 763, -9], r: [65, 76, 73], pita: 8 }, warna: [{ untuk: 'c1', nama: 'Kain', awal: '#d6362f' }] },
    { id: 'mahkota', slot: 'topi', nama: 'Mahkota kertas', tag: ['juara', 'lucu'], berkas: 'kepala.mahkota', tekan: { y: 798, k: .06, c: [0, 763, -9], r: [64, 76, 72], pita: 12 }, warna: [{ untuk: 'c1', nama: 'Kertas', awal: '#ffd23f' }, { untuk: 'c2', nama: 'Bawah', awal: '#f0a01e' }, { untuk: 'c3', nama: 'Permata', awal: '#ff5a3c' }] },
    // ---- Kacamata dan masker
    { id: 'bulat', slot: 'kacamata', nama: 'Kacamata bulat', tag: ['sekolah', 'lucu'], berkas: 'kepala.kacamata-bulat', warna: [{ untuk: 'c1', nama: 'Bingkai', awal: '#5b3524' }] },
    { id: 'hitam', slot: 'kacamata', nama: 'Kacamata hitam', tag: ['keren', 'panas', 'pelatih'], berkas: 'kepala.kacamata-hitam', warna: [{ untuk: 'c1', nama: 'Bingkai', awal: '#1f1a28' }, { untuk: 'c2', nama: 'Kilau', awal: '#5a5472' }] },
    { id: 'olahraga', slot: 'kacamata', nama: 'Kacamata olahraga', tag: ['bola', 'latihan'], berkas: 'kepala.kacamata-olahraga', warna: [{ untuk: 'c1', nama: 'Bingkai', awal: '#2b2440' }, { untuk: 'c2', nama: 'Lensa', awal: '#ff8a2a' }, { untuk: 'c3', nama: 'Tali', awal: '#ffd23f' }] },
    { id: 'kain', slot: 'masker', nama: 'Masker kain', tag: ['santai'], berkas: 'kepala.masker', warna: [{ untuk: 'c1', nama: 'Kain', awal: '#8fc7e8' }, { untuk: 'c2', nama: 'Tali', awal: '#fff3dc' }] },
    { id: 'slayer', slot: 'masker', nama: 'Slayer', tag: ['suporter', 'keren'], berkas: 'kepala.slayer', warna: [{ untuk: 'c1', nama: 'Kain', awal: '#2b2440' }, { untuk: 'c2', nama: 'Tepi', awal: '#ffd23f' }] },
    // ---- Atasan
    { id: 'jersey', slot: 'atasan', nama: 'Jersey', tag: ['bola', 'pendek'], berkas: 'atasan.jersey', kain: KAIN.atasan, nomor: 618, tutup: { lengan: 60, tebal: 0 }, lenganLebar: 1, warna: [{ untuk: 'c1', nama: 'Kain', awal: '#f0623a' }, { untuk: 'c2', nama: 'Lis', awal: '#ffd22e' }] },
    { id: 'panjang', slot: 'atasan', nama: 'Jersey kiper', tag: ['bola', 'kiper', 'panjang'], berkas: 'atasan.panjang', kain: KAIN.atasan, nomor: 618, tutup: { lengan: 174, tebal: 1 }, lenganLebar: .95, warna: [{ untuk: 'c1', nama: 'Kain', awal: '#ffc928' }, { untuk: 'c2', nama: 'Lis', awal: '#4a2f63' }, { untuk: 'c3', nama: 'Bantalan siku', awal: '#33313f' }] },
    { id: 'kaos', slot: 'atasan', nama: 'Kaos oblong', tag: ['santai', 'kampung', 'pendek'], berkas: 'atasan.kaos', kain: KAIN.atasan, nomor: 612, jahit: 419, tutup: { lengan: 70, tebal: 3 }, lenganLebar: 1.1, warna: [{ untuk: 'c1', nama: 'Kain', awal: '#fff3dc' }, { untuk: 'c2', nama: 'Kerah dan saku', awal: '#14b8b0' }] },
    { id: 'singlet', slot: 'atasan', nama: 'Singlet', tag: ['panas', 'kampung', 'latihan'], berkas: 'atasan.singlet', kain: KAIN.atasan, nomor: 594, nomorDepan: [0, 528, 40], tutup: { badan: false, lengan: 0, tebal: 0 }, lenganLebar: .66, warna: [{ untuk: 'c1', nama: 'Kain', awal: '#f6f4f2' }, { untuk: 'c2', nama: 'Lis', awal: '#ff5a3c' }] },
    { id: 'hoodie', slot: 'atasan', nama: 'Hoodie', tag: ['dingin', 'santai', 'panjang', 'tudung', 'keren'], berkas: 'atasan.hoodie', kain: KAIN.atasan, nomor: 596, nomorDepan: [0, 540, 44], tutup: { lengan: 174, tebal: 5 }, lenganLebar: 1.07, warna: [{ untuk: 'c1', nama: 'Kain', awal: '#5b6fd0' }, { untuk: 'c2', nama: 'Tali dan karet', awal: '#fff3dc' }] },
    { id: 'kemeja', slot: 'atasan', nama: 'Kemeja batik', tag: ['batik', 'rapi', 'pendek'], berkas: 'atasan.kemeja', kain: KAIN.atasan, motif: 'kawung', tutup: { lengan: 72, tebal: 4 }, lenganLebar: 1.1, warna: [{ untuk: 'c1', nama: 'Kain', awal: '#5a2f1d' }, { untuk: 'c2', nama: 'Kerah dan motif', awal: '#e9b863' }, { untuk: 'c3', nama: 'Kancing', awal: '#fff3dc' }] },
    // ---- Luaran
    { id: 'jaket', slot: 'luaran', nama: 'Jaket training', tag: ['latihan', 'dingin', 'panjang', 'pelatih'], berkas: 'luaran.jaket', kain: KAIN.luaran, nomor: 600, nomorDepan: [44, 570, 22], tutup: { lengan: 174, tebal: 9 }, lapis: { lengan: 190, belah: 48 }, lenganLebar: 1.16, warna: [{ untuk: 'c1', nama: 'Kain', awal: '#20406e' }, { untuk: 'c2', nama: 'Strip', awal: '#fff3dc' }, { untuk: 'c3', nama: 'Ritsleting', awal: '#ffd23f' }] },
    { id: 'flanel', slot: 'luaran', nama: 'Flanel', tag: ['santai', 'keren', 'dingin'], berkas: 'luaran.flanel', kain: KAIN.luaran, motif: 'kotak', tutup: { lengan: 78, tebal: 9 }, lapis: { lengan: 72, belah: 56 }, lenganLebar: 1.22, warna: [{ untuk: 'c1', nama: 'Kain', awal: '#b5322b' }, { untuk: 'c2', nama: 'Kotak dan kerah', awal: '#2b2440' }] },
    { id: 'rompi', slot: 'luaran', nama: 'Rompi latihan', tag: ['latihan', 'bola'], berkas: 'luaran.rompi', kain: KAIN.luaran, nomor: 604, nomorDepan: [0, 540, 62], tutup: { tebal: 6 }, lapis: { rompi: true }, warna: [{ untuk: 'c1', nama: 'Kain', awal: '#c6f04a' }, { untuk: 'c2', nama: 'Lis dan nomor', awal: '#2b2440' }] },
    { id: 'sarung-selempang', slot: 'luaran', nama: 'Sarung selempang', tag: ['kampung', 'santai'], berkas: 'luaran.sarung-selempang', kain: [400, 282, 122], motif: 'kotak', tutup: { tebal: 0 }, bentrok: ['tas'], warna: [{ untuk: 'c1', nama: 'Kain', awal: '#1f7a6d' }, { untuk: 'c2', nama: 'Kotak', awal: '#fff3dc' }] },
    // ---- Leher, tas
    { id: 'syal', slot: 'leher', nama: 'Syal suporter', tag: ['suporter', 'dingin'], berkas: 'tambahan.syal', warna: [{ untuk: 'c1', nama: 'Rajutan', awal: '#ff5a3c' }, { untuk: 'c2', nama: 'Garis', awal: '#ffd23f' }] },
    { id: 'medali', slot: 'leher', nama: 'Medali', tag: ['juara'], berkas: 'tambahan.medali', warna: [{ untuk: 'c1', nama: 'Pita', awal: '#d6362f' }, { untuk: 'c2', nama: 'Medali', awal: '#ffc21a' }] },
    { id: 'peluit', slot: 'leher', nama: 'Peluit', tag: ['pelatih', 'latihan'], berkas: 'tambahan.peluit', warna: [{ untuk: 'c1', nama: 'Peluit', awal: '#ffd23f' }, { untuk: 'c2', nama: 'Tali', awal: '#2b2440' }] },
    { id: 'handuk', slot: 'leher', nama: 'Handuk', tag: ['latihan', 'panas'], berkas: 'tambahan.handuk', warna: [{ untuk: 'c1', nama: 'Handuk', awal: '#f6f4f2' }, { untuk: 'c2', nama: 'Garis', awal: '#14b8b0' }] },
    { id: 'ransel', slot: 'tas', nama: 'Ransel', tag: ['sekolah', 'santai'], berkas: 'tambahan.ransel', warna: [{ untuk: 'c1', nama: 'Tas', awal: '#ff8a2a' }, { untuk: 'c2', nama: 'Saku dan tali', awal: '#4a2f63' }, { untuk: 'c3', nama: 'Gagang', awal: '#2b2440' }] },
    { id: 'selempang', slot: 'tas', nama: 'Tas selempang', tag: ['santai', 'keren'], berkas: 'tambahan.tas-selempang', warna: [{ untuk: 'c1', nama: 'Tas', awal: '#33313f' }, { untuk: 'c2', nama: 'Tali', awal: '#14b8b0' }, { untuk: 'c3', nama: 'Saku', awal: '#ffd23f' }] },
    // ---- Tangan, pegangan
    { id: 'sarung-tangan', slot: 'tangan', nama: 'Sarung tangan kiper', tag: ['kiper', 'bola'], berkas: 'tambahan.sarung-tangan', tutup: { pergelangan: 158 }, warna: [{ untuk: 'c1', nama: 'Punggung', awal: '#f7f3ea' }, { untuk: 'c2', nama: 'Tali', awal: '#2b2440' }, { untuk: 'c3', nama: 'Telapak', awal: '#ff5a3c' }] },
    { id: 'gelang', slot: 'tangan', nama: 'Gelang keringat', tag: ['latihan', 'bola'], berkas: 'tambahan.gelang', bentrokTag: ['panjang'], warna: [{ untuk: 'c1', nama: 'Kain', awal: '#f6f4f2' }, { untuk: 'c2', nama: 'Garis', awal: '#d6362f' }] },
    { id: 'ban-kapten', slot: 'tangan', nama: 'Ban kapten', tag: ['kapten', 'bola'], berkas: 'tambahan.ban-kapten', ikutLengan: true, warna: [{ untuk: 'c1', nama: 'Ban', awal: '#ffd23f' }, { untuk: 'c2', nama: 'Tepi', awal: '#2b2440' }] },
    { id: 'es-teh', slot: 'pegangan', nama: 'Es teh plastik', tag: ['kampung', 'panas', 'santai'], berkas: 'tambahan.es-teh', warna: [{ untuk: 'c1', nama: 'Es', awal: '#b5581c' }, { untuk: 'c2', nama: 'Plastik', awal: '#f3e6d2' }, { untuk: 'c3', nama: 'Karet', awal: '#d6362f' }, { untuk: 'c4', nama: 'Sedotan', awal: '#14b8b0' }] },
    { id: 'bendera', slot: 'pegangan', nama: 'Bendera', tag: ['suporter', 'juara'], berkas: 'tambahan.bendera', warna: [{ untuk: 'c1', nama: 'Atas', awal: '#ff5a3c' }, { untuk: 'c2', nama: 'Bawah', awal: '#ffd23f' }, { untuk: 'c3', nama: 'Tiang', awal: '#e9d2a6' }] },
    { id: 'piala', slot: 'pegangan', nama: 'Piala', tag: ['juara'], berkas: 'tambahan.piala', warna: [{ untuk: 'c1', nama: 'Piala', awal: '#ffc21a' }, { untuk: 'c2', nama: 'Alas', awal: '#4a2f22' }] },
    { id: 'toa', slot: 'pegangan', nama: 'Toa', tag: ['suporter', 'pelatih'], berkas: 'tambahan.toa', warna: [{ untuk: 'c1', nama: 'Corong', awal: '#f6f4f2' }, { untuk: 'c2', nama: 'Ujung', awal: '#d6362f' }, { untuk: 'c3', nama: 'Gagang', awal: '#33313f' }] },
    // ---- Bawahan
    { id: 'bola', slot: 'bawahan', nama: 'Celana bola', tag: ['bola', 'pendek'], berkas: 'bawahan.bola', kain: KAIN.celana, jahit: 304, tutup: { kaki: 297 }, warna: [{ untuk: 'c1', nama: 'Kain', awal: '#4a2f63' }, { untuk: 'c2', nama: 'Strip', awal: '#74486f' }] },
    { id: 'panjang-training', slot: 'bawahan', nama: 'Celana training', tag: ['latihan', 'panjang', 'dingin', 'pelatih', 'kiper'], berkas: 'bawahan.panjang-training', kain: KAIN.celana, tutup: { kaki: 74 }, warna: [{ untuk: 'c1', nama: 'Kain', awal: '#20406e' }, { untuk: 'c2', nama: 'Strip', awal: '#fff3dc' }] },
    { id: 'kargo', slot: 'bawahan', nama: 'Kargo selutut', tag: ['santai', 'keren', 'pendek'], berkas: 'bawahan.kargo', kain: KAIN.celana, tutup: { kaki: 206 }, warna: [{ untuk: 'c1', nama: 'Kain', awal: '#8c7a4e' }, { untuk: 'c2', nama: 'Lipatan', awal: '#6e5f3b' }] },
    { id: 'rok', slot: 'bawahan', nama: 'Rok olahraga', tag: ['latihan', 'pendek', 'sekolah'], berkas: 'bawahan.rok', kain: [300, 156, 112], tutup: { kaki: 303 }, warna: [{ untuk: 'c1', nama: 'Rok', awal: '#d6362f' }, { untuk: 'c2', nama: 'Tepi', awal: '#fff3dc' }, { untuk: 'c3', nama: 'Dalaman', awal: '#2b2440' }] },
    { id: 'sarung', slot: 'bawahan', nama: 'Sarung', tag: ['kampung', 'rapi', 'panjang'], berkas: 'bawahan.sarung', kain: [140, 320, 100], motif: 'kotak', tutup: { kaki: 152 }, warna: [{ untuk: 'c1', nama: 'Kain', awal: '#7a2333' }, { untuk: 'c2', nama: 'Kotak dan tepi', awal: '#e9b863' }] },
    // ---- Kaki
    { id: 'panjang', slot: 'kaus', nama: 'Kaus kaki bola', tag: ['bola', 'panjang'], berkas: 'kakikaki.kaus-panjang', tutup: { betis: 206 }, warna: [{ untuk: 'c1', nama: 'Kain', awal: '#ffd22e' }] },
    { id: 'garis', slot: 'kaus', nama: 'Kaus kaki garis', tag: ['bola', 'panjang', 'keren'], berkas: 'kakikaki.kaus-garis', tutup: { betis: 206 }, warna: [{ untuk: 'c1', nama: 'Kain', awal: '#f6f4f2' }, { untuk: 'c2', nama: 'Garis', awal: '#d6362f' }] },
    { id: 'pendek', slot: 'kaus', nama: 'Kaus kaki pendek', tag: ['santai', 'pendek', 'sekolah'], berkas: 'kakikaki.kaus-pendek', tutup: { betis: 97 }, warna: [{ untuk: 'c1', nama: 'Kain', awal: '#f6f4f2' }] },
    { id: 'kets', slot: 'sepatu', nama: 'Kets', tag: ['santai', 'bola', 'sekolah'], berkas: 'kakikaki.kets', tutup: { betis: 62 }, warna: [{ untuk: 'c1', nama: 'Sepatu', awal: '#ece5dc' }, { untuk: 'c2', nama: 'Sol', awal: '#c9b9a6' }, { untuk: 'c3', nama: 'Strip', awal: '#8d8580' }, { untuk: 'c4', nama: 'Ujung', awal: '#ece5dc' }, { untuk: 'c5', nama: 'Tali', awal: '#fffaf0' }] },
    { id: 'pul', slot: 'sepatu', nama: 'Sepatu bola', tag: ['bola', 'kiper'], berkas: 'kakikaki.bola-pul', tutup: { betis: 62 }, warna: [{ untuk: 'c1', nama: 'Sepatu', awal: '#14b8b0' }, { untuk: 'c2', nama: 'Sol dan pul', awal: '#2b2440' }, { untuk: 'c3', nama: 'Aksen', awal: '#ffd23f' }, { untuk: 'c5', nama: 'Tali', awal: '#fffaf0' }] },
    { id: 'tinggi', slot: 'sepatu', nama: 'Kets tinggi', tag: ['santai', 'keren', 'sekolah'], berkas: 'kakikaki.tinggi', tutup: { betis: 96 }, warna: [{ untuk: 'c1', nama: 'Kanvas', awal: '#2b2440' }, { untuk: 'c2', nama: 'Sol dan bulatan', awal: '#f6f4f2' }, { untuk: 'c3', nama: 'Garis', awal: '#d6362f' }, { untuk: 'c4', nama: 'Ujung', awal: '#f6f4f2' }, { untuk: 'c5', nama: 'Tali', awal: '#fffaf0' }] },
    { id: 'sandal', slot: 'sepatu', nama: 'Sandal jepit', tag: ['kampung', 'santai', 'panas'], berkas: 'kakikaki.sandal', tutup: { betis: 58 }, warna: [{ untuk: 'c1', nama: 'Alas', awal: '#2f6fd6' }, { untuk: 'c2', nama: 'Atas', awal: '#fff3dc' }, { untuk: 'c3', nama: 'Jepit', awal: '#2f6fd6' }] },
    { id: 'nyeker', slot: 'sepatu', nama: 'Nyeker', tag: ['kampung', 'panas'], berkas: 'kakikaki.nyeker', tutup: { betis: 54 }, warna: [] },
  ],
};
