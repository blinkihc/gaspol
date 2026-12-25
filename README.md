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
Skill game development ada di `.claude/skills/`, dari [awesome-gamedev-agent-skills](https://github.com/gamedev-skills/awesome-gamedev-agent-skills) (Apache-2.0) dan [Claude Code Game Studios](https://github.com/Donchitos/Claude-Code-Game-Studios) (MIT).

## Menambah karakter dari gambar

Butuh satu gambar pose T (depan, samping menghadap kiri, belakang) dengan latar polos:

```
pip install numpy scipy pillow scikit-image
python3 tools/sheet_to_kid.py references/raka-sheet.png RAKA prototypes/gaspol/kids/raka.js
```

Kalau proporsinya beda atau ada kuncir, taruh titik-titik badannya di `<nama gambar>.json` di sebelah gambarnya (contoh: `references/sari-sheet.json`).

Lalu tambahkan `<script src="kids/<nama>.js"></script>` sebelum `world.js` di `index.html`.
