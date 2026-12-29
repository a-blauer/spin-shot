// (NOTES 554) The little dragon at the end of the Mother Mold's fight. He was a string of poses, one after another by the clock, sliding from place to place, and from his roar on he looked at the ceiling for good. Now he goes where
// he faces, gets up speed and loses it, and turns on his own four feet; his head goes first, to whatever he cares about, and the rest of him after it.
//   in    out of the back door on the wing, round in a bend, braking, down with a dip     shake  he shakes himself       see  the ball of fire: head up, laid to one side, then the other
//   bow   down in front, tail beating    leap  onto it, and it shoots off     chase     toss  up with it, his eyes on it all the way, and down into his mouth
//   eat   swallowed; it does not agree with him: a hiccup of fire, and he is as surprised as anybody     roar  a deep breath and all of it at the ceiling (the hall catches light from it: mothermold.js)
//   come  to you     sit  he sits down before you     lead  to the door that has opened, looking back whether you come     door  he waits there
import * as THREE from 'three';

const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), TAU = Math.PI * 2, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), lerp = (a, b, t) => a + (b - a) * t, ss = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }, seg = (t, a, b) => clamp((t - a) / (b - a), 0, 1), eout = (t, p = 2) => 1 - (1 - clamp(t, 0, 1)) ** p, wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), rnd = (a, b) => a + (b - a) * Math.random();
const still = { air: 0, flap: 0, glide: 0, pitch: 0, bank: 0, yaw: 0, up: 0, gx: 0, crouch: 0, rear: 0, jaw: 0.06, lid: 0.04, brow: -0.6, frill: 0.45, spread: 0, puff: 0, shake: 0, coil: 0, turn: 0, hop: 0, dip: 0, tilt: 0, wag: 0, lie: 0, sit: 0 };
// the way in, seen from above: from the back door, wide round, and down
const P0 = [0, -4500], P1 = [-900, -3500], P2 = [-420, -2500], P3 = [230, -2060], bez = (u, i) => { const v = 1 - u; return v * v * v * P0[i] + 3 * v * v * u * P1[i] + 3 * v * u * u * P2[i] + u * u * u * P3[i]; };
const FLY = 1.55;

export class Cub {
  // F: the fight; d: his body; floor(x, y): how high the ground is there; round: what stands in the way, [x, y, how far off to keep]
  constructor(F, d, floor, round) { this.F = F; this.d = d; this.floor = floor; this.round = round; this.x = P0[0]; this.y = P0[1]; this.h = 620; this.yaw = 0.6; this.v = 0; this.tr = 0; this.vh = 0; this.st = 'in'; this.q = 0; this.done = new Set(); this.side = 1; this.turnT = 0; this.gone = 0; }
  to(st) { this.st = st; this.q = 0; }
  once(k, ok = true) { if (!ok || this.done.has(k)) return false; this.done.add(k); return true; }
  cry(p = 1.2, v = 1) { this.F.loud('S_DrakeCry', this.x, this.y, v, p); }
  far(x, y) { return Math.hypot(x - this.x, y - this.y); }
  // his head toward a point of the world: as far round as a neck goes; gives back how far off his nose it is
  look(p, k = 1, W = this.d.want) { const h = this.d.head(_h), o = this.F.w(this.x, this.y), q = 24 * (this.d.size || 4), sx = o.x + Math.sin(this.yaw) * q, sz = o.z + Math.cos(this.yaw) * q, a = wrap(Math.atan2(p.x - sx, p.z - sz) - this.yaw); W.gx = clamp(a, -1.35, 1.35) * k; W.up = clamp(Math.atan2(p.y - h.y, Math.max(170, Math.hypot(p.x - sx, p.z - sz) - q * 1.6)), -0.85, 1.2) * k; return a; }   /* (from between his shoulders: his head itself is past whoever stands right before him) */
  // turned toward a place, no faster than he can, and slower to start than to go on
  face(x, y, dt, most = 3.2) { const e = wrap(Math.atan2(x - this.x, y - this.y) - this.yaw); this.tr += (clamp(e * 4.6, -most, most) - this.tr) * (1 - Math.exp(-dt * 8)); this.yaw += this.tr * dt; return e; }
  // toward a place on his feet: round whatever stands between, along the way he faces, slower as he gets there
  go(x, y, v, dt, stop = 0) {
    let tx = x, ty = y; for (const [ox, oy, R] of this.round()) { const dx = x - this.x, dy = y - this.y, L = Math.hypot(dx, dy) || 1, u = clamp(((ox - this.x) * dx + (oy - this.y) * dy) / (L * L), 0, 1), nx = this.x + dx * u - ox, ny = this.y + dy * u - oy, n = Math.hypot(nx, ny); if (u > 0.02 && u < 0.98 && n < R && Math.hypot(x - ox, y - oy) > R * 0.8) { const s = n < 40 ? [-dy / L, dx / L] : [nx / n, ny / n]; tx = ox + s[0] * R * 1.22; ty = oy + s[1] * R * 1.22; } }
    const l = this.far(x, y), e = this.face(tx, ty, dt, 3.0), want = Math.min(v, Math.max(0, l - stop) * 2.6) * Math.max(0.06, Math.cos(clamp(e, -1.5, 1.5))); this.v += (want - this.v) * (1 - Math.exp(-dt * (want > this.v ? 3.4 : 6.5))); this.x += Math.sin(this.yaw) * this.v * dt; this.y += Math.cos(this.yaw) * this.v * dt; return l;
  }
  slow(dt, k = 7) { this.v *= Math.exp(-dt * k); this.x += Math.sin(this.yaw) * this.v * dt; this.y += Math.cos(this.yaw) * this.v * dt; }
  // a puff of dust from under his feet
  dust(n, r) { const g = this.F.g; for (let i = 0; i < n; i++) { const a = rnd(0, TAU); g.fx.add({ pos: this.F.w(this.x + Math.cos(a) * r * 0.4, this.y + Math.sin(a) * r * 0.4, 26), vel: V3(Math.cos(a) * r * 1.6, rnd(40, 190), Math.sin(a) * r * 1.6), drag: 2.6, life: rnd(0.5, 1), size0: rnd(40, 80), size1: rnd(130, 230), rot: rnd(0, 360), c0: [0.5, 0.5, 0.62, 0.5], c1: [0.4, 0.4, 0.5, 0], fadeOut: 0.6, tex: 'FX_Smoke' }); } }
  fire(n, up, spread, sz = 1) { const m = this.d.mouth(_m, _d), g = this.F.g; for (let i = 0; i < n; i++) g.fx.add({ pos: m.clone(), vel: _d.clone().multiplyScalar(up * rnd(0.7, 1.15)).add(V3(rnd(-spread, spread), rnd(-spread, spread) * 0.5, rnd(-spread, spread))), drag: 1.1, life: rnd(0.45, 1.0), size0: rnd(40, 80) * sz, size1: rnd(160, 310) * sz, rot: rnd(0, 360), c0: [1, 0.82, 0.4, 0.95], c1: [1, 0.25, 0.05, 0], fadeOut: 0.4, tex: i % 2 ? 'FX_Smoke' : 'FX_Disc', glow: 1 }); }

  // B: the ball of fire (moved by the fight until he gets to it: D.tp0); gives back what has just happened: 'gold' as the hall catches light
  tick(dt, D, B) {
    const d = this.d, W = d.want, F = this.F, g = F.g, me = g.player.pos; Object.assign(W, still); this.q += dt; const q = this.q, [bx, by] = F.loc(B); let said = null; d.swell = d.swell || 0;
    switch (this.st) {
      case 'in': {
        const u = Math.min(1, q / FLY), w = 1 - (1 - u) ** 1.5, x = bez(w, 0), y = bez(w, 1), a = u < 0.98 ? Math.atan2(x - this.x, y - this.y) : this.yaw, was = this.yaw; if (q > dt * 1.5) { this.yaw += wrap(a - this.yaw) * (1 - Math.exp(-dt * 9)); this.v = Math.hypot(x - this.x, y - this.y) / Math.max(dt, 1e-3); } this.x = x; this.y = y; this.tr = wrap(this.yaw - was) / Math.max(dt, 1e-3);
        const br = ss(seg(u, 0.56, 0.86)); this.h = Math.max(0, lerp(620, 0, ss(seg(u, 0.12, 0.98))) + 70 * Math.sin(Math.PI * seg(u, 0.6, 0.98))); W.air = 1; W.flap = lerp(0.75, 1, br); W.glide = 0.35 * (1 - br) * ss(seg(u, 0.2, 0.4)); W.pitch = lerp(-0.16, 0.62, br); W.bank = clamp(-this.tr * 0.34, -0.7, 0.7) * (1 - br); W.frill = 1; W.jaw = 0.2; this.look(B, 1);
        if (this.once('cry0', q > 0.05)) this.cry(1, 1.2); if (u >= 1) { this.h = 0; this.v = Math.min(this.v, 420); this.dust(12, 190); F.loud('S_RootStep', this.x, this.y, 0.9, 0.7); this.to('shake'); } break; }
      case 'shake': {   // down with a dip; a step or two to lose the rest of his way; and then he shakes the night off
        this.slow(dt, 5); W.crouch = q < 0.10 ? 1.25 : 0; W.air = q < 0.05 ? 0.4 : 0; W.spread = q < 0.26 ? 1 : 0; W.flap = 0; const s = seg(q, 0.30, 0.42) * (1 - seg(q, 0.70, 0.84)); W.shake = 0.95 * s; W.lid = s > 0.4 ? 1 : 0.04; W.frill = s > 0.4 ? 0.5 + 0.5 * Math.sin(q * 40) : 0.7; W.dip = 0.25 * s; if (s < 0.1) this.look(B); if (q > 0.84) this.to('see'); break; }
      case 'see': {   // what is that?
        this.slow(dt, 9); const e = this.face(bx, by, dt, 2.6); this.look(B); W.frill = 1; W.brow = -1; W.tilt = q < 0.42 ? 0.42 : -0.40; W.coil = 0.25; W.jaw = 0.12; if (this.once('cry1', q > 0.12)) this.cry(1.45, 0.9); if (q > 0.78 && Math.abs(e) < 0.4) this.to('bow'); break; }
      case 'bow': {   // it is a ball
        this.slow(dt, 9); this.face(bx, by, dt, 2.6); this.look(B, 1); W.rear = -0.62; W.crouch = 0.75 * ss(q / 0.18); W.wag = 1; W.yaw = 0.09 * Math.sin(q * 21); W.frill = 1; W.brow = -1; W.jaw = 0.42; W.puff = 0.3; if (q > 0.72) { W.crouch = 1.2; this.at = [this.x, this.y, bx, by]; } if (q > 0.84) { this.cry(1.25, 1.1); this.dust(6, 130); this.to('leap'); } break; }
      case 'leap': {
        const T = 0.46, u = Math.min(1, q / T), [x0, y0, x1, y1] = this.at, l = Math.hypot(x1 - x0, y1 - y0) || 1, k = Math.max(0, l - 215) / l; this.x = lerp(x0, lerp(x0, x1, k), u); this.y = lerp(y0, lerp(y0, y1, k), u); this.h = 330 * 4 * u * (1 - u); this.v = l * k / T; this.face(bx, by, dt, 2); W.air = 0.75; d.c.air += (0.75 - d.c.air) * (1 - Math.exp(-dt * 18)); W.flap = 0.55; W.spread = 0.8; W.pitch = lerp(0.55, -0.6, ss(u)); this.look(B); W.jaw = 0.55; W.frill = 1; W.coil = lerp(0.5, -0.7, u);
        if (u >= 1) { this.h = 0; D.tp0 = 0; this.b0 = [bx, by]; F.loud('S_CoalHit', bx, by, 0.9, 1.2); F.burst2 && F.burst2(B.clone(), 14, 0.35); this.dust(10, 170); d.c.air = 0.1; this.to('chase'); } break; }
      case 'chase': {   // it shoots out from under him, and he is after it
        const u = clamp(q / 0.95, 0, 1), k = eout(u, 2.2); B.copy(F.w(lerp(this.b0[0], this.b0[0] + 640, k), lerp(this.b0[1], this.b0[1] - 420, k), 210 + 250 * Math.abs(Math.sin(u * 8.2)) * (1 - u) ** 1.6)); const [qx, qy] = F.loc(B); W.crouch = q < 0.09 ? 1.2 : 0; const l = this.go(qx, qy, 1150, dt, 170); this.look(B); W.jaw = 0.5; W.brow = -1; W.frill = 0.7; if (u >= 1 && (l < 330 || q > 1.7)) { this.k = B.clone(); this.to('toss'); } break; }
      case 'toss': {
        const T0 = 0.24, T1 = 1.12; this.slow(dt, 10); this.face(...F.loc(this.k), dt, 3); if (q < T0) { this.look(this.k); W.dip = 0.35; W.jaw = 0.8; W.crouch = 0.6; W.rear = -0.2; }   // down for it
        else { const u = seg(q, T0, T1), m = d.mouth(_m), top = _t.copy(this.k).setY(1080); if (this.once('up')) F.loud('S_CoalHit', this.x, this.y, 0.8, 1.45); if (u < 0.5) B.copy(this.k).lerp(top, eout(u * 2, 2.2)); else B.copy(top).lerp(m, (u - 0.5) ** 2 * 4); W.rear = 0.85 * ss(u / 0.4); this.look(B); W.up = Math.min(1.15, W.up + 0.05); W.jaw = u > 0.5 ? 1.05 : 0.15; W.frill = 1; W.brow = -1; W.spread = 0.28 * ss(u * 2) ; D.eatK = clamp((u - 0.8) / 0.2, 0, 1); }
        if (q >= T1) { D.eaten = true; F.loud('S_DrakeDrink', this.x, this.y, 1.3, 1); if (F.fbl) F.fbl.hide(); g.fx.flash(d.mouth(V3()), [1, 0.7, 0.3], 1500, 0.5, true); this.to('eat'); } break; }
      case 'eat': {
        const T = 1.45, h = q > 0.86; this.slow(dt, 10); W.jaw = 0; W.rear = h ? 0 : lerp(0.7, 0.15, ss(q / 0.5)); W.sit = h ? 1 : 0.35 * ss(q / 0.5); W.up = q < 0.22 ? 0.75 : h ? 0.25 : 0.05; W.coil = q < 0.22 ? -0.4 : 0.55 * (1 - seg(q, 0.3, 0.7)); W.lid = h ? 0 : q > 0.12 ? 0.9 : 0.1; W.puff = ss(q / 0.6); d.glow = 0.6 * ss(q / 0.6); d.swell = 0.10 * ss(q / 0.7); W.wag = q > 0.3 && !h ? 0.4 : 0; W.brow = h ? -1 : -0.7;
        if (this.once('hic', h)) { this.fire(9, 900, 160, 0.6); d.cv.hop = (d.cv.hop || 0) + 210; d.cv.up = (d.cv.up || 0) + 6; F.loud('S_DrakeCry', this.x, this.y, 0.9, 1.7); } if (h) { const u = q - 0.86; W.jaw = u < 0.12 ? 0.9 : 0.08; W.frill = 1; W.tilt = u > 0.2 ? 0.3 : 0; W.dip = u > 0.2 ? 0.25 : 0; } if (q > T) this.to('roar'); break; }
      case 'roar': {   // and then he knows what it is for
        const u = q - 0.42; this.slow(dt, 10); if (u < 0) { W.coil = 1; W.rear = 0.5 * ss(q / 0.3); W.puff = 1.25; W.lid = 0.6; W.up = -0.15; W.spread = ss(q / 0.35); W.frill = 0.2; W.crouch = 0.4; }
        else { const on = u < 1.5; W.rear = 1; W.up = 1.15 + 0.05 * Math.sin(u * 31); W.coil = on ? -0.45 : 0.2; W.jaw = on ? 1.05 : 0.2; W.brow = 0.6; W.spread = 1.1 + 0.05 * Math.sin(u * 27); W.frill = on ? 1 + 0.1 * Math.sin(u * 44) : 0.6; W.puff = on ? 1 - 0.6 * (u / 1.5) : 0.3; W.wag = 0.25; if (this.once('roar')) { F.loud('S_DrakeRoar', this.x, this.y, 1.7, 0.95); said = 'gold'; } if (on) this.fire(5, 2050, 260); }
        if (u > 1.75) { this.dust(8, 160); this.to('after'); } break; }
      case 'after': {   // down again; a look round, to see who saw that
        W.crouch = q < 0.1 ? 1 : 0; W.spread = q < 0.2 ? 0.7 : 0; W.gx = q < 0.55 ? -0.75 : 0.7; W.up = 0.05; W.frill = 1; W.jaw = 0.18; W.shake = q > 1.0 ? 0.6 * (1 - seg(q, 1.3, 1.5)) : 0; if (Math.random() < 0.3 && q < 1) this.fire(1, 260, 60, 0.45); if (q > 1.1) this.look(me); d.glow = lerp(d.glow, 0.18, 1 - Math.exp(-dt * 2)); if (q > 1.5) { this.cry(1.3, 1); d.cv.hop = (d.cv.hop || 0) + 130; this.to('come'); } break; }
      case 'come': case 'lead': {
        const lead = this.st === 'lead', [px, py] = F.loc(me), mine = this.far(px, py); this.look(lead ? F.w(0, 3700, 260) : me); W.frill = 0.8; W.brow = -0.9; W.jaw = 0.16; W.wag = 0.35;
        if (!lead) { const l = this.go(px, py, mine > 1700 ? 980 : 560, dt, 980); if (l < 1080) { this.to('sit'); this.side = Math.random() < 0.5 ? -1 : 1; } break; }
        if (mine > 1250 && this.far(0, 3150) > 350 && (this.gone += dt) > 0.4) { this.gone = 0; this.to('wait'); break; } if (this.go(0, 3080, mine > 700 ? 520 : 760, dt, 0) < 130) this.to('door'); break; }
      case 'wait': {   // are you coming?
        this.slow(dt, 6); const a = this.look(me); if (Math.abs(a) > 1.5) this.face(...F.loc(me), dt, 1.7); else this.tr *= Math.exp(-dt * 8); W.frill = 1; W.brow = -1; W.tilt = 0.32 * this.side; W.jaw = 0.12; W.wag = 0.7; if (this.once('w' + (this.nw = this.nw || 0), q > 0.5)) { this.cry(1.35, 0.9); d.cv.hop = (d.cv.hop || 0) + 150; } const mine = this.far(...F.loc(me)); if (q > 2.6 && q < 3.4) W.tilt = -0.32 * this.side; if (mine < 900 || q > 6) { this.nw++; this.side *= -1; this.to(mine < 900 ? 'lead' : 'come'); } break; }
      default: {   // sit, door: before you, on his haunches
        const door = this.st === 'door', [px, py] = F.loc(me), mine = this.far(px, py); const near = mine < 680 && !door; if (near) { this.v += (-170 - this.v) * (1 - Math.exp(-dt * 5)); this.x += Math.sin(this.yaw) * this.v * dt; this.y += Math.cos(this.yaw) * this.v * dt; } else this.slow(dt, 8); const a = this.look(me); if (this.turning ? Math.abs(a) > 0.12 : Math.abs(a) > 0.75) { this.turning = true; this.face(px, py, dt, 2.2); } else { this.turning = false; this.tr *= Math.exp(-dt * 8); }
        const sits = !this.turning && !near && q > 0.45; W.sit = sits ? 1 : 0; W.dip = lerp(1.4, 0.5, seg(mine, 1100, 2000)); W.coil = 0.75;   /* his head comes down to you */ W.wag = sits ? 0.75 : 0.3; W.brow = -0.95; W.frill = 0.75 + 0.25 * Math.sin(q * 0.9); W.lid = 0.12; if ((this.turnT -= dt) < 0) { this.turnT = rnd(1.1, 2.3); this.side *= -1; this.tl = rnd(0.18, 0.46) * this.side * (Math.random() < 0.25 ? 0 : 1); } W.tilt = q > 0.3 ? this.tl || 0 : 0; if (this.once(this.st + '!', q > 0.7)) this.cry(door ? 1.15 : 1.4, 0.8); W.jaw = 0.1 + (q > 0.7 && q < 1.0 ? 0.4 : 0); if (door) break;
        if (mine > 1500) this.to('come'); else if (q > (this.done.has('led') ? 7 : 4.2)) { this.done.add('led'); this.to('lead'); } break; }
    }
    W.turn = this.tr; W.v = this.h < 60 ? Math.max(0, this.v) / (d.size || 4) : 0; d.pos.copy(F.w(this.x, this.y, this.h + this.floor(this.x, this.y))); d.yaw = this.yaw; d.pose(dt); return said;
  }
}
const _h = V3(), _m = V3(), _d = V3(), _t = V3();
