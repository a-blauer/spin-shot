// The Descent: the run as five destinations down the valley, one from each region in order (the Vale, the Wildwood,
// the Works, Under the Hill, the Rot), then the raid at the Root. Each destination is the work of three of the old
// rooms: its horde comes in three stretches with no lull between them, each a step deeper (and harder) than the last.
// Rooms 2 and 4 end with a boss once the horde is down. After every room the workbench, the Mystery Box (one free
// roll) and the Compressor come up, and the way on opens. The host (or the solo player) owns the state; guests are
// told the room, its depth and what it paid, and build the same things on their own side.
import * as THREE from 'three';
import { bakeStatic } from './bake.js';
import { buildPortal, tickPortal, W as PW, SPRING as PSPRING, PORTAL_Y } from './portal.js';
import { DATA, AFFIX, lin, randInt, zombieCount, maxAlive, difficulty, mutators, mutBoon, DIFFS, HORDE, hordeK, INFECTION, FEAT, HEAVY, levelK, COOP } from './data.js';
import { machine, ASC } from './deeds.js';
import { sigOf } from './signatures.js';
import { V, R } from './mapkit.js';
import { Interactable } from './interact.js';
import { buildCharacter, animateCharacter } from './character.js';
import { toonMaterial } from './render.js';
import { ARENAS, spots, N_ROOMS, bedOf, DEST_ARENAS, ensureArena } from './map_descent.js';
import { rollPart } from './cores.js';
import { Meta, UNLOCK_NAMES, CLASS_AT, STATUES } from './meta.js';
import { MotherMold } from './mothermold.js';
import { HiveMind } from './hivemind.js';
import { Leviathan } from './leviathan.js';
import { Pipsqueak } from './pipsqueak.js';
import { OldClatter } from './oldclatter.js';
import { LordMarrow } from './lordmarrow.js';
import { GraftSisters } from './graftsisters.js';
import { Keepbreaker } from './keepbreaker.js';
const FIGHTS = { keep: Keepbreaker, mold: MotherMold, hive: HiveMind, levi: Leviathan, sisters: GraftSisters, pip: Pipsqueak, clatter: OldClatter, marrow: LordMarrow };   // a Behemoth level's fight, by the level's `behemoth` (NOTES 228, 230)
import { buildPrize } from './town.js';
import { Sector, SECTORS } from './sector.js';
import { Beats } from './beats.js';
import { makeRule } from './rules_all.js';   // (NOTES 377) what this level does that no other does
import { STRAINS } from './blight.js';
import { levelOf, levels, LEVEL_STRETCHES } from './levels.js';
import { dropPool, KEY_MODS, modOf } from './mods.js';
export const LS_STEP = 46;   // (NOTES 359) seconds between the Last Stand's steps (was 60)
// (NOTES 603) how much power the m-th step adds: 1 for the first five minutes, then twice as much every two minutes (user 2026-12-31: "should ramp up exponentially after 5 minutes")
export const lsUp = (m) => (m <= 6 ? 1 : Math.max(1, Math.round(2 ** ((m - 6) * LS_STEP / 120))));
export const lsPower = (m) => { let p = 0; for (let k = 1; k <= m; k++) p += lsUp(k); return p; };
// Levels (NOTES 111): a trip through the portal is one level (levels.js), not a run of rooms. The old run is kept
// behind this switch.
export const LEVELS = true;
// boss health multiplier by the boss's tier, on top of the room's usual health curve
const BOSS_HP = [3.7, 3.9, 4.1, 4.3];   // (NOTES 207) was 2.3 to 2.9: the first boss went down too fast

export const DESTS = 5, ROOMS = DESTS + 1;   // five destinations, then the raid (room 6)
export const STAGES = 3;                     // each destination is three of the old rooms deep
// the valley, from the farms down to where the Blight comes up; each region has its own strain of it
// (NOTES 569) the files of the folk who live in a level (folk.js): of its cast, and what its place asks for besides
export const folkOf = (D) => { const A = D && D.A && D.A(), q = A && A.dest; return [...new Set([...((q && q.folk) || []), ...Object.values((D && D.roster) || {}).flat().filter((i) => typeof i === 'number' && i >= 0).map((i) => DATA.enemies[i] && DATA.enemies[i].folk).filter(Boolean)])]; };
export const REGIONS = [
  { name: 'The Siege of Thistlekeep', strain: 0, dests: ['The King’s Road', 'The Broken Gate', 'The Lower Wards', 'The Keep'] },   // (NOTES 455) a region is a chapter
  { name: 'The Wildwood', strain: 2, dests: ['The Sleeping Wood', 'Drowned Reedwick', 'Highbough', 'The Humming Oak'] },
  { name: 'The Works', strain: 1, dests: ['The Goods Train', 'Hatbox Halt', 'Barleymow', 'The Cinderworks'] },
  { name: 'Under the Hill', strain: 3, dests: ['Copperdeep Mine', 'Glimmer Caves', 'The Old Hold', 'The Catacombs'] },
  { name: 'The Rot', strain: 4, dests: ['Under the Wing', 'The Dragon’s Hoard', 'The Ribs', 'The Skull'] },
  { name: 'The Goblin Hills', strain: 0, dests: ['The Red Road', 'Flingtown', 'The Bowl', 'Granny\u2019s Garden', 'The Big Throne'] },   // (NOTES 569) from here on it is other people's trouble: a region with folk of its own (dest.js cast)
  { name: 'The Sea', strain: 0, dests: ['Gull Harbor', 'The Drowned Fleet', 'The Sunken City', 'The Shell Theater'] },   // (NOTES 584)
  { name: 'Gravemoor', strain: 0, dests: ['Lantern Hollow', "Thirteen O'Clock"] },   // (NOTES 605)
];
const BOSS_ROOMS = [2, 4];
const RAID_DEPTH = 17;   // the raid is fought as deep as two rooms past the last stretch of room 5
// how deep a stretch of a room is, in the old rooms' terms (room 1 is 1-3, room 5 is 13-15), and how many it holds
export const depthOf = (room, stage) => (room - 1) * STAGES + 1 + stage;
const LEVEL_HORDE = 585;   // (NOTES 272) a level's horde at level 2's power (what it was), before levelK and co-op
const hordeOf = (depth, more) => Math.round((24 + depth * 4.5) * (HORDE ? hordeK(depth) : 1) * (1 + COOP * more));   // the horde scaling: data.js
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const C = (h) => new THREE.Color(h);
// what the chest at the end of a room is made of: better the deeper you are
function chestTier(room) {
  const W = room <= 5 ? [60, 40, 0, 0] : room <= 10 ? [12, 53, 35, 0] : room <= 15 ? [0, 25, 50, 25] : [0, 0, 45, 55];
  let r = Math.random() * 100; for (let i = 0; i < 4; i++) { r -= W[i]; if (r < 0) return i; }
  return 3;
}

// the places of the last run, by region (kept in the browser, so the next run can skip them)
const lastOrder = () => { try { const v = JSON.parse(localStorage.getItem('dmh_lastOrder') || '[]'); return Array.isArray(v) ? v : []; } catch (e) { return []; } };
const saveOrder = (keys) => { try { localStorage.setItem('dmh_lastOrder', JSON.stringify(keys)); } catch (e) { /* private mode: no memory, just luck */ } };

export class Descent {
  constructor(game) {
    this.beats = null;
    this.g = game; this.room = 0; this.arena = 0; this.flip = 1; this.cleared = false; this.guns = [1, 2]; this.tier = 0; this.gates = []; this.things = []; this.late = []; this.seq = 0; this.bossT = -1; this.seen = -1; this.zones = []; this.zkey = ''; this.rdy = new Set(); this.rdyN = [0, 1];
    this.stage = 0; this.depth = 1; this.stageBase = 0; this.stageN = 0; this.stageT = 0;
    // one destination from each region, in order. A region with none built yet lends one of the old rooms instead.
    const old = [...Array(N_ROOMS).keys()]; for (let i = old.length - 1; i > 0; i--) { const j = randInt(0, i); [old[i], old[j]] = [old[j], old[i]]; }
    // (a place you had last run is left out of its region's draw, so the same room can't come up run after run)
    const last = lastOrder();
    this.order = REGIONS.map((Rg, r) => { const L0 = DEST_ARENAS.filter((a) => ARENAS[a] && ARENAS[a].dest && ARENAS[a].dest.region === r), L1 = L0.filter((a) => ARENAS[a].dest.key !== last[r]), L = L1.length ? L1 : L0; return L.length ? L[randInt(0, L.length - 1)] : old[r % old.length]; });
    this.bossPick = this.pickBosses();
    this.level = null; if (LEVELS) this.setLevel(Meta.levelPick());
    this.beats = new Beats(this);
    // test builds: ?test&dest=key puts that destination in its region's room
    { const fd = typeof location !== 'undefined' && /[?&]test\b/.test(location.search) && new URLSearchParams(location.search).get('dest'); const a = fd && DEST_ARENAS.find((i) => ARENAS[i] && ARENAS[i].dest && ARENAS[i].dest.key === fd); if (a) this.order[ARENAS[a].dest.region] = a; }
    this.result = null;
    // what the last boss holds this run (each player's own: the next of their gnomes, or one of their machines)
    this.prize = Meta.prizeFor(difficulty()); this.rescued = false; this.prizeO = null;
  }
  // the level this trip is for (chosen at the portal), and its boss if it has one: tougher bosses deeper down the valley
  setLevel(n) {
    this.endless = false;   // (NOTES 270) set again by the lobby after it picks the level
    this.level = levelOf(n);
    if (this.level.boss) { const P = this.level.power, T = P <= 5 ? [1, 2] : P <= 10 ? [2, 3] : [3, 4], L = DATA.bosses.map((b, i) => (T.includes(b.tier) && b.map === this.g.mapId && !b.own ? i : -1)).filter((i) => i >= 0); if (L.length) this.bossPick = [L[randInt(0, L.length - 1)]];
      if (this.level.foeBoss) { const i = DATA.bosses.findIndex((b) => b.name === this.level.foeBoss); if (i >= 0) this.bossPick = [i]; } }
  }
  bed() { return (this.rule && this.rule.bed && this.rule.bed()) || bedOf(this.arena); }
  get host() { return this.g.net.role !== 'client'; }
  // (NOTES 228) a Behemoth level: the level is the raid fight and nothing else
  isRaid(r = this.room) { return LEVELS ? !!(this.level && this.level.behemoth) : r >= ROOMS; }
  isBossRoom(r = this.room) { if (LEVELS) return !!this.level.boss || !!this.level.behemoth; return BOSS_ROOMS.includes(r) || r >= ROOMS; }   // the raid's room counts as one: it is done when its boss is, not when a horde is
  // rooms 2 and 4 are ordinary rooms whose boss comes when the horde is done; the sixth is the raid's, and no other's
  arenaFor(room) { if (LEVELS) return this.level.arena; return room >= ROOMS ? N_ROOMS + 1 : this.order[room - 1]; }
  // what this room is called: a destination's own name, or the old room's that stands in for one not built yet
  nameOf(room = this.room) { const A = ARENAS[this.arenaFor(room)]; return room >= ROOMS ? 'The Root' : A && A.dest ? A.dest.name : (A && A.title) || REGIONS[room - 1].name; }
  regionOf(room = this.room) { if (LEVELS) return REGIONS[this.level.region]; return REGIONS[Math.max(0, Math.min(DESTS - 1, room - 1))]; }
  flipFor(room) { const A = ARENAS[this.arenaFor(room)]; return A && A.dest ? A.dest.flip || 1 : room % 2 ? 1 : -1; }   // a destination has its own way round
  A() { const A = ARENAS[this.arena]; return A && A.later ? ensureArena(this.arena) : A; }   // (NOTES 535) built when somebody goes there
  S() { return spots(this.A(), this.flip); }
  // two bosses a run: room 2's from the first two tiers, room 4's from the last two; which ones is the luck of the run
  pickBosses() { const out = []; for (const T of [[1, 2], [3, 4]]) { const L = DATA.bosses.map((b, i) => (T.includes(b.tier) ? i : -1)).filter((i) => i >= 0); out.push(L.length ? L[randInt(0, L.length - 1)] : this.g.map.bosses[(T[0] - 1) % Math.max(1, this.g.map.bosses.length)]); } return out; }

  // ------------------------------------------------------------------ flow (host)
  tick(dt) {
    const g = this.g;
    this.tickFx(dt); if (this.heldOpen) { const R = this.rule; if (this.heldOpen !== this.room || !this.cleared) this.heldOpen = 0; else if (!R || !R.holdOpen || !R.holdOpen()) this.openSoon(); }
    if (this.prizeO && this.raid) this.prizeO.tick(dt);
    if (this.raid) { this.raid.root.visible = g.phase !== 'Village'; if (g.phase !== 'Village') this.raid.tick(dt); }
    if (this.rule) { this.rule.root.visible = g.phase !== 'Village'; if (g.phase !== 'Village') { const Q = this.rule.soonQ; if (Q && Q.length && (this.rule.soonT = (this.rule.soonT || 0) - dt) <= 0) { this.rule.soonT = 0.12; Q.shift()(); } this.rule.tick(dt); } }   // (NOTES 377)
    if (this.sector && g.phase !== 'Village') { this.sector.tick(dt); if (this.host) this.sector.hostTick(dt); }
    if (g.phase === 'Village') return;   // up in the village: nothing happens down here until the run starts
    if (!this.host) { if (this.ls) this.lsTick(dt); return; }   // (NOTES 519) a teammate's Last Stand steps up too
    this.contain(dt);
    if ((this.cleared || this.endless) && this.rdy.size) { const N = this.need(); this.rdyN = [N.filter((k) => this.rdy.has(k)).length, N.length]; if (N.length && this.rdyN[0] >= N.length) { this.next(); return; } } else this.rdyN = [0, this.need().length];
    if (g.phase === 'PreGame') { g.phaseTimer -= dt; if (g.phaseTimer <= 0) this.enter(1); return; }
    if (g.phase === 'Round') {
      this.stageTick(dt);
      if (LEVELS && this.level && !this.isRaid() && !this.cleared && !this.ls) this.beats.tick(dt);   // (NOTES 279) the event, if one is on
      if (this.bossT >= 0) { this.bossT -= dt; if (this.bossT < 0) { if (this.isRaid() && this.raid) this.raid.begin(); else this.spawnBoss(); } }
      g.tickRound(dt);
      if (this.isBossRoom() && g.bossSpawned && (!g.boss || g.boss.dead)) {
        if (!this.twinAlive() && (this.deadT = (this.deadT || 0) + dt) > ((this.isRaid() && this.raid && this.raid.dieT) || (this.rule && this.rule.dieT) || 0.4)) { this.deadT = 0; for (const E of g.enemies) if (!E.dead && !E.isBoss) { E.lastHitExplosive = true; E.takeHit(1e9, E.pos, V3(0, 1, 0), false); } g.spawned = g.toSpawn; this.clear(); }
      }
    }
  }
  ceilAt(p) { const A = this.A(); return A && Math.abs(p.x - A.c[0]) < A.hx + 300 && Math.abs(p.z - A.c[1]) < A.hy + 300 ? A.H : Infinity; }   // (over ground with height, A.H is measured from its lowest)
  // Nothing leaves the room. Whatever ends up over the roof, through a wall or under the floor is put back on open
  // ground inside; a flyer is simply held under the roof.
  contain(dt) {
    this.conT = (this.conT || 0) - dt; if (this.conT > 0) return; this.conT = 0.4;
    const g = this.g, A = this.A(); if (!A) return;
    for (const E of g.enemies) {
      if (E.dead || E.remove || E.raidHeart || E.boat) continue;   // (NOTES 584) a boat comes in from beyond the edge of the map
      const top = A.H - E.half - 12;
      if (E.ai === 'Flyer' && E.pos.y > top && E.pos.y < A.H + 40) { E.pos.y = top; if (E.vel.y > 0) E.vel.y = 0; }
      const out = Math.abs(E.pos.x - A.c[0]) > A.hx - 20 || Math.abs(E.pos.z - A.c[1]) > A.hy - 20 || E.pos.y - E.half > A.H - 30 || (E.pos.y < (A.terrain ? A.terrain.H(E.pos.x, E.pos.z) - 260 : -220) && !E.burrowed);
      E.outT = out ? (E.outT || 0) + 1 : 0;
      if (E.outT < 2) continue;
      E.outT = 0; g.rescues = (g.rescues || 0) + 1;
      if (E.isBoss || !g.recycle(E)) { const at = g.findFreeLocationNear(V3(A.c[0], 0, A.c[1]), 0, Math.min(A.hx, A.hy) * 0.6); E.pos.set(at ? at.x : A.c[0], (at ? at.y : g.zoneZ(A.c[0], A.c[1])) + E.half + 4, at ? at.z : A.c[1]); E.vel.set(0, 0, 0); E.burrowed = false; E.collides = true; E.anchorAt = null; }
    }
  }
  twinAlive() { const L = this.g.enemies.filter((E) => E.isBoss && !E.dead); if (L.length && (!this.g.boss || this.g.boss.dead)) this.g.boss = L[0]; return L.length > 0; }
  enter(room) {
    const g = this.g;
    this.wipe();
    this.room = room; this.arena = this.arenaFor(room); this.flip = this.flipFor(room); this.cleared = false; this.seq++; this.rdy.clear();
    if (room === 1 && this.host) saveOrder(this.order.map((a) => (ARENAS[a] && ARENAS[a].dest ? ARENAS[a].dest.key : '')));   // the places this run went, for the next one to skip
    for (const E of g.enemies) if (!E.dead) E.remove = true;
    if (g.player.spells) g.player.spells.room();   // what the spells left lying about stays in the last room
    g.hazards.clear(); g.boss = null; g.bossSpawned = false; g.bossRound = false; this.zones = [];
    const boss = this.isBossRoom(), raidR = this.isRaid(room), n = g.net.role === 'host' ? g.net.ghosts.size : 0;
    // the horde comes in three stretches, each as deep as one of the old rooms; the raid is a step past the last of them
    this.stage = 0; this.depth = LEVELS ? this.level.power : raidR ? RAID_DEPTH : depthOf(room, 0); this.more = n;
    g.round = this.depth; g.phase = 'Round';
    this.stageBase = 0; this.stageN = raidR ? 0 : LEVELS ? STAGES * hordeOf(this.depth, n) : hordeOf(this.depth, n); this.stageT = 0;
    g.toSpawn = raidR ? 0 : LEVELS ? LEVEL_STRETCHES * this.stageN : [0, 1, 2].reduce((a, k) => a + hordeOf(depthOf(room, k), n), 0);   // a level: five stretches, each as big as a whole old room, all at the level's one power   // a boss's room has its horde first; the raid holds the raid and nothing else
    if (LEVELS && !raidR && this.depth >= 2) g.toSpawn = Math.round(LEVEL_HORDE * levelK(this.depth) * (1 + COOP * n));   // (NOTES 272) the same length every level: more enemies, let out faster (game.tickRound), not a longer fight
    { const Q = this.A() && this.A().dest; this.hk = LEVELS && !raidR && Q && Q.horde ? Q.horde : 1; g.toSpawn = Math.round(g.toSpawn * this.hk); }   // (NOTES 462) the long maps hold a quarter more, and what each is worth comes down by as much
    if (LEVELS && !raidR && this.level && this.level.n === 1) g.toSpawn = Math.ceil(g.toSpawn * 0.65);   // the first level is shorter (NOTES 141; half of it until the road was longer than the farm, NOTES 450)
    if (LEVELS && !raidR) this.stageN = g.toSpawn;
    this.ls = this.lastOn() && !raidR ? { t: 0, min: 0, cleared: false } : null; if (this.ls) this.endless = true;   // (NOTES 353) the Last Stand: always endless, no portal, the clock runs
    this.lapN = g.toSpawn; this.estage = 0; this.beats.reset(); if (raidR) this.endless = false;   // (NOTES 270) endless: the horde is let out again lap after lap   // a level is one seamless fight (NOTES 123): the whole horde is one stretch, let out steadily
    g.spawned = 0; g.killed = 0; g.hordeK = 0; g.extraK = 0; g.powerupsThisRound = 0; g.tonicsThisRound = 0; g.grenadesThisRound = 0; g.ammoThisRound = 0; g.spawnTimer = raidR ? 5 : 1.6; g.roundT = 0; g.midChest = true;
    this.bossT = raidR ? 2.2 : -1;
    const last = LEVELS ? this.depth : raidR ? RAID_DEPTH : depthOf(room, STAGES - 1);   // the crowd and the wall guns are drawn for the deepest stretch
    this.roster = this.rollRoster(last);
    // two guns for the walls, the better ones the deeper you are; and what the chest at the end will be
    const RAR = ['Common', 'Uncommon', 'Rare', 'Epic', 'Legendary'], want = (last < 6 ? [0, 1] : last < 11 ? [1, 2] : last < 16 ? [2, 3] : [3, 4]).map((k) => RAR[k]);
    const pool = DATA.weapons.map((w, i) => i).filter((i) => i > 0 && !DATA.weapons[i].cash && !DATA.weapons[i].out), pick = [];   // nothing that runs on money: there is none down here
    for (let k = 0; k < 2; k++) { const L = pool.filter((i) => !pick.includes(i) && want.includes(DATA.weapons[i].rarity)), L2 = L.length ? L : pool.filter((i) => !pick.includes(i)); pick.push(L2[randInt(0, L2.length - 1)]); }
    this.guns = pick; this.tier = Math.min(3, chestTier(last) + (boss ? 1 : 0));
    this.arrive(true);
    if (this.endless && LEVELS && !this.ls) this.open(true);   // (NOTES 270) endless: the way home is open from the start (not in the Last Stand)
    if (g.net.role === 'host' && g.player.dead) g.player.revive();
  }
  // everyone: stand at the way in, facing the room, with the room's ammo box and wall guns in place
  arrive(started) {
    const g = this.g, P = g.player, A = this.A(), S = this.S(), room = this.room;
    if (P.grappling) P.endGrapple(false);
    if (P.menu) P.closeMenu();
    { const sx = S.spawn[0] + (Math.random() - 0.5) * 300; P.pos.set(sx, 100 + (A.terrain ? A.terrain.H(sx, S.spawn[1]) : 0), S.spawn[1]); } P.vel.set(0, 0, 0); P.pitch = 0; P.yaw = S.yaw; P.invuln = Math.max(P.invuln || 0, 2.5);
    g.zones.forEach((Z, i) => { Z.unlocked = i === A.zone; });
    if (g.world.showChunk) g.world.showChunk(this.arena); g.guard.enter(this.arena, A);
    const raidRoom = this.arena === N_ROOMS + 1 || this.isRaid();
    if (this.raid && (!raidRoom || this.raid.arena !== this.arena)) { this.raid.dispose(); this.raid = null; }
    if (this.raid && !raidRoom) { this.raid.dispose(); this.raid = null; }
    if (raidRoom && !this.raid) { this.raid = new (FIGHTS[LEVELS && this.level && this.level.behemoth] || MotherMold)(g, this); this.raid.arena = this.arena; }
    if (!raidRoom) this.prizeO = null;
    const prizeRoom = raidRoom && !LEVELS;   // the cage and the machine belonged to the old run's last room
    if (prizeRoom && !this.prizeO && !this.rescued) this.prize = Meta.prizeFor(difficulty());
    if (prizeRoom && this.raid && this.prize && !this.prizeO) { const O = (this.prizeO = buildPrize(this.prize)), [px, py, pyaw] = this.raid.prizeAt || [0, -900, 0]; O.root.position.copy(this.raid.w(px, py, 0)); O.root.rotation.y = pyaw || 0; this.raid.root.add(O.root); }
    if (prizeRoom && this.prize && !this.rescued) { const P0 = this.prize, nm = Meta.prizeName(P0); g.hud.toast(P0.kind === 'gnome' ? `It holds ${nm} in a cage. Bring them home.` : P0.kind === 'machine' ? `It sits on ${nm}. Beat it and the machine is yours.` : 'It sits on a hoard of gold.', '#9affc0'); }
    if (this.sector) { this.sector.dispose(); this.sector = null; }
    if (!raidRoom && !A.noSector) this.sector = new Sector(g, this);
    if (this.rule) { this.rule.dispose(); this.rule = null; }
    g.hud.hurtWhite = 0.3; g.audio.play('S_Enter', 1);
    const boss = this.isBossRoom();
    g.banner(raidRoom && !LEVELS ? 'THE ROOT' : this.nameOf().toUpperCase(), boss || raidRoom ? lin(1, 0.25, 0.15) : lin(0.85, 0.08, 0.06), 3.2, 'round');
    g.hud.roundFlash = 1;
    if (!raidRoom && !LEVELS) g.hud.toast(`Room ${room} of ${DESTS}  -  ${this.regionOf().name}${boss ? '  -  a boss waits at the end' : ''}`, boss ? '#ff8a6a' : '#e8e0d0');
    if (!raidRoom && !A.noSector) { const St = STRAINS[g.strainNow()], c = St.glow; g.hud.toast(`${St.name} sector. ${SECTORS[g.strainNow()].tip.charAt(0).toUpperCase()}${SECTORS[g.strainNow()].tip.slice(1)}`, [((c >> 16) & 255) / 255, ((c >> 8) & 255) / 255, (c & 255) / 255]); }
    if (room === 1 && this.ls) g.hud.toast('Enemies won’t stop coming, and they keep getting stronger.', '#ffcf6a');
    else if (room === 1 && !(raidRoom && LEVELS) && !(LEVELS && !this.endless && (Meta.stat('dRooms') || 0) > 3)) g.hud.toast(LEVELS && this.endless ? 'Endless mode: enemies never stop coming and keep getting stronger. The portal home is open, so you can leave at any time.' : LEVELS ? '' : 'Clear the place. Enemies drop parts; a workbench to fit them and the way on open when it is empty.', '#ffd24d');
    this.station('AmmoCrate', S.ammo[0], S.ammo[1], S.ammoYaw, 0, -1, 'Ammo');
    for (const q of S.ammoMore || []) this.station('AmmoCrate', q[0], q[1], q[2], 0, -1, 'Ammo');   // (NOTES 455) a wide court has one on each side of it
    // (NOTES 216) a second ammo box at the far end, by the way out
    if (LEVELS && !raidRoom) g.navRebuild(P.pos);   // the walking field from where you now stand, so 'can be reached' is true of this level
    if (LEVELS && !raidRoom && S.ammo2) this.station('AmmoCrate', S.ammo2[0], S.ammo2[1], S.ammo2[2] || 0, 0, -1, 'Ammo'); else if (LEVELS && !raidRoom && S.exit) { const at = this.spotNear(S.exit[0], S.exit[1], [420, 560, 700, 320], (x, y) => -Math.hypot(x - A.c[0], y - A.c[1])); if (at && Math.hypot(at[0] - S.ammo[0], at[1] - S.ammo[1]) > 1500) this.station('AmmoCrate', at[0], at[1], Math.atan2(A.c[0] - at[0], A.c[1] - at[1]) * 180 / Math.PI, 0, -1, 'Ammo'); }
    this.nightmare = false; if (STATUES && LEVELS && this.host && this.level && !raidRoom) this.statue();   // (NOTES 216, 376) the Nightmare statue stands on every level, cleared before or not, by the way in
    if (started) { Meta.roundStarted(this.depth, g.map.id); P.onRoundStarted(this.depth); }
    P.classSpells();   // the class's spells, as its level allows (NOTES 115)
    g.navRebuild(P.pos);
    if (LEVELS && !raidRoom) { this.rule = makeRule(g, this); if (room === 1 && !this.endless && !this.ls && !(this.rule && this.rule.steps)) g.hud.toast(this.rule && this.rule.line ? this.rule.line : 'Kill every enemy to open the portal home.', '#ffd24d'); }   // (NOTES 468) what is odd about this place; one told in steps has them in the panel   // (NOTES 377) built last: it stands its things on ground that is clear. What it is shows at the top right (rule.panel)
    if (g.onArrive) g.onArrive();   // (NOTES 534) the loading screen (main.js loadLevel)
  }
  // a boss room's horde is done: after a breath, its boss comes (game.endRound calls this until it has)
  hordeDone() {
    const g = this.g; if (g.bossSpawned || this.bossT >= 0 || this.isRaid()) return;
    this.bossT = 2.6; g.banner('BOSS INCOMING', lin(1, 0.25, 0.15), 2.4); g.audio.play('S_Phase', 0.7);
  }
  spawnBoss() {
    const g = this.g, A = this.A(), bi = this.bossPick[Math.max(0, BOSS_ROOMS.indexOf(this.room))], B = DATA.bosses[bi];
    // somewhere open, away from the way in, in the room it was fought in
    const way = this.rule && this.rule.bossIn && this.rule.bossIn();   // (NOTES 448) a boss with a door of its own to come in by
    const c0 = A.bossAt ? V3(A.c[0] + A.bossAt[0], 0, A.c[1] + A.bossAt[1]) : V3(A.c[0], 0, A.c[1] + this.flip * A.hy * 0.3), f = g.findFreeLocationNear(c0, 0, A.bossAt ? 900 : Math.min(A.hx, A.hy) * 0.5) || c0, at = way || V3(f.x, (f.y || 0) + 260, f.z);
    g.bossSpawned = true;
    // a boss is a fight, not a speed bump: deeper ones carry more, and each extra player adds most of another one
    const hpK = BOSS_HP[(B.tier || 1) - 1] || BOSS_HP[0], more = g.net.role === 'host' ? g.net.ghosts.size : 0;   // (NOTES 211) a full boss more for every extra player (was +60% each)
    g.boss = g.spawnEnemy(B.minion, at, false, bi, 1, hpK * (1 + 1.0 * more), 0, false);
    if (g.boss) g.boss.hpMul = hpK * (1 + 1.0 * more);
    if (g.boss && B.own) { const E = g.boss; if (way) { E.emerge = 0; E.pos.y = way.y + E.half; } { const L = (this.rule && this.rule.enterL) || 0; E.enterT = 3.6 + L; E.bossTimer = 3.8 + L; E.enterL = 3.5 + L; } }   /* (NOTES 594) enterL: a longer way in */
    if (B.mech === 'twin') { const T = g.spawnEnemy(B.minion, at.clone().add(V3(500, 0, 0)), false, bi, 1, hpK * 0.72 * (1 + 1.0 * more), 0, false); T.twin = g.boss; g.boss.twin = T; }
    // the entrance: the room holds its breath, the name goes up big, then it comes for you
    g.hitstop = Math.max(g.hitstop || 0, 0.45); g.shakeAt(at, 1400); if (!(this.rule && this.rule.perch)) g.fx.flash(at, [1, 0.3, 0.2], 900, 0.6, true);   /* (NOTES 577) not where nobody stands yet: he howls from his perch first */
    g.audio.play('S_BossRoar', 1, 0.8); g.audio.play('S_Phase', 0.8);
  }
  // (NOTES 472) a place may ask for the way out to wait for something (a train that has yet to stop): holdOpen() says what for
  openSoon() { const R = this.rule; if (R && R.holdOpen && R.holdOpen()) { this.heldOpen = this.room; return; } this.heldOpen = 0; this.open(); }
  // the room is empty: the bench and the chest come up, and the way on opens
  clear() {
    const g = this.g;
    if (this.cleared) return;
    this.cleared = true; g.phase = 'Intermission'; g.phaseTimer = 0; this.seq++; this.zones = [];
    g.player.onRoundEnded(this.depth); if (g.player.onRoomClear) g.player.onRoomClear(); Meta.bump('dRooms');
    this.progress(); this.spoils();
    if (!LEVELS && this.room >= ROOMS) { this.reward(); g.levelComplete(); return; }
    if (LEVELS && this.nightmare) { Meta.bump('nmLvClears'); Meta.best('nmBest', this.level.n); }   // a Nightmare clear (NOTES 149)
    if (LEVELS && this.host) {   // the next level opens, and maybe a station in the town
      const opened = (this.opened = Meta.clearLevel(this.level.n));
      g.hud.toast(`${this.nextWord()}${(this.rule && this.rule.holdOpen && this.rule.holdOpen()) || 'The portal home is open.'}`, '#ffd24d');
      if (opened.length) g.hud.toast(opened.length > 1 ? 'Something new is waiting for you in town.' : 'Someone new is waiting for you in town.', '#ffd98a');   // (NOTES 407) and there it gets a moment of its own
    }
    this.openSoon();
    g.banner(`${this.nameOf().toUpperCase()} IS CLEAR`, this.isBossRoom() ? lin(1, 0.75, 0.2) : [0.95, 0.95, 0.92], 3);
  }
  // ---- the three stretches of a room's horde. The next is let out as soon as the last of this one is out (no lull):
  // the round number (what everything scales by) steps one deeper, and the per-round caps on drops start again, so a
  // room pays and hurts like the three old rooms it stands for.
  stageTick(dt) {
    const g = this.g; if (this.room >= ROOMS || this.isRaid() || this.cleared) return;
    this.stageT += dt;
    if (this.ls) this.lsTick(dt);
    if (LEVELS && this.endless) {   // (NOTES 270) endless: the horde never runs out; every fifth of a lap is a stretch, every lap a step stronger
      if (g.spawned >= g.toSpawn - 6) { g.toSpawn += this.lapN; this.stageN += this.lapN; }
      const s = Math.floor(LEVEL_STRETCHES * g.spawned / Math.max(1, this.lapN)); if (s <= this.estage) return;
      this.estage = s; this.stage = Math.min(LEVEL_STRETCHES - 1, s); Meta.best('endlessBest', s + 1); if (!this.ls) this.beats.endlessStretch(s);   // (NOTES 286, 413) the level's set piece now and then
      g.powerupsThisRound = 0; g.tonicsThisRound = 0; g.grenadesThisRound = 0; g.ammoThisRound = 0;
      { const P = g.player; if (!P.dead) { P.onRoundEnded(this.depth, true); P.onRoundStarted(this.depth, true); P.classSpells(); } }
      if (this.host && this.level && this.level.n >= 2 && !this.ls) this.champion();
      if (s % LEVEL_STRETCHES === 0 && !this.ls) { const d = Math.min(this.level.power + 10, this.depth + 1); if (d > this.depth) { this.depth = d; g.round = d; g.hud.toast(`Enemies got stronger: power ${d}`, '#d8b8ff'); } }
      return;
    }
    if (LEVELS) {   // a level: one seamless fight. Every fifth of the horde let out counts toward the class's level and
      // refreshes the per-round drop caps, quietly (NOTES 123)
      const k = Math.min(LEVEL_STRETCHES - 1, Math.floor(LEVEL_STRETCHES * g.spawned / Math.max(1, g.toSpawn)));
      if (k <= this.stage) return;
      this.stage = k;
      g.powerupsThisRound = 0; g.tonicsThisRound = 0; g.grenadesThisRound = 0; g.ammoThisRound = 0;
      { const P = g.player; if (!P.dead) { P.onRoundEnded(this.depth, true); P.onRoundStarted(this.depth, true); P.classSpells(); } }
      if (this.host && this.level && this.level.n >= 2) this.champion();   // each new stretch from level 2: a champion comes with it (NOTES 147)
      return;
    }
    if (this.stage >= STAGES - 1 || g.spawned < this.stageBase + this.stageN) return;
    this.stageBase += this.stageN; this.stage++; this.stageT = 0;
    this.stepDeeper(depthOf(this.room, this.stage));
    this.stageN = hordeOf(this.depth, this.more || 0);
  }
  // a champion: the heaviest kind in the level's crowd as an elite, a third as big again, with two affixes and one and a half
  // times an elite's health. It walks in with the horde; nothing announces it but its size and its aura.
  // (NOTES 353) the Last Stand. The clock runs while the fight is on (the host's, sent to everyone). Each whole minute the
  // horde steps one power stronger (no cap) and comes a little thicker (capK). Five minutes counts as clearing the level.
  lastOn() { return !!(LEVELS && this.level && this.level.last); }
  lsTick(dt) {
    const g = this.g, LS = this.ls; if (g.phase !== 'Round' || g.phase === 'GameOver') return;
    LS.t += dt;
    const m = Math.floor(LS.t / LS_STEP);   // (NOTES 359) a step every 46 s, 30% quicker than a minute: health, damage and how many come at once all rise with it
    while (LS.min < m) { LS.min++; const d = this.level.power + lsPower(LS.min); this.depth = d; g.round = d;
      g.hud.toast(`Enemies got stronger: power ${d}`, '#ffcf6a'); g.audio.play('S_Phase', 0.6, 0.9); }
    if (!LS.cleared && LS.t >= 300) { LS.cleared = true; Meta.clearLevel(this.level.n); g.hud.toast('Five minutes! Level cleared. From now on enemies get stronger faster and faster.', '#9affc0'); }
  }
  champion() {
    const g = this.g, R = this.roster, E = DATA.enemies; if (!R) return;
    const L = (R.h || []).concat(R.m || [], R.o, R.f).filter((i) => E[i] && !E[i].boss && E[i].ai !== 'Gilded' && E[i].ai !== 'Flyer');
    const i = L.find((j) => HEAVY.includes(E[j].ai)) ?? L[0]; if (i === undefined) return;
    const loc = g.pickSpawn(false); if (!loc) return;
    const pool = [AFFIX.Armored, AFFIX.Shielded, AFFIX.Vampiric, AFFIX.Hasted, AFFIX.Blazing, AFFIX.Frozen, AFFIX.Volatile], a = pool.splice(randInt(0, pool.length - 1), 1)[0], b = pool[randInt(0, pool.length - 1)];
    const C = g.spawnEnemy(i, loc, true, -1, 1.3, 1.5, (1 << a) | (1 << b), false); if (C) { C.champion = true; C.money *= 2; }
  }
  // The Nightmare statue: a stone gnome on a plinth near where you come in, on a level you have cleared before. Wake it
  // (E) and the level turns to its Nightmare: twice as many out at once, let out twice as fast (game.js spawn pacing).
  // open, reachable ground: is the map point (x, y) clear for a cell around, and can the horde's walking field get to it
  openAt(x, y) { const g = this.g, p = V(x, y, 0).to3(), [ix, iy] = g.cellOf(p.x, p.z); for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) if (!g.navFree(ix + a, iy + b)) return false; return !g.navDist || g.navDist[iy * g.navW + ix] < 1e8; }
  // a clear spot on a ring about a point: the best by `score` of those tried
  spotNear(x, y, radii, score) { let best = null, bs = -Infinity; for (const r of radii) for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6, px = x + Math.cos(a) * r, py = y + Math.sin(a) * r; if (!this.openAt(px, py)) continue; const sc = score(px, py) - r * 0.2; if (sc > bs) { bs = sc; best = [px, py]; } } return best; }
  // a random clear spot in the level, away from the way in, the way out and the ammo box
  spotRandom() { const A = this.A(), S = this.S(); for (let t = 0; t < 200; t++) { const x = A.c[0] + (Math.random() * 2 - 1) * (A.hx - 500), y = A.c[1] + (Math.random() * 2 - 1) * (A.hy - 500);
    if (Math.hypot(x - S.spawn[0], y - S.spawn[1]) < 900 || Math.hypot(x - S.exit[0], y - S.exit[1]) < 800 || Math.hypot(x - S.ammo[0], y - S.ammo[1]) < 500) continue; if (this.openAt(x, y)) return [x, y]; } return null; }
  statue() {
    const g = this.g, P = g.player, f = P.forward(), rx = -f.z, rz = f.x; let x = P.pos.x + f.x * 260 + rx * 380, y = P.pos.z + f.z * 260 + rz * 380;
    // (NOTES 376) beside the way in again, where you see it first and need not go looking: ahead of you and off to one side
    { const S = this.S(), r = this.spotNear(S.spawn[0], S.spawn[1], [520, 640, 760, 420, 900], (px, py) => { const dx = px - P.pos.x, dz = py - P.pos.z, d = Math.hypot(dx, dz) || 1, c = (dx * f.x + dz * f.z) / d; return -Math.abs(c - 0.72) * 900 - (Math.hypot(px - S.ammo[0], py - S.ammo[1]) < 420 ? 2000 : 0); }) || this.spotRandom(); if (r) { const p = V(r[0], r[1], 0).to3(); x = p.x; y = p.z; } }
    const gz = g.zoneZ(x, y), I = new Interactable(g, 'Quest', V(x, y, gz), 0, 0, -1, '', V(100, 100, 100)); I.useRadius = 230;
    const C = (h) => new THREE.Color(h), STONE = C(0x8a8494), DARK = C(0x55505e), MOSS = C(0x5a7a3a), GLOW = C(0x9a70ff);
    const G = new THREE.Group(); G.rotation.y = Math.atan2(P.pos.x - x, P.pos.z - y); I.group.add(G);
    I.part(G, 0, V(0, 0, 22), V(150, 150, 44), DARK); I.part(G, 0, V(0, 0, 54), V(124, 124, 20), STONE); I.part(G, 0, V(0, 0, 47), V(156, 156, 6), MOSS);
    // the gnome on it: your own gnome, built as you look and turned to stone, half as big again (character.js)
    { const c3 = buildCharacter(Meta.look(), { hands: ['rest', 'rest'] }); animateCharacter(c3, 0, 0, { preview: true, rest: true }); const stone = (this.stoneM = toonMaterial({ color: 0x8a8494 }));
      c3.traverse((o) => { if (o.isMesh) { o.material = stone; o.castShadow = false; } }); c3.scale.setScalar(1.55); c3.position.y = 64; const st = new THREE.Group(); st.add(c3); bakeStatic(st, { thin: 1, material: (m) => { this.stoneM = m; } }); G.add(st); }
    const ring = I.part(G, 8, V(0, 0, 6), V(230, 230, 8), GLOW, null, 1.5);
    { const b = new THREE.Box3(); b.expandByPoint(V(x - 80, y - 80, gz).to3()); b.expandByPoint(V(x + 80, y + 80, gz + 300).to3()); I.solids = [g.phys.addDoor(b)]; }
    I.q = { usable: () => !this.nightmare && !this.cleared && this.host, prompt: () => '[F] Wake the Nightmare\nTwice as many enemies at once.',
      use: () => { if (this.nightmare) return; this.nightmare = true; const red = lin(1, 0.18, 0.12); ring.material = ring.material.clone(); ring.material.uniforms.uColor.value.set(0xff3020); if (this.stoneM) this.stoneM.uniforms.uColor.value.setRGB(0.95, 0.42, 0.42);   // the stone darkens to the colour of old blood
        g.banner('NIGHTMARE', red, 2.6); g.fx.flash(I.pos.clone().add(new THREE.Vector3(0, 200, 0)), red, 420, 0.6, true); g.fx.ring(I.pos.clone().add(new THREE.Vector3(0, 6, 0)), 520, red, 0.6); g.audio.play('S_BossRoar', 0.8, 0.7); P.addShake(0.6); } };
    g.scene.add(I.group); g.interactables.push(I); this.things.push(I); this.statueI = I;
  }
  stepDeeper(depth) {
    const g = this.g, P = g.player;
    if (!P.dead) P.onRoundEnded(this.depth, true);   // the stretch just finished is written down at its own depth
    this.depth = depth; g.round = depth;
    g.powerupsThisRound = 0; g.tonicsThisRound = 0; g.grenadesThisRound = 0; g.ammoThisRound = 0;
    if (!P.dead) P.onRoundStarted(depth, true);
    if (this.host) Meta.bump('dRooms');
    Meta.roundStarted(depth, g.map.id);
    g.hud.toast(this.stage >= STAGES - 1 ? 'Final wave!' : 'Next wave! These enemies are stronger.', '#ffb05a');
  }
  // how many of the room's horde may be out by now: a fifth of the stretch at once, the rest evenly over its length
  // how many may be out at once, as a share of the usual: a level lets out more with each stretch
  capK() { return (LEVELS ? 1 + 0.8 * Math.min(1, this.g.spawned / Math.max(1, this.g.toSpawn)) : 1) * (this.nightmare ? 2 : 1) * (this.rule ? this.rule.capK() : 1) * (this.ls ? 1 + 0.08 * Math.min(25, this.ls.min) : 1); }   // (NOTES 353, 359) the Last Stand: 8% thicker each step, up to three times (the game's own ceiling of 320 at once still holds)   // the Nightmare: twice as many at once   // a level: more at once as it goes on, smoothly
  allowed(span) { const sp = (LEVELS ? span * LEVEL_STRETCHES : span) / (this.nightmare ? 2 : 1) * (1 + 0.2 * COOP * (this.more || 0)); return this.stageBase + Math.ceil(this.stageN * Math.min(1, 0.04 + 0.96 * this.stageT / sp)); }   // co-op (NOTES 151, 502): COOP more enemies a teammate, let out over a fifth of that longer, with as much more room and a spawn timer to match
  next() { if (this.host && (this.cleared || this.endless) && this.room < ROOMS) { if (LEVELS) { this.done = true; this.seq++; this.reward(); this.g.levelComplete(); return; } this.enter(this.room + 1); } }   // a level: the way on is the way home
  // the way on opens when everyone still standing has put a hand to it
  need() { const g = this.g; return (g.player.dead ? [] : ['host']).concat([...g.net.ghosts.entries()].filter(([, G]) => !G.dead).map(([k]) => k)); }
  recheck() { if (this.rdy && this.rdy.size && this.host && (this.cleared || this.endless)) { const N = this.need(); if (N.length && N.every((k) => this.rdy.has(k))) this.next(); } }   // (NOTES 296) someone left: the rest may be all there
  ready(id) {
    if (!this.host || !(this.cleared || this.endless) || this.room >= ROOMS) return;
    this.rdy.add(id); const N = this.need(), n = N.filter((k) => this.rdy.has(k)).length;
    if (n >= N.length) { this.next(); return; }
    this.g.hud.toast(`${n} of ${N.length} at the door  -  everyone has to press it`, '#ffcd5a'); this.g.audio.play('S_Door', 0.5, 1.4);
  }

  // ------------------------------------------------------------------ what stands in a room (built by everyone)
  station(type, x, y, yaw, cost, weapon, label, z = this.g.groundZ(x, y)) { const W = this.g.world; W.rt = true; let I; try { I = W.Station(type, V(x, y, z), yaw, cost, weapon, label); } finally { W.rt = false; } I.descent = true; this.things.push(I); return I; }
  open(onlyPortal = false) {   // (NOTES 270) onlyPortal: just the way home (an endless level opens it at the start)
    const g = this.g, S = this.S(), nxt = this.room + 1, boss = this.isBossRoom(nxt) || nxt >= ROOMS, col = boss ? 0xff5a4a : 0xffcd5a, hex = boss ? '#ff5a4a' : '#ffcd5a';
    if (!onlyPortal) {
    if (!LEVELS) { const B = this.station('HighRoller', S.bench[0], S.bench[1], S.benchYaw, 0, -1, 'Workbench'); B.makeSolid(-12, 140, -185, 185, 0, 170); }   // a level has no workbench (NOTES 143)
    { const P = g.player; P.fortuneUsed = {}; }   // the Fortune Teller rerolls each buff once a room
    // the Mystery Box comes up after every room, with one free roll
    if (FEAT.mysteryBox) { g.player.boxRolls = 1; g.box = this.station('MysteryBox', S.box[0], S.box[1], S.chestYaw, 0, -1, 'Mystery Box'); }
    // the chest: three spells to choose from, one to take (each player has their own pick); it looks richer deeper down.
    // With Infection on, the spells come from its levels instead (player.openMutation) and there is no chest.
    if (S.chest && !INFECTION && FEAT.buffChests) {
      // a destination keeps its chest spot where the mystery box now stands: the chest goes beside the box, toward the bench
      let [cx, cy] = S.chest; if (S.box && S.bench && Math.hypot(cx - S.box[0], cy - S.box[1]) < 150) { const dx = S.bench[0] - S.box[0], dy = S.bench[1] - S.box[1], L = Math.hypot(dx, dy) || 1; cx = S.box[0] + dx / L * 300; cy = S.box[1] + dy / L * 300; }
      const C = this.station('Chest', cx, cy, S.chestYaw || 0, 0, [0, 1, 1, 2, 3][Math.max(0, Math.min(4, this.room - 1))], 'Chest'); C.spells = true; C.free = true; C.keep = true; this.chestAt = [cx, cy];
    }
    // the Compressor stands by the workbench after every room
    if (!LEVELS && machine('compressor')) {   // a level has no Compressor (NOTES 148)
      const a = (S.benchYaw * Math.PI) / 180, side = (k) => [S.bench[0] - Math.sin(a) * 470 * k, S.bench[1] + Math.cos(a) * 470 * k], far = (q) => Math.min(...[S.box, S.chest, S.exit].filter(Boolean).map((o) => Math.hypot(o[0] - q[0], o[1] - q[1])));
      const at = S.press || (far(side(1)) >= far(side(-1)) ? side(1) : side(-1));   // a destination says where it goes
      const C = this.station('Compressor', at[0], at[1], S.press && S.pressYaw !== undefined ? S.pressYaw : S.benchYaw, 0, -1, 'Compressor'); C.makeSolid(0, 150, -160, 160, 0, 470);
    }
    }
    const [x, y] = S.exit, ez = g.groundZ(x, y);
    const I = new Interactable(g, 'Quest', V(x, y, ez), 0, 0, -1, '', V(100, 100, 100));
    I.useRadius = 260; const f = this.flip;
    buildPortal(I, f, col, boss);
    // its pillars and crown are solid (and so something to grapple to); the room's own doorway behind it is hidden
    { const solid = (x0, x1, y0, y1, z0, z1) => { const b = new THREE.Box3(); for (let k = 0; k < 8; k++) b.expandByPoint(V(x + ((k & 1) ? x1 : x0), y + f * ((k & 2) ? y1 : y0), ez + ((k & 4) ? z1 : z0)).to3()); return g.phys.addDoor(b); };
      I.solids = [solid(-PW - 96, -PW - 2, PORTAL_Y - 48, PORTAL_Y + 48, 0, PSPRING + 20), solid(PW + 2, PW + 96, PORTAL_Y - 48, PORTAL_Y + 48, 0, PSPRING + 20), solid(-PW - 100, PW + 100, PORTAL_Y - 48, PORTAL_Y + 48, PSPRING + PW - 20, PSPRING + PW + 110)]; }
    const where = LEVELS ? 'THIMBLEWICK' : nxt >= ROOMS ? 'THE ROOT' : this.nameOf(nxt).toUpperCase();   // a level's portal goes home, and says only that
    I.text(null, V(0, f * 20, 900), S.textYaw, 96, where, hex); if (!LEVELS) I.text(null, V(0, f * 20, 840), S.textYaw, 40, nxt >= ROOMS ? 'where the Blight comes up' : `room ${nxt} of ${DESTS}  -  ${this.regionOf(nxt).name}${this.isBossRoom(nxt) ? '  -  a boss waits there' : ''}`, '#e8e0d0');
    I.q = { usable: () => this.cleared || this.endless, prompt: () => `${LEVELS ? '[F] Go home to Thimblewick' : `[F] Go on to ${nxt >= ROOMS ? 'the Root' : this.nameOf(nxt)}\nFit your parts at the bench first: it stays here.`}${g.net.active ? `\nEveryone has to press it  (${this.rdyN[0]} of ${this.rdyN[1]} ready)` : ''}`,
      use: () => { if (this.host) this.ready('host'); else { g.net.emit('door', { g: 0 }); g.hud.toast('You’re ready. Waiting for the others.', '#ffcd5a'); } } };
    g.scene.add(I.group); g.interactables.push(I); this.gates.push(I);
    g.fx.ring(V3(x, ez + 6, y), 300, lin(1, 0.8, 0.35), 0.5); if (!LEVELS) { const ba = (S.benchYaw * Math.PI) / 180; g.fx.ring(V3(S.bench[0] + Math.cos(ba) * 120, 6, S.bench[1] + Math.sin(ba) * 120), 260, lin(0.4, 0.9, 1), 0.5); } { const ch = this.chestAt || S.chest; if (ch) g.fx.ring(V3(ch[0], 6, ch[1]), 260, lin(1, 0.85, 0.4), 0.5); }
    g.audio.play('S_Clear', LEVELS ? 0.5 : 0.9);
  }
  wipe() {
    const g = this.g;
    for (const I of this.gates.concat(this.things)) { I.remove = true; I.enabled = false; if (I.solid) I.solid.enabled = false; for (const b of I.solids || []) b.enabled = false; }
    if (g.box && g.box.descent) g.box = null;
    this.gates = []; this.things = [];
  }
  // ---- flat pools of light or water that a boss lays over the floor (the Toad's mire, the Nameless's one lit patch)
  zone(x, z, r, col, y, op, life) { this.zones.push([Math.round(x), Math.round(z), Math.round(r), col, y, op, life]); }
  tickFx(dt) {
    const g = this.g, t = g.time;
    for (const I of this.gates) tickPortal(I, g, dt);
    if (this.host) { for (const Z of this.zones) Z[6] -= dt; this.zones = this.zones.filter((Z) => Z[6] > 0); }
    const key = this.zones.map((Z) => Z.slice(0, 4).join(',')).join('|');
    if (key !== this.zkey) {
      this.zkey = key; for (const m of this.zmesh || []) { g.scene.remove(m); m.geometry.dispose(); m.material.dispose(); }
      this.zmesh = this.zones.map((Z) => { const m = new THREE.Mesh(new THREE.CircleGeometry(Z[2], 48), new THREE.MeshBasicMaterial({ color: Z[3], transparent: true, opacity: Z[5], depthWrite: false, fog: false })); m.rotation.x = -Math.PI / 2; m.position.set(Z[0], Z[4], Z[1]); m.renderOrder = 2; g.scene.add(m); return m; });
    }
    (this.zmesh || []).forEach((m, i) => { const Z = this.zones[i]; if (Z) m.material.opacity = Z[5] * (0.85 + 0.15 * Math.sin(t * 4 + i)) * Math.min(1, Math.max(0.15, Z[6] * 2)); });
  }

  // ------------------------------------------------------------------ what comes up in a room
  // Each room draws its own handful from everything in the bestiary: two or three kinds of the common run, and more
  // of the strange ones the deeper it is. No two rooms have quite the same crowd.
  rollRoster(room) {
    const E = DATA.enemies, fodder = [], odd = [];
    E.forEach((D, i) => { if (D.boss || D.ai === 'Gilded') return; const cap = room * 1.25 + 1; if (D.minRound > cap) return; (['Walker', 'Runner', 'Crawler'].includes(D.ai) ? fodder : odd).push(i); });
    // one entry per kind of creature (several maps' entries share a creature): never two of the same in one room's crowd
    const take = (L, n, used = new Set()) => { const out = []; L = L.slice(); while (out.length < n && L.length) { const i = L.splice(randInt(0, L.length - 1), 1)[0], k = E[i].model || E[i].art; if (used.has(k)) continue; used.add(k); out.push(i); } return out; };
    const seen = new Set(), R0 = take(fodder, room < 4 ? 2 : 3, seen), R1 = take(odd, Math.min(5, 1 + Math.floor(room / 3)), seen);
    // a level (NOTES 147): small, ordinary and heavy kinds in every crowd, so it is never all one-shot fodder: one or two
    // small kinds, one or two ordinary ones (the Rotcap is always one that can come), and a heavy one from level 2
    if (LEVELS) {
      // each region of the valley has its own creatures (content.json region, NOTES 152): none come before their region,
      // one more is met at each level of it (minRound is that level), and a level's crowd takes one of its own region's
      // kinds first in each group it has one for
      // (NOTES 569) beyond the valley a level says who lives in it (dest.js cast: small, ordinary, heavy, and the one with the sack); nobody from the valley comes along. (NOTES 584) f, who flies, comes among the small ones, as in the valley: nobody asked for f, and the gliders of chapter 6 never came (few: only half as many of them; two or three in the air at a time are enough)
      { const A = this.A && this.A(), K = A && A.dest && A.dest.cast; if (K) { const at = (L) => (L || []).map((n) => E.findIndex((D) => D.folk && D.model === n)).filter((i) => i >= 0), g = at(K.gold); return { lv: true, s: [...at(K.s), ...(K.few ? at(K.s) : []), ...at(K.f)], m: at(K.m), h: at(K.h), hv: K.hv, cap: K.cap, f: [], o: [], gold: g.length ? g[0] : -1 }; } }
      const reg = (this.level && this.level.region) || 0, ok = (D) => (D.region || 0) <= reg && (!D.region || D.minRound <= room);
      const cap = room * 1.25 + 1, SMALL = ['Runner', 'Crawler', 'Flyer'], MID = ['Walker', 'Spitter', 'Leaper', 'Screamer', 'Priest'], of = (A, c) => E.map((D, i) => (!D.boss && A.includes(D.ai) && ok(D) && (D.region ? true : D.minRound <= c) ? i : -1)).filter((i) => i >= 0);
      const native = (L, n, used) => { const N = L.filter((i) => (E[i].region || 0) === reg && reg > 0), a = N.length ? take(N, 1, used) : []; return a.concat(take(L.filter((i) => !a.includes(i)), n - a.length, used)); };
      const used = new Set(), sm = native(of(SMALL, cap), room < 5 ? 1 : 2, used), md = native(of(MID, cap + 1), room < 4 ? 1 : 2, used), hv = room >= 2 ? native(of(HEAVY, cap + 4), 1, used) : [];
      const gilded = E.map((D, i) => (D.ai === 'Gilded' && !D.folk ? i : -1)).filter((i) => i >= 0);
      return { lv: true, s: sm, m: md, h: hv, f: [], o: [], gold: gilded.length ? gilded[randInt(0, gilded.length - 1)] : -1 };
    }
    // a level from 2 on always has one heavy kind in its crowd (NOTES 147), drawn from a little deeper than its power allows
    const heavy = []; if (LEVELS && room >= 2) { const H = []; E.forEach((D, i) => { if (!D.boss && HEAVY.includes(D.ai) && D.minRound <= room * 1.25 + 4 && !R1.some((j) => E[j].ai === D.ai)) H.push(i); }); heavy.push(...take(H, 1, seen)); }
    const gilded = E.map((D, i) => (D.ai === 'Gilded' ? i : -1)).filter((i) => i >= 0);
    return { h: heavy, f: R0, o: R1, gold: gilded.length ? gilded[randInt(0, gilded.length - 1)] : -1 };
  }
  // (NOTES 603) how many may be in the air at once: 3 where few are out, 10 where there are hundreds, and 30% more for every friend
  flyMost() { return Math.round(Math.max(3, Math.min(10, this.g.capNow() * 0.05)) * (1 + 0.3 * (this.more || 0))); }
  pick() { const Ru = this.rule, E = DATA.enemies; let i = this.pick0(), full = null; const no = (j) => { const D = E[j]; if (!D) return false; if (Ru && Ru.bars && Ru.bars(D)) return true; if (D.ai !== 'Flyer') return false; if (full === null) { let n = 0; for (const Q of this.g.enemies) if (!Q.dead && Q.ai === 'Flyer') n++; full = n >= this.flyMost(); } return full; }; for (let k = 0; k < 16 && no(i); k++) i = this.pick0(); return i; }   // (NOTES 458) kinds that have no business here: nothing digs through a deck
  pick0() {
    const Rr = this.roster, E = DATA.enemies; if (!Rr) return 0;
    if (Rr.gold >= 0 && Math.random() < 0.012) return Rr.gold;
    if (Rr.lv) {   // a level: about half small, two fifths ordinary, the rest heavy (more heavy the deeper)
      const hv = !Rr.h.length ? 0 : Rr.hv || Math.min(0.22, 0.08 + 0.008 * this.depth), r = Math.random(), G = r < hv ? Rr.h : r < hv + 0.42 ? Rr.m : Rr.s, L = G.length ? G : Rr.m.length ? Rr.m : Rr.s;
      const i = L[randInt(0, L.length - 1)], c = Rr.cap && Rr.cap[E[i].model]; if (c && Rr.m.length) { let n = 0; for (const Q of this.g.enemies) if (!Q.dead && Q.def === E[i]) n++; if (n >= c * (1 + 0.3 * (this.more || 0))) { const F = [...Rr.m, ...Rr.s].filter((j) => !Rr.cap[E[j].model]), M_ = F.length ? F : Rr.m; return M_[randInt(0, M_.length - 1)]; } }   /* (NOTES 569) never too many of the kind that pile up: the slow and the far. (NOTES 579: somebody else comes instead; it was one of the same list again, so there could be forty witches) */
      return i;
    }
    const L = Rr.f.map((i) => [i, Math.max(3, E[i].weight) * 1.6]).concat(Rr.o.map((i) => [i, Math.max(0.6, E[i].weight)]), (Rr.h || []).map((i) => [i, 0.5 + 0.05 * this.depth]));
    let tot = 0; for (const l of L) tot += l[1];
    let r = Math.random() * tot; for (const l of L) { r -= l[1]; if (r <= 0) return l[0]; }
    return L[0][0];
  }
  // half a per cent of everything that dies leaves a buff; the deeper the room, the better it tends to be
  // One in a hundred of everything that dies leaves a buff. What it can be depends on what died: the common run leave
  // common and uncommon ones, the stranger kinds up to rare, and an elite up to epic.
  dropBuff(E, at) {
    if (LEVELS) return;   // the old gun parts are gone from the level game (NOTES 127): spores and mods drop instead
    if (E.splitChild || E.noLoot || E.ai === 'Totem') return;
    const P = this.g.player;
    const pick = (q) => rollPart(P, q);   // cores.js: a part, rarer (so starting at a higher level) from tougher enemies
    const drop = (cap, off = 0) => this.g.pickups.spawn('Buff', at.clone().add(V3(Math.cos(off) * (off ? 90 : 0), 0, Math.sin(off) * (off ? 90 : 0)).add(V3(0, 0, 60))), pick(cap));
    // a boss leaves one good one and sometimes a second, an elite leaves one about a quarter of the time, and the rank and
    // file leave them rarely (the odds thin as the rooms fill up). Parts level from kills now, so fewer of them drop:
    // a little under half what they did.
    if (E.isBoss) { drop(3, 0.5); if (Math.random() < 0.2) drop(3, 2.6); for (let k = 0; k < mutBoon('bossPart'); k++) drop(3, 4.4 + k); return; }
    const plain = ['Walker', 'Runner', 'Crawler'].includes(E.ai);
    const odds = mutBoon('parts') * 0.5 * 0.45 * (E.elite ? 0.6 : Math.max(0.045, 0.1 - this.depth * 0.003) * (plain ? 1 : 1.5)) * (1 + Math.max(0, P.stat('LuckFind')));
    if (Math.random() >= odds) return;
    drop(E.elite ? 2 : plain ? 0 : 1);
  }

  // ------------------------------------------------------------------ what going down earns
  // every room cleared is written down
  progress() {
    Meta.best('dRoom', this.room);
  }
  // The run is won. The gun that did the most of it is marked for this difficulty, if it has not been already; if it
  // has, the mark goes to the next gun down that pulled its weight (a tenth of the run or more).
  // (NOTES 328) a Behemoth's spoils, to every player who was there: a heap of spores (twice as many the first time you
  // beat that one), two mods, and a keystone you do not have yet (or more spores if you have them all)
  spoils() {
    if (!(LEVELS && this.level && this.level.behemoth && !this.endless) || this.spoilsGot) return; this.spoilsGot = true;
    const g = this.g, key = this.level.behemoth, first = !(Meta.stat('beh_' + key) > 0), cls = g.player.cls ? g.player.cls.id : '';
    let sp = 900 + 70 * (this.level.power || 1); if (first) sp *= 2;   // (NOTES 362) was 3000 + 200 a power: a first kill paid about ten levels, a repeat four
    const pool = dropPool(cls, this.level.region), mods = [0, 1].map(() => pool[Math.floor(Math.random() * pool.length)]).filter(Boolean).map((m) => m.id);
    const keys = KEY_MODS.filter((m) => !Meta.modLevel(m.id)), kid = keys.length ? keys[Math.floor(Math.random() * keys.length)].id : null; if (!kid) sp += 600;
    Meta.addSpores(sp); for (const id of mods) Meta.giveMod(id); if (kid) Meta.giveMod(kid); Meta.bump('beh_' + key); Meta.bump('behemoths'); Meta.save();
    if (Meta.practice && Meta.practice()) return;
    const names = mods.concat(kid ? [kid] : []).map((id) => (modOf(id) || {}).name).filter(Boolean);
    g.banner(first ? 'BEHEMOTH DEFEATED  -  FIRST TIME' : 'BEHEMOTH SLAIN', lin(1, 0.75, 0.25), 4);
    g.hud.toast(`Spoils: ${sp.toLocaleString()} spores${first ? ' (doubled for your first win)' : ''}`, '#ffd24d');
    if (names.length) g.hud.toast(`Spoils: ${names.join(', ')}${kid ? ' (keystone)' : ''}`, '#8affc1');
    this.spoilsOut = { sp, mods: names, first };
  }
  reward() {
    if (this.result) return;
    const P = this.g.player, df = difficulty(), R = P.runDmg || {}, tot = Object.values(R).reduce((a, b) => a + b, 0) || 1;
    if (!this.endless) { Meta.bump('dWins'); Meta.best('dDiff', df + 1); Meta.best('dRoom', DESTS); }
    const L = Object.keys(R).map(Number).sort((a, b) => R[b] - R[a]).map((i) => ({ i, name: DATA.weapons[i].name, share: R[i] / tot }));
    const res = this.result = { top: L.slice(0, 3), diff: DIFFS[df].name, asc: null, level: 0, already: false };
    const W = LEVELS ? null : L.find((q) => q.share >= 0.1 && !Meta.ascHas(q.name, df));   // (NOTES 283) no ascension points in the level game: nothing spends them
    if (W) { res.ap = Meta.ascend(W.name, df); res.asc = W.name; res.level = Meta.asc(W.name); }
    else if (L.length) res.already = true;
    // what the boss held comes home
    if (this.prize && !this.rescued && !this.endless) {
      this.rescued = Meta.rescue(this.prize); res.prize = this.prize; if (this.prizeO) this.prizeO.free();
      const nm = Meta.prizeName(this.prize), P0 = this.prize;
      this.g.hud.toast(P0.kind === 'gnome' ? `${nm} is free, and on the way up to Thimblewick.` : P0.kind === 'machine' ? `${nm} is yours: it waits for you on every level from now on.` : `The boss's hoard: 600 gold.`, '#9affc0');
    }
    this.progress(); Meta.runWon('descent', this.g.mapId, df, mutators()); Meta.save();
  }

  // ------------------------------------------------------------------ co-op
  state() { return [this.room, this.arena, this.flip, this.cleared ? 1 : 0, this.seq, this.guns, this.tier, this.zones, this.rdyN, this.raid ? this.raid.state() : 0, this.depth, this.stage, this.level ? this.level.n : 0, this.nightmare ? 1 : 0, this.done ? 1 : 0, this.endless ? 1 : 0, this.estage | 0, this.beats.state(), 0, this.ls ? Math.round(this.ls.t * 10) / 10 : 0, this.rule ? this.rule.state() : 0]; }   // 17: the beats (NOTES 279)   // 12-14 (NOTES 151): the level, the Nightmare, and the way home taken
  // (NOTES 569) what the clear of this level opens: the next one, if there is one, and what it wants
  nextWord() { const L = levels()[this.level.n]; return !L ? '' : `Level ${L.n} unlocked. ${Meta.rankOk(L) ? '' : `It needs mastery level ${L.rank}. `}`; }
  // a teammate's own credit for a clear (NOTES 151): the level opens for them too, and their clears count
  clientClear() {
    Meta.bump('dRooms'); this.spoils();
    if (!LEVELS || !this.level) return;
    if (this.nightmare) { Meta.bump('nmLvClears'); Meta.best('nmBest', this.level.n); }
    const opened = Meta.clearLevel(this.level.n), g = this.g;
    if (this.level.n >= Meta.levelsCleared() && this.nextWord()) g.hud.toast(this.nextWord().trim(), '#ffd24d');
    if (opened.length) g.hud.toast('Someone new is waiting for you in town.', '#ffd98a');
  }
  sync(d) {
    const g = this.g, room = d[0] | 0, seq = d[4] | 0;
    // (NOTES 151) the host's level, so a teammate plays, scales and is credited for the same one; its Nightmare; and the way
    // home: when the host goes through, everyone does (a teammate used to be left in the level, waiting on a vote)
    if (LEVELS && (d[12] | 0) > 0 && (!this.level || this.level.n !== (d[12] | 0))) this.setLevel(d[12] | 0);
    if (!this.nightmare && d[13]) g.banner('NIGHTMARE', lin(1, 0.18, 0.12), 2.6);
    this.nightmare = !!d[13];
    if (LEVELS) this.endless = !!d[15];   // (NOTES 270)
    if (LEVELS) this.beats.sync(d[17]);   // (NOTES 279)
    if (LEVELS && this.ls && !this.host && Math.abs(d[19] - this.ls.t) > 0.8) this.ls.t = +d[19];   // (NOTES 353) the host's Last Stand clock
    if (LEVELS && d[14] && !this.done && (this.cleared || this.endless)) { this.done = true; this.reward(); g.levelComplete(); return; }
    if (this.rule && room === this.room) this.rule.sync(d[20]);   // (NOTES 377)
    if (Array.isArray(d[7])) this.zones = d[7].slice(0, 6).map((Z) => Z.slice(0, 7).map(Number));
    if (Array.isArray(d[8])) this.rdyN = [d[8][0] | 0, Math.max(1, d[8][1] | 0)];
    if (this.raid && Array.isArray(d[9])) this.raid.sync(d[9]);
    // a stretch deeper in the same room: the same steps the host took (the round number, the caps, the round hooks)
    { const dp = d[10] | 0, stg = d[11] | 0; if (room === this.room && !this.cleared && dp > this.depth && dp <= RAID_DEPTH) { this.stage = Math.min(STAGES - 1, stg); this.stepDeeper(dp); } }
    // (NOTES 214) A level's five stretches: the host counts them off the horde, which a teammate's game never sees, so a
    // teammate stayed on the first all level: one class-level credit where the host got five, no refreshed drop caps, no
    // class spells coming up. The host's stretch number is in the packet; a teammate takes the same steps when it moves.
    if (LEVELS && this.endless && room === this.room && !this.host) { const es = d[16] | 0; while ((this.estage || 0) < es) { this.estage = (this.estage || 0) + 1; Meta.best('endlessBest', this.estage + 1); g.powerupsThisRound = 0; g.tonicsThisRound = 0; g.grenadesThisRound = 0; g.ammoThisRound = 0; const P = g.player; if (!P.dead) { P.onRoundEnded(this.depth, true); P.onRoundStarted(this.depth, true); P.classSpells(); } } }
    else if (LEVELS && room === this.room && !this.cleared && !this.host) { const stg = Math.min(LEVEL_STRETCHES - 1, d[11] | 0);
      while (this.stage < stg) { this.stage++; g.powerupsThisRound = 0; g.tonicsThisRound = 0; g.grenadesThisRound = 0; g.ammoThisRound = 0; const P = g.player; if (!P.dead) { P.onRoundEnded(this.depth, true); P.onRoundStarted(this.depth, true); P.classSpells(); } } }
    if (seq === this.seen || room < 1 || room > ROOMS) return;
    this.seen = seq;
    if (room !== this.room) {
      this.wipe(); this.room = room; this.arena = Math.max(0, Math.min(ARENAS.length - 1, d[1] | 0)); this.flip = d[2] < 0 ? -1 : 1; this.cleared = false; this.stage = 0; this.depth = room >= ROOMS ? RAID_DEPTH : (d[10] | 0) > 0 ? d[10] | 0 : depthOf(room, 0); g.round = this.depth; g.hazards.clear();
      this.guns = (Array.isArray(d[5]) ? d[5] : []).slice(0, 2).map((v) => Math.max(1, Math.min(DATA.weapons.length - 1, v | 0))); this.tier = Math.max(0, Math.min(3, d[6] | 0));
      if (g.player.dead) g.player.revive();
      { const t = +d[19] || 0; this.ls = this.lastOn() && room < ROOMS ? { t, min: Math.floor(t / LS_STEP), cleared: t >= 300 } : null; if (this.ls) this.endless = true; }   // (NOTES 519) a teammate had no clock, no board and an open way home in the Last Stand
      this.arrive(true);
      if (this.endless && LEVELS && !this.ls) this.open(true);   // (NOTES 270) a teammate's way home, open from the start too
    }
    if (d[3] && !this.cleared) { this.cleared = true; this.progress(); this.clientClear(); if (this.g.player.onRoomClear) this.g.player.onRoomClear(); if (room >= ROOMS) this.reward(); if (room < ROOMS) { this.openSoon(); g.banner(`${this.nameOf().toUpperCase()} IS CLEAR`, [0.95, 0.95, 0.92], 3); } }
  }
}
