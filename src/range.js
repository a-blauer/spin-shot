// The training ground (NOTES 109): a separate page that builds the Descent's first room and hands it to this instead
// of the Descent's own rules. Nothing spawns on its own; you choose the targets, how many, how they stand, how tough they
// are, and whether they come at you. A meter reads the damage they take from every source (bullets, splash, burns, the
// turret), so what it shows is what the gun really does.
import * as THREE from 'three';
import { DATA } from './data.js';
import { LIVE_BOSSES } from './dest.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
export const UNIT = 100;   // 100 world units to a metre

export const LAYOUTS = [
  { id: 'one', name: 'One' },
  { id: 'line', name: 'Line' },
  { id: 'pack', name: 'Pack' },
  { id: 'spread', name: 'Spread' },
  { id: 'around', name: 'Around me' },
];

export class Range {
  constructor(game) {
    this.g = game;
    this.set = {
      enemy: 0,            // index into DATA.enemies, or a boss as 'b' + index into DATA.bosses
      count: 1, layout: 'one', dist: 8,      // metres
      health: 'dummy', level: 5, elite: false,
      move: 'still', respawn: true,
      ammo: true, safe: true, evolve: false, specials: true,
    };
    this.slots = [];   // { at, E, deadT }
    this.meter = new Meter();
    this.seen = new Map();   // enemy -> health last frame
  }
  // --- the targets
  enemyChoices() {   // this map's creatures and this map's bosses
    const g = this.g, seen = new Set(), enemies = [];
    for (const i of g.map.enemies) { const d = DATA.enemies[i]; if (!d || seen.has(d.name)) continue; seen.add(d.name); enemies.push({ id: i, name: d.name }); }
    const bosses = DATA.bosses.map((b, i) => ({ id: 'b' + i, name: b.name, m: b.map })).filter((b) => b.m === g.mapId && LIVE_BOSSES.has(b.name) && b.name !== 'The Gaffer' && b.name !== 'The Great Rootworm');   // (he hangs from a crane, and there is none; and it wants a hall of its own, with walls to go through)
    return { enemies, bosses };
  }
  anchors() {
    const g = this.g, P = g.player, s = this.set, n = s.layout === 'one' ? 1 : Math.max(1, s.count);
    const fw = V3(-Math.sin(P.yaw), 0, -Math.cos(P.yaw)), rt = V3(Math.cos(P.yaw), 0, -Math.sin(P.yaw));
    let D = s.dist * UNIT;
    const eye = P.pos.clone(); eye.y += 40;
    const wall = g.phys.raycast(eye, fw, D + 150); if (wall) D = Math.max(150, wall.distance - 120);   // never through a wall
    const mid = P.pos.clone().addScaledVector(fw, D), out = [];
    if (s.layout === 'one') out.push(mid);
    else if (s.layout === 'line') for (let i = 0; i < n; i++) out.push(mid.clone().addScaledVector(fw, i * 110));
    else if (s.layout === 'pack') { const c = Math.ceil(Math.sqrt(n)); for (let i = 0; i < n; i++) { const a = (i % c) - (c - 1) / 2, b = Math.floor(i / c) - (Math.ceil(n / c) - 1) / 2; out.push(mid.clone().addScaledVector(rt, a * 80).addScaledVector(fw, b * 80)); } }
    else if (s.layout === 'spread') { let seed = 7; const r = () => ((seed = (seed * 16807) % 2147483647) / 2147483647); for (let i = 0; i < n; i++) { const a = r() * 6.283, d = Math.sqrt(r()) * 380; out.push(mid.clone().addScaledVector(rt, Math.cos(a) * d).addScaledVector(fw, Math.sin(a) * d)); } }
    else if (s.layout === 'around') for (let i = 0; i < n; i++) { const a = P.yaw + (i / n) * 6.283; out.push(P.pos.clone().add(V3(-Math.sin(a) * D, 0, -Math.cos(a) * D))); }
    // stand each on the ground under it
    const down = V3(0, -1, 0), res = [];
    for (const p of out) { const from = p.clone(); from.y = P.pos.y + 400; const hit = g.phys.raycast(from, down, 3000); if (hit) res.push(hit.point.clone()); }
    return res;
  }
  spawnOne(at) {
    const g = this.g, s = this.set, boss = typeof s.enemy === 'string' ? +s.enemy.slice(1) : -1;
    g.round = s.health === 'real' ? s.level : 1;   // a creature's health follows the room it is met in
    const E = g.spawnEnemy(boss >= 0 ? 0 : s.enemy, at.clone(), s.elite && boss < 0, boss, 1, 1, 0, false);
    E.rangeTarget = true;
    if (s.health === 'dummy') { E.maxHealth = 1e9; E.health = 5e8; }   // a dummy is never at full health: first-shot bonuses don't count
    this.seen.set(E, E.health);
    return E;
  }
  spawn() {
    this.clear();
    for (const at of this.anchors()) this.slots.push({ at, E: this.spawnOne(at), deadT: 0 });
    this.meter.reset();
    return this.slots.length;
  }
  clear() {
    for (const E of this.g.enemies) { E.rangeGone = true; this.seen.delete(E); if (!E.dead) { E.dead = true; E.remove = true; } }   // ours and anything else: summons, splits. Cleared, not killed: the meter doesn't count it
    this.slots = [];
  }
  equip(def) {
    const P = this.g.player;
    P.weapons.forEach((S) => { S.def = -1; S.cores = []; S.mods = []; S.sg = null; });
    P.active = 0; P.giveWeapon(def);
    this.meter.reset();
  }
  // --- every frame, in place of the Descent's rules
  tick(dt) {
    const g = this.g, P = g.player, s = this.set;
    g.toSpawn = g.spawned;
    if (g.hud && g.hud.ann && g.hud.ann.length) g.hud.ann = g.hud.ann.filter((b) => !b.big);   // no place names over the range
    g.godMode = s.safe;
    globalThis.__nosig = !s.specials; globalThis.__sigAll = !!s.specials;   // on the range, specials are on whatever the gun's level
    for (const S of P.weapons) { if (S.def < 0) continue; if (s.ammo) S.reserve = P.reserveSize(S); if (!s.evolve) S.evoK = 0; }
    for (const S of this.slots) {
      const E = S.E;
      if (E && !E.dead && s.move === 'still') { E.pos.x = S.at.x; E.pos.z = S.at.z; if (E.vel) { E.vel.x = 0; E.vel.z = 0; } }
      if (E && E.dead && s.respawn) { S.deadT += dt; if (S.deadT > 1.2) { S.E = this.spawnOne(S.at); S.deadT = 0; } }
    }
    // the meter: what every creature lost since last frame (a death counts down to nothing, not past it)
    let dmg = 0, kills = 0;
    for (const E of g.enemies) {
      if (E.rangeGone) continue;
      const was = this.seen.get(E); const now = E.dead ? 0 : E.health;
      if (was === undefined) { this.seen.set(E, now); continue; }
      if (was > now) dmg += was - now;
      if (E.dead && was > 0) kills++;
      this.seen.set(E, now);
    }
    for (const E of this.seen.keys()) if (!g.enemies.includes(E)) this.seen.delete(E);
    this.meter.add(g.time, dmg, kills);
  }
}

// Damage over time. "Now" is the last second; a fight starts at the first hit and ends after 3 s without one, and the
// next hit starts a new one (the last result stays up until then).
export class Meter {
  constructor() { this.reset(); }
  reset() { this.ev = []; this.start = -1; this.last = -1; this.total = 0; this.kills = 0; this.peak = 0; this.t = 0; this.prev = null; }
  add(t, d, k) {
    this.t = t;
    if (d > 0 || k > 0) {
      if (this.start < 0 || t - this.last > 3) { if (this.start >= 0) this.prev = this.summary(); this.start = t; this.total = 0; this.kills = 0; this.peak = 0; this.ev = []; }
      this.last = t; this.total += d; this.kills += k; this.ev.push([t, d]);
    }
    while (this.ev.length && this.ev[0][0] < t - 20) this.ev.shift();
    const now = this.now(); if (this.fightOn() && t - this.start >= 1) this.peak = Math.max(this.peak, now);
  }
  fightOn() { return this.start >= 0 && this.t - this.last <= 3; }
  now() { let s = 0; for (let i = this.ev.length - 1; i >= 0 && this.ev[i][0] > this.t - 1; i--) s += this.ev[i][1]; return s; }
  dur() { return this.start < 0 ? 0 : Math.max(1, (this.fightOn() ? this.t : this.last) - this.start); }
  avg() { return this.start < 0 ? 0 : this.total / this.dur(); }
  summary() { return { avg: this.avg(), total: this.total, dur: this.dur(), kills: this.kills, peak: this.peak }; }
  // the last 20 s in quarter-second bins, for the graph
  bins() { const B = new Array(80).fill(0); for (const [t, d] of this.ev) { const i = Math.floor((t - (this.t - 20)) / 0.25); if (i >= 0 && i < 80) B[i] += d * 4; } return B; }
}
