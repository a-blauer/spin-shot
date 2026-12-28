// (NOTES 377) What each level does that no other does: the nests of Bramble Farm, the trains of the Depot. Every one of
// them brings more creatures, sooner. The creatures come out of the level's own horde, let out early, so a level holds
// as many (and pays as much) as it did, and none of them is changed.
//
// A rule's things (nests, barrels, bells) are not part of the map: everyone builds them on arrival, at the same places.
// (NOTES 413) Each also has a goal of its own, met with what the level gives you, and a set piece no other level has: the
// second half of the class LevelRule, and beats.js for when they come.
//
// The host owns what happens. A shot at one is told to the host by whoever fired it; the host says at once what became
// of the thing (net topic 'rl'), and the whole state rides in the level's state (descent.js, index 20) for anyone late.
import * as THREE from 'three';
import { V, R } from './mapkit.js';
import { PRIM, shapeId } from './world.js';
import { toonMaterial } from './render.js';
import { shape, shapeF, wob } from './propkit.js';
import { COOP } from './data.js';
import { dropCharacter } from './character.js';

export const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
export const TAU = Math.PI * 2, D2R = Math.PI / 180, rnd = (a, b) => a + Math.random() * (b - a), clamp = (x, a, b) => Math.max(a, Math.min(b, x));
export const ease = (k) => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };
let LIT = null; const lit = () => LIT || (LIT = toonMaterial({ vcol: true, double: true }));

export class LevelRule {
  constructor(g, D) {
    this.g = g; this.D = D; this.A = D.A(); this.t = 0; this.T = []; this.q = []; this.ph = 0; this.pt = 0; this.out = []; this.outT = 0; this.solids = []; this.gone = false; this.lure = null; this.own = [];
    this.gn = 0; this.gr = 0; this.gneed = 0; this.cx = null; this.cxp = [0, 1]; this.sts = []; this.stM = {}; this.unitT = -9; this.unitV = 100;
    this.root = new THREE.Group(); g.scene.add(this.root);
    this.build();
  }
  build() {}
  // (NOTES 542) what takes a moment to make and is not needed at once (a gnome who cheers at the end) is made behind the loading screen, one after another (main.js loadLevel); without one, a few at a time as the level begins (descent.js)
  soon(fn) { (this.soonQ = this.soonQ || []).push(fn); }
  get host() { return this.g.net.role !== 'client'; }
  get on() { const g = this.g; return g.phase === 'Round' && !this.D.cleared && !this.D.isRaid(); }   // the fight is on
  // the level's own frame (x east, y north, z up) to the world
  w(x, y, z = 0) { return V3(this.A.c[0] + x, z, this.A.c[1] + y); }
  loc(p) { return [p.x - this.A.c[0], p.z - this.A.c[1]]; }
  // a sculpted piece ([key, build]) standing in the level, or on `parent` in the parent's own frame. glow: its own light, 0 to 1.4
  put(pair, x, y, z = 0, yaw = 0, s = 1, { parent = null, glow = 0 } = {}) {
    const m = new THREE.Mesh(PRIM.GEOS[shapeId(pair[0], pair[1])], glow ? this.mat(glow) : lit());
    m.position.copy(parent ? V(x, y, z).to3() : this.w(x, y, z)); m.quaternion.copy(R(0, yaw, 0).quat3()); m.scale.setScalar(s); (parent || this.root).add(m); return m;
  }
  mat(glow, o = {}) { const m = toonMaterial({ vcol: true, double: true, glow, ...o }); this.own.push(m); return m; }
  group(x, y, z = 0, yaw = 0) { const G = new THREE.Group(); G.position.copy(this.w(x, y, z)); G.quaternion.copy(R(0, yaw, 0).quat3()); this.root.add(G); return G; }
  solid(x, y, hx, hy, h, z0 = 0) { const b = new THREE.Box3(this.w(x - hx, y - hy, z0), this.w(x + hx, y + hy, z0 + h)), d = this.g.phys.addDoor(b); this.solids.push(d); return d; }
  // the nearest clear spot to a place in the level's frame that the horde can walk to; the same for everyone
  clear(x, y, r = 700) { const D = this.D, p = this.w(x, y); if (D.openAt(p.x, p.z)) return [x, y];
    for (let d = 100; d <= r; d += 100) for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6 + d, px = p.x + Math.cos(a) * d, pz = p.z + Math.sin(a) * d; if (D.openAt(px, pz)) return [px - this.A.c[0], pz - this.A.c[1]]; } return null; }
  players() { const g = this.g; return (g.player.dead ? [] : [g.player.pos]).concat(g.net.alivePositions ? g.net.alivePositions() : []); }
  near(p, r) { return this.players().some((q) => Math.hypot(q.x - p.x, q.z - p.z) < r); }

  // ---- things you can shoot. o: { x, y, z0, r, h, hp } in the level's frame; st 0 is whole
  target(o) { const T = Object.assign({ i: this.T.length, st: 0, hp: 1, r: 60, h: 120, z0: 0, sent: 0, shut: false }, o); T.hp0 = T.hp; T.pos = this.w(T.x, T.y, T.z0 + T.h / 2); this.T.push(T); return T; }
  ready(T) { return T.st === 0 && !T.shut; }
  shot(from, dir, maxT, dmg = 0) {
    let best = null, bt = maxT + 60;
    for (const T of this.T) { if (!this.ready(T)) continue; const t = this.g.rayCyl(from, dir, bt, T.pos.x, T.pos.z, T.r + 10, T.pos.y - T.h / 2 - 10, T.pos.y + T.h / 2 + 10); if (t !== null && t < bt) { bt = t; best = T; } }
    if (best) this.took(best, 1, dir, from.clone().addScaledVector(dir, bt), dmg);
    return best;
  }
  blast(at, r) { for (const T of this.T) if (this.ready(T) && Math.hypot(T.pos.x - at.x, T.pos.z - at.z) < r + T.r && Math.abs(T.pos.y - at.y) < r + T.h) this.took(T, 4, T.pos.clone().sub(at).setY(0).normalize(), T.pos, 0); }
  // hit here, by this player
  took(T, n, dir, at, dmg) {
    if (this.mute) return; if (T.bulk) n = dmg > 0 ? clamp(dmg / this.unit(), 0.04, 5) : Math.min(1.5, n);   // (NOTES 413) a big thing goes by damage: hp counts ordinary creatures' health
    this.struck(T, dir, at, dmg);
    if (this.host) this.hurt(T, n, dir); else { const Q = this.out.find((o) => o[0] === T.i); if (Q) Q[1] += n; else this.out.push([T.i, Math.round(n * 100) / 100, Math.round(dir.x * 100) / 100, Math.round(dir.z * 100) / 100]); }
  }
  struck(T, dir, at) { this.g.fx.sparks(at, dir.clone().negate(), T.col || [1, 0.9, 0.6], 4); T.jolt = 1; }
  hurt(T, n, dir) { if (!this.ready(T) || !this.on) return; T.hp -= n; if (T.hp <= 0) this.broke(T, dir); }   // the host
  broke(T, dir) { this.set(T, 1, [dir.x, dir.z]); }
  // the host changes a thing; everyone sees it (changed: what it looks like, on every screen)
  set(T, st, arg = 0) { const old = T.st; T.st = st; T.at = this.t; if (st === 0) T.hp = T.hp0; this.changed(T, old, arg, true); if (this.host && this.g.net.active) this.g.net.emit('rl', { e: [T.i, st, arg] }); }
  changed() {}
  go(ph, arg = 0) { this.ph = ph; this.pt = 0; this.arg = arg; this.phase(ph, arg); if (this.host && this.g.net.active) this.g.net.emit('rl', { p: [ph, arg] }); }
  phase() {}
  cue(kind, arg = 0) { if (kind[0] === '_') this.sys(kind, arg); else this.cued(kind, arg); if (this.host && this.g.net.active) this.g.net.emit('rl', { c: [kind, arg] }); }   // something that only happens once, seen by all
  cued() {}

  // ---- creatures, out of the horde. at: a world point. each(E): what to do with each as it comes. rate: a second
  // n is what a full cap would bring; it scales with how many the level lets out at once, and with the party
  size(n) { const g = this.g; return Math.max(4, Math.round(n * clamp(0.55 + (g.round || 1) * 0.045, 0.55, 1.4) * (this.D.nightmare ? 1.6 : 1) * (1 + COOP * (this.D.more || 0)))); }
  // for what comes by itself (rafts, coaches, the bog): smaller while the party is hurt, so it never buries someone who is already losing
  auto(n) { return Math.max(3, Math.round(this.size(n) * (this.D.nightmare ? 1 : 0.35 + 0.65 * (this.g.press ?? 0.5)))); }
  burst(n, at, { r0 = 40, r1 = 260, rate = 14, emerge = 0.45, fling = 0, each = null, where = null, delay = 0 } = {}) {
    if (!this.host) return 0; const g = this.g, held = this.q.reduce((a, Q) => a + Q.n, 0), k = Math.min(n, g.outMax - g.spawned - held, this.lastOn ? this.lastCap() - g.aliveCount() - held : 1e9); if (k <= 0) return 0;
    this.q.push({ n: k, at: at ? at.clone() : null, r0, r1, rate, emerge, fling, each, where, acc: 0, t: -delay }); return k;
  }
  tickBursts(dt) {
    const g = this.g; let out = 0;
    for (const Q of this.q) { Q.t += dt; if (Q.t < 0) continue; Q.acc = Math.min(4, Q.acc + dt * Q.rate);
      while (Q.acc >= 1 && Q.n > 0 && out < 3) { if (g.spawned >= g.outMax) { Q.n = 0; break; } if (g.aliveCount() >= 320) break;
        Q.acc -= 1; Q.n--; out++;
        let p = Q.where ? Q.where() : g.findFreeLocationNear(Q.at, Q.r0, Q.r1); if (!p) p = Q.at.clone(); const E = g.spawnOne(p.clone().add(V3(0, 100, 0)), true); if (!E) continue;
        E.emerge = E.emergeDur = Q.emerge || 0.01; E.fromRule = true;
        if (Q.fling && !E.anchored && E.ai !== 'Flyer') { const o = Q.at, d = V3(p.x - o.x, 0, p.z - o.z); if (d.lengthSq() < 1) d.set(rnd(-1, 1), 0, rnd(-1, 1)); d.normalize(); E.emerge = 0; E.pos.set(o.x + d.x * 30, o.y + E.half + 60, o.z + d.z * 30); E.launch(d.multiplyScalar(Q.fling * rnd(0.6, 1.2)).add(V3(0, Q.fling * rnd(1.1, 1.6), 0))); }
        if (Q.each) Q.each(E); } }
    this.q = this.q.filter((Q) => Q.n > 0);
  }
  // hurt a creature by a share of its own health: 1 puts an ordinary one down, an elite takes half, a boss a fiftieth (the host)
  smash(E, k, dir = V3(0, 1, 0), by = null) {
    if (E.dead || E.remote || E.burrowed || E.raidHeart) return; const a = E.maxHealth * (E.isBoss ? 0.02 : E.elite || E.champion ? k * 0.5 : k * 1.02);
    E._netHit = by; E.apHit = true; E.lastHitExplosive = true; E.takeHit(a + (E.isBoss ? 0 : E.shield || 0), E.pos, dir, false); E.apHit = false; E._netHit = null; if (E.dead && this.credit) this.score(1);
  }
  each(at, r, fn) { for (const E of this.g.enemies) if (!E.dead && Math.hypot(E.pos.x - at.x, E.pos.z - at.z) < r + E.radius) fn(E, Math.hypot(E.pos.x - at.x, E.pos.z - at.z)); }
  // hurt the player on this machine, if they stand there
  bite(at, r, dmg, name, push = 0) { const P = this.g.player; if (P.dead) return false; const dx = P.pos.x - at.x, dz = P.pos.z - at.z, d = Math.hypot(dx, dz); if (d > r || Math.abs(P.pos.y - 90 - at.y) > 260) return false;
    P.receiveDamage(dmg, null, false, 0, 0, false, name); if (push) P.applyKnockback(V3(dx / (d || 1) * push, push * 0.5, dz / (d || 1) * push)); return true; }
  dmg(k = 1) { return (12 + (this.g.round || 1) * 1.1) * k; }   // what a mishap costs a player, by the level's power

  // ---- what the pace asks of the rule
  capK() { return 1; }        // more or fewer out at once
  fillK() { return 1; }       // let out faster
  crowdK() { return 1; }      // how full it is kept however fast or slow you kill
  spawnD() { return 2300; }   // how far off the next of them comes in, by preference
  hasteK() { return 0; }      // every player's step and rate of fire, as a share more
  hordeK() { return 1; }      // the horde's step
  spawnAt() { return null; }  // where the next of the horde comes in (null: the ordinary way)
  born() {}                   // one of the horde has just come in (the host)
  died() {}                   // one has just died (the host)
  fell() {}                   // the same, on every screen: how it looks
  hud() { return null; }     // { text, prog, frac, how }: a clock or a count worth a glance
  panel() {
    const H = this.hud(), clock = H && H.prog ? (H.prog === 'NOW' ? `${H.text}. ${H.how || ''}` : `${H.text}: ${H.prog}`) : '';
    // (NOTES 468) what moves the level on is the horde, and the panel says so; the level's own goal is a bonus, and is called one
    const g = this.g, kd = this.host ? [g.hordeK || 0, g.toSpawn] : g.net.netKd || [0, 1], left = Math.max(0, kd[1] - kd[0]); if (this.D.endless) return H ? { title: this.name.toUpperCase(), ...H } : this.t < 22 ? { title: 'THIS LEVEL', text: this.name, how: this.line } : null;
    const bonus = this.goalOn && !this.cx ? `Bonus: ${this.goal[1].charAt(0).toLowerCase()}${this.goal[1].slice(1)}, ${Math.floor(this.gn)} of ${this.gneed || this.need()}.` : ''; return { title: 'GOAL', text: 'Kill all enemies', prog: left ? `${left} left` : '', frac: clamp(kd[0] / Math.max(1, kd[1]), 0, 1), how: [bonus, clock].filter(Boolean).join(' ') }; }   /* (its line is said once, on the way in: descent.js) */
  // bits of what broke, thrown about; col a list of colours (0 to 1 each)
  chips(at, n, cols, spd = 420, sz = 22) { const fx = this.g.fx, gy = fx.groundY(at, 600), y = gy > -1e8 ? gy : at.y - 60; for (let i = 0; i < n; i++) { const a = Math.random() * TAU, c = cols[i % cols.length], s = sz * rnd(0.5, 1.3); fx.add({ pos: at.clone().add(V3(rnd(-40, 40), rnd(-20, 40), rnd(-40, 40))), vel: V3(Math.cos(a) * spd * rnd(0.3, 1), spd * rnd(0.6, 1.5), Math.sin(a) * spd * rnd(0.3, 1)), gravity: 1500, life: rnd(0.9, 1.6), size0: s, size1: s * 0.8, rot: Math.random() * 360, rotVel: rnd(-600, 600), groundY: y + 4, bounce: 0.3, c0: [c[0], c[1], c[2], 1], fadeOut: 0.3, tex: 'FX_Disc' }); } }
  loud(name, at, vol = 1, pitch = 1) { this.g.audio.playAt(name, at, vol, pitch, 0.06); }
  // a thing in the way for a while: a body, and its place on the walking grid. Gives back how to take it away
  block(x, y, hx, hy, h) { const g = this.g, d = this.solid(x, y, hx, hy, h); g.navBlockBox3(d.box, 1); let up = true; const f = () => { if (!up) return; up = false; d.enabled = false; g.navBlockBox3(d.box, -1); }; (this.off = this.off || []).push(f); return f; }   // (and it goes when the level does)

  tick(dt) {
    this.t += dt; this.pt += dt;
    if (!this.host && this.out.length && (this.outT -= dt) <= 0) { this.outT = 0.08; this.g.net.emit('rl', { h: this.out.splice(0, 12) }); }
    for (const T of this.T) if (T.jolt > 0) T.jolt = Math.max(0, T.jolt - dt * 5);
    if (this.cx) this.cx.t += dt;
    if (this.host && this.on) { this.run(dt); this.tickBursts(dt); if (!this.ownReach) this.hkSee(dt); }
    if (this.hks) this.hkGo();
    this.frame(dt); if (this.cx) this.cxFrame(dt); if (this.sts.length) this.tickStrikes(dt);
  }
  // ---- (NOTES 531) nowhere is out of reach: whoever stands still on something the horde can't walk up to (a great root, a barn's roof, a stack of trunks) is jumped at by those who
  // mill about under it. That it can't is seen by what it does: for a second some stand right below and none has walked up. ownReach: a level that sees to it itself
  hkSee(dt) {
    const g = this.g, Ps = this.players(), S = this.hkS || (this.hkS = []); Ps.forEach((p, i) => { const q = S[i] || (S[i] = { y: p.y, t: 0, low: 0 }); if (Math.abs(p.y - q.y) < 4) q.t += dt; else q.t = q.low = 0; q.y = p.y; });
    if ((this.hkT = (this.hkT || 0) - dt) > 0) return; this.hkT = 0.3; const D2 = (E, p) => Math.hypot(E.pos.x - p.x, E.pos.z - p.z);
    Ps.forEach((p, i) => { const q = S[i]; if (q.t < 0.9) return; const top = p.y - 90, L = []; let under = false, beside = false;
      for (const E of g.enemies) { if (E.dead || E.isBoss || E.anchored || E.ai === 'Flyer' || E.burrowed || !E.grounded || E.collides === false || E.emerge > 0) continue; const d = D2(E, p), h = top - (E.pos.y - E.half); if (d > 680 || h > 700) continue; if (h < 70) { if (h > -120 && d < 240 && !(this.t - E.hkAt < 25)) beside = true; continue; } if (h > 100 && d < 280) under = true; if (h > 80 && !E.wide && !(E.heldT > g.time)) L.push([d, E]); }
      if (beside) { q.low = 0; return; } q.low = under ? q.low + 0.3 : Math.max(0, q.low - 0.15); if (q.low < 1) return;
      for (const [d, E] of L.sort((a, b) => Math.abs(a[0] - 280) - Math.abs(b[0] - 280)).slice(0, 3)) { if (d > 170) this.hkLeap(E, p, top); else { const x = E.pos.x - p.x, z = E.pos.z - p.z, a = d > 20 ? Math.atan2(z, x) : rnd(0, TAU); E.grounded = false; E.launch(V3(Math.cos(a) * 480, 320, Math.sin(a) * 480)); E.yaw = Math.atan2(-Math.cos(a), -Math.sin(a)); E.hkAt = this.t; (this.hks = this.hks || []).push({ E, pre: true, p, top, vx: Math.cos(a) * 480, vz: Math.sin(a) * 480, til: this.t + 0.4 }); } } });   // from right below: out from under it first
  }
  hkLeap(E, p, top) { const G = 1568, v = Math.sqrt(2 * G * (top - E.pos.y + E.half + 90)), T = (v + Math.sqrt(2 * G * 80)) / G, a = rnd(0, TAU), vx = (p.x + Math.cos(a) * 45 - E.pos.x) / T, vz = (p.z + Math.sin(a) * 45 - E.pos.z) / T; E.collides = false; E.grounded = false; E.hkAt = this.t; E.launch(V3(vx, v, vz)); E.yaw = Math.atan2(vx, vz); (this.hks = this.hks || []).push({ E, vx, vz, top, til: this.t + T + 0.2 }); }
  hkGo() {
    const L = this.hks; this.hks = []; for (const C of L) { const E = C.E; if (E.dead || E.remove) { E.collides = true; continue; }
      if (C.pre) { if (this.t > C.til) { if (Math.abs(C.p.y - 90 - C.top) < 40) this.hkLeap(E, C.p, C.top); } else { E.vel.x = C.vx; E.vel.z = C.vz; this.hks.push(C); } continue; }
      if (this.t > C.til || (E.vel.y < 0 && E.pos.y - E.half < C.top + 46)) { E.collides = true; continue; } E.vel.x = C.vx; E.vel.z = C.vz; this.hks.push(C); } }
  run() {}     // the host, while the fight is on
  frame() {}   // everyone

  // ---- (NOTES 413) the goal: [how many, what to do, more of them with a party]. The host counts; met, beats.js pays it
  // and brings on the set piece, and it starts again once, half as long again. No more goals once the last set piece has come
  get goalOn() { const B = this.D.beats; return !!this.goal && this.gr < 2 && !this.D.endless && !this.D.cleared && !(B && B.ended); }   // twice at most
  need() { return Math.round(this.goal[0] * (this.gr ? 1.5 : 1) * (this.goal[2] ? 1 + 0.5 * (this.D.more || 0) : 1)); }
  score(n = 1) {
    if (!this.host || !this.on || this.cx || !this.goalOn) return; const need = this.gneed = this.need(); this.gn += n; if (this.gn < need) return;
    this.gn = 0; this.gr++; this.gneed = this.need(); this.D.beats.goalMet(); }
  // ---- the set piece: cxStart on every screen, cxRun the host's ('won' or 'over' when it is done; cxp what is left of what),
  // cxFrame every screen's, cxStop on every screen
  startPiece() { this.cxp = [this.cxDur(), this.cxDur()]; this.cue('_cx', this.cxArg()); }
  stopPiece(ok) { this.cue('_cxe', ok ? 1 : 0); }
  cxDur() { return 24; }
  cxArg() { return 0; }
  cxStart() {}
  cxRun() { const d = this.cxDur(), t = this.cx ? this.cx.t : d; this.cxp = [Math.max(0, d - t), d]; this.cxTick && this.cxTick(t); return t >= d ? 'won' : ''; }
  cxFrame() {}
  cxStop() {}
  every(key, s) { const C = this.cx; if (!C) return false; const k = 'n_' + key; if (C[k] === undefined) C[k] = 0; if (C.t < C[k]) return false; C[k] = Math.max(C[k] + s, C.t); return true; }   // true once every s seconds of the set piece
  sys(kind, a) {
    if (kind === '_cx') { this.cx = { t: 0, a }; this.cxAt = this.t; this.cxStart(a); }
    else if (kind === '_cxe') { if (!this.cx) return; this.cx = null; this.cxAt = this.t; this.cxStop(!!a); }
    else if (kind === '_st' && Array.isArray(a)) this.fall(a);
  }
  // an ordinary creature's health here
  unit() { if (this.t - this.unitT > 2) { this.unitT = this.t; for (const E of this.g.enemies) if (!E.dead && !E.isBoss && !E.elite && !E.champion && !E.swarm && !E.risen && !E.splitChild && E.maxHealth > 1) { this.unitV = E.maxHealth; break; } } return this.unitV; }
  // (NOTES 547) the last wave: a quarter more of them at once than you have had about you so far, and whoever goes down is replaced at once
  get lastOn() { const B = this.D.beats; return !!(B && B.on && B.ended) && !this.D.endless; }
  lastCap() { const g = this.g; return Math.max(16, Math.round(Math.min(g.capNow(), (g.crowdN || g.capNow() * 0.4) * (this.D.nightmare ? 1.5 : 1.25)))); }
  // creatures for the set piece: what is left of the horde first, then more on top; none while the level is already packed
  flood(n, at, o = {}) { if (!this.host) return 0; const g = this.g, D = this.D, B = D.beats; if (g.aliveCount() > Math.min(300, g.capNow() * 1.25)) return 0;
    const held = this.q.reduce((a, Q) => a + Q.n, 0); if (this.lastOn) { n = Math.min(n, this.lastCap() - g.aliveCount() - held); if (n <= 0) return 0; } const k = n - Math.max(0, g.toSpawn - g.spawned - held); if (k > 0) { g.toSpawn += k; D.stageN += k; B.fed = (B.fed || 0) + k; } return this.burst(n, at, o); }
  // from wherever the horde comes in, charging
  rush(n, t = 7) { const p = this.players()[0]; return p ? this.flood(this.auto(n), p, { rate: 18, emerge: 0.6, where: () => this.g.pickSpawn(false), each: (E) => { E.frenzyT = t; } }) : 0; }
  // an open place about d from the players, toward the middle of the level: [x, y]
  stage(d = 1100, r = 320) { const Ps = this.players(), [px, py] = Ps.length ? this.loc(Ps[0]) : [0, 0]; let best = null, bs = -1e9;
    for (let k = 0; k < 48; k++) { const a = k * 2.4, q = d * (0.8 + (k % 4) * 0.2), x = px + Math.cos(a) * q, y = py + Math.sin(a) * q; let ok = 0; for (const [ox, oy] of [[0, 0], [r, 0], [-r, 0], [0, r], [0, -r]]) { const p = this.w(x + ox, y + oy); if (this.D.openAt(p.x, p.z)) ok++; else if (!ox && !oy) ok -= 9; } const s = ok * 500 - Math.hypot(x, y) * 0.25 - Math.abs(q - d) * 0.3; if (s > bs) { bs = s; best = [Math.round(x), Math.round(y)]; } }
    return best || [0, 0]; }
  // where the crowd is thickest, of a few places tried, and not on top of a player: a world point
  crowd(clearOf = 420, r = 2600) { const L = this.g.enemies.filter((E) => !E.dead && !E.isBoss && E.ai !== 'Flyer'), Ps = this.players(); let best = null, bs = -1; if (!L.length) return null;
    for (let k = 0; k < 9; k++) { const E = L[Math.floor(Math.random() * L.length)]; if (Ps.some((q) => Math.hypot(q.x - E.pos.x, q.z - E.pos.z) < clearOf) || !Ps.some((q) => Math.hypot(q.x - E.pos.x, q.z - E.pos.z) < r)) continue; let n = 0; for (const O of L) if (Math.abs(O.pos.x - E.pos.x) < 330 && Math.abs(O.pos.z - E.pos.z) < 330) n++; if (n > bs) { bs = n; best = E.pos; } }
    return best; }
  around(r0, r1) { const Ps = this.players(); if (!Ps.length) return null; const P = Ps[Math.floor(Math.random() * Ps.length)]; for (let k = 0; k < 14; k++) { const a = Math.random() * TAU, d = rnd(r0, r1), x = P.x + Math.cos(a) * d, z = P.z + Math.sin(a) * d; if (this.D.openAt(x, z)) return V3(x, 0, z); } return null; }
  // something falls out of the sky: a ring where it will land, then the thing, then what it does (STRIKES below). Host
  strike(kind, p, r = 260, dt = 1.3) { if (p) this.cue('_st', [kind, Math.round(p.x), Math.round(p.z), r, dt]); }
  fall([kind, x, z, r, dt]) { const K = STRIKES[kind]; if (!K) return; const gy = this.g.zoneZ(+x, +z), S = { K, p: V3(+x, gy, +z), r: +r || 200, dt: clamp(+dt || 1, 0.3, 6), t: 0, m: null }; this.sts.push(S);
    const pool = this.stM[kind] || (this.stM[kind] = []); S.pool = pool; if (K.mesh) { S.m = pool.pop() || this.put(K.mesh(), 0, 0, 0, 0, 1, { glow: K.glow || 0 }); S.m.visible = true; S.m.scale.setScalar(K.fit ? S.r / K.fit : 1); S.m.rotation.set(0, Math.random() * TAU, 0); }
    this.g.fx.ground(S.p.clone().setY(gy + 7), 'FX_Ring', S.r * 1.15, S.r * 0.94, [...K.col, 0.95], S.dt, { glow: 1.6, c1: [...K.col, 0.9], fadeOut: 0.08 }); if (K.call) this.loud(K.call[0], S.p, K.call[1], K.call[2]); }
  tickStrikes(dt) {
    const g = this.g, fx = g.fx; for (const S of this.sts) { S.t += dt; const K = S.K, left = S.dt - S.t, h = Math.max(0, left) * (K.v || 1500);
      if (S.m) { S.m.position.set(S.p.x + (K.slant || 0) * h, S.p.y + h + (K.up || 0), S.p.z); if (K.spin) S.m.rotation.x += dt * K.spin; }
      if (K.trail && Math.random() < dt * 40) fx.add({ pos: V3(S.p.x + (K.slant || 0) * h, S.p.y + h + 30, S.p.z), vel: V3(rnd(-30, 30), rnd(40, 140), rnd(-30, 30)), life: 0.5, size0: S.r * 0.16, size1: 6, c0: [...K.trail, 0.9], fadeOut: 0.5, glow: 1, tex: 'FX_Disc' });
      if (left > 0) continue; S.done = true; if (S.m) { S.m.visible = false; S.pool.push(S.m); } const at = S.p.clone().setY(S.p.y + 50); K.land(this, at, S.r);
      this.bite(S.p, S.r * 0.6, this.dmg(K.dmg || 0.9), K.name, 420);
      if (this.host) this.each(S.p, S.r, (E, d) => { const dir = E.pos.clone().sub(S.p).setY(0).normalize(); this.smash(E, d < S.r * 0.75 ? 1 : 0.6, dir); if (!E.dead && !E.isBoss) E.applyKnock(dir.multiplyScalar(480).add(V3(0, 380, 0))); }); }
    this.sts = this.sts.filter((S) => !S.done);
  }
  // ---- co-op
  net(d) {
    if (!d) return;
    if (this.host) { if (Array.isArray(d.h)) for (const h of d.h.slice(0, 12)) { if (!Array.isArray(h)) continue; const T = this.T[h[0] | 0]; if (T) this.hurt(T, clamp(+h[1] || 0.04, 0, 40), V3(clamp(+h[2] || 0, -1, 1), 0, clamp(+h[3] || 0, -1, 1))); } if (d.a) this.asked(d.a); return; }
    if (Array.isArray(d.e)) { const T = this.T[d.e[0] | 0]; if (T) { T.sent = this.t; const old = T.st; T.st = d.e[1] | 0; T.at = this.t; this.changed(T, old, d.e[2], true); } }
    if (Array.isArray(d.p)) { this.phT = this.t; this.ph = d.p[0] | 0; this.pt = 0; this.arg = d.p[1]; this.phase(this.ph, d.p[1]); }
    if (Array.isArray(d.c)) { const k = String(d.c[0]); if (k[0] === '_') this.sys(k, d.c[1]); else this.cued(k, d.c[1]); }
  }
  ask(a) { if (this.host) this.asked(a); else this.g.net.emit('rl', { a }); }   // a player presses something: the host decides
  asked() {}
  state() { return [this.T.map((T) => T.st).join(''), this.ph, Math.round(this.pt * 10) / 10, this.arg || 0, this.extra(), [Math.floor(this.gn), this.gneed || (this.goal ? this.need() : 0), this.gr, this.cx ? 1 : 0, this.cx ? Math.round(this.cx.t * 10) / 10 : 0, this.cx ? this.cx.a : 0]]; }
  extra() { return 0; }
  sync(a) {
    if (!Array.isArray(a) || this.host) return; const s = String(a[0] || '');
    for (const T of this.T) { const st = +s[T.i] || 0; if (st !== T.st && this.t - (T.sent || -9) > 1.2) { const old = T.st; T.st = st; T.at = this.t; this.changed(T, old, 0, false); } }
    if ((a[1] | 0) !== this.ph && this.t - (this.phT || -9) > 1.2) { this.ph = a[1] | 0; this.arg = a[3]; this.phase(this.ph, a[3]); this.pt = +a[2] || 0; } else if (Math.abs((+a[2] || 0) - this.pt) > 1.5) this.pt = +a[2] || 0;
    this.extraSync(a[4]); const G = a[5]; if (!Array.isArray(G)) return; this.gn = +G[0] || 0; this.gneed = +G[1] || 0; this.gr = G[2] | 0;
    if (!!G[3] !== !!this.cx && this.t - (this.cxAt || -9) > 1.5) { if (G[3]) { this.sys('_cx', G[5]); if (this.cx) this.cx.t = +G[4] || 0; } else this.sys('_cxe', 0); }   // someone who came in late, or missed it
  }
  extraSync() {}
  dispose() { this.gone = true; for (const f of this.off || []) f(); dropCharacter(this.root); /* (NOTES 542) and its gnomes give back their shapes: a hundred megabytes for each visit to the King's Road */ for (const d of this.solids) d.enabled = false; for (const m of this.own) m.dispose(); this.lure = null; }
}

// what can fall: its shape, how fast, how it sounds and what is left of it
const boulder = () => ['rlrock2', shapeF((G) => { G.blob(0, 0, 0, 100, 92, 84, (x, y, z) => (z < -0.3 ? 0x4a4038 : wob(x * 4, y * 4) > 0.2 ? 0x8a7864 : 0x6a5c4e), { nu: 12, nv: 8, warp: (x, y, z, nx, ny, nz) => { const w = 1 + wob(nx * 3 + 2, ny * 3 + nz * 2) * 0.16; return [x * w, y * w, z * w]; } }); })];
const gob = () => ['rlgob', shape((G) => { G.lathe([[0, 210], [16, 150], [40, 80], [64, 20], [70, -20], [48, -58], [0, -70]], (k) => [0xffe890, 0xffc040, 0xff9a28, 0xff7a18, 0xf05a10, 0xc83c08][k] || 0xff8a20, 16); })];
const tear = () => ['rltear', shape((G) => { G.lathe([[0, 230], [12, 160], [34, 90], [58, 24], [64, -14], [44, -52], [0, -64]], (k) => [0xf4fbff, 0xd4ecff, 0xa8d8ff, 0x86c4ff, 0x70b0f4, 0x5a98e0][k] || 0x9ad0ff, 16); })];
const arrows = () => ['rlarrows', shape((G) => { for (let i = 0; i < 9; i++) { const a = i * 2.4, d = 26 + i * 17, x = Math.cos(a) * d, y = Math.sin(a) * d, z = (i * 47) % 160; G.tube([[x, y, z], [x, y, z + 170]], 4.5, 0x8a6238, { S: 5 }); G.lathe([[0, z - 26], [11, z + 4], [4, z + 8]], 0xc8d0d8, 6, [x, y, 0]); for (let q = 0; q < 3; q++) { const b = q * TAU / 3; G.surf((u, v) => [x + Math.cos(b) * (4 + 15 * u), y + Math.sin(b) * (4 + 15 * u), z + 118 + v * 48 + u * 10], 0, 1, 1, 0, 1, 1, i % 2 ? 0xd8402a : 0xf0e4c8); } } })];
export const STRIKES = {
  rock: { mesh: boulder, fit: 170, v: 1700, spin: 3, col: [0.95, 0.75, 0.5], name: 'Falling rock', dmg: 1.1, land: (Ru, at, r) => { const g = Ru.g; g.fx.quake ? g.fx.quake(at.clone().setY(at.y - 44), r, [0.6, 0.5, 0.4]) : 0; g.fx.dust(at, [0.5, 0.44, 0.36], r * 0.8); Ru.chips(at, 9, [[0.42, 0.36, 0.3], [0.54, 0.47, 0.39]], 460, 30); Ru.loud('S_Stomp', at, 1, 0.6); g.shakeAt(at, r); } },
  molten: { mesh: gob, glow: 1.2, fit: 180, v: 1300, trail: [1, 0.6, 0.15], col: [1, 0.5, 0.12], name: 'Molten iron', land: (Ru, at, r) => { const g = Ru.g; g.fx.explosion(at, r, [1, 0.5, 0.12]); g.fx.fireBurst(at, r * 0.7); for (let i = 0; i < 10; i++) { const a = Math.random() * TAU; g.fx.add({ pos: at.clone(), vel: V3(Math.cos(a) * rnd(160, 520), rnd(200, 520), Math.sin(a) * rnd(160, 520)), gravity: 1300, life: 0.9, size0: rnd(18, 40), size1: 8, c0: [1, 0.72, 0.25, 1], c1: [1, 0.3, 0.05, 1], glow: 1, tex: 'FX_Disc' }); } Ru.loud('S_Flame', at, 1, 0.7); g.shakeAt(at, r * 0.7); } },
  tear: { mesh: tear, glow: 0.3, fit: 150, v: 1500, trail: [0.7, 0.88, 1], col: [0.6, 0.82, 1], name: 'A stone tear', land: (Ru, at, r) => { const g = Ru.g; g.fx.frostBurst(at, r); g.fx.ring(at.clone().setY(at.y - 44), r, [0.65, 0.85, 1], 0.4); Ru.loud('S_Splat', at, 0.9, 1.3); g.shakeAt(at, r * 0.5); } },
  arrows: { mesh: arrows, fit: 175, v: 3000, slant: 0.28, col: [1, 0.86, 0.45], name: 'Rangers’ arrows', dmg: 0.7, land: (Ru, at, r) => { const g = Ru.g; g.fx.dust(at, [0.55, 0.5, 0.36], r * 0.6); for (let i = 0; i < 5; i++) { const a = Math.random() * TAU, d = Math.random() * r * 0.8; g.fx.sparks(V3(at.x + Math.cos(a) * d, at.y - 40, at.z + Math.sin(a) * d), V3(0, 1, 0), [1, 0.85, 0.5], 2); } Ru.loud('S_HitWall', at, 0.8, 1.3); } },
  rocket: { v: 1100, trail: [1, 0.8, 0.35], col: [1, 0.7, 0.3], name: 'Fireworks', land: (Ru, at, r) => { const g = Ru.g, C = [[1, 0.35, 0.25], [1, 0.8, 0.3], [0.45, 0.85, 1], [0.55, 1, 0.5], [1, 0.55, 0.8]][Math.floor(Math.random() * 5)], top = at.clone().setY(at.y + 200); g.fx.explosion(at, r, C); g.fx.flash(top, C, 700, 0.35, true);
    for (let i = 0; i < 34; i++) { const a = i * 2.4, e = Math.asin(1 - 1.3 * (i + 0.5) / 34), s = r * rnd(2.2, 2.9); g.fx.add({ mode: 'streak', pos: top.clone(), vel: V3(Math.cos(a) * Math.cos(e) * s, Math.sin(e) * s, Math.sin(a) * Math.cos(e) * s), drag: 1.6, gravity: 500, life: rnd(0.7, 1.1), size0: 11, size1: 4, stretch: 4, c0: [...C, 1], c1: [1, 0.9, 0.6, 0], fadeOut: 0.4, glow: 1.5, tex: 'FX_Spark', kind: 'add' }); } Ru.loud('S_Explosion', at, 0.9, 1.3); g.shakeAt(at, r * 0.6); } },
};

// what a level's rule is, by the place's key. The line is what the player is told on arrival, on the level's card too.
const TABLE = {};
export const addRules = (o) => Object.assign(TABLE, o);
export const ruleOf = (key) => TABLE[key] || null;
export function makeRule(g, D) {
  const A = D.A(), key = A && A.dest && A.dest.key, Q = key && TABLE[key]; if (!Q || D.isRaid() || (D.ls && !Q.last)) return null;
  try { const R0 = new Q.rule(g, D); R0.line = Q.line; R0.name = Q.name; R0.goal = Q.goal; R0.cxn = Q.piece; return R0; } catch (e) { if (typeof console !== 'undefined') console.error('rule', key, e); return null; }
}
