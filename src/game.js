// Game mode (port of ADMHGameMode): rounds, spawning, nav flow field, zones & doors, casino nights,
// drops and power-ups. Also owns every subsystem and the frame update order.
import { gunDamage } from './mods.js';
import { AIR } from './dest.js';
import { traitsPlayerTick } from './traits.js';
import { rollBuff } from './classes.js';
import { GRENADE_ROLL } from './grenades.js';
import * as THREE from 'three';
import { asksOf } from './levels.js';
import { Meta, CP_PER_LV } from './meta.js';
import { eliteK, diff, difficulty, mutators, DATA, zombieCount, maxAlive, effRound, lin, frandRange, randInt, rollRarity, rollUpgradeOfRarity, HORDE, hordeAlive, INFECTION, INF_ALIVE, INF_ELITE, FEAT, levelK, SWARM_SIZE, gunMl, RARITY_HEX, COOP } from './data.js';
import { CLASSES } from './classes.js';
import { Physics } from './physics.js';
import { Guard } from './guard.js';
import { World } from './world.js';
import { Environment, base as envBase } from './env.js';
import { Fx } from './fx.js';
import { spellKit, SPELL_SND } from './spellrun.js';
import { Eye } from './lod.js';
import { Turf } from './grass.js';
import { bodies3dInit, bodies3dBegin, bodies3dEnd, bodies3dStats, bodies3dAudit } from './body3d.js';
import { ViewModel, vmSun } from './viewmodel.js';
import { Enemy } from './enemies.js';
import { kinWorld } from './kin.js';
import { Player } from './player.js';
import { Net } from './net.js';
import { VAULT } from './mapzones.js';
import { MAPS } from './maps.js';
import { Descent, ROOMS } from './descent.js';
import { Village } from './village.js';
import { Quest } from './quest.js';
import { Mech } from './mech.js';
import { Projectiles, Hazards, Pickups } from './entities.js';
import { Halt } from './halt.js';
import { G as UNI, updateCamBasis, Cam, sprite } from './render.js';
import { Lights } from './lights.js';
import { Bloom } from './post.js';
import { SunShadow } from './shadow.js';
import { apart, SX, SZ } from './apart.js';
import { hookLine } from './gear_models.js';
import { keepPrograms } from './warm.js';
import { strainRGB } from './blight.js';
import { lbSubmit, lbTop } from './lastboard.js';
import { DEST_ARENAS, ensureArena } from './map_descent.js';

const INF = 1e9, HANDS = new Set(['Walker', 'Runner', 'Brute', 'Shield', 'Crawler', 'Bloater']);      // (NOTES 613) HANDS: who fights hand to hand. One of them that stands still far off is stuck, whether it sees you or not
const NDX = [1, -1, 0, 0, 1, 1, -1, -1], NDY = [0, 0, 1, -1, 1, -1, 1, -1];   // the eight ways out of a cell, straight ones first
const V3 = (x, y, z) => new THREE.Vector3(x, y, z), _sepP = V3(0, 0, 0);

const shade = (c) => [new THREE.Color(c[0], c[1], c[2]), c[3], c[4]];
const SHADES = [[0.38, 0.26, 0.44, 0.3, 1.24], [0.1, 0.32, 0.36, 0.34, 1.26], [0.44, 0.18, 0.28, 0.32, 1.24], [0.17, 0.17, 0.56, 0.46, 1.34], [0.4, 0.16, 0.44, 0.42, 1.36], [0.33, 0.26, 0.5, 0.3, 1.24]].map(shade);   // shade's colour, how far it goes there, how strong colours are
const VSHADE = shade([0.42, 0.27, 0.36, 0.26, 1.24]);   // (NOTES 415) the town's own: a warm plum brown, thin
const BSHADES = { keep: SHADES[0], hive: shade([0.34, 0.26, 0.46, 0.3, 1.25]), bell: shade([0.08, 0.2, 0.42, 0.36, 1.28]), sisters: shade([0.14, 0.2, 0.36, 0.28, 1.28]) };
export class Game {
  constructor(renderer, audio, hud, mapId = 0) {
    this.mapId = MAPS[mapId] ? mapId : 0; this.map = MAPS[this.mapId];
    this.renderer = renderer;
    this.audio = audio; if (audio && audio.radio) audio.radio.game = this;
    this.hud = hud;
    this.data = DATA;
    this.settings = { fov: 100, sens: 0.12, shake: 1, volume: 0.8 };
    this.scene = new THREE.Scene();
    // (NOTES 444) five thousand still pieces of every level hang here, and each drawing (and each shadow map) went through them all to see if one had moved
    this.scene.updateMatrixWorld = function (force) { if (this.matrixWorldNeedsUpdate || force) { this.matrixWorld.copy(this.matrix); this.matrixWorldNeedsUpdate = false; force = true; } for (const c of this.children) { if (!force && !c.matrixAutoUpdate && !c.matrixWorldNeedsUpdate && !c.children.length) continue; c.updateMatrixWorld(force); } };
    this.camera = new THREE.PerspectiveCamera(70, 16 / 9, 10, 200000);   // near 10 (the player is 38 wide, so it never clips a wall) doubles depth precision where the reversed buffer isn't supported
    this.camera.rotation.order = 'YXZ';
    this.scene.add(this.camera);
    this.phys = new Physics();
    Net.attach(this);
    this.zones = []; this.spawnPoints = []; this.interactables = []; this.casinoDoors = [];
    this.playerSpawn = V3(0, 100, 0); this.casinoBounds = null; this.casinoOutside = V3(0, 100, 0); this.casinoZone = this.mapId === 0 ? 6 : -1;
    this.enemies = [];
    this.phase = 'PreGame'; this.phaseTimer = 6; this.round = 0;
    this.toSpawn = 0; this.spawned = 0; this.killed = 0; this.totalKills = 0; this.bossRound = false; this.bossSpawned = false; this.boss = null;
    this.spawnTimer = 0; this.powerupsThisRound = 0; this.instaKill = 0; this.doublePoints = 0; this.fireSale = false; this.casinoNights = 0;
    this.flowTimer = 0; this.time = 0; this.zone = 0;
  }

  async build() {
    this.fx = new Fx(this, this.scene);
    this.flatEnemies = (() => { try { return localStorage.getItem('dmh_flat') === '1'; } catch (e) { return false; } })();   // the old paper cut-outs, for anyone who wants them back
    bodies3dInit(this.scene);
    this.env = new Environment(this.scene, this.fx.batches.fx);
    if (this.map.palette) { this.env.palette = this.map.palette; this.env.noSky = !!this.map.noSky; this.env.zone = 0; this.env.cur = this.map.palette(envBase(), 0); }
    if (this.onLoad) await this.onLoad(0.15);   // (NOTES 206) the loading bar moves between the heavy steps
    this.world = new World(this.scene, this); this.guard = new Guard(this);
    this.world.build();
    if (typeof location !== 'undefined' && /[?&](scan|all)=1/.test(location.search)) for (const i of DEST_ARENAS) ensureArena(i);   // (tests that look through every level's pieces)
    if (this.onLoad) await this.onLoad(0.75);
    this.projectiles = new Projectiles(this, this.scene);
    this.hazards = new Hazards(this, this.scene); this.halt = new Halt(this);   /* (NOTES 607) time can stand still */
    this.pickups = new Pickups(this, this.scene);
    this.vm = new ViewModel(this);
    this.player = new Player(this);
    this.vm.setWeapon(this.player.weapons[0].def, 0, false);
    this.quest = new Quest(this); this.mech = new Mech(this);
    if (this.map.mode === 'descent') { this.descent = new Descent(this); this.villageRT = new Village(this); }
    if (this.onLoad) await this.onLoad(0.92);
    this.unlockZone(0, true);
    this.player.pos.copy(this.playerSpawn).add(V3(0, 0, 0));
    // UE yaw 60 -> forward (cos60, sin60) in UE XY -> three (x, z)
    const fx = Math.cos(60 * Math.PI / 180), fz = Math.sin(60 * Math.PI / 180);
    this.player.yaw = this.map.spawnYaw !== undefined ? this.map.spawnYaw : Math.atan2(-fx, -fz);
    this.navRebuild(this.player.pos);
    this.built = true;
  }

  // ------------------------------------------------------------------ registration (called by World)
  registerInteractable(I) {
    this.interactables.push(I);
    if (I.type === 'Door') {
      this.NavBlockBox(I.navBox, 1);
      if (I.cost < 0) this.casinoDoors.push(I);
    }
  }
  isCasinoOpen() { return true; }
  priceMult() { let m = Math.min(2, Math.max(0.4, 1 - this.player.stat('CasinoDiscount'))); if (this.fireSale) m *= 0.5; return m * (1 + 0.04 * Math.max(0, this.round - 1)); }   // prices rise 4% a round
  banner(text, color, dur = 3, kind = '') { this.hud.banner(text, color, dur, kind); }
  // a tip: shown once per profile, the first time the thing it explains comes up
  tip(key, text) { if (Meta.tipSeen(key)) return; Meta.tipMark(key); this.hud.tip(text); }
  tips(dt) {
    const P = this.player, F = P.focus; if (P.dead) return;
    this.tipT = (this.tipT || 0) - dt; if (this.tipT > 0) return; this.tipT = 0.5;
    if (this.descent) { if (this.phase === 'Round' && this.round === 1) this.tip('dlevel1', 'The ammo box refills every 90 seconds. You keep all the spores and mods you pick up.'); if (this.descent.cleared) this.tip('dlevelclear', 'Level clear! Walk through the glowing portal to go home.'); }
    else if (this.phase === 'Round' && this.round === 1) this.tip('money', 'Kills pay money. Spend it on wall guns, doors, chests and the Mystery Box. Press Tab to see what you carry.');
    if (this.round >= 2 && this.quest.def) this.tip('quest', 'The task at the top right is how you reach the final boss. Nothing pauses for it, so fit its steps in while you fight.');
    if (this.round >= 3 && this.phase === 'Round') this.tip('moves2', 'Shift to dash, C to slide.');
    if (F) {
      if (this.mech.traps && this.mech.traps.some((T) => T.I === F)) this.tip('trap', 'A trap: pay to throw the switch and it works the doorway beside it for a while, then needs time to reset. Fire and blast traps hurt you too.');
      if (F.type === 'Chest') this.tip('chest', 'A chest sells you a buff: you choose one of three, and nothing can hurt you for five seconds while you do. Each chest costs more than the last.');
      else if (F.type === 'Workbench') this.tip('bench', 'The workbench adds a random modifier to the gun in your hands, up to four. It takes ten seconds: come back and press F to claim it.');
      else if (F.type === 'MysteryBox') this.tip('box', 'The Mystery Box sells a random gun from the ones you have unlocked. Take it or leave it.');
      else if (F.type === 'Door') this.tip('door', 'Doors cost money and stay open for everyone. New areas hold better wall guns, chests and the steps of the task.');
      else if (F.type === 'WallBuy') this.tip('wall', 'A wall gun can be bought again for a fraction of the price to refill its ammo.');
    }
    if (P.slot && P.slot.def >= 0 && P.slot.ammo === 0 && P.slot.reserve === 0) this.tip('dry', this.descent ? 'Out of ammo: pick up a blue ammo drop, or refill at the ammo box.' : 'Out of ammo: buy it back at that gun\u2019s wall outline or pick up a blue ammo drop.');
    if (P.benchJob && P.benchJob.t <= 0) this.tip('claim', 'Your workbench upgrade is ready. It is not on the gun until you go back and claim it.');
    if (this.net.active && this.net.ghosts.size) this.tip('coop', 'Press G to mark what you’re looking at for your team. If a teammate goes down, stand next to them and hold F to revive them.');
    if (this.quest && this.quest.def && !this.quest.done && this.quest.S && this.quest.S.type === 'order') this.tip('order', 'This step needs the right order. Each one shows one, two or three lights: use them from fewest to most. A wrong one resets them all.');
    if (this.quest && this.quest.def && !this.quest.done && this.quest.S && this.quest.S.type === 'hold') this.tip('hold', 'Stand inside the marked ring to fill the timer. It only counts during a round, while enemies are still alive.');
  }
  // a ping: mark what you are looking at for everyone (G or the middle mouse button)
  ping() {
    const P = this.player, eye = P.eye(), dir = P.forward();
    if (this.time - (this.pingAt || -9) < 0.4) return; this.pingAt = this.time;
    const wall = this.phys.raycast(eye, dir, 20000); let far = wall ? wall.distance : 6000, kind = 0, at = null;
    for (const E of this.enemies) { if (E.dead || E.burrowed) continue; const t = this.rayEnemy(eye, dir, far, E, 40); if (t !== null && t < far) { far = t; kind = E.isBoss || E.elite ? 2 : 1; at = E.pos.clone(); } }
    if (!at) { at = eye.clone().addScaledVector(dir, Math.max(0, far - 10)); for (const I of this.interactables) if (I.pos.distanceTo(at) < 180) { kind = 3; at = I.pos.clone().add(new THREE.Vector3(0, 60, 0)); break; } }
    this.pingSeq = ((this.pingSeq || 0) + 1) % 1000000;
    this.myPing = [Math.round(at.x), Math.round(at.y), Math.round(at.z), this.pingSeq, kind];
    this.showPing(at, '', kind);
  }
  showPing(pos, name, kind) {
    const col = kind === 1 || kind === 2 ? [1, 0.35, 0.3] : kind === 3 ? [1, 0.82, 0.3] : [0.45, 0.85, 1];
    (this.pings = this.pings || []).push({ pos: pos.clone(), name: name || '', kind, t: 0, col });
    if (this.pings.length > 8) this.pings.shift();
    this.fx.ring(pos.clone(), 110, col, 0.5); this.fx.glowAt(pos, col, 200, 0.5);
    this.audio.playAt('S_UISelect', pos, 0.9, kind === 1 || kind === 2 ? 0.8 : 1.3, 0);
  }
  shakeAt(at, radius) { const d = at.distanceTo(this.player.pos); this.player.addShake(Math.max(0, 1 - d / (radius * 4 + 600)) * Math.min(1.2, Math.max(0.3, radius / 250))); }

  // ------------------------------------------------------------------ nav grid (UE X,Y == three x,z)
  navInit(minX, minY, maxX, maxY, cell) {
    this.navCell = cell; this.navOX = minX; this.navOY = minY;
    this.navW = Math.ceil((maxX - minX) / cell); this.navH = Math.ceil((maxY - minY) / cell);
    this.navBlock = new Uint8Array(this.navW * this.navH);
    this.navDist = new Int32Array(this.navW * this.navH).fill(INF);
    this.navQueue = new Int32Array(this.navW * this.navH);
  }
  cellOf(x, z) { return [Math.floor((x - this.navOX) / this.navCell), Math.floor((z - this.navOY) / this.navCell)]; }
  cellCenter(cx, cy) { return [this.navOX + (cx + 0.5) * this.navCell, this.navOY + (cy + 0.5) * this.navCell]; }
  navValid(cx, cy) { return cx >= 0 && cy >= 0 && cx < this.navW && cy < this.navH; }
  navFree(cx, cy) { return this.navValid(cx, cy) && this.navBlock[cy * this.navW + cx] === 0; }
  _navBlock(minX, minY, minZ, maxX, maxY, maxZ, delta) {
    if (!this.navW) return;
    // measured from the floor of the district it stands in (or any district it reaches into: a gate on the edge of a terrace)
    { let hit = false; for (const [px, py] of [[(minX + maxX) / 2, (minY + maxY) / 2], [minX, minY], [maxX, minY], [minX, maxY], [maxX, maxY]]) { const zb = this.zoneZ(px, py); if (!(minZ > zb + 150 || maxZ < zb + 40)) { hit = true; break; } } if (!hit) return; }
    const pad = 40;
    const [ax, ay] = this.cellOf(minX - pad, minY - pad), [bx, by] = this.cellOf(maxX + pad, maxY + pad);
    for (let y = Math.max(0, ay); y <= Math.min(this.navH - 1, by); y++) for (let x = Math.max(0, ax); x <= Math.min(this.navW - 1, bx); x++) {
      const [cx, cy] = this.cellCenter(x, y);
      if (cx >= minX - pad && cx <= maxX + pad && cy >= minY - pad && cy <= maxY + pad) {
        const i = y * this.navW + x;
        this.navBlock[i] = Math.max(0, Math.min(255, this.navBlock[i] + delta)); this.narrowDirty = true;
      }
    }
  }
  NavBlockBox(b, d) { // UE-space {min: UVec, max: UVec}
    const mn = b.min, mx = b.max;
    this._navBlock(Math.min(mn.X, mx.X), Math.min(mn.Y, mx.Y), Math.min(mn.Z, mx.Z), Math.max(mn.X, mx.X), Math.max(mn.Y, mx.Y), Math.max(mn.Z, mx.Z), d);
  }
  navBlockBox3(b, d) { this._navBlock(b.min.x, b.min.z, b.min.y, b.max.x, b.max.z, b.max.y, d); }
  // (NOTES 395) The walking field: how far every open cell is from the player, over the ground, a diagonal step costing what it
  // is worth (14 to a straight one's 10) and cells against a wall a little more, so a route keeps off corners. It counted a
  // diagonal the same as a straight step, which makes an L-shaped way as good as a straight one: from far off the horde walked
  // along one axis and then the other, about 60% further than it had to.
  navRebuild(target, extra) {
    if (!this.navW) return;
    this.navTarget = target.clone(); this.navSeq = (this.navSeq || 0) + 1;
    const W = this.navW, H = this.navH, B = this.navBlock, [tx, ty] = this.cellOf(target.x, target.z), seeds = [];
    if (!this.navNarrow) { this.navNarrow = new Uint8Array(W * H); this.narrowDirty = true; }
    const N = this.navNarrow;
    // (NOTES 473) only the level that is being played: the grid holds every arena there is, two million cells, and going over the
    // whole of it whenever a gate opened or the water moved cost a hitch
    const w = this._navWin(tx, ty);
    if (this.narrowDirty || this.navWinKey !== w.join()) {   // cells that touch a blocked one
      this.narrowDirty = false; this.navWinKey = w.join(); const DX = [1, -1, 0, 0, 1, 1, -1, -1], DY = [0, 0, 1, -1, 1, -1, 1, -1];
      for (let y = w[1]; y <= w[3]; y++) for (let x = w[0]; x <= w[2]; x++) { let n = B[y * W + x] !== 0 ? 1 : 0; if (!n) for (let k = 0; k < 8 && !n; k++) { const nx = x + DX[k], ny = y + DY[k]; if (nx < 0 || ny < 0 || nx >= W || ny >= H || B[ny * W + nx] !== 0) n = 1; } N[y * W + x] = n; }
      this._navPieces(w);
    }
    // (NOTES 473) a nook that nothing can walk into is not where the player is as far as the horde goes: the field starts from the open ground beside it
    const SZ = this.navSize, LB = this.navLab, near = (A, rMax, least = 0) => { for (let R = 0; R <= rMax && !seeds.length; R++) for (let y = ty - R; y <= ty + R; y++) for (let x = tx - R; x <= tx + R; x++) { if (Math.max(Math.abs(x - tx), Math.abs(y - ty)) !== R || x < 0 || y < 0 || x >= W || y >= H || A[y * W + x] !== 0 || (least && SZ[LB[y * W + x]] < least)) continue; seeds.push(y * W + x, R * 10); } };
    near(B, 10, Math.min(600, 0.1 * Math.max(...SZ))); near(B, 10); if (extra) for (const p of extra) { const [ex, ey] = this.cellOf(p.x, p.z); if (this.navFree(ex, ey)) seeds.push(ey * W + ex, 0); }
    this._navField(this.navDist, B, N, seeds, w);
    // A second field for broad bodies (bosses, brutes): the same search, but any cell touching a blocked cell is
    // off limits, so the route never threads a one-cell gap. Only worked out while something that broad is alive.
    this.wideLive = this.enemies.some((E) => !E.dead && E.wide);
    if (!this.wideLive) return;
    if (!this.navDistW) this.navDistW = new Int32Array(W * H);
    seeds.length = 0; near(N, 14); this._navField(this.navDistW, N, null, seeds, w);
  }
  // the part of the grid that matters now: the level's own ground and a little round it, or all of it
  _navWin(tx, ty) {
    const D = this.descent, A = D && D.A ? D.A() : null, W = this.navW, H = this.navH;
    if (A && A.c && A.hx) { const [ax, ay] = this.cellOf(A.c[0] - A.hx, A.c[1] - A.hy), [bx, by] = this.cellOf(A.c[0] + A.hx, A.c[1] + A.hy); if (tx > ax - 12 && ty > ay - 12 && tx < bx + 12 && ty < by + 12) return [Math.max(0, ax - 12), Math.max(0, ay - 12), Math.min(W - 1, bx + 12), Math.min(H - 1, by + 12)]; }
    return [0, 0, W - 1, H - 1];
  }
  // how much open ground hangs together with each open cell of it (made again only when the grid has changed)
  _navPieces([x0, y0, x1, y1]) {
    const W = this.navW, B = this.navBlock, L = this.navLab || (this.navLab = new Int32Array(W * this.navH)), Z = this.navSize = [0], nq = (x1 - x0 + 1) * (y1 - y0 + 1), Q = this.navQ && this.navQ.length === nq ? this.navQ : new Int32Array(nq); this.navQ = nq < 400000 ? Q : null; for (let y = y0; y <= y1; y++) L.fill(0, y * W + x0, y * W + x1 + 1);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const s = y * W + x; if (B[s] !== 0 || L[s]) continue; const id = Z.length; let h = 0, t = 0; Q[t++] = s; L[s] = id;
      while (h < t) { const c = Q[h++], cx = c % W, cy = (c / W) | 0; if (cx > x0 && B[c - 1] === 0 && !L[c - 1]) { L[c - 1] = id; Q[t++] = c - 1; } if (cx < x1 && B[c + 1] === 0 && !L[c + 1]) { L[c + 1] = id; Q[t++] = c + 1; } if (cy > y0 && B[c - W] === 0 && !L[c - W]) { L[c - W] = id; Q[t++] = c - W; } if (cy < y1 && B[c + W] === 0 && !L[c + W]) { L[c + W] = id; Q[t++] = c + W; } }
      Z.push(t); }
  }
  // cheapest-first over the grid, with a ring of buckets for a queue (every step costs between 10 and 20)
  // (NOTES 542) within the window alone: wiping the whole grid each time cost more than the search, and once in a while the search got out over the edge of a level and went all round the outside of it, three times a second
  _navField(D, B, edge, seeds, w) {
    const W = this.navW, K = 32, [x0, y0, x1, y1] = w, key = w.join(), KY = this.navKeys || (this.navKeys = new Map());
    if (KY.get(D) !== key) { KY.set(D, key); D.fill(INF); } else for (let y = y0; y <= y1; y++) D.fill(INF, y * W + x0, y * W + x1 + 1);
    if (!this.navBk || this.navBk.length !== K) { this.navBk = new Int32Array(K); const n = Math.min(W * this.navH * 5, 600000); this.navNx = new Int32Array(n); this.navId = new Int32Array(n); }   // (NOTES 473) room for any level many times over; it was eighty megabytes, five times the whole grid
    const bk = this.navBk, nx_ = this.navNx, id = this.navId, cap = id.length; bk.fill(-1); let n = 0, live = 0;
    const put = (i, d) => { if (n >= cap) return; D[i] = d; id[n] = i; nx_[n] = bk[d % K]; bk[d % K] = n++; live++; };
    let c = 0; { const S = []; for (let k = 0; k < seeds.length; k += 2) S.push(seeds[k + 1]); if (!S.length) return; c = Math.min(...S); for (let k = 0; k < seeds.length; k += 2) { const sx = seeds[k] % W, sy = (seeds[k] / W) | 0; if (sx < x0 || sx > x1 || sy < y0 || sy > y1) continue; if (D[seeds[k]] === INF && seeds[k + 1] - c < K) put(seeds[k], seeds[k + 1]); } }
    for (; live > 0; c++) { const b = c % K; while (bk[b] >= 0) { const q = bk[b]; bk[b] = nx_[q]; live--; const i = id[q]; if (D[i] !== c) continue;
      const x = i % W, y = (i / W) | 0;
      for (let k = 0; k < 8; k++) { const dx = NDX[k], dy = NDY[k], ax = x + dx, ay = y + dy; if (ax < x0 || ay < y0 || ax > x1 || ay > y1) continue; const j = ay * W + ax; if (B[j] !== 0) continue; if (k >= 4 && (B[y * W + ax] !== 0 || B[ay * W + x] !== 0)) continue;
        const d = c + (k < 4 ? 10 : 14) + (edge && edge[j] ? 5 : 0); if (d < D[j]) put(j, d); } } }
  }
  // is the straight line between two cells open all the way (every cell it touches)
  navLine(x0, y0, x1, y1, B) {
    const W = this.navW; let dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0), x = x0, y = y0, e = dx - dy; const sx = x1 > x0 ? 1 : -1, sy = y1 > y0 ? 1 : -1; dx *= 2; dy *= 2;
    for (let n = 1 + (dx + dy) / 2; n > 0; n--) { if (B[y * W + x] !== 0 && !(x === x0 && y === y0)) return false; if (x === x1 && y === y1) return true; if (e > 0) { x += sx; e -= dy; } else if (e < 0) { y += sy; e += dx; } else { if (B[y * W + x + sx] !== 0 || B[(y + sy) * W + x] !== 0) return false; x += sx; y += sy; e += dx - dy; n--; } }
    return true;
  }
  // the furthest point along the way from a cell that can be walked to in a straight line: heading for that, not for the next
  // cell, is what makes a body cross open ground directly and round a corner once
  _navAhead(cx, cy, D, B, out) {
    const W = this.navW, H = this.navH, P = this.navPath || (this.navPath = new Int32Array(64)); let x = cx, y = cy, cur = D[cy * W + cx], n = 0; const e2 = B === this.navBlock ? null : B;
    for (; n < 60; n++) { let bd = cur, bi = -1;
      for (let k = 0; k < 8; k++) { const ax = x + NDX[k], ay = y + NDY[k]; if (ax < 0 || ay < 0 || ax >= W || ay >= H) continue; const j = ay * W + ax, d = D[j]; if (d >= bd || d === INF) continue; if (k >= 4 && !(n === 0 && cur === INF) && (B[y * W + ax] !== 0 || B[ay * W + x] !== 0)) continue; bd = d; bi = j; }
      if (bi < 0) break; P[n] = bi; x = bi % W; y = (bi / W) | 0; cur = bd; if (bd === 0) { n++; break; } }
    void e2; if (!n) return false; let k = n - 1; while (k > 0 && !this.navLine(cx, cy, P[k] % W, (P[k] / W) | 0, B)) k = k > 6 ? Math.floor(k * 0.7) : k - 1;
    out.x = P[k] % W; out.y = (P[k] / W) | 0; out.end = k === n - 1 && cur === 0; return true;
  }
  // An enemy has been pushing against something the grid thought was open. If there really is geometry in front of
  // it (and it is not just queueing behind other enemies), mark that cell blocked for the rest of the run.
  navScar(E, dir) {
    if (!this.navW || (this.scars = this.scars || 0) > 600) return;
    for (const O of this.enemies) { if (O === E || O.dead) continue; const dx = O.pos.x - E.pos.x, dz = O.pos.z - E.pos.z; if (dx * dx + dz * dz < 190 * 190 && dx * dir.x + dz * dir.z > 70 && !O.noProg) return; }   // a queue that is moving, not a wall
    const feet = E.pos.y - E.half, r = Math.min(E.radius, 130);
    let hit = null;
    for (const h of [22, 55, 100]) { const H = this.phys.raycast(V3(E.pos.x, feet + h, E.pos.z), dir, r + 90); if (H && (!hit || H.distance < hit.distance)) hit = H; }
    if (!hit || (hit.door && hit.door.soft)) return;   // soft: a thing that moves (the ram)
    const [cx, cy] = this.cellOf(hit.point.x + dir.x * 12, hit.point.z + dir.z * 12), [ex, ey] = this.cellOf(E.pos.x, E.pos.z), [px, py] = this.cellOf(this.navTarget.x, this.navTarget.z);
    if (!this.navValid(cx, cy) || (cx === ex && cy === ey) || Math.max(Math.abs(cx - px), Math.abs(cy - py)) < 3 || this.navBlock[cy * this.navW + cx] !== 0) {
      // the obstacle is in a cell already blocked, or in our own cell: block the next cell along our heading instead
      const nx = ex + Math.round(dir.x), ny = ey + Math.round(dir.z);
      if (!this.navFree(nx, ny) || Math.max(Math.abs(nx - px), Math.abs(ny - py)) < 3) return;
      this.navBlock[ny * this.navW + nx] = 1;
    } else this.navBlock[cy * this.navW + cx] = 1;
    this.scars++; this.flowTimer = 0; this.narrowDirty = true;
  }
  flowDirection(from, flee, wide) {
    if (!flee) { const C = from.nv; if (C && C.t >= 0 && this.time < C.t && C.w === !!(wide && this.navDistW && this.wideLive)) { const x = C.x - from.x, z = C.z - from.z, d2 = x * x + z * z; if (d2 > 3600 && this.cellAt(from.x, from.z) >= 0) { const l = Math.sqrt(d2); return V3(x / l, 0, z / l); } } }      // (it knows where it is going)
    const direct = V3(this.navTarget.x - from.x, 0, this.navTarget.z - from.z);
    if (direct.lengthSq() > 0) direct.normalize().multiplyScalar(flee ? -1 : 1);
    const [cx, cy] = this.cellOf(from.x, from.z);
    if (!this.navValid(cx, cy)) return direct;
    const W = this.navW;
    if (!flee) {   // (NOTES 395) kept for a quarter of a second or so, each body on its own beat
      const wd = !!(wide && this.navDistW && this.wideLive), C = from.nv || (from.nv = { t: -1 }), now = this.time;
      if (C.t >= 0 && now < C.t && C.w === wd && (C.x - from.x) ** 2 + (C.z - from.z) ** 2 > 3600) return V3(C.x - from.x, 0, C.z - from.z).normalize();
      C.t = -1; C.w = wd; const o = this._ah || (this._ah = { x: 0, y: 0, end: false });
      let ok = wd && this.navDistW[cy * W + cx] !== INF && this._navAhead(cx, cy, this.navDistW, this.navNarrow, o);
      if (wd && !ok && this.navDistW[cy * W + cx] === INF) for (let R = 1; R <= 3 && !ok; R++) for (let y = cy - R; y <= cy + R && !ok; y++) for (let x = cx - R; x <= cx + R; x++) { if (Math.max(Math.abs(x - cx), Math.abs(y - cy)) !== R || !this.navValid(x, y) || this.navDistW[y * W + x] === INF) continue; o.x = x; o.y = y; o.end = false; ok = true; break; }   // not on the wide field at all: the nearest cell that is
      if (!ok) { if (this.navDist[cy * W + cx] === 0) return direct; ok = this._navAhead(cx, cy, this.navDist, this.navBlock, o); }
      if (!ok) return direct;
      const c = this.cellCenter(o.x, o.y); C.x = c[0]; C.z = c[1];
      if (o.end) { C.x = this.navTarget.x; C.z = this.navTarget.z; for (const G of this.net.role === 'host' ? this.net.ghosts.values() : []) if (Math.abs(G.pos.x - c[0]) < this.navCell && Math.abs(G.pos.z - c[1]) < this.navCell) { C.x = G.pos.x; C.z = G.pos.z; } }   // open ground all the way: at the player, not at the middle of their cell
      C.t = now + 0.2 + Math.random() * 0.15; const dir = V3(C.x - from.x, 0, C.z - from.z); return dir.lengthSq() > 1 ? dir.normalize() : direct;
    }
    const D = this.navDist;
    const DX = [1, -1, 0, 0, 1, 1, -1, -1], DY = [0, 0, 1, -1, 1, -1, 1, -1];
    const best = (x, y) => {
      let bd = flee ? -1 : INF, out = null;
      const cur = D[y * W + x];
      for (let k = 0; k < 8; k++) {
        const nx = x + DX[k], ny = y + DY[k];
        if (!this.navFree(nx, ny)) continue;
        if (k >= 4 && (!this.navFree(nx, y) || !this.navFree(x, ny))) continue;
        const d = D[ny * W + nx];
        if (d === INF) continue;
        if ((!flee && d < bd && (d < cur || cur === INF)) || (flee && d > bd)) { bd = d; out = [nx, ny]; }
      }
      return out;
    };
    const here = D[cy * W + cx];
    if (!flee && here === 0) return direct;
    const n1 = best(cx, cy);
    if (!n1) return direct;
    const n2 = best(n1[0], n1[1]) || n1;
    const a = this.cellCenter(n1[0], n1[1]), b = this.cellCenter(n2[0], n2[1]);
    const dir = V3((a[0] + b[0]) * 0.5 - from.x, 0, (a[1] + b[1]) * 0.5 - from.z);
    return dir.lengthSq() > 0 ? dir.normalize() : direct;
  }
  // the floor level of the district at a point (districts can sit at different heights)
  zoneZ(x, z) { const zi = this.zoneAt({ x, y: 0, z }); if (zi < 0) return 0; const Z = this.zones[zi]; const y = Z.terrain ? Z.terrain.H(x, z) : Z.z || 0; return this.waterY !== undefined && this.waterY > y ? this.waterY : y; }   // (NOTES 457) or the top of the water over it (flood.js)
  groundZ(x, z) { const w = this.waterY; this.waterY = undefined; const y = this.zoneZ(x, z); this.waterY = w; return y; }   // the ground itself, however deep it lies   // (NOTES 446) ground with height knows its height everywhere
  // the ground with height you are on, if this place has one
  get terr() { const D = this.descent, A = D && D.A && D.A(); return (A && A.terrain && this.phase !== 'Village') ? A.terrain : null; }
  inCasino(p) { const B = this.casinoBounds; return B && p.x >= B.minX && p.x <= B.maxX && p.z >= B.minZ && p.z <= B.maxZ; }
  findFreeLocationNear(c, minR, maxR) {
    for (let a = 0; a < 24; a++) {
      const ang = Math.random() * Math.PI * 2, r = frandRange(minR, maxR);
      const x = c.x + Math.cos(ang) * r, z = c.z + Math.sin(ang) * r;
      const [cx, cy] = this.cellOf(x, z);
      if (!this.navFree(cx, cy) || this.navDist[cy * this.navW + cx] === INF) continue;
      if (this.barricadeT > 0 && this.inCasino({ x, z })) continue;   // never place anything inside a barricaded casino
      const zb = this.zoneZ(x, z), h = this.phys.raycast(V3(x, zb + 300, z), V3(0, -1, 0), 800);
      if (h && h.point.y < zb + 60) return h.point.clone();
    }
    return null;
  }
  zoneAt(p) {
    if (this.inCasino(p)) return this.casinoZone;
    for (let i = 0; i < this.zones.length; i++) {
      if (i === this.casinoZone) continue;
      const Z = this.zones[i];
      if (p.x >= Z.min.X && p.x <= Z.max.X && p.z >= Z.min.Y && p.z <= Z.max.Y) return i;
    }
    return -1;
  }

  // ray vs the enemy's hit shape; returns entry distance or null. The shape is an upright cylinder fitted to the
  // creature's drawn body (feet to the top of its head, as wide as its torso), not the slim capsule it walks on:
  // enemies are flat cut-outs that always face you, so what you see is what you can hit.
  // A sculpted 3D body is hit on its own parts (Body3D.rayParts): the cylinder round all of them is only the first, cheap
  // test. E.rayRole / E.rayY record which part the last hit landed on, for headshots (E.headAt).
  rayEnemy(o, d, maxT, E, extra = 0) {
    const B = E.puppet;
    if (B && B.hitReady && B.hitReady() && !E.raidHeart && !E.ownHit) {
      // (NOTES 444) a loose fit first: posing a body limb by limb to find where it can be hit is a lot of work, and it was done for all of them at every shot
      if (!E.isBoss) { const f = B.feet, r0 = Math.max(B.heightCm || 120, (E.hitR || E.radius) * 2.4) * 1.1 + 40 + extra; if (this.rayCyl(o, d, maxT, f.x, f.z, r0, f.y - 80 - extra, f.y + (B.heightCm || 120) * 1.7 + 80 + extra) === null) return null; }
      const hb = B.hitBound(), c0 = B.feet, t0 = this.rayCyl(o, d, maxT, c0.x, c0.z, hb.r + extra, hb.y0 - extra, hb.y1 + extra);
      if (t0 === null) return null;
      const h = E.isBoss && E.boss.own ? B.rayBoss(o, d, maxT, extra, E.boss.mech === 'hollow' ? 'Heart' : E.boss.mech === 'toad' ? 'Throat' : null) : B.rayParts(o, d, maxT, extra); if (!h) return null;
      E.rayRole = h.role; E.rayY = o.y + d.y * h.t; return h.t;
    }
    E.rayRole = null;
    if (E.raidShape) return E.raidShape(o, d, maxT, extra);   // (NOTES 455) a Behemoth that is hit where it is seen to be: limb by limb
    const r = (E.hitR || E.radius) + extra, y0 = E.pos.y - E.feetOffset - extra, y1 = E.pos.y - E.feetOffset + (E.hitH || E.half * 2) + extra;
    return this.rayCyl(o, d, maxT, E.pos.x, E.pos.z, r, y0, y1);
  }
  // a shot or a blast at the level's own things (rules.js) and a map's targets (quest.js)
  shotAt(from, dir, maxT, dmg = 0) { this.quest.shot(from, dir, maxT); const R = this.descent && this.descent.rule, F = this.descent && this.descent.raid; if (R) R.shot(from, dir, maxT, dmg); if (F && F.shot) F.shot(from, dir, maxT); }   // (NOTES 505) a Behemoth's hall can have things of its own to shoot
  blastAt(at, r) { this.quest.blast(at, r); const R = this.descent && this.descent.rule, F = this.descent && this.descent.raid; if (R) R.blast(at, r); if (F && F.blast) F.blast(at, r); }
  rayCyl(o, d, maxT, cx, cz, r, y0, y1) {
    const ox = o.x - cx, oz = o.z - cz;
    let best = null;
    const a = d.x * d.x + d.z * d.z, b = 2 * (ox * d.x + oz * d.z), cc = ox * ox + oz * oz - r * r;
    if (cc < 0 && o.y >= y0 && o.y <= y1) return 0;   // already inside it
    if (a > 1e-8) {
      const disc = b * b - 4 * a * cc;
      if (disc >= 0) {
        const t = (-b - Math.sqrt(disc)) / (2 * a);
        if (t >= 0 && t <= maxT) { const y = o.y + d.y * t; if (y >= y0 && y <= y1) best = t; }
      }
    }
    // the flat top and bottom, for shots from above or below
    if (Math.abs(d.y) > 1e-6) for (const yc of [y0, y1]) {
      const t = (yc - o.y) / d.y;
      if (t < 0 || t > maxT || (best !== null && t >= best)) continue;
      const px = ox + d.x * t, pz = oz + d.z * t;
      if (px * px + pz * pz <= r * r) best = t;
    }
    return best;
  }

  // ------------------------------------------------------------------ the vault and the last boss
  vaultCenter() { return V3(VAULT.X, 0, VAULT.Y); }
  inVault(p) { return Math.hypot(p.x - VAULT.X, p.z - VAULT.Y) < VAULT.R + 400; }
  openVault(at) {
    const f = this.findFreeLocationNear(at, 0, 300) || at.clone(); { const h = this.phys.raycastDown(V3(f.x, at.y + 300, f.z), 1500); f.y = h ? h.point.y : at.y; }
    this.final = { gate: f, active: false, done: false, beam: null, safeR: 0, t: 0 };
    for (const E of this.enemies) if (!E.dead && !E.isBoss) { E.lastHitExplosive = true; E.takeHit(1e9, E.pos, V3(0, 1, 0), false); }
    this.toSpawn = this.spawned;
    this.banner(this.map.final.open, lin(1, 0.8, 0.2), 6); this.hud.toast(this.map.final.toast, '#ffd24d');
    this.audio.play('S_LevelUp', 1); this.player.addShake(2);
  }
  enterVault() {
    const P = this.player, C = this.vaultCenter();
    if (P.grappling) P.endGrapple(false);
    P.pos.set(C.x, 100, C.z - VAULT.R + 260); P.vel.set(0, 0, 0); P.pitch = 0; P.yaw = 0; if (P.forward().z < 0) P.yaw = Math.PI;   // face the middle of the room
    P.invuln = 2; P.refillAll(); P.health = P.maxHealth;
    this.hud.hurtWhite = 0.35; this.audio.play('S_Door', 1, 0.6);
    this.banner(this.map.final.arena, lin(1, 0.25, 0.15), 3);
  }
  startFinal() {
    const F = this.final; if (!F || F.active || F.done || this.net.role === 'client') return;
    F.active = true; F.gate = null; F.safeR = 0; F.beam = null;
    const C = this.vaultCenter();
    this.boss = this.spawnEnemy(this.map.enemies[0], V3(C.x, 300, C.z + 300), false, this.map.finalBoss, 1, 1 + 0.5 * this.net.ghosts.size, 0, false);
    this.banner(DATA.bosses[this.map.finalBoss].name.toUpperCase(), lin(1, 0.8, 0.2), 5); this.hud.toast(this.map.final.taunt, '#ff5a4d');
    this.audio.play('S_BossRoar', 1, 0.7);
  }
  levelComplete() {
    const F = this.final; if (F) { F.active = false; F.done = true; F.beam = null; F.safeR = 0; }
    for (const E of this.enemies) if (!E.dead && !E.isBoss) { E.lastHitExplosive = true; E.takeHit(1e9, E.pos, V3(0, 1, 0), false); }
    this.hazards.list.forEach((H) => { H.life = Math.min(H.life, H.age + 0.1); });
    if (this.descent && this.descent.level && this.player.guarMod) this.player.guarMod();   // (NOTES 213) the level's certain mod, if it never dropped
    if (this.pickups) this.pickups.collectLoot();   // loot left lying about comes home with you
    this.victory = true; this.levelDone = true; Meta.won(this.map.id, difficulty()); Meta.dailyRound(this.round, true); Meta.runWon(this.descent ? 'descent' : 'survival', this.mapId, difficulty(), mutators());
    if (!(this.descent && this.descent.level)) { this.audio.play('S_LevelUp', 1); this.player.addShake(2.5); this.hitstop = 0.4; }   // going home from a level: no chime, no shake, no freeze (NOTES 143)
  }
  tickFinal(dt) {
    const F = this.final, P = this.player; if (!F) return;
    F.t += dt;
    if (F.gate) {
      // a column of gold light with sparks spiralling up it
      if (Math.random() < dt * 30) { const a = F.t * 3 + Math.random() * 6.28, r = 70 + Math.random() * 40; this.fx.flash(V3(F.gate.x + Math.cos(a) * r, F.gate.y + Math.random() * 700, F.gate.z + Math.sin(a) * r), lin(1, 0.8, 0.25), 50 + Math.random() * 50, 0.5, false); }
      if (Math.random() < dt * 6) this.fx.flash(V3(F.gate.x, F.gate.y + 60, F.gate.z), lin(1, 0.7, 0.2), 320, 0.4, true);
      if (!P.dead && Math.hypot(P.pos.x - F.gate.x, P.pos.z - F.gate.z) < 170 && Math.abs(P.pos.y - 95 - F.gate.y) < 300) { this.enterVault(); if (this.net.role !== 'client') this.startFinal(); }
      if (this.net.role === 'host' && this.net.alivePositions().some((p) => this.inVault(p))) this.startFinal();
    }
    if (!F.active) return;
    const C = this.vaultCenter(), inside = this.inVault(P.pos);
    // late arrivals (and anyone who dies and comes back) are pulled into the fight; nobody falls out of the room
    if (!P.dead && (!inside || P.pos.y < -250)) { this.enterVault(); }
    if (!inside || P.dead) return;
    // atmosphere: embers rising, dust sifting down, the room shaking harder as the boss weakens
    const B = this.boss, rage = B && !B.dead ? 1 - B.health / B.maxHealth : 0;
    if (Math.random() < dt * (10 + rage * 30)) { const a = Math.random() * 6.28, r = Math.sqrt(Math.random()) * VAULT.R; this.fx.flash(V3(C.x + Math.cos(a) * r, 20 + Math.random() * 500, C.z + Math.sin(a) * r), lin(1, 0.35 + Math.random() * 0.3, 0.1), 14 + Math.random() * 22, 0.9, false); }
    if (Math.random() < dt * (1.5 + rage * 5)) { const a = Math.random() * 6.28, r = Math.sqrt(Math.random()) * VAULT.R; this.fx.add({ pos: V3(C.x + Math.cos(a) * r, 800, C.z + Math.sin(a) * r), vel: V3(0, -300, 0), gravity: 900, life: 2.2, size0: 34, size1: 34, rot: Math.random() * 360, rotVel: 500, groundY: 2, bounce: 0.35, c0: [1, 1, 1, 1], fadeOut: 0.4, tex: 'FX_Puff', kind: 'sprite' }); }
    if (rage > 0.66 && Math.random() < dt * 0.7) P.addShake(0.25);
    // rotating beams: jump them or stay between them
    const bm = F.beam;
    if (bm) {
      bm.ang += bm.spd * dt; bm.t = (bm.t || 0) + dt;
      const armed = bm.t > 1.1, o = V3(bm.x, bm.y + 55, bm.z);
      for (let k = 0; k < bm.n; k++) {
        const a = bm.ang + k * Math.PI * 2 / bm.n, dx = Math.sin(a), dz = Math.cos(a);
        for (let r = 160; r < VAULT.R * 2; r += 150) if (Math.random() < dt * 60 * 0.5) this.fx.flash(V3(o.x + dx * r, o.y, o.z + dz * r), armed ? lin(1, 0.25, 0.1) : lin(1, 0.8, 0.3), armed ? 110 : 40, 0.1, false);
        if (!armed) continue;
        const px = P.pos.x - o.x, pz = P.pos.z - o.z, along = px * dx + pz * dz, side = Math.abs(px * dz - pz * dx);
        if (along > 60 && side < 55 && P.pos.y - 90 < o.y + 45) { F.beamHit = (F.beamHit || 0) - dt; if (F.beamHit <= 0) { F.beamHit = 0.5; P.receiveDamage(bm.dmg, null, false, 0, 0, false, 'Fire beam'); P.addShake(0.6); } }
      }
    }
    // all in: a wall of fire closes on the centre
    if (F.safeR > 0) {
      for (let i = 0; i < 10; i++) if (Math.random() < dt * 60 * 0.6) { const a = Math.random() * 6.28, r = F.safeR + Math.random() * 60; this.fx.flash(V3(C.x + Math.cos(a) * r, 30 + Math.random() * 160, C.z + Math.sin(a) * r), lin(1, 0.4 + Math.random() * 0.3, 0.08), 90 + Math.random() * 80, 0.25, false); }
      if (Math.hypot(P.pos.x - C.x, P.pos.z - C.z) > F.safeR) { F.burn = (F.burn || 0) - dt; if (F.burn <= 0) { F.burn = 0.4; P.receiveDamage(14, null, false, 0, 0, true, 'Wall of fire'); } }
    }
  }

  // ------------------------------------------------------------------ rounds
  update(dt) {
    this.time += dt;
    const P = this.player;
    this.flowTimer -= dt;
    if (this.net.role === 'client') { this.instaKill = Math.max(0, this.instaKill - dt); this.doublePoints = Math.max(0, this.doublePoints - dt); if (this.descent) this.descent.tick(dt); return; }
    if (this.flowTimer <= 0) { this.flowTimer = 0.3; this.navRebuild(P.dead && this.net.alivePositions().length ? this.net.alivePositions()[0] : P.pos, this.net.alivePositions()); }
    this.instaKill = Math.max(0, this.instaKill - dt);
    this.doublePoints = Math.max(0, this.doublePoints - dt);
    if (this.final && (this.final.gate || this.final.active)) return;   // the rounds stop once the vault is open
    if (this.range) { this.range.tick(dt); return; }   // the training ground (range.js) runs instead of the Descent's rules
    if (this.descent) { this.descent.tick(dt); return; }
    switch (this.phase) {
      case 'PreGame': this.phaseTimer -= dt; if (this.phaseTimer <= 0) this.startRound(); break;
      case 'Round': this.tickRound(dt); break;
      case 'Intermission':
        this.phaseTimer -= dt;
        if (this.phaseTimer <= 0) this.startRound();
        break;
      case 'Casino': this.phaseTimer -= dt; if (this.phaseTimer <= 0) { this.closeCasino(); this.startRound(); } break;
      default: break;
    }
  }
  aliveCount() { let n = 0; for (const E of this.enemies) if (!E.dead) n++; return n; }
  // (NOTES 468) how many of the horde may be out by now: a level told in steps keeps back what belongs to the next step
  get outMax() { const R = this.descent && this.descent.rule; return R && R.outMax ? Math.min(this.toSpawn, R.outMax()) : this.toSpawn; }
  remaining() { if (this.net.role === 'client') return this.net.netRem; return Math.max(0, this.toSpawn - this.spawned) + this.aliveCount() + (this.bossRound && !this.bossSpawned ? 1 : 0); }
  // how many may be out at once
  capNow() { const infL = this.descent && INFECTION && this.player.inf ? this.player.inf.lv : 0; return Math.min(320, Math.round((this.descent && HORDE ? hordeAlive(this.round) : maxAlive(this.round)) * (1 + INF_ALIVE * infL) * (this.descent ? this.descent.capK() : 1) * (this.descent && this.descent.more ? 1 + COOP * this.descent.more : 1))); }
  // (NOTES 393) one of a swarm surge: an ordinary creature with 30% of the health, quicker, out at once and on top of the horde's count
  spawnWeak() {
    let type = this.pickEnemyType(); for (let k = 0; k < 6 && ['Flyer', 'Brute', 'Gilded'].includes(DATA.enemies[type].ai); k++) type = this.pickEnemyType();
    const Ru = this.descent && this.descent.rule, loc = (Ru && Ru.spawnAt(false)) || this.pickSpawn(false); if (!loc) return null;
    const S = this.spawnEnemy(type, loc, false, -1, SWARM_SIZE, 0.3, 0, false); if (!S) return null;
    S.swarm = true; S.baseSpeed *= 1.3; S.money = Math.max(1, Math.round(S.money * 0.35)); S.fromSpawner = true; this.spawned++; this.toSpawn++; if (this.descent) this.descent.stageN++; return S;
  }
  tickRound(dt) {
    if (this.halt.on) return;   // (NOTES 607)
    this.spawnTimer -= dt;
    const alive = this.aliveCount();
    // Pacing. A round is a steady press, not one burst and a clean-up: a fifth of the horde comes straight away and the
    // rest is let out evenly over the round's length (40s in round one, about two and a half minutes late on). If you kill
    // faster than that, the crowd around you is topped back up to a floor, so there is always a fight and never a wait.
    this.roundT = (this.roundT || 0) + dt;
    const infL = this.descent && INFECTION && this.player.inf ? this.player.inf.lv : 0;   // the more Infection you carry, the harder it comes on (data.js)
    void infL; const cap = this.capNow(), span = this.descent && this.descent.level ? Math.min(48, 34 + this.round * 7) : Math.min(150, 34 + this.round * 7), floor =   /* (NOTES 272) a level lets its horde out over the same time at every depth */ Math.max(3, Math.round(cap * 0.4));
    const allowed = this.descent && this.descent.stageN ? this.descent.allowed(span) : Math.ceil(this.toSpawn * Math.min(1, 0.2 + 0.8 * this.roundT / span));   // a Descent room lets each of its stretches out in turn
    if (alive <= 2 && this.spawned < this.toSpawn) this.spawnTimer = Math.min(this.spawnTimer, 0.3);   // never leave the player with nothing to shoot
    const quick = !!(this.descent && this.descent.level && !this.descent.ls);
    if (quick) this.refill(dt, alive, cap);
    else if (this.spawned < this.toSpawn && alive < cap && this.spawnTimer <= 0 && (this.spawned < allowed || alive < floor)) {
      const thin = alive < floor;   // the crowd has been cut down: refill it quickly
      const lvK = this.descent && this.descent.level && this.round >= 2 ? levelK(this.round) : 0, packs = 1 + Math.min(3, 1 + Math.floor(this.round / 4));   // (NOTES 272) a level from 2 on: the top spawn rate is level 2's times levelK, so a bigger horde still comes out in the same time
      this.spawnTimer = (lvK ? Math.max(0.1, (packs / 2) * 1.06 / lvK) : Math.max(0.15, 1.2 - this.round * 0.07)) * diff().spawn * (thin ? 0.5 : 1) * (this.questHeat > 0 ? 0.6 : 1) * (this.descent && this.descent.nightmare ? 0.5 : 1) / (this.descent && this.descent.more ? 1 + 0.6 * this.descent.more : 1); this.spawnOne();   // holding ground for a job draws them faster
      for (let k = 0; k < Math.min(3, 1 + Math.floor(this.round / 4)) && this.spawned < this.toSpawn && (thin ? this.aliveCount() < floor : this.spawned < allowed + 2) && this.aliveCount() < cap; k++) this.spawnOne();   // they come in packs
    }
    // a new chest turns up part-way through some rounds
    if (FEAT.buffChests && !this.midChest && this.round >= 2 && this.killed >= this.toSpawn * 0.5) { this.midChest = true; this.dropChest(); }
    if (this.bossRound && !this.bossSpawned && (this.killed >= this.toSpawn / 4 || this.spawned >= this.toSpawn)) {
      const loc = this.pickSpawn(false);
      if (loc) {
        this.bossSpawned = true;
        const bi = this.map.bosses[(Math.floor(this.round / 3) - 1) % this.map.bosses.length];   // the last boss only appears in the vault
        this.boss = this.spawnEnemy(this.map.enemies[0], loc.add(V3(0, 200, 0)), false, bi, 1, 1, 0, false);
        const B = DATA.bosses[bi];
        this.banner(`BOSS: ${B.name.toUpperCase()}`, lin(1, 0.25, 0.15), 4);
        this.audio.play('S_BossRoar', 1, 0.8);
      }
    }
    // (NOTES 330) in a level the next part (the event, then the finale or the boss) starts with up to 25 of the last lot still
    // about: they stay and fight on. Only the end of the level waits for every one of them
    const B = this.descent && this.descent.level && !this.descent.endless && !this.descent.isRaid() && this.descent.beats, slack = B && this.descent.isBossRoom() ? 40 : 0;   // the boss does not wait for the last forty
    // (NOTES 376, 413) the level's set piece comes in while the last fifth of the horde is still to come, so it never thins out before it
    if (quick && B && B.endDue()) { B.ending(); return; }
    // (NOTES 393) no hunting for the last ones: when only a few ordinary creatures are left at the end, they go with the rest
    if (B && B.ended && !B.on && !this.descent.isBossRoom() && this.spawned >= this.toSpawn && alive > 0 && alive <= 8 && !this.enemies.some((E) => !E.dead && (E.elite || E.champion || E.isBoss))) { this.lastT = (this.lastT || 0) + dt; if (this.lastT > 1.2) for (const E of this.enemies) if (!E.dead) { E.lastHitExplosive = true; E.takeHit(1e9, E.pos, V3(0, 1, 0), false); } } else this.lastT = 0;
    if (this.spawned >= this.toSpawn && alive <= slack && !(B && B.on) && (!this.bossRound || this.bossSpawned)) this.endRound();
  }
  // (NOTES 376) A level keeps the crowd full: whatever you kill is replaced as fast as you kill it, up to how many may be
  // out at once (cap), until the horde runs out. It used to be let out over four minutes however fast you cleared it, and
  // a crowd cut down came back only to two fifths of the cap.
  // How full it keeps the crowd goes by how you are doing: the faster you kill the more there are, up to the whole cap, and
  // it drops back while you are hurt (press, 0 to 1). No creature is changed. The Nightmare always fills to its cap.
  refill(dt, alive, cap) {
    const D = this.descent, P = this.player, team = [...this.net.ghosts.values()].filter((G) => G.fresh), hp = Math.min(P.dead ? 0 : P.health / Math.max(1, P.maxHealth), ...team.map((G) => (G.dead ? 0 : G.hp ?? 1)));
    if (this.roundT < 0.1 || this.press === undefined) this.press = 0.3;
    this.press = Math.max(0, Math.min(1, this.press + dt * (hp > 0.75 ? 0.04 : hp > 0.6 ? 0 : hp > 0.4 ? -0.15 : -0.5)));
    // how many you have put down a second over the last ten or so: the crowd is about nine seconds of your own killing
    if (this.roundT < 0.1 || this.killK === undefined) { this.killK = 0; this.killN = this.killed; }
    this.killK += ((this.killed - this.killN) / Math.max(dt, 1e-3) - this.killK) * Math.min(1, dt / 10); this.killN = this.killed;
    const open = this.round < 12 ? 1 : 0.5 + 0.5 * Math.min(1, this.roundT / 50);   // the late levels' crowd comes on over the first fifty seconds
    const full = D.nightmare ? cap : Math.round(open * Math.min(cap, Math.max(cap * Math.min(0.9, (0.28 + 0.2 * this.press) * (D.rule ? D.rule.crowdK() : 1)), this.killK * 9 * (0.6 + 0.4 * this.press))));
    // (NOTES 547) how many you have had about you, as an average of the last half minute; the last wave brings a quarter more than that, and brings them faster (it brought two or three times as many)
    const last = !!(D.rule && D.rule.lastOn); if (!last && (this.spawned < this.outMax || this.crowdN === undefined)) this.crowdN = this.crowdN === undefined || this.roundT < 8 ? alive : this.crowdN + (alive - this.crowdN) * Math.min(1, dt / 28);      // (NOTES 613) only while more are still to come: the time at a lock, with hardly anybody left about, counted too, and where the last part begins right after one it had seventeen in it instead of eighty
   
    const gap = Math.min((last ? D.rule.lastCap() : full) - alive, this.outMax - this.spawned); if (gap <= 0) { this.fillN = 0; return; }
    const lvK = this.round >= 2 ? levelK(this.round) : 0.6, nm = D.nightmare ? 2 : 1, more = 1 + COOP * (D.more || 0);
    this.fillN = Math.min(8, (this.fillN || 0) + dt * (1.4 * lvK * nm * more + 0.5 * gap) * (D.rule ? D.rule.fillK() : 1) * (last ? 2.6 : 1) * Math.min(1, 0.25 + this.roundT / 12));   // it builds over the first ten seconds
    for (let k = 0; k < 2 && this.fillN >= 1 && this.spawned < this.outMax; k++) { const n0 = this.spawned; this.spawnOne(); this.fillN -= Math.max(1, this.spawned - n0); }
  }
  // Chests are not all there from the start: a few are, and more turn up as the rounds go by, somewhere in a district
  // you have opened. Better ones come later. Never more than six waiting at once.
  dropChest() {
    if (this.net.role === 'client' || !this.spawnChest || this.descent) return;
    const waiting = this.interactables.filter((I) => { if (I.type !== 'Chest' || I.opened || Math.abs(I.pos.y - this.zoneZ(I.pos.x, I.pos.z)) > 300) return false; const Z = this.zones[this.zoneAt(I.pos)]; return Z && Z.unlocked; }).length;   // unopened chests you can already reach
    if (waiting >= 7) return;
    const r = this.round, W = r < 4 ? [70, 30, 0, 0] : r < 8 ? [45, 40, 15, 0] : r < 14 ? [28, 40, 26, 6] : [18, 34, 32, 16];
    let roll = Math.random() * 100, tier = 0; for (let i = 0; i < 4; i++) { roll -= W[i]; if (roll < 0) { tier = i; break; } }
    const open = this.zones.map((Z, i) => i).filter((i) => this.zones[i].unlocked && this.zones[i].spawns && i !== this.casinoZone);
    for (let k = 0; k < 6; k++) {
      const zi = open[randInt(0, open.length - 1)], C = this.spawnChest(zi, tier);
      if (C) { this.net.chestDropped(C, tier, zi); this.player.toast(`A ${['wooden', 'iron-bound', 'gilt', 'reliquary'][tier]} chest has turned up in ${this.zones[zi].name}`, ['#c9a46a', '#aab4c4', '#ffcd5a', '#c58cff'][tier]); this.audio.play('S_Door', 0.6, 1.5); this.fx.flash(C.pos.clone().add(V3(0, 80, 0)), lin(1, 0.85, 0.4), 220, 1.2, true); return C; }
    }
    return null;
  }
  startRound() {
    this.round++;
    this.toSpawn = zombieCount(this.round);
    this.bossRound = this.round % 3 === 0;   // a boss every third round, round and round the map's list; the last boss waits in its own room until you open the way
    if (this.bossRound) this.toSpawn = Math.max(6, Math.floor(this.toSpawn * 6 / 10));
    if (this.net.role === 'host') { this.toSpawn = Math.round(this.toSpawn * (1 + COOP * this.net.ghosts.size)); if (this.player.dead) this.player.revive(); }
    this.spawned = 0; this.killed = 0; this.bossSpawned = false; this.boss = null; this.powerupsThisRound = 0; this.tonicsThisRound = 0; this.grenadesThisRound = 0; this.ammoThisRound = 0; this.spawnTimer = 1.5; this.roundT = 0; this.midChest = false;
    if (FEAT.buffChests && this.round >= 2) { this.dropChest(); if (this.round % 4 === 0) this.dropChest(); }   // two a round and a third every fourth: half as many again as before
    this.phase = 'Round';
    if (this.barricadeT === undefined) this.casinoInit();
    Meta.roundStarted(this.round, this.map.id);
    this.banner(`ROUND ${this.round}`, lin(0.85, 0.08, 0.06), 3.5, 'round');
    if (this.round === 1 && this.quest.def) this.hud.toast(`The rounds do not end. ${this.quest.def.name[0]}${this.quest.def.name.slice(1).toLowerCase()} to reach the last boss.`, '#ffd24d');
    this.hud.roundFlash = 1;
    this.player.onRoundStarted(this.round);
  }
  endRound() {
    if (this.descent) { if (this.descent.beats && this.descent.level && this.descent.beats.hordeOver()) return; if (!this.descent.isBossRoom()) this.descent.clear(); else this.descent.hordeDone(); return; }   // (NOTES 279) the event and the finale first
    this.phase = 'Intermission'; this.phaseTimer = 8;   // long enough to reload and look round, not long enough to get bored
    this.player.onRoundEnded(this.round);

    this.player.onCasinoOpened();
    if (this.round % 3 === 0) this.banner(`ROUND ${this.round} CLEAR`, lin(1, 0.75, 0.2), 4);
    else this.banner(`ROUND ${this.round} CLEAR`, [0.95, 0.95, 0.92], 3);
  }
  // The casino never closes. Its doors stand open and enemies can follow you in; the only protection is the
  // barricade (60s, then a 3 minute cooldown), thrown from the lever inside or with B.
  casinoInit() {
    for (const D of this.casinoDoors) { D.setOpen(true); this.NavBlockBox(D.navBox, -1); }
    this.env.setCasinoMood(this.mapId === 0);
    this.barricadeT = 0; this.barricadeCd = 0; this.fireSaleT = 0;
  }
  openCasinoPath() {
    const plaza = 4;
    for (let step = 0; step < 2 && this.zones[plaza] && !this.zones[plaza].unlocked; step++) {
      let best = null, bestReach = false;
      for (const D of this.interactables) {
        if (D.type !== 'Door' || D.cost < 0 || D.open || !this.zones[D.zoneA] || !this.zones[D.zoneB]) continue;
        const a = this.zones[D.zoneA].unlocked, b = this.zones[D.zoneB].unlocked;
        if (a === b) continue;
        const far = a ? D.zoneB : D.zoneA, reach = far === plaza;
        if (!best || (reach && !bestReach) || (reach === bestReach && D.cost < best.cost)) { best = D; bestReach = reach; }
      }
      if (!best) break;
      this.openDoor(best);
      this.banner('A PATH HAS OPENED', lin(1, 0.8, 0.3), 4);
    }
  }
  setBarricade(on) {
    for (const D of this.casinoDoors) { D.setOpen(!on); this.NavBlockBox(D.navBox, on ? 1 : -1); }
    this.audio.play('S_Door', 0.9, on ? 0.8 : 1.4);
  }
  toggleBarricade(byPos) {
    if (this.net.role === 'client') { this.net.emit('bar', {}); return; }   // the host owns the barricade
    const local = !byPos, say = (t) => { if (local) { this.hud.toast(t, '#ff5a4d'); this.audio.play('S_Deny', 0.6); } };
    if (this.barricadeT > 0) { this.barricadeT = 0; this.barricadeCd = 300; this.setBarricade(false); this.banner('BARRICADE DOWN', lin(1, 0.6, 0.2), 2.5); return; }
    if (this.barricadeCd > 0) { say(`Barricade ready in ${Math.ceil(this.barricadeCd)}s`); return; }
    if (!this.inCasino(byPos || this.player.pos)) { say('Nothing to barricade here'); return; }
    this.barricadeT = 180; this.setBarricade(true); this.banner('BARRICADE UP  -  3 MINUTES', lin(0.5, 0.9, 1), 3);
    this.evictCasino();
  }
  // while the barricade is up nothing is allowed inside: whatever is in there, or tunnels, flies or blinks in, is thrown back out
  evictCasino() {
    if (this.net.role === 'client') return;
    for (const E of this.enemies) {
      if (E.dead || E.isBoss || !this.inCasino(E.pos)) continue;
      const B = this.casinoBounds, c = V3((B.minX + B.maxX) / 2, 0, (B.minZ + B.maxZ) / 2);
      // open ground outside the walls (the usual reachability test is useless here: with the doors shut nothing outside can reach the player)
      let f = null;
      for (let k = 0; k < 40 && !f; k++) {
        const ang = Math.random() * 6.28, r = 500 + Math.random() * 2400, x = c.x + Math.cos(ang) * r, z = c.z + Math.sin(ang) * r, [cx, cy] = this.cellOf(x, z);
        if (!this.navFree(cx, cy) || this.inCasino({ x, z })) continue;
        const h = this.phys.raycast(V3(x, 300, z), V3(0, -1, 0), 500); if (h && h.point.y < 60) f = h.point.clone();
      }
      if (f) { E.burrowed = false; E.collides = true; E.pos.set(f.x, f.y + E.half + 2, f.z); E.vel.set(0, 0, 0); E.emerge = 1.5; }
    }
  }
  tickCasino(dt) {
    if (this.net.role === 'client') { if (this.fireSaleT > 0) { this.fireSaleT -= dt; this.fireSale = this.fireSaleT > 0; } return; }
    if (this.barricadeT > 0) { this.evictT = (this.evictT || 0) - dt; if (this.evictT <= 0) { this.evictT = 0.25; this.evictCasino(); } }
    if (this.barricadeT > 0) { this.barricadeT -= dt; if (this.barricadeT <= 0) { this.barricadeT = 0; this.barricadeCd = 300; this.setBarricade(false); this.banner('BARRICADE DOWN', lin(1, 0.6, 0.2), 2.5); } }
    else if (this.barricadeCd > 0) this.barricadeCd = Math.max(0, this.barricadeCd - dt);
    if (this.fireSaleT > 0) { this.fireSaleT -= dt; this.fireSale = this.fireSaleT > 0; }
  }
  openCasino() {} closeCasino() {}
  ringBell() { this.toggleBarricade(); }
  playerDied() { if (this.net.active && !this.net.allDead()) { this.deathTime = this.time; this.coopDown = true; this.hud.toast(this.player.downed ? 'You’re down. A teammate can revive you by standing next to you.' : 'You’re down. You’ll come back next round if a teammate survives.', '#ff9a4d'); return; } this.gameOver(); }
  // (NOTES 353) the Last Stand is over when everyone is down: the time goes on your record and, when it beats your
  // best, on the leaderboard (lastboard.js)
  lastStandOver() {
    const D = this.descent, LS = D && D.ls; if (!LS || LS.over) return; LS.over = true;
    let name = 'Player'; try { name = (this.net && this.net.active && this.net.name) || localStorage.getItem('dmh-name') || 'Player'; } catch (e) { /* private mode */ }
    // (NOTES 356) alone: the solo board, under your name. In a party: the group board, one entry for the party, which the
    // host sends with everyone's names; everyone sees it. Your own bests are kept apart too.
    const mates = this.net && this.net.active ? this.net.team().map((m) => m.name) : [], kind = mates.length ? 'group' : 'solo'; LS.kind = kind; LS.myName = name;
    const key = kind === 'group' ? 'lastStandGroup' : 'lastStand', t = Math.floor(LS.t); Meta.best(key, t);
    // (NOTES 357) your best is the most kills (the party's together in a group), as on the board
    let kills = this.player.kills | 0; if (kind === 'group') for (const G of this.net.ghosts.values()) if (G.fresh) kills += G.kills | 0;
    const kk = key + 'K', prev = Meta.stat(kk) || 0; LS.kills = kills; LS.prev = prev; LS.best = Math.max(prev, kills); LS.newBest = kills > prev; Meta.best(kk, kills);
    const done = () => lbTop(10, kind, name).then((L) => { LS.board = L; });
    if (Meta.practice && Meta.practice()) return;
    if (kind === 'solo') lbSubmit(t, { name, kills: this.player.kills, cls: this.player.cls ? this.player.cls.name : '', power: D.depth }, 'solo').then((ok) => { LS.sent = ok; done(); });
    else if (this.net.role === 'host') { lbSubmit(t, { names: [name, ...mates], kills, power: D.depth }, 'group').then((ok) => { LS.sent = ok; done(); }); }   // (NOTES 357) the party's kills, all together
    else setTimeout(done, 2500);
  }
  gameOver() { if (this.phase === 'GameOver') return; this.lastStandOver(); this.coopDown = false; Meta.bump('runs'); Meta.save(); this.phase = 'GameOver'; this.deathTime = this.time; this.audio.play('S_Lose', 1, 0.7); }

  // which strain of the Blight grows here: in the Descent it changes every four rooms down; each map has its own
  strainNow() { if (this.descent) { const D = this.descent; if (AIR.strain !== null && D.level && this.phase !== 'Village') return AIR.strain; return D.room >= ROOMS ? 4 : D.regionOf().strain; } return [1, 4, 3, 2, 0, 2, 0][this.mapId] ?? 0; }   // each region of the valley has its own strain
  pickEnemyType() {
    if (this.descent) return this.descent.pick();
    const er = effRound(this.round); let total = 0; const mi = this.mapId, W = DATA.enemies.map((D) => { let w = D.map === mi && er >= D.minRound ? D.weight : 0; if (w > 0 && D.ai === 'Walker') w = Math.max(3, w - this.round * 0.35); total += w; return w; });   // (the floor of 3 is for THIS map's walker: applied to every walker it sent each map's into all the others, drawn from the wrong sheet as a jumble of parts)
    let r = Math.random() * total;
    for (let i = 0; i < W.length; i++) { r -= W[i]; if (r <= 0) return i; }
    return this.map.enemies[0];
  }
  // this map's creature with a given behaviour (bosses call their own kind, never another map's)
  enemyOfAI(ai, or) { const L = this.map.enemies; let i = L.find((k) => DATA.enemies[k].ai === ai); if (i === undefined && or) i = L.find((k) => DATA.enemies[k].ai === or); return i === undefined ? L[0] : i; }
  // Where the next one comes up. Never on top of anyone (14 m), never close behind your back (26 m in the half you are
  // not looking at), and by preference on the side the horde is already on, at a middle distance: move away from the
  // fight and the fight follows you from where it was, it does not come up in front of you or at your heels. With no
  // horde yet they come up in front of you, where you can watch them dig out.
  pickSpawn(fly) {
    const Tr = this.terr, Ru = this.descent && this.descent.rule, bias = Ru && Ru.spawnBias, far = (Ru ? Ru.spawnD() : 2300) * (Ru && Ru.lastOn ? 0.75 : 1);   // (NOTES 547) the last wave comes from closer by
    const PL = this.player.pos, Ps = [this.player, ...this.net.ghosts.values()].filter((T) => T && T.pos && !T.dead), c = [];
    const f = V3(0, 0, 1); if (this.camera) { this.camera.getWorldDirection(f); f.y = 0; if (f.lengthSq() < 1e-6) f.set(0, 0, 1); f.normalize(); }
    let hx = 0, hz = 0; for (const E of this.enemies) { if (E.dead || E.isBoss || E.emerge > 0) continue; const dx = E.pos.x - PL.x, dz = E.pos.z - PL.z, d = Math.hypot(dx, dz); if (d < 150 || d > 4500) continue; hx += dx / d / Math.max(600, d); hz += dz / d / Math.max(600, d); }
    const hl = Math.hypot(hx, hz), horde = hl > 1e-7 ? [hx / hl, hz / hl] : null;
    const fair = (x, z) => { for (const T of Ps) if (Math.hypot(x - T.pos.x, z - T.pos.z) < 1400) return false; const dx = x - PL.x, dz = z - PL.z, d = Math.hypot(dx, dz) || 1; return !(-(dx * f.x + dz * f.z) / d > 0.5 && d < 2600); };
    this.spawnPoints.forEach((S, i) => {
      const Z = this.zones[S.zone];
      if (!Z || !Z.unlocked || !Z.spawns) return;
      if (this.barricadeT > 0 && this.inCasino(S.pos)) return;   // no spawning behind the barricade
      if (S.ok === undefined) { const [sx, sy] = this.cellOf(S.pos.x, S.pos.z); S.ok = this.navFree(sx, sy); }
      if (!S.ok) return;   // a spawn mark that ended up under a building
      if (Tr) { const [sx, sy] = this.cellOf(S.pos.x, S.pos.z); if (this.navDist[sy * this.navW + sx] === INF) return; }   // (NOTES 446) past a gate that is still shut
      if (!fair(S.pos.x, S.pos.z)) return;
      const dx = S.pos.x - PL.x, dz = S.pos.z - PL.z, d = Math.hypot(dx, dz) || 1, ux = dx / d, uz = dz / d;
      const score = -Math.abs(d - far) / 1000 + (horde ? 1.2 * (ux * horde[0] + uz * horde[1]) : 0.8 * (ux * f.x + uz * f.z)) + (bias ? Ru.spawnBias(S.pos.x, S.pos.z) : 0);
      c.push([score + Math.random() * 0.4, i]);
    });
    const loose = () => { for (let k = 0; k < 12; k++) { const p = this.findFreeLocationNear(PL, 1500, 3000); if (p && fair(p.x, p.z)) return p.add(V3(0, fly ? 500 : 100, 0)); } return null; };
    if (!c.length) return loose();
    c.sort((a, b) => b[0] - a[0]);
    // One of the four best marks, at a spot on or around it that is clear: never inside a wall, a barrel or a crate.
    // (A body that starts inside something is squeezed out by the collision, and the way out can be down.)
    const n = Math.min(c.length, 4), start = randInt(0, n - 1);
    for (let k = 0; k < c.length; k++) {
      const S = this.spawnPoints[c[k < n ? (start + k) % n : k][1]], base = S.pos;
      for (let t = 0; t < 6; t++) {
        const out = base.clone().add(V3(t < 5 ? frandRange(-120, 120) : 0, fly ? 500 : 100, t < 5 ? frandRange(-120, 120) : 0));
        const [cx, cy] = this.cellOf(out.x, out.z);
        if (this.navFree(cx, cy) && !this.phys.overlapsCapsule(V3(out.x, out.y + 20, out.z), 44, 90)) return out;
      }
    }
    return loose();
  }
  // at: where (rules.js puts creatures where it likes); plain: never a swarm. Gives back the creature
  spawnOne(at = null, plain = false) {
    { const Ru = this.descent && this.descent.rule; if (Ru && Ru.comes) { const r = Ru.comes(at); if (r !== undefined) return r; } }   // (NOTES 609) a level may have somebody of its own who comes next (rules_mirror.js)
    const type = this.pickEnemyType();
    const fly = DATA.enemies[type].ai === 'Flyer', Ru = this.descent && this.descent.rule;
    const loc = at || (Ru && Ru.spawnAt(fly, type)) || this.pickSpawn(fly);
    if (!loc) return null;
    let elite = false;
    if (this.round >= (this.descent && HORDE ? 2 : 4) && DATA.enemies[type].ai !== 'Gilded') elite = Math.random() < (this.descent && HORDE ? (Math.min(0.04 + 0.006 * (this.round - 2), 0.14) + INF_ELITE * (INFECTION && this.player.inf ? this.player.inf.lv : 0)) * eliteK(DATA.enemies[type].ai) : Math.min(0.03 + 0.01 * (this.round - 4), 0.25));   // with the bigger hordes a smaller share are elites
    // (NOTES 263) a swarm: six small, quick, weak ones in a line, where this stretch of the valley sends them
    { const Q = !plain && this.descent && this.descent.level ? asksOf(this.descent.level) : null, ai = DATA.enemies[type].ai;
      const cp = this.descent && this.descent.roster && this.descent.roster.cap ? this.descent.roster.cap[DATA.enemies[type].model] : 0;   // (NOTES 607) and never six of a kind there must only be a few of: it could be six witches, or six Chanters
      if (Q && (Q.swarm || this.forceSwarm > 0) && !elite && !fly && ai !== 'Brute' && ai !== 'Gilded' && !(cp && cp < 10) && this.toSpawn - this.spawned >= 6 && (this.forceSwarm > 0 || Math.random() < Q.swarm)) {
        if (this.forceSwarm > 0) this.forceSwarm--;   // (NOTES 279) a swarm surge asks for them
        const a = Math.random() * 6.283, sx = Math.cos(a), sz = Math.sin(a); let n = 0;
        for (let k = 0; k < 6; k++) { const at = loc.clone().add(V3(sx * (k - 2.5) * 70, 0, sz * (k - 2.5) * 70)), [cx, cy] = this.cellOf(at.x, at.z); const S = this.spawnEnemy(type, this.navFree(cx, cy) ? at : loc.clone(), false, -1, SWARM_SIZE, 0.3, 0, false); if (S) { S.swarm = true; S.baseSpeed *= 1.3; S.money = Math.max(1, Math.round(S.money * 0.35)); S.fromSpawner = true; n++; if (Ru) Ru.born(S); } }
        this.spawned += n; this.tip('askSwarm', 'A swarm: six weak enemies in a line. Guns that pierce, split or explode work best.'); return null;
      } }
    const E = this.spawnEnemy(type, loc, elite, -1, 1, 1, 0, false); if (E) { this.spawned++; E.fromSpawner = true; if (Ru) Ru.born(E); } return E;
  }
  spawnEnemy(def, loc, elite, boss, scaleMul, healthMul, affixes, splitChild) {
    // a creature belongs to one map and is drawn from that map's sheet: anything asked for from another map becomes this map's creature of the same kind
    if (!this.descent && DATA.enemies[def] && DATA.enemies[def].map !== this.mapId) def = this.enemyOfAI(DATA.enemies[def].ai, 'Walker');
    const E = new Enemy(this, def, loc, Math.max(1, this.round), elite, boss, scaleMul, healthMul, affixes, splitChild);
    this.enemies.push(E);
    return E;
  }
  // shared (NOTES 275): someone else in the party killed it. Its kill (gun XP, kill effects, counts) is theirs, but
  // every player's game rolls its own drops for every enemy that dies: spores, mods and the rest, ammo and grenades.
  enemyKilled(E, headshot, shared) {
    if (this.descent && this.descent.rule) { this.descent.rule.fell(E); if (this.net.role !== 'client') this.descent.rule.died(E, headshot); }   // (NOTES 377)
    if (E.noPay) this.extraK = (this.extraK || 0) + 1;   // (NOTES 414) one that a level's rule added: it does not count toward the horde
    if (!shared) { this.killed++; if (E.fromSpawner) this.hordeK = (this.hordeK || 0) + 1; this.totalKills++;   /* (NOTES 468) hordeK: those the horde let out, not the pieces they split into */ this.quest.killed(E); this.net.killed(E, headshot); }
    shared = !!shared || (this.net.role === 'host' && !!E.netKiller && !E.isBoss);   // a teammate's kill: their client pays its kill
    const P = this.player, loc = (E.dropAt || E.pos).clone();   // (NOTES 458) what fell into the deep leaves what it had where you can get it
    const rest = E.isBoss && this.enemies.some((O) => O !== E && !O.dead && O.isBoss && O.bossIndex === E.bossIndex);   // a boss that has split (or has a twin) is beaten when the last of it goes
    if (shared) { if (this.descent && !this.range) P.sporeDrop(E); } else {
    if (E.champion) Meta.bump('champs');   // whoever killed it (NOTES 149, 151)
    P.onEnemyKilled(E, headshot);
    if (!this.descent && (E.has('Gilded') || E.ai === 'Gilded')) this.pickups.spawn('MoneyBag', loc.clone().add(V3(60, 0, 0)), 300 + this.round * 40);
    if (E.isBoss && !rest) {
      this.splitSaid = 0;
      if (!this.descent) this.pickups.spawn('MaxAmmo', loc.clone().add(V3(0, 0, 150)));
      if (!this.descent) this.pickups.spawn('MoneyBag', loc.clone().add(V3(0, 0, -150)), 1500 + this.round * 100);
      Meta.bossKilled(!!E.boss.final, difficulty()); if (this.player.cls) Meta.addClsXp(this.player.cls.id, E.boss.final ? 8 : 4);   // (NOTES 331) a boss is worth a lot of class XP
      if (E.boss.final && !this.range && !(this.descent && this.descent.level)) this.levelComplete();   // (NOTES 379) in a level her fall is played out first, and the level clears after it
      // its fall: the world slows, it comes apart in fire, and the name goes up one last time
      this.hud.bossDown = { t: 0, name: E.boss.name }; this.hitstop = Math.max(this.hitstop || 0, 0.8); this.shakeAt(loc, 1600);
      if (!E.bossFall) for (let i = 0; i < 5; i++) { const at = loc.clone().add(V3((Math.random() - 0.5) * 220 * E.bodyScale, (40 + Math.random() * 160) * E.bodyScale, (Math.random() - 0.5) * 220 * E.bodyScale)); this.fx.explosion(at, 260 + i * 60, lin(1, 0.55 + Math.random() * 0.3, 0.2)); }
      this.audio.play('S_BossRoar', 0.8, 0.6);
    }
    }   // (NOTES 275) the killer's part ends here; the drops below come in everyone's game
    // Supplies off the dead are budgeted per round, not per kill, so a horde of four hundred does not bury you in
    // them: `per` is the chance that spreads the round's allowance over the round's kills, and each kind has a cap.
    const nKills = Math.max(10, ((this.descent && this.descent.endless ? this.descent.lapN : this.toSpawn) || 10) / (this.descent && this.descent.level ? 5 : 1)), sup =   /* (NOTES 270) endless: paced by one lap of the horde */   // a level is five stretches of horde: drops are paced per stretch (NOTES 138)
      (allow, most) => Math.min(most, allow / nKills) * (E.elite ? 5 : E.variant ? 2.5 : 1);
    // tonics are permanent, so they are rare: about one every three rounds, never two in a round
    if (!(this.descent && this.descent.level) && !E.isBoss && this.tonicsThisRound < 1 && Math.random() < sup(0.3, 0.02)) { this.tonicsThisRound++; this.pickups.spawn('Tonic', loc.clone().add(V3(-40, 0, 30)), P.rollTonic()); }
    // every boss leaves a buff; later bosses lean toward the higher rarities
    // the last piece of a boss that came apart drops what the whole of it would have
    const lastPiece = E.isBoss && E.splitRoot && !rest; if (lastPiece) E.noLoot = false;
    if (this.descent && !(E.isBoss && rest)) this.descent.dropBuff(E, loc);
    if (!this.descent && E.isBoss && !E.boss.final && !E.noLoot && !rest) {
      const k = this.descent ? Math.min(4, Math.floor(this.round / 5)) : Math.min(4, Math.max(0, Math.floor(this.round / 3) - 1)), T = [[0, 60, 35, 5, 0], [0, 30, 50, 18, 2], [0, 0, 50, 40, 10], [0, 0, 25, 50, 25], [0, 0, 0, 50, 50]][k];
      let r = Math.random() * 100, ri = 1; for (let q = 0; q < 5; q++) { r -= T[q]; if (r <= 0) { ri = q; break; } }
      const u = rollBuff(ri, P.upgradeStacks, P.cls.id); if (u >= 0) this.pickups.spawn('Buff', loc.clone().add(V3(120, 0, 120)), u);
    }
    { // grenades: about one a round (the Bomber finds nearly two), never more than two (four)
      const bomber = P.cls.id === 'bomber';
      const gk = 1 + P.stat('GrenadeDrops'), ak = 1 + P.stat('AmmoDrops');   // Bandolier and Scavenger (character mods): up to three times as often
      if (!E.isBoss && this.grenadesThisRound < (bomber ? 4 : 2) * gk && Math.random() < sup(bomber ? 1.8 : 0.9, 0.03) * gk) { this.grenadesThisRound++; this.pickups.spawn('Grenade', loc.clone().add(V3(-40, 0, 0)), P.classGrenade(GRENADE_ROLL())); }   // drawn as the grenade you will get
      // magazines: two or three a round, a little more as the hordes grow, capped
      const am = this.descent ? 1.5 : 1;   // the Descent has no max-ammo drops, so its ammo comes half again as often
      if (!E.isBoss && this.ammoThisRound < (4 + Math.floor(this.round / 8)) * am * ak && Math.random() < Math.min(0.035, (2.2 + this.round * 0.08) / nKills) * am * ak) { this.ammoThisRound++; this.pickups.spawn('Ammo', loc.clone().add(V3(40, 0, 0))); }
      // power-ups: about one a round, two at most
      if (!E.isBoss && !this.descent && this.powerupsThisRound < 2 && Math.random() < Math.min(0.022, 1.1 / nKills)) {
        this.powerupsThisRound++;
        this.pickups.spawn(['MaxAmmo', 'InstaKill', 'DoublePoints', 'Nuke', 'FireSale'][randInt(0, 4)], loc);
      }
    }
  }
  enemyEscaped(E) {
    this.fx.flash(E.pos, lin(1, 0.85, 0.3), 80, 0.3, true);
    E.dead = true; E.remove = true; E.puppet.visible = false; if (E.fromSpawner) this.hordeK = (this.hordeK || 0) + 1;   // (NOTES 506) gone is gone: he was still counted among those left
  }
  activatePowerup(type) {
    const P = this.player;
    switch (type) {
      case 'MaxAmmo': P.refillAll(); this.banner('MAX AMMO', lin(0.3, 0.7, 1), 2.5); break;
      case 'InstaKill': this.instaKill = 30; this.banner('INSTA-KILL', lin(1, 0.2, 0.2), 2.5); break;
      case 'DoublePoints': this.doublePoints = 30; this.banner('DOUBLE MONEY', lin(1, 0.85, 0.2), 2.5); break;
      case 'Nuke': {
        this.banner('NUKE', lin(1, 0.5, 0.1), 2.5);
        P.addShake(1.5);
        const list = this.enemies.filter((E) => !E.dead && !E.isBoss);
        for (const E of list) { this.fx.explosion(E.pos, 120, lin(1, 0.6, 0.2)); E.lastHitExplosive = true; E.kill(P, false); }
        this.audio.play('S_Explosion', 1, 0.7);
        P.addMoney(400, false);
        break;
      }
      case 'FireSale': this.fireSale = true; this.fireSaleT = 30; this.banner('EVERYTHING HALF PRICE FOR 30s', lin(0.9, 0.3, 1), 3.5); break;
      default: break;
    }
  }
  openDoor(D) {
    if (!D || D.open) return;
    D.setOpen(true);
    this.net.doorOpened(D);
    this.NavBlockBox(D.navBox, -1);
    const c = D.box3.getCenter(V3(0, 0, 0));
    this.fx.dust(c.clone().setY(c.y - 150), lin(0.3, 0.25, 0.2), 200);
    for (let i = 0; i < 14; i++) {
      const v = V3(frandRange(-1, 1), frandRange(0.5, 1.4), frandRange(-1, 1)).multiplyScalar(frandRange(300, 700));
      this.fx.add({ pos: c.clone().add(V3(frandRange(-80, 80), frandRange(-150, 150), frandRange(-80, 80))), vel: v, gravity: 1800, life: frandRange(1.2, 2), size0: frandRange(30, 60), size1: 30,
        rot: Math.random() * 360, rotVel: frandRange(-600, 600), groundY: this.fx.groundY(c, 600), bounce: 0.3, c0: [0.55, 0.36, 0.22, 1], fadeOut: 0.3, tex: 'FX_Gib_Bone', kind: 'sprite' });
    }
    this.unlockZone(D.zoneA); this.unlockZone(D.zoneB);
    // a district has several gates: once you are in, the others swing open too (nobody pays twice for one district)
    for (const O of this.interactables) if (O.type === 'Door' && !O.open && O.cost >= 0 && this.zones[O.zoneA] && this.zones[O.zoneB] && this.zones[O.zoneA].unlocked && this.zones[O.zoneB].unlocked) { O.setOpen(true); this.NavBlockBox(O.navBox, -1); }
    this.navRebuild(this.navTarget || this.player.pos);
  }
  unlockZone(z, silent = false) {
    const Z = this.zones[z];
    if (!Z || Z.unlocked) return;
    Z.unlocked = true;
    for (const O of this.zones) if (O.group !== undefined && O.group === Z.group) O.unlocked = true;   // a district is one or more rectangles that open together
    for (const C of this.zoneCeilings || []) if (C.a >= 0 && C.b >= 0 && this.zones[C.a].unlocked && this.zones[C.b].unlocked) C.blk.enabled = false;   // both sides open: nothing stops you going over
    if (z !== 0 && !silent) this.banner(`${Z.name.toUpperCase()} OPENED`, [0.95, 0.9, 0.8], 2.5);
  }

  // ------------------------------------------------------------------ frame
  step(dt, input) {
    if (!(dt > 0)) return;   // (NOTES 542) no time has gone by: nothing in here is made for a step back
    const P = this.player;
    this.rawDt = dt; this.stepN = (this.stepN || 0) + 1;
    // hit-stop is a beat, not a state: small ones chained back to back (a fast melee or parry build) are cut off after
    // a third of a second so the game never sits in slow motion; the big ones (a boss's entrance, act, fall) run out
    if (this.hitstop > 0) { this.hsRun = (this.hsRun || 0) + dt; if (this.hsRun > 0.3 && this.hitstop < 0.25) this.hitstop = 0; } else this.hsRun = Math.max(0, (this.hsRun || 0) - dt * 2);
    if (this.hitstop > 0) { this.hitstop -= dt; dt *= 0.15; }
    // in the village nothing is fought: no shooting, no aiming, no blades, grenades or class abilities, only walking about
    if (this.village && this.village.on) { const rg = this.abPrev || (this.village.rng && this.village.rng.on);   // (NOTES 323) at the Firing Range your guns work: shoot, aim, reload, change guns
      input = Object.assign({}, input, rg ? { melee: 0, wield: 0, grenade: 0, barricade: 0, grapple: 0, back: 0, choice: [0, 0, 0, 0] } : { fire: false, aim: false, firePressed: 0, reload: 0, melee: 0, wield: 0, grenade: 0, barricade: 0, grapple: 0, next: 0, prev: 0, back: 0, choice: [0, 0, 0, 0] }); this.village.tick(dt); }
    if (this.village && this.village.on) this.audio.music(this.village.nearCasino() ? 'casino' : 'village'); else
    this.audio.music(this.phase === 'GameOver' ? 'off' : this.final && this.final.active ? 'boss' : this.phase === 'Round' ? (this.boss && !this.boss.dead ? 'boss' : 'fight') : 'calm');
    this.tickCasino(dt);
    if (this.phase !== 'GameOver') this.update(dt);
    for (const ev of Meta.popEvents()) {
      // (NOTES 393) a level gained: the badge at the top (hud_play.js levelUp). In the village it was a ball used at a window, which shows it itself
      const quiet = !!(this.village && this.village.on);
      if (ev.type === 'clslevel') { const C = CLASSES.find((c) => c.id === ev.cls); if (!quiet) { this.hud.levelUp({ key: 'c' + ev.cls, name: C ? C.name : ev.cls, level: ev.level, line: `+${CP_PER_LV} class points to spend in training`, col: C ? C.hex : '#7fd3ff', src: `ui/cls/${ev.cls}.webp` }); this.audio.play('S_LevelUp', 0.6); } this.player.levelHp(); continue; }
      if (ev.type === 'mastery') { this.banner(`MASTERY LEVEL ${ev.level}`, lin(1, 0.8, 0.2), 5); { const W = DATA.weapons.find((w) => gunMl(w) === ev.level); if (W) { this.hud.toast(`${W.name} can drop now`, RARITY_HEX[W.rarity]); if (this.player) this.player.gunLate = true; } }   /* (NOTES 479, 483) */ this.audio.play('S_LevelUp', 0.8, 0.85); continue; }
      if (ev.type === 'cos') { this.hud.toast(`New cosmetic: ${ev.name}`, '#ffd24d'); } else if (ev.type === 'ms') { if (ev.banner) this.banner(ev.banner, lin(1, 0.8, 0.2), 4); if (ev.toast) this.hud.toast(ev.toast, '#ffd24d'); } else { if (!quiet) { this.hud.levelUp({ key: 'g' + ev.name, name: ev.name, level: ev.level, line: ev.max ? (Meta.canEvolve(ev.name) ? 'Max level. Evolve it at the Lectern to unlock its special effect' : 'Max level') : `+${Math.round(gunDamage(ev.level) * 100)}% damage${ev.slot ? '. New mod slot' : ''}`, hot: !!(ev.slot || ev.max), col: '#f2bb3c', gun: true, src: this.gunThumb ? this.gunThumb(ev.name) : '' }); this.audio.play('S_LevelUp', ev.slot || ev.max ? 0.6 : 0.4, 1.15); } }   /* (the gun in your hands was made anew here, though nothing of it had changed: NOTES 542) */
    }
    this.metaSave = (this.metaSave || 0) + dt; if (this.metaSave > 10) { this.metaSave = 0; Meta.save(); }
    if (this.phase === 'GameOver') this.time += dt; // keep the clock running so the death card fades in and accepts a restart
    P.update(dt, input);
    // A big horde: an ordinary enemy more than 22 m away is stepped every other frame with the time it missed (half of
    // them one frame, half the next). Near ones, bosses and the dead are stepped every frame.
    // (NOTES 444) with more than 120 about: from 13 m on it is every other frame, past 30 m every third, past 45 m every fourth; on the
    // frames in between its body is slid along the way it was going, so it does not judder
    const crowd = this.enemies.length > 80, big = (this.packed = this.enemies.length > 120), lodF = (this._lodF = ((this._lodF || 0) + 1) % 12);
    const halt = this.halt; if (halt.on) for (const E of this.enemies) if (!E.haltK) halt.hold(E);   /* (NOTES 607) */
    for (const E of this.enemies) {
      if (E.haltK) continue;
      if (crowd && !E.dead && !E.isBoss && !E.remote && !E.raidHeart) {
        const dx = E.pos.x - P.pos.x, dz = E.pos.z - P.pos.z, d2 = dx * dx + dz * dz, k = !big ? (d2 > 4840000 ? 2 : 1) : d2 > 20250000 ? 4 : d2 > 9000000 ? 3 : d2 > 1690000 ? 2 : 1;
        if (k > 1 && (E.id + lodF) % k && (E.lodDt || 0) + dt < 0.09) { E.lodDt = (E.lodDt || 0) + dt; const f = E.puppet && E.puppet.feet; if (f && big && E.grounded && !(E.emerge > 0)) { f.x += E.vel.x * dt; f.z += E.vel.z * dt; } continue; }
      }
      const d = dt + (E.lodDt || 0); E.lodDt = 0; E.update(Math.min(d, 0.1));
    }
    this.tickFinal(dt);
    this.quest.tick(dt); this.mech.tick(dt); this.questHeat = Math.max(0, (this.questHeat || 0) - dt);
    if (this.map.ambient && !halt.on && !this.inVault(P.pos)) this.map.ambient(this, dt);
    if (this.descent) { const A = this.descent.A(); if (A && A.dest && A.dest.ambient && !halt.on) A.dest.ambient(this, dt, A); }   // a destination's own air (spores, seeds, drips)
    this.net.tick(dt);
    this.tips(dt);
    if (this.pings) { for (const p of this.pings) p.t += dt; this.pings = this.pings.filter((p) => p.t < 7); }
    if (!this.net.active && this.player.input && this.player.input.ping && !this.player.dead && !this.player.inMenu()) this.ping();
    this.guard.bodies(dt);   // (NOTES 463)
    if (this.net.role !== 'client' && !halt.on) { this.separate(dt); this.unstick(dt); this.tickStragglers(dt); }
    this.enemies = this.enemies.filter((E) => !E.remove);
    if (!halt.on) kinWorld(this);
    this.projectiles.update(dt);
    if (!halt.on) this.hazards.update(dt);
    traitsPlayerTick(this, dt);
    this.pickups.update(dt);
    for (const I of this.interactables) I.update(dt);
    if (this.audio.radio) this.audio.radio.tick(dt);
    if (this.interactables.some((I) => I.remove)) {
      for (const I of this.interactables) if (I.remove) { (this.goneChests = this.goneChests || []).push([I.pos.x, I.pos.z]); this.scene.remove(I.group); if (this.player.focus === I) this.player.focus = null; }
      this.interactables = this.interactables.filter((I) => !I.remove);
    }
    this.fx.update(dt);
    // zone atmosphere
    const z = this.zoneAt(P.pos);
    if (z >= 0) this.zone = z;
    this.env.update(dt, this.camera.position, this.map.palette ? (this.inVault(P.pos) ? 'vault' : (this.zones[this.zone] ? this.zones[this.zone].group : this.env.zone)) : this.inVault(P.pos) ? 7 : this.zone);
    halt.tick(this.rawDt);
    // audio listener + ambience
    const fwd = new THREE.Vector3(); this.camera.getWorldDirection(fwd);
    this.audio.setListener(this.camera.position, fwd, V3(0, 1, 0));
    if (this.descent) this.audio.ambience(this.descent.bed(), 0.3);   // every room has its own air: stone, cave, machinery, fire, water or wind
    else this.audio.ambience('S_AmbWind', this.map.wind !== undefined ? this.map.wind : this.zone === this.casinoZone ? 0.05 : 0.22);

  }
  // Enemies get shoved by each other, by knockback and by closing doors. Anything that ends up inside a blocked
  // nav cell is walked back out to the nearest open one; anything that makes no progress for 5s is respawned.
  // Move an enemy that cannot reach the fight to open, reachable ground near the player (out of arm's reach), clawing up again.
  // the underside of the roof over a place, where the map has one (the Descent's rooms do)
  ceilAt(p) { return this.descent ? this.descent.ceilAt(p) : Infinity; }
  // Nothing is ever moved next to you. An enemy that can never reach the fight (lost off the walking grid, wedged, or
  // fallen out of the world) is taken out where you cannot see it, and if it came from the spawner its place is given
  // back, so a fresh one comes in by the fair rule. Bosses and things that stand where they are put are never taken.
  recycle(E) {
    if (!E || E.dead || E.isBoss || E.raidHeart || E.rangeTarget || E.ai === 'Totem') return false;
    E.dead = true; E.remove = true; if (E.puppet) E.puppet.visible = false;
    if (E.fromSpawner && this.spawned > 0) this.spawned--;
    return true;
  }
  // (NOTES 615) who is taken out while you look at him goes in a puff of dust
  puffAt(E) { this.fx.dust(E.pos.clone().setY(E.pos.y - E.half * 0.4), [0.56, 0.52, 0.46], E.radius * 2.4 + 60); }
  // nobody has this place before him
  behindYou(p) { const L = [[this.player.pos, this.player.yaw || 0]]; for (const G of this.net.ghosts.values()) if (G.fresh) L.push([G.pos, G.yaw || 0]); return L.every(([q, y]) => { const dx = p.x - q.x, dz = p.z - q.z, d = Math.hypot(dx, dz) || 1; return (-Math.sin(y) * dx - Math.cos(y) * dz) / d < 0.25; }); }
  // the last few enemies of a round hurry, show on the HUD, and are pulled in if they are lost or far away
  stragglers() { return this.phase === 'Round' && this.spawned >= this.toSpawn ? this.enemies.filter((E) => !E.dead && !E.isBoss) : []; }
  tickStragglers(dt0) {
    if (this.net.role === 'client') return;
    const last = this.spawned >= this.toSpawn && this.aliveCount() <= 6, turns = this.enemies.length > 80, t4 = (this.stepN + 2) & 3, dt = turns ? dt0 * 4 : dt0;
    for (const E of this.enemies) {
      if (turns && (E.id & 3) !== t4) continue;
      if (E.dead || E.isBoss || E.ai === 'Flyer' || E.emerge > 0) continue;
      if (E.heldT > this.time) { E.hurry = last; E.lostT = E.farT = 0; continue; }   // (NOTES 584) somebody else moves it: it is not lost (a crew in its boat)
      E.hurry = last;
      // nowhere to walk from here (sealed room, off the nav grid): never leave it waiting
      const ci = this.cellAt(E.pos.x, E.pos.z), lost = !E.burrowed && ci >= 0 && this.navBlock[ci] === 0 && this.navDist[ci] === INF;
      E.lostT = lost ? (E.lostT || 0) + dt : 0;
      const T = this.net.targetOf(E), dT = Math.hypot(E.pos.x - T.pos.x, E.pos.z - T.pos.z), far = dT > (last ? 3400 : 5200) && !(dT < 4200 && E.canSee(T.pos));   // only the truly lost: one that is a room away, or can see you, walks
      E.farT = far ? (E.farT || 0) + dt : 0;   // far ones are not moved: they close the gap at a run (enemies.js, catch-up)
      if (last && E.burrowed && E.burrowT > 6) E.surface = true;   // one of the last few, tunnelling too long, comes up where it is
      if (E.lostT > 3 && !(this.barricadeT > 0) && !E.canSee(T.pos)) this.recycle(E);
      // (NOTES 613) no way to you, but it sees you across the water: who fights hand to hand stood over there for good, with a mark on your screen. Behind your back it goes after twelve seconds, in front of you after twenty five
      else if (E.lostT > 12 && !(this.barricadeT > 0) && dT > Math.max(1500, 1.3 * (E.def.range || 0)) && !(E.windup > 0) && (E.lostT > 25 || this.behindYou(E.pos))) { if (E.lostT > 25) this.puffAt(E); this.recycle(E); }
    }
  }
  unstick(dt0) {
    const turns = this.enemies.length > 80, t4 = this.stepN & 3;   // (NOTES 606) in a crowd each is looked at every fourth step, with the time that passed, unless it is just being brought back
    for (const E of this.enemies) {
      const busy = E.slideT > 0 || E.offCell; if (turns && !busy && (E.id & 3) !== t4) continue; const dt = turns && !busy ? dt0 * 4 : dt0;
      if (E.dead || E.collides === false || E.burrowed || E.emerging || E.heldT > this.time || E.ai === 'Flyer' || E.isBoss || (!E.grounded && this.terr && (this.terr.decks || this.terr.airy))) continue;   // (NOTES 458) in the air over a drop: let it fall
      E.wallT = (E.wallT || 0) - dt;
      if (E.wallT <= 0) { E.wallT = 0.3; E.inWall = this.phys.overlapsCapsule(V3(E.pos.x, E.pos.y + 16, E.pos.z), E.radius * 0.6, Math.max(E.radius * 0.6, E.half - 18)) ? (E.inWall || 0) + 1 : 0; }
      if (E.inWall >= 2) {   // wedged in geometry for more than half a second: it slides back out onto the nearest open ground (never a jump)
        const f = this.findFreeLocationNear(E.pos, 60, 500);
        if (f) { const h = this.phys.raycastDown(V3(f.x, E.pos.y + 150, f.z), 900, true); E.slideTo = V3(f.x, (h ? h.point.y : f.y) + E.half + 1, f.z); E.slideT = 0.6; E.anchorAt = null; }
        E.inWall = 0;
      }
      if (E.slideT > 0) { E.slideT -= dt; const k = Math.min(1, dt * 9); E.pos.lerp(E.slideTo, k); E.vel.set(0, 0, 0); if (E.pos.distanceTo(E.slideTo) < 12) E.slideT = 0; }
      if ((E.offCell = !this.freeAt(E.pos.x, E.pos.z))) {
        const [cx, cy] = this.cellOf(E.pos.x, E.pos.z); let best = null, bd = 1e9;
        for (let r = 1; r <= 4 && !best; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
          if (Math.max(Math.abs(dx), Math.abs(dy)) !== r || !this.navFree(cx + dx, cy + dy)) continue;
          const [x, z] = this.cellCenter(cx + dx, cy + dy), d = (x - E.pos.x) ** 2 + (z - E.pos.z) ** 2;
          if (d < bd) { bd = d; best = [x, z]; }
        }
        if (best) { const k = Math.min(1, dt * 8); E.pos.x += (best[0] - E.pos.x) * k; E.pos.z += (best[1] - E.pos.z) * k; E.anchorAt = null; }   // (a worm's hole goes with it)
      }
      E.stuckT = (E.stuckT || 0) + dt;
      if (!E.stuckAt) E.stuckAt = E.pos.clone();
      const ST = this.net.targetOf(E), sd = E.pos.distanceTo(ST.pos);
      // standing still is not being stuck: anything near you, winding up, or planted where it is
      if (E.pos.distanceTo(E.stuckAt) > 90 || sd < 700 || E.sinceHit < 2 || E.ai === 'Totem' || E.windup > 0) { E.stuckT = 0; E.stuckAt.copy(E.pos); }
      else if (E.stuckT > 9 && sd < 3200 && E.canSee(ST.pos) && !(HANDS.has(E.ai) && sd > 1200)) E.stuckT = 4;   // a spitter holding its range can see you: leave it be
      else if (E.stuckT > 9 && !(this.barricadeT > 0) && (!E.canSee(ST.pos) || (HANDS.has(E.ai) && E.stuckT > (this.behindYou(E.pos) ? 14 : 26)))) { if (E.stuckT > 26) this.puffAt(E); this.recycle(E); }   // out of sight and going nowhere: taken out, and a fresh one comes in
    }
  }
  separate(dt) {
    const L = this._sepL || (this._sepL = []), P = this.player; let n = 0; for (const E of this.enemies) if (!E.dead && !E.burrowed) L[n++] = E; L.length = n; if (!n) return; apart(L, n, dt);
    // player vs enemy: enemies can't stand inside you
    let psx = 0, psz = 0; if (!P.dead) { const px = P.pos.x, py = P.pos.y, pz = P.pos.z; for (let i = 0; i < n; i++) {
      const A = L[i], dx = px - A.pos.x, dz = pz - A.pos.z, d2 = dx * dx + dz * dz; if (d2 > 1e6 && d2 > (38 + A.radius) ** 2 && d2 > (A.faceR || 0) ** 2) continue; const rr = Math.max(38 + A.radius, A.faceR || 0);   // (NOTES 463) faceR: the room its own shape needs from your eyes
      if (d2 >= rr * rr || d2 < 1e-4 || A.airUp || Math.abs(py - A.pos.y) > 90 + A.half - 10) continue;   // (airUp: over your head, or going through you)
      const d = Math.sqrt(d2), pen = Math.max(0, 38 + A.radius - d), more = rr - d - pen, nx = dx / d, nz = dz / d;   // more: what its head and arms need besides. It is the creature that makes that room, not you
      SX[i] -= nx * (pen * 0.7 + more); SZ[i] -= nz * (pen * 0.7 + more);
      if (P.dashT <= 0) { const q = pen * 0.3 + (A.pennedT > this.time ? (pen + more) * 0.25 : 0); psx += nx * q; psz += nz * q; }
    } }
    // (NOTES 463) a crowd moves you along the ground, never into or through what stands there
    if (psx || psz) { const l = Math.hypot(psx, psz), k = Math.min(1, 1500 * dt / l) / Math.max(dt, 1e-3); this.phys.moveCapsule(P.pos, V3(psx * k, 0, psz * k), dt, 38, 90, {}); }
    // apply each enemy's total shove only if it does not end up inside level geometry
    const probe = _sepP, drops = this.terr && (this.terr.decks || this.terr.airy);
    for (let i = 0; i < n; i++) {
      const sx = SX[i], sz = SZ[i]; if (!sx && !sz) continue; const E = L[i], x = E.pos.x + sx, z = E.pos.z + sz;
      if (E.rootT > this.time && !E.isBoss) { E.pennedT = this.time + 0.15; continue; }   // tied: the crowd does not shove it
      if (drops && E.ai !== 'Flyer' && !this.freeAt(x, z)) { E.pennedT = this.time + 0.15; continue; }   // (NOTES 458) the crowd does not push its own off the edge
      // on open floor (no blocked walking cell round where it would end up) the wall probe is skipped: with a big horde
      // nearly everyone is shoved every frame and the probes were most of the cost
      if (E.ai === 'Flyer' || (E.radius <= 120 && this.navOpenAround(x, z, E.radius > 60 ? 2 : 1)) || !this.phys.overlapsCapsule(probe.set(x, E.pos.y + 14, z), E.radius * 0.85, Math.max(E.radius, E.half - 14))) { E.pos.x = x; E.pos.z = z; } else E.pennedT = this.time + 0.15;
    }
  }
  // (NOTES 444) the ground height at a place if its walking cell is level, bare floor with room to spare all round, else null. Worked out once a
  // cell, a few a frame. On such floor a creature is simply moved along it: the full collision work was a third of what a crowd cost
  bareAt(x, z, y) {
    const i = this.cellAt(x, z), B = this.navBlock; if (i < 0 || B[i] !== 0) return null; const T = this.terr; if (T && T.clutter) return T.clutter.has(i) ? null : T.H(x, z); if (this._bareN !== B || this._bareM !== this.phys.move) { this._bareN = B; this._bareM = this.phys.move; this._bareH = new Float32Array(B.length).fill(NaN); }
    let h = this._bareH[i];
    if (h !== h) { if (this._bareT !== this.time) { this._bareT = this.time; this._bareK = 10; } if (this._bareK-- <= 0) return null; const c = this.cellCenter(i % this.navW, Math.floor(i / this.navW)), q = this.phys.bare(c[0], c[1], y + 60, this.navCell / 2 + 66, 230); h = this._bareH[i] = q === null ? -1e9 : q; }
    return h > -1e8 ? h : null;
  }
  // (NOTES 606) the number of the walking cell at a place, -1 off the map (cellOf says the same with a pair of numbers, made anew each time), and whether one can stand there
  cellAt(x, z) { if (!this.navW) return -1; const cx = Math.floor((x - this.navOX) / this.navCell), cy = Math.floor((z - this.navOY) / this.navCell); return cx >= 0 && cy >= 0 && cx < this.navW && cy < this.navH ? cy * this.navW + cx : -1; }
  freeAt(x, z) { const i = this.cellAt(x, z); return i >= 0 && this.navBlock[i] === 0; }
  navOpenAround(x, z, R) {
    if (!this.navW) return false; const W = this.navW, B = this.navBlock, cx = Math.floor((x - this.navOX) / this.navCell), cy = Math.floor((z - this.navOY) / this.navCell); if (cx < R || cy < R || cx + R >= W || cy + R >= this.navH) return false;
    for (let y = cy - R; y <= cy + R; y++) for (let i = y * W + cx - R, e = i + 2 * R; i <= e; i++) if (B[i] !== 0) return false;
    return true;
  }
  // the same floor for one with a wide round: bare in every cell it stands on or steps to
  bareRound(x, z, r) {
    if (!this.navW) return false; const C = this.navCell, a = Math.floor((x - r - this.navOX) / C), b = Math.floor((x + r - this.navOX) / C), c = Math.floor((z - r - this.navOY) / C), d = Math.floor((z + r - this.navOY) / C), W = this.navW, T = this.terr, K = T && T.clutter; if (!K || a < 0 || c < 0 || b >= W || d >= this.navH) return false;
    for (let y = c; y <= d; y++) for (let i = y * W + a, e = y * W + b; i <= e; i++) if (this.navBlock[i] !== 0 || K.has(i) || T.beams.has(i)) return false;
    return true;
  }

  render() {
    const R = this.renderer, cam = this.camera, P = this.player;
    const w = R.domElement.width, h = R.domElement.height;
    const aspect = w / Math.max(1, h);
    const hf = P.fov * Math.PI / 180;
    cam.fov = 2 * Math.atan(Math.tan(hf / 2) / aspect) * 180 / Math.PI;
    cam.aspect = aspect;
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld();
    updateCamBasis(cam);
    Eye.p.copy(cam.position); Eye.R = this.renderer; Eye.k = [1, 1.25, 1.6, 2, 2.6][this.perfLv || 0] || 1;
    if (this.world.tinyCull) this.world.tinyCull(cam.position, Eye.k);
    // dynamic sprite batches
    const B = this.fx.batches;
    for (const b of Object.values(B)) b.begin();
    this.env.drawSky(B.fx, cam.position);
    this.fx.draw();
    bodies3dBegin(cam);
    for (const E of this.enemies) E.draw(B);
    if (this.actorDraw) this.actorDraw(B);   // (NOTES 569) creatures that are nobody's enemy (boars.js)
    bodies3dEnd(); this.b3 = bodies3dStats; this.b3audit = bodies3dAudit;
    this.projectiles.draw(B.add);
    this.pickups.draw(B.sprite, B.add);
    this.drawCable();
    { // lamp halos: one small soft glow per lamp, always facing the eye, gone when you are right up against it (NOTES 204)
      const H = this.world.halos, sh = this.world.lxShown === undefined ? -1 : this.world.lxShown, spr = H && H.length ? sprite('FX_Glow') : null, ss = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
      if (spr) for (const q of H) { if (!(q.ch < 0 || sh < 0 || this.world.shows(q.ch, sh))) continue; const d = q.p.distanceTo(cam.position); if (d > 3200) continue;
        const a = 0.32 * ss(90, 420, d) * (1 - ss(2400, 3200, d)); if (a > 0.01) B.add.pushBasis(spr, q.p, Cam.right, Cam.up, q.s, q.s, q.c.r, q.c.g, q.c.b, a); }
    }
    this.fx.end();
    Lights.update(this.world, cam);   // the eight lights that matter to this view (NOTES 198)
    { // how far the Blight has crept over this room, and in which strain's colours (NOTES 200): none in the village, more the deeper the room
      const D = this.descent, inV = !!(this.villageRT && this.villageRT.on), S = UNI.surf.value; let z = 0;
      if (D && !inV && D.room > 0 && this.mapId === 6 && !this.noCreep) { const lv = D.level ? D.level.n : D.room; z = D.level && AIR.creep !== null ? AIR.creep : Math.min(0.6, 0.1 + 0.5 * Math.min(1, (lv - 1) / 18));   /* by level: 1 (Bramble Farm) to 19 (the last) */ try { const R0 = D.regionOf(); const s0 = this.strainNow(); if (R0 && s0 !== undefined && this.creepStrain !== s0) { this.creepStrain = s0; const [cap, flesh, glow] = strainRGB(s0); UNI.blCap.value.setRGB(cap[0], cap[1], cap[2]); UNI.blFlesh.value.setRGB(flesh[0], flesh[1], flesh[2]); UNI.blGlow.value.setRGB(glow[0], glow[1], glow[2]); } } catch (e) { /* no region: the default strain */ } }
      S.z += (z - S.z) * 0.05; S.w = (performance.now() / 1000 - this.halt.lost) % 1000;
      // (NOTES 378) shade is a colour, and each region has its own: the Vale plum, the Wildwood deep green, the Works oxblood, Under the Hill indigo, the Rot bruise; the village violet
      { const own = !inV && D && D.level && ((D.rule && D.rule.shade) || AIR.shade); if (own && !own.c) own.c = shade(own); const q = own ? own.c : inV ? VSHADE : !D || !D.level ? SHADES[5] : D.level.behemoth ? BSHADES[D.level.behemoth] || SHADES[5] : SHADES[D.regionOf() ? (D.level.region ?? 0) : 0] || SHADES[0]; const A = UNI.art.value; UNI.artShade.value.lerp(q[0], 0.06); A.w += (q[1] - A.w) * 0.06; A.z += (q[2] - A.z) * 0.06; }
    }
    { const inV = !!(this.villageRT && this.villageRT.on), Dd = this.descent, Ad = Dd && Dd.A ? Dd.A() : null, sky = inV || !!(Ad && Ad.dest && Ad.H >= 2000);   /* the village and every level under the open sky; not the mine, the caves, the hold or the catacombs */
      SunShadow.top = inV ? 420 : (Ad && Ad.dest && Ad.dest.castTop) || 1100; SunShadow.max = inV ? 0.7 : 1;   /* the village's sun is low: only things up to about a roof's eave cast, and a little softer, or the long shadows put the whole square in shade */ SunShadow.base = this.shadowBase(inV, Ad); SunShadow.on = sky && this.mapId === 6 && !this.noSunShadow && (this.settings.shadows ?? 1) >= 0.5 && (this.perfLv || 0) < 3; SunShadow.q = this.perfLv || 0; } SunShadow.update(R, this.scene, cam);   // the village lies under the open sky (NOTES 199)
    if (!this.bloom) { this.bloom = new Bloom(); this.bloomOff = typeof location !== 'undefined' && /[?&]glow=0/.test(location.search); }
    { const gk = this.settings.glow ?? 1; this.bloom.k = 0.42 * gk; if (!this.bloomForce) { this.bloom.on = !this.bloomOff; this.bloom.lite = gk <= 0.01 || (this.perfLv || 0) >= 4; } }   // Settings: Light glow (0 turns the pass off)
    this.bloom.ao = (this.perfLv || 0) < 2 && (this.settings.contact ?? 1) > 0;   // (NOTES 364) contact shade: the two best notches
    if (!this.turf) this.turf = new Turf(this); this.turf.tick(cam, this.perfLv || 0);
    R.autoClear = false;
    R.setClearColor(UNI.fogColor.value, 1);
    this.bloom.render(R, () => {
    R.clear(); if (this.fx.cold !== (this.player && this.player.cls && this.player.cls.id)) this.warmSpells(R, cam);
    R.render(this.scene, cam);
    }, this.vm.hidden ? null : () => {
    // view model overlay
    const vm = this.vm;
    const vhf = 80 * Math.PI / 180;
    vm.camera.fov = 2 * Math.atan(Math.tan(vhf / 2) / aspect) * 180 / Math.PI;
    vm.camera.aspect = aspect;
    vm.camera.updateProjectionMatrix();
    const q = cam.getWorldQuaternion(new THREE.Quaternion()).invert();
    vmSun.value.copy(UNI.sunDir.value).applyQuaternion(q);
    R.clearDepth(); if (vm.castCold) { vm.castCold = false; try { R.compile(vm.scene, vm.camera); } catch (e) { console.error(e); } }   /* its shaders too */ R.render(vm.scene, vm.camera);
    }, cam); keepPrograms(R);
  }
  // (NOTES 499) the class you are has its spells' models made and their shaders built now, while nothing depends on it
  spellsOf(id) { const K = this.spellKits || (this.spellKits = {}); return K[id] || (K[id] = spellKit(id)); }
  warmSpells(R, cam) {
    const id = this.player && this.player.cls && this.player.cls.id; this.fx.cold = id; if (!id) return; if (SPELL_SND[id] && this.audio.preload) this.audio.preload(SPELL_SND[id]); const K = this.spellKits || (this.spellKits = {});
    try { const k = this.spellsOf(id); R.compile(k, cam, this.scene); if (!K.fx) { K.fx = 1; for (const q of this.fx.waves.L) { R.compile(q.w, cam, this.scene); R.compile(q.f, cam, this.scene); break; } R.compile(this.fx.waves.R[0].M, cam, this.scene); R.compile(this.fx.bolts.L[0].M, cam, this.scene); } } catch (e) { console.error(e); }
  }
  // the ground level a place's shadows are measured from: fixed per place, so it cannot change as the player climbs or jumps
  shadowBase(inV, A) {
    const key = inV ? 'v' : A ? 'a' + this.descent.arena : ''; if (this._sbKey === key) return this._sb;
    this._sbKey = key; const P = this.player; this._sb = Math.round(((P && P.pos ? P.pos.y : 0) - 90) / 50) * 50;   // where the player stands on arriving (feet about 90 under the body's middle)
    return this._sb;
  }
  drawCable() {   // the Sniper's line and the grapnel at the end of it (NOTES 543: it was a streak of light)
    const P = this.player, vm = this.vm, on = (P.grappling || P.towE) && !(vm.cK === 'grapple' && vm.castUp && !vm.cRel); if (!on) {   /* not before the hook has left the launcher */ if (this.hookLn) this.hookLn.visible = false; return; }
    if (!this.hookLn) this.scene.add(this.hookLn = hookLine()); this.hookLn.visible = true;
    this.hookLn.userData.lay((this.vm.castPoint && this.vm.castPoint()) || this.vm.muzzleWorld(), P.towE ? P.towE.pos : P.grapplePoint);
  }
}
