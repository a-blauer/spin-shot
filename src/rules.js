// (NOTES 377) What each level does that no other does: the nests of Bramble Farm, the trains of the Depot. Every one of
// them brings more creatures, sooner. The creatures come out of the level's own horde, let out early, so a level holds
// as many (and pays as much) as it did, and none of them is changed.
//
// A rule's things (nests, barrels, bells) are not part of the map: everyone builds them on arrival, at the same places.
// The host owns what happens. A shot at one is told to the host by whoever fired it; the host says at once what became
// of the thing (net topic 'rl'), and the whole state rides in the level's state (descent.js, index 20) for anyone late.
import * as THREE from 'three';
import { V, R } from './mapkit.js';
import { PRIM, shapeId } from './world.js';
import { toonMaterial } from './render.js';

export const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
export const TAU = Math.PI * 2, D2R = Math.PI / 180, rnd = (a, b) => a + Math.random() * (b - a), clamp = (x, a, b) => Math.max(a, Math.min(b, x));
export const ease = (k) => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };
let LIT = null; const lit = () => LIT || (LIT = toonMaterial({ vcol: true, double: true }));

export class LevelRule {
  constructor(g, D) {
    this.g = g; this.D = D; this.A = D.A(); this.t = 0; this.T = []; this.q = []; this.ph = 0; this.pt = 0; this.out = []; this.outT = 0; this.solids = []; this.gone = false; this.lure = null; this.own = [];
    this.root = new THREE.Group(); g.scene.add(this.root);
    this.build();
  }
  build() {}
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
    if (this.mute) return;
    this.struck(T, dir, at, dmg);
    if (this.host) this.hurt(T, n, dir); else { const Q = this.out.find((o) => o[0] === T.i); if (Q) Q[1] += n; else this.out.push([T.i, n, Math.round(dir.x * 100) / 100, Math.round(dir.z * 100) / 100]); }
  }
  struck(T, dir, at) { this.g.fx.sparks(at, dir.clone().negate(), T.col || [1, 0.9, 0.6], 4); T.jolt = 1; }
  hurt(T, n, dir) { if (!this.ready(T) || !this.on) return; T.hp -= n; if (T.hp <= 0) this.broke(T, dir); }   // the host
  broke(T, dir) { this.set(T, 1, [dir.x, dir.z]); }
  // the host changes a thing; everyone sees it (changed: what it looks like, on every screen)
  set(T, st, arg = 0) { const old = T.st; T.st = st; T.at = this.t; if (st === 0) T.hp = T.hp0; this.changed(T, old, arg, true); if (this.host && this.g.net.active) this.g.net.emit('rl', { e: [T.i, st, arg] }); }
  changed() {}
  go(ph, arg = 0) { this.ph = ph; this.pt = 0; this.arg = arg; this.phase(ph, arg); if (this.host && this.g.net.active) this.g.net.emit('rl', { p: [ph, arg] }); }
  phase() {}
  cue(kind, arg = 0) { this.cued(kind, arg); if (this.host && this.g.net.active) this.g.net.emit('rl', { c: [kind, arg] }); }   // something that only happens once, seen by all
  cued() {}

  // ---- creatures, out of the horde. at: a world point. each(E): what to do with each as it comes. rate: a second
  // n is what a full cap would bring; it scales with how many the level lets out at once, and with the party
  size(n) { const g = this.g; return Math.max(4, Math.round(n * clamp(0.55 + (g.round || 1) * 0.045, 0.55, 1.4) * (this.D.nightmare ? 1.6 : 1) * (1 + 0.4 * (this.D.more || 0)))); }
  // for what comes by itself (rafts, coaches, the bog): smaller while the party is hurt, so it never buries someone who is already losing
  auto(n) { return Math.max(3, Math.round(this.size(n) * (this.D.nightmare ? 1 : 0.35 + 0.65 * (this.g.press ?? 0.5)))); }
  burst(n, at, { r0 = 40, r1 = 260, rate = 14, emerge = 0.45, fling = 0, each = null, where = null, delay = 0 } = {}) {
    if (!this.host) return 0; const g = this.g, held = this.q.reduce((a, Q) => a + Q.n, 0), k = Math.min(n, g.toSpawn - g.spawned - held); if (k <= 0) return 0;
    this.q.push({ n: k, at: at ? at.clone() : null, r0, r1, rate, emerge, fling, each, where, acc: 0, t: -delay }); return k;
  }
  tickBursts(dt) {
    const g = this.g; let out = 0;
    for (const Q of this.q) { Q.t += dt; if (Q.t < 0) continue; Q.acc = Math.min(4, Q.acc + dt * Q.rate);
      while (Q.acc >= 1 && Q.n > 0 && out < 3) { if (g.spawned >= g.toSpawn) { Q.n = 0; break; } if (g.aliveCount() >= 320) break;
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
    E._netHit = by; E.apHit = true; E.lastHitExplosive = true; E.takeHit(a + (E.isBoss ? 0 : E.shield || 0), E.pos, dir, false); E.apHit = false; E._netHit = null;
  }
  each(at, r, fn) { for (const E of this.g.enemies) if (!E.dead && Math.hypot(E.pos.x - at.x, E.pos.z - at.z) < r + E.radius) fn(E, Math.hypot(E.pos.x - at.x, E.pos.z - at.z)); }
  // hurt the player on this machine, if they stand there
  bite(at, r, dmg, name, push = 0) { const P = this.g.player; if (P.dead) return false; const dx = P.pos.x - at.x, dz = P.pos.z - at.z, d = Math.hypot(dx, dz); if (d > r || Math.abs(P.pos.y - 90 - at.y) > 260) return false;
    P.receiveDamage(dmg, null, false, 0, 0, false, name); if (push) P.applyKnockback(V3(dx / (d || 1) * push, push * 0.5, dz / (d || 1) * push)); return true; }
  dmg(k = 1) { return (12 + (this.g.round || 1) * 1.1) * k; }   // what a mishap costs a player, by the level's power

  // ---- what the pace asks of the rule
  capK() { return 1; }        // more or fewer out at once
  fillK() { return 1; }       // let out faster
  hasteK() { return 0; }      // every player's step and rate of fire, as a share more
  hordeK() { return 1; }      // the horde's step
  spawnAt() { return null; }  // where the next of the horde comes in (null: the ordinary way)
  born() {}                   // one of the horde has just come in (the host)
  died() {}                   // one has just died (the host)
  fell() {}                   // the same, on every screen: how it looks
  hud() { return null; }     // { text, prog, frac, how }: a clock or a count worth a glance
  panel() { const H = this.hud(); if (H) return { title: this.name.toUpperCase(), ...H }; return this.t < 30 ? { title: 'THIS LEVEL', text: this.name, how: this.line } : null; }
  // bits of what broke, thrown about; col a list of colours (0 to 1 each)
  chips(at, n, cols, spd = 420, sz = 22) { const fx = this.g.fx, gy = fx.groundY(at, 600), y = gy > -1e8 ? gy : at.y - 60; for (let i = 0; i < n; i++) { const a = Math.random() * TAU, c = cols[i % cols.length], s = sz * rnd(0.5, 1.3); fx.add({ pos: at.clone().add(V3(rnd(-40, 40), rnd(-20, 40), rnd(-40, 40))), vel: V3(Math.cos(a) * spd * rnd(0.3, 1), spd * rnd(0.6, 1.5), Math.sin(a) * spd * rnd(0.3, 1)), gravity: 1500, life: rnd(0.9, 1.6), size0: s, size1: s * 0.8, rot: Math.random() * 360, rotVel: rnd(-600, 600), groundY: y + 4, bounce: 0.3, c0: [c[0], c[1], c[2], 1], fadeOut: 0.3, tex: 'FX_Disc' }); } }
  loud(name, at, vol = 1, pitch = 1) { this.g.audio.playAt(name, at, vol, pitch, 0.06); }
  // a thing in the way for a while: a body, and its place on the walking grid. Gives back how to take it away
  block(x, y, hx, hy, h) { const g = this.g, d = this.solid(x, y, hx, hy, h); g.navBlockBox3(d.box, 1); let up = true; return () => { if (!up) return; up = false; d.enabled = false; g.navBlockBox3(d.box, -1); }; }

  tick(dt) {
    this.t += dt; this.pt += dt;
    if (!this.host && this.out.length && (this.outT -= dt) <= 0) { this.outT = 0.08; this.g.net.emit('rl', { h: this.out.splice(0, 12) }); }
    for (const T of this.T) if (T.jolt > 0) T.jolt = Math.max(0, T.jolt - dt * 5);
    if (this.host && this.on) { this.run(dt); this.tickBursts(dt); }
    this.frame(dt);
  }
  run() {}     // the host, while the fight is on
  frame() {}   // everyone
  // ---- co-op
  net(d) {
    if (!d) return;
    if (this.host) { if (Array.isArray(d.h)) for (const h of d.h.slice(0, 12)) { if (!Array.isArray(h)) continue; const T = this.T[h[0] | 0]; if (T) this.hurt(T, clamp(+h[1] || 1, 0, 40), V3(clamp(+h[2] || 0, -1, 1), 0, clamp(+h[3] || 0, -1, 1))); } if (d.a) this.asked(d.a); return; }
    if (Array.isArray(d.e)) { const T = this.T[d.e[0] | 0]; if (T) { T.sent = this.t; const old = T.st; T.st = d.e[1] | 0; T.at = this.t; this.changed(T, old, d.e[2], true); } }
    if (Array.isArray(d.p)) { this.phT = this.t; this.ph = d.p[0] | 0; this.pt = 0; this.arg = d.p[1]; this.phase(this.ph, d.p[1]); }
    if (Array.isArray(d.c)) this.cued(d.c[0], d.c[1]);
  }
  ask(a) { if (this.host) this.asked(a); else this.g.net.emit('rl', { a }); }   // a player presses something: the host decides
  asked() {}
  state() { return [this.T.map((T) => T.st).join(''), this.ph, Math.round(this.pt * 10) / 10, this.arg || 0, this.extra()]; }
  extra() { return 0; }
  sync(a) {
    if (!Array.isArray(a) || this.host) return; const s = String(a[0] || '');
    for (const T of this.T) { const st = +s[T.i] || 0; if (st !== T.st && this.t - (T.sent || -9) > 1.2) { const old = T.st; T.st = st; T.at = this.t; this.changed(T, old, 0, false); } }
    if ((a[1] | 0) !== this.ph && this.t - (this.phT || -9) > 1.2) { this.ph = a[1] | 0; this.arg = a[3]; this.phase(this.ph, a[3]); this.pt = +a[2] || 0; } else if (Math.abs((+a[2] || 0) - this.pt) > 1.5) this.pt = +a[2] || 0;
    this.extraSync(a[4]);
  }
  extraSync() {}
  dispose() { this.gone = true; for (const f of this.off || []) f(); this.g.scene.remove(this.root); for (const d of this.solids) d.enabled = false; for (const m of this.own) m.dispose(); this.lure = null; }
}

// what a level's rule is, by the place's key. The line is what the player is told on arrival, on the level's card too.
const TABLE = {};
export const addRules = (o) => Object.assign(TABLE, o);
export const ruleOf = (key) => TABLE[key] || null;
export function makeRule(g, D) {
  const A = D.A(), key = A && A.dest && A.dest.key, Q = key && TABLE[key]; if (!Q || D.isRaid() || D.ls) return null;
  try { const R0 = new Q.rule(g, D); R0.line = Q.line; R0.name = Q.name; return R0; } catch (e) { if (typeof console !== 'undefined') console.error('rule', key, e); return null; }
}
