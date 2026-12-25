# Jurus: gocek dan salto situasional

Status: terpasang (`prototypes/gaspol/skills.js`). Angka peluang ada di `config.js` dan di awal tiap jurus.

Tombol tidak bertambah. Game memilih varian dari situasi saat tombol ditekan.

## Gocek (tombol GOCEK / L)

Diperiksa dari atas ke bawah; yang pertama cocok dipakai.

| Jurus | Dipilih kalau | Lama | Hasil |
|---|---|---|---|
| Pelangi | lawan sedang meluncur tekel ke arahmu, atau dua lawan rapat di depan | 1,0 dtk | bola lewat di atas kepala; paling lama, paling berisiko |
| Lidah ular | lawan datang dari samping depan, atau analog diarahkan menyerong | 0,66 dtk | keluar ke sisi yang berlawanan dari pancingan |
| Putar badan | lawan tepat di depan dan kamu lari kencang | 0,82 dtk | badan menutupi bola selama berputar |
| Gunting | lawan menunggu di depan dan kamu pelan atau diam | 0,95 dtk | lawan salah langkah, keluar menyerong |

Tanpa lawan di dekatmu: gunting. TEMBAK ditahan lalu GOCEK tetap jadi tembakan palsu. Jurus yang sama berulang kali makin mudah dibaca lawan (aturan lama, dihitung per jurus).

## Salto (TEMBAK saat bola di udara)

| Jurus | Dipilih kalau | Bola dikenai | Hasil |
|---|---|---|---|
| Kalajengking | kamu menunggu sampai bola turun (di bawah 2 m) di belakang badan | dua tumit, di atas punggung | melambung, kiper telat membaca |
| Gunting samping | umpan datang dari sisi lapangan | punggung kaki, setinggi dada | mendatar dan paling kencang |
| Salto belakang | bola masih tinggi, atau analog ditarik menjauhi gawang | punggung kaki, di atas kepala | dari titik tertinggi, sulit diblok |

Penerima umpan lambung otomatis berbalik ke arah bola, jadi pembeda salto belakang dan kalajengking adalah kapan TEMBAK ditekan, bukan arah badan.
