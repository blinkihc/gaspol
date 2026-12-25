'use strict';
// What makes a match feel alive around the rules: held hits, buzz, a squashy ball, calls from the teammate, the crowd, and the replay.
const pick1 = list => list[Math.floor(fr(0, list.length))];
function buzz(ms) { if (touch && !muted) try { navigator.vibrate && navigator.vibrate(ms); } catch (_) { /* not on this device */ } }
function freeze(t) { state.freeze = Math.max(state.freeze || 0, t); } // hit-stop: the picture holds for a moment, longer for bigger hits
function thrill(k) { state.heat = Math.max(state.heat || 0, k); }     // how excited the park is

// ---- The ball: stretched by speed, flattened by a bounce ----------------------------------------------------
const ballHold = new THREE.Group(), bAxis = new V3(1, 0, 0), bTo = new V3(), bQ = new THREE.Quaternion(), bInv = new THREE.Quaternion(), bRoll = new THREE.Quaternion(); let bLong = 1, bFlat = 0, bLastVy = 0;
function drawBall(b, x, y, z, dt) {
  const dx = x - ballHold.position.x, dz = z - ballHold.position.z, dl = len(dx, dz), sp = len(b.vx, b.vy, b.vz); ballHold.position.set(x, y - .06, z);
  if (dl > .001 && dl < 2) { axis.set(dz / dl, 0, -dx / dl); bRoll.premultiply(roll.setFromAxisAngle(axis, dl / .21)); }
  if (dt > 0) { if (bLastVy < -3 && b.vy > .5) bFlat = Math.min(.4, -bLastVy * .045); bLastVy = b.vy; bFlat *= Math.exp(-15 * dt); bLong += (1 + clamp((sp - 8) / 18, 0, 1) * .42 - bLong) * (1 - Math.exp(-20 * dt)); }
  if (sp > .5) bTo.set(b.vx, b.vy, b.vz).normalize(); bQ.setFromUnitVectors(bAxis, bTo); const thin = 1 / Math.sqrt(bLong);
  if (bFlat > .02) { ballHold.quaternion.identity(); ballHold.scale.set(1 + bFlat * .5, 1 - bFlat, 1 + bFlat * .5).multiplyScalar(.78); ballMesh.quaternion.copy(bRoll); }
  else { ballHold.quaternion.copy(bQ); ballHold.scale.set(bLong, thin, thin).multiplyScalar(.78); ballMesh.quaternion.copy(bInv.copy(bQ).invert()).multiply(bRoll); }
}

// ---- The teammate calls, the ring shows who gets the pass --------------------------------------------------
function calls(dt) {
  const s = state, o = s.ball.owner, m = o && !o.team && !o.role ? mate(o) : null; s.callT = Math.max(0, (s.callT || 0) - dt); if (s.bubble && (s.bubble.t += dt) > 1.1) s.bubble = null;
  s.held = m ? (s.held || 0) + dt : 0; if (s.held < 1.2 || s.callT > 0 || foes(m).some(q => dist(q, m) < 2.3)) return;
  const ahead2 = m.x > o.x + 2 && m.x > 6; s.bubble = { p: m, t: 0, s: ahead2 ? pick1(['LAMBUNG!', 'UMPAN SINI!']) : pick1(['OPER!', 'SINI!', 'KOSONG NIH!']) }; s.callT = 5.5; tone(520, .07, 'square', .06, 700); tone(620, .1, 'square', .06, 560, .09);
}
function drawBubble() {
  const c = state.bubble; if (!c || scene !== 'play') return; const [x0, y0] = project(c.p.x, 2.75, c.p.z), l = c.l || 1.1, z = Math.min(1, c.t / .1) * (c.t > l - .1 ? Math.max(0, l - c.t) * 10 : 1); ctx.font = `30px ${FONT}`; const w = ctx.measureText(c.s).width + 34, x = clamp(x0, w / 2 + 10, W - w / 2 - 10), y = Math.max(y0 - 30, 110);
  ctx.save(); ctx.translate(x, y); ctx.scale(z, z); panel(-w / 2, -24, w, 46, 20, '#ffffff'); ctx.beginPath(); ctx.moveTo(-9, 20); ctx.lineTo(0, 37); ctx.lineTo(11, 20); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#2a1a3e'; ctx.stroke(); text(c.s, 0, 1, 30, '#2a1a3e'); ctx.restore();
}

// ---- The crowd: a murmur that swells near a goal --------------------------------------------------------------
let bed = null;
function crowdSound() {
  if (!audio) return; const s = state;
  try {
    if (!bed) { noise(.02, .001, 500); if (!noiseBuf) return; const ac = audio.ac, src = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); src.buffer = noiseBuf; src.loop = true; f.type = 'bandpass'; f.frequency.value = 620; f.Q.value = .7; g.gain.value = 0; src.connect(f).connect(g).connect(audio.out); src.start(); bed = { f, g, v: 0 }; }
    const near = clamp((Math.abs(s.ball.x) - 6) / 9, 0, 1), want = scene === 'play' ? .035 + .06 * near + .13 * (s.heat || 0) : scene === 'replay' ? .05 : .015; bed.v += (want - bed.v) * .06; bed.g.gain.value = bed.v * (.88 + .12 * Math.sin(cam.orbit * 5.3)); bed.f.frequency.value = 560 + 420 * (s.heat || 0) + 160 * near;
  } catch (_) { /* no crowd on this device */ }
}

// ---- Running flat out: grass flies off the shoes, streaks hang in the air ---------------------------------------
function rush(p, dt) {
  const v = len(p.vx, p.vz), fast = p.run && v > 6.4 && p.anim === 'run' && !p.role; p.rush = fast ? (p.rush || 0) + dt : 0; if (!fast) return; const ux = p.vx / v, uz = p.vz / v, own = state.ball.owner === p;
  if (p.rush === dt) { ring(p.x - ux * .3, .06, p.z - uz * .3, 1.5, 0xffffff, .28); emit(solids, 5, { x: p.x - ux * .3, y: .1, z: p.z - uz * .3, vx: -ux * 2.5, vz: -uz * 2.5, c: 0xf4ecd8, v0: .5, v1: 1.6, flat: true, k: PUFF, s0: .22, s1: .42, grow: 1.1, o: .7 }); noise(.14, own ? .16 : .06, 500, 1500, 1.4); }
  p.chip = (p.chip || 0) - dt; if (p.chip > 0) return; p.chip = .055;
  emit(solids, 1, { x: p.x - ux * .35, y: .08, z: p.z - uz * .35, r: .12, ry: .02, vx: -ux * 2, vy: 1.6, vz: -uz * 2, c: [0x6fc23a, 0x9bd04a, 0x4f9f2c], v0: .3, v1: 1.3, g: 9, k: PAPER, s0: .07, s1: .14, l0: .3, l1: .5 });
  if (own) emit(sparks, 1, { x: p.x - ux * .5, y: 1, z: p.z - uz * .5, r: .22, ry: .8, vx: -ux * 1.4, vz: -uz * 1.4, c: TEAM[p.team].fx, v0: 0, v1: .3, k: DOT, s0: .1, s1: .26, l0: .2, l1: .4 });
}

// ---- Replay: the last seconds are kept as plain numbers and played back by the same drawing code -------------------
const TAPE = 660, PF = ['x', 'y', 'z', 'vx', 'vz', 'at', 'af', 'as', 'brake', 'tap', 'ready', 'duel', 'duelSide', 'reach', 'tw', 'tm', 'tq', 'side', 'stun', 'face'], BF = ['x', 'y', 'z', 'vx', 'vy', 'vz'], MOVES = ['run', 'kick', 'bike', 'slide', 'trick', 'fake', 'tumble', 'wobble', 'dive', 'hold', 'save', 'cheer', 'plane', 'sad', 'throw', 'punt', 'parry', 'pala', 'protes', 'gebuk', 'lemas', ...Object.keys(DRIBBLE), ...Object.keys(VOLLEY)], KINDS = [null, 'shot', 'fire', 'bike'];
const PN = PF.length + 1, FN = PN * 6 + BF.length + 8, tape = { data: new Float32Array(TAPE * FN), n: 0, strike: -9, goal: -9 };
function wipe() { tape.n = 0; tape.strike = tape.goal = -9; }
function record() {
  const s = state, b = s.ball, D = tape.data, o = (tape.n++ % TAPE) * FN; let k = o;
  for (const p of s.players) { for (const f of PF) D[k++] = +p[f] || 0; D[k++] = MOVES.indexOf(p.anim); }
  for (const f of BF) D[k++] = b[f]; D[k++] = s.t; D[k++] = b.owner ? b.owner.i : -1; D[k++] = b.shot ? KINDS.indexOf(b.shot.kind) : 0; D[k++] = b.shot ? b.shot.team : 0; D[k++] = (b.lob ? 1 : 0) + (b.passTo ? 2 : 0); D[k++] = s.bike && !s.bike.done ? 1 : 0; D[k++] = s.sel; D[k++] = s.charge;
}
const tapeT = i => tape.data[(i % TAPE) * FN + PN * 6 + BF.length], play2 = { at: 0, end: 0, i: 0, view: null, done: null };
function startReplay(done) {
  const first = Math.max(0, tape.n - TAPE); if (tape.goal < 0 || tape.n - first < 40) return done(); if (tape.strike < tape.goal - 2.6) tape.strike = tape.goal - .5; // walked in
  const s = state; play2.i = first; play2.at = Math.max(tapeT(first), Math.min(tape.strike - 1.1, tape.goal - 1.7)); play2.end = Math.min(tapeT(tape.n - 1), tape.goal + .42); play2.done = done; play2.t = 0;
  play2.view = { ...s, phase: 'play', shake: 0, flash: 0, lines: 0, word: null, bubble: null, bike: null, ball: { ...s.ball }, players: s.players.map(p => ({ ...p })) }; play2.slow = 1; play2.cut = true; trail.pts.length = 0; sparks.list.length = solids.list.length = 0; scene = 'replay'; tone(300, .25, 'sawtooth', .1, 1200); noise(.3, .3, 400, 3000, 2);
}
function showFrame() {
  const V = play2.view, D = tape.data; while (play2.i < tape.n - 2 && tapeT(play2.i + 1) <= play2.at) play2.i++; const t0 = tapeT(play2.i), t1 = tapeT(play2.i + 1), k = clamp((play2.at - t0) / (t1 - t0 || 1), 0, 1); let a = (play2.i % TAPE) * FN, c = ((play2.i + 1) % TAPE) * FN;
  V.players.forEach(p => { const m = D[a + PN - 1], same = m === D[c + PN - 1]; for (const f of PF) { let x = D[a], y = D[c]; if (f === 'face') y = x + Math.atan2(Math.sin(y - x), Math.cos(y - x)); p[f] = f === 'at' && !same ? x : f === 'at' && y < x ? x : lerp(x, y, k); a++; c++; } p.anim = MOVES[m] || 'run'; a++; c++; p.px = p.x; p.py = p.y; p.pz = p.z; p.pf = p.face; });
  const b = V.ball; for (const f of BF) b[f] = lerp(D[a++], D[c++], k); b.px = b.x; b.py = b.y; b.pz = b.z; V.t = play2.at; a++; b.owner = D[a] < 0 ? null : V.players[D[a]]; const kind = KINDS[D[a + 1]]; b.shot = kind ? { kind, team: D[a + 2] } : null; b.lob = null; b.passTo = D[a + 3] & 2 ? V.players[0] : null; V.bike = D[a + 4] ? { done: false, p: V.players[0] } : null; V.sel = D[a + 5]; V.charge = D[a + 6];
}
function stepReplay() {
  const V = play2.view, near = (t, l, r) => play2.at > t - l && play2.at < t + r, slow = near(tape.strike, .42, .16) || near(tape.goal, .2, .3); play2.t += STEP; play2.slow += ((slow ? .34 : 1) - play2.slow) * .3; const was = play2.at; play2.at = Math.min(play2.end, play2.at + STEP * play2.slow); showFrame();
  const b = V.ball, w = V.players[state.scorer.i], gap3 = dist(w, b), close = clamp(1 - gap3 / 9, .3, .6), fx = lerp(b.x, w.x, close), fy = clamp(lerp(b.y + .35, w.y + 1.15, Math.max(.5, close)), .8, 2.5), fz = lerp(b.z, w.z, close), sd = dirOf(state.scoredBy); cam.orbit += STEP;
  const ang = clamp(-sd * .66 + Math.sin(play2.t * .5) * .4, -1.05, 1.05), far = 5.6 + clamp(gap3 - 2, 0, 6) * .45 + clamp(b.y - 2, 0, 3) * .6 + Math.sin(play2.t * .33) * .6; wantP.set(clamp(fx + Math.sin(ang) * far, -FX + 2.6, FX - 2.6), .95 + Math.sin(play2.t * .5 + 1) * .25, clamp(fz + Math.cos(ang) * far, 2.6, FZ + 2.5)); wantL.set(fx, fy, fz); // low, beside the run, looking toward the goal
  for (const p of V.players) if (len(p.x - wantP.x, p.z - wantP.z) < 1.5) wantP.y = 2.3; if (play2.cut) { cam.p.copy(wantP); cam.l.copy(wantL); cam.fov = 40; play2.cut = false; } else { cam.p.lerp(wantP, .06); cam.l.lerp(wantL, .16); cam.fov += (40 - cam.fov) * .1; }
  V.shake = Math.max(0, V.shake - STEP * 1.7); V.flash = Math.max(0, V.flash - STEP * 3); V.lines = near(tape.strike, .05, .2) ? .5 : Math.max(0, V.lines - STEP * 2);
  if (was < tape.strike && play2.at >= tape.strike) { ring(b.x, b.y, b.z, 2.6, TEAM[state.scoredBy].fx, .4, false, 1); burst(b.x, b.y, b.z, 1.5, TEAM[state.scoredBy].fx, .22); emit(sparks, 20, { x: b.x, y: b.y, z: b.z, c: [TEAM[state.scoredBy].fx, 0xffffff], v0: 3, v1: 9, k: STAR, s0: .2, s1: .5 }); sfx.shot(1); V.shake = .4; }
  if (was < tape.goal && play2.at >= tape.goal) { boom(b.x, b.y, b.z, TEAM[state.scoredBy].fx, 1.8); shakeNet(Math.sign(b.x)); V.shake = .6; V.flash = .2; state.shake = state.flash = state.lines = 0; }
  if (play2.at >= play2.end || pressed('Enter') || pressed('Space') || pressed('KeyJ')) { hit.clear(); trail.pts.length = 0; scene = 'play'; play2.done(); }
}
function drawReplay() {
  const real = state; state = play2.view; try { draw3D(); ctx.clearRect(0, 0, W, H); const [x, y] = project(state.ball.x, state.ball.y, state.ball.z); if (state.lines > .02) speedLines(state.lines, x, y); if (state.flash > .01) { ctx.fillStyle = `rgba(255,250,225,${state.flash * .75})`; ctx.fillRect(0, 0, W, H); } } finally { state = real; }
  const h = H * .1 * smooth(play2.t / .25); ctx.fillStyle = '#1c1030'; ctx.fillRect(0, 0, W, h); ctx.fillRect(0, H - h, W, h); panel(24, 18, 172, 50, 12, '#e8402a'); if (Math.sin(play2.t * 7) > -.3) { ctx.beginPath(); ctx.arc(50, 43, 8, 0, 7); ctx.fillStyle = '#fff'; ctx.fill(); } text('ULANG', 68, 45, 32, '#fff', 'left');
  text(`${real.scorer.name}${real.kind === 'bike' ? ` - ${VOLLEY[real.volley].name}!` : ''}`, W / 2, H - h / 2, 32, '#ffd23f'); text(touch ? 'Sentuh: lewati' : 'SPASI: lewati', W - 28, H - h / 2, 24, '#fff', 'right');
}
