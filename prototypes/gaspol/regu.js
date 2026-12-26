'use strict';
// Regu: which character from the dressing room (kamar.html) each player wears. Nobody chosen: the kids look as they always did.
// Only looks change. Joints, moves, sizes on the pitch and every rule stay the game's own.
const REGU = {
  isi: {}, tunda: {}, waktu: 0, // tunda: chosen, but its clothes could not be fetched this time
  bingkai: null, db: null, KUNCI: 'gaspol-regu',
  get terbuka() { return !!this.bingkai; },
  sebut(name) { const t = this.isi[name]; return t ? t.nama.toUpperCase().slice(0, 14) : name; }, // the name over a player's head
  baca(o) { const n = {}; for (const l of LOOKS) if (o && o[l.name]) try { n[l.name] = LEMARI.rapikan(o[l.name]); } catch { /* not a character: that player keeps the usual look */ } return n; },
  simpan() { this.waktu = Date.now(); const s = JSON.stringify({ waktu: this.waktu, isi: { ...this.tunda, ...this.isi } }); try { localStorage.setItem(this.KUNCI, s); } catch { } if (this.db) this.db.doc('regu/susunan').set({ waktu: this.waktu, isi: JSON.stringify({ ...this.tunda, ...this.isi }) }).catch(() => { }); },

  async pakai(name, t) { // t: a character, or null for the usual look
    const i = LOOKS.findIndex(l => l.name === name); if (i < 0) throw new Error('Pemain tidak dikenal.'); if (t) { t = LEMARI.rapikan(t); await LEMARI.muat(t); LEMARI.pasang({ [name]: t }); this.isi[name] = t; } else { delete LEMARI.dandanan[name]; delete this.isi[name]; } delete this.tunda[name];
    const old = kids[i], k = new Kid(LOOKS[i]); k.ph = old.ph; measureVolleys([k]); k.root.position.copy(old.root.position); k.root.rotation.copy(old.root.rotation); scene3.add(k.root); scene3.remove(old.root); this.buang(old); kids[i] = k; if (state) state.players[i].name = this.sebut(name);
  },
  buang(k) { k.root.traverse(o => { if (!o.isMesh) return; o.geometry.dispose(); if (o.material.map) o.material.map.dispose(); o.material.dispose(); if (o.skeleton) o.skeleton.dispose(); }); for (const n in k.faces) k.faces[n].dispose(); },
  async susun(isi) { for (const l of LOOKS) if (isi[l.name] || this.isi[l.name]) try { await this.pakai(l.name, isi[l.name] || null); } catch (e) { this.tunda[l.name] = isi[l.name]; console.warn('regu', l.name, e); } },

  siap() { // before the first picture; a slow line never holds the game back for long
    let s = null; try { s = JSON.parse(localStorage.getItem(this.KUNCI)); } catch { } const isi = this.baca(s && s.isi); this.waktu = (s && +s.waktu) || 0; this.sambung(); return Object.keys(isi).length ? Promise.race([this.susun(isi), new Promise(r => setTimeout(r, 6000))]) : null;
  },
  async sambung() { // the same line-up on the owner's other devices, where the page can keep data
    try { const db = window.claude && claude.use ? await claude.use('db') : null; if (!db) return; this.db = db; const d = await db.doc('regu/susunan').get(), v = d.exists && !(d.metadata && d.metadata.fromCache) ? d.data() : null; if (v && +v.waktu > this.waktu && scene === 'title') { this.waktu = +v.waktu; await this.susun(this.baca(JSON.parse(v.isi))); try { localStorage.setItem(this.KUNCI, JSON.stringify({ waktu: this.waktu, isi: this.isi })); } catch { } } else if (this.waktu && !(v && +v.waktu >= this.waktu)) this.db.doc('regu/susunan').set({ waktu: this.waktu, isi: JSON.stringify({ ...this.tunda, ...this.isi }) }).catch(() => { }); } catch { /* this device's own copy is enough */ }
  },

  // ---- The dressing room, open over the title -----------------------------------------------------------------------------
  buka() { if (this.bingkai) return; const f = this.bingkai = document.createElement('iframe'); f.src = 'kamar.html'; f.title = 'Kamar Ganti'; f.allow = 'clipboard-write'; f.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;border:0;z-index:5;background:#3d8fe2'; f.onload = () => f.focus(); document.body.append(f); down.clear(); hit.clear(); },
  tutup() { if (!this.bingkai) return; this.bingkai.remove(); this.bingkai = null; hit.clear(); down.clear(); window.focus(); sfx.tick(); },
  kabari(x = {}) { if (this.bingkai) this.bingkai.contentWindow.postMessage({ gaspol: 'regu', pemain: LOOKS.map(l => ({ id: l.name, tim: TEAM[l.team].name, warna: TEAM[l.team].css, kiper: !!l.role, tokoh: this.isi[l.name] ? this.isi[l.name].nama : '' })), ...x }, '*'); },
};
addEventListener('message', async e => {
  if (!REGU.bingkai || e.source !== REGU.bingkai.contentWindow || !e.data) return; const { gaspol, untuk, tokoh } = e.data;
  if (gaspol === 'tutup') REGU.tutup(); else if (gaspol === 'siap') REGU.kabari();
  else if (gaspol === 'pasang') try { await REGU.pakai(String(untuk), tokoh || null); REGU.simpan(); REGU.kabari({ beres: String(untuk) }); } catch (x) { REGU.kabari({ gagal: String(untuk) }); }
});
