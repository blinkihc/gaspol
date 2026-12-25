# Gaspol

Game bola taman 2 lawan 2 di browser: anak-anak bergaya kartun, tendangan salto slow-motion, dan taman yang berubah dari siang ke malam.

**Main:** buka `prototypes/gaspol/index.html` di browser.

| Aksi | Tab | Keyboard |
|---|---|---|
| Lari | geser jari di kiri | WASD atau panah |
| Tembak (tahan = kencang) | TEMBAK | Spasi |
| Oper | OPER | J |
| Lambung | LAMBUNG | K |
| Gocek / tekel | GOCEK / TEKEL | L |

Salto: tekan LAMBUNG, lalu TEMBAK saat bola turun.

Semua angka permainan ada di `prototypes/gaspol/config.js`. Brief game ada di `design/game-brief.md`.
Skill game development ada di `.claude/skills/`, dari [awesome-gamedev-agent-skills](https://github.com/gamedev-skills/awesome-gamedev-agent-skills) (Apache-2.0) dan [Claude Code Game Studios](https://github.com/Donchitos/Claude-Code-Game-Studios) (MIT), serta [rea-games](https://github.com/erkamyaman/rea-games) (MIT).

## Karakter

Keempat anak dibentuk dengan kode di `prototypes/gaspol/kids3d.js`, dengan ukuran dari character sheet di `references/`. Warna, mata, alis, mulut, dan ukuran badan tiap anak ada di `SHEETS` di bagian atas file itu.

## Gerak dan kiper

Gerak badan, sentuhan bola, ancang-ancang tendangan, dan kiper ada di `prototypes/gaspol/feel.js`; angkanya di `config.js`. Jempol kiri dekat = lari biasa, didorong sampai lingkaran luar (atau tahan Shift) = ngebut: lebih cepat, tapi bola lebih jauh dari kaki dan belokan melebar. TONO dan DEWI adalah kiper bot dan tidak bisa dimainkan.
