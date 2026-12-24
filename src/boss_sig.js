// Each boss's own two moves (NOTES 124). No boss shares one with another, and none of them is a shockwave to jump: you
// get out of the way of things laid on the ground (markers, lingering patches) or things thrown at you. The first is in
// its kit from the start, the second arrives at its first change, and in its last act it leans on both.
import * as THREE from 'three';
import { DATA, lin, frandRange } from './data.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const flat = (v) => { const d = Math.hypot(v.x, v.z) || 1; return V3(v.x / d, 0, v.z / d); };
const players = (G) => [G.player, ...G.net.ghosts.values()].filter((T) => !T.dead);
const defOf = (art) => DATA.enemies.findIndex((e) => e.art === art);
const ground = (E, at) => { const h = E.game.phys.raycastDown(V3(at.x, (at.y || 0) + 600, at.z), 3000); return h ? h.point : V3(at.x, at.y || 0, at.z); };
const lead = (T, t = 0.5) => { const p = T.pos.clone(); if (T.vel) p.addScaledVector(V3(T.vel.x, 0, T.vel.z), t); return p; };
const say = (E, text, col) => E.game.hud.floater(E.pos.clone().add(V3(0, E.half * 0.7, 0)), text, col, 1.4);
function roomOf(E) { const D = E.game.descent, A = D && D.A(); return A ? { c: V3(A.c[0], 0, A.c[1]), hx: A.hx - 200, hz: A.hy - 200 } : { c: E.pos.clone().setY(0), hx: 1600, hz: 1600 }; }
const inRoom = (R, p) => Math.abs(p.x - R.c.x) < R.hx && Math.abs(p.z - R.c.z) < R.hz;
// a mark on the ground that goes off after `delay`; `stay` leaves a burning patch behind for that many seconds
function mark(E, at, r, delay, k, col, stay = 0) {
  const G = E.game, g = ground(E, at), H = G.hazards.marker(g, E.attackDamage * k, r, delay, col); if (H) H.label = E.boss.name;
  if (stay) (E.sigLate = E.sigLate || []).push({ at: g, t: delay, r, life: stay, col, k: k * 0.35 });
  return g;
}
// something thrown: along the ground at `speed`, or lobbed (gravity > 0) to land on `aim`
function shot(E, from, aim, speed, gravity, k, kind, col, splash = 0, r = 18) {
  const G = E.game; let vel = aim.clone().sub(from).normalize().multiplyScalar(speed);
  if (gravity > 0) { const fl = V3(aim.x - from.x, 0, aim.z - from.z), T = Math.max(0.45, fl.length() / speed); vel = fl.divideScalar(T); vel.y = ((aim.y - from.y) + 0.5 * 980 * gravity * T * T) / T; }
  G.projectiles.spawn({ hostile: true, pos: from.clone(), vel, gravity, damage: E.attackDamage * k, splash, life: 6, kind, color: col, radius: r });
}
const mouth = (E) => E.pos.clone().add(V3(0, 60 * E.bodyScale, 0));
const birth = (E, art, at, hp = 0.5) => { const G = E.game, d = defOf(art); if (d < 0) return null; const p = G.findFreeLocationNear(at, 0, 220) || at.clone(); return G.spawnEnemy(d, p.add(V3(0, 80, 0)), false, -1, 1, hp, 0, false); };
// pull (k > 0) or push (k < 0) the local player toward a point, as a steady force
function tug(E, at, k, dt) { const P = E.game.player; if (P.dead) return; const d = flat(at.clone().sub(P.pos)); P.vel.x += d.x * k * dt; P.vel.z += d.z * k * dt; }

// [first move, second move] for each boss, by its art
export const SIG = {
  BroodMother: ['SilkLine', 'EggLob'], Ironhide: ['Rebound', 'Splinters'], HiveQueen: ['SwarmSpray', 'Honey'],
  KingOoze: ['Bounce', 'PuffCircle'], Lamplighter: ['LampThrow', 'Snuff'], Carapace: ['ShellBurst', 'Pincer'],
  Wyrm: ['RootChase', 'Bramble'], Thunderhead: ['ChainStrike', 'Gale'], TwinHound: ['Circle', 'Breath'],
  Furnace: ['Rivers', 'Mortar'], Hydra: ['ThreeHeads', 'AcidArc'], MirrorQueen: ['Shards', 'GlassRain'],
  Unblinking: ['GazeBeam', 'Stare'], Mantis: ['TripleDash', 'Harvest'], Toad: ['TongueFan', 'Bubbles'],
  BoneDragon: ['BreathSweep', 'Gust'], Titan: ['LogRoll', 'SeedPods'], Leviathan: ['TidalWall', 'Whirlpool'],
  Devourer: ['Inhale', 'Regurgitate'], Nameless: ['Rifts', 'Unmaking'],
  Gatekeeper: ['GateRush', 'GateHeave'],   // (NOTES 448) the chapters' own: bossact.js
  HollowKing: ['KingLights', 'KingDrop'],
  OldToad: ['ToadCroak', 'ToadSlide'],
  GraftStag: ['StagCharge', 'StagBound'],
};
export const SIG_MOVES = [...new Set(Object.values(SIG).flat())];
const COL = { BroodMother: [0.85, 1, 0.6], Ironhide: [0.85, 0.6, 0.35], HiveQueen: [1, 0.8, 0.2], KingOoze: [0.6, 1, 0.4], Lamplighter: [1, 0.85, 0.45], Carapace: [0.6, 0.85, 1], Wyrm: [0.75, 0.5, 0.25], Thunderhead: [1, 0.95, 0.5], TwinHound: [1, 0.45, 0.15], Furnace: [1, 0.45, 0.1], Hydra: [0.5, 1, 0.3], MirrorQueen: [0.8, 0.92, 1], Unblinking: [0.85, 0.5, 1], Mantis: [0.6, 1, 0.5], Toad: [0.45, 0.85, 0.55], BoneDragon: [1, 0.55, 0.15], Titan: [0.85, 0.7, 0.35], Leviathan: [0.35, 0.7, 1], Devourer: [1, 0.35, 0.35], Nameless: [0.75, 0.5, 1] };

// lingering patches from marks that asked for one, and anything else a move leaves running (rifts); every frame
export function sigTick(E, dt) {
  const G = E.game;
  if (E.sigLate && E.sigLate.length) { for (const Q of E.sigLate) { Q.t -= dt; if (Q.t <= 0) { const H = G.hazards.fire(Q.at, E.attackDamage * Q.k, Q.r * 0.9, Q.life, Q.col); if (H) H.label = E.boss.name; } } E.sigLate = E.sigLate.filter((Q) => Q.t > 0); }
  if (E.rifts && E.rifts.length) {
    const P = G.player;
    for (const R of E.rifts) { R.t -= dt; R.cd -= dt; if (Math.random() < dt * 10) G.fx.puff(R.at.clone().add(V3(frandRange(-40, 40), 60, frandRange(-40, 40))), R.col, 50, 0.5); if (R.cd <= 0 && !P.dead) { R.cd = 1.1; shot(E, R.at.clone().add(V3(0, 90, 0)), P.pos.clone().add(V3(0, 40, 0)), 1100, 0, 0.4, 'Orb', lin(...R.col), 0, 16); } }
    E.rifts = E.rifts.filter((R) => R.t > 0);
  }
}

// the moves. Returns true while it is busy with one; calls done() when it is over
export function sigAttack(E, name, dt, C) {
  const G = E.game, { Pl, To, done } = C, col = COL[E.boss.art] || [1, 0.6, 0.3], c3 = lin(...col), R = roomOf(E), P = G.player;
  const ph = E.phase || 1, T = E.bossT;
  const first = E.bossStep === 0; if (first) { E.sv = {}; E.bossStep = 1; }
  const S = E.sv;
  const wind = (t) => { E.stop(); E.windup = Math.min(1, T / t); return T < t; };
  switch (name) {
    // ---- the Brood Mother: a strand of silk spat through you that leaves sticky webbing; egg sacs lobbed round you
    case 'SilkLine': {
      if (wind(0.6)) return true;
      if (!S.go) { S.go = 1; const d = flat(To); for (let i = 1; i <= 9; i++) mark(E, E.pos.clone().addScaledVector(d, i * 230), 140, 0.35 + i * 0.07, 0.7, col, 5); G.audio.playAt('S_Spit', E.pos, 1, 0.7); }
      if (T > 1.8) done(); return true; }
    case 'EggLob': {
      if (wind(0.7)) return true;
      if (!S.go) { S.go = 1; S.spots = []; for (let i = 0; i < 2 + ph; i++) { const a = Math.random() * 6.283, r = i ? frandRange(250, 600) : 0, at = ground(E, Pl.clone().add(V3(Math.cos(a) * r, 0, Math.sin(a) * r))); S.spots.push(at); shot(E, mouth(E), at, 900, 1, 0.5, 'Acid', c3, 120, 26); mark(E, at, 170, 1.0, 0.6, col); } }
      if (S.spots && T > 1.8) { for (const at of S.spots) birth(E, 'EggSac', at, 0.4); S.spots = null; say(E, 'EGGS', col); }
      if (T > 2.2) done(); return true; }
    // ---- Old Barkhide: a charge that glances off the walls and comes again; a fan of heavy splinters
    case 'Rebound': {
      if (!S.dir) { if (wind(0.8)) return true; S.dir = flat(To); S.n = 0; S.last = E.pos.clone(); S.st = 0; G.audio.playAt('S_BossRoar', E.pos, 1, 1.2); }
      E.moveToward(S.dir, 1); E.bossMoveOverride = 1500; E.windup = 0.3; S.st += dt;
      if (S.st > 0.12) { S.st = 0; mark(E, E.pos, 150, 0.5, 0.5, col); const moved = E.pos.distanceTo(S.last); S.last.copy(E.pos);
        if (moved < 60 || !inRoom(R, E.pos.clone().addScaledVector(S.dir, 260))) { S.n++; G.shakeAt(E.pos, 600); G.audio.playAt('S_Stomp', E.pos, 1, 1.1); S.dir = flat(Pl.clone().sub(E.pos)); if (S.n > 2) { E.bossMoveOverride = 0; E.exposedT = 1.6; done(); } } }
      if (T > 6) { E.bossMoveOverride = 0; done(); } return true; }
    case 'Splinters': {
      if (wind(0.7)) return true;
      const n = Math.floor((T - 0.7) / 0.6); if (n >= 0 && n < 2 && S.n !== n) { S.n = n; for (let i = -3; i <= 3; i++) { const a = Math.atan2(To.z, To.x) + i * 0.16 + (n ? 0.08 : 0), aim = E.pos.clone().add(V3(Math.cos(a) * 1500, 40, Math.sin(a) * 1500)); shot(E, mouth(E), aim, 950, 0, 0.55, 'Orb', c3, 0, 30); } G.audio.playAt('S_Attack', E.pos, 1, 0.6); }
      if (T > 2.1) done(); return true; }
    // ---- the Drift Queen: a sweeping stream of stingers; globs of honey that stick to the floor
    case 'SwarmSpray': {
      if (wind(0.5)) return true;
      const base = S.a0 === undefined ? (S.a0 = Math.atan2(To.z, To.x) - 0.9) : S.a0; S.st = (S.st || 0) + dt;
      if (S.st > 0.07) { S.st = 0; const k = Math.min(1, (T - 0.5) / 2.2), a = base + 1.8 * k, aim = E.pos.clone().add(V3(Math.cos(a) * 1500, Pl.y - E.pos.y + 40, Math.sin(a) * 1500)); shot(E, mouth(E), aim, 1300, 0, 0.25, 'Orb', c3, 0, 12); }
      if (T > 2.8) done(); return true; }
    case 'Honey': {
      if (wind(0.6)) return true;
      if (!S.go) { S.go = 1; for (let i = 0; i < 3 + ph; i++) { const at = ground(E, lead(P, 0.6).add(V3(frandRange(-500, 500), 0, frandRange(-500, 500)))); shot(E, mouth(E), at, 800, 1, 0.4, 'Acid', c3, 110, 24); mark(E, at, 200, 1.1, 0.5, col, 8); } }
      if (T > 1.6) done(); return true; }
    // ---- King Puffcap: three bounces at you that leave spore; puffs all round you with one gap, then the middle
    case 'Bounce': {
      if (S.n === undefined) { S.n = 0; S.t = 0; }
      if (E.grounded && !E.launched && T > S.t) {
        if (S.n > 0) { mark(E, E.pos, 300, 0.05, 0.9, col, 5); G.shakeAt(E.pos, 500); G.audio.playAt('S_Stomp', E.pos, 1, 1.2); }
        if (S.n >= 3) { E.exposedT = 1.4; done(); return true; }
        S.n++; S.t = T + 0.35; const tgt = lead(P, 0.5), fl = 0.8, v = tgt.clone().sub(E.pos).divideScalar(fl); v.y = ((tgt.y - E.pos.y) + 0.5 * 2600 * fl * fl) / fl; E.launch(v); mark(E, tgt, 300, fl + 0.05, 0.1, col);
      }
      if (T > 7) done(); return true; }
    case 'PuffCircle': {
      if (wind(0.6)) return true;
      if (!S.go) { S.go = 1; const c = P.pos.clone(), gap = Math.random() * 10 | 0; for (let i = 0; i < 10; i++) { if (i === gap) continue; const a = i / 10 * 6.283; mark(E, c.clone().add(V3(Math.cos(a) * 520, 0, Math.sin(a) * 520)), 210, 1.3, 0.7, col, 4); } mark(E, c, 330, 1.9, 0.9, col); say(E, 'FIND THE GAP', col); }
      if (T > 2.6) done(); return true; }
    // ---- the Lamplighter: its lamp thrown, bursting into flame that spits out embers; the lights go out and it comes from behind
    case 'LampThrow': {
      if (wind(0.6)) return true;
      if (!S.at) { S.at = ground(E, lead(P, 0.7)); shot(E, mouth(E), S.at, 900, 1, 0.6, 'Orb', c3, 150, 30); mark(E, S.at, 260, 1.0, 0.9, col, 6); }
      if (!S.burst && T > 1.6) { S.burst = 1; for (let i = 0; i < 6 + ph; i++) { const a = i / (6 + ph) * 6.283; mark(E, S.at.clone().add(V3(Math.cos(a) * 480, 0, Math.sin(a) * 480)), 150, 0.6, 0.5, col); } }
      if (T > 2.4) done(); return true; }
    case 'Snuff': {
      if (!S.go) { S.go = 1; G.hud.lightsOut = 0.8; G.audio.playAt('S_Screech', E.pos, 0.7, 1.4); }
      if (wind(0.9)) return true;
      const n = Math.floor((T - 0.9) / 0.4); if (n >= 0 && n < 4 && S.n !== n) { S.n = n; const f = flat(G.camera.getWorldDirection(V3(0, 0, 0))); mark(E, P.pos.clone().addScaledVector(f, -260 - n * 60).add(V3(frandRange(-120, 120), 0, frandRange(-120, 120))), 200, 0.7, 0.8, col); }
      if (T > 3.1) done(); return true; }
    // ---- Carapace: shards burst out of the shell all round; two claws of spikes close in from either side of you
    case 'ShellBurst': {
      if (wind(0.8)) return true;
      const n = Math.floor((T - 0.8) / 0.5); if (n >= 0 && n < 2 + (ph > 2 ? 1 : 0) && S.n !== n) { S.n = n; for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283 + n * 0.22, aim = E.pos.clone().add(V3(Math.cos(a) * 1500, 30, Math.sin(a) * 1500)); shot(E, mouth(E), aim, 900, 0, 0.45, 'Orb', c3, 0, 20); } G.audio.playAt('S_Stomp', E.pos, 0.8, 1.4); }
      if (T > 2.4) done(); return true; }
    case 'Pincer': {
      if (wind(0.5)) return true;
      if (!S.c) { S.c = P.pos.clone(); S.side = flat(V3(-To.z, 0, To.x)); }
      const k = Math.floor((T - 0.5) / 0.12); if (k >= 0 && k < 7 && S.k !== k) { S.k = k; for (const sg of [-1, 1]) mark(E, S.c.clone().addScaledVector(S.side, sg * (900 - k * 130)), 150, 0.45, 0.6, col); }
      if (T > 1.9) done(); return true; }
    // ---- the Great Rootworm: roots break the ground along a path that follows you; thorny brambles where you stand
    case 'RootChase': {
      if (wind(0.4)) return true;
      if (!S.p) S.p = E.pos.clone();
      S.st = (S.st || 0) + dt; if (S.st > 0.16 && T < 3.6) { S.st = 0; const d = flat(P.pos.clone().sub(S.p)); S.p.addScaledVector(d, 190); mark(E, S.p, 160, 0.4, 0.6, col); }
      if (T > 4.3) done(); return true; }
    case 'Bramble': {
      if (wind(0.7)) return true;
      if (!S.go) { S.go = 1; for (let i = 0; i < 3 + ph; i++) mark(E, i ? lead(P, 0.4).add(V3(frandRange(-600, 600), 0, frandRange(-600, 600))) : P.pos, 230, 1.1 + i * 0.15, 0.5, col, 9); say(E, 'BRAMBLES', col); }
      if (T > 2.2) done(); return true; }
    // ---- Thunderhead: a strike that jumps on ahead of you; a gale that pushes you back into falling lightning
    case 'ChainStrike': {
      if (wind(0.4)) return true;
      if (!S.n) { S.n = 0; S.p = P.pos.clone(); S.d = flat(P.vel && Math.hypot(P.vel.x, P.vel.z) > 50 ? V3(P.vel.x, 0, P.vel.z) : To); }
      if (S.n < 4 + ph && T > 0.4 + S.n * 0.28) { mark(E, S.p.clone().addScaledVector(S.d, S.n * 300), 190, 0.55, 0.75, col); S.n++; }
      if (T > 0.4 + (4 + ph) * 0.28 + 0.7) done(); return true; }
    case 'Gale': {
      E.stop(); E.windup = 0.8;
      if (T > 0.5 && T < 3.2) { tug(E, E.pos, -1900, dt); S.st = (S.st || 0) + dt; if (S.st > 0.35) { S.st = 0; const away = flat(P.pos.clone().sub(E.pos)); mark(E, P.pos.clone().addScaledVector(away, 350 + Math.random() * 300), 200, 0.7, 0.7, col); } if (Math.random() < dt * 30) G.fx.puff(P.pos.clone().add(V3(frandRange(-200, 200), 80, frandRange(-200, 200))), [0.85, 0.9, 1], 60, 0.4); }
      if (T > 3.6) done(); return true; }
    // ---- Ash and Ember: it runs a ring round you and comes straight through; a cone of fire breath that stays lit
    case 'Circle': {
      if (!S.a) { S.a = Math.atan2(E.pos.z - P.pos.z, E.pos.x - P.pos.x); S.dir = 1; }
      if (T < 1.8) { S.a += dt * 2.4; const at = P.pos.clone().add(V3(Math.cos(S.a) * 700, 0, Math.sin(S.a) * 700)); E.moveToward(flat(at.sub(E.pos)), 1); E.bossMoveOverride = 1300; E.windup = 0.4; return true; }
      if (!S.lunge) { S.lunge = flat(P.pos.clone().sub(E.pos)); mark(E, E.pos.clone().addScaledVector(S.lunge, 700), 260, 0.4, 0.4, col); }
      E.moveToward(S.lunge, 1); E.bossMoveOverride = 1900;
      if (P.pos.distanceTo(E.pos) < 160 && !S.hit) { S.hit = 1; P.receiveDamage(E.attackDamage * 0.9, E, true); }
      if (T > 2.4) { E.bossMoveOverride = 0; done(); } return true; }
    case 'Breath': {
      if (wind(0.6)) return true;
      if (!S.go) { S.go = 1; const a0 = Math.atan2(To.z, To.x); for (let row = 1; row <= 4; row++) for (let j = -row; j <= row; j++) { const a = a0 + j * 0.32 / row * 1.2, r = row * 260; mark(E, E.pos.clone().add(V3(Math.cos(a) * r, 0, Math.sin(a) * r)), 150, 0.3 + row * 0.12, 0.55, col, 4); } G.audio.playAt('S_Fire', E.pos, 1, 0.8); }
      if (T > 1.6) done(); return true; }
    // ---- the Furnace: rivers of molten metal run out from it; mortar shells come down where you are heading
    case 'Rivers': {
      if (wind(0.7)) return true;
      if (!S.a) { S.a = Math.atan2(To.z, To.x); S.k = 0; }
      if (S.k < 9 && T > 0.7 + S.k * 0.16) { S.k++; for (const off of [-2.1, 0, 2.1]) { const a = S.a + off + S.k * 0.07; mark(E, E.pos.clone().add(V3(Math.cos(a) * S.k * 220, 0, Math.sin(a) * S.k * 220)), 150, 0.3, 0.5, col, 6); } }
      if (T > 2.6) done(); return true; }
    case 'Mortar': {
      if (wind(0.5)) return true;
      const n = Math.floor((T - 0.5) / 0.45); if (n >= 0 && n < 3 + ph && S.n !== n) { S.n = n; const at = ground(E, lead(P, 0.9).add(V3(frandRange(-150, 150), 0, frandRange(-150, 150)))); shot(E, mouth(E).add(V3(0, 120, 0)), at, 700, 1.4, 0.6, 'Orb', c3, 200, 30); mark(E, at, 220, 1.2, 0.5, col); }
      if (T > 0.5 + (3 + ph) * 0.45 + 1.4) done(); return true; }
    // ---- the Hydra: three heads, three volleys from three sides; an arc of acid sprayed across you
    case 'ThreeHeads': {
      if (wind(0.5)) return true;
      const n = Math.floor((T - 0.5) / 0.4); if (n >= 0 && n < 3 && S.n !== n) { S.n = n; const side = flat(V3(-To.z, 0, To.x)), from = mouth(E).addScaledVector(side, (n - 1) * 180); for (let i = -1; i <= 1; i++) shot(E, from, lead(P, 0.45).add(side.clone().multiplyScalar(i * 120)).add(V3(0, 40, 0)), 1150, 0, 0.4, 'Acid', c3, 0, 18); G.audio.playAt('S_Spit', E.pos, 0.9, 0.9 + n * 0.1); }
      if (T > 2) done(); return true; }
    case 'AcidArc': {
      if (wind(0.6)) return true;
      if (S.a === undefined) { S.a = Math.atan2(To.z, To.x) - 1.0; S.k = 0; }
      if (S.k < 10 && T > 0.6 + S.k * 0.12) { const a = S.a + S.k * 0.2, at = ground(E, E.pos.clone().add(V3(Math.cos(a) * Math.min(1300, To.length() + 100), 0, Math.sin(a) * Math.min(1300, To.length() + 100)))); shot(E, mouth(E), at, 900, 1, 0.35, 'Acid', c3, 100, 18); mark(E, at, 160, 0.95, 0.4, col, 5); S.k++; }
      if (T > 2.4) done(); return true; }
    // ---- the Mirror Queen: six lines of glass out from her, turned and again; glass falling in a chequer round you
    case 'Shards': {
      if (wind(0.6)) return true;
      const n = Math.floor((T - 0.6) / 0.9); if (n >= 0 && n < 2 && S.n !== n) { S.n = n; for (let s = 0; s < 6; s++) { const a = s / 6 * 6.283 + n * 0.52; for (let r = 260; r < 1800; r += 240) { const p = E.pos.clone().add(V3(Math.cos(a) * r, 0, Math.sin(a) * r)); if (inRoom(R, p)) mark(E, p, 120, 0.55, 0.6, col); } } G.audio.playAt('S_Shield', E.pos, 0.8, 1.4); }
      if (T > 2.4) done(); return true; }
    case 'GlassRain': {
      if (wind(0.5)) return true;
      if (!S.c) S.c = P.pos.clone();
      for (const half of [0, 1]) if (!S['h' + half] && T > 0.5 + half * 1.1) { S['h' + half] = 1; for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) if (((i + j) & 1) === half) mark(E, S.c.clone().add(V3(i * 260, 0, j * 260)), 130, 0.8, 0.6, col); }
      if (T > 2.6) done(); return true; }
    // ---- the Unblinking: a beam that sweeps the room; a stare that follows you and then bursts
    case 'GazeBeam': {
      if (wind(0.7)) return true;
      if (S.a === undefined) { S.a = Math.atan2(To.z, To.x) - 1.1; S.k = 0; }
      if (S.k < 12 && T > 0.7 + S.k * 0.17) { const a = S.a + S.k * 0.19; for (let r = 250; r < 1900; r += 230) { const p = E.pos.clone().add(V3(Math.cos(a) * r, 0, Math.sin(a) * r)); if (inRoom(R, p)) mark(E, p, 120, 0.4, 0.45, col); } S.k++; }
      if (T > 3) done(); return true; }
    case 'Stare': {
      E.stop(); E.windup = 0.7;
      if (!S.p) { S.p = P.pos.clone(); say(E, 'IT IS WATCHING', col); }
      if (T < 2.2) { S.p.lerp(P.pos, Math.min(1, dt * 2.2)); if (Math.random() < dt * 20) G.fx.puff(S.p.clone().add(V3(0, 20, 0)), col, 90 + T * 60, 0.3); return true; }
      if (!S.boom) { S.boom = 1; mark(E, S.p, 340, 0.35, 1.2, col); }
      if (T > 2.8) done(); return true; }
    // ---- the Reaper: three dashes through where you stand, leaving slashes; a harvest, two sweeps all round it
    case 'TripleDash': {
      if (S.n === undefined) { S.n = 0; S.to = null; }
      if (!S.to) { if (T < 0.35 + S.n * 0.05) { E.stop(); E.windup = 1; return true; } S.from = E.pos.clone(); S.to = P.pos.clone().addScaledVector(flat(P.pos.clone().sub(E.pos)), 300); E.dashT = 0; }
      if (E.dashTo(S.to, dt)) { const d = S.to.clone().sub(S.from), L = d.length(); for (let r = 0; r < L; r += 170) mark(E, S.from.clone().addScaledVector(d.normalize(), r), 120, 0.35, 0.6, col); S.n++; S.to = null; E.bossT = 0; if (S.n >= 3) { E.exposedT = 1.2; done(); } }
      return true; }
    case 'Harvest': {
      if (wind(0.6)) return true;
      for (const k of [0, 1]) if (!S['k' + k] && T > 0.6 + k * 0.8) { S['k' + k] = 1; const rr = k ? 650 : 380; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; mark(E, E.pos.clone().add(V3(Math.cos(a) * rr, 0, Math.sin(a) * rr)), 170, 0.45, 0.8, col); } }
      if (T > 2.2) done(); return true; }
    // ---- Grandfather Toad: three tongue lashes in a fan; bubbles burst all over the bog
    case 'TongueFan': {
      if (wind(0.5)) return true;
      const n = Math.floor((T - 0.5) / 0.35); if (n >= 0 && n < 3 && S.n !== n) { S.n = n; const a = Math.atan2(To.z, To.x) + (n - 1) * 0.42; for (let r = 200; r < 1500; r += 170) mark(E, E.pos.clone().add(V3(Math.cos(a) * r, 0, Math.sin(a) * r)), 110, 0.3, 0.65, col); G.audio.playAt('S_Spit', E.pos, 1, 0.6); }
      if (T > 2) done(); return true; }
    case 'Bubbles': {
      E.stop(); E.windup = 0.5;
      S.st = (S.st || 0) + dt; if (T < 3.2 && S.st > 0.18) { S.st = 0; const p = Math.random() < 0.4 ? lead(P, 0.6) : R.c.clone().add(V3(frandRange(-R.hx, R.hx), 0, frandRange(-R.hz, R.hz))); mark(E, p, 180, 0.9, 0.6, col); }
      if (T > 4) done(); return true; }
    // ---- the Rotwing: fire breathed in a sweep across the floor; a gust from its wings and bone shards in it
    case 'BreathSweep': {
      if (wind(0.6)) return true;
      if (S.a === undefined) { S.a = Math.atan2(To.z, To.x) - 0.8; S.k = 0; }
      if (S.k < 9 && T > 0.6 + S.k * 0.15) { const a = S.a + S.k * 0.2; for (let r = 300; r < 1300; r += 250) mark(E, E.pos.clone().add(V3(Math.cos(a) * r, 0, Math.sin(a) * r)), 150, 0.35, 0.5, col, 4); S.k++; }
      if (T > 2.4) done(); return true; }
    case 'Gust': {
      E.stop(); E.windup = 0.8;
      if (T > 0.6 && T < 2.2) tug(E, E.pos, -2400, dt);
      if (!S.go && T > 0.9) { S.go = 1; for (let i = -4; i <= 4; i++) { const a = Math.atan2(To.z, To.x) + i * 0.12, aim = E.pos.clone().add(V3(Math.cos(a) * 1600, Pl.y - E.pos.y + 40, Math.sin(a) * 1600)); shot(E, mouth(E), aim, 1250, 0, 0.4, 'Orb', c3, 0, 16); } }
      if (T > 2.4) done(); return true; }
    // ---- the Stump Titan: logs rolled across the room in lanes, one lane clear; seed pods that burst if left
    case 'LogRoll': {
      if (wind(0.8)) return true;
      if (!S.go) { S.go = 1; S.ax = Math.random() < 0.5 ? 'x' : 'z'; S.gap = (Math.random() * 6 | 0); S.k = 0; }
      if (S.k < 9 && T > 0.8 + S.k * 0.3) { const span = S.ax === 'x' ? R.hx : R.hz, other = S.ax === 'x' ? R.hz : R.hx, row = -other + (S.k / 8) * other * 2;
        for (let l = 0; l < 6; l++) { if (l === S.gap) continue; const u = -span + (l + 0.5) / 6 * span * 2; const p = S.ax === 'x' ? V3(R.c.x + u, 0, R.c.z + row) : V3(R.c.x + row, 0, R.c.z + u); mark(E, p, 170, 0.5, 0.6, col); } S.k++; }
      if (T > 4) done(); return true; }
    case 'SeedPods': {
      if (wind(0.7)) return true;
      if (!S.go) { S.go = 1; S.pods = []; for (let i = 0; i < 3 + ph; i++) { const a = i / (3 + ph) * 6.283, at = P.pos.clone().add(V3(Math.cos(a) * 650, 0, Math.sin(a) * 650)); const K = birth(E, 'EggSac', ground(E, at), 0.3); if (K) S.pods.push(K); } say(E, 'SHOOT THE PODS', col); }
      if (T > 5 && !S.pop) { S.pop = 1; for (const K of S.pods || []) if (!K.dead) { mark(E, K.pos, 380, 0.2, 1.0, col, 5); K.noLoot = true; K.takeHit(1e9, K.pos, V3(0, 1, 0), false); } }
      if (T > 5.6) done(); return true; }
    // ---- the Leviathan: a wall of water across the room with one gap; a whirlpool that drags you to the middle
    case 'TidalWall': {
      if (wind(0.8)) return true;
      if (!S.go) { S.go = 1; S.ax = Math.abs(To.x) > Math.abs(To.z) ? 'x' : 'z'; S.sg = (S.ax === 'x' ? To.x : To.z) > 0 ? 1 : -1; S.gap = Math.random() * 7 | 0; S.k = 0; }
      if (S.k < 10 && T > 0.8 + S.k * 0.22) { const span = S.ax === 'x' ? R.hz : R.hx, depth = S.ax === 'x' ? R.hx : R.hz, along = (S.ax === 'x' ? E.pos.x - R.c.x : E.pos.z - R.c.z) + S.sg * S.k * 300;
        if (Math.abs(along) < depth) for (let l = 0; l < 7; l++) { if (l === S.gap || l === S.gap + 1) continue; const u = -span + (l + 0.5) / 7 * span * 2; const p = S.ax === 'x' ? V3(R.c.x + along, 0, R.c.z + u) : V3(R.c.x + u, 0, R.c.z + along); mark(E, p, 180, 0.4, 0.7, col); } S.k++; }
      if (T > 3.4) done(); return true; }
    case 'Whirlpool': {
      E.stop(); E.windup = 0.6;
      if (!S.c) { S.c = ground(E, E.pos.clone().addScaledVector(flat(To), Math.min(600, To.length() * 0.5))); mark(E, S.c, 300, 3.2, 1.1, col); say(E, 'THE WATER PULLS', col); }
      if (T < 3.0) { tug(E, S.c, 1500, dt); if (Math.random() < dt * 25) G.fx.puff(S.c.clone().add(V3(frandRange(-300, 300), 20, frandRange(-300, 300))), [0.5, 0.75, 1], 80, 0.4); }
      if (T > 3.6) done(); return true; }
    // ---- the Devourer: it breathes in and you slide toward it, then the bite; it brings up what it ate, and it crawls
    case 'Inhale': {
      E.stop(); E.windup = 0.9;
      if (T > 0.4 && T < 2.4) tug(E, E.pos, 1700, dt);
      if (!S.bite && T > 2.4) { S.bite = 1; mark(E, E.pos.clone().addScaledVector(flat(To), 220), 340, 0.25, 1.3, col); G.audio.playAt('S_BossRoar', E.pos, 1, 0.8); }
      if (T > 3) done(); return true; }
    case 'Regurgitate': {
      if (wind(0.7)) return true;
      if (!S.go) { S.go = 1; S.spots = []; for (let i = 0; i < 4 + ph; i++) { const at = ground(E, E.pos.clone().addScaledVector(flat(To), 400).add(V3(frandRange(-600, 600), 0, frandRange(-600, 600)))); S.spots.push(at); shot(E, mouth(E), at, 850, 1, 0.45, 'Acid', c3, 120, 26); mark(E, at, 180, 1.0, 0.5, col, 6); } }
      if (S.spots && T > 1.8) { S.spots.slice(0, 3).forEach((at) => birth(E, 'Grub', at, 0.5)); S.spots = null; }
      if (T > 2.2) done(); return true; }
    // ---- the Nameless: rifts open round the room and shoot at you; the dark comes in everywhere but one place
    case 'Rifts': {
      if (wind(0.8)) return true;
      if (!S.go) { S.go = 1; E.rifts = E.rifts || []; for (let i = 0; i < 2 + ph; i++) { const a = Math.random() * 6.283, at = ground(E, R.c.clone().add(V3(Math.cos(a) * R.hx * 0.7, 0, Math.sin(a) * R.hz * 0.7))); E.rifts.push({ at, t: 7, cd: 1 + i * 0.3, col }); } say(E, 'RIFTS', col); }
      if (T > 1.4) done(); return true; }
    case 'Unmaking': {
      if (!S.safe) { S.safe = ground(E, P.pos.clone().add(V3(frandRange(-700, 700), 0, frandRange(-700, 700)))); G.hud.lightsOut = 0.6; G.fx.ring(S.safe.clone().add(V3(0, 6, 0)), 300, [1, 1, 0.9], 1.8); say(E, 'GET TO THE LIGHT', col); }
      if (wind(1.6)) { if (Math.random() < dt * 20) G.fx.puff(S.safe.clone().add(V3(frandRange(-260, 260), 30, frandRange(-260, 260))), [1, 1, 0.85], 60, 0.5); return true; }
      if (!S.go) { S.go = 1; for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) { const p = P.pos.clone().add(V3(i * 260, 0, j * 260)); if (p.distanceTo(S.safe) > 320 && inRoom(R, p)) mark(E, p, 150, 0.5, 0.9, col); } }
      if (T > 2.6) done(); return true; }
    default: return false;
  }
}
