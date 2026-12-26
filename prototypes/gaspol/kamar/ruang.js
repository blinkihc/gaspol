'use strict';
// Pintu ke game: puts the character on the stage onto one of the six players, and goes back to the match. The other side is regu.js.
try { if (!window.claude && parent !== window && parent.claude) window.claude = { use: n => parent.claude.use(n) }; } catch { /* opened somewhere else: saves stay on this device */ }
const RUANG = {
  pemain: [], sibuk: '',
  kirim(m) { parent.postMessage(m, '*'); },
  lukis() {
    const el = document.getElementById('regu'), nama = STUDIO.T.nama; el.replaceChildren(); const h = document.createElement('h2'); h.textContent = 'Siapa yang memakai ' + nama + '?'; el.append(h); const g = document.createElement('div'); g.className = 'pemain'; el.append(g);
    for (const p of this.pemain) { const k = document.createElement('div'); k.style.setProperty('--t', p.warna); const b = document.createElement('button'); b.className = 'orang'; b.disabled = !!this.sibuk; b.dataset.untuk = p.id; const a = document.createElement('b'), s = document.createElement('small'); a.textContent = p.id; s.textContent = this.sibuk === p.id ? 'Sedang berganti…' : p.tokoh ? 'Memakai ' + p.tokoh : p.tim + (p.kiper ? ', kiper' : ''); b.append(a, s); b.onclick = () => this.pasang(p.id, STUDIO.T); k.append(b);
      if (p.tokoh) { const x = document.createElement('button'); x.className = 'asli'; x.textContent = 'Kembalikan'; x.disabled = !!this.sibuk; x.setAttribute('aria-label', 'Kembalikan tampilan asli ' + p.id); x.onclick = () => this.pasang(p.id, null); k.append(x); } g.append(k); }
  },
  pasang(id, tokoh) { if (this.sibuk) return; this.sibuk = id; this.lukis(); this.kirim({ gaspol: 'pasang', untuk: id, tokoh: tokoh && JSON.parse(JSON.stringify(tokoh)) }); },
  kabar(s) { const e = document.getElementById('toast'); e.textContent = s; e.classList.add('on'); clearTimeout(this.t); this.t = setTimeout(() => e.classList.remove('on'), 2600); },
  mulai() {
    const b = document.getElementById('b-pasang'), el = document.getElementById('regu'), buka = v => { el.hidden = !v; b.setAttribute('aria-expanded', v); if (v) this.lukis(); };
    if (parent === window) { document.querySelector('.pintu').hidden = true; document.body.classList.add('sendiri'); return; }
    b.onclick = () => buka(el.hidden); document.getElementById('b-game').onclick = () => this.kirim({ gaspol: 'tutup' }); document.getElementById('app').addEventListener('pointerdown', () => { if (!this.sibuk) buka(false); }, true); addEventListener('keydown', e => { if (e.key === 'Escape') el.hidden ? this.kirim({ gaspol: 'tutup' }) : buka(false); });
    addEventListener('message', e => { if (e.source !== parent || !e.data || e.data.gaspol !== 'regu') return; this.pemain = e.data.pemain; this.sibuk = ''; if (e.data.beres) { const p = this.pemain.find(q => q.id === e.data.beres); this.kabar(p.tokoh ? p.id + ' sekarang memakai ' + p.tokoh + '.' : p.id + ' kembali seperti semula.'); } if (e.data.gagal) this.kabar('Belum terpasang. Cek koneksi, lalu coba lagi.'); if (!el.hidden) this.lukis(); }); this.kirim({ gaspol: 'siap' });
  },
};
