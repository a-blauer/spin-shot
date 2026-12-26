// (NOTES 503) The three crowns of the Catacombs, and what each of them does. Each belongs to a king who is buried here. While it is not worn it lies on his
// breast, on the lid of his tomb. Every so often one of the horde gets up with it on: shoot him and it falls on the floor; whoever walks over it has it
// for twenty seconds; then it goes home, and a while later another one of them has it.
//   0 thorns: they come up under whatever is near you      1 storm: lightning where you look, and on to others      2 swords: seven, that fly at what you look at
// The host says where each is (cue 'cr') and does all the hurting; everybody draws it for themselves.
import * as THREE from 'three';
import { V3, rnd, clamp } from './rules_journey.js';
import { ease } from './rules.js';
import { PRIM, shapeId } from './world.js';
import { stone, stoneMat } from './stone.js';
import { BONES, BIND } from './mole_rig.js';
import { LOOKS } from './floorlooks.js';
import { tube } from './lightroad.js';
import * as T from './props_tomb.js';

export const WEAR = 20;
export const CROWN = [
  { name: 'The Thorn Crown', col: [1, 0.76, 0.26], css: '#ffc64a', say: 'Thorns come up under everything that gets near you.', mark: 170 },
  { name: 'The Storm Crown', col: [0.5, 0.78, 1], css: '#8ac8ff', say: 'Lightning strikes whatever you look at, and jumps on.', mark: 240 },
  { name: 'The Sword Crown', col: [1, 0.46, 0.36], css: '#ff8a70', say: 'Seven swords fly at whatever you look at.', mark: 150 },
];
// what it does, in shares of an ordinary creature's health, and how often; b: the share of a boss's
const DO = [{ r: 940, n: 5, k: 1.05, every: 0.62, b: 0.0035 }, { r: 250, far: 4600, k: 1.1, n: 4, k2: 1.0, every: 0.85, b: 0.004 }, { far: 4400, k: 1.05, every: 0.27, b: 0.0012 }];
const ONE = V3(1, 1, 1), UP = V3(0, 1, 0), _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _p = V3(), _s = V3(), E3 = 57.2958;
export const ST = { tomb: 0, king: 1, floor: 2, worn: 3, home: 4, mole: 5, first: 6 };

// ---- their shapes: carved with the mole (tools/blender/beh_mole.py), each about the middle of its own rim
let GEO = null;
export const crownGeo = () => GEO || (GEO = stone('mole').then((Q) => Q && [0, 1, 2].map((i) => { const B = BIND[BONES.indexOf('cr' + (i + 1))], m = new THREE.Matrix4().makeBasis(V3(B[0], B[1], B[2]), V3(B[3], B[4], B[5]), V3(B[6], B[7], B[8])).setPosition(B[9], B[10], B[11]).invert(), g = Q['cr' + (i + 1)].clone().applyMatrix4(m); g.computeBoundingBox(); g.computeBoundingSphere(); const b = g.boundingBox; g.userData.keep = true; g.userData.r = (b.max.x - b.min.x) / 2; g.translate(-(b.max.x + b.min.x) / 2, -b.min.y, -(b.max.z + b.min.z) / 2); return g; })));

// ---- thorns, and swords of light, wherever they are wanted
let CUR = null;
export class Relics {
  constructor(Ru) {
    this.R = Ru; const inst = (pair, n, glow) => { const g = PRIM.GEOS[shapeId(pair[0], pair[1])], M = new THREE.InstancedMesh(g, Ru.mat(glow), n); M.frustumCulled = false; M.count = 0; M.userData.noShadow = true; Ru.root.add(M); return M; };
    this.th = inst(T.thorns(), 90, 0.28); this.sw = inst(T.lightSword(), 70, 0.62); this.up = []; this.fly = []; this.fall = []; this.ring = []; CUR = this;
  }
  thorn(p, r = 100, stay = 0.5) { this.up.push({ p: p.clone(), s: r / 100 * rnd(0.9, 1.1), yaw: rnd(0, 6.3), t: 0, stay }); if (this.up.length > 88) this.up.shift(); }
  // a sword that hangs over a mark and comes down on it
  over(H) { this.fall.push({ H, t: 0, yaw: rnd(0, 6.3), down: -1 }); }
  // one that flies from here to there
  send(from, to, T0, s = 0.6, col = null) { this.fly.push({ a: from.clone(), b: to.clone(), t: 0, T: T0, s, col, bend: V3(rnd(-1, 1), rnd(0.2, 1), rnd(-1, 1)).multiplyScalar(140) }); }
  frame(dt) {
    let n = 0; const M = this.th; for (const Q of this.up) Q.t += dt; this.up = this.up.filter((Q) => Q.t < 0.46 + Q.stay); for (const Q of this.up) { const u = Q.t < 0.08 ? Q.t / 0.08 * 1.1 : Q.t < 0.14 ? 1.1 - (Q.t - 0.08) / 0.06 * 0.1 : Q.t < 0.14 + Q.stay ? 1 : Math.max(0.01, 1 - (Q.t - 0.14 - Q.stay) / 0.3); M.setMatrixAt(n++, _m.compose(Q.p, _q.setFromAxisAngle(UP, Q.yaw), _s.set(Q.s, Q.s * u, Q.s))); } M.count = n; M.visible = n > 0; if (n) M.instanceMatrix.needsUpdate = true;
    const W = this.sw; let k = 0; const lay = (p, dir, s, roll = 0) => { if (k >= 70) return; _q.setFromUnitVectors(UP, dir); if (roll) _q.multiply(new THREE.Quaternion().setFromAxisAngle(UP, roll)); W.setMatrixAt(k++, _m.compose(p, _q, _s.set(s, s, s))); };
    for (const Q of this.fly) { Q.t += dt; const u = Math.min(1, Q.t / Q.T), at = (v) => V3().lerpVectors(Q.a, Q.b, v * v * (1.6 - 0.6 * v)).addScaledVector(Q.bend, Math.sin(Math.PI * v) * (1 - v)), p = at(u), q = at(Math.min(1, u + 0.04)); const d = u < 0.97 ? q.sub(p).normalize() : V3().subVectors(Q.b, Q.a).normalize(); lay(p, d.lengthSq() > 0.1 ? d : UP, Q.s, Q.t * 9); if (u >= 1 && !Q.hit) { Q.hit = true; this.R.g.fx.sparks(Q.b, d.clone().negate(), [1, 0.7, 0.5], 5); } } this.fly = this.fly.filter((Q) => !Q.hit);
    const DN = V3(0, -1, 0); for (const F of this.fall) { const H = F.H; F.t += dt; if (F.down < 0) { const left = H.delay - H.age, a = ease(Math.min(1, F.t / 0.22)), y = left > 0.2 ? 760 : 760 * Math.max(0, left / 0.2); if (left <= 0 || H.age > H.delay) { F.down = 0; } lay(V3(H.pos.x, H.pos.y + 130 * 1.7 + y + 6 * Math.sin(F.t * 30), H.pos.z), DN, 1.7 * a, F.yaw); } else { F.down += dt; const f = Math.max(0.01, 1 - Math.max(0, F.down - 0.5) / 0.25); lay(V3(H.pos.x, H.pos.y + 130 * 1.7 * f - 36, H.pos.z), DN, 1.7 * f, F.yaw); } } this.fall = this.fall.filter((F) => F.down < 0.74);
    for (const [p, d, s, r] of this.ring) lay(p, d, s, r); this.ring.length = 0; W.count = k; W.visible = k > 0; if (k) W.instanceMatrix.needsUpdate = true;
  }
  off() { if (CUR === this) CUR = null; this.th.dispose(); this.sw.dispose(); }
}
// how each lands where a mark was laid: by the crowned ones in the horde, and by the mole while he has them on
const at = (G, H) => { const y = G.fx.groundY ? G.fx.groundY(H.pos.clone().setY(H.pos.y + 60), 400) : H.pos.y; return V3(H.pos.x, y > -1e8 ? y : H.pos.y, H.pos.z); };
LOOKS[11] = { hit(G, H) { const p = at(G, H); if (CUR) for (let i = 0; i < 4; i++) { const a = i * 2.1 + 0.4, d = i ? H.radius * 0.52 : 0; CUR.thorn(p.clone().add(V3(Math.cos(a) * d, 0, Math.sin(a) * d)), H.radius * (i ? 0.62 : 0.85)); } G.fx.dust(p.clone().setY(p.y + 24), [0.5, 0.46, 0.42], H.radius); G.audio.playAt('S_ThornUp', p, 1, 1, 0.1); } };
LOOKS[12] = { hit(G, H) { const p = at(G, H); G.fx.shockStrike(p, H.radius, [0.5, 0.78, 1]); G.audio.playAt('S_StormHit', p, 1, 1, 0.1); } };
LOOKS[13] = { warn(G, H) { if (CUR) CUR.over(H); }, hit(G, H) { const p = at(G, H); G.fx.sparks(p.clone().setY(p.y + 30), UP, [1, 0.6, 0.4], 16); G.fx.dust(p.clone().setY(p.y + 24), [0.5, 0.46, 0.42], H.radius * 0.8); G.audio.playAt('S_SwordHit', p, 1, 1, 0.1); } };

// ---------------------------------------------------------------- the crowns themselves
export class Crowns {
  // rest: for each, { p, yaw }: where it lies on its king
  constructor(Ru, rest) {
    this.R = Ru; this.rest = rest; this.fx = new Relics(Ru); this.pend = []; this.G = []; this.sworn = 0; this.bossK = 1;
    this.C = rest.map((q, i) => { const H = new THREE.Group(); Ru.root.add(H); const B = tube(24, CROWN[i].col, 0); B.rotation.x = -Math.PI / 2; B.visible = false; Ru.root.add(B); return { i, H, B, st: 0, t: 0, wait: 8, p: q.p.clone(), a: q.p.clone(), E: null, id: 0, peer: '', n: 0, r: 1, gap: 13 }; });
    crownGeo().then((L) => { if (!L || Ru.gone) return; this.G = L; const mat = stoneMat(); Ru.own.push(mat); this.C.forEach((c, i) => { c.m = new THREE.Mesh(L[i], mat); c.r = L[i].userData.r; c.H.add(c.m); }); });
  }
  off() { this.fx.off(); }
  me() { return this.R.g.net.me || 'me'; }
  // everyone who could wear one: [who, where their middle is, where their eye is, which way they look]
  people() { const g = this.R.g, P = g.player, L = []; if (!P.dead) L.push({ peer: this.me(), pos: P.pos, eye: P.eye ? P.eye() : P.pos, dir: g.camera.getWorldDirection(V3()), by: null }); for (const [k, G] of g.net.ghosts) if (!G.dead) { const c = Math.cos(G.pitch || 0); L.push({ peer: k, pos: G.pos, eye: G.pos.clone().setY(G.pos.y + 60), dir: V3(Math.sin(G.yaw) * c, Math.sin(G.pitch || 0), Math.cos(G.yaw) * c), by: k, ghost: G }); } return L; }
  who(peer) { return this.people().find((q) => q.peer === peer) || null; }
  get mine() { return this.C.find((c) => c.st === ST.worn && c.peer === this.me()) || null; }
  // what the screen shows while you have one on (hud_play.js)
  onScreen() { const c = this.mine; return c ? { col: CROWN[c.i].css, f: clamp(1 - c.t / WEAR, 0, 1), left: Math.max(0, WEAR - c.t) } : null; }

  // ================================================================ where one is: the host says so, everyone is told
  set(c, st, a = 0, b = 0, d = 0) { this.R.cue('cr', [c.i, st, a, b, d]); }
  told(L, live = true) {
    const c = this.C[L[0] | 0]; if (!c) return; const g = this.R.g, st = L[1] | 0, was = c.st, D = CROWN[c.i]; c.a = c.H.position.clone(); if (was === ST.mole) { const E = this.R.foe, Q = E && E.puppet && E.puppet.feet && E.puppet.actor; if (Q) c.a = Q.at('crown', 0, 30 + 24 * c.i, 0, E.puppet.rootMatrix()).clone(); } c.st = st; c.t = 0; c.n = 0.5; c.E = null; c.id = 0;
    if (st === ST.king) { c.id = L[2]; if (live && was === ST.tomb) { this.R.loud('S_CrownTake', c.a, 1, 1); g.fx.glowAt(c.a, D.col, 500, 0.4); } }
    else if (st === ST.floor) { c.p = this.R.abs(+L[2] || 0, +L[3] || 0, +L[4] || 0); if (live) this.R.loud('S_CrownFall', c.p, 1.1, 1); }
    else if (st === ST.worn) { c.peer = String(L[2]); if (live) { const W = this.who(c.peer); if (c.peer === this.me()) { g.audio.play('S_CrownOn', 0.9); g.banner(D.name, D.col, 2.2); if (g.tip) g.tip('crown' + c.i, `${D.name}: ${D.say} You have it for ${WEAR} seconds.`); } else if (W) this.R.loud('S_CrownOn', W.pos, 0.7, 1); } }
    else if (st === ST.home) { c.p = this.rest[c.i].p.clone(); if (live) { if (c.peer === this.me() && was === ST.worn) g.audio.play('S_CrownOff', 0.7); const W = was === ST.worn && this.who(c.peer); if (W) c.a = W.pos.clone().setY(W.pos.y + 90); } c.peer = ''; }
    else if (st === ST.first) { if (was === ST.worn) { const W = this.who(c.peer); if (W) c.a = W.pos.clone().setY(W.pos.y + 90); if (c.peer === this.me() && live) g.audio.play('S_CrownOff', 0.7); } c.peer = ''; }
  }
  state() { return this.C.map((c) => { const [x, y] = this.R.loc(c.p); return [c.i, c.st, c.st === ST.king ? c.id : c.st === ST.worn ? c.peer : Math.round(x), Math.round(y), Math.round(c.p.y), Math.round(c.t * 10) / 10]; }); }
  put(L) { if (Array.isArray(L)) for (const q of L) { this.told(q, false); const c = this.C[q[0]]; if (c) c.t = +q[5] || 0; } }

  // ================================================================ the host. k: which of them is about now (-1: none)
  run(dt, k) {
    const R = this.R, g = R.g; for (const c of this.C) {
      if (c.st === ST.tomb && c.i === k && R.crossed() && (c.wait -= dt) <= 0) this.wake(c);
      else if (c.st === ST.king) { const E = c.E || (c.E = g.enemies.find((q) => q.id === c.id)); if (!E || E.dead || E.remove) { const p = E ? E.dropAt || E.pos : c.H.position, [x, y] = this.spot(p); this.set(c, ST.floor, Math.round(x), Math.round(y), Math.round(R.top(x, y))); } else this.rule1(c, E, dt); }
      else if (c.st === ST.floor) { const W = c.t > 0.35 && this.people().find((q) => Math.hypot(q.pos.x - c.p.x, q.pos.z - c.p.z) < 150 && Math.abs(q.pos.y - 90 - c.p.y) < 220 && !this.C.some((o) => o.st === ST.worn && o.peer === q.peer)); if (W) this.set(c, ST.worn, W.peer); else if (c.t > 26) this.back(c); }
      else if (c.st === ST.worn) { const W = this.who(c.peer); if (!W) { const [x, y] = this.spot(c.lp || c.H.position); this.set(c, ST.floor, Math.round(x), Math.round(y), Math.round(R.top(x, y))); } else { c.lp = W.pos.clone(); if (c.t >= WEAR) this.back(c); else this.power(c, W, dt); } }
      else if (c.st === ST.home && c.t > 1.7) { c.wait = c.gap / (1 + 0.4 * (R.D.more || 0)); this.set(c, ST.tomb); }
    }
    for (const q of this.pend) { q.t -= dt; if (q.t <= 0) { q.done = true; if (!q.E.dead) this.harm(q.E, q.k, q.b, q.d, q.by); } } this.pend = this.pend.filter((q) => !q.done);
  }
  back(c) { this.set(c, this.lost ? ST.first : ST.home); }
  // a place on the floor near p where it can be fetched
  spot(p) { const R = this.R, [x, y] = R.loc(p), q = R.clear(x, y, 700); return q || [x, y]; }
  harm(E, k, b, d, by) { const R = this.R; if (E.isBoss) { E._netHit = by; E.takeHit(E.maxHealth * b * this.bossK, E.pos, d, false); E._netHit = null; } else R.smash(E, k, d, by); }
  // one of them gets up from behind the tomb with it on
  wake(c) {
    const R = this.R, g = R.g, q = this.rest[c.i], f = V3(Math.sin(q.yaw), 0, Math.cos(q.yaw)), p = q.p.clone().addScaledVector(f, 420), P = R.players(); if (P.some((o) => Math.hypot(o.x - p.x, o.z - p.z) < 500)) { c.wait = 1; return; }
    p.y = R.gh(...R.loc(p)) + 100; const E = g.spawnEnemy(g.enemyOfAI('Walker', 'Runner'), p, false, -1, 1.5, 6.5 * (1 + 0.5 * (R.D.more || 0)), 0, false); if (!E) return; E.noPay = true; E.crowned = c.i; E.emerge = E.emergeDur = 0.7; E.baseSpeed = 470; E.money *= 4; this.set(c, ST.king, E.id); c.E = E;
  }
  // and uses it on you
  rule1(c, E, dt) {
    const R = this.R, g = R.g; if (E.emerge > 0 || c.t < 1.2) return; if ((c.n -= dt) > 0) return; const L = this.people().map((q) => [q, Math.hypot(q.pos.x - E.pos.x, q.pos.z - E.pos.z)]).filter((q) => q[1] < 3200).sort((a, b) => a[1] - b[1]); if (!L.length) { c.n = 0.5; return; }
    const W = L[Math.floor(Math.random() * Math.min(2, L.length))][0], v = W.ghost ? W.ghost.vel : g.player.vel, D = CROWN[c.i], lay = (x, z, dl, gid) => { const p = V3(x, 0, z), [u, w] = R.loc(p); p.y = R.abs(0, 0, R.gh(u, w)).y; const H = g.hazards.marker(p, R.dmg(1.15), D.mark, dl, D.col, 11 + c.i); if (H) { H.label = D.name; H.gid = gid; } }, ld = 0.55, x = W.pos.x + (v ? v.x : 0) * ld, z = W.pos.z + (v ? v.z : 0) * ld, a = rnd(0, 6.3), gid = 8e5 + (this.gd = (this.gd || 0) + 1);
    if (c.i === 0) { for (let i = -1; i <= 1; i++) lay(x + Math.cos(a) * i * 330, z + Math.sin(a) * i * 330, 0.95 + 0.1 * Math.abs(i), gid); c.n = 3; } else if (c.i === 1) { const k = c.k = ((c.k || 0) + 1) % 3; lay(x, z, 0.9, gid); c.n = k ? 0.42 : 2.7; } else { for (let i = 0; i < 4; i++) lay(x + Math.cos(a) * (i - 1.5) * 260, z + Math.sin(a) * (i - 1.5) * 260, 0.9 + 0.13 * i, gid); c.n = 2.9; }
    R.loud('S_CrownUse', E.pos, 0.8, 1);
  }
  // what it does for whoever has it
  aimed(W, far, cone) { const g = this.R.g; let best = null, bs = -1e9; for (const E of g.enemies) { if (E.dead || E.burrowed || E.emerge > 0.3) continue; _p.copy(E.pos).sub(W.eye); const d = _p.length(); if (d > far) continue; const c = _p.dot(W.dir) / Math.max(1, d), wide = Math.min(1, E.radius / Math.max(60, d)); if (c + wide * 0.5 < cone) continue; const s = c * 6 - d / far * 0.5 + (E.isBoss ? 0.1 : 0); if (s > bs) { bs = s; best = E; } } return best; }
  power(c, W, dt) {
    if ((c.n -= dt) > 0) return; const R = this.R, g = R.g, D = DO[c.i], N = (p) => { const [x, y] = R.loc(p); return [Math.round(x), Math.round(y), Math.round(p.y)]; };
    if (c.i === 0) { const L = []; for (const E of g.enemies) { if (E.dead || E.burrowed || E.emerge > 0.3 || E.ai === 'Flyer' || Math.abs(E.pos.y - W.pos.y) > 420) continue; const d = Math.hypot(E.pos.x - W.pos.x, E.pos.z - W.pos.z); if (d < D.r + E.radius) L.push([d, E]); } if (!L.length) { c.n = 0.15; return; } L.sort((a, b) => a[0] - b[0]); c.n = D.every; const out = []; for (const [, E] of L.slice(0, D.n)) { const f = E.feet(); out.push(...N(f).slice(0, 2), Math.round(clamp(E.radius * 1.9, 80, 260))); this.harm(E, D.k, D.b, V3(0, 1, 0), W.by); if (!E.dead && !E.isBoss) E.applyKnock(V3(0, 330, 0)); } R.cue('th', out); return; }
    if (c.i === 1) {
      const E = this.aimed(W, D.far, 0.955); let p; if (E) p = E.pos.clone(); else { const y0 = W.pos.y - 90, t = W.dir.y < -0.02 ? (y0 - W.eye.y) / W.dir.y : 0; if (!(t > 200 && t < 3600)) { c.n = 0.12; return; } p = W.eye.clone().addScaledVector(W.dir, t); } c.n = D.every; const hit = new Set(), out = N(p); if (E) { hit.add(E); this.harm(E, D.k, D.b, V3(0, 1, 0), W.by); } for (const O of g.enemies) if (!O.dead && !hit.has(O) && Math.hypot(O.pos.x - p.x, O.pos.z - p.z) < D.r + O.radius) { hit.add(O); this.harm(O, D.k, 0, V3(0, 1, 0), W.by); }
      const near = g.enemies.filter((O) => !O.dead && !hit.has(O)).map((O) => [O.pos.distanceTo(p), O]).filter((q) => q[0] < 760).sort((a, b) => a[0] - b[0]).slice(0, D.n); for (const [, O] of near) { out.push(...N(O.pos)); this.harm(O, D.k2, 0, V3(0, 1, 0), W.by); } R.cue('bo', out); return;
    }
    const E = this.aimed(W, D.far, 0.94); if (!E) { c.n = 0.1; return; } c.n = D.every; const T0 = clamp(W.eye.distanceTo(E.pos) / 9000, 0.12, 0.4); this.pend.push({ E, t: T0, k: D.k, b: D.b, d: W.dir.clone().setY(0.2), by: W.by }); R.cue('sw', [W.peer, E.id, ...N(E.pos)]);
  }

  // ================================================================ everyone
  cued(kind, a) {
    const R = this.R, g = R.g; if (kind === 'cr') { this.told(a); return true; }
    if (kind === 'th') { for (let i = 0; i + 2 < a.length; i += 3) { const p = R.abs(+a[i], +a[i + 1], R.gh(+a[i], +a[i + 1])); this.fx.thorn(p, +a[i + 2], 0.34); if (i < 6) R.loud('S_ThornUp', p, 0.6, rnd(0.95, 1.15)); g.fx.dust(p.clone().setY(p.y + 20), [0.5, 0.46, 0.42], 110); } return true; }
    if (kind === 'bo') { const p = R.abs(+a[0], +a[1], +a[2]); g.fx.shockStrike(p, 230, CROWN[1].col); R.loud('S_StormHit', p, 0.9, rnd(0.95, 1.08)); for (let i = 3; i + 2 < a.length; i += 3) { const q = R.abs(+a[i], +a[i + 1], +a[i + 2]); g.fx.arc(p, q, CROWN[1].col, 1.1); g.fx.sparks(q, UP, CROWN[1].col, 5); } return true; }
    if (kind === 'sw') { const W = this.who(String(a[0])), E = g.enemies.find((q) => q.id === a[1]), to = E && !E.dead ? E.pos : R.abs(+a[2], +a[3], +a[4]); this.sworn = (this.sworn + 3) % 7; if (W) { const from = this.blade(W, this.sworn, 0)[0]; this.fx.send(from, to, clamp(from.distanceTo(to) / 9000, 0.12, 0.4), W.ghost ? 0.5 : 0.42); (W.out = W.out || 0); const c = this.C[2]; c.gone = c.gone || {}; c.gone[this.sworn] = 0.5; R.loud('S_SwordGo', from, 0.55, rnd(0.94, 1.1)); } return true; }
    return false;
  }
  // where the i-th sword of somebody's hangs
  blade(W, i, t) {
    if (!W.ghost) { const g = this.R.g, C = g.camera, e = i < 3 ? -1 : 1, j = i < 3 ? i : i - 3, n = i < 3 ? 3 : 4, r = V3(1, 0, 0).applyQuaternion(C.quaternion), u = V3(0, 1, 0).applyQuaternion(C.quaternion), f = V3(0, 0, -1).applyQuaternion(C.quaternion), k = Math.tan((C.fov || 74) * Math.PI / 360) * (C.aspect || 1.7), D = 210, x = e * D * k * (0.72 + 0.17 * j / (n - 1)), y = D * k / (C.aspect || 1.7) * (0.08 + 0.72 * j / (n - 1)) + 5 * Math.sin(t * 2 + i * 1.3); return [C.position.clone().addScaledVector(f, D).addScaledVector(r, x).addScaledVector(u, y), u.clone().multiplyScalar(0.9).addScaledVector(r, e * (0.25 + 0.18 * j)).addScaledVector(f, 0.5).normalize(), 0.36]; }
    const a = W.ghost.yaw + Math.PI + (i - 3) * 0.42, p = W.pos.clone().add(V3(Math.sin(a) * 86, 34 + 12 * Math.sin(t * 2 + i) + 16 * (3 - Math.abs(i - 3)), Math.cos(a) * 86)); return [p, V3(Math.sin(a) * 0.5, 1, Math.cos(a) * 0.5).normalize(), 0.42];
  }
  // on a creature's own head
  onHead(c, E) {
    const B = E.puppet, H = c.H; let ok = false; if (B && B.parts && B.kind && B.feet) { const R0 = B.rootMatrix(), P = B.parts.findIndex((q) => q.role === 'Head'); if (P >= 0 && B.kind[P]) { const K = B.kind[P]; if (!K.geo.boundingBox) K.geo.computeBoundingBox(); const b = K.geo.boundingBox; B.partMatrix(B.parts[P], _m); if (R0) _m.premultiply(R0); _p.set((b.min.x + b.max.x) / 2, b.max.y, (b.min.z + b.max.z) / 2); const sc = Math.hypot(_m.elements[0], _m.elements[1], _m.elements[2]), w = clamp((b.max.x - b.min.x) / 2 * sc * 0.86, 26, 80); _p.applyMatrix4(_m); _q.setFromRotationMatrix(new THREE.Matrix4().extractRotation(_m)); const up = V3(0, 1, 0).applyQuaternion(_q); H.position.copy(_p).addScaledVector(up, -w * 0.34); H.quaternion.copy(_q); H.scale.setScalar(w / c.r); ok = true; } }
    if (!ok) { H.position.copy(E.pos).add(V3(0, E.half * 0.95, 0)); H.quaternion.identity(); H.scale.setScalar(44 / c.r); }
  }
  frame(dt) {
    const R = this.R, g = R.g, T0 = R.t, me = this.me(); for (const c of this.C) {
      c.t += dt; const H = c.H, D = CROWN[c.i], q = this.rest[c.i]; let vis = true, beam = 0;
      if (c.st === ST.tomb) { H.position.copy(q.p); H.quaternion.setFromAxisAngle(UP, q.yaw); H.scale.setScalar(74 / c.r); if ((c.gl = (c.gl || 0) - dt) <= 0) { c.gl = rnd(0.7, 1.5); g.fx.glowAt(q.p.clone().add(V3(rnd(-50, 50), rnd(30, 80), rnd(-50, 50))), D.col, 120, 0.35); } }
      else if (c.st === ST.king) { const E = c.E && !c.E.remove ? c.E : (c.E = g.enemies.find((o) => o.id === c.id) || null); if (E) this.onHead(c, E); const u = clamp(c.t / 0.5, 0, 1); if (u < 1) { H.position.lerpVectors(c.a, H.position, ease(u)); H.position.y += 260 * Math.sin(Math.PI * u); } if (Math.random() < dt * 9) g.fx.glowAt(H.position.clone().add(V3(rnd(-40, 40), rnd(10, 60), rnd(-40, 40))), D.col, 110, 0.3); }
      else if (c.st === ST.floor) { const u = clamp(c.t / 0.45, 0, 1), y = 46 + 12 * Math.sin(T0 * 2.4); H.position.set(c.p.x, c.p.y + y, c.p.z); if (u < 1) { H.position.lerpVectors(c.a, H.position, u); H.position.y += 180 * Math.sin(Math.PI * u) * (1 - u * 0.4); } H.quaternion.setFromAxisAngle(UP, T0 * 1.5); H.scale.setScalar(64 / c.r); beam = ease(clamp((c.t - 0.3) / 0.4, 0, 1)) * (c.t > 21 ? 0.55 + 0.45 * Math.sin(c.t * 9) : 1); c.B.position.set(c.p.x, c.p.y + 10, c.p.z); }
      else if (c.st === ST.worn) { const W = this.who(c.peer); vis = !!(W && W.ghost && c.peer !== me); if (vis) this.onGhost(c, W.ghost); if (W) { H.position.copy(vis ? H.position : W.pos); if (c.i === 2) { const o = c.gone || {}; for (let i = 0; i < 7; i++) { if (o[i] > 0) o[i] -= dt; const [p, d, s] = this.blade(W, i, T0), k = clamp(1 - (o[i] || 0) * 3.4, 0, 1) * clamp(c.t * 2 - i * 0.12, 0, 1) * clamp((WEAR - c.t) * 2, 0, 1); if (k > 0.02) this.fx.ring.push([p, d, s * k, 0.6 * Math.sin(T0 * 1.3 + i)]); } } else if (c.i === 1 && Math.random() < dt * 2.6 && !W.ghost) { const [p] = this.blade(W, Math.floor(rnd(0, 7)), T0), [q2] = this.blade(W, Math.floor(rnd(0, 7)), T0); g.fx.arc(p, q2.lerp(p, 0.5), D.col, 0.16); } } }
      else if (c.st === ST.home || c.st === ST.first) { const to = c.st === ST.home ? q.p : this.kingAt(c), u = clamp(c.t / 1.5, 0, 1), e = ease(u); H.position.lerpVectors(c.a, to, e); H.position.y += (c.st === ST.home ? 700 : 300) * Math.sin(Math.PI * e); H.quaternion.setFromAxisAngle(UP, c.st === ST.home ? q.yaw + (1 - e) * 9 : T0 * 0.8 + c.i * 2.1); H.scale.setScalar((c.st === ST.home ? 74 : 74 + 190 * e) / c.r); if (u < 1 && Math.random() < dt * 60) g.fx.glowAt(H.position.clone(), D.col, 170, 0.4); if (c.st === ST.first && this.merged) vis = false; }
      else if (c.st === ST.mole) { const u = clamp(c.t / 0.5, 0, 1); vis = u < 1 && !!this.toMole; if (vis) { H.position.lerpVectors(c.a, this.toMole, ease(u)); H.position.y += 200 * Math.sin(Math.PI * u); } }
      H.visible = vis; c.B.visible = beam > 0.01; if (beam > 0.01) { const w = 46 + 5 * Math.sin(T0 * 3); c.B.scale.set(w, w, 900); c.B.material.uniforms.a.value = 0.5 * beam; c.B.material.uniforms.l.value = 900; c.B.material.uniforms.t.value = T0; if (Math.random() < dt * 14) g.fx.add({ pos: c.p.clone().add(V3(rnd(-50, 50), rnd(0, 60), rnd(-50, 50))), vel: V3(rnd(-10, 10), rnd(90, 200), rnd(-10, 10)), drag: 0.3, life: rnd(0.7, 1.3), size0: 12, size1: 3, c0: [...D.col, 1], c1: [...D.col, 0], tex: 'FX_Glow', add: true }); }
    }
    this.fx.frame(dt);
  }
  // round the hat of somebody else in the party
  onGhost(c, G) { const R = G.char && G.char.userData.rig, h = R && (R.head || R.hat); if (h && h.getWorldPosition) { h.updateWorldMatrix(true, false); h.matrixWorld.decompose(_p, _q, _s); const up = V3(0, 1, 0).applyQuaternion(_q); c.H.position.copy(_p).addScaledVector(up, 34); c.H.quaternion.copy(_q); } else { c.H.position.copy(G.pos).add(V3(0, 44, 0)); c.H.quaternion.setFromAxisAngle(UP, G.yaw); } c.H.scale.setScalar(36 / c.r); }
  // about the First King's hat, one over another, until they are one
  kingAt(c) { return this.king ? this.king.clone().add(V3(0, c.i * 170, 0)) : this.rest[c.i].p; }
}
void ONE; void E3;
