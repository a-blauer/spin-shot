// (NOTES 503) The Catacombs: what happens in them. You go round the First King and down, from his chin to his shoes, past the graves of everybody since.
// Somebody is ahead of you: Old Mouldwarp, who dug these graves, is digging them up again for what is in them. Three of them were kings; what they wear
// is worth having (crowns.js), and one of the horde always has it on. When a part of the way is as good as done he comes up and takes it (sexton.js); and at
// the bottom, with all three on his head, he turns round (boss_mole_ai.js).
import * as THREE from 'three';
import { addRules, ease } from './rules.js';
import { Journey, V3, rnd, clamp } from './rules_journey.js';
import { stone, stoneMat } from './stone.js';
import { tube } from './lightroad.js';
import { Crowns, CROWN, ST } from './crowns.js';
import { Sexton, lidAt } from './sexton.js';
import { Water, BoneGate, SwordGate, Censers, Graves, Coffins } from './tombworks.js';
import { LOOKS } from './floorlooks.js';
import { WL, A0, TOMB, at, zAt, part } from './ch4_tomb.js';

const E3 = 57.2958, C3 = (h) => new THREE.Color(h), V4 = (a, b, c, d) => new THREE.Vector4(a, b, c, d), AT = [0.32, 0.66], UP = V3(0, 1, 0), BONEC = [[0.86, 0.8, 0.66], [0.74, 0.67, 0.52], [0.93, 0.88, 0.76]], VERD = [[0.42, 0.66, 0.56], [0.3, 0.5, 0.42], [0.62, 0.68, 0.66]], lerp = (a, b, t) => a + (b - a) * t;
// the air of it: by candles above, by the water below, with him after you, and at the end
const MOOD = [{ sky: C3(0x0b1216), fog: C3(0x35464c), lit: V4(1.06, 1.0, 0.93, 1.04), shadow: V4(0.44, 0.5, 0.6, 0.88) }, { sky: C3(0x0a1216), fog: C3(0x2c464c), lit: V4(1.02, 1.0, 0.96, 1.03), shadow: V4(0.4, 0.5, 0.6, 0.88) }, { sky: C3(0x081216), fog: C3(0x235058), lit: V4(0.92, 1.02, 1.02, 1.03), shadow: V4(0.36, 0.5, 0.58, 0.88) }, { sky: C3(0x0a1218), fog: C3(0x2c4256), lit: V4(1.02, 0.98, 0.97, 1.04), shadow: V4(0.38, 0.45, 0.6, 0.88) }, { sky: C3(0x1a1c18), fog: C3(0x6a6650), lit: V4(1.24, 1.1, 0.88, 1.05), shadow: V4(0.52, 0.54, 0.56, 0.88) }];
const SWORDUP = 360, BROW = [0, 4100, 60];
export class TombWell extends Journey {
  build() {
    const g = this.g; this.off = this.off || []; this.fr = 0; this.credit = true; this.k = 0; this.mix = [1, 0, 0, 0, 0]; this.dieT = 12.5; this.sayT = 3; const env = g.env || (g.sky && g.sky.env);
    if (env) env.mood = (M) => { MOOD.forEach((Q, i) => { const q = this.mix[i]; if (q > 0.004) { M.sky.lerp(Q.sky, q); M.fog.lerp(Q.fog, q); M.lit.lerp(Q.lit, q); M.shadow.lerp(Q.shadow, q); } }); }; this.off.push(() => { if (env) env.mood = null; });
    this.grp = (x, y, z, yaw = 0) => { const G = new THREE.Group(); G.position.copy(this.abs(x, y, z)); G.rotation.y = -yaw / E3; this.root.add(G); return G; };
    const carve = (name, H, bones) => { const mat = stoneMat(); this.own.push(mat); return stone(name).then((Q) => { if (!Q || this.gone) return null; const o = { points: Q.points }; for (const b of bones) { o[b] = new THREE.Mesh(Q[b], mat); H.add(o[b]); } return o; }); };
    // ---- the First King, and the three who are buried in style
    this.first = this.grp(0, 0, WL.Z[3], 180); carve('first', this.first, ['base', 'head', 'arms', 'sword']).then((o) => { this.king = o; if (o) o.head.userData.noShadow = o.arms.userData.noShadow = true; /* the light between his arms lay about on the terrace in patches */ if (o && this.fin && this.fin.t > 50) this.raised(1); });
    this.lids = [null, null, null]; const rest = TOMB.map((q, i) => { const [x, y] = at(q.a, q.r), H = this.grp(x, y, q.z + 14, q.a + 90); carve('sarco', H, ['chest', 'lid' + i]).then((o) => { if (!o) return; const m = o['lid' + i]; this.lids[i] = { m, k: this.sex && this.sex.past[i] ? 1 : 0 }; lidAt(m, this.lids[i].k); }); H.updateWorldMatrix(true, false); return { p: V3(-24, 262 + 142, 0).applyMatrix4(H.matrixWorld), yaw: Math.atan2(-Math.cos(q.a / E3), -Math.sin(q.a / E3)) }; });
    const el = (L) => L.map(([a, r, z]) => [...at(a, r), z, a + 90, 2]); this.many('elder0', el([[TOMB[0].a - 12, 7180, 0], [TOMB[1].a + 12, 7180, WL.Z[2]]])); this.many('elder1', el([[TOMB[0].a + 12, 7180, 0], [TOMB[1].a - 12, 7180, WL.Z[2]]])); this.many('king', [[...at(-90.2, 6900), WL.Z[0], -142, 1]], 0xffffff);
    // ---- what moves
    this.cr = new Crowns(this, rest); this.cr.king = this.abs(BROW[0], -BROW[2], WL.Z[3] + BROW[1]); this.sex = new Sexton(this); this.water = new Water(this); this.bones = new BoneGate(this, { a: WL.A[3], r: 5900, dw: 1500, dh: 1250, z: WL.Z[1] }); this.swords = new SwordGate(this, { a: WL.A[5], r: 5900, dw: 850, dh: 1500, z: WL.Z[2] });
    this.graves = new Graves(this); this.coffins = new Coffins(this); this.cens = new Censers(this, [[-46, 5800, 3560], [4, 5800, 3560], [112, 5800, 3560], [152, 5800, 3560], [8, 2580, 4330], [172, 2580, 4330]]); this.off.push(() => { this.cr.off(); this.sex.off(); this.water.off(); });
    // ---- the steps
    this.bud({ at: AT[0], on: this.bones.H, p: V3(-150, 640, -320), n: V3(0, 0.1, -1), s: 2, stand: this.abs(...at(47, 5800), 90), where: 'on the wall of bones', then: 'Then shoot the knot on the wall of bones.', ready: () => this.sex.past[0], wait: () => this.robbed(), done: () => this.cue('gate', 0) });
    this.bud({ at: AT[1], on: this.swords.H, p: V3(0, 745, -560), n: V3(0, 0.08, -1), s: 1.6, stand: this.abs(...at(196, 5800), WL.Z[2] + 90), where: 'on the crossed swords', then: 'Then shoot the knot on the crossed swords.', ready: () => this.sex.past[1], wait: () => this.robbed(), done: () => this.cue('gate', 1) }); this.after = 'Then only the one who is digging them up is left.';
  }
  many(name, L, tint = 0xb8c4c8) { const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(); stone(name).then((Q) => { if (!Q || this.gone) return; const mat = stoneMat(tint); this.own.push(mat); const M = new THREE.InstancedMesh(Q.all, mat, L.length); L.forEach(([x, y, z, yaw, s], i) => { M.setMatrixAt(i, m4.compose(this.abs(x, y, z), q.setFromAxisAngle(UP, -yaw / E3), V3(s, s, s))); }); M.instanceMatrix.needsUpdate = true; M.computeBoundingSphere(); this.root.add(M); }); }
  robbed() { return { text: this.sex.busy && this.sex.on ? 'Old Mouldwarp is robbing the tomb' : 'Something is digging at the tomb', how: '' }; }
  // ---- where people are: 0 the first terrace, 1 the second, 2 the bottom
  place(p) { const [x, y] = this.loc(p); return part(x, y); }
  // the ground, or the water over it
  top(x, y) { return Math.max(this.gh(x, y), Math.hypot(x, y) < 3000 && this.water && this.water.out < 0.5 ? WL.Z[3] - 17 : -1e9); }
  crossed() { return this.players().some((p) => this.place(p) >= this.k); }
  afar() { return !this.crossed(); }
  spawnD() { return 2500; }
  endReady() { return this.k === 2 && this.players().some((p) => Math.hypot(...this.loc(p)) < 4080); }
  // the floor he fights on: round the king's feet, and no further than the wall
  pit() { const p = this.abs(0, 0, 0); return { x: p.x, z: p.z, r0: 1330, r1: 3800 }; }
  get foe() { const B = this.g.boss; return B && !B.dead && !B.remove && B.boss && B.boss.art === 'Mouldwarp' ? B : null; }
  bot() { const p = this.players()[0], w = p ? this.place(p) : 0, k = this.k; if (w < k) return this.abs(...at(k === 1 ? 100 : 255, 5800), 90); if (k === 2) { const [x, y] = p ? this.loc(p) : [0, -3000], r = Math.hypot(x, y); if (r > 4080) return this.abs(...at(262, 3300), 90); const a = Math.atan2(y, x) + 0.5; return this.abs(Math.cos(a) * 2700, Math.sin(a) * 2700, 90); } return this.abs(...at(k ? 150 : 5, 5700), 90); }
  holdOpen() { return this.fin && this.fin.t < 10.5 ? 'The portal home opens when the water is gone.' : ''; }
  behind() { return this.place(this.g.player.pos) < this.k; }
  mark() {
    if (this.behind()) { const w = this.place(this.g.player.pos), a = w ? 208 : 58, [x, y] = at(a, 5800); return { pos: this.abs(x, y, zAt(a - 0.1) + 700), at: this.abs(...at(a + 22, 5800), 90), text: w ? 'Past the stone guards' : 'Down the stair' }; }
    if (this.sex.busy && this.sex.on) return { pos: this.sex.p.clone().setY(this.sex.p.y + 800), text: 'Old Mouldwarp' }; const m = this.budMark(); if (m) return m; if (this.foe && !this.cr.C.some((c) => c.st === ST.floor)) return null;
    const c = this.cr.C.find((q) => q.st === ST.floor) || this.cr.C.find((q) => q.st === ST.king && q.E); if (!c) return null; return c.st === ST.floor ? { pos: c.p.clone().setY(c.p.y + 130), text: 'Pick up the crown' } : { pos: c.E.pos.clone(), up: c.E.half + 90, text: 'Shoot the one with the crown', kind: 'shoot', frac: clamp(c.E.health / c.E.maxHealth, 0, 1) };
  }
  panel() {
    const E = this.foe; if (E) return { title: 'GOAL', text: 'Old Mouldwarp', prog: '', frac: 1 - clamp(E.health / E.maxHealth, 0, 1), how: this.foeT > 14 ? '' : 'The star on his nose is soft. When he loses a crown, pick it up.' }; if (this.fin) return null;
    if (this.behind()) { const w = this.place(this.g.player.pos); return { title: 'GOAL', text: w ? 'Go on down to the bottom' : 'Go on down to the second terrace', prog: '', frac: 0, how: w ? 'The stone guards have lifted their swords.' : 'The wall of bones is down.' }; } return this.budPanel();
  }
  wornHud() { return this.cr.onScreen(); }

  // ================================================================ the horde: a good many of them climb out of the graves
  spawnAt(fly) {
    if (fly || Math.random() > 0.55) return null; const Ps = this.players(); if (!Ps.length) return null; const p = Ps[Math.floor(Math.random() * Ps.length)], w = this.place(p), [px, py] = this.loc(p), low = w === 2 && Math.hypot(px, py) < 4080;
    for (let n = 0; n < 12; n++) { let a, r, z, x, y; if (low) { a = rnd(-60, 240); r = 3780; z = WL.Z[3] + rnd(120, 420); [x, y] = at(a, r); } else { const L = w === 0 ? [2, 13] : w === 1 ? [19, 28] : [33, 35], k = L[0] + Math.floor(Math.random() * (L[1] - L[0] + 1)); if (k === TOMB[0].k || k === TOMB[1].k) continue; a = A0 + 10 * k; r = WL.R1 - 250; [x, y] = at(a, r); const i = Math.floor(rnd(-1, 2)) * 404, j = Math.floor(rnd(0, 3)); x -= Math.sin(a / E3) * i; y += Math.cos(a / E3) * i; z = zAt(a) + 200 + 384 * j; } const d = Math.min(...Ps.map((q) => { const [u, v] = this.loc(q); return Math.hypot(u - x, v - y); })); if (d < 1000 || d > 4300) continue; this.pend = { a, z }; return this.w(x, y, 0); } return null;
  }
  born(E) {
    const b = this.pend; this.pend = null; if (!b || E.ai === 'Flyer' || E.anchored || E.isBoss || E.radius > 120) return; const c = -Math.cos(b.a / E3), s = -Math.sin(b.a / E3); E.emerge = 0; E.pos.x -= c * 90; E.pos.z -= s * 90; E.pos.y = this.abs(0, 0, b.z).y + E.half; E.launch(V3(c * rnd(420, 760), rnd(160, 420), s * rnd(420, 760))); if (Math.random() < 0.6) this.cue('hole', [Math.round(E.pos.x - this.A.c[0]), Math.round(E.pos.z - this.A.c[1]), Math.round(E.pos.y)]);
  }

  // ================================================================ what everyone is told
  struck(T, dir, p, dmg) { if (T.cens) { this.g.fx.sparks(p, dir.clone().negate(), [1, 0.8, 0.45], 4); return; } if (T.mole) { this.sex.struck(p); this.g.fx.sparks(p, dir.clone().negate(), [0.8, 0.7, 0.6], 3); return; } if (T.knot && T.knot === this.buds[1]) this.swords.jolt = 1; super.struck(T, dir, p, dmg); }
  hurt(T, n, dir) { if (T.cens) { if (this.on) this.cens.push(T.cens, n, dir); return; } if (T.mole) return; super.hurt(T, n, dir); }
  extra() { return [this.fin ? 3 : this.k, this.cr.state(), this.sex.past.map((q) => (q ? 1 : 0))]; }
  extraSync(a) { if (!Array.isArray(a) || this.synced) return; this.synced = true; if (Array.isArray(a[2])) a[2].forEach((q, i) => { if (q) this.sex.skip(i); }); if (a[0] > 0) this.gate(0, false); if (a[0] > 1) this.gate(1, false); this.cr.put(a[1]); if (a[0] > 2) this.end(null, false); }
  cued(kind, a) {
    if (this.cr.cued(kind, a)) return; if (kind === 'cn') { this.cens.told(a); return; } if (kind === 'gate') { this.gate(a | 0, true); if (this.host) this.reached(''); return; } if (kind === 'mole') { this.sex.come(a | 0); return; } if (kind === 'end') { this.end(a, true); return; }
    if (kind === 'hole') { const p = this.abs(+a[0] || 0, +a[1] || 0, 0).setY(+a[2] || 0); if (this.g.player.pos.distanceTo(p) < 5000) { this.g.fx.dust(p, [0.5, 0.5, 0.48], 150); this.chips(p, 6, BONEC, 300, 20); this.loud('S_BoneTap', p, 0.5, rnd(0.8, 1.2)); } return; }
    if (kind === 'cof') { this.coffins.go(a); return; } if (kind === 'cofup') return; if (kind === 'glow') { const p = this.w(+a[0] || 0, +a[1] || 0); this.graves.glow(p); this.loud('S_MoleDig', p, 0.9, 1.3); return; }
    if (kind === 'dig') { const p = this.w(+a[0] || 0, +a[1] || 0); this.sex.burst(p, a[2] ? 18 : 14); this.loud(a[2] ? 'S_MoleUp' : 'S_MoleDig', p, 1.4, a[2] ? 1 : 1.15); return; }
    super.cued(kind, a);
  }
  gate(i, live) { this.k = Math.max(this.k, i + 1); (i ? this.swords : this.bones).burst(live); }

  // ================================================================ the host
  run(dt) {
    const k = this.k, S = this.sex, E = this.foe; if (k < 2 && !S.busy && !S.past[k] && this.crossed() && this.budLeft() <= 0 && !this.behindAll()) this.cue('mole', k); this.cr.lost = !!E || !!this.fin; this.cr.run(dt, E || this.fin || S.busy || S.past[k] || (k === 2 && this.piece1) ? -1 : k);
    if (E && (E.phase || 1) > (this.lostN || 1) && E.act && E.act.n === 'roar' && E.act.t > 0.5) { this.lostN = E.phase; const c = this.cr.C[4 - E.phase]; if (c && c.st === ST.mole) { const Ps = this.players(), p = Ps.length ? Ps[Math.floor(Math.random() * Ps.length)] : E.pos, a = Math.atan2(p.z - E.pos.z, p.x - E.pos.x) + rnd(-0.5, 0.5), o = this.pit(), x = E.pos.x + Math.cos(a) * 760 - o.x, y = E.pos.z + Math.sin(a) * 760 - o.z, l = Math.hypot(x, y) || 1, r = clamp(l, 1480, 3650); this.cr.set(c, ST.floor, Math.round(x / l * r), Math.round(y / l * r), Math.round(this.top(x / l * r, y / l * r))); } }
    if (this.boss0 && (this.boss0.dead || this.boss0.remove) && !this.fin) { const B = this.boss0, [x, y] = this.loc(B.pos); this.cue('end', [Math.round(x), Math.round(y), Math.round((B.puppet && B.puppet.yaw3 !== undefined ? B.puppet.yaw3 : B.yaw) * 100) / 100]); } if (E) this.boss0 = E;
  }
  behindAll() { return !this.players().some((p) => this.place(p) === this.k); }
  bossIn() { const s = this.sex.spot(2); return this.w(s.x, s.y); }

  // ================================================================ the end of him, and what it was all for
  end(a, live) {
    if (this.fin) return; this.fin = { t: live ? 0 : 99 }; const S = this.sex, B = this.boss0; this.k = 2; S.skip(2); if (!live) { this.water.out = 1; this.raised(1); for (const c of this.cr.C) c.st = ST.first; this.cr.merged = true; return; }
    this.won = true; this.g.toSpawn = Math.min(this.g.toSpawn, this.g.spawned); const p = this.w(+a[0] || 0, +a[1] || 0), Q = S.him; if (B && B.puppet) { const q = B.puppet.actor; if (q && q.cur) for (const c in Q.cur) Q.cur[c] = q.cur[c].slice(); if (q && q.show) q.show(false); B.puppet.visible = false; B.remove = true; } Q.from = null; Q.n = ''; Q.crowns = 1; Q.pick = 2; this.fin.p = p; this.fin.yaw = +a[2] || 0; this.loud('S_MoleRoar', p, 1.5, 0.8);
    this.g.hazards.list.forEach((H) => { if (H.kind === 'Marker' || H.kind === 'Fire') H.age = H.life + 1; });
  }
  raised(k) { const K = this.king; if (!K) return; K.sword.position.y = K.arms.position.y = SWORDUP * k; }
  finTick(dt) {
    const F = this.fin; if (F.t > 50) return; const g = this.g, S = this.sex, Q = S.him, B = S.lb, t0 = F.t, t = (F.t += dt), past = (a) => t0 < a && t >= a, K = this.first, brow = this.cr.king;
    // he goes down
    if (t < 9.4) { B.time += dt; Q.set({ n: 'die', t: Math.min(5, t) }); if (past(2.95)) Q.crowns = 0; Q.tick(dt); const u = clamp((t - 7.6) / 1.7, 0, 1); B.feet.copy(F.p).setY(F.p.y - 420 * u * u); B.yaw3 = F.yaw; S.m.compose(B.feet, new THREE.Quaternion().setFromAxisAngle(UP, F.yaw), V3(3, 3, 3)); Q.wear(this.root, S.m); Q.show(true); if (u > 0 && Math.random() < dt * 30) g.fx.dust(F.p.clone().add(V3(rnd(-300, 300), 20, rnd(-300, 300))), [0.42, 0.34, 0.26], 220); } else if (t0 < 9.4) Q.show(false);
    if (past(0.9)) { const p = Q.at('sack', 0, 0, 0, S.m); this.loud('S_Coins', p, 1.4, 0.8); this.chips(p, 34, [[0.9, 0.7, 0.28], [1, 0.84, 0.44], [0.6, 0.72, 0.68]], 900, 34); } if (past(1.6)) { this.loud('S_ManStop', F.p, 1.3, 0.7); g.shakeAt(F.p, 900); } if (past(3.4)) { this.loud('S_MoleFall', F.p, 1.5, 1); g.shakeAt(F.p, 1400); for (let i = 0; i < 12; i++) g.fx.dust(F.p.clone().add(V3(rnd(-420, 420), 20, rnd(-420, 420))), [0.55, 0.56, 0.52], 320); }
    // the crowns go to him they were taken from first of all, and are one
    if (this.host && past(2.95)) for (const c of this.cr.C) if (c.st !== ST.first) { c.a = Q.at('crown', 0, 0, 0, S.m); this.cr.set(c, ST.first); } if (t > 2.9 && t < 3.1) for (const c of this.cr.C) if (c.t < 0.2 && c.st === ST.first && c.a.distanceTo(brow) > 900) c.a = Q.at('crown', 0, 40, 0, S.m);
    if (past(5.0)) { this.cr.merged = true; this.loud('S_KingWake', brow, 1.8, 1); g.fx.flash(brow, [1, 0.86, 0.5], 1500, 0.5, true); this.halo(); } if (this.crn) { const u = ease(clamp((t - 5) / 0.8, 0, 1)); this.crn.visible = t >= 5; this.crn.scale.set(u, u, u); this.crn.material.uniforms.a.value = 0.95 * u; this.crn.material.uniforms.t.value = this.t; }
    if (past(5.9)) { this.loud('S_KingWake', brow, 1.4, 0.8); g.shakeAt(g.player.pos, 700); for (let i = 0; i < 14; i++) this.chips(K.localToWorld(V3(rnd(-700, 700), rnd(2400, 3900), rnd(500, 900))), 2, VERD, 200, 60); } if (t > 5.9 && this.king) for (const e of [-1, 1]) { const E = this.king.points.eye, u = clamp((t - 5.9) / 0.5, 0, 1); g.fx.glowAt(K.localToWorld(V3(e * E[0], E[1], E[2] + 60)), [0.6, 1, 0.86], 520 * u + 40 * Math.sin(this.t * 6), 0.09); }
    // and he takes his sword out of the drain
    { const u = ease(clamp((t - 6.9) / 2.3, 0, 1)); this.raised(u); if (past(6.9)) { this.loud('S_SwordOut', K.localToWorld(V3(0, 900, 1350)), 1.9, 1); } if (t > 6.9 && t < 9.2) { if (Math.floor(t * 6) !== Math.floor(t0 * 6)) g.shakeAt(g.player.pos, 420); if (Math.random() < dt * 40) this.chips(K.localToWorld(V3(rnd(-400, 400), rnd(40, 2300), rnd(1100, 1500))), 1, VERD, 260, 40); } }
    if (past(7.7)) this.loud('S_Drain', this.abs(0, -1345, WL.Z[3] + 40), 1.7, 1); this.water.w = clamp((t - 7.7) / 1.4, 0, 1) * 1.4; this.water.out = ease(clamp((t - 8.3) / 3.4, 0, 1)); if (past(12)) { F.t = 99; }
  }
  // the one crown, of light, round his hat
  halo() { if (this.crn) return; const G = new THREE.BufferGeometry(), P = [], U = [], n = 48; for (let i = 0; i < n; i++) for (const [a, b, c] of [[0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0]]) { const q = (i + a) / n * Math.PI * 2, r = 900 + 130 * b, z = b; P.push(Math.cos(q) * r, z * 640, Math.sin(q) * r); U.push((i + a) / n, b); void c; } G.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); G.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { a: { value: 0 }, t: { value: 0 } }, vertexShader: 'varying vec2 u; void main() { u = uv; gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.0); }', fragmentShader: 'uniform float a; uniform float t; varying vec2 u; void main() { float k = u.x * 9.0, f = abs(fract(k) - 0.5) * 2.0, top = mix(0.98, 0.34, pow(f, 0.8)); float in_ = smoothstep(top + 0.02, top - 0.02, u.y); if (in_ < 0.01) discard; float rim = smoothstep(top - 0.16, top - 0.02, u.y), band = smoothstep(0.03, 0.05, u.y) * smoothstep(0.22, 0.19, u.y), gem = smoothstep(0.16, 0.08, length(vec2((f - 0.02) * 0.62, u.y - 0.34))); vec3 c = mix(vec3(1.0, 0.72, 0.26), vec3(1.0, 0.95, 0.76), rim * 0.8 + band * 0.7); c = mix(c, vec3(0.6, 1.0, 0.86), gem); gl_FragColor = vec4(c * a * (0.34 + rim * 0.9 + band * 0.7 + gem) * (0.9 + 0.1 * sin(t * 3.0 + u.x * 40.0)), 1.0); }' }); const q = new THREE.Mesh(G, m); this.off.push(() => { G.dispose(); m.dispose(); }); q.position.set(0, 3860, 20); q.rotation.x = 0.05; q.userData.noShadow = true; this.first.add(q); this.crn = q; }

  // ================================================================ everyone
  frame(dt) {
    const g = this.g, P = g.player.pos, w = this.place(P), E = this.foe, c = Math.min(1, dt * 1.1), fin = this.fin, ending = fin && fin.t > 5, want = [0, 0, 0, 0, 0]; want[ending ? 4 : E ? 3 : w] = 1; for (let i = 0; i < 5; i++) this.mix[i] += (want[i] - this.mix[i]) * c; this.foeT = E ? (this.foeT || 0) + dt : 0;
    if (this.sayT > 0 && this.on && (this.sayT -= dt) <= 0 && g.tip) g.tip('crowns', 'One of them wears a crown. Shoot him, pick it up, and what it does is yours for 20 seconds.'); if (!this.saidC && this.on && this.t > 14 && w < 2) { this.saidC = true; if (g.tip) g.tip('censer', 'Shoot a censer and it swings through the horde.'); }
    this.water.seen = w === 2 || P.y < this.abs(0, 0, -300).y || Math.hypot(...this.loc(P)) < 5600; this.water.frame(dt); this.bones.frame(dt); this.swords.frame(dt); this.graves.frame(dt, this.water); this.coffins.frame(dt, E); this.cens.frame(dt, (q) => (q.r < 4000 ? w > 0 : w === 2 ? q.z < -1000 : Math.abs(part(...at(q.a, q.r)) - w) < 2));
    this.sex.frame(dt); this.lids.forEach((L, i) => { if (L && L.at !== L.k) { L.at = L.k; lidAt(L.m, L.k); } void i; });
    // the third of them he puts on in front of you (boss_mole_ai.js has him)
    if (E && E.act && E.act.n === 'enter') { const t = E.act.t, L = this.lids[2], q = this.cr.C[2]; this.piece1 = true; if (L) L.k = Math.max(L.k, clamp((t - 0.1) / 0.85, 0, 1)); if (E.puppet && E.puppet.actor && E.puppet.feet) this.cr.toMole = E.puppet.actor.at('haL', 0, 60, -20, E.puppet.rootMatrix()); if (this.host && t > 0.3 && q.st !== ST.mole) this.cr.set(q, ST.mole); if (!this.up2) { this.up2 = true; this.sex.past[2] = true; const s = this.sex.spot(2); this.sex.hill(2, true); this.sex.burst(this.w(s.x, s.y), 18); this.loud('S_MoleUp', E.pos, 1.5, 1); } if (t > 2.75 && !this.roar2) { this.roar2 = true; this.loud('S_MoleRoar', E.pos, 1.7, 0.9); g.shakeAt(E.pos, 1200); } }
    this.cr.frame(dt); if (fin) this.finTick(dt);
  }
}
// how his blows land: a grave falls in, he comes up, the lantern strikes
const here = (G) => { const R = G.descent && G.descent.rule; return R && R.graves ? R : null; }, floorOf = (G, p) => V3(p.x, G.zoneZ(p.x, p.z), p.z);
LOOKS[14] = { hit(G, H) { const R = here(G), p = floorOf(G, H.pos); G.fx.dust(p.clone().setY(p.y + 30), [0.45, 0.38, 0.3], H.radius * 1.3); G.audio.playAt('S_GraveOpen', p, 1, 1, 0.1); if (R) { R.graves.add(p); R.chips(p.clone().setY(p.y + 40), 12, [[0.36, 0.27, 0.19], [0.6, 0.64, 0.64], [0.28, 0.21, 0.15]], 620, 40); } } };
LOOKS[15] = { hit(G, H) { const p = floorOf(G, H.pos); G.shakeAt(p, 900); void p; } };
LOOKS[16] = { hit(G, H) { const p = floorOf(G, H.pos); G.fx.sparks(p.clone().setY(p.y + 40), UP, [0.45, 0.7, 1], 22); G.fx.dust(p.clone().setY(p.y + 24), [0.45, 0.5, 0.6], H.radius); G.audio.playAt('S_GlassSmash', p, 0.7, 1.2, 0.1); } };
addRules({ cata: { rule: TombWell, name: 'The Catacombs', line: 'One of them wears a crown. Shoot him and pick it up. Clear the horde, then shoot the knot.', goal: null, piece: ['Old Mouldwarp', 'He dug these graves, and he is digging them up again.'] } });
void tube; void CROWN; void lerp;
