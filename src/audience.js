// (NOTES 599) The audience. They have come to hear somebody sing, and they are the horde: whoever comes at you has just got up out of his seat, and the seat stays empty. Till then he is only a picture of himself: drawn like any
// other of the folk (folk.js), but in a pose that everybody of his kind shares, and nothing in him thinks. From the moment he gets up he is a creature, as he was in his seat and dyed as he was.
// When you come in the singing stops, and they all turn round, on their knees on the benches. The host says who gets up (cue up); where everybody sits, and as what, is the same on every machine.
import * as THREE from 'three';
import { isFolk, folkDraw } from './folk.js';
import { Body3D } from './body3d.js';
import { V3, rnd, clamp } from './rules_journey.js';
import { stance, defOf } from './kin.js';

const wv = (n) => { const q = Math.sin(n * 127.1 + 311.7) * 43758.5453; return q - Math.floor(q); }, wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), rgb = (h) => [((h >> 16) & 255) / 255, ((h >> 8) & 255) / 255, (h & 255) / 255];
// who sits there: [the creature, its skin, its cloth, how high his seat is over his feet, how high his knees when he kneels]
const LOOK = [['Finling', 0x4a8a8c, 0x8a5a3a, 27.7, 22.4], ['Finling', 0x5a9a86, 0x4a5a72, 27.7, 22.4], ['Finling', 0x4a6e96, 0x7a6a42, 27.7, 22.4], ['Harpooner', 0x3e7a94, 0x5a4a5e, 38, 22.6], ['Sharkman', 0x6a8aa0, 0x4a5a72, 75.7, 47], ['Puffer', 0x5a9a86, 0x8a5a3a, 14.8, 6.6]], ODDS = [0.27, 0.52, 0.74, 0.82, 0.90, 1], SEAT = 64, ONE = [1, 1, 1];
const POSE = ['seat', 'peek', ''], REST = { vel: V3(), grounded: true, flying: false, crawler: false, faceToward: null, windup: 0, lunge: 0, sink: 0, frenzy: 0, speedRef: 300, stance: null }, _m = new THREE.Matrix4(), _p = V3(), _q = new THREE.Quaternion(), _s = V3(), UP = V3(0, 1, 0);
export class Audience {
  // seats: [{ x, y, z, yaw (0: he looks to +y), st: 1 he stands, part }] in the level's frame. o: { on(part) → may they get up }
  constructor(Ru, seats, o) {
    this.R = Ru; this.o = o; this.t = 0; this.M = null; this.L = seats.map((s, i) => { let k = 0; const q = wv(i * 7 + 3); while (q > ODDS[k]) k++; if (s.st && k > 4) k = 0; const p = Ru.abs(s.x, s.y, s.z); return { ...s, i, k, X: p.x, Y: p.y, Z: p.z, w: Math.atan2(-Math.sin(s.yaw), Math.cos(s.yaw)), s: 0.95 + 0.1 * wv(i * 3), ph: wv(i) * 6.28, up: 0, late: 0.38 * wv(i * 5 + 1), turn: 0 }; });
    this.hushed = {}; this.want = []; this.B = null;
  }
  // one of each kind in each pose, twice, so that two next to each other do not move as one
  make() { if (this.B) return true; if (!LOOK.every((L) => isFolk(L[0]))) return false; this.B = LOOK.map((L) => POSE.map((n) => [0, 1].map((k) => { const B = new Body3D(L[0], 1, ONE, null, 0); B.visible = false; B.yaw3 = 0; B.seed = k + 1; B.amp = 1; if (B.gait) { B.gait.k = 3 + k * 2.6; B.gait.t = k * 1.7; } B.strainC = [rgb(L[1]), rgb(L[2]), B.strainC ? B.strainC[2] : [0.6, 1, 0.9]]; B.pn = n; B.pt = 1; return B; }))); return true; }
  off() { this.gone = true; if (this.B) for (const l of this.B.flat(2)) if (l.dispose) l.dispose(); this.B = null; }
  // the singing stops: everybody of this part looks round
  hush(part, live = true) { if (this.hushed[part]) return; this.hushed[part] = live ? this.t : -9; }
  left(part) { let n = 0; for (const s of this.L) if (!s.up && s.part === part) n++; return n; }
  bits() { const out = []; for (let i = 0; i < this.L.length; i += 24) { let b = 0; for (let j = 0; j < 24 && i + j < this.L.length; j++) if (this.L[i + j].up) b |= 1 << j; out.push(b); } return out; }
  sync(a) { if (Array.isArray(a)) a.forEach((b, i) => { for (let j = 0; j < 24; j++) { const s = this.L[i * 24 + j]; if (s && (b >> j) & 1 && !s.up) s.up = 1; } }); }
  // ---- the host: which of them, for a creature of this kind. ps: where the players are
  pick(name, ps, part) {
    let best = null, bs = -1e9; const f = this.R.g.player, yw = f.yaw || 0, dx = -Math.sin(yw), dz = -Math.cos(yw); for (const s of this.L) { if (s.up || s.part !== part || LOOK[s.k][0] !== name) continue; let d = 1e9; for (const p of ps) d = Math.min(d, Math.hypot(p.x - s.X, p.z - s.Z)); if (d > 4600) continue; let v = d < 520 ? 900 : -Math.abs(d - 1250) * 0.8; v += 420 * wv(s.i * 11 + Math.floor(this.t * 2)); if ((s.X - f.pos.x) * dx + (s.Z - f.pos.z) * dz > 0) v += 260; if (v > bs) { bs = v; best = s; } } return best;
  }
  // he gets up. E: the creature that has just been made for it
  rise(E, s) {
    const g = this.R.g, st = s.st; s.up = 1; this.R.cue('up', [s.i, E.id]); this.dye(E, s); E.emerge = E.emergeDur = 0; E.collides = false; const w = 0.16 + 0.22 * Math.random(); E.heldT = g.time + w; E.pos.set(s.X, s.Y + this.lift(s) + E.half, s.Z); E.vel.set(0, 0, 0); if (E.baseScale) s.s = E.baseScale; stance(E, st ? '' : 'peek'); if (!st && E.stance) E.stance.t = 1; E.seatT = { s, t: w }; this.want.push(E); return true;
  }
  lift(s, kneel = 1) { return s.st ? 0 : SEAT - LOOK[s.k][3 + kneel] * s.s; }
  dye(E, s) { const q = E.puppet; if (q && q.strainC) { const L = LOOK[s.k]; q.strainC = [rgb(L[1]), rgb(L[2]), q.strainC[2]]; } }
  // over the back of the bench, at whoever is nearest
  jump(E, s) {
    const R = this.R, ps = R.players(); let p = null, bd = 1e9; for (const q of ps) { const d = Math.hypot(q.x - E.pos.x, q.z - E.pos.z); if (d < bd) { bd = d; p = q; } } E.heldT = 0; E.yaw = p ? Math.atan2(p.x - E.pos.x, p.z - E.pos.z) : E.yaw; const back = p ? Math.cos(s.yaw) * (p.z - E.pos.z) - Math.sin(s.yaw) * (p.x - E.pos.x) < 0 : true, k = back ? -1 : 1, vx = Math.sin(s.yaw) * -1 * k, vz = Math.cos(s.yaw) * k;
    if (s.st) { E.collides = true; stance(E, ''); return; } E.pos.y += 14; E.vel.set(vx * 330, 620, vz * 330); E.grounded = false; stance(E, 'leap'); if (E.stance) E.stance.t = 0.52; E.hopT = 0.62; if (Math.random() < 0.5) R.loud('S_FinHop', E.pos, 0.6, rnd(0.9, 1.15));
  }
  // a shot along here: does it meet one who is still sitting?
  struck(from, dir, far) { let best = null, bt = far; for (const s of this.L) { if (s.up || !this.o.on(s.part)) continue; const t = this.R.g.rayCyl(from, dir, bt, s.X, s.Z, 40, s.Y + (s.st ? 0 : 50), s.Y + (s.st ? 125 : 178)); if (t !== null && t < bt) { bt = t; best = s; } } return best ? { s: best, t: bt } : null; }
  // the host: this one has been shot at, or somebody stands right next to him: up with him, out of the horde's own count
  force(s) { const g = this.R.g; if (!this.R.host || s.up || g.spawned >= g.outMax || g.aliveCount() > 300) return null; const d = defOf(LOOK[s.k][0]); if (d < 0) return null; const E = g.spawnEnemy(d, this.R.abs(s.x, s.y, s.z + 90), false, -1, 1, 1, 0, false); if (!E) return null; g.spawned++; E.fromSpawner = true; this.rise(E, s); return E; }
  cued(kind, a) { if (kind !== 'up' || !Array.isArray(a)) return kind === 'up'; const s = this.L[a[0] | 0]; if (s && !this.R.host) { s.up = 2; s.upT = this.t; s.id = a[1]; } return true; }
  frame(dt) {
    this.t += dt; const R = this.R, g = R.g; if (this.want.length) this.want = this.want.filter((E) => { if (E.dead || E.remove) return false; const q = E.seatT; q.t -= dt; if (q.t > 0) { E.vel.set(0, 0, 0); return true; } if (!q.go) { q.go = 1; this.jump(E, q.s); q.t = 0.62; return !q.s.st; } E.collides = true; if (E.stance && E.stance.n === 'leap') stance(E, ''); return false; });
    // (the others: he is dyed as he was when he turns up)
    if (!R.host) for (const s of this.L) if (s.up === 2 && this.t - s.upT < 1.5) { const E = g.enemies.find((q) => q.id === s.id); if (E) { this.dye(E, s); s.up = 1; } else if (this.t - s.upT > 1.4) s.up = 1; }
    if (R.host && (this.nt = (this.nt || 0) - dt) <= 0) { this.nt = 0.3; const ps = R.players(); let n = 0; for (const s of this.L) { if (s.up || n > 1 || !this.o.on(s.part)) continue; if (ps.some((p) => Math.hypot(p.x - s.X, p.z - s.Z) < 560)) { if (this.force(s)) n++; } } }
    if (this.gone || !this.make()) return; for (const l of this.B) for (const q of l) for (const B of q) { B.pt += dt; REST.stance = B.pn ? { n: B.pn, t: B.pt } : null; B.tick(dt, _p.set(0, 0, 0), REST); B.yaw3 = 0; }
  }
  // drawn with all the others (game.actorDraw). They sway to the music; when it stops, round they go; who has his face to you already only looks
  draw() {
    if (!this.B || this.gone) return; const g = this.R.g, c = g.camera, p = c.position, e = c.matrixWorld.elements, fx = -e[8], fy = -e[9], fz = -e[10], cs = Math.cos(Math.min(1.5, Math.atan(Math.tan((c.fov || 75) / 2 / 57.3) * (c.aspect || 1.8)) + 0.14)), me = g.player.pos, T = this.t;
    for (const s of this.L) {
      if (s.up === 1 || (s.up === 2 && T - s.upT > 0.12)) continue; const dx = s.X - p.x, dy = s.Y + 90 - p.y, dz = s.Z - p.z, d = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1; if (d > 500 && (dx * fx + dy * fy + dz * fz) / d < cs) continue; const h0 = this.hushed[s.part], h = h0 === undefined ? -1 : T - h0 - s.late;
      const to = wrap(Math.atan2(me.x - s.X, me.z - s.Z) - s.w), k = h > 0 ? Math.min(1, h / 0.15) : 0, behind = Math.abs(to) > 1.5; let f = 0, yaw = s.w, hop = 0, ro = 0; if (s.st) { f = 2; yaw += to * (k * k * (3 - 2 * k)); } else { f = k > 0.5 && behind ? 1 : 0; yaw += behind ? (f ? Math.PI + clamp(wrap(to - Math.PI), -0.6, 0.6) - (1 - k) * 1.6 : k * 1.6) : k * clamp(to, -0.7, 0.7); }
      if (h > 0 && h < 0.4) hop = 24 * Math.sin(Math.PI * h / 0.4) * (s.st ? 0.4 : 1); ro = h < 0 ? 0.055 * Math.sin(T * 1.5 + s.x * 0.0011) : 0.012 * Math.sin(T * 5 + s.ph); _q.setFromAxisAngle(UP, yaw); _q2.setFromAxisAngle(FW, ro); _q.multiply(_q2); _m.compose(_p.set(s.X, s.Y + this.lift(s, f === 1 ? 1 : 0) + hop, s.Z), _q, _s.set(s.s, s.s, s.s)); folkDraw(this.B[s.k][f][s.i & 1], _m, d < 1000 ? 0 : d < 1900 ? 1 : d < 3400 ? 2 : 3, ONE, 0, null, d < 2600);
    }
  }
}
const _q2 = new THREE.Quaternion(), FW = V3(0, 0, 1);
