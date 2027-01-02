// Ghouls, elites and bosses (port of ADMHEnemy): flow-field chasing, per-type behaviours (spitters kite,
// leapers pounce, screamers frenzy the horde, burrowers tunnel, priests heal, gilded ghouls flee with loot),
// elite affixes, rooftop climbing, wind-up melee, and multi-phase boss attack patterns.
import * as THREE from 'three';
import { voiceOf } from './audio.js';
import { isBlight, blightPending } from './blight.js';
import { DATA, AFFIX, ENEMY_CREATURES, BOSS_CREATURES, zombieHealth, effRound, payScale, hexRGB, lerp3, lin, frandRange, randInt, HORDE, hordeHealth, hordeElite, BUILD } from './data.js';
import { Puppet } from './puppet.js';
import { asksOf } from './levels.js';
import { Body3D } from './body3d.js';

const GRAV = 980 * 1.6;
const UP = new THREE.Vector3(0, 1, 0);
const flat = (v) => new THREE.Vector3(v.x, 0, v.z), _want = new THREE.Vector3();
const safeN2 = (v) => { const f = flat(v); const l = f.length(); return l > 1e-4 ? f.divideScalar(l) : f.set(0, 0, 0); };
const EyeYellow = [1, 0.93, 0.48];
import { traitAura, traitTick, traitMove, traitHit, traitDamage, traitDeath, traitSpit } from './traits.js';
import { X_ATTACKS, mechX, hitX, markX, deathX, attackX, thinkTotem, phaseX, phaseName, noWaves } from './bossx.js';
import { ownPick, ownStand, ownTick, ownTouch, ownWaits, ownWalk } from './bossact.js';
import { onto } from './alive.js';
import { kinLooks, kinOf, kinThink, kinTick, kinHurt, kinStrike, kinShoot, kinDeath } from './kin.js';
import { loadFolk, sapOf, isFolk } from './folk.js';
const HP_TRIM = { 'Rootbound Knight': 0.67 };   // (NOTES 345) a third off: a sixth of a late wave, 6,700 health each and 50,000 as an elite
const ATTACKS = ['Charge', 'Slam', 'Volley', 'Summon', 'Leap', 'Teleport', 'Ring', 'Barrage', 'Sweep', 'Hook', 'Pools', 'NailWall', 'Ambush', 'Dive'].concat(X_ATTACKS);
if (typeof window !== 'undefined') window.__ATTACKS = ATTACKS;   // tests read move names
// what the boss bar calls each move while it is winding up, so a fight reads as a set of things to answer
export const ATTACK_LABEL = { Nova: 'SHOCKWAVES - JUMP EACH ONE', Chase: 'MARKED - KEEP MOVING, LEAD IT AWAY', Cross: 'LINES OF FIRE - STAND BETWEEN THEM', Rain: 'IT RAINS ON YOU - DO NOT STOP', Charge: 'CHARGE - sidestep it', Slam: 'GROUND SLAM - jump the ring', Volley: 'VOLLEY', Summon: 'CALLING THE HANDS', Leap: 'LEAP - move', Teleport: 'RUSH - watch where it goes', Ring: 'SHOCKWAVES - jump them', Barrage: 'BARRAGE - keep moving',
  Sweep: 'SWEEP - get behind it', Hook: 'CHAIN HOOK - out of the line', Pools: 'BILE - off the green', NailWall: 'NAIL WALL - find the gap', Ambush: 'AMBUSH - it comes around your side', Erupt: 'UNDER THE FLOOR - watch the ground', Burrow: 'DIGGING - watch where it comes up', Lash: 'ROOTS - out of the line', Dive: 'DIVE - out of the line', Spin: 'RAMMING - out of its path' };
let HZ_GROUP = 1;

let SERIAL = 0;
const _probe = new THREE.Vector3();
const ELITE_FIRST = ['Grubb', 'Mildew', 'Canker', 'Rotcap', 'Sludge', 'Gristle', 'Morel', 'Wither', 'Scab', 'Mulch', 'Blotch', 'Stinkhorn', 'Fester', 'Dank', 'Gnarl', 'Puffball', 'Mossjaw', 'Clag', 'Brackle', 'Murk', 'Thrum', 'Bile', 'Rind', 'Smut'];
const ELITE_EPI = ['the Bloated', 'the Creeping', 'the Damp', 'the Hungry', 'Rot-Tooth', 'the Unburied', 'the Stubborn', 'Many-Caps', 'the Sour', 'the Patient', 'Gnome-Eater', 'the Wide', 'the Old', 'Root-Biter', 'the Loud', 'the Quiet', 'Black-Gill', 'the Last'];
const TURN = { Walker: 3.4, Runner: 5.2, Crawler: 5, Bloater: 2.8, Spitter: 3.6, Leaper: 6, Brute: 2.6, Screamer: 3.8, Shield: 3, Priest: 3.4, Gilded: 7 };   // (NOTES 423) radians a second
const SWOOP_DMG = 2;   // a swoop bites harder than the old hanging on: they come one after another now, not all at once
export class Enemy {
  constructor(game, defIndex, pos, round, elite, bossIndex, scaleMul = 1, healthMul = 1, forcedAffixes = 0, splitChild = false) {
    this.game = game;
    this.id = ++SERIAL;
    // (NOTES 606) all it may come to have, in one order for every one of them. They got their fields by and by, each in an order of its own, so that no two were of the same make: the browser had to look every field up anew for each of a crowd, and made
    // a new number each time one was written. (-0: a number that may have a fraction, from the start)
    this.staggerT = this.dartT = this.dartFx = this.catchT = this.catchUp = this.runFx = this.chT = this.chW = this.rootT = this.hd = this.noteT = this.lnT = this.danceT = this.windT = this.prepT = this.floorT = this.belowT = this.heldT = this.gy_t = this.losT = this.kcT = this.stuckT = this.lostT = this.farT = -0;
    this.digT = this.thinkAcc = this.physAcc = this.animAcc = this.lodDt = this.shockT = this.markUntil = this.vulnT = this.pinT = this.tetherUntil = this.sgVenom = this.dropV = this.faceR = this.sawT = this.pgT = this.stuckSum = this.wallT = this.slideT = this.pennedT = this.sideT = this.rayY = this._fd = this.upT = -0; this.hdAt = -9.5;
    this.lodN = this.physN = this.inT = this.inWall = this.lode = this.statN = this.launched = 0; this.hurry = this.lodFar = this.noProg = this.lnOk = this.losV = this.kcOk = this.offCell = this.backing = this.dotHit = this.dotRaw = this.weakK = this.airUp = this.variant = this.hiAt = false;
    this.dartDir = this.remote = this.cs = this.note = this.lnV = this.lkP = this.aimAt = this.swoop = this.collides = this.losAt = this.lpAt = this.lpSee = this.raidShape = this.near = this.armorK = this.mount = this.raidHeart = this.bub = this.diveK = this.heldV = this.bossMoveOverride = this.sgBuf = this.tetherTo = this.pinAt = this.doing = this.footP = undefined;
    this.haltK = this.haltSum = this.haltHp = 0; this.haltDue = this.haltHead = false; this.haltBy = this.haltV = this.haltTint = this.haltRim = null;   // (NOTES 607)
    this.stance = this.pgPos = this.anchorAt = this.stuckAt = this.slideTo = this._netHit = this.dotPeer = this._role = this.rayRole = this.dropTo = this.fromSpawner = this.highT = this.jumper = this.squad = this.carrier = this.champion = this.boss = this.bodyPending = this.emergeDur = this.surface = this.act = undefined;
    this.turnTo = NaN; this.dance = null; this.trayOff = this.danced = false; this.hereT = this.backT = this.beatT = this.goneT = this.spT = this.rollT = this.rollCd = this.fallT = this.cowT = this.cut2 = this.door = this.doorS = this.turnK = -0; this.pud = this.ghost = this.noLoot = this.noPay = this.risen = this.headKill = this.backS = this.grown = this.kinIn = this.smoked = this.roll = false; this.k = this.flung = this.swingAt = this.hitMark = this.lkK = this.size0 = this.rider = this.growT = undefined;   /* (NOTES 605) and what the folk of the other realms come to have */
    this.defIndex = Math.max(0, Math.min(DATA.enemies.length - 1, defIndex));
    this.round = Math.max(1, round);
    this.bossIndex = bossIndex;
    this.splitChild = splitChild;
    this.elite = elite && bossIndex < 0;
    const D = this.def = DATA.enemies[this.defIndex];
    this.ai = this.isBoss ? 'Boss' : D.ai;
    // the Rootworm and the great worms are sculpted coming up out of a hole in the floor: they never walk, they dig
    { const m = bossIndex >= 0 ? BOSS_CREATURES[bossIndex] : ENEMY_CREATURES[this.defIndex]; this.anchored = m === 'Rootworm' || m === 'B_Wyrm'; }
    const horde = HORDE && !!game.descent && bossIndex < 0;   // the Descent's horde scaling (data.js): bosses keep the old curve
    let hp = (horde ? hordeHealth(this.round) * (D.build ?? BUILD[D.ai] ?? D.hp) : zombieHealth(this.round) * D.hp) * healthMul * (HP_TRIM[D.name] || 1);   // a level: health by build (data.js BUILD, NOTES 147)
    this.bodyScale = D.scale * scaleMul;
    this.baseSpeed = D.speed;
    this.attackDamage = D.dmg * (1 + 0.035 * (effRound(this.round) - 1));
    this.money = Math.max(4, Math.round(D.money * 0.95 * payScale(this.round) / ((game.descent && game.descent.hk) || 1)));
    this.bodyColor = hexRGB(D.body);
    this.kin = this.isBoss ? null : kinOf(D);      // (NOTES 569) one of the folk of the other realms: what it does is its own (kin.js)
    if (this.ai === 'Walker' && !this.kin) {
      const R = Math.random();
      if (this.round >= 6 && R < Math.min(0.15 + this.round * 0.03, 0.7)) this.baseSpeed = 470;
      else if (this.round >= 3 && R < 0.85) this.baseSpeed = 320;
      else this.baseSpeed = frandRange(150, 220);
    }
    if (this.isBoss) {
      const B = this.boss = DATA.bosses[bossIndex];
      const cycle = game.descent && game.descent.level ? 0 : Math.max(0, Math.floor((this.round - 5) / 25));   /* (NOTES 602) rounds of the old endless mode: every boss of a level past power 29 had half as much health again because of it */
      hp = zombieHealth(this.round) * B.hp * (1 + cycle * 0.5) * healthMul;
      this.bodyScale = Math.min(B.scale, B.own ? 3 : B.final ? 2.5 : 2.0) * scaleMul;   // big enough to loom, never so big it is in the rafters
      this.baseSpeed = B.speed;
      this.attackDamage = B.dmg * (1 + 0.03 * (effRound(this.round) - 1)) * (1 + 0.031 * Math.min(16, Math.max(0, effRound(this.round) - 4)));   /* (NOTES 564) the later the boss, the harder it hits: your health grows with your class, and on paper alone the last of them hit no harder than the second */
      this.money = B.reward;
      this.bodyColor = hexRGB(B.body);
      this.attackMask = B.attacks.map((a) => ATTACKS.indexOf(a));
      // (NOTES 207) one move borrowed for this fight, so the same boss is not the same fight twice
      if (B.tier && !B.own && !this.anchored && B.mech !== 'twin') { const pool = ['Charge', 'Leap', 'Volley', 'Pools', 'Teleport', 'Ambush', 'Sweep', 'Barrage', 'Hook'].map((a) => ATTACKS.indexOf(a)).filter((i) => i >= 0 && !this.attackMask.includes(i)); if (pool.length) this.attackMask.push(pool[randInt(0, pool.length - 1)]); }
      if (this.anchored) this.attackMask = this.attackMask.map((i) => (ATTACKS[i] === 'Leap' ? ATTACKS.indexOf('Erupt') : ATTACKS[i] === 'Charge' ? ATTACKS.indexOf('Lash') : i));
    }
    this.affixes = 0; this.innate = 0;
    if (!this.isBoss && D.innate) for (const n of D.innate) this.innate |= 1 << AFFIX[n];   // what this kind of creature always is; not shown as a variant
    this.shield = 0; this.maxShield = 0;
    if (this.elite) {
      this.affixes = forcedAffixes;
      if (!this.affixes) {
        const count = this.round >= 12 ? 3 : this.round >= 6 ? 2 : 1;
        const pool = [];
        for (let i = 0; i < DATA.affixes.length; i++) if (!(splitChild && i === AFFIX.Splitting) && !(this.anchored && i === AFFIX.Darting)) pool.push(i);
        for (let n = 0; n < count && pool.length; n++) this.affixes |= 1 << pool.splice(randInt(0, pool.length - 1), 1)[0];
      }
      hp *= (horde ? hordeElite(this.round) : 2.5) * 1.4; this.attackDamage *= 1.3; this.bodyScale *= 1.2; this.money *= 3;   // (NOTES 216) elites: 40% more health and 30% harder hits than they had
    } else if (!this.isBoss) {
      // variants: an ordinary enemy carrying one modifier, more common in later rounds
      this.affixes = forcedAffixes;
      if (!this.affixes && !splitChild && !game.net.remoteSpawn && this.round >= 2 && Math.random() < Math.min(0.32, 0.04 + this.round * 0.02)) {
        const pool = [AFFIX.Armored, AFFIX.Armored, AFFIX.Volatile, AFFIX.Volatile, AFFIX.Blazing, AFFIX.Frozen, AFFIX.Hasted, AFFIX.Shielded, AFFIX.Vampiric, AFFIX.Splitting].concat(this.anchored ? [] : [AFFIX.Darting]);
        { const Q = game.descent && game.descent.level ? asksOf(game.descent.level) : null; if (Q) { for (let k = 0; k < Q.armor; k++) pool.push(AFFIX.Armored); for (let k = 0; k < Q.shield; k++) pool.push(AFFIX.Shielded); } }   // (NOTES 263) this stretch of the valley's questions
        if (Math.random() < 0.06) pool.length = 0, pool.push(AFFIX.Gilded);
        this.affixes = 1 << pool[randInt(0, pool.length - 1)];
      }
      if (this.affixes) { this.variant = true; this.money = Math.round(this.money * 1.5); }
      if (this.affixes && game.descent && game.tip) { if (this.has('Armored')) game.tip('askArmor', 'Armored: body shots deal half damage. Headshots and piercing guns deal full damage.'); else if (this.has('Shielded')) game.tip('askShield', 'Shielded: shock deals triple damage to shields. Fire does nothing until the shield is gone.'); }   // (NOTES 263)
    }
    if (this.affixes | this.innate) {
      if (this.has('Hasted')) this.baseSpeed *= this.elite ? 1.6 : 1.35;
      if (this.has('Gilded')) this.money *= 3;
      if (this.has('Shielded')) { this.maxShield = hp * 0.5; this.shield = this.maxShield; }
    }
    this.maxHealth = this.health = Math.max(1, hp);
    // capsule
    this.radius = (this.ai === 'Bloater' ? 48 : 34) * this.bodyScale;
    let half = 100 * this.bodyScale;
    if (['Crawler', 'Leaper', 'Burrower'].includes(this.ai)) half = 50 * this.bodyScale;
    if (this.ai === 'Flyer') half = 40 * this.bodyScale;
    this.half = Math.max(half, this.radius);
    this.feetOffset = this.half;
    this.wide = Math.min(this.radius, 130) > 58;   // too broad for one-cell gaps: follows the flow field that keeps clear of walls
    this.pos = pos.clone();
    this.vel = new THREE.Vector3();
    this.grounded = false;
    this.yaw = -0; this.groundY = this.pos.y - this.feetOffset;
    // body
    let creature = this.isBoss ? BOSS_CREATURES[bossIndex] : ENEMY_CREATURES[this.defIndex];
    // a boss whose sculpt is still on its way stands in its old painted body until it arrives (update() swaps it)
    if (blightPending(creature)) { this.bodyPending = creature; creature = DATA.bosses[bossIndex].art; }
    if (this.kin && !isBlight(creature)) { loadFolk(D.folk); this.bodyPending = creature; creature = 'Rotcap'; }
    let tint = [1, 1, 1], aura = this.accent(), auraSize = 0;
    if (this.elite) { tint = lerp3([1, 1, 1], this.accent(), 0.22); auraSize = 230; }
    if (this.isBoss) { auraSize = 300; aura = lin(1, 0.25, 0.1); }
    if (splitChild) tint = lerp3(tint, [0.75, 1, 0.6], 0.25);
    this.look = [tint, aura, auraSize];
    this.makeBody(creature);
    this.affixesShown = DATA.affixes.map((A, i) => (this.affixes & (1 << i) ? Object.keys(AFFIX).find((k) => AFFIX[k] === i) : null)).filter(Boolean);
    this.puppet.setMods(this.affixesShown);
    // timers
    this.emerge = this.ai === 'Flyer' ? 0.01 : 1.5;
    if (this.isBoss) this.emerge = 2.0;
    if (splitChild) this.emerge = 0;
    this.special = frandRange(1.5, 4);
    this.attackCd = 0.5;
    this.windup = 0; this.lungeT = 0; this.groan = frandRange(1, 6);
    this.slowT = 0; this.slowAmt = 0; this.frenzyT = 0; this.burnT = 0; this.burnDps = 0; this.bleedT = 0; this.bleedDps = 0; this.bleeds = null; this.dotTick = 0;
    this.climb = 0; this.stuck = 0; this.affixT = 0; this.fireTrail = 0; this.life = 0; this.sinceHit = 99;
    this.leaping = false; this.leapHit = false; this.burrowed = false; this.burrowT = 0;
    this.enraged = false; this.bossAttack = -1; this.bossT = 0; this.bossStep = 0; this.bossTimer = 2.5; this.chargeDir = new THREE.Vector3();
    this.dead = false; this.gibbed = false; this.deathAge = 0; this.remove = false; this.lastHitDir = new THREE.Vector3(); this.lastHitExplosive = false;
    this.desiredSpeed = this.baseSpeed;
    this.moveDir = new THREE.Vector3();
    if (this.emerge > 0.05 && !(this.kin && this.kin.dig)) game.fx.dust(this.feet(), lin(0.25, 0.18, 0.12), 70 * this.bodyScale);
  }
  get isBoss() { return this.bossIndex >= 0; }
  get emerging() { return this.emerge > 0; }
  has(name) { return ((this.affixes | this.innate) & (1 << AFFIX[name])) !== 0; }
  feet() { return new THREE.Vector3(this.pos.x, this.pos.y - this.feetOffset, this.pos.z); }
  headY() { const feet = this.pos.y - this.feetOffset, H = this.hitH || this.half * 2; return feet + H * (['Crawler', 'Leaper', 'Burrower'].includes(this.ai) ? 0.55 : this.ai === 'Flyer' ? 0.5 : this.puppet && this.puppet.headFrac ? this.puppet.headFrac : 0.74); }   // the head is the top quarter of what is drawn
  // a headshot: on a sculpted body, a hit that landed on its Head part (rayEnemy records it); otherwise above headY
  headAt(at) {
    if (this.weakK) return this.rayRole === 'Head' && Math.abs(at.y - this.rayY) < 3;   // (NOTES 461) a Behemoth's weak place is where its fight says, and nowhere else
    if (this.rayRole != null && Math.abs(at.y - this.rayY) < 3) { if (this.rayRole === 'Head') return true; if (this.puppet && this.puppet.parts.some((p) => p.role === 'Head')) return false; }
    return at.y > this.headY();
  }
  healthFrac() { return this.health / this.maxHealth; }
  accent() {
    for (let i = 0; i < DATA.affixes.length; i++) if (this.affixes & (1 << i)) return hexRGB(DATA.affixes[i].color);
    return this.isBoss ? lin(1, 0.2, 0.1) : EyeYellow;
  }
  // (NOTES 216) an elite has a name of its own. It comes from the enemy's id, which the host and every teammate share, so
  // everyone sees the same name on the same creature.
  eliteName() { const h = Math.abs(((+this.id || 0) * 2654435761) | 0); return `${ELITE_FIRST[h % ELITE_FIRST.length]} ${ELITE_EPI[(h >>> 7) % ELITE_EPI.length]}`; }
  displayName() {
    if (this.isBoss) return `${this.boss.name}, ${this.boss.title}`;
    let pre = '';
    for (let i = 0; i < DATA.affixes.length; i++) if (this.affixes & (1 << i)) pre += DATA.affixes[i].name + ' ';
    return pre + this.def.name;
  }

  // ------------------------------------------------------------------ movement primitives
  launch(v, xy = true, z = true) {
    if (this.remote) { if (!this.isBoss) this.game.net.sendFx(this, 'throw', Math.round(v.x), Math.round(v.y), Math.round(v.z)); return; }   // (NOTES 534) thrown by a teammate: the host throws it
    if (xy) { this.vel.x = v.x; this.vel.z = v.z; } else { this.vel.x += v.x; this.vel.z += v.z; }
    if (z) this.vel.y = v.y; else this.vel.y += v.y;
    this.grounded = false;
    this.launched = 0.1;
  }
  moveToward(dir, scale = 1) {
    if (this.staggerT > 0) { this.staggerT -= 1 / 60; scale *= 0.25; }   // just been shot: stumbling
    if (this.dartT > 0 && this.dartDir && scale > 0) { dir = this.dartDir; scale *= 3; }   // Darting
    if (this.hurry) scale *= 1.5;   // last few of the round come running
    // Keeping up (in place of moving them): an enemy far from its target comes at a run. Out of sight and past 16 m it
    // closes the gap fast (up to 2.6 times its pace); in plain sight it runs only past 22 m, never quicker than you can
    // walk, and drops to its own pace as it gets close. So you can always open a gap, and the horde always comes after
    // you, kicking up dust as it runs, from where it was.
    this.catchT = (this.catchT || 0) - 1 / 60;
    if (this.catchT <= 0) {
      this.catchT = 0.4; const T = this.game.net.targetOf(this), d = Math.hypot(T.pos.x - this.pos.x, T.pos.z - this.pos.z), seen = d > 1600 && this.canSee(T.pos);
      this.catchUp = d <= 1600 ? 1 : !seen ? Math.min(2.6, 1 + (d - 1600) / 1400) : d > 2200 ? Math.max(1, Math.min(1.7, 1 + (d - 2200) / 2000, 700 / Math.max(1, this.baseSpeed))) : 1;
    }
    scale *= this.catchUp || 1;
    if (this.catchUp > 1.25 && this.grounded && !this.burrowed) { this.runFx = (this.runFx || 0) - 1 / 60; if (this.runFx <= 0) { this.runFx = 0.22; this.game.fx.dust(this.feet(), lin(0.3, 0.25, 0.2), 30 * this.bodyScale); } }
    let m = scale;
    if (!this.isBoss && this.ai !== 'Flyer') { m *= 1 + 0.1 * Math.sin(this.life * 0.7 + this.id * 2.4); if (!(this.dartT > 0) && !(this.chT > 0)) { const q = this.comeRound(dir); dir = q[0]; m *= q[1]; } }   // (NOTES 423) no two keep quite the same pace
    if (this.slowT > 0) m *= 1 - this.slowAmt;
    if (this.frenzyT > 0) m *= 1.4;
    if (!this.isBoss && this.game.descent && this.game.descent.rule) m *= this.game.descent.rule.hordeK();
    if (this.rootT > this.game.time) m = this.isBoss ? m * 0.4 : 0;   // tied: going nowhere
    this.desiredSpeed = this.baseSpeed * m;
    this.moveDir.copy(dir);
  }
  // (NOTES 423) A body has a way it is heading and has to come round to a new one, a rat quickly, a golem slowly, and it slows down to
  // take a sharp turn. Before, all of them changed direction in the same instant, every time you did.
  comeRound(dir) {
    const now = this.game.time, dt = Math.min(0.12, now - (this.hdAt === undefined ? now - 1 : this.hdAt)), want = Math.atan2(dir.x, dir.z); if (dir.x * dir.x + dir.z * dir.z < 1e-6) return [dir, 1];
    if (this.hd === undefined || now - this.hdAt > 0.4) { this.hdAt = now; this.hd = want; return [dir, 1]; } this.hdAt = now;
    let d = want - this.hd; d = Math.atan2(Math.sin(d), Math.cos(d)); const T = this.game.net.targetOf(this), near = T && Math.hypot(T.pos.x - this.pos.x, T.pos.z - this.pos.z) < 300;
    const w = (TURN[this.ai] || 4) * (0.85 + 0.3 * ((this.id * 0.618) % 1)) * Math.max(1, this.catchUp || 1) * (near ? 1.8 : 1) * (this.noProg || this.sideT > 0 ? 3 : 1), st = w * dt; this.hd += Math.max(-st, Math.min(st, d));
    return [new THREE.Vector3(Math.sin(this.hd), 0, Math.cos(this.hd)), 1 - 0.5 * Math.min(1, Math.max(0, Math.abs(d) - 0.35) / 2)];
  }
  // Where it thinks you are: each looks again a few times a second, on its own beat, and makes for its own side of you
  // (a spot that stays put as you turn), some of them a little ahead of the way you are running. Close in, it is you.
  chase(P, To, dist) {
    if (dist < 300) return safeN2(To); const now = this.game.time;
    if (this.cs === undefined) { const a = Math.random() * 6.283; this.cs = [Math.cos(a), Math.sin(a), 0.3 + Math.random() * 0.7, Math.random() < 0.35 ? 0.25 + Math.random() * 0.45 : 0]; this.noteT = -1; }
    if (!(now < this.noteT) || !this.note) { this.noteT = now + 0.16 + Math.random() * 0.3; const v = P.vel || To, L = this.cs[3] * Math.min(1, dist / 900); this.note = [P.pos.x + (P.vel ? v.x : 0) * L, P.pos.z + (P.vel ? v.z : 0) * L]; }
    const r = Math.min(230, (dist - 300) * 0.4) * this.cs[2], d = new THREE.Vector3(this.note[0] + this.cs[0] * r - this.pos.x, 0, this.note[1] + this.cs[1] * r - this.pos.z), l = d.length(); return l > 1 ? d.divideScalar(l) : safeN2(To);
  }
  // on the way through the level a crowd keeps abreast instead of treading in one line, where there is room on both sides
  lane(dir, dist) {
    if (dist < 500 || this.noProg || this.sideT > 0) return dir; const now = this.game.time;
    if (this.lnV === undefined) this.lnV = (Math.random() * 2 - 1) * 0.3;
    if (!(now < this.lnT)) { this.lnT = now + 0.3 + Math.random() * 0.2; this.lnOk = this.game.navOpenAround(this.pos.x + dir.x * 130, this.pos.z + dir.z * 130, 2); }
    return this.lnOk ? new THREE.Vector3(dir.x - dir.z * this.lnV, 0, dir.z + dir.x * this.lnV).normalize() : dir;
  }
  // one of its kind goes at a time: true if it is this one's turn at P (kind: a leap, a swoop, a climb), the next `gap` seconds later
  myTurn(P, kind, gap) { const Q = P.turns || (P.turns = {}), t = this.game.time; if (t < (Q[kind] || 0)) return false; Q[kind] = t + gap * (0.75 + Math.random() * 0.6); return true; }
  // what it looks at: the way it is going, and you when it is close, about to strike, or a shooter standing its ground
  looksAt(T) {
    if (this.kin && !this.dead) { const q = kinLooks(this); if (q) return q; }
    if (this.aimAt) return this.aimAt;   // (NOTES 448) a blow already on its way does not turn with you
    if (this.danceT > this.game.time && !this.dead) { const a = this.game.time * 3.1 + this.id * 1.7; return (this.lkP || (this.lkP = new THREE.Vector3())).set(this.pos.x + Math.cos(a) * 600, this.pos.y, this.pos.z + Math.sin(a) * 600); }
    if (this.dead) return null; if (this.isBoss || this.anchored || this.ai === 'Shield' || this.windup > 0 || this.lungeT > 0 || this.windT > 0 || this.prepT > 0 || this.leaping || this.chW > 0 || this.swoop === 'ready' || this.backing) return T.pos;
    const sp = Math.hypot(this.vel.x, this.vel.z), dx = T.pos.x - this.pos.x, dz = T.pos.z - this.pos.z, d = Math.hypot(dx, dz) || 1;
    if (sp < 45 || this.staggerT > 0) return this.lkP && this.staggerT > 0 ? this.lkP : T.pos;
    if (d < 260 && this.vel.x * dx + this.vel.z * dz > -0.2 * sp * d) return T.pos;
    return (this.lkP || (this.lkP = new THREE.Vector3())).set(this.pos.x + this.vel.x / sp * 1000, this.pos.y, this.pos.z + this.vel.z / sp * 1000);
  }
  // (NOTES 473) it can hear the gramophone (lostprop.js): a hop to the beat, from one foot to the other, round and about. Nothing else, while the record lasts
  jig() { const b = Math.floor(this.game.time * 2.47 + (this.id % 2) * 0.5); this.windup = this.windT = this.prepT = 0; this.leaping = false; if (!this.grounded) return; this.stop(); if (b === this.jigB) return; this.jigB = b; const a = b * 1.6 + this.id; this.launch(new THREE.Vector3(Math.cos(a) * 70, 215, Math.sin(a) * 70)); }
  stop() { this.moveDir.set(0, 0, 0); this.vel.x = 0; this.vel.z = 0; if (this.ai === 'Flyer') this.vel.y = 0; }

  physics(dt) {
    const G = this.game;
    if (this.ai === 'Flyer') {
      this.vel.lerp(_want.copy(this.moveDir).multiplyScalar(this.desiredSpeed), Math.min(1, dt * 3));
      this.pos.addScaledVector(this.vel, dt);
      const gy = G.fx.groundY(this.pos, 3000);
      if (gy > -1e8 && this.pos.y < gy + 80) { this.pos.y = gy + 80; this.vel.y = Math.max(0, this.vel.y); }
      this.grounded = false;
      this.groundY = gy;
    } else {
      // character-movement style acceleration on the ground, light air control
      const accel = this.grounded ? 2048 : 2048 * 0.4;
      const M = this.moveDir, mv = M.x * M.x + M.y * M.y + M.z * M.z, V = this.vel, ds = this.desiredSpeed;   // (NOTES 606) plain numbers: this is done for everyone in every step
      if (this.grounded && !this.launched) {
        let dx = M.x * ds - V.x, dz = M.z * ds - V.z; const dy = M.y * ds, l = Math.sqrt(dx * dx + dy * dy + dz * dz), step = accel * dt * (mv > 0 ? 1 : 1.5);
        if (l > step) { dx *= step / l; dz *= step / l; }
        V.x += dx; V.z += dz;
      } else if (mv > 0) {
        const sp = Math.max(ds, Math.sqrt(V.x * V.x + V.z * V.z)); let x = V.x + M.x * accel * dt, z = V.z + M.z * accel * dt; const y = M.y * accel * dt, l = Math.sqrt(x * x + y * y + z * z);
        if (l > sp) { x *= sp / l; z *= sp / l; } V.x = x; V.z = z;
      }
      if (this.grounded && !this.launched && !this.isBoss && this.rootT > this.game.time) { this.vel.x = 0; this.vel.z = 0; }   // tied: held where the rope left it
      if (this.launched > 0) this.launched = Math.max(0, this.launched - dt);   // must come back to exactly 0: everything else tests it for truth
      this.vel.y -= GRAV * (G.gravK ?? 1) * dt; if (G.gravK && this.vel.y < -620) this.vel.y = -620;   /* (NOTES 596) under water things come down slowly */
      if (this.grounded && this.vel.y < -50 && !this.launched) this.vel.y = -50;
      this.vel.y = Math.max(this.vel.y, -4000);
      const wasG = this.grounded;
      if (this.collides === false) {
        if (this.burrowed) this.vel.y = 0;   // underground, not in free fall
        this.pos.addScaledVector(this.vel, dt);
        this.grounded = false;
      } else if (wasG && !this.launched && !this.isBoss && this.radius <= 170 && this.vel.y <= 0 && this.onBare(dt)) return this.faceWay();   // (NOTES 444)
      else {
        // big bodies walk on a slimmer, shorter capsule (bottom still on the ground) so a boss fits through a district doorway
        const mr = Math.min(this.radius, 130), mh = Math.max(mr, Math.min(this.half, 140)), dy = this.half - mh;   // and no taller than a doorway or a plank bridge overhead
        this.pos.y -= dy;
        const r = G.phys.moveCapsule(this.pos, this.vel, dt, mr, mh, { stepHeight: this.isBoss ? 80 : 45, wasGrounded: wasG });
        this.pos.y += dy;
        this.grounded = r.grounded;
        if (!this.grounded && wasG && this.vel.y <= 0 && !this.launched) {
          const h = G.phys.raycastDown(new THREE.Vector3(this.pos.x, this.pos.y - this.half + 5, this.pos.z), 45, true);
          if (h) { this.pos.y = h.point.y + this.half + 0.5; this.grounded = true; }
        }
        if (this.grounded && this.vel.y < 0) this.vel.y = 0;
      }
      // under the floor (shoved through thin geometry): find the surface above and stand on it; if all else fails, respawn
      this.floorT = (this.floorT || 0) - dt;
      if (this.floorT <= 0 && this.collides !== false && !this.burrowed) {
        this.floorT = 0.3;
        { const zi = G.zoneAt(this.pos), Z = zi >= 0 ? G.zones[zi] : null; if (Z && Z.terrain && !this.leaping) { const gz = Z.terrain.H(this.pos.x, this.pos.z); if (this.pos.y - this.half < gz - 70) { this.pos.y = gz + this.half + 1; this.vel.set(0, 0, 0); this.grounded = true; } } }   // (NOTES 453) ground with height: never under it
        const up = G.phys.raycastDown(new THREE.Vector3(this.pos.x, this.pos.y + this.half - 4, this.pos.z), this.half * 2 + 3000, true);
        if (up && up.point.y > this.pos.y - this.half + 50) { this.pos.y = up.point.y + this.half + 1; this.vel.y = 0; this.grounded = true; }
        else if (!up) {
          const top = G.phys.raycastDown(new THREE.Vector3(this.pos.x, Math.min(this.pos.y + 3000, G.ceilAt(this.pos) - 40), this.pos.z), 6000, true);   // from under the roof, where there is one: never on top of it
          if (top) { this.pos.y = top.point.y + this.half + 1; this.vel.set(0, 0, 0); this.grounded = true; }
        }
        // Inside the ground itself. The ground is a slab with an underside, so a low body shoved into it (at a crowded
        // spawn, or by a blast) passes the check above - it finds a "floor" beneath it - and then walks about out of
        // sight with only its claws showing. The test: the middle of the body is inside closed geometry whose top is no
        // higher than its own head, or than the slab is thick. (A body merely brushing a tall wall is inside geometry too, and is left alone.)
        if (!this.leaping) {
          const mh = Math.max(Math.min(this.radius, 130), Math.min(this.half, 140)), cy = this.pos.y - (this.half - mh);
          const above = G.phys.solidAbove(_probe.set(this.pos.x, cy, this.pos.z));
          if (above === null || above - cy > Math.max(mh + 15, 110)) this.inT = 0;
          else {
            this.inT = (this.inT || 0) + 1; G.rescues = (G.rescues || 0) + 1;
            if (G.rescueLog && G.rescueLog.length < 60) G.rescueLog.push(`${this.def.name} life ${this.life.toFixed(1)} @${Math.round(this.pos.x)},${Math.round(this.pos.z)} y ${Math.round(this.pos.y)} half ${Math.round(this.half)} above ${Math.round(above)} inT ${this.inT}`);
            if (this.inT <= 2 && above + this.half * 2 < G.ceilAt(this.pos) - 20) { this.pos.y = above + this.half + 1; this.vel.set(0, 0, 0); this.grounded = true; }
            else { this.inT = 0; if (!G.recycle(this)) { this.pos.y = above + this.half + 1; this.vel.set(0, 0, 0); } }   // never moved to you: taken out unseen (a boss is lifted out)
          }
        }
      }
      // Out of the world. Anything under the ground that is not a Burrower mid-dig gets two seconds to sort itself out; then
      // it is taken out (and a fresh one comes in by the fair rule), or, a boss, put back on a fair spawn mark. Nothing is
      // ever left falling, and nothing is ever moved next to you.
      const low = G.terr && G.terr.H ? Math.min(0, G.terr.H(this.pos.x, this.pos.z)) : 0;   // (NOTES 490) the ground may be lower than nought, and somebody may have hold of it down there
      this.belowT = !this.burrowed && this.pos.y < low - 260 && !(this.heldT > G.time) ? (this.belowT || 0) + dt : 0;
      if (this.belowT > 2 || (this.pos.y < low - 1500 && !(this.heldT > G.time))) {
        this.collides = true; this.burrowed = false; this.belowT = 0;
        if (!G.recycle(this)) { const sp = G.pickSpawn(false); if (sp) this.pos.set(sp.x, sp.y + this.half + 60, sp.z); else this.pos.set(G.player.pos.x, 400, G.player.pos.z); this.vel.set(0, 0, 0); this.emerge = 1.4; }
      }
      if (this.gy_t === undefined || (this.gy_t -= dt) <= 0) { this.gy_t = 0.25; const gy = G.fx.groundY(this.pos, 4000); this.groundY = gy > -1e8 ? gy : this.pos.y - this.feetOffset; }
      if (this.grounded) this.groundY = this.pos.y - this.feetOffset;
    }
    this.faceWay();
  }
  faceWay() { if (this.vel.x * this.vel.x + this.vel.z * this.vel.z > 900) this.yaw = Math.atan2(this.vel.x, this.vel.z); }
  // standing on level, bare floor and stepping to more of the same: just go there
  onBare(dt) {
    const G = this.game, x = this.pos.x + this.vel.x * dt, z = this.pos.z + this.vel.z * dt; if ((this.radius > 66 || this.half > 112) && !G.bareRound(x, z, this.radius)) return false;   // (NOTES 606) the big ones too, where there is room all round them: they alone had the whole of the collision to go through
    const h = G.bareAt(this.pos.x, this.pos.z, this.pos.y); if (h === null || Math.abs(this.pos.y - this.half - h) > (G.terr ? 14 : 5)) return false;
    const h2 = G.bareAt(x, z, this.pos.y); if (h2 === null || Math.abs(h2 - h) > (G.terr ? 30 : 0.6) || G.phys.doorNear(x, z, this.radius + 4)) return false;
    this.pos.x = x; this.pos.z = z; this.pos.y = h2 + this.half; this.vel.y = 0; this.grounded = true; this.groundY = this.pos.y - this.feetOffset; this.belowT = 0; this.inT = 0; return true;
  }

  canSee(where) {   // (NOTES 289) the answer is kept for about a tenth of a second for the same target: a crowd of 200 asked every frame
    const t = this.game.time; if (where === this.losAt && t < this.losT) return this.losV;
    this.losAt = where; this.losT = t + 0.08 + Math.random() * 0.05; return (this.losV = this.game.phys.lineOfSight(new THREE.Vector3(this.pos.x, this.pos.y + 40, this.pos.z), where));
  }
  // the line to the player at knee height is clear too: a basin, a trough or a low wall is seen over but not walked
  // through, so a creature that went straight at you would push into it; it takes the flow round instead
  kneeClear(where) {
    const G = this.game; if (G.time < (this.kcT || 0)) return this.kcOk;
    this.kcT = G.time + 0.25; const a = this.feet(); a.y += 30;
    return (this.kcOk = G.phys.lineOfSight(a, new THREE.Vector3(where.x, where.y - 60, where.z)));
  }

  // ------------------------------------------------------------------ tick
  // the body: sculpted (the Blight) or raised from painted art; its strain, its colours, and the hit shape it gives
  makeBody(creature) {
    const game = this.game, [tint, aura, auraSize] = this.look;
    this.puppet = game.flatEnemies && !isBlight(creature) ? new Puppet(creature, this.bodyScale, tint, aura, auraSize) : new Body3D(creature, this.bodyScale, tint, aura, auraSize);
    if (this.isBoss) this.puppet.flashK = 0.38;   // (NOTES 613) a boss is shot at without a break: full white hid him half of the fight
    if (this.puppet.sculpted) {   // the Blight: this sector's strain, and the gibs and dust in its colours
      const rl = game.descent && game.descent.rule, st = rl && rl.strainOf ? rl.strainOf() : game.strainNow ? game.strainNow() : 0; if (isFolk(creature)) { this.strain = 0; const c = this.puppet.strainC, s = sapOf(creature); this.bodyColor = c[1].slice(); this.sap = { cap: c[0], flesh: s, glow: c[2] }; } else { this.puppet.setStrain(st); this.strain = st;
      const [cap, flesh, glow] = this.puppet.strainC; this.bodyColor = lerp3(flesh, cap, 0.35); this.sap = { cap, flesh, glow }; }
    }
    this.ckind = game.fx.kindFor(this.puppet.atlas);
    // hit shape from the art itself: as tall as the drawn creature and as wide as its body (arms and claws stick out past it)
    { let w = 0; for (const p of this.puppet.parts) w = Math.max(w, Math.abs(p.rest[0] + p.off[0]) + p.size[0] * 0.5);
      this.hitR = Math.max(this.radius, w * this.puppet.baseScale * 0.58); this.hitH = Math.max(this.half * 2, this.puppet.heightCm);
      if (this.puppet.is3D) { this.hitR = Math.max(this.radius * 0.8, this.puppet.bodyR); this.hitH = this.puppet.heightCm; } }   // the 3D body is the hit shape
    if (this.affixesShown !== undefined) this.puppet.setMods(this.affixesShown);
    if (this.pos) this.puppet.feet = this.feet();   // a body killed on the frame it came in still has a place to fall from
  }
  // (NOTES 508) what works on it over time: fire, bleeding, poison, cold, a quarter of a second at a time. A Behemoth never came to this (its fight says where it is, and update()
  // ended there), so none of it did anything to one. It is seen on a big one at the place of it nearest to you. Hide does not count twice: a bleed is a share of what got through
  dots(dt) {
    const G = this.game;
    this.dotTick -= dt;
    if (this.dotTick <= 0 && (this.burnT > 0 || this.bleedT > 0 || this.slowT > 0)) {
      this.dotTick = 0.25;
      let dot = 0; const big = this.raidShape || this.near, at = big ? this.spotTo(G.player.pos) : this.pos, ven = this.sgVenom > G.time;
      if (this.burnT > 0) {
        if (!(this.shield > 0)) dot += this.burnDps * 0.25 * (this.armorK != null ? Math.min(1, this.armorK) : 1); this.burnT -= 0.25;   // (NOTES 263) fire does nothing to a shield, or through it
        // on fire: flames standing on the body and smoke coming off it
        for (let q = 0; q < 2; q++) { const o = randDir().multiplyScalar(26 * this.bodyScale); o.y = Math.abs(o.y) * 1.4 - 10; const h = (34 + Math.random() * 26) * this.bodyScale; G.fx.add({ pos: at.clone().add(o), vel: new THREE.Vector3(0, 150, 0), drag: 1, life: 0.34, size0: h, size1: h * 0.45, rot: (Math.random() - 0.5) * 24, c0: [1, 0.9, 0.5, 1], c1: [1, 0.35, 0.05, 1], fadeOut: 0.5, tex: 'FX_FlameUp', kind: 'add', glow: 2 }); }
        if (Math.random() < 0.5) G.fx.add({ pos: at.clone().add(new THREE.Vector3(0, 50 * this.bodyScale, 0)), vel: new THREE.Vector3(0, 140, 0), drag: 1, life: 0.8, size0: 26 * this.bodyScale, size1: 70 * this.bodyScale, rot: Math.random() * 360, c0: [0.14, 0.12, 0.12, 0.6], c1: [0.1, 0.1, 0.1, 0], fadeOut: 0.7, tex: 'FX_Smoke' });
      }
      if (this.bleedT > 0) { dot += this.bleedDps * 0.25; if (this.bleeds) { for (const b of this.bleeds) b[1] -= 0.25; this.bleeds = this.bleeds.filter((b) => b[1] > 1e-6); this.bleedSum(); } else this.bleedT -= 0.25;
        // bleeding: it drips
        G.fx.add({ mode: 'streak', pos: at.clone().addScaledVector(randDir(), 20 * this.bodyScale), vel: new THREE.Vector3((Math.random() - 0.5) * 120, 60, (Math.random() - 0.5) * 120), gravity: 1700, life: 0.9, size0: 9, size1: 8, stretch: 3, groundY: big ? undefined : this.pos.y - this.half, splat: Math.random() < 0.3, c0: ven ? [0.42, 0.86, 0.22, 1] : [0.75, 0.05, 0.08, 1], fadeOut: 0.1, tex: 'FX_Drop' }); }
      // chilled: frost hangs on it
      if (this.slowT > 0 && this.slowAmt > 0.2 && Math.random() < 0.6) G.fx.add({ pos: at.clone().addScaledVector(randDir(), 34 * this.bodyScale), vel: new THREE.Vector3(0, -30, 0), life: 0.5, size0: 20 * this.bodyScale, size1: 12 * this.bodyScale, rot: Math.random() * 60, rotVel: 60, c0: [0.9, 0.97, 1, 1], c1: [0.55, 0.85, 1, 0], fadeOut: 0.6, tex: 'FX_Snow', kind: 'add', glow: 1.6 });
      if (dot > 0) { this.dotHit = this.dotRaw = true; this._netHit = this.dotPeer || null; this.takeHit(dot, this.pos, new THREE.Vector3(), false); this._netHit = null; this.dotHit = this.dotRaw = false;   /* (NOTES 214) a burn or bleed a teammate set is their kill: it used to go to the host */ if (this.tetherUntil > G.time && G.player) G.player.tetherShare(this, dot); }   // Tether carries bleeding and burning across
      if (this.dead) return;
    }
    if (this.burnT <= 0) this.burnDps = 0;
    if (this.bleedT <= 0) { this.bleedDps = 0; this.bleeds = null; }
  }
  update(dt) {
    const G = this.game;
    if (this.bodyPending && isBlight(this.bodyPending)) { const c = this.bodyPending; this.bodyPending = null; this.makeBody(c); }
    if (this.dead) {
      this.deathAge += dt;
      if (!this.gibbed) {
        // a body shot out of the air drops to the floor instead of hanging there
        if (G.water) this.dropTo = null;   // (NOTES 596) in the sea it drifts up instead (body3d.js)
        if (this.dropTo === undefined) { const f = this.feet(), g = G.fx && G.fx.groundY ? G.fx.groundY(f, 3000) : -1e9; this.dropTo = g > -1e8 && f.y - g > 12 ? g + this.feetOffset : null; this.dropV = 0; }
        if (this.dropTo !== null && this.pos.y > this.dropTo) { this.dropV += 2400 * dt; this.pos.y = Math.max(this.dropTo, this.pos.y - this.dropV * dt); }
        this.puppet.tick(dt, this.feet(), { vel: new THREE.Vector3(), grounded: true });
        if (this.puppet.thud) { const k = this.puppet.thud, f = this.puppet.feet || this.feet(), g = this.puppet.go, yw = this.puppet.yaw3, h = (this.puppet.heightCm || 120) * 0.45 * (g && g.way === 'fall' ? -g.f : 0); this.puppet.thud = 0; G.fx.dust(new THREE.Vector3(f.x + Math.sin(yw) * h, f.y, f.z + Math.cos(yw) * h), lin(0.42, 0.36, 0.26), 52 * this.bodyScale * k); G.audio.playAt('S_Land', this.pos, 0.3 * k, 0.75, 0.15); }
      }
      if (this.bossFall) this.fallApart(dt);
      else if (this.deathAge > (this.gibbed ? 0.1 : 2.1)) this.remove = true;
      return;
    }
    this.life += dt; this.sinceHit += dt;
    if (this.mount && !this.remote) { if (this.slowT > 0) this.slowT -= dt; if (this.frenzyT > 0) this.frenzyT -= dt; if (this.staggerT > 0) this.staggerT -= dt; if (this.emerge > 0) this.emerge -= dt; this.dots(dt); if (!this.dead) this.animate(dt); return; }      // (NOTES 569) a rider goes where his boar goes (kin.js)
    if (this.raidHeart && !this.remote) { if (this.slowT > 0) this.slowT -= dt; this.dots(dt); if (!this.dead) this.raidHeart(dt); return; }   // the Hollow King's heart goes where the King's chest goes
    if (this.remote) {   // co-op mirror: the host simulates, we glide to its last reported position
      if (this.staggerT > 0) this.staggerT -= dt;   // (NOTES 534) it never ran out here: whatever a teammate had stunned once went on reeling for good
      const px = this.pos.x, py = this.pos.y, pz = this.pos.z;
      if (!this.isBoss && this.pos.distanceToSquared(this.netPos) > 6250000) this.pos.copy(this.netPos); else this.pos.lerp(this.netPos, Math.min(1, dt * 9));   // (NOTES 475) 25 m in one go is not a walk: it is somewhere else now
      this.vel.set((this.pos.x - px) / Math.max(dt, 1e-3), 0, (this.pos.z - pz) / Math.max(dt, 1e-3));
      this.grounded = this.ai !== 'Flyer' && !this.bub; this.groundY = this.pos.y - this.feetOffset; if (G.water && G.water.swims(this)) { this.grounded = false; this.groundY = G.water.floor(this.pos); }
      if (this.emerge > 0) { this.emerge -= dt; if (this.kin && this.kin.dig && this.ai !== 'Flyer' && (this.digT = (this.digT || 0) - dt) <= 0) { this.digT = 0.16; this.kin.dig(this); } }
      if (this.burrowed && this.diveK < 1) this.diveK = Math.min(1, this.diveK + dt / 0.6);
      if (this.burrowed && this.anchored && Math.hypot(this.vel.x, this.vel.z) > 60) this.tunnelFx(dt, this.isBoss ? 2.5 : 1);   // the guest sees the ground churn too
      this.animate(dt);
      return;
    }
    if (this.slowT > 0) this.slowT -= dt;
    if (this.frenzyT > 0) this.frenzyT -= dt;
    this.dots(dt); if (this.dead) return;
    if (this.has('Vampiric')) this.health = Math.min(this.maxHealth, this.health + this.maxHealth * 0.01 * dt);

    const kx = this.moveDir.x, ky = this.moveDir.y, kz = this.moveDir.z, ks = this.desiredSpeed;   // where it was going, for the frames it does not think (below)
    this.moveDir.set(0, 0, 0);
    this.desiredSpeed = this.baseSpeed;
    const held = this.heldT > G.time;   // (NOTES 474) something has hold of it (a bubble, a tray on a belt): whoever that is says where it is, and it does nothing meanwhile
    if (held) { this.stop(); if (this.heldV) { this.vel.x = this.heldV[0]; this.vel.z = this.heldV[1]; } /* (NOTES 482) marched along: it walks while it is moved */ this.vel.y = 0; this.windup = this.windT = this.prepT = 0; this.leaping = false; this.stuckT = this.lostT = 0; }
    else if (this.emerge > 0) {
      this.emerge -= dt;
      // clawing out of the ground: dirt flies while it climbs
      this.digT = (this.digT || 0) - dt;
      if (this.digT <= 0 && this.ai !== 'Flyer' && this.grounded) {
        this.digT = 0.16; const f = this.feet(); if (this.kin && this.kin.dig) this.kin.dig(this); else {
        G.fx.dust(f, lin(0.25, 0.18, 0.12), 55 * this.bodyScale);
        for (let i = 0; i < 3; i++) G.fx.add({ pos: f.clone().add(new THREE.Vector3(frandRange(-40, 40) * this.bodyScale, 6, frandRange(-40, 40) * this.bodyScale)), vel: new THREE.Vector3(frandRange(-220, 220), frandRange(260, 520), frandRange(-220, 220)), gravity: 1500, life: frandRange(0.5, 0.9), size0: frandRange(10, 22) * this.bodyScale, size1: 8, rot: Math.random() * 360, rotVel: frandRange(-500, 500), c0: [0.3, 0.2, 0.13, 1], fadeOut: 0.2, tex: 'FX_Disc', kind: 'sprite' });
        if (Math.random() < 0.3) G.audio.playAt('S_Step' + randInt(0, 3), this.pos, 0.5, 0.6, 0.2); }
      }
      this.stop();
    } else if (this.isBoss) this.thinkBoss(dt);
    else {   // (NOTES 289) more than 30 m from every player, an ordinary enemy decides every third frame (with the time that passed), and keeps going meanwhile
      const P = G.player, near = (q) => q && Math.abs(q.x - this.pos.x) + Math.abs(q.z - this.pos.z) < 3600; let far = !this.elite && !this.squad && !this.carrier && !near(P && P.pos);
      if (far && G.net.ghosts && G.net.ghosts.size) for (const Q of G.net.ghosts.values()) if (near(Q.pos)) { far = false; break; }
      this.lodFar = far;
      this.thinkAcc = (this.thinkAcc || 0) + dt;
      const near2 = !far && G.packed && !this.elite && !this.squad && !this.carrier;   // (NOTES 444) in a packed crowd an ordinary one decides every other frame
      if ((!far && !near2) || (this.lodN = ((this.lodN || (Math.random() * 3) | 0) + 1) % (near2 ? 2 : 3)) === 0) { this.think(this.thinkAcc); this.thinkAcc = 0; }
      else { this.moveDir.set(kx, ky, kz); this.desiredSpeed = ks; }   // (NOTES 395) it kept going in name only: the way was wiped every frame, so far off the horde walked one frame in three, braked, took itself for stuck and stepped aside
    }
    if (!this.remove && !this.dead && !held) {
      if (this.bossMoveOverride) { this.desiredSpeed = this.bossMoveOverride; this.bossMoveOverride = 0; }
      // (NOTES 289) far off, it moves every other frame with the time that passed
      if (this.lodFar && !this.isBoss) { this.physAcc = (this.physAcc || 0) + dt; if ((this.physN = ((this.physN || 0) + 1) % 2) === 0) { this.physics(this.physAcc); this.physAcc = 0; } }
      else { if (this.physAcc) { dt += this.physAcc; this.physAcc = 0; } this.physics(dt); }
      if (this.anchored && !this.burrowed) this.holdHole();
    }
    if (this.lodFar && !this.isBoss) { this.animAcc = (this.animAcc || 0) + dt; if (this.physN !== 1) { this.animate(this.animAcc); this.animAcc = 0; } } else { this.animate(dt + (this.animAcc || 0)); this.animAcc = 0; }
  }

  animate(dt) {
    const G = this.game; if (this.kin && !this.dead) kinTick(this, dt);
    // What is on it shows on its body, no words: its edge lights up in the status's colour. Fire flickers orange,
    // frost holds a steady ice blue, bleeding beats dark red, shock flashes white. Two or more take turns.
    // And what the gun's parts put on it is drawn on it (partMarks).
    if (this.puppet) {
      const T = G.time, on = this.dead ? 0 : (this.burnT > 0 ? 1 : 0) | (this.slowT > 0 && this.slowAmt >= 0.2 ? 2 : 0) | (this.bleedT > 0 ? 4 : 0) | (this.shockT > T ? 8 : 0);
      let pick = -1;
      if (on) { const n = (on & 1) + ((on >> 1) & 1) + ((on >> 2) & 1) + ((on >> 3) & 1); let k = n > 1 ? Math.floor(T * 2.5 + this.id * 0.37) % n : 0; for (let b = 0; b < 4; b++) if (on & (1 << b)) { if (k === 0) { pick = b; break; } k--; } }
      if (pick < 0) this.puppet.statusGlow = null;
      else { const q = this.sgBuf || (this.sgBuf = [0, 0, 0, 0]); this.puppet.statusGlow = q;
        if (pick === 0) { q[0] = 1; q[1] = 0.45; q[2] = 0.08; q[3] = 0.55 + 0.25 * Math.sin(T * 23 + this.id) * Math.sin(T * 7.3); }
        else if (pick === 1) { q[0] = 0.55; q[1] = 0.86; q[2] = 1; q[3] = 0.55; }
        else if (pick === 2) { q[0] = 0.72; q[1] = 0.02; q[2] = 0.06; q[3] = 0.3 + 0.38 * Math.pow(0.5 + 0.5 * Math.sin(T * 7 + this.id), 3); }
        else { q[0] = 0.86; q[1] = 0.86; q[2] = 1; q[3] = Math.sin(T * 41 + this.id * 3) > 0.4 ? 0.8 : 0.12; } }
      if (!this.dead && (this.markUntil > T || this.vulnT > T || this.lode > 0 || this.statN > 0 || (this.tetherUntil > T && this.tetherTo) || this.pinT > T)) this.partMarks(dt);
    }
    this.lungeT = Math.max(0, this.lungeT - dt);
    if (this.isBoss && this.boss.own && !this.dead) { ownTick(this, dt); const Q = this.puppet.actor; if (Q) { if (!Q.floor) Q.floor = (x, z) => this.game.zoneZ(x, z); if (Q.alive) Q.look = onto(this); Q.set(this.act); } }
    this.puppet.groundY = this.groundY;
    this.puppet.shieldOn = this.shield > 0;
    const S = this.doing || (this.doing = { vel: null, grounded: false, stagger: false, flying: false, crawler: false, faceToward: null, windup: 0, lunge: 0, sink: 0, digging: 0, frenzy: 0, speedRef: 0, stance: null }), up = this.emerge > 0;      // (kept, and filled in again)
    S.vel = this.vel; S.grounded = this.grounded; S.stagger = this.staggerT > 0; S.flying = this.ai === 'Flyer'; S.crawler = this.ai === 'Crawler' || this.ai === 'Burrower'; S.faceToward = this.looksAt(G.net.targetOf(this)); S.windup = this.windup > 0 ? 1 : 0; S.lunge = this.lungeT > 0 ? 1 : 0;
    S.sink = this.burrowed ? (this.diveK === undefined ? 1 : this.diveK) : up && !(this.kin && this.kin.smoke) ? Math.pow(Math.min(1, Math.max(0, this.emerge / (this.emergeDur || (this.isBoss ? 2 : 1.5)))), 1.6) : 0; S.digging = (up && !this.burrowed) || (this.burrowed && this.diveK < 1) ? 1 : 0; S.frenzy = this.frenzyT > 0 ? 1 : 0; S.speedRef = Math.max(180, this.baseSpeed * 0.8); S.stance = this.stance || null;
    this.puppet.tick(dt, (this.footP || (this.footP = new THREE.Vector3())).set(this.pos.x, this.pos.y - this.feetOffset, this.pos.z), S);
    this.groan -= dt;
    if (this.groan <= 0) {
      this.groan = frandRange(3.5, 8);
      if (this.kin && this.kin.talk !== undefined) { const q = this.kin.talk; if (q) G.audio.playAt(typeof q[0] === 'function' ? q[0]() : q[0], this.pos, q[1], frandRange(q[2], q[3]), 0.08); return; }      // (NOTES 584) the seafolk say other things
      if (this.kin) { if (this.ai !== 'Flyer' || Math.random() < 0.5) G.audio.playAt(this.def.model === 'Boar' ? 'S_BoarGrunt' : this.def.model === 'Lump' ? 'S_OgreGrunt' : 'S_GobTalk' + randInt(0, 3), this.pos, 0.6, frandRange(0.9, 1.15), 0.08); return; }
      let snd = 'S_Groan' + randInt(0, 3);
      if (this.ai === 'Flyer') snd = 'S_Wings'; else if (this.ai === 'Runner' || this.ai === 'Leaper') snd = 'S_Snarl';
      G.audio.playAt(snd, this.pos, this.isBoss ? 1 : 0.55, this.isBoss ? 0.7 : Math.min(1.4, Math.max(0.7, 1.2 / Math.max(this.bodyScale, 0.5))), 0.12);
    }
  }

  think(dt) {
    const G = this.game, P = G.net.targetOf(this);
    if (!P || P.dead) return;
    const Me = this.pos, Pl = P.pos;
    const To = Pl.clone().sub(Me);
    const dist = To.length(), dist2D = Math.hypot(To.x, To.z);
    if (this.ai === 'Totem') { thinkTotem(this, dt); return; }
    if (this.danceT > G.time && !this.burrowed && !this.anchored) { this.jig(); return; }   // (NOTES 473) there is a record on
    const hasteMul = this.has('Hasted') ? 1.6 : 1;
    this.attackCd -= dt * hasteMul; this.special -= dt; this.climb -= dt; this.affixT -= dt;
    // Darting: a short burst along the ground at three times its pace, when it is a good way off. You see it come
    if (this.has('Darting') && this.affixT <= 0 && dist > 600 && dist < 1600 && this.grounded && !this.burrowed && !this.anchored) { this.affixT = 3.5; this.dartT = 0.35; this.dartDir = safeN2(To); G.audio.playAt('S_Dash', Me, 0.5, 0.8, 0.1); }
    if (this.dartT > 0) { this.dartT -= dt; this.dartFx = (this.dartFx || 0) - dt; if (this.dartFx <= 0) { this.dartFx = 0.05; G.fx.dust(this.feet(), lin(0.75, 0.6, 1), 26); } }
    if (this.has('Blazing')) {
      this.fireTrail -= dt;
      if (this.fireTrail <= 0 && this.grounded) { this.fireTrail = 0.9; const H = G.hazards.fire(this.feet(), 8 + this.round, 90 * this.bodyScale, 3.5); if (H) H.label = 'Blazing fire trail'; }
    }
    // A Rootworm under the floor digs along the walking grid toward you, and the ground churns over it the whole way
    // (and rumbles), so you can see and hear where it is. In reach of you, or after a while, it stops, the ground cracks
    // for half a second, and it comes up there: off the cracks, or it throws you. It is never moved: it digs.
    if (this.burrowed) {
      this.burrowT += dt; this.diveK = Math.min(1, this.burrowT / 0.6);
      if (this.burrowT < 0.6) { this.stop(); return; }   // going down
      const [bx, bz] = G.cellOf(Me.x, Me.z);
      if (this.lastFew() && !this.upT && this.burrowT > 0.6) this.burrowT = 99;   // (NOTES 329) one of the last few: it comes up where it is
      if (!this.upT && !this.surface && dist2D > 220 && this.burrowT < 5) { this.moveToward(G.flowDirection(Me, false, this.wide), 1.45); this.tunnelFx(dt, 1); return; }
      if (!this.upT) {
        if (!G.navFree(bx, bz) && this.burrowT < 6.5) { this.moveToward(G.flowDirection(Me, false, this.wide), 1); this.tunnelFx(dt, 1); return; }   // not up through a wall or a crate
        this.upT = 0.55; G.fx.ring(this.feet().add(new THREE.Vector3(0, 5, 0)), 170 * this.bodyScale, lin(0.35, 0.25, 0.15), 0.5); G.audio.playAt('S_Stomp', Me, 0.7, 0.75);
      }
      this.stop(); this.upT -= dt;
      if (this.upT <= 0) this.comeUp(150 * this.bodyScale, this.attackDamage * 0.6, 0.9);
      return;
    }
    if (this.windup > 0) {
      traitAura(this, dt, dist);
      this.windup -= dt * hasteMul;
      if (this.windup <= 0) this.meleeStrike();
      if (!this.anchored) this.moveToward(safeN2(To), 0.25);
      return;
    }
    if (this.leaping) {
      if (!this.leapHit && dist < 130 * this.bodyScale) {
        this.leapHit = true;
        P.receiveDamage(this.attackDamage * 1.3, this, true);
        P.applyKnockback(safeN2(To).multiplyScalar(500).add(new THREE.Vector3(0, 250, 0)));
      }
      if (this.grounded && this.vel.y <= 0 && !this.launched) this.leaping = false;
      return;
    }
    let desired = new THREE.Vector3(), speedScale = 1;
    const los = dist < 2200 ? this.canSee(Pl) : false;
    const straight = los && dist < 800 && this.kneeClear(Pl);   // straight at you only when nothing low is in the way either
    const flow = (flee = false) => (flee ? G.flowDirection(Me, true, this.wide) : this.lane(G.flowDirection(Me, false, this.wide), dist)), at = () => this.chase(P, To, dist);
    this.backing = false;
    traitTick(this, dt, { P, Pl, To, dist, los });
    if (this.kin && kinThink(this, dt, { P, Pl, To, dist, dist2D, los, straight, flow, at })) return;
    if (this.carrier) { desired = dist < 2600 ? flow(true) : new THREE.Vector3(); speedScale = 1.2; }   // (NOTES 279) a spore carrier runs from you
    else switch (this.ai) {
      case 'Flyer': {
        this.fly(P, To, dist, los, dt);
        return;
      }
      case 'Spitter':
      case 'Priest': {
        const keep = this.ai === 'Priest' ? 1100 : 850;
        // Ranged enemies telegraph: they rear back for half a second and then shoot at where you WERE when they
        // started, a little off true. Keep moving and it misses; stand still and it lands.
        if (this.windT > 0) {
          this.windT -= dt;
          if (this.windT <= 0) {
            const aim = this.windAim.clone().add(new THREE.Vector3((Math.random() - 0.5) * 90, (Math.random() - 0.5) * 40, (Math.random() - 0.5) * 90));
            if (this.ai === 'Spitter') { if (this.kin ? !kinShoot(this, aim) : !traitSpit(this, aim)) this.fireAt(aim, 1050, 1, this.attackDamage, 70, 'Acid', [0.4, 1, 0.2], 1, 0); }
            else this.fireAt(aim, 760, 0, this.attackDamage, 0, 'Orb', lin(0.7, 0.3, 1), 1, 0);
          }
        } else if (los && dist < this.def.range && this.attackCd <= 0 && !this.shotTurn(P)) this.attackCd = 0.15 + Math.random() * 0.5;
        else if (los && dist < this.def.range && this.attackCd <= 0) {
          this.attackCd = this.def.cd * 1.4;
          this.windT = 0.55; this.windAim = Pl.clone();
          G.fx.glowAt(Me.clone().add(new THREE.Vector3(0, 60 * this.bodyScale, 0)), this.ai === 'Spitter' ? [0.4, 1, 0.2] : lin(0.7, 0.3, 1), 70, 0.5);
          G.audio.playAt('S_Attack', Me, 0.5, 1.5, 0.1);
        }
        if (this.ai === 'Priest' && this.special <= 0) {
          this.special = 2;   // (NOTES 345) 1.5% every 2 s, and once in 2 s however many healers are near (was 5% a second each, stacking)
          for (const E of G.enemies) {
            if (E !== this && !E.dead && E.pos.distanceToSquared(Me) < 700 * 700 && E.health < E.maxHealth && !(G.time < (E.healedT || 0))) {
              E.healedT = G.time + 2; E.health = Math.min(E.maxHealth, E.health + E.maxHealth * 0.015);
              G.fx.arc(Me.clone().add(new THREE.Vector3(0, 80, 0)), E.pos, lin(0.6, 1, 0.5));
            }
          }
        }
        if (los && dist < keep * 0.6) { desired = safeN2(To).negate(); speedScale = 0.75; this.backing = true; }   // too close: it backs off, watching you
        else if (los && dist < keep) {   // (NOTES 423) it stands its ground for a few shots, then trots off to another spot; it used to slide from side to side the whole time
          this.spT = (this.spT || 0) - dt; if (this.spT <= 0) { this.spGo = !this.spGo; this.spT = this.spGo ? 0.7 + Math.random() * 0.8 : 1.8 + Math.random() * 2.4; if (this.spGo) { const a = (Math.random() < 0.5 ? 1 : -1) * (0.9 + Math.random() * 1.2); this.spD = safeN2(To).applyAxisAngle(UP, a); } }
          if (this.spGo && !(this.windT > 0)) { desired = this.spD.clone(); speedScale = 0.85; } }
        else desired = flow();
        break;
      }
      case 'Gilded': {
        desired = dist < 1800 ? flow(true) : new THREE.Vector3();
        if (this.life > 25) { G.enemyEscaped(this); return; }
        break;
      }
      case 'Leaper': {
        if (this.prepT > 0) {   // crouched: it goes when the half second is up, at where you are then
          this.prepT -= dt; this.stop();
          if (this.prepT > 0) return;
          if (!(los && dist > 220 && dist < 1300)) break;
          this.leaping = true; this.leapHit = false;
          const T = dist / 1200 + 0.2;
          const up = P.grounded === false ? Math.min(To.y, (P.groundY === undefined ? Me.y : P.groundY + 60) - Me.y) : To.y;   // at where you will come down, not at the top of your jump
          const v = To.clone().divideScalar(T);
          v.y = (up + 0.5 * GRAV * T * T) / T;
          this.launch(v);
          this.lungeT = 0.4;
          return;
        }
        // (NOTES 423, the user: whenever I jump all the rats jump) Your jump put you in sight over the crowd and the hedges, and every rat that was
        // ready went on that instant. Now each has its own distance to go from, has to have had you in sight for a while, and they take turns.
        this.sawT = los ? (this.sawT || 0) + dt : 0; if (this.lpAt === undefined) { this.lpAt = 480 + Math.random() * 520; this.lpSee = 0.4 + Math.random() * 1.1; }
        if (this.sawT > this.lpSee && this.grounded && P.grounded !== false && dist > 330 && dist < this.lpAt && this.special <= 0 && !(this.rootT > G.time) && this.myTurn(P, 'leap', 0.55)) { this.special = 4.5 + Math.random() * 3.5; this.lpAt = undefined; this.prepT = 0.45; this.stop(); G.audio.playAt('S_Snarl', Me, 0.8, 0.9, 0.1); return; }
        desired = straight && Math.abs(To.y) < 260 ? at() : flow();
        break;
      }
      case 'Screamer': {
        if (this.special <= 0 && dist < 1600) {
          this.special = 7;
          G.fx.ring(this.feet(), 700, [0.95, 0.9, 0.85], 0.5);
          G.audio.playAt('S_Screech', Me, 1, 1, 0.1);
          for (const E of G.enemies) if (!E.dead && E.pos.distanceToSquared(Me) < 700 * 700) E.frenzyT = Math.max(E.frenzyT, 5);
        }
        desired = straight && Math.abs(To.y) < 260 ? at() : flow();
        break;
      }
      case 'Burrower': {
        // A Rootworm lives in its hole and does not walk. It turns to you and bites whatever is in reach (its whole body
        // comes over, so the reach is long, and it rears back first). Kept out of reach for a while, it goes down and
        // digs after you (above). Up, it is a thing standing still that you can shoot.
        this.upFor = (this.upFor || 0) + dt;
        this.offT = dist2D > 300 || Math.abs(To.y) > 240 ? (this.offT || 0) + dt : 0;
        if (this.grounded && this.upFor > 4 && this.offT > 2.2 && !(this.rootT > G.time) && !this.lastFew()) { this.dive(); return; }   // (NOTES 329) up longer, and never again once it is one of the last few
        this.stop();
        break;
      }
      case 'Bloater': {
        desired = straight && Math.abs(To.y) < 260 ? at() : flow();
        break;
      }
      default:
        desired = straight && Math.abs(To.y) < 200 ? at() : flow();
        break;
    }
    [desired, speedScale] = traitMove(this, dt, { P, To, dist, los }, desired, speedScale);
    const reach = this.def.range * Math.max(1, this.bodyScale * 0.8);
    if (!this.carrier && !['Spitter', 'Priest', 'Gilded'].includes(this.ai) && dist < reach + 40 && this.attackCd <= 0 && !(this.chT > 0) && !(this.chW > 0)) {
      // take turns: only two attackers (three from round 12, four from round 22) may be mid-swing on one target at a time
      const busy = G.enemies.reduce((n, e) => n + (e !== this && !e.dead && e.windup > 0 && e.swingAt === P ? 1 : 0), 0);
      if (busy >= (this.round >= 10 ? 4 : this.round >= 5 ? 3 : 2) || G.time - (P.lastSwingStart || -9) < 0.28) { this.attackCd = 0.25 + Math.random() * 0.35; return; }
      P.lastSwingStart = G.time; this.swingAt = P;
      this.attackCd = this.def.cd;
      this.windup = this.ai === 'Brute' ? 0.55 : this.ai === 'Burrower' ? 0.5 : 0.32;
      return;
    }
    // jump only at a player who has been standing up high for a while (not one in mid-air: jumping and wall-running do
    // not count), and only a quarter of them try it, and not often
    this.highT = To.y > 230 && P.grounded !== false ? (this.highT || 0) + dt : 0;
    if (this.jumper === undefined) this.jumper = Math.random() < 0.25;
    if (this.jumper && this.grounded && this.climb <= 0 && this.highT > (this.hiAt || (this.hiAt = 2.2 + Math.random() * 3.5)) && dist2D < 520 && this.ai !== 'Gilded' && !this.anchored && !(this.rootT > G.time) && this.myTurn(P, 'climb', 0.8)) {
      this.hiAt = 0; this.climb = (this.ai === 'Brute' ? 11 : 9) + Math.random() * 3;
      const H = Math.min(To.y + 160, 1100);
      const vz = Math.sqrt(2 * GRAV * H);
      this.launch(safeN2(To).multiplyScalar(Math.min(dist2D * 1.4 + 150, 700)).add(new THREE.Vector3(0, vz, 0)));
      G.fx.dust(this.feet(), lin(0.3, 0.25, 0.2), 50);
      return;
    }
    desired = this.steer(desired, speedScale, dt, dist2D);
    if (desired.lengthSq() > 1e-4) this.moveToward(desired, speedScale);
  }

  // (NOTES 423, the user: flyers condensed together) Each has its own place in the air round you, a way off and at its own height, and
  // drifts about it; they keep out of each other's way (game.js separatePairs). From there it swoops: a moment's gathering, down at you, a bite,
  // and on past you and up again to a new place. Only so many come at once.
  fly(P, To, dist, los, dt) {
    const G = this.game, F = this.fl || (this.fl = { a: Math.random() * 6.283, w: (0.14 + Math.random() * 0.3) * (Math.random() < 0.5 ? -1 : 1), r: 330 + Math.random() * 330, h: 190 + Math.random() * 260, s: Math.random() * 9, k: 1, t: 0 });
    const Me = this.pos, go = (x, y, z, sp) => { const d = new THREE.Vector3(x - Me.x, y - Me.y, z - Me.z), l = d.length() || 1; this.moveToward(d.divideScalar(l), sp === undefined ? Math.max(0.3, Math.min(1, l / 260)) : sp); };
    const T = this.life; F.t += dt; if (los) F.k = Math.min(1, F.k + dt * 0.2); else if (dist < 1200) F.k = Math.max(0.35, F.k - dt * 0.35);   // no sight of you from up there (a roof, a tree): it comes lower and closer
    if (this.swoop === 'ready') { this.moveToward(new THREE.Vector3(-To.x / dist * 0.5, 0.8, -To.z / dist * 0.5), 0.45); if (F.t > 0.34) { this.swoop = 'dive'; F.t = 0; G.audio.playAt('S_Wings', Me, 0.8, 1.3, 0.1); } return; }
    if (this.swoop === 'dive') {
      const v = P.vel, L = Math.min(0.35, dist / 1400); go(P.pos.x + (v ? v.x * L * 0.6 : 0), P.pos.y + 45, P.pos.z + (v ? v.z * L * 0.6 : 0), 1.9);
      if (dist < this.def.range + 45) { this.attackCd = this.def.cd * (0.7 + Math.random() * 0.8); this.lungeT = 0.25; P.receiveDamage(this.attackDamage * SWOOP_DMG, this, true, this.has('Frozen') ? 0.5 : 0, 2); traitHit(this, P); this.swoop = 'climb'; F.t = 0; F.a = Math.atan2(this.vel.z, this.vel.x) + (Math.random() - 0.5) * 1.6; F.ux = this.vel.x; F.uz = this.vel.z; }
      else if (F.t > 1.7) { this.swoop = 'climb'; F.t = 0; this.attackCd = 0.4 + Math.random() * 0.5; F.ux = this.vel.x; F.uz = this.vel.z; }   // missed: it pulls out
      return;
    }
    if (this.swoop === 'climb') { const l = Math.hypot(F.ux, F.uz) || 1; this.moveToward(new THREE.Vector3(F.ux / l, 0.75, F.uz / l).normalize(), 1.25); if (F.t > 0.55 + (F.s % 1) * 0.4) this.swoop = ''; return; }
    F.a += F.w * dt; const r = F.r * F.k, h = F.h * F.k;
    if (dist > 1000) {   // coming in: spread out, dipping and swinging as it flies, not one line of them
      const l = Math.hypot(To.x, To.z) || 1, w = Math.sin(T * 0.9 + F.s) * 0.45, dy = (P.pos.y + h + 160 + Math.sin(T * 1.3 + F.s * 2) * 90 - Me.y) / 500; this.moveToward(new THREE.Vector3(To.x / l - To.z / l * w, Math.max(-0.7, Math.min(0.7, dy)), To.z / l + To.x / l * w).normalize(), 1); return;
    }
    if (los && this.attackCd <= 0 && dist < 1000) {
      let n = 0; for (const E of G.enemies) if (!E.dead && (E.swoop === 'dive' || E.swoop === 'ready')) n++;
      if (n < 4 + Math.floor((this.round || 1) / 3) && this.myTurn(P, 'swoop', this.hurry ? 0.08 : Math.max(0.09, 0.19 - 0.008 * (this.round || 1)))) { this.swoop = 'ready'; F.t = 0; return; } this.attackCd = 0.06 + Math.random() * 0.12;
    }
    go(P.pos.x + Math.cos(F.a) * r, P.pos.y + h + Math.sin(T * 1.7 + F.s) * 34, P.pos.z + Math.sin(F.a) * r);
  }

  // Called with the direction the AI wants to go; returns the direction to actually take.
  steer(desired, speedScale, dt, dist2D) {
    const G = this.game, Me = this.pos;
    // Something solid in the way that the flow field does not know about (a step, a ramp's edge, a prop):
    //   1. after a third of a second of pushing, slide round it on whichever side is open;
    //   2. if it still will not give, tell the nav grid that the cell ahead is blocked so everyone routes round it
    //      from now on, and hop.
    if (this.sideT > 0) { this.sideT -= dt; desired = desired.clone().applyAxisAngle(UP, this.side * 1.25); }
    // "not getting anywhere" is measured on the ground actually covered, not on velocity: a body sliding against a wall keeps its speed
    this.pgT = (this.pgT || 0) + dt; if (!this.pgPos) this.pgPos = Me.clone();
    if (this.pgT >= 0.4) { this.noProg = Math.hypot(Me.x - this.pgPos.x, Me.z - this.pgPos.z) < this.baseSpeed * Math.max(0.3, speedScale) * this.pgT * 0.25; this.pgPos.copy(Me); this.pgT = 0; }
    if (desired.lengthSq() > 1e-4 && this.grounded && !(this.staggerT > 0) && speedScale > 0.3 && this.noProg) {
      this.stuck += dt; this.stuckSum = (this.stuckSum || 0) + dt;
      if (this.stuck > 0.35 && !(this.sideT > 0)) {
        const o = new THREE.Vector3(Me.x, Me.y - this.half + 55, Me.z), reach = Math.min(this.radius, 130) + 110;
        const L = G.phys.raycast(o, desired.clone().applyAxisAngle(UP, 0.9), reach), Rr = G.phys.raycast(o, desired.clone().applyAxisAngle(UP, -0.9), reach);
        this.side = !L && Rr ? 1 : L && !Rr ? -1 : L && Rr ? (L.distance > Rr.distance ? 1 : -1) : (this.side || (Math.random() < 0.5 ? 1 : -1));
        this.sideT = 0.7;
      }
      if (this.stuckSum > 1.6 && dist2D > 500) { this.stuckSum = 0; G.navScar(this, desired); }
      if (this.stuck > 1.4 && !(this.rootT > G.time)) {
        this.stuck = 0; const reach = Math.min(this.radius, 130) + 90, feet = Me.y - this.half;
        const low = G.phys.raycast(new THREE.Vector3(Me.x, feet + 35, Me.z), desired, reach), high = G.phys.raycast(new THREE.Vector3(Me.x, feet + 175, Me.z), desired, reach);
        if (low && !high) this.launch(desired.clone().multiplyScalar(300).add(new THREE.Vector3(0, 520, 0)));   // a step or a low edge: over it
      }
    } else { this.stuck = 0; this.stuckSum = Math.max(0, (this.stuckSum || 0) - dt * 0.5); }
    return desired;
  }

  meleeStrike() {
    const G = this.game, P = G.net.targetOf(this); if (this.kin && kinStrike(this, P)) return;
    const dist = P.pos.distanceTo(this.pos);
    const reach = this.def.range * Math.max(1, this.bodyScale * 0.8) * 1.35 + 40 + ((P.body && (P.body.hit - 1) * 45) || 0);   // a broad body is easier to reach
    this.lungeT = 0.22;
    G.audio.playAt('S_Attack', this.pos, 0.8, Math.min(1.3, Math.max(0.7, 1.1 / Math.max(this.bodyScale, 0.5))), 0.1);
    if (this.ai === 'Brute') {
      G.audio.playAt('S_Stomp', this.pos, 1);
      G.fx.ring(this.feet().add(new THREE.Vector3(0, 5, 0)), 320, lin(0.6, 0.45, 0.3), 0.35);
      if (dist < 320 && P.pos.y < this.pos.y + 150 && this.canSee(P.pos)) {
        P.receiveDamage(this.attackDamage, this, true); traitHit(this, P);
        P.applyKnockback(safeN2(P.pos.clone().sub(this.pos)).multiplyScalar(700).add(new THREE.Vector3(0, 400, 0)));
      }
      return;
    }
    if (dist < reach && this.canSee(P.pos)) {   // no hitting through walls
      P.receiveDamage(this.attackDamage * (this.ai === 'Bloater' ? 0.4 : 1), this, true, this.has('Frozen') ? 0.5 : 0, 2); traitHit(this, P);
      if (this.has('Vampiric')) this.health = Math.min(this.maxHealth, this.health + this.maxHealth * 0.05);
    }
  }

  // (NOTES 396) ordinary shooters take turns at each player: one shot starts at a time, the next a third of a second or so
  // later (quicker deeper down), whoever it is. A crowd of spitters used to let fly together and all of it landed at once.
  shotTurn(P) {
    if (this.isBoss) return true; const T = this.game.time, gap = Math.max(0.2, 0.5 - 0.014 * (this.round || 1)); if (T < (P.shotFree || 0)) return false; P.shotFree = T + gap * (0.8 + Math.random() * 0.5); return true;
  }
  fireAt(aim, speed, gravity, dmg, splash, kind, color, count, spreadDeg) {
    const G = this.game;
    // and none of them is a perfect shot: off by more the further away, so standing still is hit now and then, moving seldom
    if (!this.isBoss) { const r = (40 + 0.055 * aim.distanceTo(this.pos)) * (kind === 'Card' && count > 1 ? 0.5 : 1) * Math.sqrt(Math.random()) * 1.25, a = Math.random() * Math.PI * 2, f = safeN2(aim.clone().sub(this.pos)); aim = aim.clone().add(new THREE.Vector3(-f.z * Math.cos(a) * r, Math.sin(a) * r * 0.55, f.x * Math.cos(a) * r)); }
    const fwd = safeN2(G.net.targetOf(this).pos.clone().sub(this.pos));
    const from = this.pos.clone().add(new THREE.Vector3(0, 50 * this.bodyScale, 0)).addScaledVector(fwd, 40 * this.bodyScale);
    this.lungeT = 0.2;
    G.audio.playAt(kind === 'Acid' ? 'S_Spit' : 'S_Attack', from, 0.8, 1, 0.1);
    for (let i = 0; i < count; i++) {
      const off = count > 1 ? (i - (count - 1) * 0.5) * spreadDeg * Math.PI / 180 : 0;
      let dir = aim.clone().sub(from).normalize();
      if (off) dir.applyAxisAngle(UP, off);
      let vel = dir.multiplyScalar(speed);
      if (gravity > 0) {
        const fl = new THREE.Vector3(aim.x - from.x, 0, aim.z - from.z);
        const T = Math.max(0.35, fl.length() / speed);
        if (off) fl.applyAxisAngle(UP, off);
        vel = fl.divideScalar(T);
        vel.y = ((aim.y - from.y) + 0.5 * 980 * gravity * T * T) / T;
      }
      G.projectiles.spawn({ hostile: true, who: this.recapName(), pos: from.clone(), vel, gravity, damage: dmg, splash, life: 6, slow: this.has('Frozen') ? 0.4 : 0, kind, color, radius: kind === 'Card' ? 14 : 16 });   // (NOTES 362) the death recap names the shooter
    }
  }

  // the name the death recap uses for this one's shots
  recapName() { try { return (this.isBoss && this.boss ? this.boss.name : this.elite || this.variant ? this.displayName() : this.def.name) + ' (shot)'; } catch (e) { return 'Enemy shot'; } }

  explode(radius, dmg, color) {
    const G = this.game, P = G.net.targetOf(this);
    G.fx.explosion(this.pos, radius, color);
    G.audio.playAt('S_Explosion', this.pos, 1, 1, 0.1);
    G.shakeAt(this.pos, radius);
    if (P.pos.distanceTo(this.pos) < radius + 40 && !this.tame) {   // (NOTES 474) tame: a machine burst it (rules_brew.js), and that is not held against you
      P.receiveDamage(dmg, this, false);
      P.applyKnockback(P.pos.clone().sub(this.pos).normalize().multiplyScalar(600).add(new THREE.Vector3(0, 300, 0)));
    }
  }
  // What the gun's parts have put on it, drawn on it: a red reticle over a marked one, the Lodestone's charges
  // circling it, static crawling over it as the Static Build fills, a line to whatever it is tied to, the bolt that
  // pins it. Light: a few sprites every tenth of a second.
  partMarks(dt) {
    this.pmT = (this.pmT || 0) - dt; if (this.pmT > 0) return; this.pmT = 0.09;
    const G = this.game, T = G.time, fx = G.fx, V = (x, y, z) => new THREE.Vector3(x, y, z), top = this.pos.y + this.half + 26 * this.bodyScale;
    if (this.markUntil > T) {
      fx.add({ pos: V(this.pos.x, top, this.pos.z), life: 0.12, size0: 34, size1: 34, c0: [1, 0.25, 0.38, 1], tex: 'FX_Ring', kind: 'add', glow: 1.8 });
      fx.add({ pos: V(this.pos.x, top, this.pos.z), life: 0.12, size0: 26, size1: 26, rot: 45, c0: [1, 0.3, 0.42, 1], tex: 'FX_Cross', kind: 'add', glow: 1.8 });
    }
    if (this.vulnT > T) for (let k = 0; k < 2; k++) { const a = T * 2.6 + k * 3.1416, r = (this.radius || 30) * 1.15; fx.add({ pos: V(this.pos.x + Math.cos(a) * r, top - 14 * this.bodyScale, this.pos.z + Math.sin(a) * r), life: 0.16, size0: 26, size1: 14, rot: 45, c0: [1, 0.56, 0.16, 1], c1: [1, 0.3, 0.05, 0], tex: 'FX_Shard', kind: 'add', glow: 1.7 }); }   // (NOTES 568) two splinters of light going round its head
    const R = this.radius || 30, cam = G.camera.position;
    // Lodestone: its charges, one glowing stud each, circling it at chest height just outside the body
    if (this.lode > 0) { const r = R * 2.6, y = this.pos.y + this.half * 0.15; for (let k = 0; k < this.lode; k++) { const a = T * 3.2 + k * 6.283 / Math.max(3, (this.lodeN || 4) - 1); fx.add({ pos: V(this.pos.x + Math.cos(a) * r, y + Math.sin(a * 2) * 6, this.pos.z + Math.sin(a) * r), life: 0.12, size0: 40, size1: 32, c0: [1, 0.68, 0.3, 1], tex: 'FX_Glow', kind: 'add', glow: 2.6 }); } }
    // Static Build: static crawling over the side facing you, more of it as it fills
    if (this.statN > 0) { const n = this.statN >= 6 ? 2 : 1; for (let k = 0; k < n; k++) { if (Math.random() > 0.35 + this.statN / 10) continue; const d = V(frandRange(-1, 1), 0, frandRange(-1, 1)).normalize(), tc = V(cam.x - this.pos.x, 0, cam.z - this.pos.z).normalize(); if (d.dot(tc) < 0) d.negate();
      fx.add({ pos: V(this.pos.x + d.x * R * 1.25, this.pos.y + frandRange(-0.5, 0.7) * this.half, this.pos.z + d.z * R * 1.25), life: 0.1, size0: 26 + this.statN * 5, size1: 34 + this.statN * 5, rot: Math.random() * 360, c0: [0.92, 0.92, 1, 1], c1: [0.6, 0.7, 1, 0], tex: 'FX_Zap', kind: 'add', glow: 2.2 }); } }
    // Tether: a pale line between the two, at chest height
    if (this.tetherUntil > T && this.tetherTo && !this.tetherTo.dead && this.id < this.tetherTo.id) fx.beam(V(this.pos.x, this.pos.y + this.half * 0.35, this.pos.z), V(this.tetherTo.pos.x, this.tetherTo.pos.y + this.tetherTo.half * 0.35, this.tetherTo.pos.z), [0.45, 0.72, 1], 11, 0.11);
    // Pin: the bolt, from the wall through it and out the front
    if (this.pinT > T && this.pinAt) { const d = V(this.pos.x - this.pinAt.x, 0, this.pos.z - this.pinAt.z); if (d.lengthSq() > 1) { d.normalize(); fx.beam(this.pinAt, V(this.pos.x + d.x * (R + 36), this.pinAt.y, this.pos.z + d.z * (R + 36)), [0.62, 0.65, 0.72], 7, 0.11, true); fx.add({ pos: V(this.pos.x + d.x * (R + 36), this.pinAt.y, this.pos.z + d.z * (R + 36)), life: 0.11, size0: 16, size1: 16, c0: [0.9, 0.93, 1, 1], tex: 'FX_Glow', kind: 'add', glow: 1.5 }); } }
  }
  // A worm in its hole stays in it: shots, blasts, pulls and lifts do not move it. Only digging does.
  holdHole() {
    if (this.slideT > 0) { this.anchorAt = null; return; }   // being slid out of a wall (game.unstick): its hole goes with it
    const A = this.anchorAt;
    if (!A || Math.hypot(this.pos.x - A.x, this.pos.z - A.z) > 160) { this.anchorAt = this.grounded ? this.pos.clone() : null; return; }   // just come up, or put somewhere new
    this.pos.x = A.x; this.pos.z = A.z; this.vel.x = 0; this.vel.z = 0;
    if (this.vel.y > 0) { this.vel.y = 0; this.pos.y = A.y; this.launched = 0; }
  }
  // (NOTES 329) three or fewer creatures left (not counting bosses): a worm stops hiding, so the end of a fight never waits on one
  lastFew() { const G = this.game; let n = 0; for (const Z of G.enemies) if (!Z.dead && !Z.isBoss && !Z.bellTarget && Z.hiveNode == null) { n++; if (n > 3) return false; } return true; }
  // A worm goes down into the floor: it sinks for 0.6 s, and then it digs.
  dive() {
    const G = this.game;
    this.burrowed = true; this.burrowT = 0; this.upT = 0; this.surface = false; this.collides = false; this.anchorAt = null; this.upFor = 0; this.offT = 0; this.diveK = 0; this.windup = 0; this.tunMark = null;
    G.fx.dust(this.feet(), lin(0.35, 0.25, 0.15), 90 * this.bodyScale); G.audio.playAt('S_Stomp', this.pos, 0.6, 0.6);
    this.stop();
  }
  // The ground churning over something digging under it, and the rumble: what you watch and listen for.
  tunnelFx(dt, k) {
    const G = this.game, col = lin(0.35, 0.25, 0.15), f = this.feet(), s = this.bodyScale;
    this.tunFx = (this.tunFx || 0) - dt; this.tunSnd = (this.tunSnd || 0) - dt;
    if (this.tunFx <= 0) {
      this.tunFx = 0.09 / Math.sqrt(k);
      G.fx.dust(f.clone().add(new THREE.Vector3(0, 6, 0)), col, 72 * s);
      for (let i = 0; i < 3; i++) G.fx.add({ pos: f.clone().add(new THREE.Vector3(frandRange(-35, 35) * s, 4, frandRange(-35, 35) * s)), vel: new THREE.Vector3(frandRange(-110, 110), frandRange(220, 420), frandRange(-110, 110)), gravity: 1600, life: 0.7, size0: 13 * s, size1: 10 * s, rot: Math.random() * 360, c0: [0.3, 0.22, 0.14, 1], c1: [0.24, 0.18, 0.12, 1], groundY: f.y, tex: 'FX_Puff' });
    }
    // the furrow: torn-up ground left behind it the whole way, gone again in a few seconds
    const M = this.tunMark;
    if (!M || Math.hypot(f.x - M.x, f.z - M.z) > 50 * s) { this.tunMark = f.clone(); G.fx.decal('FX_Crack', G.fx.floorAt(f), UP, 125 * s, [1, 1, 1, 0.45], 3.5, true); }
    if (this.tunSnd <= 0) { this.tunSnd = 0.7 / k; G.audio.playAt('S_Stomp', this.pos, Math.min(1, 0.35 * k), 0.55, 0.1); }
  }
  // It breaks out where it stopped: whoever is standing on the cracks is thrown off them.
  comeUp(r, dmg, dur) {
    const G = this.game;
    this.upT = 0; this.burrowed = false; this.surface = false; this.collides = true; this.diveK = undefined; this.upFor = 0; this.offT = 0;
    this.emerge = this.emergeDur = dur;
    G.fx.dust(this.feet(), lin(0.35, 0.25, 0.15), 110 * this.bodyScale); G.audio.playAt('S_Stomp', this.pos, 0.9, 0.7);
    for (const T of [G.player, ...G.net.ghosts.values()]) {
      if (!T || T.dead) continue; const d = new THREE.Vector3(T.pos.x - this.pos.x, 0, T.pos.z - this.pos.z), L = d.length();
      if (L < r && Math.abs(T.pos.y - this.pos.y) < 220) { T.receiveDamage(dmg, this, true); T.applyKnockback((L > 1 ? d.divideScalar(L) : new THREE.Vector3(1, 0, 0)).multiplyScalar(700).add(new THREE.Vector3(0, 380, 0))); }
    }
  }
  // A boss's quick move to a spot: a glide along the ground at speed, with a trail you can follow. Nothing in the game
  // jumps through space. True when it is there, or when something solid has stopped it.
  dashTo(at, dt, speed = 2600) {
    const G = this.game, dx = at.x - this.pos.x, dz = at.z - this.pos.z, d = Math.hypot(dx, dz);
    this.dashT = (this.dashT || 0) + dt; this.windup = 0;
    if (d < 90 || this.dashT > 0.35 + d / speed * 1.8) { this.dashT = 0; this.stop(); return true; }
    this.moveToward(new THREE.Vector3(dx / d, 0, dz / d), 1); this.bossMoveOverride = speed; this.vel.x = dx / d * speed; this.vel.z = dz / d * speed;
    this.dashFx = (this.dashFx || 0) - dt; if (this.dashFx <= 0) { this.dashFx = 0.035; G.fx.dust(this.feet(), this.accent(), 40 * this.bodyScale); G.fx.flash(this.pos, this.accent(), 34 * this.bodyScale, 0.12, true); }
    return false;
  }
  // Lingering (a part on the gun in the local player's hands) makes what it applies last longer
  statusK() { const P = this.game.player; return (1 + ((P && P.S && P.S.StatusTime) || 0)) * (1 + ((P && P.stat && P.stat('EffectDuration')) || 0)); }   // Effect Duration (weapon mod, NOTES 114) lengthens every effect you put on them
  applyBurn(dps, time) { if (this.remote) { this.game.net.sendFx(this, 'burn', dps, time); return; } this.dotPeer = this._netHit || null; this.burnDps = Math.max(this.burnDps, dps); this.burnT = Math.max(this.burnT, time * this.statusK()); }
  // (NOTES 256) each bleed is its own stack that runs out 3 s after it landed: a new one no longer restarts the old ones,
  // which let bleed climb for as long as hits kept coming. bleedDps is the sum of the live stacks; bleedT the longest left.
  applyBleed(total, raw, ven = 0) { if (!raw) { const P = this.game.player; if (P && P.stat) total *= 1 + Math.max(0, P.stat('BleedPower')); }   // Hemorrhage (NOTES 261)
    if (this.remote) { this.game.net.sendFx(this, 'bleed', total, ven); return; } if (ven) this.sgVenom = this.game.time + 3.2; this.dotPeer = this._netHit || null; const t = 3 * this.statusK(); (this.bleeds || (this.bleeds = [])).push([total / t, t, ven]); if (this.bleeds.length > 40) this.bleeds.shift(); this.bleedSum(); }
  bleedSum() { let d = 0, t = 0; for (const b of this.bleeds || []) { d += b[0]; t = Math.max(t, b[1]); } this.bleedDps = d; this.bleedT = t; }
  applySlow(amount, time) {
    if (this.remote) { this.game.net.sendFx(this, 'slow', amount, time); return; }
    const resist = this.isBoss ? 0.4 : 1;
    this.slowAmt = Math.min(0.85, Math.max(0, Math.max(this.slowAmt * (this.slowT > 0 ? 1 : 0), amount * resist)));
    this.slowT = Math.max(this.slowT, time * this.statusK());
  }
  // (NOTES 534) co-op: the creatures are the host's. What a teammate's ability does to them beside harm (stun, pull, drag) was done to his own picture of them and put right again a moment later: so nothing. It goes to the host now
  // stunned for t seconds; cd: and does not strike until then
  applyStun(t, cd = 0) {
    this.staggerT = Math.max(this.staggerT || 0, t); if (cd) this.attackCd = Math.max(this.attackCd || 0, cd);
    if (this.remote) this.game.net.sendFx(this, 'stun', Math.round(t * 100) / 100, Math.round(cd * 100) / 100);
  }
  // (NOTES 568) it takes this much more from everything for a while, whoever does it. (A mark, E.markAmt, is one more bonus among your own; this comes on top of them)
  expose(k, t) { const T = this.game.time; if (this.remote) { if (T < (this._exT || 0) && k <= (this._exK || 0)) return; this._exT = T + Math.min(0.5, t * 0.3); this._exK = k; this.vulnT = T + t; this.vulnK = 0; this.game.net.sendFx(this, 'vuln', k, t); return; } this.vulnK = this.vulnT > T ? Math.max(this.vulnK || 0, k) : k; this.vulnT = Math.max(this.vulnT || 0, T + t); }
  // tied down for t seconds
  rootFor(t) { this.rootT = Math.max(this.rootT || 0, this.game.time + t); if (this.remote) this.game.net.sendFx(this, 'root', t); }
  // held in one place, in the air or before somebody's eyes, for as long as this is asked for again (Poltergeist, Hocus Pocus)
  heldAt(x, y, z, k = 1) {
    if (this.remote) { const T = this.game.time; if (T - (this._hT || -1) < 0.09) return; this._hT = T; this.game.net.sendFx(this, 'held', Math.round(x), Math.round(y), Math.round(z)); return; }
    this.pos.x += (x - this.pos.x) * k; this.pos.y += (y - this.pos.y) * k; this.pos.z += (z - this.pos.z) * k; this.vel.set(0, 0, 0); this.grounded = false; this.staggerT = Math.max(this.staggerT || 0, 0.3); this.attackCd = Math.max(this.attackCd || 0, 0.6);
  }
  // a bullet shoves what it hits: a stumble back in proportion to the damage
  rocked(dir, dealt) {
    if (this.isBoss || this.anchored || this.dead || this.ai === 'Flyer') return; const k = dealt / Math.max(1, this.maxHealth), p = Math.min(420, 90 + k * 900) * (this.ai === 'Brute' ? 0.3 : 1);
    this.vel.x += dir.x * p; this.vel.z += dir.z * p; this.staggerT = Math.max(this.staggerT || 0, Math.min(0.3, 0.08 + k * 0.5));
  }
  // pushed a little in every step (a whirlwind, a well): gathered for a seventh of a second when it has to be sent
  pushBy(x, y, z) {
    if (!this.remote) { this.vel.x += x; this.vel.y += y; this.vel.z += z; return; }
    const S = this.pushed || (this.pushed = { x: 0, y: 0, z: 0, t: -1 }), now = this.game.time; if (now - S.t > 0.5) { S.x = S.y = S.z = 0; S.t = now - 0.07; } S.x += x; S.y += y; S.z += z; if (now - S.t < 0.14) return;
    S.t = now; this.game.net.sendFx(this, 'push', Math.round(S.x), Math.round(S.y), Math.round(S.z)); S.x = S.y = S.z = 0;
  }
  applyKnock(impulse) {
    if (this.remote) { this.game.net.sendFx(this, 'knock', Math.round(impulse.x), Math.round(impulse.y), Math.round(impulse.z)); return; }
    const resist = this.isBoss ? 0.1 : this.ai === 'Brute' ? 0.35 : 1;
    if (this.anchored) return;   // rooted in its hole
    if (impulse.length() * resist > 120 && !this.burrowed) this.launch(impulse.clone().multiplyScalar(resist), true, impulse.y > 0);
  }

  // returns damage dealt (0 if immune). sets this.dead on kill.
  // (NOTES 492) the part of it nearest to a place: one that lies all along the floor (boss_worm.js sets `near`) is not to be measured to its middle
  // (NOTES 508) and any boss to the outside of its body, not to a point as high up as its belt: a blast at its feet, or a storm over its head, reached none of the tall ones
  spotTo(p) { const o = this.pos.clone(); if (this.near) this.near(p, o); else if (this.isBoss) this.skinTo(p, o); return o; }
  get girth() { return this.near || this.isBoss ? 40 : 40 * (this.bodyScale || 1); }   // what is still counted as touching it, past spotTo
  skinTo(p, o = null) { const r = this.hitR || this.radius, y0 = this.pos.y - this.feetOffset, y1 = y0 + (this.hitH || this.half * 2), dx = p.x - this.pos.x, dz = p.z - this.pos.z, d = Math.hypot(dx, dz), k = d > r ? r / d : 1, y = Math.max(y0, Math.min(y1, p.y)); if (o) o.set(this.pos.x + dx * k, y, this.pos.z + dz * k); return Math.hypot(Math.max(0, d - r), p.y - y); }
  takeHit(amount, at, fromDir, headshot) {
    if (this.dead || amount <= 0 || this.burrowed) return 0;
    if (this.raidImmune && !(this.sideGuard && this._netHit)) { if (!this.dotRaw && !(this.game.time - (this.immSay || -9) < 0.6)) { this.immSay = this.game.time; this.game.hud.floater(this.pos.clone(), 'IMMUNE', [0.7, 0.6, 1], 1.2); } return 0; }   // the Hollow King's heart, shut
    const role = this.isBoss && this.boss.own ? this._role || (at && this.rayRole != null && Math.abs(at.y - this.rayY) < 3 ? this.rayRole : null) : null;
    this.hitMark = this.weakK && headshot ? 'crit' : this.armorK != null && this.armorK < 0.7 ? 'shield' : '';   // (NOTES 467) the sign its number gets (player.dealDamage)
    if (this.remote) { if (this.isBoss && this.boss.own) markX(this, fromDir, role); return this.game.net.sendHit(this, amount, fromDir, headshot, this.apHit, this.hitEl, role); }
    if (this.armorK != null && amount < 1e8 && !this.dotRaw) amount *= headshot && this.weakK ? this.weakK : this.armorK;   // (NOTES 379) a Behemoth's hide, or its open side
    if (this.finalInv > 0) { if (this.sideGuard && !(this.game.time - (this.immSay || -9) < 0.8)) { this.immSay = this.game.time; this.game.hud.floater(this.pos.clone(), 'SHE IS DOWN', [1, 0.8, 0.9], 1.1); } return 0; }   // (NOTES 352) a shielded Sister said nothing when shot
    if (this.ward > 0) { if (!(this.wardSay > 0)) { this.wardSay = 0.5; this.game.hud.floater(this.pos.clone().add(new THREE.Vector3(0, this.half * 0.6, 0)), 'WARDED', [0.55, 0.8, 1], 1.4); } amount *= 0.3; }   // a ward blunts, it does not stop: the wisps are the fast way through
    if (!this.isBoss && !this.remote) amount = this.kin ? kinHurt(this, amount, at, fromDir, headshot) : traitDamage(this, amount);
    // the Crystal Shroom (NOTES 152): a hit can make its crystals ring and throw shards back at whoever is nearest
    if (this.def.shards && !(this.shardT > this.game.time) && Math.random() < 0.3) { const P = this.game.player; if (P && !P.dead) { this.shardT = this.game.time + 1.2; this.fireAt(P.pos.clone().add(new THREE.Vector3(0, 40, 0)), 1500, 0, this.attackDamage * 0.4, 0, 'Card', lin(0.85, 0.5, 1), 3, 12); } }
    if (this.isBoss && this.boss.tier && amount < 1e8) { amount = hitX(this, amount, fromDir, headshot, role); if (amount <= 0) return 0; }
    this.netKiller = this._netHit || null;
    let dmg = amount; if (this.vulnT > this.game.time && amount < 1e8) dmg *= 1 + (this.vulnK || 0);   // (NOTES 568) expose()
    if (this.exposedT > 0) dmg *= 1.5;   // staggered: a missed charge or a hard landing leaves a boss open
    if (this.slowT > 0) dmg *= 1.15;
    if (this.ai === 'Shield' && !this.kin && fromDir.lengthSq() > 0) {
      const fwd = new THREE.Vector3(Math.sin(this.yaw), 0, Math.cos(this.yaw));
      if (fwd.dot(safeN2(fromDir).negate()) > 0.45 && !headshot) dmg *= 0.3;
    }
    if (this.has('Armored') && !headshot && !this.apHit) dmg *= 0.5;   // (NOTES 263) a gun that pierces goes through the armour
    this.sinceHit = 0;
    if (fromDir.lengthSq() > 0) this.lastHitDir.copy(fromDir);
    if (this.dotHit) this.puppet.hurtT = Math.max(this.puppet.hurtT, 0.15);   // burning or bleeding: a small flinch, no white flash, so the status colour stays readable
    else this.puppet.hurt(Math.min(1, Math.max(0.25, dmg / Math.max(this.maxHealth * 0.25, 1))));
    // bosses shrug off part of a burst: past a tenth of their health in one second, only 30% of the rest gets through.
    // Ordinary guns never reach it; it stops a lucky legendary from deleting a boss in three shots.
    if (this.isBoss) {
      const now = this.game.time; if (!(now - this.gate0 < 1)) { this.gate0 = now; this.gateSum = 0; }
      const room = Math.max(0, this.maxHealth * 0.1 - this.gateSum), over = Math.max(0, dmg - room);
      this.gateSum += dmg; dmg -= over * 0.7;
    }
    const dealt = dmg;
    if (this.shield > 0) { const k = this.hitEl === 'shock' ? 3 : 1, a = Math.min(this.shield, dmg * k); this.shield -= a; dmg -= a / k; }   // (NOTES 263) lightning tears a shield three times as fast
    if (this.haltK) { this.haltBy = this._netHit || null; this.haltHead = !!headshot; }
    if (this.holdHp > 0) dmg = Math.min(dmg, Math.max(0, this.health - this.holdHp));   // (NOTES 379) the fight says when she may die
    const before = this.health;
    this.health -= dmg;
    if (this.health > 0 && at && !this.isBoss) {
      this.puppet.addWound(at);
      // a heavy hit, or dropping past half health, takes an arm off
      const half = this.maxHealth * 0.5;
      if (!this.armLost && !this.kin && ((before > half && this.health <= half && Math.random() < 0.6) || dmg > this.maxHealth * 0.4)) {
        // (a severed part is drawn at its own width: the size passed to debris is the WIDTH, and the sprite's aspect
        // gives the height. Passing the length made every limb three to five times too big - an arm the size of a wagon.)
        const arm = this.puppet.popPart(['ArmFront', 'ArmBack']);
        if (arm) {
          this.armLost = true; this.attackDamage *= 0.75;
          const loc = this.puppet.partWorld(arm), hd = fromDir.lengthSq() > 0 ? fromDir.clone().normalize() : new THREE.Vector3(0, 1, 0);
          if (arm.sculpted) this.puppet.fling(arm, loc, hd.clone().multiplyScalar(380).add(new THREE.Vector3(0, 520, 0)).addScaledVector(randDir(), 160)); else this.game.fx.debris(arm.tex, loc, hd.multiplyScalar(380).add(new THREE.Vector3(0, 520, 0)).addScaledVector(randDir(), 160), arm.size[0] * this.puppet.baseScale, 8, frandRange(-600, 600), true, arm.spr, this.ckind, this.puppet.facing < 0);
          this.game.fx.withSap(this.sap, () => { this.game.fx.fleshHit(loc, hd, this.bodyScale * 1.2, true); this.game.fx.bloodPool(this.pos, 60 * this.bodyScale); });
        }
      }
    }
    if (this.health <= 0) this.kill(this.game.player, headshot);
    else if (this.isBoss && !this.enraged && this.health < this.maxHealth * 0.4) {
      this.enraged = true; this.baseSpeed *= 1.25; this.bossTimer = 0.5;
      this.puppet.setTint([1, 0.72, 0.66]);
      this.game.audio.playAt(voiceOf(this), this.pos, 1.2, 0.9);
      if (!this.raidHeart) this.game.banner(`${this.boss.name.toUpperCase()} IS ENRAGED`, lin(1, 0.3, 0.2), 2.5);
    }
    return dealt;
  }

  // a boss on its way down: it bursts here and there along the body, quicker and quicker, and then all at once
  fallApart(dt) {
    if (this.raidHeart || this.boss.mech === 'captain' || this.boss.mech === 'siren' || this.boss.mech === 'headless' || this.boss.mech === 'tallow' || this.boss.mech === 'skarn' || this.boss.mech === 'granny') { if (this.deathAge > 2.05) { this.puppet.visible = false; this.remove = true; } return; }   // (NOTES 572) a Behemoth's end is its fight's own to show: no ball of fire in the middle of it
    const G = this.game, at = this.feet(), h = this.puppet.heightCm || 300, r = (this.puppet.bodyR || 100) * 1.1, BP = this.puppet.parts.find((P) => P.role === 'Body' && P.visible), mid = BP ? this.puppet.partWorld(BP) : at, sap = this.sap, gl = sap ? sap.glow : [1, 0.6, 0.3];
    this.burstT -= dt;
    if (this.burstT <= 0 && this.deathAge < 1.9) {
      this.burstT = 0.34 - this.deathAge * 0.12; const p = new THREE.Vector3(mid.x + (Math.random() - 0.5) * 2 * r, Math.max(at.y + 30, mid.y + (Math.random() - 0.4) * h * 0.5), mid.z + (Math.random() - 0.5) * 2 * r);
      G.fx.withSap(sap, () => { G.fx.gibs(p, this.bodyColor, this.bodyScale * 0.6, 3); G.fx.glowAt(p, gl, 300, 0.2); G.fx.bloodBurst(p, 110, sap ? sap.flesh : undefined); });
      this.puppet.flashT = 0.04; G.audio.playAt('S_Gib', p, 0.6, 0.8, 0.2);
    }
    if (this.deathAge > 2.05) {
      const p = new THREE.Vector3(mid.x, Math.max(at.y + 60, mid.y), mid.z); this.puppet.visible = false; this.remove = true;
      G.fx.withSap(sap, () => { G.fx.gibs(p, this.bodyColor, this.bodyScale, 34); G.fx.explosion(p, 330, gl, true); G.fx.bloodBurst(p, 420, sap ? sap.flesh : undefined); G.fx.ring(new THREE.Vector3(p.x, at.y + 4, p.z), 520, gl, 0.5); for (let i = 0; i < 3; i++) { const q = p.clone().add(new THREE.Vector3((Math.random() - 0.5) * 2 * r, Math.random() * h * 0.4, (Math.random() - 0.5) * 2 * r)); G.fx.explosion(q, 240 + i * 60, [1, 0.6 + Math.random() * 0.25, 0.2]); } G.fx.glowAt(p, gl, 900, 0.35); });
      G.audio.playAt('S_Gib', p, 1, 0.7, 0.1);
    }
  }
  kill(killer, headshot) {
    if (this.dead || (this.remote && !this.netDying)) return;
    if (this.haltK) { this.health = Math.min(this.health, 1); this.haltHead = !!headshot; this.haltBy = this._netHit || null; return; }   // (NOTES 607) not before time goes on
    this.dead = true; this.headKill = !!headshot;
    if (this.isBoss && this.boss.tier) deathX(this);
    const G = this.game, loc = this.pos.clone();
    this.bossFall = this.isBoss && this.puppet.is3D && this.boss.mech !== 'split';   // (NOTES 366) a boss goes down where all can see it, coming apart, and then it bursts
    this.gibbed = !this.bossFall && (this.isBoss || (!this.kin && (this.ai === 'Bloater' || this.lastHitExplosive || Math.random() < (this.elite ? 0.6 : 0.3))));      // (the folk do not come apart: they go flying)
    const Ru = G.descent && G.descent.rule, ate = !this.isBoss && (this.eaten || (Ru && Ru.eats && Ru.eats(this))); if (ate) this.gibbed = true;   // (NOTES 445) swallowed whole: nothing left of it
    const hitDir = this.lastHitDir.lengthSq() < 1e-4 ? new THREE.Vector3(0, 1, 0) : this.lastHitDir.clone().normalize();
    if (headshot && !this.gibbed && !this.bossFall && !this.kin) {
      const headLoc = this.puppet.headWorld();
      const head = this.puppet.popHead();
      if (head) {
        const v = hitDir.clone().multiplyScalar(420).add(new THREE.Vector3(0, 650, 0)).addScaledVector(randDir(), 120);
        if (head.sculpted) this.puppet.fling(head, headLoc, v); else G.fx.debris(head.tex, headLoc, v, head.size[0] * this.puppet.baseScale, 8, frandRange(-700, 700), true, head.spr, this.ckind, this.puppet.facing < 0);
      }
      G.fx.withSap(this.sap, () => { G.fx.fleshHit(headLoc, hitDir, this.bodyScale * 1.4, true); G.fx.gibs(headLoc, this.bodyColor, this.bodyScale * 0.6, 4); });
    }
    if (ate || this.raidHeart) this.puppet.visible = false;   // (NOTES 497) how a Behemoth ends is the fight's own to show: no red splashes over it
    else if (this.gibbed) {
      G.fx.withSap(this.sap, () => G.fx.gibs(loc, this.bodyColor, this.bodyScale, this.isBoss ? 34 : this.elite ? 16 : 10));
      this.puppet.visible = false;
      G.audio.playAt('S_Gib', loc, 1, 1, 0.1);
    } else if (this.bossFall && (this.boss.mech === 'captain' || this.boss.mech === 'siren' || this.boss.mech === 'headless' || this.boss.mech === 'tallow' || this.boss.mech === 'skarn' || this.boss.mech === 'granny')) {   // (NOTES 577, 579) the level shows it: he only falls off his wolf (rules_fling.js)
      this.puppet.startDeath(hitDir);
    } else if (this.bossFall) {
      G.fx.withSap(this.sap, () => { G.fx.gibs(loc, this.bodyColor, this.bodyScale, 10); G.fx.bloodBurst(loc, 240, this.sap ? this.sap.flesh : undefined); });
      this.puppet.deathRate = 0.55; this.puppet.startDeath(hitDir); this.burstT = 0.35;
      G.audio.playAt('S_EnemyDie', loc, 1, 0.55, 0.05); G.audio.playAt(voiceOf(this), loc, 0.8, 0.7);
    } else {
      G.fx.withSap(this.sap, () => { G.fx.fleshHit(loc, hitDir, this.bodyScale, true); if (!(this.kin && this.kin.dry)) G.fx.bloodPool(loc, 110 * this.bodyScale); });
      if (!this.kin) { const limb = this.puppet.popPart(['ArmFront', 'ArmBack', 'LegFront', 'LegBack']);   // something always comes off
        if (limb && limb.sculpted) this.puppet.fling(limb, this.puppet.partWorld(limb), hitDir.clone().multiplyScalar(300).add(new THREE.Vector3(0, 480, 0)).addScaledVector(randDir(), 200)); else if (limb) G.fx.debris(limb.tex, this.puppet.partWorld(limb), hitDir.clone().multiplyScalar(300).add(new THREE.Vector3(0, 480, 0)).addScaledVector(randDir(), 200), limb.size[0] * this.puppet.baseScale, 8, frandRange(-600, 600), true, limb.spr, this.ckind, this.puppet.facing < 0); }
      { const hx = hitDir.x, hz = hitDir.z, l = Math.hypot(hx, hz); let room = 240; if (l > 0.1 && G.phys) { const w = G.phys.raycast(loc, new THREE.Vector3(hx / l, 0, hz / l), 300); if (w) room = Math.max(0, w.distance - 60); }
        const by = killer && killer.W ? killer.W.cls : ''; this.puppet.startDeath(hitDir, { room, push: by === 'Shotgun' || by === 'Sniper' || by === 'Launcher' ? 1.5 : by === 'SMG' || by === 'LMG' ? 0.8 : 1 }); if (this.kin && this.lastHitExplosive && this.puppet.go) { const g = this.puppet.go; g.v.x *= 1.8; g.v.z *= 1.8; g.v.y = 620 + 260 * Math.random(); g.lim += Math.PI * 114.6; g.w = 6; g.room = Math.max(g.room, 520); } }   // thrown as hard as the gun hits, and never through a wall
      if (this.kin && this.kin.dieS) G.audio.playAt(this.kin.dieS, loc, 0.9, Math.min(1.3, Math.max(0.7, 1.1 / Math.max(this.bodyScale, 0.5))), 0.12); else G.audio.playAt('S_EnemyDie', loc, 0.8, Math.min(1.3, Math.max(0.7, 1.1 / Math.max(this.bodyScale, 0.5))), 0.12);
    }
    this.vel.set(0, 0, 0);
    if (this.remote) return;   // mirrors only play the death; the host owns the consequences
    if (this.kin) kinDeath(this); else if (!this.isBoss) traitDeath(this);
    if (this.ai === 'Bloater') {
      this.explode(330, this.attackDamage, lin(0.85, 0.95, 0.2));
      const caught = G.enemies.filter((E) => E !== this && !E.dead && E.pos.distanceTo(loc) < 330);
      for (const E of caught) E.takeHit(this.maxHealth * 0.5, E.pos, new THREE.Vector3(), false);
    }
    if (this.has('Volatile')) { const H = G.hazards.marker(this.feet(), this.attackDamage * 0.9, 280, 1.0, lin(1, 0.2, 0.1)); if (H) H.label = 'Volatile death blast'; }   // was 1.5x damage on a 0.7s fuse: too much at point-blank
    if ((this.has('Splitting') || this.def.split) && !this.splitChild) {   // the Hollow Husk always splits (NOTES 152)
      for (let i = 0; i < 2; i++) {
        const out = G.findFreeLocationNear(loc, 60, 200);
        if (out) G.spawnEnemy(this.defIndex, out.add(new THREE.Vector3(0, 60, 0)), false, -1, 0.7, 0.4, 0, true);
      }
    }
    G.enemyKilled(this, headshot);
  }

  // ------------------------------------------------------------------ bosses
  thinkBoss(dt) {
    if (this.boss.final) { this.thinkFinal(dt); return; }
    const G = this.game, P = G.net.targetOf(this);
    if (!P || P.dead) return;
    const Me = this.pos, Pl = P.pos, To = Pl.clone().sub(Me), dist = To.length();
    const rage = this.enraged && !this.boss?.own ? 1.35 : 1;   // (NOTES 451) a boss of the chapters keeps its own time: its marks are laid by the clock, and a faster clock had the swing land before them
    if (this.wardSay > 0) this.wardSay -= dt;
    // bile that was spat lands and stays
    if (this.pools && this.pools.length) { for (const Q of this.pools) { Q.t -= dt; if (Q.t <= 0) { const H = G.hazards.fire(Q.at, this.attackDamage * 0.4, 215, 9, lin(0.35, 0.95, 0.2)); if (H) H.label = 'Bile pool'; } } this.pools = this.pools.filter((Q) => Q.t > 0); }
    // ---- signature mechanics, by boss
    const hpf = this.health / this.maxHealth;
    if (this.boss.tier) mechX(this, dt, { Pl });
    if (this.boss.mech === 'ward') {   // Mother Carrion (and the Gravedigger once): a ward that only her wisps hold up
      const stage = this.boss.wardStages === 1 ? (hpf < 0.5 ? 1 : 0) : hpf < 0.33 ? 2 : hpf < 0.66 ? 1 : 0;
      if (stage > (this.wardStage || 0)) {
        this.wardStage = stage; this.ward = 14; this.wardKids = []; this.bossAttack = -1; this.windup = 0; this.bossTimer = 2;
        const wisp = this.boss.wardArt ? DATA.enemies.findIndex((e) => e.art === this.boss.wardArt) : G.enemyOfAI('Flyer');
        for (let i = 0; i < 4 + stage; i++) { const a = i / (4 + stage) * Math.PI * 2, at = Me.clone().add(new THREE.Vector3(Math.cos(a) * 420, 160, Math.sin(a) * 420)); const K = G.spawnEnemy(wisp >= 0 ? wisp : this.boss.minion, at, false, -1, 1.25, 1.6, 0, false); if (K) { K.wardOf = this; this.wardKids.push(K); } }
        this.puppet.setTint([0.6, 0.8, 1.25]); G.audio.playAt('S_Screech', Me, 0.9, 0.8); G.audio.playAt('S_Shield', Me, 1);
        G.banner(this.boss.wardText || 'WARDED - KILL THE WISPS', lin(0.5, 0.8, 1), 3);
      }
      if (this.ward > 0) {
        this.ward -= dt; this.wardKids = this.wardKids.filter((K) => !K.dead);
        if (!this.wardKids.length || this.ward <= 0) { this.ward = 0; this.exposedT = 3.5; this.puppet.setTint(this.enraged ? [1, 0.72, 0.66] : [1, 1, 1]); G.banner('THE WARD BREAKS', lin(1, 0.85, 0.4), 2); G.audio.playAt('S_ShieldBreak', Me, 1); }
      }
    }
    if (this.boss.mech === 'shed') {   // the Abomination comes apart as it is hurt
      const stage = hpf < 0.25 ? 3 : hpf < 0.5 ? 2 : hpf < 0.75 ? 1 : 0;
      if (stage > (this.shedStage || 0)) {
        this.shedStage = stage;
        const crawler = G.enemyOfAI(this.boss.shedAI || 'Crawler');
        for (let i = 0; i < 3 + stage; i++) { const out = G.findFreeLocationNear(Me, 150, 500); if (out) G.spawnEnemy(crawler >= 0 ? crawler : this.boss.minion, out.add(new THREE.Vector3(0, 70, 0)), false, -1, 1, 0.7, 0, false); }
        G.fx.dust(this.feet(), lin(0.5, 0.15, 0.15), 240); G.audio.playAt('S_Gib', Me, 1.2, 0.7); G.banner(this.boss.shedText || 'IT IS COMING APART', lin(0.9, 0.3, 0.3), 2);
      }
    }
    if (!this.noRing) noWaves(this, { idx: (n) => ATTACKS.indexOf(n) });
    if (this.boss.tier && phaseX(this, dt, { Pl, To, idx: (n) => ATTACKS.indexOf(n) })) return;
    if (this.exposedT > 0) {   // staggered: stands there and takes half again as much
      this.exposedT -= dt; this.stop(); this.windup = 0;
      if (this.exposedT <= 0 && !(this.ward > 0)) this.puppet.setTint(this.enraged ? [1, 0.72, 0.66] : [1, 1, 1]);
      if (this.bossAttack < 0) return;
    }
    if (this.bossAttack < 0) {
      this.bossTimer -= dt * rage * (this.xRate || 1);
      this.attackCd -= dt;
      if (this.anchored) {
        // a great worm stays in its hole. Left out of its reach for long, or once it has been in one place a while, it
        // goes down and comes up somewhere else round you (bossx: Burrow)
        this.stop();
        this.seeT = (this.seeT || 0) - dt; if (this.seeT <= 0) { this.seeT = 0.25; this.seen = this.canSee(Pl); }
        this.farT = Math.hypot(To.x, To.z) > 2000 || !this.seen ? (this.farT || 0) + dt : 0; this.stayT = (this.stayT || 0) + dt;
        if (this.farT > 3 || (this.stayT > 16 && this.bossTimer > 0.8)) { this.farT = 0; this.stayT = 0; this.startBossAttack(ATTACKS.indexOf('Burrow')); return; }
      } else {
        // (NOTES 207) footwork: it used to walk straight at you between moves. Now it closes, circles either way, gives
        // ground or rushes, changing its mind every second or two, weighted by how far off you are.
        const d2 = Math.hypot(To.x, To.z), sees = dist < 1600 && this.canSee(Pl);
        this.fwT = (this.fwT || 0) - dt;
        if (this.fwT <= 0) {
          const r = Math.random(), near = d2 < 650, far = d2 > 1250;
          this.fw = far ? (r < 0.5 ? 'close' : r < 0.8 ? 'rush' : 'circle') : near ? (r < 0.45 ? 'circle' : r < 0.65 ? 'back' : r < 0.88 ? 'close' : 'rush') : (r < 0.4 ? 'circle' : r < 0.75 ? 'close' : r < 0.9 ? 'rush' : 'back');
          this.fwSide = Math.random() < 0.5 ? -1 : 1; this.fwT = this.fw === 'rush' ? frandRange(0.5, 0.9) : this.fw === 'back' ? frandRange(0.5, 1.0) : frandRange(0.8, 2.0);
        }
        if (this.boss.own) { this.fw = 'close'; this.fwT = 1; }   // (NOTES 448) it comes on behind its gate; it does not dance
        let want = sees ? safeN2(To) : G.flowDirection(Me, false, true), sp = 1;
        if (sees) {
          if (this.fw === 'circle') want = want.clone().applyAxisAngle(UP, this.fwSide * (d2 < 500 ? 1.45 : 1.1));
          else if (this.fw === 'back') { want = want.clone().applyAxisAngle(UP, Math.PI + this.fwSide * 0.6); sp = 0.75; }
          else if (this.fw === 'rush') sp = 1.5;
        }
        const dir = this.steer(want, sp, dt, d2);
        if (this.boss.own && !(this.enterT > 0) && ownWalk(this, dt, P)) { /* (NOTES 577) his feet are his own */ } else if (this.boss.own && (d2 < ownStand(this) || (this.enterT > 0 && (this.enterT < 2.1 || ownWaits(this))))) this.stop(); else { this.moveToward(dir, sp); if (this.boss.own && this.enterT > 0) this.bossMoveOverride = 430; }
      }
      if (dist < (this.boss.own ? ownTouch(this) : 220 * this.bodyScale * 0.5 + 120) && this.attackCd <= 0) {
        this.attackCd = 1.2; this.lungeT = 0.25;
        P.receiveDamage(this.attackDamage * 0.7, this, true);
        P.applyKnockback(safeN2(To).multiplyScalar(800).add(new THREE.Vector3(0, 350, 0)));
      }
      if (To.y > 250 && this.grounded && this.climb <= 0 && Math.hypot(To.x, To.z) < 900 && !this.anchored && !this.boss.own) { this.climb = 3; this.startBossAttack(4); return; }
      this.climb -= dt;
      if (this.bossTimer <= 0) {
        // never the same move twice running, and nothing that needs you close when you are far
        let pick = this.attackMask[randInt(0, this.attackMask.length - 1)];
        for (let k = 0; k < 6 && (pick === this.lastAttack || ((ATTACKS[pick] === 'Sweep' || ATTACKS[pick] === 'Slam') && dist > 900) || (ATTACKS[pick] === 'Hook' && (dist < 450 || dist > 1900))); k++) pick = this.attackMask[randInt(0, this.attackMask.length - 1)];
        if (this.boss.own) pick = ATTACKS.indexOf(ownPick(this, dist));
        if (this.queue && this.queue.length) pick = this.queue.shift();
        this.lastAttack = pick;
        if (this.boss.mech === 'heat' && (this.heat = (this.heat || 0) + 1) >= 4) { this.heat = 0; pick = ATTACKS.indexOf('Vent'); }   // the Furnace: every fourth thing it does is let the heat out
        this.startBossAttack(pick);
        // later acts: less rest between moves, and more and more often one straight after another
        { const ph = this.phase || 1; this.bossTimer = (this.boss.own ? frandRange(0.7, 1.7) * (this.boss.art === 'Gatekeeper' ? 1 : 0.8) : frandRange(1.1, 3.3)) * [1, 0.75, 0.55][ph - 1]; if (!this.comboed && Math.random() < [0.22, 0.45, 0.65][ph - 1]) { this.bossTimer = 0.35; this.comboed = true; } else this.comboed = false; }
      }
      return;
    }
    this.bossT += dt * rage;
    const feet = this.feet().add(new THREE.Vector3(0, 4, 0));
    const done = () => { this.bossAttack = -1; this.windup = 0; };
    switch (ATTACKS[this.bossAttack]) {
      case 'Charge':
        if (this.bossStep === 0) {
          this.windup = 1; this.stop();
          this.chargeDir = safeN2(To);
          if (this.bossT > 0.8) { this.bossStep = 1; this.bossT = 0; this.windup = 0; G.audio.playAt('S_BossRoar', Me, 1, 1.2); }
        } else {
          this.moveToward(this.chargeDir, 1); this.bossMoveOverride = 2000;
          if (Pl.distanceTo(Me) < 120 + 50 * this.bodyScale && !this.leapHit) {
            this.leapHit = true;
            P.receiveDamage(this.attackDamage * 1.4, this, true);
            P.applyKnockback(this.chargeDir.clone().multiplyScalar(1300).add(new THREE.Vector3(0, 500, 0)));
          }
          if (this.bossT > 1.1) { this.leapHit = false; if (Pl.distanceTo(Me) < 1000) { this.windup = 0; this.startBossAttack(ATTACKS.indexOf('Sweep')); } else done(); }   // (NOTES 461) no boss is left reeling by its own charge: it goes straight into a swing
        }
        break;
      case 'Slam':
        this.windup = 1; this.stop();
        if (this.bossT > 0.75) {
          G.fx.ring(feet, 520, lin(1, 0.4, 0.1), 0.4);
          G.fx.dust(feet, lin(0.3, 0.2, 0.15), 200);
          G.audio.playAt('S_Stomp', Me, 1.2, 0.8);
          G.shakeAt(Me, 600);
          if (dist < 560 && Pl.y < Me.y + 200) {
            P.receiveDamage(this.attackDamage * 1.2, this, false);
            P.applyKnockback(safeN2(To).multiplyScalar(900).add(new THREE.Vector3(0, 600, 0)));
          }
          done();   // no shockwave after it (NOTES 124)
        }
        break;
      case 'Volley': {
        this.stop();
        if (this.bossT > 0.4 + this.bossStep * 0.35 && this.bossStep < 3) {
          const cards = !!this.boss.cards;
          this.fireAt(Pl, cards ? 1700 : 1300, 0, this.attackDamage * 0.45, cards ? 0 : 80, cards ? 'Card' : 'Orb', cards ? [1, 1, 1] : lin(1, 0.3, 0.3), this.enraged ? 9 : 7, 9);
          this.bossStep++;
        }
        if (this.bossStep >= 3) done();
        break;
      }
      case 'Summon':
        this.windup = 1; this.stop();
        if (this.bossT > 0.9) {
          G.fx.dust(feet, lin(0.45, 0.3, 0.6), 260);
          const n = this.enraged ? 6 : 4;
          const minion = this.boss.minion;
          const fly = DATA.enemies[minion].ai === 'Flyer';
          for (let i = 0; i < n; i++) {
            const out = G.findFreeLocationNear(Me, 200, 600);
            if (out) G.spawnEnemy(minion, out.add(new THREE.Vector3(0, fly ? 300 : 90, 0)), false, -1, 1, 0.6, 0, false);
          }
          done();
        }
        break;
      case 'Leap':
        if (this.bossStep === 0) {
          this.windup = 1; this.stop();
          if (this.bossT > 0.5) {
            this.windup = 0; this.bossStep = 1;
            const T = 1.1;
            const v = Pl.clone().sub(Me).divideScalar(T);
            v.y = ((Pl.y - Me.y) + 0.5 * GRAV * T * T) / T;
            this.launch(v);
            G.hazards.marker(Pl.clone().sub(new THREE.Vector3(0, 90, 0)), this.attackDamage * 1.3, 420, T + 0.05, lin(1, 0.25, 0.1));
          }
        } else if (this.bossT > 0.3 && this.grounded && !this.launched) {
          G.fx.dust(feet, lin(0.3, 0.2, 0.15), 250);
          G.audio.playAt('S_Stomp', Me, 1.2, 0.7);
          G.shakeAt(Me, 700);
          done();
        } else if (this.bossT > 3) done();
        break;
      case 'Teleport':   // it goes a long way fast: a streak along the ground to somewhere else round you, then it shoots
        if (this.bossStep === 0) { const out = G.findFreeLocationNear(Pl, 500, 800); this.dashAt = out || Me.clone(); this.dashT = 0; this.bossStep = 1; G.audio.playAt('S_Dash', Me, 1, 0.7); }
        if (this.bossStep === 1 && this.dashTo(this.dashAt, dt)) { this.bossAttack = 2; this.bossStep = 0; this.bossT = 0; }
        break;
      case 'Ring': {
        this.windup = 1; this.stop();
        const rings = this.enraged ? 4 : 3;
        if (this.bossStep < rings && this.bossT > 0.5 + this.bossStep * 0.75) {
          G.hazards.ring(feet, this.attackDamage * 0.6, 800 + this.bossStep * 150, 2400, this.boss.cards ? lin(0.2, 1, 0.5) : lin(1, 0.3, 0.2));
          this.bossStep++;
        }
        if (this.bossStep >= rings) done();
        break;
      }
      case 'Barrage':
        this.windup = 1; this.stop();
        if (this.bossStep === 0) {
          this.bossStep = 1;
          const n = this.enraged ? 12 : 8;
          for (let i = 0; i < n; i++) {
            let spot = Pl.clone().add(new THREE.Vector3(frandRange(-700, 700), 0, frandRange(-700, 700)));
            if (i === 0) spot = Pl.clone().addScaledVector(P.vel, 0.8);
            const h = G.phys.raycastDown(spot.clone().add(new THREE.Vector3(0, 1500, 0)), 4500);
            if (h) spot = h.point;
            G.hazards.marker(spot, this.attackDamage * 0.7, 190, 1.1 + i * 0.08, lin(0.9, 0.2, 0.6));
          }
        }
        if (this.bossT > 1) done();
        break;
      case 'Sweep': {   // a wide swing: the ground in front lights up in an arc. Back off or get behind it.
        this.stop();
        if (this.bossStep === 0) {
          this.bossStep = 1; this.windup = 1; this.yaw = Math.atan2(To.x, To.z);
          const R = 300 + 95 * this.bodyScale, n = this.enraged ? 7 : 5, gid = HZ_GROUP++;
          for (let ring = 0; ring < 2; ring++) for (let i = 0; i < n; i++) {
            const a = this.yaw + (i / (n - 1) - 0.5) * (this.enraged ? 2.7 : 2.1), r = R * (ring ? 1 : 0.55);
            const H = G.hazards.marker(feet.clone().add(new THREE.Vector3(Math.sin(a) * r, 0, Math.cos(a) * r)), this.attackDamage * 1.1, ring ? 195 : 150, 0.85, lin(1, 0.55, 0.15)); if (H) { H.gid = gid; H.label = 'Sweep'; }
          }
          G.audio.playAt('S_Snarl', Me, 1, 0.6);
        }
        if (this.bossStep === 1 && this.bossT > 0.85) { this.bossStep = 2; this.lungeT = 0.3; this.windup = 0; G.audio.playAt('S_Slam', Me, 0.9, 1.1); }
        if (this.bossT > 1.3) done();
        break;
      }
      case 'Hook': {   // the chain: a line on the ground, and if you are standing in it when it lands you are dragged in
        this.stop();
        if (this.bossStep === 0) {
          this.bossStep = 1; this.windup = 1; this.chargeDir = safeN2(To); this.yaw = Math.atan2(To.x, To.z);
          const gid = HZ_GROUP++;
          for (let i = 1; i <= 10; i++) { const H = G.hazards.marker(feet.clone().addScaledVector(this.chargeDir, 60 + i * 175), this.attackDamage * 0.5, 95, 0.7, lin(0.75, 0.8, 0.9)); if (H) { H.gid = gid; H.label = 'Chain hook'; } }
          G.audio.playAt('S_Chain', Me, 1, 0.7);
        } else if (this.bossStep === 1 && this.bossT > 0.7) {
          this.bossStep = 2; this.windup = 0; this.lungeT = 0.25;
          const rel = Pl.clone().sub(Me), along = rel.x * this.chargeDir.x + rel.z * this.chargeDir.z, perp = Math.hypot(rel.x - this.chargeDir.x * along, rel.z - this.chargeDir.z * along);
          this.hooked = along > 60 && along < 1880 && perp < 135 && Math.abs(rel.y) < 420;
          if (this.hooked) { P.applyKnockback(this.chargeDir.clone().multiplyScalar(-Math.min(2600, 700 + along * 1.25)).add(new THREE.Vector3(0, 380, 0))); G.hud.floater(Pl.clone().add(new THREE.Vector3(0, 60, 0)), 'HOOKED', [0.8, 0.85, 1], 1.5); G.audio.playAt('S_Chain', Pl, 1, 1.2); }
        } else if (this.bossStep === 2 && this.bossT > 1.15) {
          if (this.hooked) { this.hooked = false; this.startBossAttack(ATTACKS.indexOf('Sweep')); } else done();
        }
        break;
      }
      case 'Pools': {   // bile: blobs land where you are and where you are going, and the ground stays poisoned
        this.windup = 1; this.stop();
        const n = this.enraged ? 7 : 5;
        if (this.bossStep < n && this.bossT > 0.45 + this.bossStep * 0.2) {
          let spot = this.bossStep === 0 ? Pl.clone() : this.bossStep === 1 ? Pl.clone().addScaledVector(P.vel || new THREE.Vector3(), 0.7) : Pl.clone().add(new THREE.Vector3(frandRange(-650, 650), 0, frandRange(-650, 650)));
          const h = G.phys.raycastDown(spot.clone().add(new THREE.Vector3(0, 600, 0)), 3000); if (h) spot = h.point.clone(); else spot.y = feet.y;
          const H = G.hazards.marker(spot, this.attackDamage * 0.6, 200, 0.95, lin(0.35, 0.95, 0.2)); if (H) H.label = 'Bile';
          (this.pools = this.pools || []).push({ at: spot, t: 0.95 });
          this.bossStep++; if (this.bossStep === 1) G.audio.playAt('S_Spit', Me, 1.2, 0.6);
        }
        if (this.bossStep >= n && this.bossT > 0.45 + n * 0.2 + 0.4) done();
        break;
      }
      case 'NailWall': {   // a row of nails across you with one gap in it, then another along you
        this.windup = 1; this.stop();
        const waves = this.enraged ? 3 : 2;
        if (this.bossStep < waves && this.bossT > 0.4 + this.bossStep * 1.3) {
          const d = safeN2(To), axis = this.bossStep % 2 === 0 ? new THREE.Vector3(d.z, 0, -d.x) : d, gap = randInt(-3, 3), gid = HZ_GROUP++;
          const base = Pl.clone().addScaledVector(P.vel || new THREE.Vector3(), 0.3);
          for (let i = -7; i <= 7; i++) {
            if (i === gap) continue;
            let spot = base.clone().addScaledVector(axis, i * 215);
            const h = G.phys.raycastDown(spot.clone().add(new THREE.Vector3(0, 500, 0)), 2600); if (h) spot = h.point.clone(); else spot.y = feet.y;
            const H = G.hazards.marker(spot, this.attackDamage * 0.85, 118, 1.1, lin(0.9, 0.88, 0.8)); if (H) { H.gid = gid; H.label = 'Nail wall'; }
          }
          this.bossStep++; G.audio.playAt('S_Rack', Me, 1.2, 0.6);
        }
        if (this.bossStep >= waves && this.bossT > 0.4 + waves * 1.3 + 0.6) done();
        break;
      }
      case 'Ambush':   // a rush round to your side, low and fast, and then the swing: turn and back off
        if (this.bossStep === 0) {
          const d = safeN2(To), sd = Math.random() < 0.5 ? -1 : 1, side = new THREE.Vector3(-d.z * sd, 0, d.x * sd), want = Pl.clone().addScaledVector(side, 360).addScaledVector(d, 120);
          const out = G.findFreeLocationNear(want, 0, 220); this.dashAt = out || want; this.dashT = 0; this.bossStep = 1; G.audio.playAt('S_Dash', Me, 1, 0.8);
        }
        if (this.bossStep === 1 && this.dashTo(this.dashAt, dt)) this.startBossAttack(ATTACKS.indexOf('Sweep'));
        break;
      case 'Dive':   // she marks a line through you and comes down it
        if (this.bossStep === 0) {
          this.windup = 1; this.stop();
          if (this.bossT < dt * 1.5 + 0.001) {
            this.chargeDir = safeN2(To); const gid = HZ_GROUP++;
            for (let i = 0; i < 8; i++) { let spot = feet.clone().addScaledVector(this.chargeDir, 180 + i * 230); const h = G.phys.raycastDown(spot.clone().add(new THREE.Vector3(0, 500, 0)), 2600); if (h) spot = h.point.clone(); const H = G.hazards.marker(spot, this.attackDamage * 1.1, 150, 0.9 + i * 0.05, lin(0.9, 0.2, 0.6)); if (H) { H.gid = gid; H.label = 'Dive'; } }
            G.audio.playAt('S_Screech', Me, 1, 1.1);
          }
          if (this.bossT > 0.9) { this.bossStep = 1; this.bossT = 0; this.windup = 0; }
        } else {
          this.moveToward(this.chargeDir, 1); this.bossMoveOverride = 2300;
          if (this.bossT > 0.8) done();
        }
        break;
      default: if (!attackX(this, ATTACKS[this.bossAttack], dt, { Pl, To, dist, feet, done })) done();
    }
  }
  // ---- The Founder. Three acts by health: blades, then beams and falling rubble with his hands called in, then the room burns.
  thinkFinal(dt) {
    const G = this.game, F = G.final, P = G.net.targetOf(this), C = G.vaultCenter(), R0 = 1500;
    if (!F || !P) return;
    if (this.fAct === undefined) { this.fAct = 1; this.fCd = 2.5; this.fAtk = ''; this.fT = 0; this.fStep = 0; this.fLast = ''; this.fSummon = 12; this.fMelee = 0; this.finalInv = 0; }
    const hp = this.health / this.maxHealth, act = hp > 0.66 ? 1 : hp > 0.33 ? 2 : 3;
    const To = P.pos.clone().sub(this.pos), dist = Math.hypot(To.x, To.z), dir = safeN2(To), dmg = this.attackDamage;
    this.finalInv = Math.max(0, this.finalInv - dt); this.fMelee -= dt;
    // act change: roar, shove everyone back, call the floor staff
    if (act > this.fAct) {
      this.fAct = act; this.finalInv = 2.6; this.fAtk = 'roar'; this.fT = 0; this.fStep = 0; F.beam = null;
      G.banner(G.map.final.acts[act - 2], lin(1, 0.25, 0.1), 3.5); G.audio.playAt('S_BossRoar', this.pos, 1, act === 3 ? 0.6 : 0.8);
      G.player.addShake(2);   // no shockwave on an act change (NOTES 124)
      this.enraged = act === 3; if (act === 3) { this.baseSpeed *= 1.45; F.safeR = R0; }
      this.fSummon = 0.5;
    }
    if (act === 3 && F.safeR > 880) F.safeR = Math.max(880, F.safeR - dt * 28);
    this.fSummon -= dt;
    if (act >= 2 && this.fSummon <= 0 && G.enemies.filter((e) => !e.dead).length < 14) {
      this.fSummon = act === 3 ? 16 : 22;
      for (let i = 0; i < (act === 3 ? 6 : 4); i++) { const a = Math.random() * 6.28, r = 400 + Math.random() * 700; const E = G.spawnEnemy(G.enemyOfAI(['Walker', 'Runner', 'Runner', 'Leaper'][randInt(0, 3)], 'Runner'), new THREE.Vector3(C.x + Math.cos(a) * r, 110, C.z + Math.sin(a) * r), false, -1, 1, 0.6, 0, false); E.emerge = 1.5; }
    }
    const face = () => { if (dist > 10) this.yaw = Math.atan2(To.x, To.z); };
    // ---- running an attack
    if (this.fAtk) {
      this.fT += dt; this.stop(); face();
      switch (this.fAtk) {
        case 'roar': this.windup = 0.2; if (this.fT > 2.4) this.fAtk = ''; break;
        case 'deal': {   // fans of blades, aimed where you are heading
          const n = act === 1 ? 3 : act === 2 ? 4 : 5, gap = act === 3 ? 0.34 : 0.45;
          this.windup = 0.15;
          if (this.fT > 0.6 + this.fStep * gap && this.fStep < n) {
            this.fStep++; this.lungeT = 0.2;
            const lead = P.pos.clone().addScaledVector(P.vel || new THREE.Vector3(), 0.25); lead.y = P.pos.y - 20;
            this.fireAt(lead, 1500 + act * 150, 0, dmg * 0.45, 0, 'Card', lin(1, 0.2, 0.2), 5 + act * 2, 40 + act * 8);
            G.audio.playAt('S_Spit', this.pos, 0.9, 1.3);
          }
          if (this.fT > 0.6 + n * gap + 0.5) this.fAtk = '';
          break;
        }
        case 'slam': {   // leap onto the target
          if (this.fStep === 0 && this.fT > 0.45) { this.fStep = 1; const t = 0.95; this.launch(new THREE.Vector3(To.x / t, 1500, To.z / t)); this.fAir = 0; G.audio.playAt('S_Jump', this.pos, 1, 0.5); }
          else if (this.fStep === 0) this.windup = 0.2;
          else if (this.fStep === 1) { this.fAir += dt; if ((this.grounded && this.fAir > 0.3) || this.fAir > 2.2) { this.fStep = 2; this.fT = 0; this.finalImpact(dmg, act); } }
          else if (this.fStep === 2) { if (act === 3 && this.fT > 0.5 && !this.fSecond) { this.fSecond = true; } if (this.fT > 1.1) { this.fAtk = ''; this.fSecond = false; } }
          return;   // physics runs the leap; stop() above would kill it
        }
        case 'wheel': {   // the seal: every other wedge of the floor lights up, then the rest
          this.windup = 0.15;
          const waves = act === 1 ? 1 : 2;
          if (this.fStep < waves && this.fT > 0.5 + this.fStep * 1.7) {
            const par = (this.fPar = this.fStep === 0 ? randInt(0, 1) : 1 - this.fPar);
            for (let w = 0; w < 8; w++) if ((w & 1) === par) for (const r of [330, 720, 1110, 1400]) { const a = (w + 0.5) / 8 * Math.PI * 2; G.hazards.marker(new THREE.Vector3(C.x + Math.cos(a) * r, 2, C.z + Math.sin(a) * r), dmg * 0.9, 150 + r * 0.24, act === 3 ? 1.15 : 1.5, lin(1, 0.2, 0.1)); }
            this.fStep++; G.audio.playAt('S_Door', this.pos, 1, 0.6);
          }
          if (this.fT > 0.5 + waves * 1.7 + 0.6) this.fAtk = '';
          break;
        }
        case 'rain': {   // rubble falls where you stand and where you are running to
          this.windup = 0.1;
          if (this.fT > this.fStep * (act === 3 ? 0.2 : 0.28) && this.fT < 4.2) {
            this.fStep++;
            const at = this.fStep % 2 ? P.pos.clone().addScaledVector(P.vel || new THREE.Vector3(), 0.6) : P.pos.clone().add(new THREE.Vector3(frandRange(-500, 500), 0, frandRange(-500, 500)));
            at.y = 2; G.hazards.marker(at, dmg * 0.7, 190, 0.85, lin(1, 0.75, 0.2));
          }
          if (this.fT > 5) this.fAtk = '';
          break;
        }
        case 'beams': {   // rotating beams from the boss; they reverse in act three
          if (this.fStep === 0) { this.fStep = 1; F.beam = { x: this.pos.x, y: this.pos.y - this.feetOffset, z: this.pos.z, ang: Math.random() * 6.28, spd: (Math.random() < 0.5 ? -1 : 1) * (act === 3 ? 0.95 : 0.7), n: act === 3 ? 4 : 3, dmg: dmg * 0.6, t: 0 }; G.audio.playAt('S_Beam', this.pos, 1, 0.6); }
          this.windup = 0.2;
          if (act === 3 && this.fStep === 1 && this.fT > 3.6) { this.fStep = 2; F.beam.spd *= -1; }
          if (this.fT > 7) { F.beam = null; this.fAtk = ''; }
          break;
        }
        default: this.fAtk = ''; break;
      }
      return;
    }
    // ---- between attacks: stalk, swipe if close, pick the next move
    this.windup = 0;
    if (dist > 260) this.moveToward(dir, 1); else this.stop();
    face();
    if (dist < 330 && this.fMelee <= 0 && Math.abs(To.y) < 300) { this.fMelee = 1.3; this.lungeT = 0.25; P.receiveDamage(dmg * 0.7, this, true); P.applyKnockback(dir.clone().multiplyScalar(900).add(new THREE.Vector3(0, 380, 0))); G.audio.playAt('S_Attack', this.pos, 1, 0.6); }
    this.fCd -= dt;
    if (this.fCd <= 0) {
      const pool = act === 1 ? ['deal', 'slam', 'wheel'] : ['deal', 'slam', 'wheel', 'rain', 'beams'];
      let a = pool[randInt(0, pool.length - 1)]; if (a === this.fLast) a = pool[(pool.indexOf(a) + 1) % pool.length];
      this.fLast = this.fAtk = a; this.fT = 0; this.fStep = 0;
      this.fCd = act === 1 ? 2.4 : act === 2 ? 1.8 : 1.2;
    }
  }
  finalImpact(dmg, act) {
    const G = this.game, f = this.feet();
    G.audio.playAt('S_Slam', this.pos, 1, 0.6); G.audio.playAt('S_Explosion', this.pos, 0.8, 0.7);
    G.fx.dust(f, lin(0.4, 0.2, 0.15), 260); G.shakeAt(this.pos, 900);
    for (let i = 0; i < 2 + act; i++) { const a = Math.random() * 6.28, r = 350 + Math.random() * 500; G.hazards.marker(new THREE.Vector3(f.x + Math.cos(a) * r, 2, f.z + Math.sin(a) * r), dmg * 0.7, 210, 1.0, lin(1, 0.3, 0.1)); }
    for (const T of [G.player, ...G.net.ghosts.values()]) if (!T.dead && T.pos.distanceTo(this.pos) < 380) { T.receiveDamage(dmg, this, true); T.applyKnockback(safeN2(T.pos.clone().sub(this.pos)).multiplyScalar(1100).add(new THREE.Vector3(0, 500, 0))); }
  }
  startBossAttack(a) { this.bossAttack = a; this.bossT = 0; this.bossStep = 0; this.leapHit = false; }
  attackName() { return ATTACKS[this.bossAttack]; }
  phaseName() { return this.isBoss && this.boss.tier ? phaseName(this) : ''; }

  draw(batches) {
    if (this.isBoss && this.boss.raid) return;   // the Hollow King is drawn by the raid, not as a creature
    this.puppet.draw(batches[this.ckind] || batches.creature, batches.fx, batches.add, !this.dead);
  }
}

function randDir() {
  const v = new THREE.Vector3(Math.random() * 2 - 1, Math.random() * 2 - 1, Math.random() * 2 - 1);
  return v.lengthSq() < 1e-4 ? v.set(0, 1, 0) : v.normalize();
}
