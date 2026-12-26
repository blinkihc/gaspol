# Gaspol

Game bola taman 2 lawan 2 di browser: anak-anak bergaya kartun, tendangan salto slow-motion, dan taman yang berubah dari siang ke malam.

**Main:** buka `prototypes/gaspol/index.html` di browser.

| Aksi | Tab | Keyboard |
|---|---|---|
| Lari | geser jari di kiri | WASD atau panah |
| Tembak (tahan = kencang) | TEMBAK | Spasi |
| Oper / tanpa bola: ganti pemain | OPER / GANTI | J |
| Lambung / tanpa bola: teman ikut merebut (tahan) | LAMBUNG / BANTU | K |
| Gocek / tekel | GOCEK / TEKEL | L |

Salto: tekan LAMBUNG, lalu TEMBAK saat bola turun. GOCEK dan salto punya beberapa jurus yang dipilih game dari situasinya; aturannya ada di `design/skills.md`.

Kamar Ganti (tombol di layar judul) memasang karakter buatanmu ke pemain: halamannya `kamar.html` dan `kamar/`, barangnya `manifest.js` dan `lemari/`, bajunya dijahit `wardrobe.js`, pilihan pemainnya `regu.js`. Bagian ini memuat file, jadi buka lewat server, misalnya `python3 -m http.server`.

Lapangannya 44 x 25 meter dan terbuka: lewat garis samping bola melambat di rumput panjang dan boleh dikejar; lewat garis gawang jadi bola kiper.

Semua angka permainan ada di `prototypes/gaspol/config.js`. Brief game ada di `design/game-brief.md`.
Skill game development ada di `.claude/skills/`, dari [awesome-gamedev-agent-skills](https://github.com/gamedev-skills/awesome-gamedev-agent-skills) (Apache-2.0) dan [Claude Code Game Studios](https://github.com/Donchitos/Claude-Code-Game-Studios) (MIT), serta [rea-games](https://github.com/erkamyaman/rea-games) (MIT).

## Karakter

Keempat anak dibentuk dengan kode di `prototypes/gaspol/kids3d.js`, dengan ukuran dari character sheet di `references/`. Warna, mata, alis, mulut, dan ukuran badan tiap anak ada di `SHEETS` di bagian atas file itu.

## Gerak dan kiper

Gerak badan, sentuhan bola, ancang-ancang tendangan, dan kiper ada di `prototypes/gaspol/feel.js`; pose kiper, selebrasi, dan reaksi kebobolan ada di `moves.js`; lapangan, kota, dan lampu ada di `park.js`; lukisan kota di belakangnya `backdrop.js`; semua anak dan kiper dibentuk di Blender lewat `blender/kids.py NAMA` (hasilnya di `models/`, perlu `pip install bpy==5.1.2 scikit-image`); angkanya di `config.js`. Jempol kiri dekat = lari biasa, didorong sampai lingkaran luar (atau tahan Shift) = ngebut: lebih cepat, tapi bola lebih jauh dari kaki dan belokan melebar. TONO dan DEWI adalah kiper bot dan tidak bisa dimainkan.

## REA: amati, tiru, modifikasi

Dua game dimainkan dan dibandingkan dengan Gaspol: Tarkam (kode yang disajikan ke browser juga dibaca) dan Bicycle Kicks (hanya diamati, gamenya biner). Tekniknya ditulis ulang untuk kerangka Gaspol; gambar, nama, dan suara mereka tidak dipakai.

| Yang diamati | Dari | Di Gaspol | Bumbu sendiri |
|---|---|---|---|
| Kaki yang menapak diam di tanah | Tarkam | `Kid.gait`, `Kid.leg` (world.js) | kuda-kuda duel, kaki menyambar bola |
| Pose menyambung antar gerakan | Tarkam | `Kid.pose` | |
| Baju dan rambut tertiup angin | Bicycle Kicks | `blow`, `BLOW` (kids3d.js) | kuncir ikut berayun |
| Rumput dan garis saat ngebut | Bicycle Kicks | `rush` (show.js) | warna tim |
| Lawan menekan, mundur, menekan lagi | Tarkam | `pressing`, `hunt` (feel.js) | adu bahu: `shoulders` |
| Bola dibawa kaki saat berbalik dan berhenti | masukan main sendiri | `trap` (feel.js), `gait` (world.js) | sisi dalam kaki atau telapak, bola diinjak saat diam |
| Tombol berganti arti saat bertahan | Tarkam | `defending`, `swap`, `chase` (index.html) | REBUT dan BANTU |
| Gocek, tipuan tembak, cungkil | Tarkam | `trick`, `fool` (index.html) | kiper ikut tertipu |
| Tembakan melengkung | Tarkam | `stepBall`, `tune.curl` | |
| Tayangan ulang gol | Tarkam | show.js | salto diperlambat |
| Hit-stop, getar, bola gepeng, teriakan teman, penonton | Tarkam | show.js | |
| Kiper terbang, mendarat, menggulung, bangun | Tarkam | `DIVE` (moves.js) | tinggi lompatan ikut bola, sarung tangan mengejar bola |
| Kiper memegang, melempar, menendang bola | Tarkam | `grab`, `throw`, `punt` (moves.js), `carry` (feel.js) | tangan dihitung menempel ke bola |
| Selebrasi berbeda-beda | Tarkam | `PLAY`, `TAUNT` (moves.js) | sembilan gaya mengejek dan balon kata |
| Tim yang kebobolan bereaksi | Tarkam | `feelings` (moves.js) | menyingkir ke belakang, jalan lemas, kiper memukul rumput |
