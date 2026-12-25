'use strict';
// How the kids and the ball move: bodies with weight, and a ball that rolls between touches of the foot.
const blank = () => ({ run: false, act: null, af: 0, as: 0, brake: 0, tap: 0, ready: 0, duel: 0, duelSide: 0, reach: 0, tw: 0, tm: 0, tq: 0, ex: 0, ez: 0 });

function topSpeed(p) {
  const s = state, b = s.ball; let v = p.run ? tune.sprint_speed : tune.jog_speed;
  if (p.team) v *= lerp(tune.ai_speed_start, tune.ai_speed_end, ramp01());
  if (b.lob && b.lob.to === p) return Math.max(v, tune.sprint_speed) * 1.12; // the lob waits for nobody
  if (b.owner === p) v *= tune.dribble_slow;
  if (s.charge >= 0 && p.i === s.sel) v *= .75;
  if (p.act || (p.anim === 'kick' && p.at < .24)) v *= .62;
  return v;
}
// One step of a body with weight. Speeding up, braking and turning each have their own limit, so a sprint starts slowly and turns wide.
function weigh(v, wx, wz, own, dt) {
  const s = len(v.vx, v.vz), w = len(wx, wz), fast = clamp(s / tune.sprint_speed, 0, 1);
  const fx = s > .3 ? v.vx / s : w ? wx / w : 0, fz = s > .3 ? v.vz / s : w ? wz / w : 1;
  const dx = wx - v.vx, dz = wz - v.vz, along = dx * fx + dz * fz, side = dz * fx - dx * fz;
  const go = (along > 0 ? lerp(tune.start_accel, tune.top_accel, fast) : tune.brake) * dt, grip = tune.grip * (1 - .35 * fast) * (own ? .88 : 1) * dt;
  const a = clamp(along, -go, go), c = clamp(side, -grip, grip);
  v.vx += fx * a - fz * c; v.vz += fz * a + fx * c; return [a / dt, -c / dt];
}
function turn(p, to, rate, dt) { let e = to - p.face; e = Math.atan2(Math.sin(e), Math.cos(e)); p.face += clamp(e, -rate * dt, rate * dt) * (Math.abs(e) < .15 ? .5 : 1); }
function runStep(p, dt) {
  const s = state, b = s.ball, own = b.owner === p, sp = topSpeed(p), T = own && b.trap && b.trap.o === p ? b.trap : null, before = len(p.vx, p.vz); let wx = p.mx * sp, wz = p.mz * sp;
  if (T && !T.on) { const d = dist(p, b) || 1, v = d > .62 ? sp : 1.2; wx = (b.x - p.x) / d * v; wz = (b.z - p.z) / d * v; } else if (T) { wx *= .8; wz *= .8; } // no turning away before the foot is on the ball
  const [af, as] = weigh(p, wx, wz, own, dt), v = len(p.vx, p.vz), want = len(wx, wz); p.af += (af - p.af) * .22; p.as += (as - p.as) * .22;
  const braking = before > 2.4 && af < -tune.brake * .6 && (wx * p.vx + wz * p.vz <= 0 || want < 1); p.brake += ((braking ? 1 : 0) - p.brake) * (braking ? .3 : .16);
  if (braking && before > 4.5 && p.brake > .4) emit(solids, 1, { x: p.x + p.vx * .05, y: .08, z: p.z + p.vz * .05, c: [0xe9e3bd, 0x9bd04a], v0: .6, v1: 2, k: PUFF, s0: .16, s1: .34, grow: 1.1, o: .6 });
  // a defender close to the carrier squares up to the ball and shuffles
  const o = b.owner, mark = o && o.team !== p.team && !p.run && dist(p, b) < 3.4; p.ready += ((mark || (!own && dist(p, b) < 6 && v < 1) ? 1 : 0) - p.ready) * .1;
  if (p.act) turn(p, p.act.aim, 20, dt);
  else if (T) turn(p, T.on ? T.a : Math.atan2(b.x - p.x, b.z - p.z), 24, dt);
  else if (mark || (!own && v < .6 && want < .3)) turn(p, Math.atan2(b.x - p.x, b.z - p.z), 9, dt);
  else if (v > .5 || want > .3) turn(p, Math.atan2(p.vx * .7 + wx * .4, p.vz * .7 + wz * .4), lerp(16, 10, clamp(v / tune.sprint_speed, 0, 1)), dt);
}
function ahead(p, T) { // where this kid will be in T seconds with the stick held as it is now
  const q = { x: p.x, z: p.z, vx: p.vx, vz: p.vz }, sp = topSpeed(p), n = Math.max(1, Math.round(T * 30)), h = T / n;
  for (let i = 0; i < n; i++) { weigh(q, p.mx * sp, p.mz * sp, true, h); q.x += q.vx * h; q.z += q.vz * h; } q.x = clamp(q.x, -FX + .3, FX - .3); q.z = clamp(q.z, -FZ - OUT + .4, FZ + OUT - .4); return q;
}
// A turn with the ball: the foot gets to it first, then ball, foot and body come round together. The far foot pushes it across; a sharp turn or a stop is done with the sole.
const angle = a => Math.atan2(Math.sin(a), Math.cos(a));
function trap(o, h, moving, dt) { // true while the foot has the ball
  const b = state.ball, T = b.trap, far = dist(o, b), at = Math.atan2(b.x - o.x, b.z - o.z); T.t += dt; let e = angle(h - (T.on ? T.a : at));
  if (!T.on) { T.sg = e < 0 ? -1 : 1; T.sharp = Math.abs(e) > 1.9 || !moving; T.span = Math.max(.3, Math.abs(e)); o.tq = -T.sg; o.tm = T.sharp ? 2 : 1; const s = len(b.vx, b.vz), n = Math.max(0, s - 60 * dt); if (s) { b.vx *= n / s; b.vz *= n / s; } b.x += b.vx * dt; b.z += b.vz * dt; if (T.t > .04 && far < 1) { T.on = true; T.a = at; T.r = far; } else if (T.t > .6) b.trap = null; return true; }
  if (Math.abs(e) > 2.5) e = T.sg * Math.abs(e); const w = tune.turn_ball * dt, k = clamp(Math.abs(e) / T.span, 0, 1), r = T.sharp ? .46 - .1 * Math.sin(Math.PI * k) : .5, ox = b.x, oz = b.z; T.a += clamp(e, -w, w); T.r += (r - T.r) * (1 - Math.exp(-16 * dt));
  b.x = o.x + Math.sin(T.a) * T.r; b.z = o.z + Math.cos(T.a) * T.r; b.vx = (b.x - ox) / dt; b.vz = (b.z - oz) / dt; if (Math.abs(angle(h - T.a)) < .2 && (moving || len(o.vx, o.vz) < .5)) { b.trap = null; b.tch = 0; b.since = 1; b.go = moving; if (moving) { b.hx = Math.sin(h); b.hz = Math.cos(h); } } return true;
}
// The ball at a kid's feet. Each touch rolls it to where the foot will be next; between touches it only rolls.
function dribble(o, dt) {
  const b = state.ball, L = len(o.mx, o.mz), v = len(o.vx, o.vz), ox = b.x, oz = b.z, far = dist(o, b);
  const hx = L > .15 ? o.mx / L : Math.sin(o.face), hz = L > .15 ? o.mz / L : Math.cos(o.face); b.tch -= dt; b.y += (.27 - b.y) * (1 - Math.exp(-16 * dt));
  const hold = (x, z, k) => { const q = 1 - Math.exp(-k * dt); b.x += (x - b.x) * q; b.z += (z - b.z) * q; b.vx = (b.x - ox) / dt; b.vz = (b.z - oz) / dt; b.tch = 0; };
  if (b.trap && (b.trap.o !== o || o.act || o.anim !== 'run')) b.trap = null; let foot = 0;
  if (o.anim === 'trick' && o.how === 'chip') { const k = clamp(o.at / .34, 0, 1); hold(o.x + Math.sin(o.face) * (.3 + .4 * k), o.z + Math.cos(o.face) * (.3 + .4 * k), 30); b.y = .27 + 1.35 * Math.sin(Math.PI * k); }
  else if (o.anim === 'fake') hold(o.x + Math.sin(o.face) * .5, o.z + Math.cos(o.face) * .5, 22);
  else if (o.anim === 'trick') { const a = o.face + Math.sin(o.at * 24) * .9; hold(o.x + Math.sin(a) * .42, o.z + Math.cos(a) * .42, 26); }
  else if (o.act) hold(o.x + Math.sin(o.act.aim) * .52 + o.vx * .03, o.z + Math.cos(o.act.aim) * .52 + o.vz * .03, 20);
  else if (v < .5 && L < .15) { b.trap = null; hold(o.x + Math.sin(o.face) * .46, o.z + Math.cos(o.face) * .46, 9); if (o.tw < .1) { o.tm = 2; o.tq = -1; } foot = o.tm === 2 ? 1 : 0; } // resting under the sole
  else if (o.anim === 'run' && (b.trap || (far < 1.25 && (Math.abs(angle(Math.atan2(hx, hz) - Math.atan2(b.x - o.x, b.z - o.z))) > .75 || (L <= .15 && b.go && v > 2.2))))) { b.trap ||= { o, t: 0, on: false }; trap(o, Math.atan2(hx, hz), L > .15, dt); foot = 1; if (o.tm === 2 && b.trap && b.trap.on && Math.random() < .4) emit(solids, 1, { x: b.x, y: .06, z: b.z, c: 0x9bd04a, v0: .4, v1: 1.6, vy: .8, g: 7, k: PAPER, s0: .06, s1: .12, grow: -1, o: .8 }); }
  else {
    const moving = L > .15, turned = b.hx * hx + b.hz * hz < .9 || b.go !== moving;
    if (turned && b.since > .1) b.tch = Math.min(b.tch, .05); if (b.tch < .075 && far < 1) { if (o.tw < .1) { o.tm = 0; o.tq = 0; } foot = 1; } else if (b.since < .05) foot = 1; // the foot swings out to meet it
    if (far < 1.15 && b.tch <= 0) { // a touch
      const fast = o.run && moving && v > tune.jog_speed * .8, T = fast ? tune.touch_sprint : tune.touch_jog, drag = fast ? 20 : 14, q = ahead(o, T), back = b.hx * hx + b.hz * hz < -.4 ? .2 : 0;
      const tx = q.x + hx * (moving ? .55 : .48), tz = q.z + hz * (moving ? .55 : .48) + back, dx = (tx - b.x) / T, dz = (tz - b.z) / T, d = len(dx, dz) || 1, k = (d + drag * T / 2) / d;
      if (d > .4) { b.vx = dx * k; b.vz = dz * k; } b.drag = drag; b.tch = T; b.since = 0; b.hx = hx; b.hz = hz; b.go = moving; o.tap = 1; if (!o.team) noise(.03, fast ? .16 : .08, 700);
    }
    const s = len(b.vx, b.vz), n = Math.max(0, s - b.drag * dt); if (s > 0) { b.vx *= n / s; b.vz *= n / s; } b.x += b.vx * dt; b.z += b.vz * dt;
    if (far > 1.25) { const q = 1 - Math.exp(-5 * dt); b.x += (o.x + hx * .6 - b.x) * q; b.z += (o.z + hz * .6 - b.z) * q; }
    if (far > 2.6) { b.owner = null; b.last = o; }
  }
  o.tw += (foot - o.tw) * (1 - Math.exp(-(foot ? 34 : 18) * dt)); b.since += dt; b.vy = 0; b.z = clamp(b.z, -FZ - OUT, FZ + OUT);
  if (Math.abs(b.x) > FX - .2) { if (state.phase === 'play' && Math.abs(b.z) < GZ - .15 && b.x * dirOf(o.team) > 0) { if (Math.abs(b.x) > FX) { b.owner = null; b.last = o; return goal(o.team); } } else b.x = clamp(b.x, -FX + .2, FX - .2); }
}
function meet(p, sp = topSpeed(p)) { // the first place where this kid can reach the rolling ball
  const b = state.ball, c = b.passTo ? .25 : .75; let x = b.x, z = b.z;
  for (let t = 0; t < 1.5; t += .05) { const k = (1 - Math.exp(-c * t)) / c; x = clamp(b.x + b.vx * k, -FX + .3, FX - .3); z = clamp(b.z + b.vz * k, -FZ - OUT, FZ + OUT); if (len(x - p.x, z - p.z) - .35 <= sp * .92 * t) break; }
  return { x, z };
}
// A kick starts with the leg going back; the ball leaves when the foot arrives.
function begin(p, kind, a, b) {
  if (p.act) return; if (p.role && p.anim === 'dive') return; const m = mate(p), d = dirOf(p.team), at = kind === 'shoot' ? [d * FX, 0] : [m.x + m.vx * .3 + (kind === 'lob' ? d * 2.2 : 0), m.z + m.vz * .3];
  p.act = { kind, a, b, t: p.role ? tune.keep_wind : tune.kick_wind, aim: Math.atan2(at[0] - p.x, at[1] - p.z) }; setAnim(p, p.role ? (kind === 'lob' ? 'punt' : 'throw') : 'kick');
}
function stepAct(p, dt) {
  const k = p.act; if (!k) return; if (state.ball.owner !== p || p.stun > 0) { p.act = null; return; } k.t -= dt; if (k.t > 0) return;
  p.act = null; const at = p.at; if (k.kind === 'shoot') shoot(p, k.a, k.b); else if (k.kind === 'lob') lob(p); else pass(p, k.a, k.b); p.at = at;
}

// ---- Keepers: nobody steers them. They guard, dive, catch or punch, and give the ball back -----------------
function openMate(p) { // the field kid with the most room and a clear line
  const list = state.players.filter(q => q.team === p.team && !q.role), room = q => Math.min(5, ...foes(q).filter(f => !f.role).map(f => { const dx = q.x - p.x, dz = q.z - p.z, k = clamp(((f.x - p.x) * dx + (f.z - p.z) * dz) / (dx * dx + dz * dz || 1), .1, 1); return len(p.x + dx * k - f.x, p.z + dz * k - f.z); })) - dist(p, q) * .06;
  return room(list[0]) >= room(list[1]) ? list[0] : list[1];
}
function keep(p, dt) {
  const s = state, b = s.ball, d = dirOf(p.team), line = -d * FX, k = b.shot, x0 = Math.abs(b.x - line); p.run = false;
  if (b.owner === p) { p.mx = p.mz = 0; p.think -= dt; if (p.act) return; if (p.anim === 'hold') { const m = openMate(p); turn(p, Math.atan2(m.x - p.x, m.z - p.z), 4, dt); } if (p.think <= 0) begin(p, dist(p, openMate(p)) > 13 ? 'lob' : 'pass', 0, 0); return; }
  if (p.anim === 'dive') return; if (s.out) { goToExact(p, line + d * .9, 0); return; }
  if (k && k.team !== p.team) {
    if (p.seen !== k) { p.seen = k; p.react = (k.kind === 'shot' ? tune.keep_react : tune.keep_react_bike) * (.85 + rng() * .4); }
    const t = (p.x - b.x) / (b.vx || .01); if ((k.age || 0) < p.react || t < 0) return; const z = b.z + b.vz * t, gap = z - p.z;
    if (Math.abs(z) > GZ + .7) return;
    if (Math.abs(gap) > .4 && t < .5) { setAnim(p, 'dive'); const way = Math.sign(gap); p.side = -way * d; p.face = d * Math.PI / 2; p.vx = d * .6; p.jump = clamp((b.y + b.vy * t - 9 * t * t - .55) * .75, .1, .62); p.vz = clamp((Math.abs(gap) - .45) / Math.max(t, .06), 1.5, tune.keep_dive) * way; p.noBall = 0; return; } // side: which arm leads, seen from the keeper
    p.run = true; goToExact(p, p.x, z); return;
  }
  const loose = !b.owner && !k && x0 < 4 && Math.abs(b.z) < 3.8 && b.y < 1.6 && !(b.passTo && b.passTo.team === p.team), first = loose && s.players.every(q => q.role || dist(q, b) > dist(p, b) * .8);
  if (first && Math.abs(meet(p).x - line) < 4.2) { p.run = true; const m = meet(p); goToExact(p, m.x, m.z); return; }
  const threat = b.owner && b.owner.team !== p.team && x0 < 6, out = clamp(x0 * .13, .55, 1.3) + (threat ? clamp((6 - x0) * .32, 0, 1.1) : 0); // step out to close the angle
  goToExact(p, line + d * out, clamp(b.z * (out + .5) / (x0 + .5), -GZ + .45, GZ - .45));
  if (b.owner && b.owner.team !== p.team && b.owner.safe <= 0 && dist(p, b) < 1.05 && p.noBall <= 0 && rng() < tune.keep_smother * (dist(b.owner, b) > .8 ? 2 : 1) * dt) { b.owner.noBall = .8; sfx.save(); gain(p); p.safe = 9; word('DIAMANKAN!', '#ffffff', 70, .7); }
}
function goToExact(p, x, z) { const dx = x - p.x, dz = z - p.z, l = len(dx, dz); if (l < .06) { p.mx = p.mz = 0; return; } const q = Math.min(1, l / .5); p.mx = dx / l * q; p.mz = dz / l * q; }
function stayHome(p) { // a keeper never leaves the area
  const line = -dirOf(p.team) * FX, x0 = (p.x - line) * dirOf(p.team), lim = 4.4 - .55; if (x0 > lim) { p.x = line + dirOf(p.team) * lim; if (p.vx * dirOf(p.team) > 0) p.vx = 0; } if (Math.abs(p.z) > 4.2) { p.z = Math.sign(p.z) * 4.2; if (p.vz * p.z > 0) p.vz = 0; }
}
function carry(p, dt) { // the ball in the keeper's gloves; the hands are drawn onto it
  const b = state.ball, s = kids[p.i].root.scale.x, at = (r, f, y, k) => { const q = 1 - Math.exp(-k * dt), c = Math.cos(p.face), n = Math.sin(p.face); b.x += (p.x + n * f + c * r - b.x) * q; b.z += (p.z + c * f - n * r - b.z) * q; b.y += (y - b.y) * q; }, ox = b.x, oy = b.y, oz = b.z; // r: to the kid's left, f: in front
  const chest = kids[p.i].shoulderY * s - .3, bob = Math.sin(state.t * 2.2) * .012;
  if (p.anim === 'dive') { const w = p.side, out = smooth((p.at - .5) / .16), up = smooth((p.at - .8) / .3); at(w * lerp(lerp(1.02, .5, out), 0, up), lerp(lerp(.2, .36, out), .4, up), p.y + lerp(lerp(.62, .34, out), chest, up), 26); }
  else if (p.act) { const e = clamp(1 - p.act.t / tune.keep_wind, 0, 1); if (p.act.kind === 'lob') at(-.12 * e, lerp(.4, .66, e), lerp(chest, .42, e * e), 40); else { const u = smooth(e / .55), v = smooth((e - .55) / .45); at(lerp(lerp(0, -.44, u), -.24, v), lerp(lerp(.4, -.2, u), .5, v), lerp(lerp(chest, chest + .5, u), chest + .62, v), 40); } }
  else at(0, .41, chest + bob, p.at < .3 ? 14 : 24);
  b.vx = b.vz = b.vy = 0; b.last = p;
}
function hands(p) { // does a glove get to the ball? true when the keeper holds it
  const s = state, b = s.ball, k = b.shot; if (p.stun > 0 || p.noBall > 0 || Math.abs(b.x) < FX - 4.4 || Math.abs(b.z) > 4.6) return false; if (k && k.team === p.team) return false; if (b.passTo && b.passTo.team === p.team) return false; if (b.lob && b.y > 1.2) return false;
  const way = p.anim === 'dive' ? -p.side * dirOf(p.team) : 0, d = len(p.x - b.x, p.z + way * .55 - b.z), sp = len(b.vx, b.vz); if (d > tune.keep_reach + sp / 300 || b.y > 2.25 || (k && k.tried.includes(p.i))) return false;
  if (k) k.tried.push(p.i);
  if (k && k.kind === 'fire') { knock(p, b.vx, b.vz); return false; } // nobody holds a Gaspol shot
  if (k && k.kind === 'bike' && rng() < .55) { b.vz *= .8; return false; }
  if (sp < tune.keep_catch && (!k || k.kind === 'shot')) { const flat = p.anim === 'dive', at = p.at; if (k) { thrill(.6); word('DITANGKAP!', '#ffffff', 82, .7); s.shake = Math.max(s.shake, .2); } sfx.save(); gain(p); if (flat) { p.anim = 'dive'; p.at = at; p.think = 1.3; p.vz *= .4; } return true; }
  b.vx *= -.3; b.vz = (Math.sign(p.z + way - b.z + (rng() - .5) * .2) || 1) * -(4 + rng() * 4); b.vy = 3.6; b.shot = null; p.noBall = .5; b.last = p; if (p.anim !== 'dive') setAnim(p, 'parry'); sfx.save(); freeze(.05); buzz(40); thrill(.9); word(pick1(['DITEPIS!', 'KIPERNYA NEKAT!']), '#ffffff', 74, .8); s.shake = Math.max(s.shake, .3); burst(b.x, b.y, b.z, 1.4, 0xffffff, .2); return false;
}

// ---- Shoulder to shoulder ------------------------------------------------------------------------------------
// Two kids running side by side for the ball lean on each other: an arm goes out, they bump, and the one on the wrong side of the body cannot reach the ball.
function shoulders(dt) {
  const s = state, b = s.ball, o = b.owner; for (const p of s.players) { let want = 0, reach = 0;
    if (!p.role && p.anim === 'run' && p.stun <= 0) {
      for (const q of foes(p)) { if (q.role || q.anim !== 'run' || (o !== p && o !== q && dist(p, b) > 2)) continue; const d = dist(p, q); if (d > 1.25) continue;
        const side = (q.x - p.x) * Math.cos(p.face) - (q.z - p.z) * Math.sin(p.face), front = (q.x - p.x) * Math.sin(p.face) + (q.z - p.z) * Math.cos(p.face); want = clamp((1.25 - d) / .4, 0, 1) * clamp(1.2 - Math.abs(front) / d, .25, 1); if (Math.abs(side) > .12) p.duelSide = Math.sign(side); }
      if (o && o !== p && o.team !== p.team && !o.role && p.poke > .06) reach = clamp(p.poke / .2, 0, 1); // the foot goes for the ball: you can see it coming
    }
    p.duel += (want - p.duel) * (want > p.duel ? .25 : .12); p.reach += (reach - p.reach) * .35; }
  s.bumpT = Math.max(0, (s.bumpT || 0) - dt); if (!o || o.role || s.bumpT > 0) return;
  for (const q of foes(o)) { if (q.role || q.anim !== 'run' || q.stun > 0 || o.anim !== 'run' || dist(o, q) > .86 || len(o.vx, o.vz) < 2.5 || len(q.vx, q.vz) < 2) continue;
    const dx = (o.x - q.x) / dist(o, q), dz = (o.z - q.z) / dist(o, q), strong = 1 + (o.run ? -.2 : .25); s.bumpT = .42; o.vx += dx * 1.5 / strong; o.vz += dz * 1.5 / strong; q.vx -= dx * 1.7 * strong; q.vz -= dz * 1.7 * strong; b.vx += dx * .8; b.vz += dz * .8; // walking pace holds its ground better than a sprint
    noise(.06, .22, 260); s.shake = Math.max(s.shake, .12); emit(solids, 3, { x: (o.x + q.x) / 2, y: .9, z: (o.z + q.z) / 2, c: 0xffffff, v0: 1, v1: 2.4, k: PUFF, s0: .1, s1: .22, grow: 1.4, o: .7 }); break; }
}

// Rivals hunt in waves: close in, stay on you for a moment, step back to block the way, then come again. They act on where the ball was a blink ago.
function pressing(dt) {
  const s = state, b = s.ball, o = b.owner, P = s.hunt ||= { on: 0, off: 0 }; for (const p of s.players) if (p.team && !p.role) { const k = Math.min(1, dt / lerp(.26, .12, ramp01())); p.ex += (b.x - p.ex) * k; p.ez += (b.z - p.ez) * k; }
  if (!o || o.team || o.role) { P.on = P.off = 0; return; } P.off = Math.max(0, P.off - dt); const q = near(o.x, o.z, foes(o).filter(f => !f.role));
  if (P.off <= 0 && dist(q, o) < 2 && (P.on += dt) > lerp(1.1, 2.4, ramp01())) { P.on = 0; P.off = lerp(1.15, .5, ramp01()); }
}
function hunt(p, own) {
  const s = state, b = s.ball, o = b.owner, back = s.hunt && s.hunt.off > 0, goal = len(b.x - own, b.z), room = back ? clamp((goal - 5) * .5, .9, 3.2) : .5, lead = clamp(dist(p, b) / 10, .04, .3), ex = p.ex + o.vx * lead, ez = p.ez + o.vz * lead, g = len(own - ex, ez) || 1, d = dist(p, b);
  goTo(p, ex + (own - ex) / g * room, ez - ez / g * room, .25); if (back) { p.run = false; const k = d < room ? .7 : .85; p.mx *= k; p.mz *= k; } else if (d < 2.3 && (p.x - o.x) * dirOf(p.team) < .4) p.run = false;
}
