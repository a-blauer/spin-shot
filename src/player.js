// The gunslinger (port of ADMHCharacter): first-person movement kit (sprint, slide, air jumps, dash, wall-run,
// mantle, grapple, ground slam, jump pads), camera feel (bob, roll, FOV kick, recoil springs, shake), gunplay
// (hitscan/pierce, beams, flames, chain lightning, projectiles, crits, headshots), 120 upgrades with proc
// triggers, and every casino station.
import { COOL } from './cooldowns.js';
import { letAt } from './castmoves.js';
import { favOf as levelFav } from './levels.js';   // (NOTES 276) the mods a level favours
import { buildHit, buildKill, buildHurt, buildTick, buildChanged, buildNote } from './builds.js';
import { Spellbook, castThing } from './spellrun.js';
import { thing } from './pickup3d.js';
import { CLASS_SPELLS } from './spells.js';
import { GUN_CAP, gunChance, gunsLeft, pickGun } from './gun_drops.js';
import { jewelChance, rollJewel, jewelName, levelJewels, JEWEL_CAP, JEWEL_REST } from './jewels.js';
import { CLASS_MELEE, CLASS_GRENADE, CLASS_QUICK } from './class_melee.js';
import { cosDropPool, cosChance } from './cos_drops.js';
import { cosItem, SLOT_NAMES } from './cosmetics.js';
import { upOf, upVal } from './ability_ups.js';
import { VARIANTS } from './variants.js';
import { grantLoot, gunRar, aGun, jewelUp } from './loot.js';
import { IMBUE } from './spells.js';
// (NOTES 557) what a reaction is worth, in hits: the same whichever of its elements came last
const REACT = 0.45, TRIO = 1.35;   // TRIO: three elements take three of the gun's places, so what they make together is worth more
import { modStats, modOf, sporesFor, modChance, MODS, elemScale, gunXpFor, payOf, ELEM_STAT, bindChance, shardChance, WEAK_MAX, WEAK_LAST, dropPool, xpBallFrom, XPB, fullBall, keyChance, KEY_MODS, gunDamage, pickMod } from './mods.js';
import { chestSpells, SPELL } from './spells.js';
import { elitePay, cash, cost10, difficulty, mutMoney, mutHealth, HORDE, killCredit, infNeed, INFECTION, FEAT, hordeHealth } from './data.js';
import { strainRGB } from './blight.js';
const INF_ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV'];
import * as THREE from 'three';
import { Lights } from './lights.js';
import { Meta } from './meta.js';
import { bodyStats } from './cosmetics.js';
import {
  diff, DATA, STATS, TONICS, zombieHealth, spellRef, spellBossK, payScale, effRound, levelK, SUITS, SUIT_BONUS, SUIT_HEX, SYMBOLS, VAULT_COST, RARITIES, RARITY_HEX, rarityIndex, luckMult, luckRerollChance, rollRarity, rollUpgradeOfRarity,
  rollWeaponOfRarity, rarityPrice, hexRGB, lerp3, lin, randInt, frandRange,
} from './data.js';

const WalkSpeed = 840, SprintMult = 1, GroundJumpZ = 820, AirJumpZ = 760, DashSpeed = 2500, DashDuration = 0.16;
const LEAP = { up: 1580, side: 1350 };   // (NOTES 545) Dynamite Dan's leap: some eight metres up and twenty-five along
const BJ = { up: 1130, side: 900, cost: 0.08, top: 0.64, again: 5, hurt: 1.3 };   // (NOTES 429) blast jumps: player.blastJump
const GrappleRange = 4500, GrappleSpeed = 2700, BaseGravity = 1.6;
const RADIUS = 38, HALF = 90;
const UP = new THREE.Vector3(0, 1, 0);
const SLOT_STRIP = [0, 1, 0, 2, 0, 1, 3, 0, 5, 1, 2, 4, 0, 1, 6, 2];
import { gunSound } from './gunsound.js';
import { gunFeel } from './guns.js';
import { touchOf, CLIMB } from './feel.js';
import { CLASSES, classById, rollBuff, rollGunMod, ALT_STATS } from './classes.js';
import { Turret, ShoulderTurret, turretStats } from './turret.js';
import { viewArm } from './backarms.js';
import { warmGun } from './entities.js';
import { mkCollect, mkReg } from './netmesh.js';
import { strawGnome } from './gear_models.js';
import { isCore, coreTier, BLADE, CORE0, famOf, elemOf, rankOf, famIndex, elemIndex, pressIndex, reactionFor, FAM, FAMILIES, ELEM, ELEMS, RANK_NAME, MAX_LV, LV_XP, EVO_MARK, favOf, hasElement, ELEMENTS } from './cores.js';
import { machine, EVO_NEED, ROMAN, temperOf, attuneOf, attuneHit, crowned } from './deeds.js';
import { sigOf, sigState, sigProc, sigTick, sigDeath, sigAmp, sigAfter } from './signatures.js';
import { perkOf } from './perks.js';   // (NOTES 568)
import { keyNote } from './modfit.js';
import { GRENADES, GRENADE_MAX, GRENADE_ROLL } from './grenades.js';
import { MELEE, MELEE_PRICE, MELEE_CODE, isMelee, rollMelee, HONE_MAX, HONE_COST, honeDamage, honeRange, honeSpeed, honeCleave, reachText } from './melee.js';
// guns whose rounds glow softly: fast-firing orbs that would otherwise wash the screen out (their blasts are a mist, not a fireball)
const SOFT_ROUNDS = new Set(["Will-o'-Wisp"]);
// a shot counts if it passes within this of a body's parts (boxed round its triangles): an exact triangle test made thin
// creatures (the Sporeling's open ribs and stick limbs) a pixel hunt
const HIT_PAD = 4;
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
// a wheel wedge or shop offer can be a gun index or a melee code
const START_DEF = Math.max(0, DATA.weapons.findIndex((w) => w.name === 'Copperhead'));   // what you hold before a loadout is given (the Tin Star is gone, NOTES 168)
const wdef = (c) => (isMelee(c) ? MELEE[c - MELEE_CODE] : DATA.weapons[c]);
const flat = (v) => V3(v.x, 0, v.z);
const safeN2 = (v) => { const f = flat(v); const l = f.length(); return l > 1e-4 ? f.divideScalar(l) : f.set(0, 0, 0); };
const interpTo = (c, t, dt, s) => c + (t - c) * Math.min(1, dt * s);
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const D2R = Math.PI / 180;
const WHITE = [1, 1, 1];
const STAT = Object.fromEntries(STATS.map((s, i) => [s, i]));
const vrandCone = (dir, half) => {
  // uniform within a cone around dir
  const u = Math.random(), v = Math.random();
  const cosT = 1 - u * (1 - Math.cos(half)), sinT = Math.sqrt(1 - cosT * cosT), phi = v * Math.PI * 2;
  const w = dir.clone().normalize();
  const a = Math.abs(w.y) < 0.99 ? UP : V3(1, 0, 0);
  const t1 = new THREE.Vector3().crossVectors(a, w).normalize(), t2 = new THREE.Vector3().crossVectors(w, t1);
  return w.multiplyScalar(cosT).addScaledVector(t1, sinT * Math.cos(phi)).addScaledVector(t2, sinT * Math.sin(phi));
};
// cheap 1D value noise for camera shake
const noise1 = (x) => { const i = Math.floor(x), f = x - i; const h = (n) => { const s = Math.sin(n * 127.1) * 43758.5453; return (s - Math.floor(s)) * 2 - 1; }; const u = f * f * (3 - 2 * f); return h(i) * (1 - u) + h(i + 1) * u; };

const ACTIVE_STATS = ['HollowN', 'HeadStreak', 'CritFlash', 'EliteBlast', 'KillRush', 'KillTempo', 'Bulwark', 'SlideLaunch', 'Glide', 'Parry', 'LandShock', 'WallCrit', 'BladeWave', 'AirKillJump', 'Trample', 'DashReload', 'TapedMag', 'FinalRound', 'RampFire', 'HotBarrel', 'LightBolt', 'AltLauncher', 'AltGravity', 'AltRail', 'AltBuck', 'ActiveReload', 'SteadyAim'];
const PROC_DAMAGE = ['Explode', 'Nova', 'Missile', 'Chain', 'Shockwave', 'Ignite', 'Skip'];
const MONEY_STATS = new Set(['MoneyGain', 'Interest', 'CasinoDiscount', 'RoundMoney', 'GoldKill', 'SpendNova', 'MoneyDamage']);
const moneyOnly = (u) => { const U = DATA.upgrades[u], m = (U && U.mods) || []; return m.length > 0 && m.every(([k]) => MONEY_STATS.has(k)) && (!U.trigger || U.fx === 'Money'); };
const BOUNCE_PROC = [0.5, 0.65, 0.8, 1];   // (NOTES 595) how often a bounced shot sets off what a hit does, next to a direct hit: without the Skipping Stone, and with it at each of its ranks
const mkDecoy = mkReg('decoy', strawGnome);   // (partners see it too)
export class Player {
  constructor(game) {
    this.game = game;
    this.spells = new Spellbook(this);   // the Descent's spells on keys 1 to 4 (spells.js, spellrun.js)
    this.inf = { xp: 0, lv: 0, banked: 0, offer: null };   // Infection: levels earned by killing, each a mutation (spell) to take
    this.pos = new THREE.Vector3();
    this.vel = new THREE.Vector3();
    this.yaw = 0; this.pitch = 0;
    this.grounded = false; this.groundNormal = UP.clone();
    this.stats = new Array(STATS.length).fill(0);
    this.booth = new Array(STATS.length).fill(0);
    this.upgradeStacks = new Array(DATA.upgrades.length).fill(0);
    this.upgradeOrder = [];
    this.procCd = new Array(DATA.upgrades.length).fill(0);
    this.periodic = new Array(DATA.upgrades.length).fill(0);
    this.weapons = [0, 1, 2, 3].map((i) => ({ def: i ? -1 : START_DEF, tier: 0, ammo: 0, reserve: 0, mods: [], cores: [], coreXp: [], packs: [], tunes: [], tunePend: 0, altCd: 0, hot: 0 }));
    this.coreInv = {};   // gun parts carried but not fitted: upgrade index -> how many
    this.bagXp = {};   // and how far each of them is to its next level
    this.turretCores = [];   // the engineer's turret takes no parts. (NOTES 317) It no longer evolves in a run (guns don't either): it grows with the Engineer's class level
    this.bladeCores = [];   // parts fitted to the blade: they stay with the melee slot whatever blade is in it
    this.bladeXp = [];
    this.cls = CLASSES[0];
    this.slotBase = 2; this.active = 0;
    this.money = 500; this.luck = 0; this.kills = 0; this.headshots = 0;
    this.maxHealth = 150; this.health = 150; this.overshield = 0;
    this.recompute();
    this.weapons[0].ammo = this.magSize(this.weapons[0]);
    this.weapons[0].reserve = this.reserveSize(this.weapons[0]);
    this.health = this.maxHealth;
    this.dashCharges = this.maxDash(); this.airJumps = this.maxAirJumps();
    // state
    Object.assign(this, {
      dead: false, sinceDamage: 99, hurtFlash: 0, invuln: 0, hitMarker: 0, hitKill: false, hitHead: false, hitScale: 1, haste: 0, hasteT: 0, rage: 0, rageT: 0,
      slowT: 0, slowAmt: 0, timeSinceGrounded: 0, timeSinceJump: 9, wallRunCd: 0, mantleCd: 0, slideCd: 0, slideDmgWindow: 0, padCd: 0, grappleCd: 0,
      dashRecharge: 0, dashT: 0, dashDir: V3(1, 0, 0), dashExit: 0, dashHits: new Set(), grappling: false, grappleT: 0, grapplePoint: V3(0, 0, 0),
      sliding: false, slideT: 0, slideSpeed: 0, wallRunning: false, wallSide: 0, wallNormal: V3(1, 0, 0), wallDir: V3(0, 0, 1), wallLeft: 0, wallProc: 0,
      slamming: false, slamStartY: 0, lastFall: 0, gravityScale: BaseGravity, maxWalk: WalkSpeed, airControl: 0.65,
      fireCd: 0, bloom: 0, reloading: false, reloadT: 0, reloadDur: 0, fireConsumed: false, procDepth: 0,
      eyeZ: 66, landDip: 0, landDipVel: 0, bobPhase: 0, footDist: 0, camRoll: 0, camKick: new THREE.Vector2(), camKickVel: new THREE.Vector2(),
      shake: 0, shakeT: 0, fovKick: 0, fov: 100, killPulse: 0, crossKick: 0, damageInd: [], heartbeat: 0, revives: 0, lastRound: 1,
      slotPulls: 0, pawnRerolls: 0, pawnOffers: [], chestsOpened: 0, benchUses: 0, benchJob: null, abilityCd: 0, deadeyeT: 0, rushT: 0, rushGuardT: 0, rushHits: new Set(), rushDir: V3(1, 0, 0), turrets: [], turretNext: 0,
      aimHold: 0, echoT: 0, healBucket: 12, swapBuffT: 0, wells: [], arFail: false, grenades: [0, 0], grenadeCd: 0, gzones: [], tonicLevels: new Array(8).fill(0), menu: null, menuStation: null, menuTick: 0, focus: null,
      showInventory: false, input: null, lookDelta: { x: 0, y: 0 }, launchedT: 0,
    });
  }
  stat(name) { return this.stats[STAT[name]] || 0; }
  statRoll(name) { const v = this.stat(name), f = Math.floor(v); return f + (Math.random() < v - f ? 1 : 0); }   // a count stat with a fraction: the fraction is a chance of one more (weapon mods, NOTES 114)
  get maxSlots() { return Math.min(4, (this.slotBase || 2) + Math.round(this.stats ? this.stats[STAT.ExtraSlot] || 0 : 0)); }
  set maxSlots(v) { this.slotBase = v; }
  get S() { if (this.statsDirty || !this._S) { const o = {}; for (let i = 1; i < STATS.length; i++) if (this.stats[i]) o[STATS[i]] = this.stats[i]; this._S = o; this.statsDirty = false; } return this._S; }
  get W() { return DATA.weapons[this.slot.def >= 0 ? this.slot.def : 0]; }
  get slot() { return this.weapons[this.active]; }
  eye() { return V3(this.pos.x, this.pos.y + this.eyeZ + this.landDip, this.pos.z); }
  forward() { return V3(-Math.sin(this.yaw), 0, -Math.cos(this.yaw)); }
  right() { return V3(Math.cos(this.yaw), 0, -Math.sin(this.yaw)); }
  inMenu() { return !!this.menu; }
  maxDash() { return 1 + Math.round(this.stat('DashCharges')); }
  maxAirJumps() { return 1 + Math.round(this.stat('ExtraJumps')); }
  dashCooldown() { return 1.8 / (1 + Math.max(0, this.stat('DashCooldown'))); }
  grappleCooldown() { return COOL.sniper[1] * (this.cls && this.cls.id === 'sniper' ? this.up('1', 'cd') : 1) / (1 + Math.max(0, this.stat('GrappleCooldown'))) * (this.alt && this.alt('hookCd') ? 0.6 : 1); }   // Quick Reel (NOTES 302)
  maxWallRun() { return 1.4 + this.stat('WallRunTime'); }
  // wall-run stamina: drains while on a wall, only comes back with your feet on the ground
  maxWallStam() { return 3 + this.stat('WallRunTime') * 2; }
  pickupRadius() { return 150 * (1 + this.stat('PickupRange')); }
  adsAlpha() { return this.game.vm.aimA; }
  toast(t, c, icon) { this.game.hud.toast(t, c, icon); }
  play(name, vol = 1, pitch = 1, jitter = 0) { this.game.audio.play(name, vol, pitch, jitter); }

  // ------------------------------------------------------------------ stats & inventory
  // (NOTES 544) a stat as it is for a gun that may not be in your hands. this.stats has the mods of the gun in hand in it: a second gun's magazine was filled by those
  gunBrings(S, name) { if (!S || S.def < 0) return 0; const W = DATA.weapons[S.def], P = (S.packs || []).flat(); let v = 0; const put = (L) => { for (const m of L) if (m[0] === name) v += m[1]; };
    { const K = perkOf(W); if (K && K.stats && K.stats[name]) v += K.stats[name]; }
    for (const id of Meta.modsOn(W.name)) put(modStats(id, Meta.modLevel(id))); for (const H of Meta.hybridsOf(W.name)) for (const id of [H.a, H.b]) put(modStats(id, H.lv));
    for (const u of (S.mods || []).concat(S.tunes || [], S.cores || [], P, P.map((q) => pressIndex(famOf(q).key)))) put(DATA.upgrades[u].mods); if (this.game.descent) put(temperOf(W.name).mods); return v; }
  gunStat(S, name) { const v = this.stat(name), A = this.slot; if (S === A || !S || S.def < 0) return v; const aff = (q) => { const g = q && q.def >= 0 ? sigOf(DATA.weapons[q.def]) : null; return (g && g.aff && g.aff[name]) || 1; }, b = (v > 0 ? v / aff(A) : v) - this.gunBrings(A, name) + this.gunBrings(S, name); return b > 0 ? b * aff(S) : b; }
  // (NOTES 544) how much farther a gun that sprays reaches: Projectile Speed did nothing for one
  sprayReach() { const sg = this.slot && this.slot.def >= 0 ? sigOf(this.W) : null; return (1 + Math.max(0, this.stat('ProjSpeed'))) * ((sg && sg.reach) || 1); }
  magSize(S) { if (S.def < 0) return 0; const W = DATA.weapons[S.def], sg = sigOf(W), more = (sg && sg.magAdd) || 0; if (sg && sg.mag) return sg.mag(this, S, W) + more; if (W.one) return 1 + more; return Math.max(1, Math.ceil(W.mag * (1 + this.gunStat(S, 'MagSize')) * (1 + 0.1 * this.evoTier(S)))) + more; }
  // how far a gun's evolutions raise its numbers. Outside the Descent each evolve raises them all. In the Descent an
  // evolve is a part slot (the first also an element to choose), and each after the first is +10% damage, nothing more.
  evoTier(S) { return S && !this.game.descent ? S.tier || 0 : 0; }
  evoMult(S) { const t = (S && S.tier) || 0; return this.game.descent ? 1 + 0.1 * Math.max(0, t - 1) : 1 + 0.2 * t; }
  reserveSize(S) { if (S.def < 0) return 0; const W = DATA.weapons[S.def]; return Math.max(0, Math.ceil(W.reserve * 1.875 * (1 + this.gunStat(S, 'ReserveAmmo')) * (1 + 0.1 * this.evoTier(S)))); }
  weaponDps(raw) {
    const S = this.slot; if (S.def < 0) return 50;
    const W = DATA.weapons[S.def];
    let d = W.dmg * W.pellets * W.rate * (1 + this.stat('FireRate')) * (1 + 0.03 * this.evoTier(S)) * this.evoMult(S);
    if (!raw) d *= Math.max(0.1, 1 + this.stat('Damage'));
    if (W.mode === 'Chain') d *= 1 + 0.4 * W.chains;
    return d;
  }
  // flat-damage upgrades keep pace with enemy health: x1 on round 1, growing as enemies do
  flatScale() { return zombieHealth(Math.max(1, this.game.round)) / 150; }
  // (NOTES 589) the Sniper's own rifle gets better with every Sniper level: 3% damage and 3% fire rate each
  rifleK(W) { return this.cls && this.cls.id === 'sniper' && W && W.name.endsWith('Intervention') ? 1 + 0.03 * Meta.clsLevel('sniper') : 1; }
  power() { return Math.max(25, this.weaponDps(true) * 0.5); }
  // spell power (NOTES 115): what class spells scale with: 30, +3 a class level past the first, and whatever adds SpellPower
  // (NOTES 215) The Mage's spells are its damage, and enemies get tougher every level while spell power only moved with
  // the class's level: by the Fen a Fireball was a tickle. A Mage now also gains spell power from the level being played
  // (+12 for each level of power past the first) and +5 a class level instead of +3.
  // (NOTES 305) spell power: what your Q and your spells hit with. Every class's grows with the level's power (the Mage's
  // fastest); the Spell Focus character mod adds to it, and so does the Mage's shield. Class levels add none (NOTES 284).
  spellBase() { const D = this.game.descent, pw = D && D.level ? D.level.power : 1; return 30 + (this.cls.id === 'mage' ? 12 : 6) * Math.max(0, pw - 1); }
  spellBonus() { return this.stat('SpellPower') + (this.cls.id === 'mage' ? Math.floor((this.overshield || 0) / 2) / 100 : 0); }   // (NOTES 319) spell damage: a share, +0.04 = +4%. Spell Focus, and the Mage's 1% for every 2 shield
  spellPower() { return this.spellBase() * (1 + this.spellBonus()); }
  spellK() { return Math.max(0.25, 1 + this.spellBonus()); }   // the spells that scale with the enemies scale with this too   // the Mage's passive: every 2 shield is +1 spell power (NOTES 154)
  // the Gunner's passive: every 2 spell power is 1 more damage on every shot (shared between a shotgun's pellets)
  passiveDmg(W) { return this.cls.id === 'gunner' ? 15 * (1 + this.spellBonus()) / Math.max(1, W.pellets || 1) : 0; }   // (NOTES 305) the per-shot bonus counts your own spell power, not the level's
  // the class's spells on 1 to 4, each in its slot once the class is level enough (spells.js CLASS_SPELLS)
  classSpells() {   // (NOTES 215) and a class spell that is not this class's, or not opened yet, comes OUT of its slot: switching to the Mage used to leave the Gunner's Sentry on key 2 until the Mage's own second spell opened
    if (!this.spells) return; const L = CLASS_SPELLS[this.cls.id] || [], lv = Meta.clsLevel(this.cls.id); this.clsGiven = this.clsGiven || new Set();
    for (let i = 0; i < 4; i++) { const want = L[i] && lv >= L[i][1] ? L[i][0] : null, have = this.spells.slots[i];
      if (have && have !== want && this.clsGiven.has(have)) { this.spells.drop(i); this.clsGiven.delete(have); }
      if (want && this.spells.slots[i] !== want) { this.spells.add(want, i); this.clsGiven.add(want); } }
  }
  spreadDeg() {
    const W = this.W;
    if (this.spells && this.spells.on('unload') && this.cls.id === 'gunner' && this.vari('1') === 'steady') return 0;   // Steady Hands
    let s = W.spread * (this.aiming ? 0.55 : 1) * Math.max(0.15, 1 - this.stat('Spread')) * (1 + this.bloom);
    if (W.auto && this.body) s *= this.body.spread;   // long arms hold a gun that keeps firing less steadily, short arms more
    if (!this.grounded) s *= 1.15;
    { const sg = sigOf(W); if (sg && sg.spread && this.slot.def >= 0) s *= sg.spread(this, this.slot, W, sigState(this.slot)); }
    return s;
  }
  hasWeapon(def) { for (let i = 0; i < this.maxSlots; i++) if (this.weapons[i].def === def) return true; return false; }
  giveWeapon(def) {
    // a melee weapon only ever goes in the melee slot: it replaces the blade you had, never a gun
    if (isMelee(def)) { const was = MELEE[this.meleeDef || 0]; this.meleeDef = def - MELEE_CODE; this.meleeCd = 0.3; this.game.vm.meleeShow(MELEE[this.meleeDef]); this.play('S_Switch', 0.8); if (was && was !== MELEE[this.meleeDef]) this.toast(`Melee slot: ${MELEE[this.meleeDef].name} replaces ${was.name}`, RARITY_HEX[MELEE[this.meleeDef].rarity] || '#ffcd5a'); if (this.meleeTier > 0) this.toast(`Your honing carries over: ${MELEE[this.meleeDef].name} +${this.meleeTier}`, '#ffcd5a'); return; }
    for (let i = 0; i < this.maxSlots; i++) if (this.weapons[i].def === def) { const S = this.weapons[i]; S.ammo = this.magSize(S); S.reserve = this.reserveSize(S); this.switchTo(i); return; }
    let target = this.active;
    for (let i = 0; i < this.maxSlots; i++) if (this.weapons[i].def < 0) { target = i; break; }
    const S = this.weapons[target];
    this.returnCores(S);   // whatever was fitted to the gun you are giving up comes back to your pack
    S.def = def; S.tier = 0; S.mods = []; S.cores = []; S.coreXp = []; S.packs = []; S.tunes = []; S.tunePend = 0; S.tuneOffer = null; S.altCd = 0; S.hot = 0; S.evoK = 0;
    this.reloading = false; this.active = target; this.fireCd = 0.45; this.wield = false;
    this.recompute(); S.ammo = this.magSize(S); S.reserve = this.reserveSize(S);
    this.game.vm.setWeapon(def, 0, true);
    { const W = DATA.weapons[def], sg = sigOf(W); if (sg && this.game.tip) this.game.tip('sig_' + W.name, `${W.name}  -  ${sg.name}: ${sg.short}`); }
  }
  // Melee in hand. Q is still a quick swing with a gun out; drawing the blade (X, 4 or the wheel) puts the gun away:
  // fire swings, aim is a heavy blow, and the blade hits harder, reaches further and you move faster for it.
  setWield(on, force) {
    if (!FEAT.melee && on && !force) return;   // no melee in the game any more (NOTES 128), but a spell can put a blade in your hand (Bloodrage, NOTES 221)
    if (this.dead || this.inMenu() || !!this.wield === !!on) return;
    if (!on && this.slot.def < 0) return;
    this.wield = !!on; this.reloading = false; this.fireCd = 0.3; this.meleeCd = Math.max(this.meleeCd || 0, 0.22); this.railT = 0; this.spool = 0;
    this.play('S_Switch', 0.8, on ? 0.85 : 1);
    if (on) this.game.vm.meleeShow(MELEE[this.meleeDef]); else this.game.vm.setWeapon(this.slot.def, Math.min(4, this.slot.tier), true);
  }
  switchTo(i) {
    if (i >= this.maxSlots || this.weapons[i].def < 0) return;
    if (i === this.active) { if (this.wield) this.setWield(false); return; }
    this.wield = false;
    const prev = this.slot;
    this.active = i; this.reloading = false; this.fireCd = 0.38 / (1 + this.stat('SwapSpeed'));
    this.recompute();
    if (this.stat('SwapGuard') > 0) { this.swapGuardT = this.game.time + 1; this.swapBoost = this.game.time + 3; }   // Holster II: the gun you swap to guards the swap
    if (this.stat('SwapReload') > 0 && prev.def >= 0) { const take = Math.min(this.magSize(prev) - prev.ammo, prev.reserve); if (take > 0) { prev.ammo += take; prev.reserve -= take; } this.swapBuffT = 2; this.swapBuffAmt = this.stat('SwapReload'); }   // Two-Gun Kid
    if (this.stat('QuickDraw') > 0 && this.game.time > (this.qdCd || 0)) { this.qdCd = this.game.time + 5; this.swapBuffT = 2; this.swapBuffAmt = Math.max(this.swapBuffT > 0 ? this.swapBuffAmt || 0 : 0, this.stat('QuickDraw')); }   // (NOTES 262) Quick Draw
    if (this.jewel('swapReload')) { const S2 = this.weapons[i]; if (S2 && S2.def >= 0 && S2.ammo <= 0 && S2.reserve > 0) { const n = Math.min(S2.reserve, this.jewelRank('swapReload')); S2.ammo = n; S2.reserve -= n; } }   // (NOTES 218) Copper Band now: an empty gun comes up with one round, out of its reserve (it was a full reload)
    this.game.vm.setWeapon(this.weapons[i].def, Math.min(3, this.weapons[i].tier), true);
  }
  // (NOTES 393, 443) the wheel: up is your first gun, down your second, a click your third (the Gunslinger's), whichever is in your hands
  pickGun(i) {
    if (this.dead || this.inMenu()) return; const S = this.weapons[i];
    if (!S || S.def < 0 || i >= this.maxSlots) return; if (this.wield) this.setWield(false); if (i !== this.active) this.switchTo(i);
  }
  cycleWeapon(dir) {
    if (this.dead || this.inMenu()) return;
    // the wheel runs through the guns and then the blade
    const order = []; for (let s = 0; s < this.maxSlots; s++) if (this.weapons[s].def >= 0) order.push(s); if (FEAT.melee) order.push(-1);   /* (NOTES 362) no blade, no empty stop on the wheel */
    if (!this.wield && this.slot.def < 0) { if (order.length && order[0] >= 0) this.switchTo(order[0]); else this.setWield(true); return; }   // the hand is empty (the gun went to the turret): take the next gun
    if (!order.length) return; const at = this.wield ? order.length - 1 : Math.max(0, order.indexOf(this.active)), to = order[(at + dir + order.length * 2) % order.length];
    if (to < 0) this.setWield(true); else this.switchTo(to);
  }
  refillMags() { for (const S of this.weapons) if (S.def >= 0) { const take = Math.min(this.magSize(S) - S.ammo, S.reserve); if (take > 0) { S.ammo += take; S.reserve -= take; } } }
  refillAll() { for (const S of this.weapons) if (S.def >= 0) { S.ammo = this.magSize(S); S.reserve = this.reserveSize(S); } }
  startReload() {
    if (this.reloading) return;
    const S = this.slot;
    if (S.def >= 0) { const W0 = DATA.weapons[S.def], sg = sigOf(W0); if (sg && sg.rkey && sg.rkey(this, S, W0, sigState(S)) === true) return; }
    if (S.def >= 0 && S.reserve <= 0 && S.ammo < this.magSize(S) && this.stat('BloodRounds') > 0 && !this.wield) {   // (NOTES 262) Blood Rounds: the magazine filled from your health
      const W0 = DATA.weapons[S.def], sg0 = sigOf(W0), mag = this.magSize(S), need = mag - S.ammo, cost = this.maxHealth * this.stat('BloodRounds') * need / mag;
      if (!(sg0 && sg0.free) && this.health - cost >= this.maxHealth * 0.25) { this.health -= cost; S.reserve += need; this.game.fx.flash(this.eye().add(this.forward().multiplyScalar(60)), [0.9, 0.15, 0.2], 80, 0.15, true); this.play('S_Hurt', 0.35, 1.4); }
    }
    if (S.def < 0 || S.ammo >= this.magSize(S) || S.reserve <= 0) return;
    { const W0 = DATA.weapons[S.def], sg = sigOf(W0); if (sg && sg.reload) sg.reload(this, S, W0, sigState(S)); }   // some guns do something with what is left in the magazine
    this.reloading = true;
    this.arFail = false;
    this.reloadDur = DATA.weapons[S.def].reload / (1 + Math.max(-0.5, this.stat('ReloadSpeed') + (DATA.weapons[S.def].one ? this.stat('FireRate') : 0) + (this.nearTurret ? 0.3 * this.stat('TurretAura') : 0)));   /* (NOTES 431) a gun of one shot has no fire rate to speak of: that quickens its reload */
    if (this.stat('TapedMag') > 0) { S.tapeN = (S.tapeN || 0) + 1; if (S.tapeN % 2 === 0) { this.reloadDur = Math.min(this.reloadDur, 0.15); this.play('S_Switch', 0.9, 1.25); this.game.hud.floater(this.eye().add(this.forward().multiplyScalar(140)), 'TAPED MAG', [1, 0.85, 0.4], 1); } }
    this.reloadT = this.reloadDur;
    if (this.spells) this.spells.reload();   // Quick Hands
    this.runProcs('OnReload', null, this.pos, 0, 1);
  }
  finishReload() {
    this.reloading = false;
    const S = this.slot;
    const take = Math.min(this.magSize(S) - S.ammo, S.reserve);
    S.ammo += take; S.reserve -= take;
  }
  // the body you built: reach, steadiness, legs, health, how much of you there is to hit
  setBody(look) {
    this.body = bodyStats(look); this.recompute(); if (this.health > this.maxHealth || this.game.round === 0) this.health = this.maxHealth;
    const vm = this.game.vm; if (vm && vm.weaponDef >= 0 && !this.wield) vm.setWeapon(vm.weaponDef, vm.weaponTier || 0, false);   // the arms in view are this body's arms
  }
  recompute() {
    this.rcN = (this.rcN || 0) + 1;   // (NOTES 295) counted, so the off hand can tell it happened mid-shot
    if (!this.body) this.body = bodyStats(Meta.look());
    for (let i = 0; i < this.stats.length; i++) this.stats[i] = this.booth[i];
    this.upgradeStacks.forEach((n, u) => {
      if (n <= 0) return;
      for (const [stat, val] of DATA.upgrades[u].mods) this.stats[STAT[stat]] += val * n;
    });
    for (const [stat, val] of this.cls.stats) this.stats[STAT[stat]] += val;
    if (this.cls) this.trainMods = Meta.trainedMods(this.cls.id);   // talents can change in town between levels (NOTES 129)
    for (const [stat, val] of this.trainMods || []) this.stats[STAT[stat]] += val;
    for (const [stat, val] of Meta.jewelMods()) this.stats[STAT[stat]] += val; this.jp = Meta.jewelPerks(); this.jr = Meta.jewelRanks();   // rings and necklaces (NOTES 410)
    this.keyId = null;
    { const W = this.slot && this.slot.def >= 0 ? DATA.weapons[this.slot.def] : null; if (W) { for (const id of Meta.modsOn(W.name)) { for (const m of modStats(id, Meta.modLevel(id))) if (STAT[m[0]] !== undefined) this.stats[STAT[m[0]]] += m[1]; }
      { const K = perkOf(W); if (K && K.stats) for (const k in K.stats) if (STAT[k] !== undefined) this.stats[STAT[k]] += K.stats[k]; }   // (NOTES 568) a legendary gun's perk
      this.stats[STAT.Damage] += gunDamage(Meta.gunLevel(W.name));
      { const k = Meta.keyOn(W.name); this.keyId = k && !this.wield && !keyNote(k, W) ? k : null; if (this.keyId === 'k_through') { this.stats[STAT.Pierce] += 2; this.stats[STAT.Ricochet] += 1; }}   // (NOTES 260) its keystone
      for (const Hy of Meta.hybridsOf(W.name)) for (const id of [Hy.a, Hy.b]) {   /* (NOTES 313) every hybrid on it */ for (const m of modStats(id, Hy.lv)) if (STAT[m[0]] !== undefined) this.stats[STAT[m[0]]] += m[1]; } } }   // and its hybrid, both mods at the hybrid's level (NOTES 126)   // the gun in hand's weapon mods (mods.js, NOTES 114)
    for (const id of Meta.spellModsOn(this.cls.id)) { for (const m of modStats(id, Meta.modLevel(id))) if (STAT[m[0]] !== undefined) this.stats[STAT[m[0]]] += m[1]; }   // spell mods (NOTES 217)   // character mods (NOTES 117)
    this.stats[STAT.MaxHealth] += this.lvlHp || 0;   // the class's level: +5 max health a level past the first
    this.stats[STAT.MaxHealth] += this.killHP || 0;   // Trophy Rack: health earned by kills
    // the gun in your hands brings its own modifiers; `eff` is what procs read (your buffs plus this gun's)
    const eff = new Map(); for (const u of this.upgradeOrder) eff.set(u, this.upgradeStacks[u]);
    const packs = ((this.slot && this.slot.packs) || []).flat(), pressed = packs.map((u) => pressIndex(famOf(u).key));   // a pressed pair: both parts, and what each gains pressed
    for (const u of ((this.slot && this.slot.mods) || []).concat((this.slot && this.slot.tunes) || [], (this.slot && this.slot.cores) || [], packs, pressed)) {
      const U = DATA.upgrades[u]; for (const [stat, val] of U.mods) this.stats[STAT[stat]] += val;
      eff.set(u, (eff.get(u) || 0) + 1);
    }
    // (NOTES 437) Imbue: the gun has an element for a while, on most of its hits, and its elements hit harder
    if (this.imbue && this.imbue.el && !this.wield) { this.stats[STAT[ELEM_STAT[this.imbue.el]]] += IMBUE.chance * this.up('3', 'el'); this.stats[STAT.ElementDamage] += IMBUE.dmg + this.imbue.k - 1; if (this.imbue.el === 'ice') this.stats[STAT.BrittleCrit] += IMBUE.crit; }
    // element mods (NOTES 116): the element's on-hit effect, at the mod's chance scaled by this gun's fire rate
    this.modEl = {}; this.modEk = {};   // modEk: what the element is worth on every hit, before the chance is fitted to the gun's rate (NOTES 557)
    { const W = this.slot && this.slot.def >= 0 && !this.wield ? DATA.weapons[this.slot.def] : null;
      if (W) for (const k of ELEMENTS) { const c = this.stats[STAT[ELEM_STAT[k]]]; if (c > 0) { const u = elemIndex(k), c1 = c * (this.keyId === 'k_sat' ? 1.75 : 1); this.modEk[k] = c1; this.modEl[k] = Math.min(1, c1 * elemScale(W)); eff.set(u, (eff.get(u) || 0) + 1); } }
      this.weakCh = W ? Math.min(1, (this.stats[STAT.Weaken] || 0) * elemScale(W)) : 0; }   // Weaken (NOTES 164): its chance, scaled by fire rate like the elements
    if (this.game.vm) { const els = Object.keys(this.modEl); if (this.game.descent && this.slot && this.slot.tunes && !this.wield) for (const u of this.slot.tunes) { const E = elemOf(u); if (E && !els.includes(E.key)) els.push(E.key); } this.game.vm.elems = els; }   // the gun shows its element when it fires (viewmodel)
    for (const u of this.bladeCores || []) { const T = BLADE[DATA.upgrades[u].name]; if (T) for (const [k, v] of T[0]) this.stats[STAT[k]] += v; }
    this.eff = eff;
    // an ascended gun's temper: one strength traded for another (the Descent only)
    if (this.game.descent && this.slot && this.slot.def >= 0) { const T = temperOf(DATA.weapons[this.slot.def].name); for (const [k, v] of T.mods) this.stats[STAT[k]] += v; }
    // the gun's own leanings: the stats it favours count for more while it is in your hands
    { const sg = this.slot && this.slot.def >= 0 ? sigOf(DATA.weapons[this.slot.def]) : null; if (sg && sg.aff) for (const k in sg.aff) { const i = STAT[k]; if (i !== undefined && this.stats[i] > 0) this.stats[i] *= sg.aff[k]; } }
    this.statsDirty = true;
    // suit sets: 3 / 6 / 9 different upgrades of a suit
    const sc = { Iron: 0, Blood: 0, Gold: 0, Wind: 0 };
    this.upgradeStacks.forEach((n, u) => { if (n > 0) sc[DATA.upgrades[u].suit]++; });
    const tiers = {}; for (const k of SUITS) tiers[k] = Math.min(3, Math.floor(sc[k] / 3));
    this.stats[STAT.Damage] += 0.12 * tiers.Iron;
    this.stats[STAT.MaxHealth] += 30 * tiers.Blood; this.stats[STAT.HealthRegen] += tiers.Blood;
    this.stats[STAT.MoneyGain] += 0.2 * tiers.Gold;
    this.stats[STAT.MoveSpeed] += 0.07 * tiers.Wind; this.stats[STAT.DashCooldown] += 0.15 * tiers.Wind;
    if (this.suitTiers) for (const k of SUITS) if (tiers[k] > this.suitTiers[k]) { this.game.banner(`${k.toUpperCase()} SET ${'I'.repeat(tiers[k])}`, lin(1, 0.8, 0.2), 3); this.toast(`${SUIT_BONUS[k]} (x${tiers[k]})`, SUIT_HEX[k]); }
    this.suitCounts = sc; this.suitTiers = tiers;
    { const k = STAT.FireRate; if (this.stats[k] > 1) this.stats[k] = 1 + (this.stats[k] - 1) * 0.5; }   // (NOTES 258) past +100% fire rate, each further point counts half
    this.maxHealth = Math.max(30, Math.round((150 + this.stat('MaxHealth')) * mutHealth() * this.body.health));
    this.health = Math.min(this.health, this.maxHealth);
    this.dashCharges = Math.min(this.dashCharges ?? 1, this.maxDash());
    buildChanged(this);
  }
  addUpgrade(i) {
    const U = DATA.upgrades[i];
    if (this.upgradeStacks[i] >= U.stacks) return;
    if (this.upgradeStacks[i] === 0 && U.mods.some((m) => ACTIVE_STATS.includes(m[0])) && this.game.tip) this.game.tip('u_' + U.name, `${U.name}: ${U.desc}`);   // a buff that changes what your buttons do gets spelled out once
    if (this.upgradeStacks[i] === 0) this.upgradeOrder.push(i);
    this.upgradeStacks[i]++;
    const old = this.maxHealth;
    this.recompute();
    if (this.maxHealth > old) this.health += this.maxHealth - old;
    this.dashCharges = Math.min(this.maxDash(), this.dashCharges + 1);
    this.game.hud.gotUpgrade(i, this.upgradeStacks[i]);   // a card saying what it does
  }

  // ------------------------------------------------------------------ economy
  priceMult() { return this.game.priceMult(); }
  slotPrice() { return Math.round((750 + 250 * this.slotPulls) * this.priceMult() * (1 + 0.18 * Math.max(0, this.game.round - 1)) / 50) * 50; }   // dearer every round
  tonicPrice(i) { const T = TONICS[i]; return Math.round((T.base + T.step * this.tonicLevels[i]) * this.priceMult()); }
  addMoney(amount, mult) {
    if (amount <= 0 || this.game.descent) return;   // there is no money down there
    let a = amount;
    if (mult) { a *= mutMoney() * Math.max(0, 1 + this.stat('MoneyGain')); if (this.game.doublePoints > 0) a *= 2; }
    this.money += Math.max(1, Math.round(a));
    Meta.bump('moneyEarned', Math.max(1, Math.round(a)));
  }
  spend(amount) {
    if (this.game.descent) return true;   // nothing in the Descent is bought
    amount = cost10(amount);
    if (amount < 0 || this.money < amount) { this.toast(`Not enough money  ($${cash(amount)} needed)`, '#ff5a4d'); this.play('S_Deny', 0.6); return false; }
    this.money -= amount;
    if (amount > 0) this.play('S_Buy', 0.6, 1, 0.05);
    if (this.S.SpendNova && amount > 0) {   // Gold Fever: money spent comes back as a blast, once for every $1,000
      this.spentAcc = (this.spentAcc || 0) + amount;
      if (this.spentAcc >= 10000) { this.spentAcc %= 10000; this.shockAround(650, this.power() * this.S.SpendNova, lin(1, 0.82, 0.25), 650); this.game.fx.coins(this.pos, 8); this.play('S_Cash', 0.8, 0.8); }
    }
    return true;
  }
  addLuck() {}   // the luck mechanic was removed; old code paths that grant it now do nothing

  collectPickup(type, amount) {
    if (this.procDepth < 2) this.runProcs('OnPickup', null, this.pos, 0, 1);
    if (type === 'Clover') this.addLuck(1);
    else if (type === 'MoneyBag') { this.addMoney(amount, true); this.toast(`Money bag  +$${cash(amount)}`, '#ffd23a'); this.play('S_Cash', 0.8); }
    else if (type === 'Tonic') this.gainTonic(amount);
    else if (type === 'Buff' && isCore(amount)) { this.gainCore(amount); this.play('S_Part', 0.9); return; }
    else if (type === 'Buff') { if (this.upgradeStacks[amount] >= DATA.upgrades[amount].stacks) { const u = rollBuff(rarityIndex(DATA.upgrades[amount].rarity), this.upgradeStacks, this.cls.id); if (u >= 0) this.addUpgrade(u); else { this.addMoney(500, true); this.toast('Nothing left to learn  +$50', '#ffd23a'); } } else this.addUpgrade(amount); this.play('S_Upgrade', 0.9); this.game.fx.flash(this.pos, lin(1, 0.9, 0.5), 90, 0.3, true); }
    else if (type === 'Grenade') { amount = this.classGrenade(amount); const N = GRENADES[amount]; if (this.grenades.length >= this.grenadeMax()) this.grenades.shift(); this.grenades.push(amount); this.play('S_MagIn', 0.8, 0.8); }   // no words: the HUD's grenade line shows it (NOTES 143)
    else if (type === 'Ammo') { for (const S of this.weapons) if (S.def >= 0) S.reserve = Math.min(this.reserveSize(S), S.reserve + Math.max(this.magSize(S), Math.ceil(this.reserveSize(S) / 12))); this.toast('+1 magazine', '#7fb4ff'); this.play('S_MagIn', 0.8, 1.2); }
    else { this.play('S_PowerUp', 0.9); this.game.activatePowerup(type); }
  }
  onRoundStarted(r, quiet = false) {
    this.lastRound = r;
    { const rv = Math.round(this.stat('Revives')); if (rv <= 0) this.revives = 0; else if (this.reviveRound === undefined || r - this.reviveRound >= 3) this.revives = rv; }   // a spent revive takes three rounds to come back
    this.periodic.fill(0.5); this.candleT = 0;
    this.runProcs('OnRoundStart', null, this.pos, 0, 1);
    if (!quiet) this.play('S_RoundStart', 0.8);
  }
  // quiet: a stretch of a Descent room handing on to the next, mid-fight (no fanfare)
  onRoundEnded(_r, quiet = false) {
    if (!quiet) this.play('S_RoundEnd', 0.8);
    Meta.roundCleared(this.game.round, this.game.map.id, this.cls.id, difficulty()); Meta.dailyRound(this.game.round, false);
    if (this.S.RoundMoney) { this.addMoney(this.S.RoundMoney, false); this.toast(`Round bonus  +$${cash(this.S.RoundMoney)}`, '#ffd24d'); }
    const rate = this.stat('Interest');
    if (rate > 0) { const pay = Math.min(Math.round(this.money * rate), 2000); if (pay > 0) { this.money += pay; this.toast(`Interest  +$${cash(pay)}`, '#ffd24d'); } }
  }
  onCasinoOpened() { this.slotPulls = Math.max(0, this.slotPulls - 2); this.pawnRerolls = 0; this.rollPawn(); }   // each round: fresh stock, slot price eases back
  rollPawn() {
    this.pawnOffers = [];
    for (let i = 0; i < 4; i++) for (let t = 0; t < 20; t++) {
      const u = rollUpgradeOfRarity(rollRarity(this.luck, 1.1), this.upgradeStacks);
      if (u >= 0 && !this.pawnOffers.includes(u)) { this.pawnOffers.push(u); break; }
    }
    // the fourth shelf sometimes holds a melee weapon
    if (Math.random() < 0.6) this.pawnOffers[3] = MELEE_CODE + rollMelee(rollRarity(this.luck, 1.2), this.meleeDef);
    if (this.menu && this.menu.type === 'Pawn') this.menu.offers = this.pawnOffers;
  }

  // ------------------------------------------------------------------ per-frame
  update(dt, In) {
    this.stillT = Math.hypot(this.vel.x, this.vel.z) < 60 && this.grounded ? (this.stillT || 0) + dt : 0;   // (NOTES 264) Planted
    this.input = In;
    const G = this.game;
    // Mercury Sandals: at a full run you go through a crowd like a train
    if (this.S.Trample && !this.dead && this.grounded && Math.hypot(this.vel.x, this.vel.z) > 900) {
      const dirv = safeN2(this.vel);
      for (const E of G.enemies) {
        if (E.dead || E.emerging || E.burrowed || E.isBoss || G.time - (E.trampleAt || -9) < 1) continue;
        const d = flat(E.pos.clone().sub(this.pos));
        if (d.length() > 115 + E.radius || Math.abs(E.pos.y - this.pos.y) > 170 || d.dot(dirv) < 0) continue;
        E.trampleAt = G.time;
        const side = this.right().multiplyScalar(d.dot(this.right()) >= 0 ? 1 : -1);
        this.procDepth++; this.dealDamage(E, this.power() * this.S.Trample, E.pos, dirv, false, 0, true, 0, 0, 0, 0, [0.8, 0.95, 1]); this.procDepth--;
        if (!E.dead) { E.applyKnock(dirv.clone().multiplyScalar(520).addScaledVector(side, 420).add(V3(0, 300, 0))); this.stun(E, 0.6); }
        G.fx.dust(V3(E.pos.x, E.pos.y - 60, E.pos.z), lin(0.6, 0.55, 0.45), 50); G.fx.flash(E.pos, [0.8, 0.95, 1], 40, 0.1, false);
        this.play('S_HitFlesh2', 0.7, 0.8, 0.08); this.addShake(0.3);
      }
    }
    if (this.benchJob && this.benchJob.t > 0) { this.benchJob.t -= dt; if (this.benchJob.t <= 0) { this.toast('Workbench upgrade ready  -  claim it at the bench', '#ff8cff'); this.play('S_Upgrade', 0.5, 1.3); } }
    if (this.dead) {
      if (this.downed) this.bodyFall(dt);
      this.updateCamera(dt);
      return;
    }
    this.sinceDamage += dt; if (this.sinceDash !== undefined) this.sinceDash += dt;
    if (this.streakT > 0) { this.streakT -= dt; if (this.streakT <= 0) this.streak = 0; }
    if (this.dashGuardT > 0) this.dashGuardT -= dt;
    if (this.headCritT > 0) this.headCritT -= dt;
    // the Shield mod (NOTES 150): kills build it (onEnemyKilled), up to the mod's amount; a second and a half without a kill
    // and it fades, a third of the top a second. Its share of the overshield is kShield; what a hit took off comes off it too.
    if (this.kShield > 0) { this.kShield = Math.min(this.kShield, this.overshield); if (this.game.time - (this.kshT || 0) > 1.0) { const d = Math.min(this.kShield, (this.S.ShieldRegen || this.kShield) * 0.33 * dt); this.kShield -= d; this.overshield = Math.max(0, this.overshield - d); } }
    this.hurtFlash = Math.max(0, this.hurtFlash - dt * 1.5);
    this.invuln = Math.max(0, this.invuln - dt); this.safeT = Math.min(Math.max(0, (this.safeT || 0) - dt), this.invuln);
    this.hitMarker = Math.max(0, this.hitMarker - dt);
    this.hasteT = Math.max(0, this.hasteT - dt); if (this.hasteT <= 0) this.haste = 0;
    this.rageT = Math.max(0, this.rageT - dt); if (this.rageT <= 0) this.rage = 0;
    buildTick(this, dt);
    this.tickMomentum(dt);
    this.krT = Math.max(0, (this.krT || 0) - dt); this.ktT = Math.max(0, (this.ktT || 0) - dt);
    if (this.S.SlideLaunch && this.sliding && (this.slT = (this.slT || 0) - dt) <= 0) {   // Slide Grease: slide into them and they go up
      let hit = 0; for (const E of this.game.enemies) if (!E.dead && !E.isBoss && E.pos.distanceTo(this.pos) < 190 + E.radius) { hit++; E.launch(V3(this.vel.x * 0.4, 760, this.vel.z * 0.4)); this.stun(E, 0.9); this.procDepth++; this.dealDamage(E, this.power() * 0.4 * this.S.SlideLaunch, E.pos, V3(0, 1, 0), false, 0, true); this.procDepth--; }
      if (hit) { this.slT = 0.3; const f = V3(this.pos.x, this.pos.y - 85, this.pos.z); this.game.fx.ring(f, 220, [0.9, 0.95, 1], 0.25); this.game.fx.dust(f, lin(0.5, 0.45, 0.4), 120); this.play('S_Stomp', 0.5, 1.5, 0.05); }
    }
    this.slowT = Math.max(0, this.slowT - dt);
    // Healing in a fight (kills, lifesteal, leech, procs) all draws on one budget that refills at 2.2% of max health a
    // second and holds 6%. It used to be 8 a second flat, which a horde of a hundred filled without you noticing.
    this.healBucket = Math.min(Math.max(8, this.maxHealth * 0.06), this.healBucket + this.maxHealth * 0.022 * dt);
    this.shieldBucket = Math.min(6, (this.shieldBucket === undefined ? 6 : this.shieldBucket) + 2 * dt);   // combatShield's budget
    const regen = Math.min(6, this.stat('HealthRegen')) + (this.nearTurret ? 4 * this.stat('TurretAura') : 0);   // regen in a fight tops out at 6 a second
    if (regen >= 0) this.health = Math.min(this.maxHealth, this.health + (regen + (this.sinceDamage > 5 ? 25 : 0)) * dt);
    // input edges
    const menu = this.inMenu();
    this.inFwd = menu ? 0 : In.fwd; this.inRight = menu ? 0 : In.right;
    this.sprintHeld = In.sprint;
    // (NOTES 483) Dual Wield: a button for each hand. Left fires the gun in your left hand (the other one), right the one in your right; nobody aims
    const dual = (this.dualOn = !!(this.spells && this.spells.on('dual')) && !this.wield && !this.chop && this.offIdx() >= 0), both = !!In.both;
    this.aiming = In.aim && !menu && !dual && !this.held;
    if (dual) { const H = [[In.aim, this.aimWas, this.slot], [In.fire, this.offHeld, this.weapons[this.offIdx()]]]; this.aimWas = In.aim; if (!menu) for (const [now, was, S1] of H) { const W1 = was && !now && S1 && S1.def >= 0 ? DATA.weapons[S1.def] : null, sg1 = W1 && sigOf(W1); if (sg1 && sg1.aimKey) sg1.aimKey(this, S1, W1, sigState(S1)); } }   // (what a right click does for Dynamite Dan, letting go of his button does)
    else { const aimEdge = In.aim && !this.aimWas; this.aimWas = In.aim;   // a gun whose right click is its own (Dynamite Dan: set them off), and so never aims
      const S0 = this.slot, W0 = S0 && S0.def >= 0 && !this.wield ? DATA.weapons[S0.def] : null, sg0 = W0 && sigOf(W0);
      if (sg0 && sg0.aimKey) { this.aiming = false; if (aimEdge && !menu) sg0.aimKey(this, S0, W0, sigState(S0)); } }
    // down the sights: a swish and a tick as the gun comes up to the cheek, a softer one as it drops, and the view
    // settles onto the sights (a small dip, and a zoom that goes a touch past and eases back)
    { const on = this.aiming && !this.wield && !this.dead && this.slot.def >= 0 && !this.reloading;
      if (on !== !!this.adsOn) { this.adsOn = on; if (on) { this.play('S_AimIn', 0.7, 1, 0.04); this.addKick(-0.16, 0); this.adsPunch = 1; this.game.vm.aimSettle(); } else this.play('S_AimOut', 0.5, 1, 0.04); } }
    if (!menu) this.look(In.lookX, In.lookY);
    if (In.jump) this.onJump();
    if (In.slide) this.onSlidePressed();
    if (In.slideUp) this.onSlideReleased();
    if (In.dash && !menu) this.doDash();
    // (NOTES 306, 544) hold Q: the class's ability, or its blast where it has none. The older classes had a blast on Z as well: gone
    const fxRec = this.fxRecOn();   // (NOTES 336) what the abilities below draw goes to co-op partners too
    if (In.reload && !menu && !this.wield && !this.held) { if (this.reloading && this.stat('ActiveReload') > 0) this.activeReload(); else this.startReload(); }
    if (In.interact) this.interact();
    if (In.melee && !menu) { if (FEAT.melee) this.meleeBuffer = 0.3; else if (this.cls.ability) this.useAbility(); else this.castMelee(); }   // hold Q: the class's melee spell (NOTES 131), or its ability (NOTES 306)
    if (In.quick && !menu) this.quickMelee();   // V: the class's quick melee (NOTES 151)
    if (this.flowWin > 0) this.flowWin -= dt;
    if (this.flowT > 0) { this.flowT -= dt; if (this.flowT <= 0) this.flow = 0; }
    if (!this.wield) this.meleeCharge = 0;
    if (In.wield && !menu) this.setWield(!this.wield);
    if (this.wield) {
      if (!menu && In.firePressed) this.meleeBuffer = 0.3; if (!menu && In.fire) this.meleeBuffer = Math.max(this.meleeBuffer || 0, 0.1);          // hold fire to keep swinging
      // Flow: press (not hold) fire in the instant after a swing lands and the chain speeds up and hits harder, up to four
      // stacks. Holding the button still swings, it just never builds any.
      if (!menu && In.firePressed && this.flowWin > 0) { this.flowWin = 0; this.flow = Math.min(4, (this.flow || 0) + 1); this.flowT = 3; this.play('S_UIMove', 0.7, 0.9 + this.flow * 0.15); }
      // Aim: wind up a heavy blow. The longer it is held (up to 0.8s) the harder it lands; a full wind-up launches and stuns.
      if (!menu && In.aim) { const c0 = this.meleeCharge || 0; this.meleeCharge = Math.min(1, c0 + dt / 0.8); if (c0 < 1 && this.meleeCharge >= 1) { this.play('S_Rack', 0.8, 1.5); this.game.fx.flash(this.eye().add(this.forward().multiplyScalar(90)), lin(1, 0.85, 0.4), 30, 0.2, true); } }
      else if (this.meleeCharge > 0) { this.meleeRelease = this.meleeCharge; this.meleeReleaseT = 0.3; this.meleeCharge = 0; }
      if (this.meleeReleaseT > 0) { this.meleeReleaseT -= dt; if (this.meleeCd <= 0 && this.meleeHitT < 0) { this.meleeReleaseT = 0; this.meleeSwing(true, this.meleeRelease); } }
      this.aiming = false;
    }
    if (In.grenade && !menu) this.throwGrenade();
    if (In.mutate && !menu && INFECTION) this.openMutation();
    this.tickMutation(dt);
    this.tickGrenades(dt);
    if (this.spells) this.spells.tick(dt);
    this.tickAbility(dt);
    this.fxRecOff(fxRec, dt);
    if (this.leapN) { this.leapTop = Math.max(this.leapTop ?? this.pos.y, this.pos.y); if (this.grounded && this.game.time - this.leapAt > 0.12) this.leapLand(); } if (this.grounded && this.rjAir) { this.rjAir = false; this.rjShots = 0; }   // (NOTES 358) Boomtown: the 2 rockets in the air come back the moment you touch the ground
    if (this.game.descent && this.game.descent.level && !(this.game.village && this.game.village.on)) { if (!this.gunAsk) { this.gunAsk = true; if (!this.game.range) this.gunReady(); } let sg = ''; for (const S of this.weapons) sg += S.def + ','; if (sg !== this.gunSig) { this.gunSig = sg; this.handsReady(); } }   /* (NOTES 590) whenever the guns he carries are others than before: it was once, and in co-op that was before the second gun was there. The first swap then stood still for up to 0.4 s, while the hands on that gun were carved */   // the first moment of a level
    if (this.gunLate && (this.game.enemies.length < 3 || this.game.descent && this.game.descent.cleared)) { this.gunLate = false; if (!this.game.range) this.gunReady(); }   // (NOTES 542) a new gun can drop from here on: its model is made when it is quiet, not in the middle of a fight
    this.tickMelee(dt, menu);
    if (In.back) { if (menu) this.closeMenu(); else this.showInventory = !this.showInventory; }
    if (In.next) this.cycleWeapon(1);
    if (In.prev) this.cycleWeapon(-1);
    if (In.gun1) this.pickGun(0); else if (In.gun2) this.pickGun(1); else if (In.gun3) this.pickGun(2);
    for (let i = 0; i < 4; i++) if (In.choice[i]) this.handleChoice(i);
    if (dual ? In.aimPressed || (both && In.firePressed) : In.firePressed) this.fireConsumed = false; if (dual && In.firePressed) this.offFresh = true; this.offHeld = dual && In.fire && !this.held;
    this.chopFire = !!this.chop && In.fire && !this.inMenu(); this.fireHeld = (dual ? In.aim || both : In.fire) && !this.wield && !this.chop && !this.held;   // riding the gunship (NOTES 223): fire is its gun, not yours
    this.heldFire = !!this.held && !this.chop && In.fire && !this.inMenu();   // (NOTES 515) something of the level's in your hands instead of the gun (satchel.js): it asks for this itself

    this.tickMobility(dt);
    this.tickCombat(dt);
    this.tickProcs(dt);
    sigTick(this, dt);
    this.tickMenu(dt);
    this.updateFocus();
    this.settleAim(dt); this.updateCamera(dt);
    this.killPulse = Math.max(0, this.killPulse - dt * 3);
    this.crossKick = interpTo(this.crossKick, 0, dt, 10);
    for (const d of this.damageInd) d.t -= dt;
    this.damageInd = this.damageInd.filter((d) => d.t > 0);
  }

  look(dx, dy) {
    // dx, dy are degrees (dy > 0 = look down)
    const k = this.aiming ? 0.6 : 1;
    { const R = this.rcl; if (R) { const p = dy * k, y = -dx * k; if (p > 0 && R.p > 0) R.p = Math.max(0, R.p - p); if (R.y * y < 0) R.y = Math.abs(y) >= Math.abs(R.y) ? 0 : R.y + y; } }   // (NOTES 411) climb you pull down yourself is not given back a second time
    this.yaw -= dx * k * D2R;
    this.pitch = clamp(this.pitch - dy * k * D2R, -89 * D2R, 89 * D2R);
    this.lookDelta.x += dx * k / 2.5; this.lookDelta.y += dy * k / 2.5;
  }
  // (NOTES 411) the climb of the shots comes off the aim again: a little while the trigger is held, quickly once it is not
  settleAim(dt) {
    const R = this.rcl; if (!R || (Math.abs(R.p) < 0.004 && Math.abs(R.y) < 0.004)) return; const W = this.slot && this.slot.def >= 0 ? this.W : null, gap = this.game.time - (this.lastShotT || -9), held = gap < Math.min(0.16, W ? 0.8 / Math.max(1, W.rate) : 0.1);
    const q = 1 - Math.exp(-(held ? 1.6 : R.b || 10) * dt), p = R.p * q, y = R.y * q; R.p -= p; R.y -= y; this.addPitch(-p); this.addYaw(-y);
  }
  addPitch(deg) { this.pitch = clamp(this.pitch + deg * D2R, -89 * D2R, 89 * D2R); }
  addYaw(deg) { this.yaw -= deg * D2R; }
  // Shake does not stack up: everything asking for it in the same step counts once, at the strongest ask, and the
  // nearer the cap it already is the less a new ask adds. (Before this, a fast gun with explosive or chaining parts
  // asked many times a step, and with hit-stop slowing the decay it climbed to the cap and stayed there.)
  addShake(a) {
    const v = Math.max(0, a) * 0.5, id = this.game.stepN || 0, CAP = 1.2;
    if (this.shakeId === id) { if (v <= this.shakeAsk) return; const d = v - this.shakeAsk; this.shakeAsk = v; this.shake = Math.min(CAP, this.shake + d * (1 - this.shake / CAP * 0.6)); return; }
    this.shakeId = id; this.shakeAsk = v; this.shake = Math.min(CAP, this.shake + v * (1 - this.shake / CAP * 0.6));
  }
  addKick(p, y) { this.camKickVel.x = clamp(this.camKickVel.x + p * 22, -70, 70); this.camKickVel.y = clamp(this.camKickVel.y + y * 22, -70, 70); }
  inputDir() {
    if (this.chop) return V3(0, 0, 0);   // you are up in the gunship; your body stays put (NOTES 223)
    const d = this.forward().multiplyScalar(this.inFwd).add(this.right().multiplyScalar(this.inRight));
    if (d.length() > 1) d.normalize();
    return d;
  }
  launch(v, xy, z) {
    if (xy) { this.vel.x = v.x; this.vel.z = v.z; } else { this.vel.x += v.x; this.vel.z += v.z; }
    if (z) this.vel.y = v.y; else this.vel.y += v.y;
    if (v.y > 0 || z) { this.grounded = false; this.launchedT = 0.08; }
  }

  // ------------------------------------------------------------------ movement
  updateMoveSpeed() {
    if (this.sliding) return;
    let s = WalkSpeed * this.body.speed * (1 + Math.min(1, this.stat('MoveSpeed')) + (this.krT > 0 ? (this.krN || 0) * this.S.KillRush : 0) + this.haste + (this.game.descent && this.game.descent.rule ? this.game.descent.rule.hasteK() : 0) + (this.wield ? 0.08 : 0)) * (this.meleeCharge > 0 ? 0.7 : 1); { const sg = this.slot && this.slot.def >= 0 && !this.wield ? sigOf(this.W) : null; if (sg && sg.speed) s *= sg.speed(this, this.slot, this.W, sigState(this.slot)); }   // (NOTES 568) a perk that makes you run faster
    if (this.sprintHeld && this.inFwd > 0.1 && !this.aiming) s *= SprintMult;
    if (this.aiming) s *= 0.7;
    s *= this.game.mech.slow(this);   // wading
    if (this.slowT > 0) s *= 1 - this.slowAmt;
    this.maxWalk = Math.max(150, s);
    this.airControl = clamp(0.85 + this.stat('AirControl'), 0, 1.6);
  }

  // UE CharacterMovement-style velocity integration
  integrate(dt) {
    const G = this.game; if (G.carry && G.carry(this, dt)) { G.guard.has = false; return; }   // (NOTES 458) something has hold of you: an owl, a line you are riding (rules_bough.js)
    const accelDir = (this.wallRunning || this.dashT > 0 || this.grappling || this.inMenu()) ? V3(0, 0, 0) : this.inputDir();
    if (this.sliding) { accelDir.copy(this.forward().multiplyScalar(this.inFwd).add(this.right().multiplyScalar(this.inRight * 0.35))); if (accelDir.length() > 1) accelDir.normalize(); }
    const hv = flat(this.vel);
    if (this.dashT <= 0 && !this.grappling && !this.wallRunning) {
      if (this.grounded && this.launchedT <= 0) {
        const friction = this.sliding ? 0.3 : 11, braking = this.sliding ? 300 : 2800;
        const maxSpeed = this.maxWalk;
        const zeroAcc = accelDir.lengthSq() < 1e-6;
        const overMax = hv.length() > maxSpeed * 1.01;
        const old = hv.clone();
        if (zeroAcc || overMax) {
          // braking (sub-stepped)
          let t = dt;
          const fr = friction * 2;
          while (t > 1e-5) {
            const st = Math.min(t, 1 / 33);
            t -= st;
            const prev = hv.clone();
            const rev = hv.lengthSq() > 0 ? hv.clone().normalize().multiplyScalar(-braking) : V3(0, 0, 0);
            hv.addScaledVector(hv.clone().multiplyScalar(-fr).add(rev), st);
            if (hv.dot(prev) <= 0) { hv.set(0, 0, 0); break; }
          }
          if (overMax && hv.length() < maxSpeed && accelDir.dot(old) > 0) hv.copy(old).setLength(maxSpeed);
        } else {
          const sz = hv.length();
          hv.sub(hv.clone().sub(accelDir.clone().multiplyScalar(sz)).multiplyScalar(Math.min(dt * friction, 1)));
        }
        if (!zeroAcc) {
          const maxIn = hv.length() > maxSpeed ? hv.length() : maxSpeed;
          hv.addScaledVector(accelDir, 5600 * dt);
          if (hv.length() > maxIn) hv.setLength(maxIn);
        }
      } else if (accelDir.lengthSq() > 1e-6) {
        // air control: no lateral friction, accel scaled by AirControl, capped at max(maxWalk, current)
        const maxIn = Math.max(this.maxWalk, hv.length());
        const boost = hv.length() < 25 ? 1.5 : 1;
        hv.addScaledVector(accelDir, 3200 * this.airControl * boost * dt);
        if (hv.length() > maxIn) hv.setLength(maxIn);
      }
      this.vel.x = hv.x; this.vel.z = hv.z;
    }
    // gravity
    if (!this.grounded || this.launchedT > 0) this.vel.y -= 980 * this.gravityScale * dt;
    else this.vel.y = Math.min(this.vel.y, -40);
    if (this.spells && this.spells.lift) { const L = this.spells.lift; this.vel.y = (L.y - this.pos.y) * 5 + Math.sin(this.game.time * 3) * 18; this.grounded = false; }   // Wild Magic: held up in the air
    if (G.air) G.air(this, dt);   // (NOTES 509) a wing of your own (gale.js)
    // Buzzard Feather: hold jump on the way down to spread your coat and glide
    this.gliding = !!(this.S.Glide && !this.grounded && this.input && this.input.jumpHeld && this.vel.y < -240 && this.dashT <= 0 && !this.grappling && !this.wallRunning && this.timeSinceJump > 0.25);
    if (this.gliding) {
      this.vel.y += (-240 - this.vel.y) * Math.min(1, 9 * dt);
      this.glideFx = (this.glideFx || 0) - dt;
      if (this.glideFx <= 0) { this.glideFx = 0.09; const s = this.right().multiplyScalar(Math.random() < 0.5 ? 70 : -70); G.fx.puff(V3(this.pos.x, this.pos.y - 40, this.pos.z).add(s), [0.93, 0.96, 1], 34, 0.3, V3(0, 120, 0)); }
      if (!this.wasGliding) this.play('S_Dash', 0.3, 0.6, 0.05);
    }
    this.wasGliding = this.gliding;
    this.vel.y = Math.max(this.vel.y, -4000);
    if (this.launchedT > 0) this.launchedT -= dt;
    // collide
    const wasG = this.grounded;
    const gx0 = this.pos.x, gz0 = this.pos.z, gvx = this.vel.x, gvy = this.vel.y, gvz = this.vel.z;
    // (NOTES 290) small objects and ledges do not stop you: you step up 64 (was 50), and also off a hop or a drop (not on the way up a jump)
    const r = G.phys.moveCapsule(this.pos, this.vel, dt, RADIUS, HALF, { stepHeight: 64, wasGrounded: (wasG || (this.vel.y <= 80 && this.timeSinceJump > 0.15)) && this.launchedT <= 0 });
    if (G.fence) G.fence(this);   // (NOTES 458) a rail
    if (r.walls.length && !r.grounded) { this.wallTouchT = G.time; this.wallTouchN = r.walls[0].clone(); this.wallTouchN.y = 0; if (this.wallTouchN.lengthSq() > 1e-4) this.wallTouchN.normalize(); else this.wallTouchN = null; }   // (NOTES 290) for a kick off the wall
    // under a roof (the mine): nobody jumps, grapples or wall-runs out through the ceiling
    if (G.map.ceil) { const cz = G.map.ceil(this.pos.x, this.pos.z); if (cz !== null && this.pos.y > cz - HALF - 6) { this.pos.y = cz - HALF - 6; if (this.vel.y > 0) this.vel.y = 0; } }
    let grounded = r.grounded && this.vel.y <= 1 && this.launchedT <= 0;
    // (NOTES 209) walking UP a slope the collision turns your speed along it, so vel.y is above zero and you were counted
    // as in the air the whole way up: air control, and a long coast when you let go. On a walkable slope, not having just
    // jumped, a rise no faster than the slope accounts for is still standing on it.
    // (NOTES 450) and on the faintest of slopes: a rise of one in a hundred still turned a run into 5 a second upward, which
    // counted as in the air, so on the new maps' ground you skated wherever it was not dead flat
    if (!grounded && r.grounded && this.launchedT <= 0 && this.timeSinceJump > 0.2 && r.groundNormal.y > 0.66) {
      const hs = Math.hypot(gvx, gvz), rise = hs * Math.sqrt(1 - r.groundNormal.y * r.groundNormal.y) / r.groundNormal.y;
      if (this.vel.y <= rise + 30 || (wasG && gvy <= 0)) { grounded = true; this.vel.y = 0; }   // (NOTES 450) you were standing and not going up: whatever rise there is came from the ground itself, also over a crease between two slopes
    }
    if (grounded) this.groundNormal.copy(r.groundNormal);
    // (NOTES 457) deep water carries you: you go in to the chest and no further, and move as you do on land (flood.js; G.wade gives where your feet then are, or null)
    this.afloat = false; if (G.wade) { const w = G.wade(this.pos.x, this.pos.z); if (w !== null && this.pos.y - HALF < w + 2) { this.afloat = true; this.pos.y = Math.max(this.pos.y, w + HALF); if (this.vel.y <= 0) { this.vel.y = 0; grounded = true; this.groundNormal.set(0, 1, 0); } } }
    if (!grounded && wasG && this.vel.y <= 0 && this.launchedT <= 0 && this.dashT <= 0) {
      const h = G.phys.raycastDown(V3(this.pos.x, this.pos.y - HALF + 10, this.pos.z), 55, true);
      if (h && h.normal.y > 0.6) { this.pos.y = h.point.y + HALF + 0.5; grounded = true; }
    }
    // (NOTES 209) a gentle slope (the village bridge, a ramp) is ground like any other: the capsule used to be pushed out
    // along the slope's normal each frame, so you drifted downhill standing still and crept going up. Walking on one now
    // puts you where flat ground would have, set down on the surface. Not while sliding, dashing or against a wall.
    // (NOTES 450) real ground (terrain.js) is walked like this up to 48 degrees, props only while they are gentle
    const Tr = G.terr;
    if (grounded && wasG && this.timeSinceJump > 0.2 && r.groundNormal.y < 0.99999 && r.groundNormal.y > (Tr && !this.sliding ? 0.66 : 0.9) && this.dashT <= 0 && !r.stepped) {   /* (NOTES 544) a slide too, on a gentle slope: over the town's bridge the edges between its stones took its speed away and could throw it back */
      const still = Math.hypot(gvx, gvz) < 4, wx = r.walls.length && !still ? this.pos.x : gx0 + gvx * dt, wz = r.walls.length && !still ? this.pos.z : gz0 + gvz * dt, h = r.walls.length && !(Tr && still) ? null : G.phys.raycastDown(V3(wx, this.pos.y - HALF + 60, wz), 130, true);
      if (h && (h.normal.y > 0.9 || (Tr && h.normal.y > 0.66 && Math.abs(h.point.y - Tr.H(wx, wz)) < 4))) { this.pos.x = wx; this.pos.z = wz; this.pos.y = h.point.y + HALF + 0.5; this.vel.x = gvx; this.vel.z = gvz; }
    }
    if (r.ceiling && this.vel.y > 0) this.vel.y = 0;
    if (!wasG && grounded) { this.grounded = true; this.onLanded(); }
    this.grounded = grounded;
    if (grounded && this.vel.y < 0) this.vel.y = 0;
    this.walls = r.walls;
    // safety: fell out of the world
    G.guard.step(this, dt);   // (NOTES 463) nothing that is drawn comes through your eyes
    // (NOTES 462) back to the last open ground you stood on. It used to be the town's own square, wherever you were: in a level that left you
    // twenty thousand paces from the fight, and the rest of the horde with nowhere to come up
    if (this.grounded && G.descent && (this.gridT = (this.gridT || 0) - dt) <= 0) { this.gridT = 0.4; const [cx, cy] = G.cellOf(this.pos.x, this.pos.z); if (G.navFree(cx, cy)) (this.safeAt || (this.safeAt = new THREE.Vector3())).copy(this.pos); }
    if (G.descent && G.descent.level && this.safeAt && !G.carry) { const A = G.descent.A(); this.outT = A && A.c && (Math.abs(this.pos.x - A.c[0]) > A.hx + 160 || Math.abs(this.pos.z - A.c[1]) > A.hy + 160) ? (this.outT || 0) + dt : 0; if (this.outT > 1.5) { const q = this.safeAt; this.outT = 0; this.pos.copy(Math.abs(q.x - A.c[0]) < A.hx + 100 && Math.abs(q.z - A.c[1]) < A.hy + 100 ? q : G.playerSpawn).add(V3(0, 30, 0)); this.vel.set(0, 0, 0); } }   // (NOTES 463) got out past the edge of a level: back to where you last stood in it
    // (NOTES 468) nor may anybody stand where the horde cannot get to him, well away from anywhere it can (the far bank of a lake): it would stop coming, and the level with it
    if (this.grounded && !G.carry && G.phase === 'Round' && G.descent && G.descent.level && !G.descent.isRaid() && !G.descent.cleared && (this.offC = (this.offC || 0) - dt) <= 0) { this.offC = 0.5; const Ru = G.descent.rule; let ok = !!(Ru && Ru.deep && Ru.deep(this.pos.x, this.pos.z)); if (!ok) { const at = this.safeAt || G.playerSpawn; ok = Math.hypot(this.pos.x - at.x, this.pos.z - at.z) < 600; for (let r = 0; r <= 600 && !ok; r += 100) for (let k = 0, n = Math.max(1, Math.round(r / 45)); k < n; k++) { const a = k / n * Math.PI * 2; if (G.descent.openAt(this.pos.x + Math.cos(a) * r, this.pos.z + Math.sin(a) * r)) { ok = true; break; } } } this.offT = ok ? 0 : (this.offT || 0) + 0.5; if (this.offT > 3) { this.offT = 0; this.pos.copy(this.safeAt || G.playerSpawn).add(V3(0, 30, 0)); this.vel.set(0, 0, 0); G.hud.toast('You can’t go that way.', '#ffd24d'); G.audio.play('S_Dash', 0.5, 0.8); } }
    if (this.pos.y < -3000) { const D = G.descent, A = D && D.level && D.A && D.A(), q = this.safeAt; if (A && A.c && q && Math.abs(q.x - A.c[0]) < A.hx + 400 && Math.abs(q.z - A.c[1]) < A.hy + 400) this.pos.copy(q).add(V3(0, 40, 0)); else this.pos.copy(G.playerSpawn).add(V3(0, 120, 0)); this.vel.set(0, 0, 0); }
  }

  tickMobility(dt) {
    const G = this.game;
    if (!this.grounded) this.lastFall = Math.max(0, -this.vel.y);
    this.timeSinceGrounded = this.grounded ? 0 : this.timeSinceGrounded + dt;
    this.timeSinceJump += dt;
    this.wallRunCd = Math.max(0, this.wallRunCd - dt);
    if (this.wallStam === undefined) this.wallStam = this.maxWallStam();
    this.groundT = this.grounded ? (this.groundT || 0) + dt : 0;
    if (this.groundT > 0.4) this.wallStam = Math.min(this.maxWallStam(), this.wallStam + dt * 1.5);
    this.mantleCd = Math.max(0, this.mantleCd - dt);
    this.slideCd = Math.max(0, this.slideCd - dt);
    this.slideDmgWindow = Math.max(0, this.slideDmgWindow - dt);
    this.padCd = Math.max(0, this.padCd - dt);
    this.grappleCd = Math.max(0, this.grappleCd - dt);
    if (this.dashCharges < this.maxDash()) { this.dashRecharge += dt; if (this.dashRecharge >= this.dashCooldown()) { this.dashRecharge = 0; this.dashCharges++; } } else this.dashRecharge = 0;
    this.updateMoveSpeed();

    if (this.dashT > 0) {
      this.dashT -= dt;
      this.vel.copy(this.dashDir).multiplyScalar(DashSpeed * this.body.dash);
      const dd = this.stat('DashDamage');
      if (dd > 0) {
        const struck = G.enemies.filter((E) => !E.dead && !this.dashHits.has(E) && E.pos.distanceTo(this.pos) < 170);
        for (const E of struck) { this.dashHits.add(E); this.dealDamage(E, dd * this.flatScale() + this.power() * 0.5, E.pos, this.dashDir, false, 1, true, 0, 0, 0, 0, lin(0.6, 0.9, 1)); }
      }
      if (this.dashT <= 0) { this.gravityScale = BaseGravity; this.vel.copy(this.dashDir).multiplyScalar(this.dashExit); }
      this.integrate(dt);
      return;
    }
    if (this.grappling) {
      this.grappleT += dt;
      const to = this.grapplePoint.clone().sub(this.pos);
      const want = to.clone().normalize().multiplyScalar(GrappleSpeed * this.up('1', 'pull')).add(this.inputDir().multiplyScalar(500));
      this.vel.lerp(want, Math.min(1, dt * 6));
      this.launchedT = 0.05;
      if (to.length() < 220 || this.grappleT > 2.6) this.endGrapple(false);
      this.integrate(dt);
      return;
    }
    if (this.sliding) {
      this.slideT -= dt;
      this.slideSpeed = interpTo(this.slideSpeed, WalkSpeed, dt, 1.6);
      this.maxWalk = this.slideSpeed;
      const sz = Math.hypot(this.vel.x, this.vel.z);
      if (sz > 10) {   // (NOTES 544) the speed is kept up only the way the slide goes. A bump could leave a little speed backward, and that was made into a full slide backward
        const f = safeN2(this.vel), D = this.slideDir || (this.slideDir = f.clone()); const k = f.dot(D); if (k < 0.1) { this.vel.x = this.vel.z = 0; this.slideT = 0; }
        else { if (k < 0.97) this.slideSpeed *= k; /* a wall takes the part of it that ran into the wall */ D.copy(f); if (sz < this.slideSpeed) { this.vel.x = f.x * this.slideSpeed; this.vel.z = f.z * this.slideSpeed; } } }
      // downhill boost
      if (this.grounded && this.groundNormal.y < 0.98) {
        const down = V3(this.groundNormal.x, 0, this.groundNormal.z);
        if (down.dot(this.vel) > 0) { this.slideSpeed = Math.min(2300, this.slideSpeed + 900 * dt); this.slideT = Math.max(this.slideT, 0.2); }
      }
      if (this.slideT <= 0 || !this.grounded || sz < 380) this.endSlide();
    }
    if (this.wallRunning) {
      this.wallLeft -= dt; this.wallStam = Math.max(0, this.wallStam - dt);
      if (this.wallStam <= 0) { this.wallLeft = 0; this.toast('Out of wall-run stamina', '#ff9a4d'); }
      const hit = G.phys.raycast(this.pos, this.wallNormal.clone().negate(), 90);
      const still = hit && Math.abs(hit.normal.y) < 0.3;
      const stalled = this.maxWallRun() - this.wallLeft > 0.25 && Math.hypot(this.vel.x, this.vel.z) < 250;
      // holding Space keeps the run going on its own, whatever way you look: turn round and shoot behind you
      const freeLook = !!(this.input && this.input.jumpHeld);
      if (!still || this.wallLeft <= 0 || this.grounded || (this.inFwd < 0.1 && !freeLook) || stalled) this.endWallRun();
      else {
        this.wallNormal.copy(hit.normal);
        let along = new THREE.Vector3().crossVectors(this.wallNormal, UP).normalize();
        if (along.dot(this.wallDir) < 0) along.negate();
        this.wallDir.copy(along);
        const speed = Math.max(Math.hypot(this.vel.x, this.vel.z), 950 * (1 + this.stat('MoveSpeed')));
        const vz = interpTo(this.vel.y, -140, dt, 1.8);
        this.vel.copy(along).multiplyScalar(Math.min(speed, 1700)).addScaledVector(this.wallNormal, -60);
        this.vel.y = vz;
        this.wallProc -= dt;
        if (this.wallProc <= 0) { this.wallProc = 0.5; this.runProcs('OnWallRun', null, this.pos, 0, 1); }
      }
    } else if (!this.grounded) {
      if (!this.tryMantle()) this.tryWallRun();
    }
    if (this.padCd <= 0) {
      const feet = V3(this.pos.x, this.pos.y - 90, this.pos.z);
      for (const pad of []) {
        if (Math.hypot(feet.x - pad.pos.x, feet.z - pad.pos.z) < pad.radius && Math.abs(feet.y - pad.pos.y) < 60) {
          this.padCd = 0.6;
          if (this.sliding) this.endSlide();
          this.launch(pad.launch, true, true);
          this.airJumps = this.maxAirJumps();
          G.fx.ring(pad.pos.clone().add(V3(0, 20, 0)), 150, lin(0.3, 0.85, 1), 0.35);
          this.play('S_JumpPad', 0.8);
          this.fovKick += 10;
          break;
        }
      }
    }
    if (this.slamming && !this.grounded) this.vel.y = Math.min(this.vel.y, -3200);
    this.integrate(dt);
  }

  onJump() {
    if (this.game.letGo && this.game.letGo(this)) return;   // (NOTES 458)
    if (this.dead || this.inMenu()) return;
    const jm = (1 + this.stat('JumpPower')) * Math.sqrt(this.body.jump);   // height goes with the square of the push
    if (this.grappling) { this.endGrapple(true); return; }
    if (this.wallRunning) {
      const v = this.wallNormal.clone().multiplyScalar(720).addScaledVector(this.wallDir, Math.max(Math.hypot(this.vel.x, this.vel.z) * 0.85, 700)).add(V3(0, 820 * jm, 0));
      this.endWallRun(); this.wallRunCd = 0.3;
      if (this.S.WallCrit) { this.headCritT = 2; this.wallCritFx = 2; this.play('S_Crit', 0.4, 1.5, 0.04); this.game.hud.floater(this.eye().add(this.forward().multiplyScalar(140)), 'CRIT READY', [1, 0.85, 0.2], 1); }
      this.launch(v, true, true);
      this.timeSinceJump = 0;
      this.play('S_AirJump', 0.7, 1.05, 0.05);
      this.fovKick += 4;
      this.runProcs('OnJump', null, this.pos, 0, 1);
      return;
    }
    if (this.grounded || this.timeSinceGrounded < 0.15) {
      if (this.sliding) this.endSlide();
      this.launch(V3(0, GroundJumpZ * jm, 0), false, true);
      this.timeSinceJump = 0; this.timeSinceGrounded = 1;
      this.play('S_Jump', 0.6, 1, 0.06);
      this.landDipVel += 60;
      this.runProcs('OnJump', null, this.pos, 0, 1);
      return;
    }
    // (NOTES 290) a jump off a wall you are touching costs no jump: a kick away from it and up
    if (this.wallTouchN && this.game.time - (this.wallTouchT || -9) < 0.25 && this.game.time > (this.wallKickT || 0)) {
      const n = this.wallTouchN, fl = flat(this.vel).multiplyScalar(0.5); this.wallKickT = this.game.time + 0.3; this.wallTouchN = null;
      // (NOTES 537) the first bounce since your feet were on something lifts you as an air jump does, the second a third as high, the third hardly, and then no more: one used to be able to go up any wall and out of the map
      this.wallHops = (this.wallHops || 0) + 1; const f = [1, 0.6, 0.3][this.wallHops - 1] || 0;
      this.launch(V3(fl.x + n.x * 640, f ? Math.max(this.vel.y, AirJumpZ * jm * 1.05 * f) : this.vel.y, fl.z + n.z * 640), true, true);
      this.timeSinceJump = 0; this.play('S_AirJump', 0.7, 1.1, 0.05); this.fovKick += 3;
      this.game.fx.puff(V3(this.pos.x - n.x * 40, this.pos.y - 20, this.pos.z - n.z * 40), [0.95, 0.96, 1], 60, 0.3);
      this.runProcs('OnJump', null, this.pos, 0, 1); return;
    }
    if (this.airJumps > 0) {
      this.airJumps--; this.slAir = true;
      const In = this.inputDir();
      let fl = flat(this.vel);
      if (In.lengthSq() > 1e-4) fl = In.normalize().multiplyScalar(Math.max(fl.length(), WalkSpeed * 0.9));
      this.launch(V3(fl.x, AirJumpZ * jm, fl.z), true, true);
      this.timeSinceJump = 0;
      const feet = V3(this.pos.x, this.pos.y - 90, this.pos.z);
      this.game.fx.ring(feet, 90, [0.95, 0.97, 1], 0.25);
      this.game.fx.puff(feet.add(V3(0, -5, 0)), [0.95, 0.96, 1], 70, 0.35);
      this.play('S_AirJump', 0.7, 1, 0.05);
      this.fovKick += 3; this.landDipVel += 80;
      this.runProcs('OnAirJump', null, this.pos, 0, 1);
    }
  }
  onLanded() {
    if (this.S.StaticLand && (this.slAir || this.game.time - (this.wrEnd || -9) < 1.5)) this.staticLanding();
    this.slAir = false;
    const fall = Math.max(Math.max(0, -this.vel.y), this.lastFall);
    const impact = clamp((fall - 300) / 1400, 0, 1);
    this.landDipVel -= 40 + impact * 260;
    this.game.vm.land(0.3 + impact);
    this.play('S_Land', 0.35 + impact * 0.6, 1, 0.06);
    if (impact > 0.5) { this.addShake(impact * 0.6); this.game.fx.dust(V3(this.pos.x, this.pos.y - 88, this.pos.z), lin(0.55, 0.48, 0.4), 50 + impact * 40); }
    this.airJumps = this.maxAirJumps(); this.wallHops = 0;
    if (this.wallRunning) this.endWallRun();
    if (this.slamming) this.slamImpact();
    // Spring Heels / Colossus: coming down hard sends out a shockwave. A plain hop lands at about 820.
    if (this.S.LandShock && fall > (this.S.Quake ? 500 : 1000) && this.game.time - (this.landShockAt || -9) > 0.5) {
      this.landShockAt = this.game.time;
      this.shockAround(this.S.Quake ? 520 : 380, this.power() * this.S.LandShock, this.S.Quake ? lin(1, 0.75, 0.4) : lin(0.85, 0.95, 1), this.S.Quake ? 700 : 520);
      if (this.S.Quake) { this.addShake(0.8); this.landDipVel -= 160; }
    }
    if (!this.sliding && this.input && this.input.slideHeld && Math.hypot(this.vel.x, this.vel.z) > 700 && this.slideCd <= 0) this.startSlide();
    this.lastFall = 0;
  }
  tryWallRun() {
    if (!FEAT.wallrun) return false;
    if (this.wallRunCd > 0 || this.timeSinceJump < 0.08 || this.inFwd < 0.3 || this.slamming || this.wallStam < 0.4) return false;
    if (Math.hypot(this.vel.x, this.vel.z) < 350 || this.vel.y < -900) return false;
    const G = this.game, R = this.right();
    for (const side of [-1, 1]) {
      const hit = G.phys.raycast(this.pos, R.clone().multiplyScalar(side), 95);
      if (hit && Math.abs(hit.normal.y) < 0.25) {
        if (G.phys.raycastDown(this.pos, 160)) return false;
        this.wallRunning = true; this.wallSide = side;
        this.play('S_Wallrun', 0.5, 1, 0.05);
        this.wallNormal.copy(hit.normal);
        this.wallDir.crossVectors(this.wallNormal, UP).normalize();
        if (this.wallDir.dot(this.vel) < 0) this.wallDir.negate();
        this.wallLeft = Math.min(this.maxWallRun(), this.wallStam); this.wallProc = 0;
        this.airJumps = this.maxAirJumps();
        this.gravityScale = 0;
        this.vel.y = Math.max(this.vel.y, 120);
        return true;
      }
    }
    return false;
  }
  endWallRun() { this.wrEnd = this.game.time; this.wallRunning = false; this.wallRunCd = Math.max(this.wallRunCd, 0.2); this.gravityScale = BaseGravity; }
  tryMantle() {
    if (this.mantleCd > 0 || this.inFwd < 0.3 || this.slamming || this.grappling) return false;
    const G = this.game, fwd = this.forward();
    const chest = this.pos.clone().add(V3(0, 30, 0));
    const wall = G.phys.raycast(chest, fwd, 95);
    if (!wall || Math.abs(wall.normal.y) > 0.3) return false;
    const feetY = this.pos.y - 90;
    const over = wall.point.clone().addScaledVector(wall.normal, -45);
    const top = G.phys.raycastDown(V3(over.x, feetY + 300, over.z), 305);
    if (!top || top.normal.y < 0.7 || top.distance < 1) return false;
    const H = top.point.y - feetY;
    if (H < 45 || H > 280) return false;
    if (G.phys.overlapsCapsule(top.point.clone().add(V3(0, 100, 0)), 30, 85)) return false;
    this.mantleCd = 0.45;
    const vz = Math.sqrt(2 * 980 * BaseGravity * (H + 50));
    this.launch(wall.normal.clone().multiplyScalar(-380).add(V3(0, vz, 0)), true, true);
    this.game.vm.jolt(0.8);
    this.play('S_Step' + randInt(0, 3), 0.6);
    this.runProcs('OnMantle', null, this.pos, 0, 1);
    return true;
  }
  onSlidePressed() {
    if (this.dead || this.inMenu()) return;
    if (!this.grounded && !this.wallRunning && !this.grappling && this.timeSinceGrounded > 0.2) { this.doSlam(); return; }
    if (this.grounded && !this.sliding && this.slideCd <= 0 && Math.hypot(this.vel.x, this.vel.z) > 450) this.startSlide();
  }
  onSlideReleased() { if (this.sliding && this.slideT < 0.6) this.endSlide(); }
  startSlide() {
    this.sliding = true; this.slideT = 0.9;
    this.slideSpeed = Math.min(Math.max(Math.hypot(this.vel.x, this.vel.z), 1050) * (1 + this.stat('SlideBoost')) + 150, 2300);
    this.maxWalk = this.slideSpeed;
    const d = safeN2(this.vel); this.slideDir = d.clone(); d.multiplyScalar(this.slideSpeed);
    this.vel.x = d.x; this.vel.z = d.z;
    this.slideDmgWindow = 1;
    this.game.fx.dust(V3(this.pos.x, this.pos.y - 85, this.pos.z), lin(0.55, 0.45, 0.35), 40);
    this.play('S_Slide', 0.6, 1, 0.06);
    this.fovKick += 4;
    this.runProcs('OnSlide', null, this.pos, 0, 1);
  }
  endSlide() { if (!this.sliding) return; this.sliding = false; this.slideCd = 0.25; this.slideDmgWindow = 1; this.updateMoveSpeed(); }
  doDash() {
    if (this.dashCharges <= 0 || this.dashT > 0) return;
    this.dashCharges--; if (this.S.DashGuard) this.dashGuardT = 1.5;
    this.onDashBuffs();
    if (this.grappling) this.endGrapple(false);
    if (this.wallRunning) this.endWallRun();
    if (this.sliding) this.endSlide();
    let d = this.inputDir();
    if (d.lengthSq() < 1e-4) d = this.forward();
    this.dashDir.copy(d.normalize());
    this.dashExit = Math.max(Math.hypot(this.vel.x, this.vel.z), 1100);
    this.dashT = DashDuration; this.dashHits.clear(); this.sinceDash = 0;
    this.invuln = Math.max(this.invuln, DashDuration + 0.12);
    if (this.grounded) { this.grounded = false; this.vel.y = 120; this.launchedT = 0.05; }
    this.gravityScale = 0;
    this.game.fx.puff(this.pos.clone().addScaledVector(this.dashDir, -60), lin(0.8, 0.9, 1), 90, 0.3);
    this.play('S_Dash', 0.8, 1, 0.05);
    this.fovKick += 12; this.addShake(0.25);
    if (this.reloading && this.stat('DashReload') > 0 && !this.wield) { this.finishReload(); this.play('S_Switch', 0.9, 1.4); this.game.vm.jolt && this.game.vm.jolt(0.5); this.game.hud.floater(this.eye().add(this.forward().multiplyScalar(140)), 'RELOADED', [0.6, 0.9, 1], 1); }
    this.runProcs('OnDash', null, this.pos, 0, 1);
  }
  startGrapple() {
    if (this.grappleCd > 0) { this.toast(`Grapple recharging (${this.grappleCd.toFixed(1)}s)`, '#b3b3b3'); return; }
    const G = this.game;
    const eye = G.camera.position.clone();
    const dir = new THREE.Vector3(); G.camera.getWorldDirection(dir);
    const hit = G.phys.raycast(eye, dir, GrappleRange * (this.cls.id === 'sniper' ? this.up('1', 'reach') : 1) * (this.vari('1') === 'line' ? 0.6 : 1));   // (NOTES 344) the hook's ways are on 1 now
    if (!hit) { this.toast('Nothing in range to hook', '#b3b3b3'); this.play('S_Dry', 0.5); return; }
    if (hit.point.distanceTo(this.pos) < 300) return;
    this.grappling = true; this.grappleT = 0;
    this.grapplePoint.copy(hit.point).addScaledVector(hit.normal, 30);
    if (this.sliding) this.endSlide();
    if (this.wallRunning) this.endWallRun();
    if (this.grounded) this.launch(V3(0, 450, 0), false, true);
    this.gravityScale = 0.25;
    G.fx.sparks(hit.point, hit.normal, [1, 0.93, 0.73], 6);
    this.play('S_Grapple', 0.8, 1, 0.05);
    this.fovKick += 6;
    this.runProcs('OnGrapple', null, this.pos, 0, 1);
  }
  endGrapple(jump) {
    if (!this.grappling) return;
    this.grappling = false;
    this.grappleCd = this.grappleCooldown() * (this.hookFast ? 0.6 : 1); if (this.vari('1') === 'roll') { this.rollT = 3; this.grappleCd += 2; }
    this.gravityScale = BaseGravity;
    if (jump) { const k = this.alt('hookSling') ? 1.3 : 1; this.launch(V3(this.vel.x * 0.9 * k, (Math.max(this.vel.y, 0) + 700) * k, this.vel.z * 0.9 * k), true, true); this.airJumps = this.maxAirJumps(); }   // Slingshot (NOTES 302)
    else { this.vel.multiplyScalar(0.8); this.vel.y += 250; }
  }
  doSlam() {
    return; // ground slam removed
    // eslint-disable-next-line no-unreachable
    if (this.slamming) return;
    this.slamming = true; this.slamStartY = this.pos.y;
    this.vel.set(this.vel.x * 0.3, -3200, this.vel.z * 0.3);
    this.play('S_Dash', 0.5, 0.7);
  }
  slamImpact() {
    this.slamming = false;
    const G = this.game;
    const fall = Math.max(0, this.slamStartY - this.pos.y);
    const radius = 380 * (1 + this.stat('ExplosionRadius') * 0.5);
    const dmg = (120 + this.stat('SlamDamage')) * this.flatScale() + this.power() * 1.2 + fall * 0.15;
    const feet = V3(this.pos.x, this.pos.y - 88, this.pos.z);
    G.fx.quake(feet, radius);
    this.play('S_Slam', 1);
    this.addShake(1.2); this.landDipVel -= 300;
    this.invuln = Math.max(this.invuln, 0.25);
    const hits = G.enemies.filter((E) => !E.dead && E.pos.distanceTo(this.pos) < radius);
    for (const E of hits) {
      const away = safeN2(E.pos.clone().sub(this.pos));
      E.applyKnock(away.clone().multiplyScalar(500).add(V3(0, 600, 0)));
      this.dealDamage(E, dmg, E.pos, away, false, 1, true, 0, 0, 0, 10, lin(1, 0.85, 0.5));
    }
    this.runProcs('OnSlam', null, this.pos, 0, 1);
  }
  applyKnockback(imp) {
    if (this.dead || this.dashT > 0) return;
    if (this.grappling) this.endGrapple(false);
    if (this.wallRunning) this.endWallRun();
    this.launch(imp, true, true);
  }
  // (NOTES 591) down in the air: he used to hang there, out of reach of everybody (the user: "my body was floating and my friends couldnt revive me"). He falls like anything
  // else, with whatever he lay on if that goes too, and comes to rest where somebody can stand next to him: off a roof, out of a gap or out of the void to the nearest open ground
  bodyFall(dt) {
    const G = this.game, B = this.downB || (this.downB = { air: 0, rest: 0, y0: this.pos.y, to: null }); dt = Math.min(dt, 0.05);
    if (B.to) { B.t = Math.min(1, B.t + dt / 0.6); const k = B.t * B.t * (3 - 2 * B.t); this.pos.lerpVectors(B.from, B.to, k); this.pos.y += Math.sin(Math.PI * k) * 130; this.vel.set(0, 0, 0); if (B.t >= 1) { this.pos.copy(B.to); B.to = null; B.air = B.rest = 0; B.moved = true; G.fx.dust(V3(this.pos.x, this.pos.y - 84, this.pos.z), lin(0.6, 0.55, 0.45), 60); } return; }
    this.vel.y = Math.max(-2600, this.vel.y - 2300 * dt); const f = Math.exp(-dt * (this.grounded ? 9 : 1.2)); this.vel.x *= f; this.vel.z *= f; const vy = this.vel.y;
    const r = G.phys.moveCapsule(this.pos, this.vel, dt, RADIUS, HALF, { stepHeight: 0, wasGrounded: false }); if (G.fence) G.fence(this); let on = r.grounded;
    if (G.wade) { const w = G.wade(this.pos.x, this.pos.z); if (w !== null && this.pos.y - HALF < w + 2) { this.pos.y = Math.max(this.pos.y, w + HALF); on = true; } }
    if (on) { if (!this.grounded && vy < -500) { this.play('S_Land', 0.8, 0.8); G.fx.dust(V3(this.pos.x, this.pos.y - 84, this.pos.z), lin(0.6, 0.55, 0.45), 60); } this.vel.y = Math.min(0, this.vel.y); B.air = 0; B.rest += dt; } else { B.air += dt; B.rest = 0; } this.grounded = on;
    const D = G.descent, A = D && D.level && D.A ? D.A() : null, s0 = this.safeAt, S = s0 && A && A.c && Math.abs(s0.x - A.c[0]) < A.hx + 100 && Math.abs(s0.z - A.c[1]) < A.hy + 100 ? s0 : null; if (!D || !D.level) { if (this.pos.y < -3000) { this.pos.copy(G.playerSpawn).add(V3(0, 40, 0)); this.vel.set(0, 0, 0); } return; }
    const lost = B.air > 2.2 || (S && this.pos.y < Math.min(S.y, B.y0) - 1300 && !on); if (!lost && (B.rest < 0.25 || B.ok)) { if (!on) B.ok = false; return; }
    // can anybody get to him here? open ground within an arm's length of him, and about as high
    const free = (x, z) => { const [ix, iy] = G.cellOf(x, z); for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) if (!G.navFree(ix + a, iy + b)) return null; const h = G.phys.raycastDown(V3(x, Math.max(this.pos.y, G.zoneZ(x, z) + HALF) + 60, z), 1500, true); return h && h.normal.y > 0.6 ? h.point.y : null; };
    const near = (r0, r1, dy) => { for (let q = r0; q <= r1; q += 90) for (let k = 0, n = Math.max(1, Math.round(q / 40)); k < n; k++) { const a = k / n * Math.PI * 2, x = this.pos.x + Math.cos(a) * q, z = this.pos.z + Math.sin(a) * q, y = free(x, z); if (y !== null && Math.abs(y + HALF - this.pos.y) < dy) return V3(x, y + HALF + 1, z); } return null; };
    if (!lost && near(0, 180, 170)) { B.ok = true; return; } if (B.moved) { B.ok = true; return; }
    // the last open ground he stood on; if that is gone as well (a deck that fell), beside the nearest of his friends
    const mate = G.net.alivePositions().slice().sort((a, b) => a.distanceToSquared(this.pos) - b.distanceToSquared(this.pos))[0], home = () => { const Z = D.S(), x = Z.spawn[0], z = Z.spawn[1]; return V3(x, (A && A.terrain ? A.terrain.H(x, z) : 0) + HALF + 4, z); };
    const to = (lost ? null : near(180, 1300, 2400)) || (S && !(lost && B.lost) ? S.clone().add(V3(0, 2, 0)) : mate ? mate.clone().add(V3(40, 6, 0)) : home()); if (lost) B.lost = true; this.vel.set(0, 0, 0); if (lost || to.distanceTo(this.pos) > 2600) { this.pos.copy(to); B.air = B.rest = 0; B.moved = true; G.fx.dust(V3(to.x, to.y - 84, to.z), lin(0.6, 0.55, 0.45), 80); return; }
    B.from = this.pos.clone(); B.to = to; B.t = 0;
  }
  // down and waiting: a teammate holding E beside you fills the bar in three seconds; the clock stops while they work
  tickDowned(dt, helped, by) {
    const G = this.game;
    if (helped) { this.reviveP = Math.min(1, (this.reviveP || 0) + dt / 3); if (this.reviveP >= 1) { this.pickedUp(by); return; } }
    else { this.reviveP = Math.max(0, (this.reviveP || 0) - dt * 0.5); this.bleed -= dt; }
    if (this.bleed <= 0) { this.downed = false; G.fx.gibs(this.pos, hexRGB(0xB0603A), 1, 16); this.play('S_Gib', 0.8); this.toast('You died. You’re spectating your team.', '#ff9a4d'); }
  }
  pickedUp(by) {
    const G = this.game; this.dead = false; this.downed = false; this.health = Math.round(this.maxHealth * 0.4); this.invuln = 3; this.safeT = 3; this.vel.set(0, 0, 0); G.vm.hidden = false; G.coopDown = false;
    G.banner(by ? `${String(by).toUpperCase()} REVIVED YOU` : 'BACK ON YOUR FEET', [0.5, 0.9, 1], 2.5); this.play('S_Revive', 0.9);
    G.fx.rune(V3(this.pos.x, this.pos.y - 85, this.pos.z), 220, [0.5, 0.9, 1], 1.2); G.fx.heal(this.pos);
  }
  revive() {
    const G = this.game; this.dead = false; this.downed = false; this.health = this.maxHealth; this.invuln = 3; this.vel.set(0, 0, 0); G.vm.hidden = false; G.coopDown = false;
    const mates = G.net.alivePositions(); if (mates.length) this.pos.copy(mates[0]).add(V3(60, 20, 0));
    G.banner('BACK IN THE FIGHT', [0.5, 0.9, 1], 2.5);
  }
  // ------------------------------------------------------------------ melee
  // Press to swing; the hit lands after a short wind-up. Presses during a swing are buffered so chains feel instant.
  // Every third swing in a chain is a heavy finisher. A swing pulls you a step toward what you are aiming at.
  tickMelee(dt, menu) {
    this.meleeHitting = false;
    const G = this.game;
    if (this.meleeDef === undefined) { this.meleeDef = 0; this.meleeCd = 0; this.meleeCombo = 0; this.meleeComboT = 0; this.meleeHitT = -1; this.meleeBuffer = 0; this.frenzy = 0; this.frenzyT = 0; this.meleeGuardT = 0; this.meleeTier = this.meleeTier || 0; }
    this.meleeCd = Math.max(0, this.meleeCd - dt); this.meleeBuffer = Math.max(0, (this.meleeBuffer || 0) - dt); this.meleeGuardT = Math.max(0, this.meleeGuardT - dt);
    if (this.meleeTurn) { const st = this.meleeTurn * Math.min(1, dt * 14); this.yaw += st; this.meleeTurn -= st; if (Math.abs(this.meleeTurn) < 0.002) this.meleeTurn = 0; }
    this.swingRoll = (this.swingRoll || 0) * Math.exp(-dt * 9);
    if (this.meleeComboT > 0) { this.meleeComboT -= dt; if (this.meleeComboT <= 0) this.meleeCombo = 0; }
    if (this.frenzyT > 0) { this.frenzyT -= dt; if (this.frenzyT <= 0) this.frenzy = 0; }
    if (this.dead || menu) { this.meleeHitT = -1; return; }
    if (this.meleeHitT >= 0) { this.meleeHitT -= dt; if (this.meleeHitT < 0) this.meleeStrike(); }
    if (this.meleeBuffer > 0 && this.meleeCd <= 0 && this.meleeHitT < 0) this.meleeSwing();
  }
  meleeSpeed() { return 1 + 0.08 * (this.flow || 0) + this.stat('MeleeSpeed') + (this.frenzy || 0) * this.stat('MeleeFrenzy') + honeSpeed(this.meleeTier || 0) + (this.wield ? 0.1 : 0); }
  meleeRange() { return MELEE[this.meleeDef].range * 1.4 * this.body.reach * (1 + this.stat('MeleeRange')) * honeRange(this.meleeTier || 0) * (this.wield ? 1.08 : 1); }
  // everything that multiplies a swing before the per-hit rolls: buffs, frenzy, honing, and having the blade in hand
  meleePower() { return (1 + this.stat('MeleeDamage') + (this.frenzy || 0) * this.stat('MeleeFrenzy') + (this.wield ? 0.15 : 0) + this.stat('HealthMelee') * Math.max(0, this.maxHealth - 150) / 25) * honeDamage(this.meleeTier || 0) * (this.spells ? this.spells.meleeMult() : 1); }   // Bloodrage
  meleeCleave() { return MELEE[this.meleeDef].cleave + this.stat('MeleeCleave') + honeCleave(this.meleeTier || 0); }
  honeCost() { return Math.round(HONE_COST[Math.min(HONE_MAX - 1, this.meleeTier || 0)] * this.priceMult()); }
  honeMelee() {
    const W = MELEE[this.meleeDef], t = this.meleeTier || 0;
    if (t >= HONE_MAX) { this.toast(`${W.name} is as sharp as it gets`, '#ccc'); return; }
    if (this.game.descent && !this.honeFree) { this.toast(`${W.name} hones itself on what it kills: ${Math.max(1, this.killsLeft(this.honeNeed() - (this.meleeK || 0)))} more`, '#ffcd5a'); return; }
    if (!this.spend(this.honeCost())) return;
    this.meleeTier = t + 1; this.benchUses++;
    this.play('S_Upgrade', 0.9); this.game.vm.meleeShow(W);
    this.toast(`${W.name} +${this.meleeTier}:  +${Math.round((honeDamage(this.meleeTier) - 1) * 100)}% damage, ${reachText(this.meleeRange())}`, '#ffcd5a');
    this.game.fx.flash(this.pos, lin(1, 0.8, 0.3), 90, 0.4, true);
  }
  meleeTargets(range, arcDeg) {
    const eye = this.eye(), f = this.forward(), ff = flat(f); if (ff.lengthSq() < 1e-4) ff.set(0, 0, 1); ff.normalize();
    const cosA = Math.cos(Math.min(170, arcDeg) * Math.PI / 360), out = [];
    for (const E of this.game.enemies) {
      if (E.dead || E.burrowed) continue;
      const dx = E.pos.x - eye.x, dz = E.pos.z - eye.z, d = Math.hypot(dx, dz), reach = range + (E.hitR || E.radius);
      if (d > reach || Math.abs(E.pos.y - this.pos.y) > 150 + E.half) continue;
      if (d > 50 && (dx * ff.x + dz * ff.z) / d < cosA) continue;
      if (!this.game.phys.lineOfSight(eye, E.pos)) continue;
      out.push([d, E]);
    }
    out.sort((a, b) => a[0] - b[0]);
    return out.map((o) => o[1]);
  }
  // ---- grenades (V): thrown in an arc, bounce, and go off on a fuse or on the first enemy they touch ----
  throwGrenade() {
    if (this.dead || this.grenadeCd > 0) return;
    if (!this.grenades.length) { this.toast('No grenades. Enemies drop them.', '#ccc'); this.play('S_Deny', 0.5); this.grenadeCd = 0.4; return; }
    const keep = this.S.GrenadeSave && Math.random() < Math.min(0.6, this.S.GrenadeSave);
    const t = keep ? this.grenades[this.grenades.length - 1] : this.grenades.pop(), N = GRENADES[t], G = this.game;
    if (keep) this.toast('Recycled', '#ffa23a');
    const dir = new THREE.Vector3(); G.camera.getWorldDirection(dir);
    const away = (go) => { if (G.vm.cast && this.spells && this.spells.after) { G.vm.cast('toss', '#ffb347', thing(t)); this.spells.after(letAt('toss'), () => { if (!this.dead) go(); }); } else go(); };   // (NOTES 425) out of the hand, as the arm comes over
    away(() => { G.camera.getWorldDirection(dir); const from = (G.vm.castPoint && G.vm.castPoint(-1, 50)) || this.eye().addScaledVector(dir, 40).add(V3(0, -12, 0));
    const GP = G.projectiles.spawn({ hand: 1, pos: from, vel: dir.clone().multiplyScalar(1200).add(V3(0, 260, 0)).addScaledVector(this.vel, 0.6), damage: 0, splash: N.radius, gtype: t, gravity: 1, bounces: 3, bounceDamp: 0.45, fuse: 1.3, life: 4, kind: 'Grenade', radius: 12, color: N.color, procCoef: 0, fromProc: true }); });
    this.grenadeCd = 0.7; this.play('S_Dash', 0.5, 1.3);
  }
  classGrenade(t) { const ct = this.cls && CLASS_GRENADE[this.cls.id]; return ct !== undefined && t < 5 ? ct : t; }
  // ---- the class melee spell on Q (NOTES 131): close range, knocks back, damage a share of spell power
  // ability variants and alterations (variants.js, NOTES 156): the variant fitted to a slot, and whether an alteration is learned
  vari(key) { if (this.pv) return key === this.pv.key ? this.pv.form : '';   /* (NOTES 417) the Training Yard is showing this form */
    return this.cls ? Meta.varPick(this.cls.id, key) : ''; }
  jewel(perk) { return !!(this.jp && this.jp.has(perk)); }   // rings and amulet (jewels.js, NOTES 158)
  jewelRank(perk) { return (this.jr && this.jr.get(perk)) || (this.jewel(perk) ? 1 : 0); }   // (NOTES 281) the worn piece's rank, 1 to 3
  // put rounds from the reserve into the gun in hand (Lantern Ring, Brass Ring, Works Amulet)
  topUp(S = this.slot, n = Infinity) { if (!S || S.def < 0) return 0; const take = Math.min(this.magSize(S) - S.ammo, Math.max(0, S.reserve), n); if (take > 0) { S.ammo += take; S.reserve -= take; if (S === this.slot && this.reloading) this.reloading = false; } return take; }
  alt(id) { if (this.pv) return this.pv.adds.has(id); return !!this.cls && Meta.varOwned(this.cls.id, id); }
  // (NOTES 480) what your ranks make of one side of an ability (ability_ups.js): 1 where the class has no such row
  up(key, id) { const U = this.cls && upOf(this.cls.id, key, id); return U ? upVal(U, Meta.upRank(this.cls.id, key, id)) : 1; }
  upCd(spell) { const sl = this.cls && (VARIANTS[this.cls.id] || []).find((q) => q.spell === spell); return sl ? this.up(sl.key, 'cd') : 1; }
  meleeSpell() { return (this.cls && CLASS_MELEE[this.cls.id]) || CLASS_MELEE.gunner; }
  meleeCdMax() { return this.meleeSpell().cd * this.up('q', 'cd') / (1 + (this.stat('SpellHaste') || 0)); }
  // the class's quick melee (class_melee.js CLASS_QUICK): a fast blow at what is right in front of you
  quickDef() { return (this.cls && CLASS_QUICK[this.cls.id]) || CLASS_QUICK.gunner; }
  quickMelee() {
    const Q = this.quickDef(), G = this.game; if (this.dead || !G || (this.qmT || 0) > 0) return;
    this.qmT = Q.cd; this.qmStep = ((this.qmStep || 0) + 1) % 2; this.fireCd = Math.max(this.fireCd || 0, Q.cd * 0.6);
    const W = Object.assign({}, MELEE[0], { name: 'q:' + Q.name, model: Q.model, range: Q.range });
    G.vm.meleeSwing(W, this.qmStep, Q.cd * 0.85); this.play('S_Swing', 0.7, 1.1, 0.06);
    const f = this.forward(), at = this.pos.clone(), cosA = Math.cos((Q.arc / 2) * Math.PI / 180), base = (HORDE && G.descent ? hordeHealth(G.round) : 150) * Q.share;
    const hit = [];
    for (const E of G.enemies) {
      if (E.dead || E.burrowed || E.isBoss && E.untargetable) continue;
      const d = E.spotTo(at).sub(at); d.y = 0; const L = d.length(), r = E.girth;
      if (L > Q.range + r || Math.abs(E.pos.y - at.y) > 220) continue;
      const u = L > 1 ? d.clone().divideScalar(L) : f.clone(); if (L > r && u.dot(f) < cosA) continue;
      hit.push([L, E, u]);
    }
    hit.sort((a, b) => a[0] - b[0]);
    for (const [, E, u] of hit.slice(0, Q.cleave)) {
      const back = E.forward ? E.forward().dot(u) > 0.4 : false, dmg = base * (back || E.staggerT > 0 ? 2 : 1) * (1 + (this.stat('MeleeDamage') || 0));
      this.dealDamage(E, dmg, E.pos.clone().add(V3(0, 60, 0)), u.clone(), false, 0, true, 0, 0, 0, 0, [1, 0.95, 0.85]);
      if (!E.dead && !E.isBoss) E.applyKnock(u.clone().multiplyScalar(Q.knock).add(V3(0, 120, 0)));
    }
    if (hit.length) { this.play(Q.model === 'knife' ? 'S_Blade' : 'S_Blunt', 0.8, 1, 0.08); this.addKick(0.4, this.qmStep ? 1 : -1); }
  }
  // (NOTES 336) co-op: record the effects drawn while the abilities run (Fx.rec), and send them a few times a second
  fxRecOn() { const F = this.game.fx, N = this.game.net; if (!N || !N.active || !N.room || F.rec || this.game.abPrev) return false; F.rec = this.fxOut || (this.fxOut = []); return true; }
  fxRecOff(on, dt) { if (!on) return; const F = this.game.fx, N = this.game.net; F.rec = null; this.fxSendT = (this.fxSendT || 0) - dt;
    this.obSendT = (this.obSendT || 0) - dt;   /* (NOTES 339) and the things the abilities put in the world */
    if (this.obSendT <= 0) { this.obSendT = 0.1; const ex = [];
      /* (NOTES 340) the shoulder turret and the Tesla Coil ride on the teammate's own model (presence st/tc, net.js ghostGear) */
      const L = mkCollect(this.game.scene, [this.spells && this.spells.root], ex), U = this.lure, u = U && U.kind !== 'chopper' && U.until > this.game.time ? [Math.round(U.pos.x), Math.round(U.pos.y), Math.round(U.pos.z), U.r] : null; if (L.length || this.obWas || u) N.emit('ob', u ? { l: L, u } : { l: L }); this.obWas = L.length > 0; }   /* (NOTES 534) u: a decoy or smoke of yours: the creatures are the host's, so the host has to know */
    if (this.fxOut.length && this.fxSendT <= 0) { this.fxSendT = 0.1; const L = this.fxOut.splice(0, this.fxOut.length); let out = [], n = 0; for (const c of L) { const s = JSON.stringify(c).length; if (n + s > 11000) break; out.push(c); n += s; } N.emit('ab', { l: out }); } }
  castMelee() {
    let M = this.meleeSpell(); const G = this.game; if (this.dead || !G) return;
    if (this.mcd > 0) { if (!(this.mcdSay > G.time)) { this.mcdSay = G.time + 0.6; this.play('S_Deny', 0.4); } return; }
    this.mcd = this.meleeCdMax();
    if (M.warp) { this.castWarp(M); return; }
    const M0 = M; M = this.blastForm(M0); { const dk = this.up('q', 'dmg'), rk = this.up('q', 'reach'), mk = this.up('q', 'mark'); if (dk !== 1 || rk !== 1 || mk !== 1) { M = Object.assign({}, M, { pct: M.pct * dk, range: M.range * rk }); if (M.extra && M.extra.mark) M.extra = Object.assign({}, M.extra, { mark: M.extra.mark * mk }); } }   // (NOTES 480)
    const f = this.forward(), at = this.pos.clone(), cosA = Math.cos((Math.min(360, M.arc) / 2) * Math.PI / 180), dmg = this.spellPower() * M.pct, X = M.extra || {}, reach = M.range * ((this.body && this.body.reach) || 1);   // long arms reach further
    let n = 0;
    for (const E of G.enemies) {
      if (E.dead || E.burrowed) continue;
      const d = E.spotTo(at).sub(at); d.y = 0; const L = d.length(), r = E.girth;
      if (L > reach + r || Math.abs(E.pos.y - at.y) > 400) continue;
      const u = L > 1 ? d.divideScalar(L) : f.clone();
      if (M.arc < 360 && L > r && u.dot(f) < cosA) continue;
      this.dealDamage(E, dmg, E.pos.clone(), u.clone(), false, 0, true, 0, X.burn ? dmg * X.burn : 0, X.slow || 0, 0, M.col);
      if (!E.dead) { E.applyKnock(u.clone().multiplyScalar(M.knock).add(V3(0, M.lift, 0))); if (X.stun && !E.isBoss) E.applyStun(X.stun); if (X.slow && E.applySlow) E.applySlow(X.slow, 2.5); if (X.mark) { E.markUntil = G.time + (X.markT || 4); E.markAmt = Math.max(E.markUntil > G.time && E.markAmt || 0, X.mark); } }
      n++;
    }
    const c = at.clone().add(f.clone().multiplyScalar(M.arc < 360 ? M.range * 0.45 : 0)); c.y = at.y + 60;
    if (M.palm && this.spells) this.spells.palmFx(at, f, M.range);   // Point Blank: a short hard cone
    if (M.gild) {   // (NOTES 307) Gilded Strike: a gold slash where it lands (a line of light for the Lance), and the Reload Charm
      if (M.lance) for (let k = 1; k <= 8; k++) G.fx.add({ pos: at.clone().add(V3(0, 60, 0)).addScaledVector(f, M.range * k / 8), life: 0.3, size0: 70, size1: 30, rot: 0, c0: [1, 0.85, 0.4, 1], c1: [1, 0.6, 0.2, 0], tex: 'FX_Spark', glow: 2 });
      else G.fx.add({ pos: c.clone(), life: 0.22, size0: M.range * 0.7, size1: M.range * (M.arc >= 360 ? 2 : 1.1), rot: Math.random() * 360, c0: [1, 0.9, 0.5, 1], c1: [1, 0.7, 0.25, 0], tex: M.arc >= 360 ? 'FX_Ring' : 'FX_Slash', glow: 2.2 });
      G.fx.flash(c, [1, 0.8, 0.35], 160, 0.12, true);
      if (this.alt('gsLoad')) { const S = this.slot; if (S.def >= 0 && S.ammo < this.magSize(S)) { const take = Math.min(this.magSize(S) - S.ammo, Math.max(0, S.reserve)); S.ammo += take; S.reserve -= take; } } }
    if (this.alt('shrap') && this.cls.id === 'gunner' && this.spells) this.spells.shrapnel(f);   // Shrapnel
    if (this.alt('kick') && this.cls.id === 'gunner') { const S = this.slot; if (S.def >= 0 && S.ammo < this.magSize(S)) { const take = Math.min(this.magSize(S) - S.ammo, Math.max(0, S.reserve)); S.ammo += take; S.reserve -= take; if (this.reloading) { this.reloading = false; } this.play('S_MagIn', 0.9, 1.2); G.fx.sparks(G.vm.muzzleWorld(), UP, [1, 0.85, 0.4], 6); } }   // Kick Reload
    if (G.fx.shockStrike && M.arc >= 360) G.fx.shockStrike(at, M.range, M.col);
    this.qImpact(at, f, reach, M.arc, M.col, n);
    this.play('S_Dash', 0.8, 0.7); this.fovKick += 4; if (G.vm.cast) G.vm.cast(M.warp ? 'warp' : M.palm ? 'palm' : M.arc >= 360 ? 'repulse' : M.gild ? 'gild' : this.cls.id === 'gunner' ? 'blast' : 'push', M.hex);   // the palm thrust (NOTES 139)
    if (M.warp && this.spells) this.spells.warpFx(at, f, reach, M.arc);   // the Mage's Warping Blast: the air folds out of the palm
    this.meleeCast = { t: 0.25, n };
  }
  // (NOTES 333) what makes a Q spell land: a wave of air and grit thrown out across its whole reach and arc, the ground
  // torn where it goes, a flash, a bang, a shake, and a beat of hit-stop for each enemy it catches
  qImpact(at, f, reach, arc, col, n) {
    const G = this.game, M = this.meleeSpell(); G.fx.wave(at.clone(), Math.atan2(f.x, f.z), reach, arc, col, M.warp ? 'warp' : M.gild ? 'gild' : 'air');   // (NOTES 499) wave.js
    this.play('S_Explosion', 0.55, 0.62); this.addShake(1 + Math.min(6, n) * 0.18); this.fovKick += 4;
    if (n > 0) this.play('S_HitFlesh2', 0.8, 0.7);
  }
  // the Gunner's Concussive Blast and its forms (NOTES 157): Point Blank is short, tight and twice as hard with a stun;
  // Repulsor goes all round you, a little weaker, and slows what it throws
  blastForm(M) {
    if (this.cls.id === 'gunslinger') { const v = this.vari('q'), B = this.alt('gsBrand'), X = Object.assign({}, M.extra, B ? { mark: 0.35, markT: 8 } : {});   // (NOTES 307) Gilded Strike's forms
      if (v === 'gsLine') return Object.assign({}, M, { range: M.range * 2.2, arc: 24, pct: M.pct * 1.3, knock: M.knock * 0.6, extra: X, lance: true });
      if (v === 'gsRing') return Object.assign({}, M, { range: 520, arc: 360, pct: M.pct * 0.8, extra: X });
      return Object.assign({}, M, { extra: X }); }
    if (this.cls.id !== 'gunner') return M; const v = this.vari('q');
    if (v === 'cpalm') return Object.assign({}, M, { range: 260, arc: 70, pct: M.pct * 2, knock: M.knock * 0.7, extra: { stun: 1 }, palm: true });
    if (v === 'repulse') return Object.assign({}, M, { range: 340, arc: 360, pct: M.pct * 0.8, knock: M.knock * 0.8, extra: { slow: 0.5 } });
    return M;
  }
  // the Mage's Warping Blast and its variants (NOTES 156): Implosion pulls them together, Blink Blast goes off round where
  // you land; Rift Echo repeats it at half strength, Unmoored leaves them Warped (spells hurt them 30% more for 3 s)
  castWarp(M) {
    const G = this.game, v = this.vari('q'), f = this.forward(), sp = this.spells, X = M.extra || {};
    let at = this.pos.clone(), arc = M.arc, reach = M.range * this.up('q', 'reach') * ((this.body && this.body.reach) || 1);
    if (v === 'blink') {   // a step through folded air: as far as 350 forward, short of any wall
      const w = G.phys.raycast(this.pos.clone(), f, 380), d = w ? Math.max(0, w.distance - 50) : 350;
      if (sp) sp.blinkFx(this.pos.clone(), this.pos.clone().addScaledVector(f, d));
      this.pos.addScaledVector(f, d); at = this.pos.clone(); arc = 360; reach = 520 * this.up('q', 'reach'); this.invuln = Math.max(this.invuln || 0, 0.25);
    }
    const hitOnce = (from, k) => {
      const cosA = Math.cos((Math.min(360, arc) / 2) * Math.PI / 180), dmg = this.spellPower() * M.pct * this.up('q', 'dmg') * k, pt = from.clone().addScaledVector(f, reach * 0.55); let n = 0;
      for (const E of G.enemies) {
        if (E.dead || E.burrowed) continue;
        const d = E.spotTo(from).sub(from); d.y = 0; const L = d.length(), r = E.girth;
        if (L > reach + r || Math.abs(E.pos.y - from.y) > 400) continue;
        const u = L > 1 ? d.divideScalar(L) : f.clone();
        if (arc < 360 && L > r && u.dot(f) < cosA) continue;
        this.dealDamage(E, dmg, E.pos.clone(), u.clone(), false, 0, true, 0, 0, 0, 0, M.col);
        if (!E.dead) {
          if (v === 'implode') { const to = pt.clone().sub(E.pos); to.y = 0; if (!E.isBoss) E.applyKnock(to.multiplyScalar(4.2).add(V3(0, 160, 0))); if (!E.isBoss) E.applyStun(1); }
          else E.applyKnock(u.clone().multiplyScalar(M.knock * k).add(V3(0, M.lift * k, 0)));
          if (this.alt('warped')) { E.warpT = G.time + 3; }
        }
        n++;
      }
      return n;
    };
    const n = hitOnce(at, 1);
    if (sp) { if (v === 'implode') sp.implodeFx(at, f, reach, arc); else if (v === 'blink') sp.ringWarp(at, reach); else sp.warpFx(at, f, reach, arc); }
    if (this.alt('echo') && sp) { const from = at.clone(); sp.after(0.4, () => { if (this.dead) return; hitOnce(from, 0.5); if (v === 'blink') sp.ringWarp(from, reach, 0.5); else if (v === 'implode') sp.implodeFx(from, f, reach, arc, 0.5); else sp.warpFx(from, f, reach, arc, 0.5); }); }
    this.qImpact(at, f, reach, arc, M.col, n);   // (NOTES 333)
    this.play('S_Dash', 0.8, 0.7); this.fovKick += v === 'blink' ? 9 : 4; if (G.vm.cast) G.vm.cast(v === 'implode' ? 'implode' : v === 'blink' ? 'blinkcast' : 'warp', M.hex);
    this.meleeCast = { t: 0.25, n };
  }
  // (NOTES 548) a kill's XP for the jewelry you have on. What goes up a level works at once; a card says so, one for several together
  jewelXp(n) {
    const up = Meta.addJewelXp(n); if (!up.length) return; const R = (this.jwUp = this.jwUp || new Map()); for (const [it, a, b] of up) R.set(it.b, [R.has(it.b) ? R.get(it.b)[0] : a, b]);
    const m0 = this.maxHealth; this.recompute(); if (this.maxHealth > m0 && !this.dead) this.health += this.maxHealth - m0; jewelUp(this, up);
  }
  // what the rings and amulet do on a kill (NOTES 158)
  jewelKill(E) {
    const G = this.game, sp = this.spells, bySpell = !!(sp && sp.hurting);
    if (this.jewel('contagion') && G.time > (this.ctgT || 0)) {   // Jade Ring: what it had goes on to the two nearest
      const has = { burn: E.burnT > 0 ? E.burnDps : 0, slow: E.slowT > 0 ? E.slowAmt : 0, bleed: E.bleedT > 0 ? E.bleedDps * E.bleedT : 0, shock: E.shockT > G.time };
      if (has.burn || has.slow || has.bleed || has.shock) { this.ctgT = G.time + 0.05; const near = G.enemies.filter((O) => O !== E && !O.dead && !O.burrowed && O.pos.distanceTo(E.pos) < 450).sort((a, b) => a.pos.distanceTo(E.pos) - b.pos.distanceTo(E.pos)).slice(0, 1 + this.jewelRank('contagion'));
        const from = E.pos.clone().add(V3(0, 40, 0)), col = has.burn ? [1, 0.5, 0.12] : has.shock ? [0.6, 0.8, 1] : has.bleed ? [0.85, 0.1, 0.15] : [0.55, 0.88, 1];
        for (const O of near) { if (has.burn) O.applyBurn(has.burn, 3); if (has.slow) O.applySlow(has.slow, 2.5); if (has.bleed) O.applyBleed(has.bleed * 0.6); if (has.shock) O.shockT = G.time + 3; G.fx.toward ? G.fx.tracer(from, O.pos.clone().add(V3(0, 40, 0)), col, 4, 0.18) : 0; G.fx.partHit(has.burn ? 'fire' : has.shock ? 'shock' : has.bleed ? 'blood' : 'ice', O.pos.clone().add(V3(0, 40, 0))); } } }
    if (this.jewel('killRounds') && !bySpell && this.slot && this.slot.def >= 0 && !this.meleeHitting && G.time >= (this.hoopT || 0)) { const S = this.slot, m = this.magSize(S); if (S.ammo < m) { S.ammo = Math.min(m, S.ammo + Math.max(1, Math.round(m * 0.2))); this.hoopT = G.time + [8, 8, 6, 4][this.jewelRank('killRounds')]; } }   // Cartridge Hoop: (NOTES 595) a fifth of the magazine, once every 8 s (every kill gave some, and a gun strong enough never had to reload)
    if (this.jewel('killQ') && this.mcd > 0) this.mcd = Math.max(0, this.mcd - 0.1 * this.jewelRank('killQ'));   // Horseshoe Hoop (NOTES 595; it was 0.5 s and up)
    if (this.jewel('spellKillCd') && bySpell && sp && G.time > (this.skT || 0)) { this.skT = G.time + 0.2; for (const k of sp.keys()) if (sp.cd[k] > 0) sp.cd[k] = Math.max(0, sp.cd[k] - [0.2, 0.2, 0.35, 0.5][this.jewelRank('spellKillCd')]); }   // Hourglass Hoop (NOTES 595; it was 0.5 s and up)
  }
  // Dual Wield (NOTES 157): the other gun in the off hand fires at its own rate while its own button is held (the left, NOTES 483), from its own
  // magazine that never runs dry. Crossfire aims it at the nearest enemy you are not aiming at, and it fires at that
  // one even when you are not shooting.
  offIdx() { for (let k = 1; k < this.weapons.length; k++) { const i = (this.active + k) % this.weapons.length; if (this.weapons[i].def >= 0) return i; } return -1; }
  tickOffhand(dt) {
    const G = this.game; this.offCd = (this.offCd || 0) - dt; if (this.offCd > 0) return; if (this.offSemi > 0 && !this.offFresh) { this.offSemi -= dt; if (this.offSemi > 0) return; }
    const i = this.offIdx(); if (i < 0 || this.inMenu()) return;
    const held = this.offHeld, kata = this.vari('4') === 'kata'; let T = null;
    if (kata) { const mine = this.spells.aimTarget(2000, 0.12); T = this.spells.inView(1600, 1.0).find((E) => E !== mine) || null; }
    if (!held && !T) return;
    const a = this.active, cd = this.fireCd, rl = this.reloading, rT = this.reloadT, sp = this.spool, rc = this.rcN, sus = this.sustain, lsa = this.lastShotAt, hot = this.hotBarrel;
    this.active = i; this.reloading = false; this.dualFiring = true; this.offFresh = false;
    if (T) this.aimOverride = T.pos.clone().add(V3(0, (T.half || 40) * 0.6, 0)).sub(G.camera.position).normalize();
    try { const S = this.slot; if (S.ammo <= 0) S.ammo = this.magSize(S); this.sustain = this.offSus || 0; this.lastShotAt = this.offLast; this.fireCd = 0; this.fireWeapon(false); this.offSus = this.sustain; this.offLast = this.lastShotAt;
      // (NOTES 297) the off hand keeps the pace a held trigger gets: a gun that fires once per pull at half its rate (as the main hand does when held), a drawn or charged one no faster than it can be drawn. Bottomless's 1.2x was counted twice.
      const W2 = this.W, sg2 = sigOf(W2); this.offCd = Math.max(0.05, this.fireCd); this.offSemi = W2.auto || this.stat('FullAuto') > 0 ? 0 : this.offCd;   /* (NOTES 483) a new pull does not wait for that half */ if (sg2 && sg2.charge) { this.offCd = Math.max(this.offCd * 2, 0.8); this.offSemi = 0; } }
    catch (e) { console.error(e); this.offCd = 0.2; }
    finally { this.fireCd = cd; this.active = a; this.reloading = rl; this.reloadT = rT; this.spool = sp; this.sustain = sus; this.lastShotAt = lsa; this.hotBarrel = hot; this.dualFiring = false; this.aimOverride = null; if (this.rcN !== rc) this.recompute(); }   // (NOTES 295) a kill or a gun level-up while the off hand fired rebuilt the stats for the OFF gun: the main gun lost its mods and their look until a swap
  }
  grenadeDamage(mult) { return Math.max(250, spellRef(this.game.round) * mult) * (1 + this.stat('GrenadeDamage')); }   // keeps pace with the round
  grenadeBlast(t, at, P) {
    this.grenadeBlast0(t, at, P);
    if (this.spells) this.spells.afterBlast(t, at, P);   // Cluster Payload
  }
  grenadeBlast0(t, at, P) {
    const N = GRENADES[t], G = this.game, sat = !!(P && P.satchel), R = N.radius * (sat ? this.up('f', 'size') : 1) * (1 + this.stat('ExplosionRadius')), dmg = (P && P.altDmg ? P.altDmg : this.grenadeDamage(N.dmg)) * (sat ? this.up('f', 'dmg') : P && P.child ? 0.6 : 1);   // (NOTES 589) child: the five small bombs of a cluster grenade hit less hard than the grenade
    if (t === 6) { this.wells.push({ at: at.clone(), t: 2.2, r: R, dmg }); G.fx.rune(at, R, N.color, 2.2); this.play('S_Grapple', 0.7, 0.5); return; }   // gravity: pull first, burst later
    const near = () => G.enemies.filter((E) => !E.dead && !E.burrowed && E.spotTo(at).distanceTo(at) < R + E.girth);
    this.blastBossK = P && P.altDmg ? 1 : spellBossK(G.round); try { this.explodeAt(at, R, dmg, 0, true, false, N.blast || N.color, null); } finally { this.blastBossK = 1; }
    if (P && P.satchel) {   // (NOTES 302) Sticky Fire, Big Bang
      if (this.alt('satFire')) this.gzones.push({ at: G.fx.floorAt(at), r: R * 0.8, t: 5, tick: 0, dps: dmg * 0.35 });
      if (this.alt('satKnock')) for (const E of near()) { if (!E.isBoss) { E.applyKnock(E.pos.clone().sub(at).setY(0).normalize().multiplyScalar(900).add(V3(0, 380, 0))); this.stun(E, 1); } }
    }
    if (t === 1) { this.gzones.push({ at: G.fx.floorAt(at), r: R * 0.85, t: 6, tick: 0, dps: dmg * 0.45 }); for (const E of near()) E.applyBurn(dmg * 0.25, 4); }
    else if (t === 2) { for (const E of near()) E.applySlow(E.isBoss ? 0.35 : 0.75, E.isBoss ? 3 : 6); G.fx.frostBurst(at, R, N.color); }
    else if (t === 3) { const L = near(); let prev = null; for (const E of L) { if (!E.isBoss) { E.applyStun(2.5); E.applySlow(0.9, 2.5); } if (prev) G.fx.arc(prev.pos, E.pos, N.color); prev = E; } G.fx.shockStrike(at, R, N.color); G.fx.ring(at, R, N.color, 0.4); }
    else if ((t === 4 || (t === 5 && this.stat('AbilityPower') >= 1) || (this.S.ClusterAll && t !== 6)) && !(P && P.child)) for (let i = 0; i < (t === 5 ? 4 : 5); i++) { const a = i / 5 * Math.PI * 2 + Math.random(); G.projectiles.spawn({ pos: at.clone().add(V3(0, 30, 0)), vel: V3(Math.cos(a) * 420, 520 + Math.random() * 160, Math.sin(a) * 420), damage: 0, splash: N.radius * 0.8, gtype: 4, child: true, gravity: 1, bounces: 1, bounceDamp: 0.3, fuse: 0.7 + Math.random() * 0.3, life: 3, kind: 'Grenade', radius: 8, color: N.color, procCoef: 0, fromProc: true }); }
  }
  tickGrenades(dt) {
    if (this.grenadeCd > 0) this.grenadeCd -= dt;
    if (this.mcd > 0) this.mcd = Math.max(0, this.mcd - dt);
    if (this.qmT > 0) this.qmT = Math.max(0, this.qmT - dt);
    { const ct = this.cls && CLASS_GRENADE[this.cls.id]; if (ct !== undefined && this.grenades.some((t) => t !== ct && t < 5)) this.grenades = this.grenades.map((t) => (t < 5 ? ct : t)); }   // the class's own grenade only
    const G = this.game;
    for (let i = this.wells.length - 1; i >= 0; i--) {
      const Z = this.wells[i]; Z.t -= dt;
      for (const E of G.enemies) { if (E.dead || E.burrowed || E.isBoss || E.anchored) continue; const d = E.pos.distanceTo(Z.at); if (d < Z.r && d > 40) { const pull = 2600 * dt * (1 - d / Z.r * 0.5); E.pushBy((Z.at.x - E.pos.x) / d * pull, 0, (Z.at.z - E.pos.z) / d * pull); E.staggerT = Math.max(E.staggerT || 0, 0.1); } }
      if (Math.random() < dt * 20) G.fx.glowAt(Z.at.clone().add(V3((Math.random() - 0.5) * Z.r, Math.random() * 120, (Math.random() - 0.5) * Z.r)), [0.7, 0.45, 1], 50, 0.25);
      if (Z.t <= 0) { if (Z.dmg > 0) this.explodeAt(Z.at, Z.r * 0.75, Z.dmg, 0, true, false, [0.7, 0.45, 1], null); if (Z.stun) for (const E of G.enemies) if (!E.dead && E.pos.distanceTo(Z.at) < Z.r) this.stun(E, 1); this.wells.splice(i, 1); }   // Undertow, pressed: dazed as it lets go
    }
    for (let i = this.gzones.length - 1; i >= 0; i--) {
      const Z = this.gzones[i]; Z.t -= dt; Z.tick -= dt; if (Z.B === undefined) Z.B = this.spells.groundOn(Z.at, Z.r, Z.t); if (Z.B) Z.B.t = Math.max(0.01, Z.t); this.spells.licks(Z.at, Z.r, dt);   // (NOTES 499) on the floor (it burned in mid air where the blast had been), steadily (it came in bursts, twice a second)
      if (Z.tick <= 0) {
        Z.tick = 0.5;
        for (const E of G.enemies) if (!E.dead && !E.burrowed && Math.hypot(E.pos.x - Z.at.x, E.pos.z - Z.at.z) < Z.r && Math.abs(E.pos.y - Z.at.y) < 260) this.dealDamage(E, Z.dps * 0.5, E.pos, V3(0, 0, 0), false, 0, true, 0, Z.dps * 0.3, 0, 0, [1, 0.6, 0.2]);
        if (Z.mark) for (const E of G.enemies) if (!E.dead && Math.hypot(E.pos.x - Z.at.x, E.pos.z - Z.at.z) < Z.r && Math.abs(E.pos.y - Z.at.y) < 260) { E.markAmt = Math.max(E.markUntil > G.time ? E.markAmt || 0 : 0, Z.mark); E.markUntil = Math.max(E.markUntil || 0, G.time + 0.8); }   // Scorched Earth: what stands in it takes more from everything
      }
      if (Z.t <= 0) this.gzones.splice(i, 1);
    }
    this.tickFuseZones(dt);
  }
  // ---- fused elemental parts (the Compressor's Fusion). d: the hit's worth for this part.
  fuseProc(kind, d, T, alive, at) {
    const G = this.game, near = (c, r, skip) => G.enemies.filter((E) => E !== skip && !E.dead && !E.emerging && E.pos.distanceTo(c) < r).sort((a, b) => a.pos.distanceTo(c) - b.pos.distanceTo(c));
    const c = alive ? T.pos.clone() : at.clone(), zap = (from, E, col) => { G.fx.arc(from.clone().add(V3(0, 60, 0)), E.pos.clone().add(V3(0, 60, 0)), col); this.flatNow = this.flat; this.dealDamage(E, d * 0.6, E.pos, V3(0, 0, 0), false, 0, true, 0, 0, 0, 0, col); };
    // (NOTES 251) Effect Range and Effect Duration on the gun that set it off: every reaction's reach and area grow with
    // the first, and its clouds, vents and delayed bursts last longer with the second (burn and slow already did)
    const KR = 1 + Math.max(0, this.stat('ExplosionRadius')), KD = 1 + Math.max(0, this.stat('EffectDuration'));
    (this.fzones || (this.fzones = []));
    // a zone near one of the same kind feeds it instead of stacking another on top: one storm, not a ceiling of them
    const addZone = (Z) => { Z.flat = this.flat; const o = this.fzones.find((q) => q.kind === Z.kind && Math.hypot(q.at.x - Z.at.x, q.at.z - Z.at.z) < q.r * 0.8); if (o) { o.t = Math.max(o.t, Z.t); o.d = Math.max(o.d, Z.d); if (Z.burn) o.burn = true; } else if (this.fzones.length < 4) this.fzones.push(Z); };
    switch (kind) {
      case 'fire+ice':   // Steam Vent
        if (alive) { T.applyBurn(d, 3); T.applySlow(0.4, 2.5); }
        addZone({ kind: 'steam', at: c, r: 240 * KR, t: 3 * KD, tick: 0, d });
        if (G.time - (this.steamFx || -9) > 0.6) { this.steamFx = G.time; G.fx.frostBurst(c, 240 * KR, [0.95, 0.95, 1]); } this.play('S_Frost', 0.35, 0.7);
        break;
      case 'fire+shock': {   // Plasma Arc
        const col = [1, 0.6, 0.25]; if (alive) T.applyBurn(d, 3);
        let from = c; for (const E of near(c, 650 * KR, alive ? T : null).slice(0, 3)) { zap(from, E, col); E.applyBurn(d, 3); from = E.pos; }
        this.play('S_Zap', 0.4, 1.2); break;
      }
      case 'fire+blood':   // Boiling Blood
        if (alive) { T.applyBurn(d, 3); T.applyBleed(d); T.boilT = G.time + 4 * KD; T.reactKR = KR; T.boilD = d; }
        break;
      case 'ice+shock':   // Storm Cloud
        if (alive) T.applySlow(0.35, 2);
        addZone({ kind: 'cloud', at: c.clone().add(V3(0, 260, 0)), r: 260 * KR, t: 4 * KD, tick: 0, d });
        this.play('S_Zap', 0.35, 0.8); break;
      case 'ice+blood':   // Black Ice
        if (alive) { T.applySlow(0.45, 3); T.applyBleed(d * 2.6); T.shatterT = G.time + 3 * KD; T.reactKR = KR; G.fx.frostBurst(T.pos, 90); }
        break;
      case 'shock+blood': {   // Hemorrhage
        const col = [0.9, 0.25, 0.45]; if (alive) T.applyBleed(d);
        let from = c; for (const E of near(c, 600 * KR, alive ? T : null).slice(0, 2)) { zap(from, E, col); E.applyBleed(d); from = E.pos; }
        this.play('S_Zap', 0.4, 1.05); break;
      }
      // the trios (cores.js TRIOS): three elements on one gun, with the Crucible
      case 'fire+ice+shock':   // Tempest: a storm that burns, chills and strikes everything under it
        if (alive) { T.applyBurn(d, 3); T.applySlow(0.4, 2); }
        addZone({ kind: 'cloud', burn: true, at: c.clone().add(V3(0, 260, 0)), r: 300 * KR, t: 4 * KD, tick: 0, d });
        this.play('S_Zap', 0.4, 0.7); break;
      case 'fire+ice+blood':   // Thermal Shock: all three, and when it dies all three go out from it
        if (alive) { T.applyBurn(d, 3); T.applySlow(0.45, 3); T.applyBleed(d * 1.5); T.thermT = G.time + 4 * KD; T.reactKR = KR; T.thermD = d; G.fx.frostBurst(T.pos, 80, [1, 0.8, 0.85]); }
        break;
      case 'fire+blood+shock': {   // Bloodstorm: lightning through four, each set alight and bleeding
        const col = [1, 0.4, 0.35]; if (alive) { T.applyBurn(d, 3); T.applyBleed(d * 1.6); }
        let from = c; for (const E of near(c, 700 * KR, alive ? T : null).slice(0, 4)) { zap(from, E, col); E.applyBurn(d, 3); E.applyBleed(d * 1.6); from = E.pos; }
        this.play('S_Zap', 0.45, 1.15); break;
      }
      case 'ice+blood+shock': {   // Black Lightning: lightning through three, each chilled and bleeding twice as fast
        const col = [0.6, 0.7, 1]; if (alive) { T.applySlow(0.45, 3); T.applyBleed(d * 2); }
        let from = c; for (const E of near(c, 650 * KR, alive ? T : null).slice(0, 3)) { zap(from, E, col); E.applySlow(0.45, 3); E.applyBleed(d * 2); from = E.pos; }
        this.play('S_Zap', 0.45, 0.9); break;
      }
    }
  }
  // ---- the unlockable parts (see cores.js)
  heatSink(from) { const T = this.game.time; if (T - (this.hsAt || -9) < 0.25) return; this.hsAt = T; this.abilityCd = Math.max(0, this.abilityCd - this.S.HeatSink); if (from && T - (this.hsFx || -9) > 0.6) { this.hsFx = T; this.game.fx.toward('sink', from.clone(), this.eye().add(V3(0, -60, 0))); } }
  ridersOnHit(E, dealt, killed, at, fromProc, gunStatus) {
    const G = this.game, S = this.S;
    if (S.HeatSink && gunStatus && !fromProc) this.heatSink(at);
    if (S.Accelerant && E.burnT > 0 && G.time - (E.accAt || -9) > 0.3) { E.accAt = G.time; for (const O of G.enemies) if (O !== E && !O.dead && O.pos.distanceTo(E.pos) < 200) O.applyBurn(Math.max(E.burnDps * 0.5, dealt * 0.15), 2); }
    if (killed || fromProc) return;
    // ---- the challenge parts
    if (S.PinBolt && !E.isBoss && !(E.pinT > G.time)) {   // a wall right behind it: pinned
      const back = E.pos.clone().sub(this.pos).setY(0); if (back.lengthSq() > 1) { back.normalize(); const w = G.phys.raycast(E.pos.clone().add(V3(0, 40, 0)), back, 150 + (E.radius || 30)); if (w && Math.abs(w.normal.y) < 0.4) { E.pinT = G.time + 0.8 * S.PinBolt; this.stun(E, 0.8 * S.PinBolt); G.fx.sparks(w.point, w.normal, [0.85, 0.9, 1], 6); E.pinAt = w.point.clone(); G.fx.partHit('pin', w.point.clone()); } }
    }
    if (S.HollowCharge && (E.staggerT > 0 || E.pinT > G.time) && G.time - (E.hcAt || -9) > 0.5 && this.procDepth < 1) {   // hit them while they cannot move
      E.hcAt = G.time; this.procDepth++; this.explodeAt(E.pos.clone().add(V3(0, 40, 0)), 160 * (1 + this.stat('ExplosionRadius')), dealt * S.HollowCharge, 0.4, true, false, [1, 0.6, 0.25], null, true); this.procDepth--;
    }
    if (S.Grapeshot && this.procDepth < 1 && Math.random() < S.Grapeshot) {   // the round comes apart in them
      const T = G.enemies.filter((O) => O !== E && !O.dead && !O.burrowed && O.pos.distanceTo(E.pos) < 380).sort((a, b) => a.pos.distanceTo(E.pos) - b.pos.distanceTo(E.pos)).slice(0, 3);
      this.procDepth++; for (const O of T) { G.fx.tracer(E.pos.clone().add(V3(0, 50, 0)), O.pos.clone().add(V3(0, 50, 0)), [0.85, 0.75, 0.55], 2, 0.1); this.dealDamage(O, dealt * 0.3, O.pos, O.pos.clone().sub(E.pos).normalize(), false, 0.3, true); } this.procDepth--;
    }
    if (S.EchoHit) {   // every sixth hit rings again
      E.echoN = (E.echoN || 0) + 1;
      if (E.echoN >= 6) { E.echoN = 0; const amt = dealt * S.EchoHit, sp = S.EchoSplash || 0; setTimeout(() => { if (!E.dead && !this.dead) { this.dealDamage(E, amt, E.pos, V3(0, 0, 0), false, 0.5, true, 0, 0, 0, 0, [0.6, 0.85, 1]); G.fx.partHit('echo', E.pos.clone().add(V3(0, 30, 0)));
        if (sp > 0) for (const K of G.enemies) if (K !== E && !K.dead && !K.burrowed && K.pos.distanceTo(E.pos) < 260) this.dealDamage(K, amt * sp, K.pos, V3(0, 0, 0), false, 0, true, 0, 0, 0, 0, [0.6, 0.85, 1]); } }, 400); }   // Echo Chamber, pressed: it rings round them too
    }
    if (S.MarkHit && !(E.markUntil > G.time) && Math.random() < S.MarkHit) { E.markAmt = Math.max(E.markAmt || 0, 0.25); E.markUntil = G.time + 4; G.fx.partHit('mark', E.pos.clone().add(V3(0, E.half + 30, 0))); }
    if (S.StaticBuild && this.procDepth < 1) {   // eight hits and it lets go
      E.statN = (E.statN || 0) + 1;
      if (E.statN >= 8) { E.statN = 0; this.procDepth++; let from = E, hitSet = new Set([E]), dmg = dealt * 0.6 * S.StaticBuild;
        for (let j = 0; j < 3; j++) { let O = null, od = 520; for (const K of G.enemies) { if (hitSet.has(K) || K.dead || K.burrowed) continue; const d = K.pos.distanceTo(from.pos); if (d < od) { od = d; O = K; } } if (!O) break; hitSet.add(O); G.fx.tracer(from.pos.clone().add(V3(0, 60, 0)), O.pos.clone().add(V3(0, 60, 0)), [0.72, 0.66, 1], 3, 0.15); this.dealDamage(O, dmg, O.pos, V3(0, 0, 0), false, 0.3, true); O.shockT = G.time + 1.2; if (!O.dead)  from = O; }
        this.procDepth--; }
    }
    if (S.WoundStagger && E.bleedT > 0 && !E.isBoss && G.time - (E.woundT || -9) > 2) { E.woundT = G.time; this.stun(E, 0.35); G.fx.partHit('stagger', at.clone()); }
    if (S.Lodestone && this.procDepth < 1) {   // Lodestone: charges build on an enemy and go off (fewer the higher it is)
      E.lode = (E.lode || 0) + 1; E.lodeN = Math.max(2, Math.round(S.Lodestone)); G.fx.sparks(at, UP, [0.7, 0.7, 0.85], 2);
      if (E.lode >= Math.max(2, Math.round(S.Lodestone))) { E.lode = 0; this.procDepth++; this.explodeAt(E.pos.clone().add(V3(0, 50, 0)), 200 * (1 + this.stat('ExplosionRadius')), dealt * 1.5, 0.5, true, false, [0.7, 0.75, 1], null); this.procDepth--; }
    }
    if (S.Tether && !(E.tetherUntil > G.time)) {   // Tether: to the nearest other enemy
      let O = null, od = 700; for (const K of G.enemies) { if (K === E || K.dead || K.burrowed || K.tetherUntil > G.time) continue; const d = K.pos.distanceTo(E.pos); if (d < od) { od = d; O = K; } }
      if (O) { E.tetherTo = O; O.tetherTo = E; E.tetherUntil = O.tetherUntil = G.time + 3; E.tetherK = O.tetherK = S.Tether; if (S.TetherSlow) { E.applySlow(S.TetherSlow, 3); O.applySlow(S.TetherSlow, 3); } }   // Tether, pressed: slowed
    }
  }
  // what is dealt to one end of a tether, the other end takes a share of (called from dealDamage's end and the enemies' own bleeding and burning)
  tetherShare(E, dealt) {
    const O = E.tetherTo; if (!O || O.dead || !(E.tetherUntil > this.game.time) || this.tethering) return;
    this.tethering = true; this.dealDamage(O, dealt * (E.tetherK || 0.25), O.pos, V3(0, 0, 0), false, 0, true, 0, 0, 0, 0, [0.75, 0.85, 1]); this.tethering = false;
  }
  ridersOnKill(E) {
    const G = this.game, S = this.S, st = { burn: E.burnT > 0, bleed: E.bleedT > 0, chill: E.slowT > 0 };
    if (S.Contagion && (st.burn || st.bleed || st.chill) && Math.random() < S.Contagion) {   // the status goes on to the next one (two, pressed)
      const L = G.enemies.filter((K) => K !== E && !K.dead && !K.burrowed && K.pos.distanceTo(E.pos) < 700).sort((a, b) => a.pos.distanceTo(E.pos) - b.pos.distanceTo(E.pos)).slice(0, S.ContagionTwo ? 2 : 1);
      for (const O of L) { G.fx.arc(E.pos.clone().add(V3(0, 60, 0)), O.pos.clone().add(V3(0, 60, 0)), [0.6, 0.95, 0.35]); if (st.burn) O.applyBurn(E.burnDps, Math.max(2, E.burnT)); if (st.bleed) O.applyBleed(E.bleedDps * Math.max(1, E.bleedT)); if (st.chill) O.applySlow(E.slowAmt, Math.max(1.5, E.slowT)); }
    }
    if (S.Shatter && st.chill) { G.fx.frostBurst(E.pos, 300); for (const K of G.enemies) if (K !== E && !K.dead && K.pos.distanceTo(E.pos) < 300) K.applySlow(0.5, 2.5); }
    if (S.Pyre && st.burn) { G.fx.fireBurst(E.pos, 280); const d = Math.max(E.burnDps || 0, this.power() * 0.3); for (const K of G.enemies) if (K !== E && !K.dead && K.pos.distanceTo(E.pos) < 280) K.applyBurn(d, 3); }   // Fire III
    if (S.Bloodburst && st.bleed) { G.fx.bloodBurst(E.pos, 260); const d = Math.max((E.bleedDps || 0) * 2, this.power() * 0.6); for (const K of G.enemies) if (K !== E && !K.dead && K.pos.distanceTo(E.pos) < 260) K.applyBleed(d); }   // Blood III
    if (S.Splitter && this.shotCtx && !this.splitting && this.procDepth < 1 && Math.random() < S.Splitter) {   // Splitter: two seekers from what it killed
      const from = E.pos.clone().add(V3(0, 70, 0)), base = this.shotCtx.base || this.power();
      let n = 0; for (const K of G.enemies) { if (K === E || K.dead || K.burrowed || K.pos.distanceTo(E.pos) > 1400) continue;
        const dir = K.pos.clone().sub(from).normalize().add(V3(0, 0.5, 0)).normalize();
        G.projectiles.spawn({ pos: from.clone(), vel: dir.multiplyScalar(1500), damage: base * 0.5, splash: 0, fromProc: true, procCoef: 0, target: K, homing: 8, life: 2, kind: 'Dagger', color: lin(1, 0.85, 0.45), radius: 6, burn: this.W.burn || 0, slow: this.W.slow || 0 });
        if (++n >= 2) break; }
    }
  }
  staticLanding() {
    const G = this.game, L = G.enemies.filter((E) => !E.dead && !E.burrowed && E.pos.distanceTo(this.pos) < 480).slice(0, 4), feet = V3(this.pos.x, this.pos.y - 88, this.pos.z);
    G.fx.ring(feet, 480, [0.6, 0.55, 1], 0.3);
    for (const E of L) { G.fx.arc(feet.clone().add(V3(0, 20, 0)), E.pos.clone().add(V3(0, 60, 0)), [0.65, 0.6, 1]); this.dealDamage(E, this.power() * 0.5, E.pos, V3(0, 0, 0), false, 0, true, 0, 0, 0, 0, [0.65, 0.6, 1]); if (!E.isBoss) this.stun(E, 0.4); E.shockT = G.time + 3; }
    if (L.length) this.play('S_Zap', 0.5, 1.1);
  }
  onDashBuffs() {
    const G = this.game, S = this.S, at = this.pos.clone(), feet = V3(at.x, at.y - 85, at.z), f = this.forward(); f.y = 0; f.normalize();
    if (S.KineticPlate) this.kinetic = Math.min(2, (this.kinetic || 0) + 1);
    if (S.EmberDash) for (let k = 0; k < 4; k++) this.gzones.push({ at: feet.clone().addScaledVector(f, k * 110), r: 110, t: 3, tick: 0, dps: this.power() * 0.35 });
    if (S.SmokeStep || S.Decoy) {
      const kind = S.Decoy ? 'decoy' : 'smoke', P = this;
      this.lure = { kind, pos: at.clone(), until: G.time + 2, r: kind === 'decoy' ? 1400 : 340, target: { pos: at.clone(), vel: V3(0, 0, 0), dead: false, fresh: true, body: this.body, lastSwingStart: -9, receiveDamage() {}, applyKnockback() {}, eye: () => at.clone() } };
      if (S.SmokeStep) for (let k = 0; k < 14; k++) { const a = Math.random() * 6.28, r = Math.random() * 300; G.fx.add({ pos: V3(at.x + Math.cos(a) * r, at.y - 60 + Math.random() * 80, at.z + Math.sin(a) * r), vel: V3(0, 40, 0), drag: 1, life: 2, size0: 120, size1: 220, c0: [0.55, 0.55, 0.6, 0.6], c1: [0.55, 0.55, 0.6, 0], tex: 'FX_Puff' }); }
      if (S.Decoy) { if (this.decoyMesh) G.scene.remove(this.decoyMesh); const m = mkDecoy(), fl = G.phys.raycastDown(at, 700, true); m.position.set(at.x, fl ? fl.point.y : feet.y, at.z); m.rotation.y = this.yaw; m.scale.setScalar(0.05); m.traverse((o) => { o.frustumCulled = false; }); G.scene.add(m); this.decoyMesh = m; P.decoyT = G.time + 2; }   /* (NOTES 534) a gnome of straw */
    }
  }
  afterHurt(E) {
    const G = this.game, S = this.S;
    if (S.Backlash) {   // the element of the gun in your hands goes back into whatever hit you
      const W = this.W, els = this.wield ? {} : this.elemsOf(this.slot), has = (n) => !!els[n];
      const A = !this.wield && this.slot.def >= 0 ? attuneOf(W.name) : null, pw = this.power();
      let did = false;
      if ((W && W.burn) || has('fire') || (A && A.id === 'ember')) { E.applyBurn(pw * 0.4, 3); did = true; }
      if ((W && W.slow) || has('ice') || (A && A.id === 'frost')) { E.applySlow(0.45, 2.5); did = true; }
      if (has('blood') || (A && A.id === 'venom')) { E.applyBleed(pw * 0.6); did = true; }
      if ((W && W.chains) || has('shock') || (A && A.id === 'storm')) { E.shockT = G.time + 3; this.dealDamage(E, pw * 0.3, E.pos, V3(0, 0, 0), false, 0, true, 0, 0, 0, 0, [0.65, 0.8, 1]); did = true; }
      if (!did && !E.isBoss) this.stun(E, 0.3);
    }
    if (S.LastStand && this.health < this.maxHealth * 0.3 && G.time > (this.lsReady || 0)) {
      this.lsReady = G.time + 60; G.fx.ring(this.pos, 900, [1, 0.35, 0.3], 0.6); G.hud.floater(this.pos.clone().add(V3(0, 70, 0)), 'LAST STAND', [1, 0.4, 0.35], 1.4); this.play('S_Frost', 0.6, 0.5);
      for (const K of G.enemies) if (!K.dead && K.pos.distanceTo(this.pos) < 900) K.applySlow(0.5, 3);
    }
  }
  tickBodyBuffs(dt) {
    const G = this.game, S = this.S; if (this.dead) return;
    if (this.decoyMesh) {   // it springs up, rocks on its stake, and tips over when its time is up
      const m = this.decoyMesh, a = 2 - ((this.decoyT || 0) - G.time), z = a - 2;
      if (z > 0.3) { G.scene.remove(m); this.decoyMesh = null; }
      else { const up = Math.min(1, a / 0.16), k = up < 1 ? up * (2.1 - 1.1 * up) : 1 + 0.08 * Math.exp(-(a - 0.16) * 9) * Math.cos((a - 0.16) * 26); m.scale.set(1 / Math.sqrt(Math.max(0.2, k)) * Math.min(1, up * 1.6), k, 1 / Math.sqrt(Math.max(0.2, k)) * Math.min(1, up * 1.6)); m.rotation.z = Math.sin(a * 11) * 0.09 * Math.exp(-a * 0.7); m.rotation.x = z > 0 ? 1.45 * (z / 0.3) ** 1.7 : 0; }
    }
    if (S.FrostWake && this.sliding) for (const E of G.enemies) if (!E.dead && E.pos.distanceTo(this.pos) < 170) E.applySlow(0.4, 2);
    // HolsterReload: a gun on the belt with Holster Loader fills itself after a moment
    for (let i = 0; i < this.maxSlots; i++) { const Q = this.weapons[i]; if (!Q || Q.def < 0 || (i === this.active && !this.wield)) { if (Q) Q.holT = 0; continue; }
      let hv = 0; for (const u of (Q.cores || []).concat(...(Q.packs || []))) for (const m of DATA.upgrades[u].mods || []) if (m[0] === 'HolsterReload') hv = Math.max(hv, m[1]);
      const hm = this.stat('HolsterMod');   // (NOTES 262) the Holster character mod
      if (!hv && !hm) continue;
      Q.holT = (Q.holT || 0) + dt; if (Q.holT > Math.max(0.5, Math.min(hv ? 3 - 0.5 * hv : 9, hm ? 3.5 - hm : 9))) { const need = this.magSize(Q) - Q.ammo, take = Math.min(need, Q.reserve); if (take > 0) { Q.ammo += take; Q.reserve -= take; } } }
    this.bodyT = (this.bodyT || 0) - dt; if (this.bodyT > 0) return; this.bodyT = 0.5;
    let bleeders = 0, burners = 0;
    for (const E of G.enemies) {
      if (E.dead || E.burrowed) continue; const d = E.pos.distanceTo(this.pos);
      if (S.BloodBank && E.bleedT > 0 && d < 500) bleeders++;
      if (S.HeatShield && E.burnT > 0 && d < 600) burners++;
      if (S.Lantern && d < 400 && (E.burnT > 0 || E.bleedT > 0 || E.slowT > 0 || E.shockT > G.time)) E.applySlow(Math.min(0.85, (E.slowT > 0 ? E.slowAmt : 0) + S.Lantern * 0.5), 0.6);
      if (E.tetherUntil > G.time && E.tetherTo && !E.tetherTo.dead && E.tetherTo.tetherTo === E && Math.random() < 0.35) G.fx.arc(E.pos.clone().add(V3(0, 60, 0)), E.tetherTo.pos.clone().add(V3(0, 60, 0)), [0.7, 0.85, 1]);
    }
    if (bleeders) this.combatHeal(Math.min(3, bleeders) * S.BloodBank * 0.5);
    if (burners && this.shieldReady()) this.overshield = Math.min(this.shieldCap(), this.overshield + burners * S.HeatShield * 0.35);
  }
  // Quartermaster: what a cleared room gives back
  onRoomClear() { if (this.S.RoomReserve) for (let i = 0; i < this.maxSlots; i++) { const Q = this.weapons[i]; if (Q && Q.def >= 0) Q.reserve = Math.min(this.reserveSize(Q), Q.reserve + Math.ceil(this.reserveSize(Q) * Math.min(1, this.S.RoomReserve * 3))); } }   // a room is three of the old ones: three times the refill
  tickFuseZones(dt) {
    const G = this.game, Z0 = this.fzones; if (!Z0 || !Z0.length) return;
    for (let i = Z0.length - 1; i >= 0; i--) {
      const Z = Z0[i]; Z.t -= dt; Z.tick -= dt;
      const under = () => G.enemies.filter((E) => !E.dead && !E.burrowed && Math.hypot(E.pos.x - Z.at.x, E.pos.z - Z.at.z) < Z.r && E.pos.y < Z.at.y + 120 && E.pos.y > Z.at.y - (Z.kind === 'cloud' ? 520 : 260));
      if (Z.kind === 'steam') {
        if (Math.random() < dt * 26) { const a = Math.random() * 6.28, r = Math.random() * Z.r; G.fx.add({ pos: V3(Z.at.x + Math.cos(a) * r, Z.at.y + 20, Z.at.z + Math.sin(a) * r), vel: V3(0, 90 + Math.random() * 60, 0), drag: 1.2, gravity: -40, life: 0.9, size0: 60, size1: 150, c0: [0.92, 0.92, 0.96, 0.4], c1: [0.92, 0.92, 0.96, 0], tex: 'FX_Puff' }); }
        if (Z.tick <= 0) { Z.tick = 0.5; for (const E of under()) { this.flatNow = Z.flat; this.dealDamage(E, Z.d * 0.17, E.pos, V3(0, 0, 0), false, 0, true, 0, Z.d * 0.15, 0, 0, [1, 0.9, 0.8]); E.applySlow(0.4, 1); } }
      } else if (Z.kind === 'cloud') {
        if (Math.random() < dt * 16) { const a = Math.random() * 6.28, r = Math.random() * Z.r * 0.9; G.fx.add({ pos: V3(Z.at.x + Math.cos(a) * r, Z.at.y + (Math.random() - 0.5) * 30, Z.at.z + Math.sin(a) * r), vel: V3((Math.random() - 0.5) * 30, 0, (Math.random() - 0.5) * 30), drag: 1, gravity: 0, life: 0.9, size0: 80, size1: 120, c0: [0.46, 0.5, 0.66, 0.4], c1: [0.46, 0.5, 0.66, 0], tex: 'FX_Puff' }); }
        if (Z.burn && Math.random() < dt * 5) { const a = Math.random() * 6.28, r = Math.random() * Z.r * 0.7; G.fx.glowAt(V3(Z.at.x + Math.cos(a) * r, Z.at.y - 10, Z.at.z + Math.sin(a) * r), [1, 0.45, 0.12], 160, 0.25); }   // Tempest: fire flickering inside it
        if (Z.tick <= 0) { Z.tick = 0.6; const L = under(); for (const E of L) { E.applySlow(0.35, 1); if (Z.burn) E.applyBurn(Z.d * 0.35, 1.5); } L.sort(() => Math.random() - 0.5).slice(0, 2).forEach((E) => { G.fx.arc(Z.at.clone().add(V3((Math.random() - 0.5) * 80, -20, (Math.random() - 0.5) * 80)), E.pos.clone().add(V3(0, 60, 0)), [0.65, 0.8, 1]); this.flatNow = Z.flat; this.dealDamage(E, Z.d * 0.5, E.pos, V3(0, 0, 0), false, 0, true, 0, 0, 0, 0, [0.65, 0.8, 1]); }); if (L.length) this.play('S_Zap', 0.25, 1.3); }
      }
      if (Z.t <= 0) Z0.splice(i, 1);
    }
  }
  meleeSwing(power = false, charge = 0) {
    const W = MELEE[this.meleeDef], sp = this.meleeSpeed();
    this.meleeBuffer = 0; this.swingAt = this.game.time;
    const step = power ? 2 : this.meleeComboT > 0 ? (this.meleeCombo + 1) % 3 : 0;
    this.meleeCombo = step; this.meleeHeavy = step === 2; this.meleeBig = power; this.meleeChargeHit = power ? charge : 0;   // `big`: the wound-up heavy blow
    // a swing thrown out of a dash is a thrust: longer, harder, and it goes through the whole line
    this.meleeThrust = !power && (this.dashT > 0 || (this.sinceDash !== undefined && this.sinceDash < 0.3));
    if (this.meleeThrust) this.game.hud.floater(this.eye().add(this.forward().multiplyScalar(140)), 'DASH STRIKE', [0.6, 0.9, 1], 1.1);
    const chain = !power && this.meleeComboT > 0 ? 0.88 : 1;   // a swing thrown straight after another comes out quicker: the chain has a rhythm
    const cd = W.cd / sp * chain * (power ? 1.3 + 0.3 * charge : this.meleeHeavy ? 1.2 : 1);
    this.meleeCd = cd; this.meleeComboT = cd + 0.55; this.meleeHitT = W.wind / sp * (power ? 1.7 : this.meleeHeavy ? 1.3 : 1);
    this.game.vm.meleeSwing(W, step, Math.max(0.16, cd * 0.8));
    this.play(this.meleeHeavy ? 'S_SwingBig' : 'S_Swing', 0.7, Math.max(0.75, Math.min(1.2, 1.4 - W.cd)), 0.06);   // heavier weapons cut the air lower
    // step in toward the nearest target in front so swings connect
    const T = this.meleeTargets(this.meleeRange() * 2.4, 70)[0];
    if (T) { const d = flat(T.pos.clone().sub(this.pos)); const gap = d.length() - T.radius - this.meleeRange() * 0.7; if (gap > 0) { d.normalize(); this.vel.x += d.x * Math.min(950, gap * 8); this.vel.z += d.z * Math.min(950, gap * 8); } }   // a swing carries you in: a long step toward whatever is in front
    // the view goes with the swing: it leans and turns the way the weapon travels, and the hit knocks it back
    { const side = (step === 2 ? 0 : step === 0 ? -1 : 1) * (this.wield ? 1 : -1); this.meleeSide = side; this.addKick(step === 2 ? -1.6 : 0.3, side * 1.5); this.swingRoll = side * (this.meleeHeavy ? 0 : 3.2); }
    // and you turn a little to face what you are swinging at, so a near miss becomes a hit
    if (T) { const d = T.pos.clone().sub(this.pos), want = Math.atan2(-d.x, -d.z); let e = want - this.yaw; e = Math.atan2(Math.sin(e), Math.cos(e)); this.meleeTurn = clamp(e * 0.5, -0.14, 0.14); }
    this.fovKick += this.meleeHeavy ? 5 : 2.5;
  }
  meleeStrike() {
    const G = this.game, W = MELEE[this.meleeDef], heavy = this.meleeHeavy, big = this.meleeBig;
    const chg = this.meleeChargeHit || 0, thrust = this.meleeThrust;
    const range = this.meleeRange() * (thrust ? 1.5 : big ? 1.1 + 0.15 * chg : heavy ? 1.1 : 1), arc = thrust ? 40 : W.arc * (1 + this.stat('MeleeArc')) * (heavy ? 1.15 : 1);
    const T = this.meleeTargets(range, arc).slice(0, Math.round(this.meleeCleave() + (thrust ? 3 : big ? 1 + Math.round(2 * chg) : heavy ? 1 : 0)));
    if ((heavy || big) && this.S.BladeWave) this.bladeWave(W.dmg * this.meleePower() * 1.6 * this.S.BladeWave * (1 + 0.06 * Math.max(0, effRound(G.round) - 1)), T);
    if (G.descent && G.descent.rule) G.shotAt(this.eye(), this.forward(), range, W.dmg * this.meleePower());   // (NOTES 377)
    if (!T.length) {
      const hit = G.phys.raycast(this.eye(), this.forward(), range);   // steel on stone
      if (hit) { G.fx.sparks ? G.fx.sparks(hit.point, hit.normal) : G.fx.flash(hit.point, lin(1, 0.8, 0.4), 30, 0.12, false); this.play('S_HitWall', 0.6, 1.1, 0.1); this.addShake(0.2); }
      return;
    }
    const f = this.forward();
    this.meleeHitting = true;
    let base = W.dmg * this.meleePower() * (1 + 0.1 * (this.flow || 0)) * (thrust ? 1.5 : big ? 1.5 + 1.4 * chg : heavy ? 1.6 : 1) * (heavy ? 1 + this.stat('MeleeHeavy') : 1) * (1 + 0.06 * Math.max(0, effRound(G.round) - 1));
    let killed = 0, dealt = 0;
    for (const E of T) {
      const dir = safeN2(flat(E.pos.clone().sub(this.pos))), at = E.pos.clone().addScaledVector(dir, -E.radius * 0.6); at.y = Math.min(E.pos.y + E.half * 0.5, this.eye().y - 10);
      let dmg = base * Math.max(0.55, 1 - 0.15 * T.indexOf(E));   // the swing loses force as it passes through bodies: nearest first, 15% less each
      const ex = this.stat('MeleeExecute');
      if (ex > 0 && !E.isBoss && !E.elite && E.health / E.maxHealth < ex) dmg = Math.max(dmg, E.health + E.shield + 1);
      const hp0 = E.health + (E.shield || 0);
      this.dealDamage(E, dmg, at, dir, false, 1, false, (W.crit || 0) + this.stat('MeleeCrit'), (W.burn || 0) + this.stat('MeleeBurn'), W.slow || 0, (W.money || 0) + this.stat('MeleeMoney'), heavy ? [1, 0.75, 0.3] : undefined);
      const did = Math.max(0, hp0 - Math.max(0, E.health) - (E.shield || 0)); dealt += did;
      if (this.lastCrit && this.S.CritStun && !E.dead && !E.isBoss) { this.stun(E, this.S.CritStun); G.fx.sparks(at, dir.clone().negate(), [1, 0.85, 0.3], 6); G.hud.floater(at.clone().add(V3(0, 50, 0)), 'DAZED', [1, 0.85, 0.3], 0.9); }
      const bleed = (W.bleed || 0) + this.stat('MeleeBleed'); if (bleed > 0 && !E.dead) E.applyBleed(dmg * bleed);
      if (!E.dead && !E.isBoss) E.applyKnock(dir.clone().multiplyScalar(W.knock * (1 + this.stat('MeleeKnock')) * (heavy ? 1.5 : 1)).add(V3(0, heavy ? 420 : 220, 0)));
      // a hit rocks them: ordinary enemies stumble and their next attack is put off, so trading blows is a choice you make badly
      if (!E.dead && !E.isBoss) { const st = (heavy ? 0.7 : 0.35) * (E.elite ? 0.5 : 1); const all = big && chg >= 1; E.applyStun(all ? Math.max(st, 1) : st, st + 0.25); if (all) E.applySlow(0.8, 1.2); }
      if (heavy && !E.dead && !E.isBoss && this.S.MeleeStun) { E.applyStun(this.S.MeleeStun); E.applySlow(0.9, this.S.MeleeStun); }
      const shock = (W.shock || 0) + this.stat('MeleeShock');
      if (shock > 0) { let n = 0; for (const O of G.enemies) { if (n >= 2) break; if (O === E || O.dead || T.includes(O) || O.pos.distanceTo(E.pos) > 420) continue; n++; this.dealDamage(O, dmg * shock, O.pos, dir, false, 0, true); G.fx.flash(O.pos, lin(0.5, 0.8, 1), 60, 0.15, true); } if (n) this.play('S_Zap', 0.5, 1.1, 0.1); }
      G.fx.withSap(E.sap, () => G.fx.fleshHit(at, dir, E.bodyScale * (heavy ? 1.5 : 1.1), true));
      G.fx.flash(at, heavy ? [1, 0.8, 0.45] : [1, 0.95, 0.85], heavy ? 150 : 95, 0.09, true); G.fx.sparks(at, dir.clone().negate(), heavy ? [1, 0.8, 0.4] : [1, 0.95, 0.85], heavy ? 9 : 5);
      if (E.dead) { killed++; Meta.bump('meleeKills'); }
    }
    // feel: a kick and a thump scaled by how hard and how many (NOTES 547: no moment of slow motion any more, here or in the other three places of this file)
    this.flowWin = 0.24;   // the beat to press on
    this.addShake((heavy ? 0.9 : 0.4) + Math.min(0.4, T.length * 0.1)); this.fovKick += heavy ? 6 : 3;
    this.addKick(heavy ? 2.2 : 0.5, -(this.meleeSide || 0) * (1.6 + Math.min(1.2, T.length * 0.4))); this.swingRoll = -(this.meleeSide || 0) * 2.2;   // the blade bites and stops: the view jolts back against the swing
    G.vm.mBite = heavy ? 1 : 0.6;
    { const blunt = ['bat', 'sledge', 'prod', 'shovel', 'brand', 'wrench', 'knuckles'].includes(W.model); this.play(blunt ? 'S_Blunt' : 'S_Blade', 0.9, heavy ? 0.8 : 1, 0.08); if (heavy) this.play('S_HitFlesh2', 0.7, 0.8, 0.08); }
    G.audio.gunPunch(heavy ? 0.9 : 0.45);
    if (W.quake && heavy) { G.fx.quake(V3(this.pos.x, this.pos.y - 85, this.pos.z).addScaledVector(flat(f).normalize(), 120), 380); for (const E of G.enemies) if (!E.dead && !T.includes(E) && E.pos.distanceTo(this.pos) < 420) { this.dealDamage(E, base * 0.4, E.pos, safeN2(flat(E.pos.clone().sub(this.pos))), false, 0, true); if (!E.isBoss) E.applyKnock(safeN2(flat(E.pos.clone().sub(this.pos))).multiplyScalar(700).add(V3(0, 380, 0))); } }
    const leech = (W.leech || 0) + this.stat('MeleeLifesteal'); if (leech > 0) this.combatHeal(Math.min(12, dealt * leech));
    if (this.spells) this.spells.meleeHit();   // Bloodrage: a swing that lands heals a little
    if (this.stat('MeleeGuard') > 0) this.meleeGuardT = 2;
    if (killed) {
      if (this.procDepth < 2) this.runProcs('OnMeleeKill', null, this.pos, 0, 1);
      if (this.stat('MeleeDashReset') > 0) this.dashCharges = Math.min(this.maxDash(), this.dashCharges + 1);
      const am = this.stat('MeleeAmmo'); if (am > 0) { const S = this.slot, mag = this.magSize(S); const add = Math.min(Math.ceil(mag * Math.min(1, am)), mag - S.ammo, S.reserve); if (add > 0) { S.ammo += add; S.reserve -= add; } }
      if (this.stat('MeleeFrenzy') > 0) { this.frenzy = Math.min(5, (this.frenzy || 0) + killed); this.frenzyT = 6; }
    }
  }
  // top sources of damage this run, biggest first: [{ who, total, hits, max, pct }]
  damageReport() { const L = this.dmgLog || {}, all = Object.keys(L).reduce((n, k) => n + L[k].total, 0) || 1; return Object.keys(L).map((k) => ({ who: k, total: Math.round(L[k].total), hits: L[k].hits, max: Math.round(L[k].max), pct: Math.round(L[k].total / all * 100) })).sort((a, b) => b.total - a.total); }
  // a class level gained mid-run: the health comes at once
  levelHp() { if (!this.cls) return; const v = Meta.clsHp(this.cls.id), d = v - (this.lvlHp || 0); if (d <= 0) return; this.lvlHp = v; this.recompute(); if (!this.dead) this.health = Math.min(this.maxHealth, this.health + d); }
  // Shield from fighting (kills, hits that give shield): you kill so often that it has to be held in. One gain at most
  // every half second, from a small budget that refills 2 a second (holds 6), and it never fills the shield past
  // 15% of your max health (NOTES 207). Shield from other things (regeneration, overhealing) is not touched by this.
  // (NOTES 253) no shield from fighting, kills, fire or overhealing for four seconds after a hit lands on you
  shieldReady() { return this.game.time - (this.shieldHurtT === undefined ? -99 : this.shieldHurtT) >= 4; }
  combatShield(a) {
    const G = this.game; if (!(a > 0) || G.time < (this.cshT || 0) || !this.shieldReady()) return 0;
    a = Math.min(a, this.shieldBucket || 0); const top = Math.min(this.shieldCap(), this.maxHealth * 0.15); a = Math.min(a, top - this.overshield); if (a <= 0) return 0;
    this.shieldBucket -= a; this.overshield += a; this.cshT = G.time + 0.5; return a;
  }
  shieldCap() { return Math.max(45, this.maxHealth * 0.4); }   // (NOTES 207, was 60%) overshield tops out at 40% of your health, however many things feed it
  heal(a) {
    if (this.dead || a <= 0) return;
    a *= 1 + (this.S.HealBoost || 0);
    const over = this.health + a - this.maxHealth;
    this.health = Math.min(this.maxHealth, this.health + a);
    if (over > 0 && this.jewel('healAmmo') && this.slot && this.slot.def >= 0 && this.game.descent) { const S = this.slot, n = Math.ceil(over / Math.max(1, this.maxHealth) * this.magSize(S) * (1 + 0.5 * (this.jewelRank('healAmmo') - 1))), room = this.reserveSize(S) - S.reserve; if (n > 0 && room > 0) { S.reserve += Math.min(n, room); if (this.game.time > (this.haT || 0)) { this.haT = this.game.time + 1; this.game.hud.floater(this.eye().add(this.forward().multiplyScalar(130)).add(V3(0, -30, 0)), `+${Math.min(n, room)} AMMO`, [1, 0.85, 0.4], 0.7); } } }   // Amber Ring
    if (over > 0 && this.S.Overheal && this.shieldReady()) this.overshield = Math.max(this.overshield, Math.min(this.S.Overheal, this.shieldCap(), this.overshield + over));   // Aegis: healing you cannot hold becomes shield
  }
  // healing earned by fighting (kills, lifesteal) comes out of a small bucket that refills at 8 health a second,
  // so a horde of a hundred is not a hundred heals
  // ---- shared pieces of the buffs that do things
  stun(E, t) { if (!E || E.dead || E.isBoss) return; if (E.elite) t *= 0.5; t *= 1 + this.stat('StunTime'); E.applyStun(t, t + 0.25); E.applySlow(0.9, t); }
  // a shockwave around your feet: two rings, dust, a thump, and everything inside thrown back
  shockAround(radius, dmg, color, push = 520, lift = 360, look = '') {
    const G = this.game, feet = V3(this.pos.x, this.pos.y - 85, this.pos.z);
    if (look === 'fire') G.fx.fireBurst(feet, radius, color); else if (look === 'frost') G.fx.frostBurst(feet, radius, color); else { G.fx.ring(feet, radius, color, 0.42); G.fx.quake(feet, radius * 0.6, color); }
    G.fx.dust(feet, lin(0.5, 0.42, 0.33), Math.min(160, radius * 0.3));
    G.fx.flash(feet.clone().add(V3(0, 50, 0)), color, radius * 0.35, 0.16, true);
    this.addShake(0.7); this.play('S_Slam', 0.7, 1.05, 0.05);
    this.procDepth++;
    for (const E of G.enemies) {
      if (E.dead || E.emerging || E.burrowed || E.pos.distanceTo(this.pos) > radius + E.radius) continue;
      const away = safeN2(E.pos.clone().sub(this.pos));
      this.dealDamage(E, dmg, E.pos, away, false, 0, true, 0, 0, 0, 0, color);
      if (!E.dead && !E.isBoss) E.applyKnock(away.multiplyScalar(push).add(V3(0, lift, 0)));
    }
    this.procDepth--;
  }
  // Clean Bill: a bolt of light down the sights, through everything, as far as the first wall
  lightBolt(eye, dir, muzzle) {
    const G = this.game, wall = G.phys.raycast(eye, dir, 6000), far = wall ? wall.distance : 6000, end = eye.clone().addScaledVector(dir, far), col = [1, 0.97, 0.7];
    G.fx.tracer(muzzle, end, col, 30, 0.2);
    // a tracer seen from behind is a dot, so the bolt is also a string of lights from the muzzle to wherever it lands
    { const span = muzzle.distanceTo(end), n = Math.min(44, Math.ceil(span / 70)), d = end.clone().sub(muzzle).divideScalar(n);
      for (let k = 0; k <= n; k++) G.fx.add({ pos: muzzle.clone().addScaledVector(d, k), life: 0.3 + 0.16 * (k / n), size0: 46, size1: 18, c0: [1, 1, 0.9, 1], c1: [col[0], col[1], col[2], 0], fadeOut: 0.5, tex: 'FX_Glow', kind: 'add', glow: 3 }); }
    G.fx.flash(muzzle, col, 34, 0.1, true); G.fx.glowAt(end, col, 120, 0.2);
    if (wall) G.fx.sparks(wall.point, wall.normal, col, 6);
    this.play('S_Zap', 0.5, 1.3, 0.05);
    this.procDepth++;
    for (const E of G.enemies) {
      if (E.dead || E.burrowed) continue;
      const t = G.rayEnemy(eye, dir, far, E, 25);
      if (t === null) continue;
      const at = eye.clone().addScaledVector(dir, t);
      G.fx.flash(at, col, 40, 0.12, false);
      this.dealDamage(E, this.power() * this.S.LightBolt, at, dir, false, 0, true, 0, 0, 0, 0, col);
    }
    this.procDepth--;
  }
  // Long Reach: the heavy blow carries on as a wave of force down the line you are facing
  bladeWave(dmg, skip) {
    const G = this.game, f = this.forward(), eye = this.eye().add(V3(0, -30, 0)), len = 1300, col = [0.72, 0.93, 1];
    const a = eye.clone().addScaledVector(f, 90), b = eye.clone().addScaledVector(f, len);
    // seen from behind a beam is a dot, so the wave is a bar of light lying across your view that flies away down the line
    const rt = this.right(), fly = f.clone().multiplyScalar(len / 0.42), gy = G.fx.groundY(a, 400);
    G.fx.add({ mode: 'fixed', right: rt, up: UP.clone(), pos: a.clone(), vel: fly.clone(), life: 0.42, size0: 300, size1: 520, stretch: 0.3, c0: [col[0], col[1], col[2], 0.95], c1: [col[0], col[1], col[2], 0], fadeOut: 0.4, tex: 'FX_Spark', kind: 'add', glow: 3 });
    G.fx.add({ mode: 'fixed', right: rt, up: UP.clone(), pos: a.clone(), vel: fly.clone(), life: 0.42, size0: 260, size1: 460, stretch: 0.07, c0: [1, 1, 1, 1], c1: [1, 1, 1, 0], fadeOut: 0.4, tex: 'FX_Spark', kind: 'add', glow: 3 });
    G.fx.add({ pos: a.clone(), vel: fly.clone(), life: 0.42, size0: 120, size1: 200, c0: [col[0], col[1], col[2], 0.5], c1: [col[0], col[1], col[2], 0], tex: 'FX_Glow', kind: 'add', glow: 2 });
    for (let k = 1; k <= 5; k++) { const q = eye.clone().addScaledVector(f, len * k / 5.5); if (gy > -1e8) q.y = gy + 12; G.fx.add({ pos: q, delay: 0.42 * k / 5.5, vel: V3(0, 90, 0), drag: 2, life: 0.35, size0: 40, size1: 110, rot: Math.random() * 360, c0: [0.75, 0.72, 0.66, 0.6], c1: [0.75, 0.72, 0.66, 0], tex: 'FX_Puff' }); }
    G.fx.flash(a, col, 50, 0.1, true);
    this.play('S_SwingBig', 0.7, 1.3, 0.05);
    this.procDepth++;
    for (const E of G.enemies) {
      if (E.dead || E.burrowed || skip.includes(E)) continue;
      const v = E.pos.clone().sub(eye), t = v.dot(f);
      if (t < 0 || t > len || v.addScaledVector(f, -t).length() > 120 + E.radius) continue;
      this.dealDamage(E, dmg, E.pos, f, false, 0, true, 0, 0, 0, 0, col);
      if (!E.dead && !E.isBoss) E.applyKnock(f.clone().multiplyScalar(420).add(V3(0, 200, 0)));
    }
    this.procDepth--;
  }
  combatHeal(a) { const h = Math.min(a, this.healBucket); if (h > 0) { this.healBucket -= h; this.heal(h); } }
  receiveDamage(amount, source, melee, slowAmt = 0, slowTime = 0, silent = false, name = '') {   // name: what the death recap calls it when there is no source (NOTES 362)
    if (slowAmt > 0 && amount <= 1) return;   // (NOTES 288) a 'hit' that was only there to slow you (roars, freezes, auras) does nothing now
    if (this.dead || amount <= 0 || this.invuln > 0 || this.game.godMode || (this.game.net && this.game.net.away)) return;
    if (this.rushT > 0 || this.chop) return;                  // nothing lands on a Brawler mid-charge, or on a Sniper up in the gunship
    if (this.game.mountHit && !silent) amount = this.game.mountHit(this, amount);   // (NOTES 569) what you sit on takes a part of it (boars.js)
    if (this.spells && (this.spells.on('bubble') || this.spells.inSanct())) { this.spells.bubbleHit(source); return; }   // Arcane Bubble, Sanctuary   // Arcane Bubble: nothing gets through (NOTES 154)
    if (!silent && source && this.body.evade > 0 && Math.random() < this.body.evade) {   // a thin body slips a blow now and then
      this.game.hud.floater(this.pos.clone().add(V3(0, 60, 0)), 'EVADED', [0.75, 1, 0.8], 1); this.play('S_Dash', 0.35, 1.5, 0.05); return;
    }
    { const sg = this.slot.def >= 0 && !this.wield ? sigOf(this.W) : null; if (sg && sg.hurt) { amount = sg.hurt(this, this.slot, this.W, sigState(this.slot), amount, source); if (!(amount > 0)) return; } }
    if (this.S.Bulwark && this.game.time > (this.bwT || 0)) {   // Scrap Plating: one blow in ten seconds rings off the plate, and the ring knocks them back
      this.bwT = this.game.time + Math.max(5, 11 - this.S.Bulwark); this.shockAround(400, this.power() * 0.8, [0.75, 0.82, 0.9]); this.play('S_Ricochet', 0.8, 0.7, 0.05);
      this.game.hud.floater(this.pos.clone().add(V3(0, 60, 0)), 'DEFLECTED', [0.75, 0.85, 1], 1); return;
    }
    if (this.keyId === 'k_glass') amount *= 1.35;   // (NOTES 260) Glass Cannon
    { const E = source && source.dullT ? source : source && source.from && source.from.dullT ? source.from : null; if (E && E.dullT > this.game.time) amount *= 1 - E.dullK; }   // (NOTES 568) an enemy your gun has weakened
    if (this.rjAir && !this.leapN && !this.grounded) amount *= BJ.hurt;   // (NOTES 429) thrown by your own blast: an easy target until you land
    amount *= diff().dmg;   // difficulty: everything that hurts you is scaled here, once
    if (this.spells) amount *= this.spells.taken();   // Stone Skin, Battle Cry
    buildHurt(this, source, amount);
    if (this.buildRank && this.buildRank.Bulwark > 2) amount *= 0.75;
    if (this.rushGuardT > 0) amount *= 1 - Math.min(0.8, this.stat('RushGuard') + (this.alt('rushGuard') ? 0.4 : 0));   // Iron Hide (NOTES 302)
    const raw = amount;
    // Duelist's Sash: a blow that lands just as you swing is turned aside, and whoever threw it is left reeling
    if (melee && this.S.Parry && this.wield && !silent && this.game.time - (this.swingAt || -9) < 0.4) {
      const G = this.game, p = this.eye().add(this.forward().multiplyScalar(110));
      G.hud.floater(p, 'PARRY', [1, 0.9, 0.5], 1.3); G.fx.sparks(p, this.forward().negate(), [1, 0.9, 0.6], 10); G.fx.flash(p, [1, 0.9, 0.6], 40, 0.12, true);
      this.play('S_HitWall', 0.9, 1.35, 0.05); this.play('S_Crit', 0.5, 0.8, 0.05); this.addShake(0.45);
      if (source && source.takeHit) { this.stun(source, 1.2 * this.S.Parry); if (!source.isBoss) source.applyKnock(safeN2(source.pos.clone().sub(this.pos)).multiplyScalar(380).add(V3(0, 160, 0))); }
      return;
    }
    if (this.S.Evasion && !silent && Math.random() < Math.min(0.5, this.S.Evasion)) {   // Evasion (character mod): the hit misses you entirely, at most half of them
      this.game.hud.floater(this.eye().add(this.forward().multiplyScalar(120)), 'DODGED', [0.75, 1, 0.8], 0.9); this.play('S_Dash', 0.35, 1.4, 0.1); return;
    }
    if (this.S.BlockChance && !silent && Math.random() < Math.min(0.35, 1 - 1 / (1 + this.S.BlockChance))) {
      this.game.hud.floater(this.eye().add(this.forward().multiplyScalar(120)), 'BLOCKED', [0.7, 0.85, 1], 1.1); this.play('S_HitWall', 0.5, 0.7, 0.1);
      if (this.S.BlockShock && this.game.time - (this.blockShockAt || -9) > 1) { this.blockShockAt = this.game.time; this.shockAround(450, this.power() * this.S.BlockShock, lin(0.6, 0.8, 1)); }   // Bulwark throws it back
      return;
    }
    if (this.S.AirGuard && !this.grounded) amount *= 1 - Math.min(0.5, this.S.AirGuard);
    { const T = this.game.time;   // the body buffs that soften a blow
      if (this.S.ChillGuard && source && source.slowT > 0) amount *= 1 - Math.min(0.6, this.S.ChillGuard);
      if (this.S.ReloadGuard && this.reloading) amount *= 1 - Math.min(0.6, this.S.ReloadGuard);
      if (this.S.WallGuard && this.wallRunning) amount *= 1 - Math.min(0.6, this.S.WallGuard);
      if (this.swapGuardT > T) amount *= 0.5;
      if (this.kinetic > 0) { amount *= 1 - Math.min(0.8, 0.4 * this.kinetic); this.kinetic = 0; this.game.hud.floater(this.pos.clone().add(V3(0, 60, 0)), 'ABSORBED', [0.55, 0.75, 1], 0.9); } }
    if (this.dashGuardT > 0 && this.S.DashGuard) amount *= 1 - Math.min(0.6, this.S.DashGuard);
    if (this.deadeyeT > 0 && this.cv === 'calm') amount *= 0.6;   // Dead Calm
    if (this.rollT > 0) amount *= 0.5;   // Landing Roll
    // a crowd cannot land all its swings in the same instant: after a melee hit the next one needs a beat
    if (melee) { if (this.game.time - (this.lastMeleeHit || -9) < 0.55) return; this.lastMeleeHit = this.game.time; }
    // the same goes for blasts: several markers going off together count once, not once each
    else if (source && (source.kind === 'Marker' || source.kind === 'Ring') && !silent) { if (this.game.time - (this.lastBlastHit || -9) < 0.4) return; this.lastBlastHit = this.game.time; }
    if (this.inMenu()) this.closeMenu();
    const armor = Math.min(200, this.stat('Armor') + (this.wield ? this.stat('MeleeArmor') : 0));   // 200 armor is a third of the damage; more does nothing
    // (NOTES 396) shots that land together are not all felt in full: the second within half a second does half, the next a quarter
    const bolt = !melee && !silent && source && (source.hostile !== undefined || source.kind === 'Marker' || source.kind === 'Ring');
    if (bolt) { const T = this.game.time; this.boltN = T - (this.boltT || -9) < 0.5 ? (this.boltN || 0) + 1 : 0; this.boltT = T; amount *= [1, 0.5, 0.25][this.boltN] ?? 0.12; }
    let dmg = amount * (armor >= 0 ? 100 / (100 + armor) : 1 + -armor / 100);
    if (this.S.PlateArmor) dmg = Math.max(dmg * 0.4, dmg - this.S.PlateArmor);
    dmg = Math.max(dmg, raw * 0.2);   // armor, plating, guards and the rest together never take off more than 80%
    if (bolt) { const T = this.game.time; if (T - (this.burstT || -9) > 0.7) { this.burstT = T; this.burstD = 0; } const room = this.maxHealth * 0.4 - this.burstD; dmg = Math.max(0, Math.min(dmg, room)); this.burstD += dmg; }   // and never more than 40% of your health from shots and blasts in seven tenths of a second
    if (this.S.HitCap) dmg = Math.min(dmg, this.maxHealth * Math.max(0.2, this.S.HitCap));
    if (this.S.GroundRod && source && source.shockT > this.game.time) dmg = Math.min(dmg, this.maxHealth * this.S.GroundRod);   // Grounding Rod
    if (this.meleeGuardT > 0) dmg *= 1 - Math.min(0.6, this.stat('MeleeGuard'));
    if (dmg > 0) { this.shieldHurtT = this.game.time; this.adrenT = this.game.time + 3; }   // Adrenaline (NOTES 262) runs off the same hit   // (NOTES 253) a hit that lands stops all shield gain for SHIELD_WAIT seconds
    if (this.overshield > 0) { const a = Math.min(this.overshield, dmg); this.overshield -= a; dmg -= a; if (this.overshield <= 0 && !silent) this.runProcs('OnShieldBreak', null, this.pos, 0, 1); }
    this.health -= dmg;
    if (this.spells && dmg > 0) this.spells.onHurt(dmg);   // Thorn Burst
    if (source && source.takeHit && !source.dead) this.afterHurt(source);
    if (this.S.SecondWind && this.game.time >= (this.candleT || 0) && this.health > 0 && this.health < this.maxHealth * 0.25) { this.candleT = this.game.time + 120; this.health = Math.min(this.maxHealth, this.health + this.maxHealth * Math.min(0.8, this.S.SecondWind)); this.invuln = Math.max(this.invuln, 0.6); this.toast('Second wind', '#7dff8a'); this.play('S_Revive', 0.8, 1.1); }
    this.sinceDamage = 0;
    // damage report: what hit you, totalled for the run and kept in order for the last few seconds
    { let who = name || 'Other';
      if (name) { /* named by the caller */ }
      else if (source && source.def) who = (source.isBoss ? source.boss.name : source.elite || source.variant ? source.displayName() : source.def.name) + (melee ? '' : ' (special)');
      else if (source && source.who) who = source.who;   // (NOTES 362) a named shot, the water, the like
      else if (source && source.label && typeof source.label === 'string') who = source.label;
      else if (source && source.hostile !== undefined) who = 'Enemy shot';
      else if (source && source.kind) who = { Marker: 'Blast marker', Ring: 'Shockwave ring', Fire: 'Fire on the ground' }[source.kind] || source.kind;
      else if (melee) who = 'Enemy melee';
      this.dmgLog = this.dmgLog || {}; this.dmgRecent = this.dmgRecent || [];
      const L = this.dmgLog[who] || (this.dmgLog[who] = { total: 0, hits: 0, max: 0 }); L.total += dmg; L.hits++; L.max = Math.max(L.max, dmg);
      const last = this.dmgRecent[this.dmgRecent.length - 1];
      if (last && last.who === who && this.game.time - last.t < 1 && dmg < 5) { last.dmg += dmg; L.hits--; }   // burning ticks read as one line, not sixty
      else { this.dmgRecent.push({ who, dmg, t: this.game.time }); if (this.dmgRecent.length > 40) this.dmgRecent.shift(); } }
    if (!silent) {
      this.hurtFlash = Math.min(1, this.hurtFlash + 0.35 + dmg / Math.max(1, this.maxHealth));
      this.game.hud.hurt(Math.min(1, dmg / 40));
      this.hurtKick = (Math.random() < 0.5 ? -1 : 1) * Math.min(6, 2 + dmg * 0.08);
      const st = clamp(dmg / Math.max(1, this.maxHealth) * 3, 0.3, 1);
      this.addShake(0.5 + st * 0.8);
      this.addKick(-2.5 * st, frandRange(-1.5, 1.5) * st);
      this.play('S_Hurt', 0.9, 1, 0.08);
      const sp = source && source.pos ? source.pos : null;
      if (sp) { this.damageInd.push({ at: sp.clone(), t: 1.4, s: st }); if (this.damageInd.length > 8) this.damageInd.shift(); }
    }
    // (NOTES 288) enemies no longer slow you (the user: too annoying): their slow is ignored (the Mire Mold floor still drags)
    if (melee && source && source.takeHit) {
      const thorns = this.stat('Thorns');
      if (thorns > 0) this.dealDamage(source, thorns * this.flatScale(), source.pos, source.pos.clone().sub(this.pos).normalize(), false, 1, true, 0, 0, 0, 0, lin(0.6, 1, 0.5));
    }
    if (!silent) this.runProcs('OnHurt', null, this.pos, 0, 1);
    if (this.health <= 0) {
      const G = this.game;
      if (this.revives > 0) {
        this.revives--; this.reviveRound = G.round; this.health = this.maxHealth; this.invuln = 2.5;
        G.fx.explosion(this.pos, 400, lin(1, 0.55, 0.15));
        G.banner('REVIVED', lin(1, 0.6, 0.2), 3);
        for (const E of G.enemies) if (!E.dead && E.pos.distanceTo(this.pos) < 500) E.applyKnock(safeN2(E.pos.clone().sub(this.pos)).multiplyScalar(1200).add(V3(0, 500, 0)));
        return;
      }
      this.health = 0; this.dead = true;
      this.closeMenu();
      if (this.grappling) this.endGrapple(false);
      // with a teammate still standing you go down instead: they have thirty seconds to get you up
      this.downed = G.net.active && G.net.alivePositions().length > 0;
      if (this.downed) { this.bleed = 30; this.reviveP = 0; this.downB = null; this.vel.set(this.vel.x * 0.35, Math.min(0, this.vel.y), this.vel.z * 0.35); G.fx.dust(V3(this.pos.x, this.pos.y - 80, this.pos.z), lin(0.6, 0.2, 0.15), 60); }
      else G.fx.gibs(this.pos, hexRGB(0xB0603A), 1, 16);
      G.vm.hidden = true;
      this.addShake(2);
      this.play('S_Gib', 1);
      G.playerDied();
    }
  }

  // ------------------------------------------------------------------ camera
  updateCamera(dt) {
    const G = this.game, cam = G.camera;
    const sp = Math.hypot(this.vel.x, this.vel.z);
    { const a = (0 - this.landDip) * 140 - this.landDipVel * 14; this.landDipVel += a * dt; this.landDip += this.landDipVel * dt; }
    let bobZ = 0, bobRoll = 0;
    if (this.grounded && !this.sliding && !this.dead) {
      this.bobPhase += dt * (5.5 + sp * 0.0105);
      const amp = clamp(sp / 640, 0, 1.5) * (1 - this.adsAlpha() * 0.8);
      bobZ = -(0.5 + 0.5 * Math.cos(this.bobPhase * 2)) * 2.2 * amp;   // a round step, no point at the top of it
      bobRoll = Math.sin(this.bobPhase) * 0.35 * amp;
      this.footDist += sp * dt;
      if (this.footDist > (this.sprintHeld ? 260 : 210) && sp > 120) { this.footDist = 0; this.play('S_Step' + randInt(0, 3), 0.32, 1, 0.08); }
    }
    this.eyeZ = interpTo(this.eyeZ, this.dead ? -40 : this.sliding ? 22 : 66, dt, 12);
    let rollT = 0;
    if (this.wallRunning) rollT = -this.wallSide * 11; else if (this.sliding) rollT = -4;
    rollT += clamp(this.inRight || 0, -1, 1) * -1.2;
    rollT += this.swingRoll || 0;
    this.camRoll = interpTo(this.camRoll, rollT, dt, 7); { const h = Math.min(0.05, G.rawDt || dt); this.rollV = (this.rollV || 0) - ((this.rollK || 0) * 260 + (this.rollV || 0) * 22) * h; this.rollK = (this.rollK || 0) + this.rollV * h; }   // a shot tips the view and lets it go
    // the view settles in real time, so hit-stop slow motion does not let shake and kick pile up
    const rdt = Math.min(0.05, G.rawDt || dt);
    for (let n = Math.max(1, Math.ceil(rdt * 240)), h = rdt / n, i = 0; i < n; i++) { const ax = -this.camKick.x * 180 - this.camKickVel.x * 17, ay = -this.camKick.y * 180 - this.camKickVel.y * 17; this.camKickVel.x += ax * h; this.camKickVel.y += ay * h; this.camKick.x += this.camKickVel.x * h; this.camKick.y += this.camKickVel.y * h; }
    this.shake = Math.max(0, this.shake - rdt * (3.2 + 3 * this.shake));
    this.shakeT += dt * 38;
    const SK = G.settings.shake ?? 1, sh = this.shake * this.shake * SK * 0.6;   // (NOTES 546) the setting reaches all of it now: the shake, a shot's kick, its tilt and its breath of zoom (fireFeedback). It only ever reached the shake
    const pitch = this.pitch + (this.camKick.x * SK + noise1(this.shakeT) * 4 * sh) * D2R;
    const yaw = this.yaw - (this.camKick.y * SK + noise1(this.shakeT + 31.7) * 4 * sh) * D2R;
    const roll = -(this.camRoll + (this.leanR || 0) + (this.rollK || 0) * SK + bobRoll + noise1(this.shakeT + 77.1) * 3 * sh) * D2R;
    cam.position.set(this.pos.x, this.pos.y + this.eyeZ + bobZ + this.landDip - G.guard.dip, this.pos.z);
    cam.rotation.set(pitch, yaw, roll, 'YXZ');
    let zoom = 1;
    switch (this.W.feelCls || this.W.cls) { case 'Sniper': zoom = 0.38; break; case 'Rifle': zoom = 0.7; break; case 'LMG': zoom = 0.75; break; default: zoom = 0.77; }
    { const O = G.vm.optic; if (O && O.zoom && (this.W.feelCls || this.W.cls) !== 'Sniper') zoom = Math.min(zoom, O.zoom); }   // a scope magnifies a little; only a sniper's fills the view
    this.fovKick = interpTo(this.fovKick, 0, dt, 6);
    let tf = (G.settings.fov || 100) + clamp((sp - 700) / 60, 0, 14) + (this.sliding ? 6 : 0) + this.fovKick;
    tf = tf + ((G.settings.fov || 100) * zoom - tf) * this.adsAlpha();
    this.adsPunch = interpTo(this.adsPunch || 0, 0, dt, 7); tf -= 4 * this.adsPunch * this.adsAlpha();   // coming to the sights: a touch past, then back
    this.fov = interpTo(this.fov, tf, dt, 12);
    // view model
    const localVel = this.vel.clone().applyAxisAngle(UP, -this.yaw);
    G.vm.wield = !!this.wield && !this.dead; G.vm.mCharge = this.wield ? this.meleeCharge || 0 : 0;
    G.vm.update(dt, {
      look: this.lookDelta, localVel, grounded: this.grounded, sprinting: this.sprintHeld && this.inFwd > 0.1 && sp > 500, sliding: this.sliding,
      aiming: this.aiming && !this.inMenu(), wallSide: this.wallRunning ? this.wallSide : 0, reloading: this.reloading,
      reloadFrac: this.reloadDur > 0 ? 1 - this.reloadT / this.reloadDur : 0,
      ammo: this.slot.def >= 0 ? this.slot.ammo : 0, empty: this.slot.def >= 0 && this.slot.ammo <= 0 && !this.reloading, spool: this.spool || 0, charge: this.railT > 0 ? 1 - this.railT / 0.28 : 0,
    });
    this.lookDelta = { x: 0, y: 0 };
    { // badly hurt: the heartbeat comes up, quickens as it gets worse, and the rest of the world goes dull behind it
      const low = !this.dead && this.health < this.maxHealth * 0.3, k = low ? 1 - this.health / (this.maxHealth * 0.3) : 0;
      G.audio.setMuffle(low ? 0.15 + 0.4 * k : 0);
      if (low) { this.heartbeat -= dt; if (this.heartbeat <= 0) { this.heartbeat = 0.9 - 0.3 * k; this.play('S_Heartbeat', 0.6 + 0.25 * k, 1 + 0.12 * k); } }
    }
    // (NOTES 214) spectating: the camera sits behind and above the teammate being watched, pulled in if a wall is in the
    // way, and eased so it does not snap about with their ten-a-second positions. You go where they go, so the world
    // around them is the one that is drawn.
    { const sp = G.net && G.net.spec;
      if (sp && this.dead && !this.downed) {
        const tgt = sp.pos.clone(); tgt.y += 40; const fw = sp.forward.clone().multiplyScalar(-1), back = fw.clone().multiplyScalar(-1); back.y = 0.42; back.normalize();   /* (NOTES 341) a ghost's forward points the way its model's back does: the way they look is the other way */
        let d = 340; const h = G.phys.raycast(tgt, back, d + 30); if (h && h.distance < d + 30) d = Math.max(60, h.distance - 30);
        const want = tgt.clone().addScaledVector(back, d);
        if (!this.specCam || this.specCam.distanceTo(want) > 1500) this.specCam = want.clone(); else this.specCam.lerp(want, Math.min(1, dt * 6));
        cam.position.copy(this.specCam); cam.lookAt(tgt.x + fw.x * 120, tgt.y + 20, tgt.z + fw.z * 120); cam.updateMatrixWorld();
        this.pos.copy(sp.pos); this.vel.set(0, 0, 0);
      } else this.specCam = null; }
    if (this.chop && !this.dead) { cam.position.copy(this.chop.cam); cam.updateMatrixWorld(); }   // the gunship's chin camera (NOTES 223)
  }

  // ------------------------------------------------------------------ combat
  tickCombat(dt) {
    this.fireCd -= dt;
    this.bloom = interpTo(this.bloom, 0, dt, 5);
    if (this.reloading) { this.reloadT -= dt * this.momReload(); if (this.reloadT <= 0) this.finishReload(); }
    for (const S of this.weapons) if (S.altCd > 0) S.altCd -= dt;
    this.aimHold = this.aiming && this.fireCd <= 0 ? this.aimHold + dt : 0;
    if (this.swapBuffT > 0) this.swapBuffT -= dt;
    if (this.echoT > 0) { this.echoT -= dt; if (this.echoT <= 0 && !this.reloading && this.slot.def >= 0) this.fireWeapon(true); }   // Echo Chamber's second shot
    // Feel: a crank gun has to wind up (holding the sights keeps it turning), and the rail gun charges for a beat before it lets go.
    if (this.spells && this.spells.on('wild')) return;   // Wild Magic: both hands are busy and the gun is let down
    if (this.spells && this.spells.on('dual') && !this.dead) this.tickOffhand(dt);   // Dual Wield: the second gun fires alongside
    const FL = this.slot.def >= 0 ? gunFeel(this.W) : null, trig = this.fireHeld && !this.inMenu() && !this.dead && !this.reloading;
    if (FL && FL.spool) this.spool = clamp((this.spool || 0) + dt * (trig && this.slot.ammo > 0 ? 1.5 : this.aiming ? (this.spool < 0.45 ? 1.2 : -0.2) : -1.1), 0, 1); else this.spool = 0;
    if (this.railT > 0) {
      this.railT -= dt;
      if (!FL || !FL.chargeUp || this.reloading || this.slot.ammo <= 0) this.railT = 0;
      else if (this.railT <= 0) { this.railT = 0; this.fireWeapon(); this.fireCd -= FL.chargeUp; }   // the charge is part of the cycle: the rate of fire is unchanged
      return;
    }
    { const sgc = this.slot.def >= 0 && !this.wield ? sigOf(this.W) : null;   // drawn weapons: hold to draw, let go to loose
      if (sgc && sgc.charge) { if (sgc.charge(this, this.slot, this.W, sigState(this.slot), dt, trig && this.fireCd <= 0 && this.slot.ammo > 0 && this.game.vm.switchT <= 0.05)) this.fireWeapon(); return; } }
    { const B = this.slot; if (B.bstLeft > 0) {   // (NOTES 431) a burst once begun is let go, trigger or no
      if (B.def < 0 || !DATA.weapons[B.def].burst || this.reloading || B.ammo <= 0 || this.dead || this.inMenu() || this.wield) B.bstLeft = 0; else { if (this.fireCd <= 0) this.fireWeapon(); return; } } }
    if (!this.fireHeld || this.inMenu() || this.dead) return;
    // a gun that fires once per pull keeps firing while the trigger is held, at half its rate: tap for full speed, hold to rest the finger
    if (!this.W.auto && !(this.stat('FullAuto') > 0) && this.fireConsumed) {
      if (this.fireCd > 0 || this.reloading) return;
      this.semiT = (this.semiT || 0) + dt; if (this.semiT < (this.semiGap || 0.2)) return;
      this.fireConsumed = false;
    }
    if (this.fireCd <= (FL && FL.chargeUp ? FL.chargeUp : 0) && this.game.vm.switchT <= 0.05) {
      if (FL && FL.chargeUp && this.slot.ammo > 0 && !this.reloading) { this.railT = FL.chargeUp; this.fireConsumed = true; this.play('S_Energy', 0.6, 0.55); return; }
      if (this.fireCd <= 0) { this.fireWeapon(); this.fireConsumed = true; this.semiT = 0; this.semiGap = Math.max(0.05, this.fireCd); }
    }
  }
  fireWeapon(echo = false) {
    const S = this.slot;
    if (S.def < 0 || this.reloading) return;
    const G = this.game, W = DATA.weapons[S.def];
    const sig0 = sigOf(W), free = !!(sig0 && sig0.free);   // some weapons are not fed by a magazine at all
    if (echo && sig0 && sig0.fire) return;
    if (!echo && sig0 && sig0.can && sig0.can(this, S, W, sigState(S)) === false) { this.fireCd = Math.max(this.fireCd, 0.12); return; }
    if (!echo && S.ammo <= 0 && !free) { this.startReload(); this.fireCd = 0.2; if (S.reserve <= 0) this.play('S_Dry', 0.6); return; }
    if (!echo && this.aiming && S.altCd <= 0 && this.altKind() && this.fireAlt(S, W)) return;   // aiming down the sights fires the gun's alt mode when it is ready
    // how long the trigger has been worked without a real pause: Hair Trigger speeds up on it, Overclock heats up on it
    if (!echo) { const gap = G.time - (this.lastShotAt || -9); this.sustain = gap < Math.max(0.35, 2 / W.rate) ? (this.sustain || 0) + gap : 0; this.lastShotAt = G.time; }
    const wasHot = this.hotBarrel > 0;
    this.hotBarrel = (this.sustain || 0) >= 2 ? this.stat('HotBarrel') : 0;
    if (this.hotBarrel > 0 && !wasHot) { this.play('S_PowerUp', 0.4, 1.6); G.hud.floater(this.eye().add(this.forward().multiplyScalar(140)), 'BARREL HOT', [1, 0.55, 0.15], 1.1); }
    const wasLast = !echo && S.ammo === 1;
    // the shot's own context: the gun's signature reads and writes it from the trigger pull to the last thing hit
    const sig = sigOf(W), sg = sigState(S);
    const C = this.shotCtx = { sig, W, S, def: S.def, g: sg, echo, mult: 1, pierce: 0, chains: 0, last: wasLast, seen: new Set(), hits: 0, gen: 0 };
    if (W.burst && !echo) { if (!(S.bstLeft > 0)) { S.bstLeft = Math.min(W.burst, Math.max(1, S.ammo)); S.bstI = 0; } C.bstI = S.bstI++; S.bstLeft--; C.bstEnd = S.bstLeft <= 0; C.bstN = S.bstI; }   // (NOTES 431) where in its burst this round is
    if (!echo && this.spells) this.spells.pre(C);
    if (sig && sig.shot && !echo) sig.shot(this, S, W, sg, C);
    const rate = (this.spells ? this.spells.rate() : 1) * this.momFire() * W.rate * this.rifleK(W) * (1 + this.stat('RampFire') * Math.min(1, (this.sustain || 0) / 2)) * Math.max(0.2, 1 + this.stat('FireRate') + (G.descent && G.descent.rule ? G.descent.rule.hasteK() : 0) + (this.adrenT > G.time ? this.stat('Adrenaline') : 0) + (this.deadeyeT > 0 && this.cv === 'fan' ? 0.6 : 0) + (this.ktT > 0 ? (this.ktN || 0) * this.S.KillTempo : 0)) * (1 + 0.03 * this.evoTier(S)) * (this.deadeyeT > 0 ? 1.5 : 1) * (gunFeel(W).spool ? 0.4 + 0.75 * (this.spool || 0) : 1) * (sig && sig.rate ? sig.rate(this, S, W, sg) : 1) * (this.keyId === 'k_bottom' ? 0.7 : this.keyId === 'k_spin' ? 0.7 + 0.9 * Math.min(1, (this.sustain || 0) / 2) : 1);   // a crank gun starts slow and ends faster than its listed rate
    const mag = this.magSize(S), full = S.ammo >= mag, last = S.ammo <= Math.max(1, mag / 3);
    if (!echo) { this.fireCd = 1 / rate; if (W.burst) { const gap = Math.min(0.055, 0.4 / rate); this.fireCd = C.bstEnd ? (C.bstN || W.burst) / rate - gap * ((C.bstN || W.burst) - 1) : gap; }   /* the rate is the rounds a second over the whole burst */ if (!free && this.deadeyeT <= 0 && !(this.spells && this.spells.free())) { if (Math.random() >= this.stat('AmmoSave')) { S.ammo--; if (this.keyId === 'k_bottom' && S.reserve > 0) { S.ammo++; S.reserve--; } } else if (this.stat('FreeCrit') > 0) C.freeCrit = true; } }   // Feed Loop, pressed: the free ones crit
    const multi = W.pellets * Math.min(this.game.descent ? 6 : 2, this.stat('Multishot'));   // extra projectiles scale with the gun's own count, and deal half damage
    let pellets = W.pellets + Math.floor(multi);
    if (Math.random() < multi - Math.floor(multi)) pellets++;
    let own = W.pellets; if (C.pelletAdd) { pellets += C.pelletAdd; own += C.pelletAdd; } if (C.pelletMul) { pellets *= C.pelletMul; own *= C.pelletMul; }
    let damage = (W.dmg + this.passiveDmg(W)) * this.evoMult(S) * C.mult;   // the Gunner's passive
    if (echo) damage *= 0.5;
    else {
      if (full) damage *= 1 + this.stat('FirstShot');                       // Opening Hand
      if (this.aimHold > 0.7) damage *= 1 + this.stat('SteadyAim');         // Steady Aim
      if (this.stat('EchoShot') > 0) this.echoT = 0.085;
    }
    if (last) damage *= 1 + this.stat('LastRounds');                         // Closer
    const finalRound = wasLast && S.ammo === 0 && mag >= 3 && this.stat('FinalRound') > 0 && W.mode !== 'Beam' && W.mode !== 'Flame';   // Outlaw's Nerve
    if (finalRound) damage *= 1 + this.stat('FinalRound');
    if (S.hot > 0) { damage *= 1.35; S.hot--; }                              // a perfect active reload
    if (this.aiming && this.cls.id === 'sniper') damage *= 1.25; damage *= this.rifleK(W);
    this.aimHold = 0;
    const pierce = W.pierce + this.statRoll('Pierce') + (this.evoTier(S) >= 3 ? 1 : 0) + (this.aiming && this.cls.id === 'sniper' ? 3 : 0) + C.pierce + (this.spells ? this.spells.pierce() : 0);
    C.base = damage;
    const muzzle = this.dualFiring && G.vm.offMuzzle ? G.vm.offMuzzle() : G.vm.muzzleWorld();
    Lights.flash(muzzle, 0xffc478, 460, 0.7, 0.06);   // the shot lights the room for a moment (NOTES 198)
    const eye = G.camera.position.clone();
    const baseDir = new THREE.Vector3(); G.camera.getWorldDirection(baseDir); if (this.aimOverride) baseDir.copy(this.aimOverride);   // Crossfire: the off hand picks its own target
    const aim = this.aimOverride ? eye.clone().addScaledVector(baseDir, 2000) : this.aimPoint(eye, baseDir);
    let projDir = aim.clone().sub(muzzle).normalize();
    if (projDir.dot(baseDir) < 0.5) projDir = baseDir.clone();
    const spread = this.deadeyeT > 0 ? 0 : this.spreadDeg() * D2R;
    const continuous = W.mode === 'Beam' || W.mode === 'Flame' || !!W.cont;
    const procCoef = continuous ? 0.25 : 1 / Math.max(1, pellets);
    let tracer = lerp3(hexRGB(W.color), [1, 0.96, 0.8], 0.5);
    if (S.tier > 0) tracer = lerp3(tracer, [1, 0.6, 0.95], 0.5);
    if (this.hotBarrel > 0) { tracer = [1, 0.5, 0.15]; G.fx.glowAt(muzzle, [1, 0.45, 0.1], 70, 0.12); }
    if (finalRound) {
      tracer = [1, 0.85, 0.3];
      G.fx.flash(muzzle, [1, 0.85, 0.4], 60, 0.14, true); this.addShake(0.9); this.fovKick += 6; this.play('S_Explosion', 0.5, 1.3, 0.05);
      G.hud.floater(eye.clone().addScaledVector(baseDir, 150), 'LAST ROUND', [1, 0.85, 0.3], 1.1);
      if (W.mode === 'Hitscan') this.explodeAt(aim, 280 * (1 + this.stat('ExplosionRadius')), damage * 0.5, 0.5, false, false, lin(1, 0.8, 0.3), null);
    }
    if (!echo && this.S.LightBolt) { this.boltN = (this.boltN || 0) + 1; if (this.boltN % 4 === 0 && this.health >= this.maxHealth * 0.9) this.lightBolt(eye, baseDir, muzzle); }
    if (C.tracer) tracer = C.tracer;
    // a weapon that is not a gun does its own thing here
    if (sig && sig.fire) sig.fire(this, S, W, sg, C, { muzzle, eye, dir: baseDir, pdir: projDir, aim, damage, pierce, procCoef, tracer, spread, pellets });
    else for (let p = 0; p < pellets; p++) {
      const dmgP = p < own || (sig && sig.fullMulti) ? damage : damage * 0.5;
      const dir = spread > 0 ? vrandCone(baseDir, spread) : baseDir.clone();
      let pdir = spread > 0 ? vrandCone(projDir, spread) : projDir.clone();
      if (W.name === "Fan of Knives" && pellets > 1) pdir = projDir.clone().applyAxisAngle(new THREE.Vector3().setFromMatrixColumn(G.camera.matrixWorld, 1), -(p - (pellets - 1) / 2) * 0.045).add(vrandCone(projDir, 0.006).sub(projDir)).normalize();   // dealt as a fan, left to right
      else if (C.fan && pellets > 1) pdir = projDir.clone().applyAxisAngle(new THREE.Vector3().setFromMatrixColumn(G.camera.matrixWorld, 1), -(p - (pellets - 1) / 2) * C.fan).normalize();   // (NOTES 568) two or three at once, side by side
      switch (W.mode) {
        case 'Hitscan': this.fireHitscan(eye, dir, W.range * ((sig && sig.rangeK) || 1), dmgP, pierce, procCoef, W, W.cls === 'Sniper' ? 7 : 3, tracer, muzzle); break;
        case 'Beam': this.fireHitscan(eye, dir, W.range, dmgP, pierce, procCoef, W, 10, hexRGB(W.color), muzzle); break;
        case 'Flame':
          this.fireHitscan(eye, dir, W.range * this.sprayReach(), dmgP, pierce, procCoef, W, 0, lin(1, 0.5, 0.1), muzzle);
          if (p === 0) for (let k = 0; k < 2; k++) {
            G.fx.add({ pos: muzzle.clone().addScaledVector(dir, 20), vel: dir.clone().multiplyScalar(frandRange(900, 1300) * this.sprayReach()).add(this.vel), drag: 1.5, gravity: -150, life: 0.32 + k * 0.08,
              size0: 18 + 10 * k, size1: 90 + 30 * k, rot: Math.random() * 360, rotVel: frandRange(-200, 200), c0: sig && sig.flameCol ? sig.flameCol[0] : [1, 0.92, 0.55, 1], c1: sig && sig.flameCol ? sig.flameCol[1] : [1, 0.35, 0.08, 1], fadeOut: 0.5, tex: Math.random() < 0.5 ? 'FX_Flame' : 'FX_Puff', glow: 0.9 });
          }
          break;
        case 'Chain': this.fireChain(muzzle, pdir, dmgP, W); break;
        default: this.fireProjectile(muzzle, pdir, dmgP, procCoef, W); break;
      }
    }
    if (sig && sig.after && !echo) sig.after(this, S, W, sg, C);
    this.shotCtx = null;
    let kick = 0.3;
    switch (W.cls) {
      case 'Shotgun': kick = 1.6; break; case 'Sniper': kick = 2.2; break; case 'Launcher': kick = 1.4; break;
      case 'Pistol': kick = W.auto ? 0.3 : 0.8; break; case 'Rifle': kick = W.auto ? 0.35 : 0.7; break; case 'LMG': kick = 0.45; break;
      case 'Energy': kick = continuous ? 0.04 : 0.4; break; default: kick = continuous || W.auto ? 0.3 : 0.75;   // a single heavy shot from an oddity is felt
    }
    this.bloom = Math.min(this.bloom + (continuous ? 0.02 : 0.15), 1.5);
    this.fireFeedback(W, echo ? kick * 0.5 : kick, continuous, echo ? 0.5 : 1);
    if (S.ammo <= 0) this.startReload();
  }
  fireFeedback(W, kick, continuous, scale = 1) {
    const quick = this.aiming ? Math.max(1, Math.min(3, W.rate * Math.max(0.3, 1 + this.stat('FireRate')) / 2.6)) : 1;   // (NOTES 537) down the sights: the quicker the shots follow, the less each of them throws the view, or it never comes to rest
    // (NOTES 546) from the hip as well: what one shot does to the view gets smaller the faster they come. A gun that fires ten times a second threw it about ten times a second: up, to a random side, tilted, and in and out of its zoom
    const soft = this.shotSoft = this.aiming ? 1 : clamp(2.4 / Math.max(0.1, W.rate * Math.max(0.3, 1 + this.stat('FireRate'))), 0.16, 1), SK = this.game.settings.shake ?? 1;
    const ads = (this.aiming ? 0.3 : 1) * scale, F = gunFeel(W), cam = F.cam, t = this.game.time;
    // a burst is a run of shots with no real pause; patterns are read off its length
    if (t - (this.lastShotT || -9) > Math.max(0.22, 1.8 / W.rate)) this.shotRun = 0;
    this.lastShotT = t; const n = this.shotRun = (this.shotRun || 0) + 1;
    const settle = 1 / (1 + (n - 1) * (cam.taper || 0));                       // the climb eases off as you hold the trigger down
    let side = 0;
    switch (cam.pat) {
      case 'zig': side = (n % 2 ? 1 : -1) * (0.6 + Math.random() * 0.4); break;          // left, right, left
      case 'left': side = -(0.5 + Math.random() * 0.5); break;
      case 'right': side = 0.5 + Math.random() * 0.5; break;
      case 'S': side = Math.sin(n * 0.55) * 0.9 + (Math.random() - 0.5) * 0.4; break;      // a slow snake you can learn
      default: side = Math.random() * 2 - 1;
    }
    const e = (kick < 0.01 ? 0 : 1) * ((sigOf(W) || {}).recoil || 1);   // (NOTES 568) recoil: a perk that steadies the gun
    const T = touchOf(W), R = this.rcl || (this.rcl = { p: 0, y: 0, b: 10 }), up = cam.up * settle * ads * e * CLIMB, sd = side * cam.side * ads * e * CLIMB * (cam.pat === 'rand' || !cam.pat ? 0.3 + 0.7 * soft : 1);
    this.addPitch(up); this.addYaw(sd); R.p += up; R.y += sd; R.b = T.back;
    this.rollV = clamp((this.rollV || 0) + (side < 0 ? -1 : 1) * T.roll * 20 * soft * (this.aiming ? 0.3 : 1) * scale, -60, 60);
    if (T.dust && !continuous && this.grounded && t - (this.dustT || -9) > 0.12) { this.dustT = t; const f = this.forward(); this.game.fx.dust(V3(this.pos.x + f.x * 110, this.pos.y - 84, this.pos.z + f.z * 110), [0.62, 0.54, 0.42], 60 * T.dust); }
    this.addKick(cam.snap * soft * ads * e / quick, side * cam.side * 1.3 * soft * soft * ads * e / quick);
    this.crossKick = Math.min(this.crossKick + kick * 0.6, 2);
    // every shot is felt: a shake, a punch of the view, a flash on the world in front of you, and a buzz on phones
    this.addShake((continuous ? 0.01 : 0.05 + kick * 0.14) * soft * (this.aiming ? 0.35 / quick : 1));
    this.fovKick = Math.min(8, this.fovKick + (continuous ? 0.04 : Math.min(6, cam.fov || (0.6 + kick * 1.1)) * 0.8) * SK * soft * soft * (this.aiming ? 0.25 / quick : 1));
    if (!continuous) {
      const G = this.game, e = this.eye(), f = this.forward();
      if (F.flash > 0) { const rt = V3(-f.z, 0, f.x).normalize(); G.fx.glowAt(e.clone().addScaledVector(f, 120).addScaledVector(rt, 24).add(V3(0, -14, 0)), lin(0.4, 0.28, 0.12), (120 + kick * 60) * 1.2, 0.06); }   // light on the scene only: the flash itself is on the gun (what is thrown or shot off a string has none)
      if (navigator.vibrate && this.game.touch) { try { navigator.vibrate(Math.round(Math.min(40, 8 + kick * 10))); } catch (err) { /* unsupported */ } }
    }
    if (this.dualFiring) { if (this.game.vm.offKick) this.game.vm.offKick(kick); } else this.game.vm.fire(kick, continuous, T);   // Dual Wield: the off-hand gun kicks, not the main one
    // every gun has its own synthesized voice (gunsound.js); held beams and hoses tick quietly instead of blasting
    this.shotSeq = ((this.shotSeq || 0) + 1) % 100000;   // teammates see and hear this shot
    const sgS = sigOf(W);
    if (sgS && sgS.snd) { if (!continuous || Math.random() < 0.3) this.play(sgS.snd[0], sgS.snd[1], sgS.snd[2], 0.06); }
    else if (!continuous || Math.random() < 0.3) gunSound(this.game.audio, W.name, 1, continuous);
    const S = this.slot;
    if (S.ammo > 0 && S.ammo <= Math.max(2, Math.floor(this.magSize(S) / 6))) this.play('S_Dry', 0.35, 1.4);
  }
  aimPoint(eye, dir) {
    const G = this.game;
    const wall = G.phys.raycast(eye, dir, 30000);
    let best = wall ? wall.distance : 30000;
    for (const E of G.enemies) { if (E.dead) continue; const t = G.rayEnemy(eye, dir, best, E, HIT_PAD); if (t !== null && t < best) best = t; }
    return eye.clone().addScaledVector(dir, best);
  }
  fireHitscan(start, dir, range, damage, pierce, procCoef, W, width, color, muzzle) {
    const G = this.game, C = this.shotCtx, SG = C && C.sig;
    const ignore = new Set();
    let first = null;
    let from = start.clone(), final = start.clone().addScaledVector(dir, range), hits = 0, dmg = damage, remaining = range;
    for (let guard = 0; guard < 16; guard++) {
      const wall = G.phys.raycast(from, dir, remaining);
      const wallD = wall ? wall.distance : remaining;
      if (guard === 0) G.shotAt(from, dir, wallD, damage);
      let best = null, bestT = wallD;
      for (const E of G.enemies) {
        if (E.dead || ignore.has(E) || E.burrowed) continue;
        const t = G.rayEnemy(from, dir, bestT, E, (W.mode === 'Flame' ? 30 : HIT_PAD) + 30 * this.stat('ProjSize'));   // Projectile Size widens the shot (NOTES 114)
        if (t !== null && t < bestT) { bestT = t; best = E; }
      }
      if (!best) {
        if (wall) {
          final = wall.point; this.flushWorms(wall.point, 130, dmg);   // (NOTES 329) a shot into the churned ground over a worm drives it up
          if (width > 0) {
            const tw = touchOf(W).w; G.fx.sparks(wall.point, wall.normal, [1, 0.93, 0.73], tw > 1 ? 7 : 3); if (tw > 0.55 && G.time - (this.wdT || -9) > 0.05) { this.wdT = G.time; G.fx.puff(wall.point.clone().addScaledVector(wall.normal, 8), [0.72, 0.68, 0.6], 16 + 16 * tw, 0.3 + 0.12 * tw, wall.normal.clone().multiplyScalar(60 + 60 * tw)); }
            if (Math.random() < 0.3 + 0.2 * Math.min(1.5, tw)) G.audio.playAt(Math.random() < 0.3 ? 'S_Ricochet' : 'S_HitWall', wall.point, 0.6, 1, 0.15);
          }
          if (W.splash > 0) this.explodeAt(wall.point, W.splash * (1 + this.stat('ExplosionRadius')) * ((C && C.splashMul) || 1), dmg * 0.6, procCoef, false, false, color, null, !!W.softBlast);
          if (this.S.BankShot && !C?.banked && !hits && Math.random() < this.S.BankShot) {   // Bank Shot: off the wall toward the nearest enemy it can see
            let tgt = null, td = 1600; const p0 = wall.point.clone().addScaledVector(wall.normal, 6);
            for (const E of G.enemies) { if (E.dead || E.burrowed || ignore.has(E)) continue; const d = E.pos.distanceTo(p0); if (d < td && G.phys.lineOfSight(p0, E.pos)) { td = d; tgt = E; } }
            if (tgt) { const to = tgt.pos.clone(); to.y += (tgt.hitH || 100) * 0.3; G.fx.tracer(p0, to, color || [1, 0.9, 0.7], Math.max(2, width), 0.08); if (C) C.banked = true; this.dealDamage(tgt, dmg * 0.75, to, to.clone().sub(p0).normalize(), false, procCoef, false, W.critBonus, W.burn, W.slow, 0); if (C) C.banked = false; G.audio.playAt('S_Ricochet', p0, 0.5, 1.1, 0.1); }
          }
        } else final = from.clone().addScaledVector(dir, remaining);
        break;
      }
      const at = from.clone().addScaledVector(dir, bestT);
      final = at;
      const head = best.headAt(at);
      this.dealDamage(best, dmg, at, dir, head, procCoef, false, W.critBonus, W.burn, W.slow, W.moneyPerHit);
      if (W.splash > 0) this.explodeAt(at, W.splash * (1 + this.stat('ExplosionRadius')) * ((C && C.splashMul) || 1), dmg * 0.6, procCoef, false, false, color, best, !!W.softBlast);
      if (hits >= 1 && (this.S.PierceRamp || this.S.PierceSlow)) {
        G.fx.sparks(at, dir.clone().negate(), this.S.PierceRamp ? [1, 0.8, 0.4] : [0.8, 0.85, 0.9], 5);
        if (this.S.PierceSlow && !best.dead) best.applySlow(this.S.PierceSlow, 2.5);   // Rebar Rounds pin whatever stood behind
      }
      ignore.add(best);
      remaining -= bestT; from = at;
      if (!first) first = best;
      hits++;
      if (SG && SG.pierceGain) { dmg = damage * (1 + SG.pierceGain(this) * hits); if (SG.pin && !best.dead) this.stun(best, SG.pin); }   // Railroad Spike gathers force and nails them where they stand
      else dmg *= this.S.PierceRamp ? 1 + this.S.PierceRamp : 0.85;                 // Hollow Charge gathers force as it goes through
      if (hits > pierce) break;
    }
    if (C && !C.end) C.end = final.clone();   // (NOTES 568) where the shot stopped
    if (width > 0) G.fx.tracer(muzzle, final, color, width * (1 + this.stat('ProjSize')), W.mode === 'Beam' ? 0.05 : 0.06);
    else if (W.mode === 'Flame') { G.fx.glowAt(final, lin(1, 0.45, 0.1), 80, 0.15); if (SG && SG.flameEnd) SG.flameEnd(this, C, C.g, first ? first.pos : final, !!first); }
    // Ricochet Rounds: the bullet skips on to whoever is nearest
    const R = SG && SG.ric;
    let skips = hits > 0 && width > 0 && W.mode === 'Hitscan' ? this.statRoll('Ricochet') + (R ? R.add : 0) + (SG && SG.ricAdd ? SG.ricAdd(this) : 0) : 0, at0 = final, rd = damage * (R ? R.mul : 0.6);
    const fc = C && C.forceCrit;
    while (skips-- > 0) {
      let nx = null, nd = 750; for (const E of G.enemies) { if (E.dead || E.burrowed || ignore.has(E)) continue; const d = E.pos.distanceTo(at0); if (d < nd && G.phys.lineOfSight(at0, E.pos)) { nd = d; nx = E; } }
      if (!nx) {
        // Trick Shot with nobody else to hit: off the floor and back into the first one
        if (R && R.self && first && !first.dead && at0 === final) { const to = first.pos.clone(); G.fx.sparks(V3(to.x, first.feet().y, to.z), UP, color, 4); if (R.crit) C.forceCrit = true; this.dealDamage(first, rd * R.self, to, dir, false, procCoef * BOUNCE_PROC[this.jewelRank('bounceFull')], false, W.critBonus, W.burn, W.slow, 0); }
        break;
      }
      const to = nx.pos.clone(); to.y += (nx.hitH || 100) * 0.1; G.fx.tracer(at0, to, color, 2, 0.08);
      if (R && R.crit) C.forceCrit = true;
      this.dealDamage(nx, rd, to, to.clone().sub(at0).normalize(), false, procCoef * BOUNCE_PROC[this.jewelRank('bounceFull')], false, W.critBonus, W.burn, W.slow, 0); ignore.add(nx); at0 = to;
      if (R) rd *= R.grow;
      rd *= 1 + this.stat('BounceDamage');   // Ricochet, pressed
    }
    if (C) C.forceCrit = fc;
  }
  fireChain(start, dir, damage, W) {
    const G = this.game, col = hexRGB(W.color), C = this.shotCtx, CH = C && C.sig && C.sig.chain, splash = W.splash * ((C && C.splashMul) || 1) * (1 + this.stat('ExplosionRadius'));
    const wall = G.phys.raycast(start, dir, W.range);
    const wallD = wall ? wall.distance : W.range;
    let E = null, bestT = wallD;
    for (const C of G.enemies) { if (C.dead) continue; const t = G.rayEnemy(start, dir, bestT, C, 25); if (t !== null && t < bestT) { bestT = t; E = C; } }
    const at = start.clone().addScaledVector(dir, bestT);
    G.fx.arc(start, at, col); G.shotAt(start, dir, bestT, damage);
    if (!E) { if (splash > 0) this.explodeAt(at, splash, damage * 0.6, 0.5, false, false, col, null); return; }
    const done = new Set([E]);
    this.dealDamage(E, damage, at, dir, E.headAt(at), 1, false, W.critBonus, W.burn, W.slow, W.moneyPerHit);
    if (splash > 0) this.explodeAt(at, splash, damage * 0.6, 0.5, false, false, col, E);
    let prev = E, dmg = damage;
    const links = W.chains + this.evoTier(this.slot) + (C ? C.chains : 0) + (CH ? CH.add(this) : 0);
    let used = 0;
    for (let c = 0; c < links; c++) {
      let best = null, bd = 750 * 750;
      for (const C of G.enemies) { if (C.dead || done.has(C)) continue; const d = C.pos.distanceToSquared(prev.pos); if (d < bd) { bd = d; best = C; } }
      if (!best) break;
      dmg *= CH ? CH.mul : 0.8; used++;
      G.fx.arc(prev.pos, best.pos, col);
      done.add(best);
      this.dealDamage(best, dmg, best.pos, best.pos.clone().sub(prev.pos).normalize(), false, 0.5, false, W.critBonus, W.burn, W.slow, W.moneyPerHit);
      if (splash > 0) this.explodeAt(best.pos, splash, dmg * 0.5, 0.3, false, false, col, best);
      prev = best;
    }
    if (C && C.sig && C.sig.chainEnd) C.sig.chainEnd(this, C, prev, dmg);   // (NOTES 568)
    // Conductor: jumps with nowhere new to go come home
    if (CH && CH.back && used < links && !E.dead) { G.fx.arc(prev.pos.clone().add(V3(0, 90, 0)), E.pos, col); this.dealDamage(E, damage * CH.back * (links - used), E.pos, dir, false, 0.5, false, W.critBonus, W.burn, W.slow, 0); }
  }
  fireProjectile(start, dir, damage, procCoef, W) {
    let kind = 'Orb', radius = 13;
    if (W.mode === 'Rocket') { kind = 'Rocket'; radius = 12; } else if (W.mode === 'Grenade') { kind = (W.legendOf || W.name) === 'Dynamite Dan' ? 'Dynamite' : 'Grenade'; radius = 12; } else if (W.mode === 'Saw') { kind = 'Saw'; radius = 18; } else if (W.cls === 'Wonder') kind = 'Card';
    if (W.pk) kind = W.pk;
    const soft = SOFT_ROUNDS.has(W.name);
    radius *= 1 + this.stat('ProjSize');   // weapon mods (NOTES 114): bigger and faster projectiles
    const o = { soft, pos: start.clone(), vel: dir.clone().multiplyScalar(W.projSpeed * (1 + this.stat('ProjSpeed'))), damage, splash: W.splash > 0 ? W.splash * (1 + this.stat('ExplosionRadius')) * ((this.shotCtx && this.shotCtx.splashMul) || 1) : 0, sx: this.shotCtx || null,
      pierce: W.pierce + this.statRoll('Pierce') + (this.shotCtx ? this.shotCtx.pierce || 0 : 0), burn: W.burn, slow: W.slow, chains: W.chains, moneyPerHit: W.moneyPerHit, critBonus: W.critBonus, procCoef, life: 5, kind, radius, color: hexRGB(W.color) };
    if (W.contact) { Object.assign(o, { kind: 'Apple', contact: true, gravity: 0.9, hand: 1, pierce: 0 }); o.vel.y += 190; }   // (NOTES 431) goes off on whatever it meets
    else if (kind === 'Grenade' || kind === 'Dynamite') { const sg = sigOf(W); Object.assign(o, { gravity: 1, bounces: 3, bounceDamp: 0.5, fuse: sg && sg.fuse ? sg.fuse(this) : 1.4 }); o.vel.y += 260; }
    else if (kind === 'Saw') { const sg = sigOf(W); Object.assign(o, { carom: true, pierce: W.pierce + Math.round((o.pierce - W.pierce) * 0.5), /* (NOTES 451) a blade goes looking for its next creature, where a bullet needs one in line: Penetration is worth half as many */ bounces: 5 + (sg && sg.sawBounces ? sg.sawBounces(this) : 0), bounceDamp: 1, life: 3 }); if (o.bounces > 5) o.life = 3 + 0.4 * (o.bounces - 5); }
    { const sg = this.shotCtx && this.shotCtx.sig; if (sg && sg.pMake) sg.pMake(this, o, W); }   // (NOTES 568) a perk that changes what is thrown
    return this.game.projectiles.spawn(o);
  }
  damageMult(E) {
    let m = 1 + this.stat('Damage') + this.rage;
    if (!this.grounded) m += this.stat('AirDamage');
    if (this.swapBuffT > 0) m += this.swapBuffAmt || 0.2;   // Quick Draw: more the higher it is
    if (E && E.markUntil > this.game.time) m += E.markAmt || 0;
    m += this.stat('SpeedDamage') * Math.max(0, this.vel.length() - 600) / 1000;
    if (this.sliding || this.slideDmgWindow > 0) m += this.stat('SlideDamage');
    if (this.health < this.maxHealth * 0.35) m += this.stat('LowHealthDamage');
    if (E) { if (E.elite) m += this.stat('EliteDamage'); if (E.isBoss) m += this.stat('BossDamage'); }
    // buffs that ask "who, where and when": the target's state, the range, and what shape you are in
    if (E && E.pos) {
      if (this.S.FullHealthDamage && E.health >= E.maxHealth * 0.9) m += this.S.FullHealthDamage;
      if (this.S.StatusDamage && (E.burnT > 0 || E.slowT > 0 || E.bleedT > 0)) m += this.S.StatusDamage;
      if (this.S.BurnDamage && E.burnT > 0) m += this.S.BurnDamage;   // Kindling (NOTES 261)
      if (this.S.PinDamage && E.pinT > this.game.time) m += this.S.PinDamage;   // Pinning Bolt, pressed
      if (this.S.CloseDamage || this.S.FarDamage) { const d = E.pos.distanceTo(this.pos); if (d < 650) m += this.S.CloseDamage || 0; else if (d > 2000) m += this.S.FarDamage || 0; }
    }
    if (this.S.HealthyDamage && this.health >= this.maxHealth * 0.9) m += this.S.HealthyDamage;
    if (this.S.MoneyDamage) m += this.S.MoneyDamage * Math.min(20, this.money / 1000);
    if (this.S.StreakDamage) m += Math.min(0.6, this.S.StreakDamage * Math.min(10, this.streak || 0));   // a horde keeps a streak alive for free, so it has a ceiling
    if (this.S.HealthDamage) m += this.S.HealthDamage * Math.max(0, this.maxHealth - 150) / 25;
    if (this.S.StillDamage && this.aiming && Math.hypot(this.vel.x, this.vel.z) < 160) m += this.S.StillDamage;
    if (this.S.SpellSling && this.slingT > this.game.time && !this.meleeHitting) m += this.S.SpellSling;   // (NOTES 262) Spellslinger
    { const S = this.S, cl = (x) => Math.max(0, Math.min(1, x));   // (NOTES 264) the conditional character mods, each growing with its condition
      if (E && E.pos && (S.ProxDamage || S.RangeDamage || S.AltDamage)) { const d = E.pos.distanceTo(this.pos);
        if (S.ProxDamage) m += S.ProxDamage * cl((1500 - d) / 1300);                                   // full within 200, none past 1,500
        if (S.RangeDamage) m += S.RangeDamage * cl((d - 600) / 1900);                                  // none within 600, full past 2,500
        if (S.AltDamage) m += S.AltDamage * cl((this.pos.y - HALF - E.feet().y) / 480); }               // full from 480 above its feet (three of you)
      if (S.SpeedBonus) m += S.SpeedBonus * cl((Math.hypot(this.vel.x, this.vel.z) - 300) / 900);      // a run (840) is 60%, a slide or dash all of it
      if (S.HurtDamage) m += S.HurtDamage * cl((1 - this.health / this.maxHealth) / 0.75);             // full at a quarter health
      if (S.StillBuild) m += S.StillBuild * cl((this.stillT || 0) / 2); }                               // 2 s standing still
    if (this.keyId === 'k_focus') m += E && E === this.focusE ? Math.min(0.6, 0.06 * (this.focusN || 0)) : -0.2;   // (NOTES 264) Focus
    // Combination guard: every bonus above adds into one pool, and past +250% each further point counts half. Ten
    // conditional buffs that all happen to be true at once are strong, not a different game.
    if (m > 3.5) m = 3.5 + (m - 3.5) * 0.5;
    return Math.max(0.1, m);
  }
  dealDamage(E, base, at, dir, headshot, procCoef, fromProc, critBonus = 0, burn = 0, slow = 0, moneyPerHit = 0, numColor = WHITE) {
    if (!E || E.dead) return 0;
    const G = this.game;
    const flat = this.flatNow; this.flatNow = false; const mult = flat && fromProc ? 1 : this.damageMult(E);   // (NOTES 557) flat: a share of a hit that has your bonuses in it already
    const C = !fromProc && !this.meleeHitting ? this.shotCtx : null, SG = C && C.sig, sgG = C && C.g;   // set while a gun's own shot is landing
    const cc = (SG && SG.critAdd ? SG.critAdd(this, E, C, sgG) : 0) + 0.05 + this.stat('CritChance') + (this.aiming ? this.stat('AdsCrit') : 0) + critBonus + (E.slowT > 0 ? this.stat('BrittleCrit') : 0) + (this.deadeyeT > 0 ? this.stat('DeadeyeCrit') : 0);
    let crit = !fromProc && Math.random() < Math.min((SG && SG.critCap) || 0.75, cc);
    if (SG && SG.noCrit) crit = false;                                   // some guns never roll a crit: theirs are earned
    if (!fromProc && this.headCritT > 0 && !this.meleeHitting) { crit = true; this.headCritT = 0; }
    if (!fromProc && this.goldRound && !this.meleeHitting) crit = true;   // Second Opinion: the shot after a headshot kill
    let weak = false;
    if (!fromProc && this.S.WeakPoint && (E.elite || E.isBoss)) { E.pryN = (E.pryN || 0) + 1; if (E.pryN % 5 === 0) { crit = true; weak = true; } }   // Pry Bar: every fifth hit finds the gap
    if (SG) { if (C.forceCrit) crit = true; if (SG.crit) { const r = SG.crit(this, E, C, sgG, crit, cc); if (r !== undefined) crit = r; } }
    if (C && C.freeCrit && !fromProc) crit = true;
    if (this.keyId === 'k_marks' && !fromProc && !this.meleeHitting) crit = !!headshot;   // (NOTES 260) Marksman: every headshot, and only headshots
    if (!fromProc) this.lastCrit = crit;
    let hollow = false;
    if (!fromProc && !this.meleeHitting) {
      if (this.S.HollowN) { this.hollowN = (this.hollowN || 0) + 1; if (this.hollowN % 5 === 0) hollow = true; }                       // Hollow Points: every fifth round mushrooms
      if (this.S.HeadStreak) { this.hsN = headshot ? Math.min(5, (this.hsN || 0) + 1) : 0; if (this.hsN >= 2) G.hud.floater(at.clone().add(V3(0, 40, 0)), `HEADS x${this.hsN}`, [1, 0.9, 0.4], 0.8); }   // Marksman's Monocle
      if (crit && this.S.CritFlash && G.time > (this.cfT || 0)) {                                                                      // Lens Shard: a crit goes off like a flashbulb
        this.cfT = G.time + 2; G.fx.flash(E.pos, [1, 1, 0.8], 300, 0.22, true); G.fx.ring(E.feet(), 420, [1, 1, 0.8], 0.3);
        for (const K of G.enemies) if (!K.dead && K !== E && K.pos.distanceTo(E.pos) < 420) this.stun(K, 0.5 + 0.15 * this.S.CritFlash);
      }
    }
    const fresh = E.health >= E.maxHealth * 0.9;
    let dmg = base * mult, culled = false;
    if (this.keyId && this.shotCtx && !this.meleeHitting) dmg *= this.keyId === 'k_glass' ? 1.5 : this.keyId === 'k_through' ? 0.8 : this.keyId === 'k_cull' ? 0.9 : this.keyId === 'k_marks' && !headshot ? 0.7 : 1;   // (NOTES 260) keystones that change the gun's damage
    if (SG && SG.pre) dmg *= SG.pre(this, E, C, sgG, headshot && !fromProc);
    if (E.sgFrozen > G.time && !(SG && SG.frost)) dmg *= 1 + (E.sgFrozenAmt || 1);
    dmg *= sigAmp(this, E, SG);   // frozen solid: everything but the beam that froze it hits double
    if (crit) dmg *= 2 + this.stat('CritDamage');
    const head = headshot && !fromProc;
    if (head) dmg *= 1.75 + this.stat('HeadshotDamage');
    if (this.hsN > 0 && this.S.HeadStreak && !fromProc) dmg *= 1 + this.hsN * this.S.HeadStreak;
    if (this.buildRank && this.buildRank.Ember > 2 && E.burnT > 0) dmg *= 1.3;
    if (this.goldRound && !fromProc && !this.meleeHitting) { this.goldRound = false; dmg *= 2; G.fx.flash(at, [1, 0.85, 0.3], 220, 0.2, true); G.hud.floater(at.clone().add(V3(0, 40, 0)), 'GOLDEN ROUND', [1, 0.85, 0.3], 1); }
    if (hollow) { dmg *= 1 + this.S.HollowN; G.fx.flash(at, [1, 0.8, 0.3], 150, 0.16, true); G.fx.sparks(at, dir ? dir.clone().negate() : V3(0, 1, 0), [1, 0.85, 0.4], 10); if (!E.isBoss && dir) E.launch(V3(dir.x * 620, 260, dir.z * 620)); G.hud.floater(at.clone().add(V3(0, 30, 0)), 'HOLLOW POINT', [1, 0.8, 0.3], 0.8); }
    if (G.instaKill > 0 && !E.isBoss) dmg = Math.max(dmg, E.health + E.shield + 1);
    if (head && !E.isBoss && this.S.HeadExecute && E.health < E.maxHealth * this.S.HeadExecute) dmg = Math.max(dmg, E.health + E.shield + 1);   // Killshot
    if (this.keyId === 'k_cull' && this.shotCtx && !this.meleeHitting && !E.isBoss && !E.champion && !(E.shield > 0) && E.health - dmg > 0 && E.health - dmg < E.maxHealth * 0.15) { dmg = (E.health + 1) / 0.15; culled = true; }   // Culling (enough to get through armour; no overkill carries on from it)
    if (E.itFrozen > G.time) dmg *= 1.5;   // frozen solid by a spell (Frost Nova, Frozen Orb): half again from everything
    E.apHit = !fromProc && !this.meleeHitting && !!this.shotCtx && !!this.W && ((this.W.pierce || 0) > 0 || this.stat('Pierce') >= 1); E.hitEl = this.procEl || (!this.meleeHitting && !fromProc && this.W && this.W.mode === 'Chain' ? 'shock' : null);   // (NOTES 263) what the armour and shield ask
    const hp0 = E.health + (E.shield || 0), dealt0 = E.takeHit(dmg, at, dir || V3(0, 0, 0), head), dealt = culled ? Math.min(dealt0, hp0) : dealt0; E.apHit = false; E.hitEl = null; const mark = weak ? 'crit' : E.hitMark || ''; E.hitMark = '';   // a culled enemy counts as what it had left. (NOTES 467) mark: a weak place, or armour
    if (dealt <= 0) return 0;
    if (this.keyId === 'k_focus' && !fromProc && !this.meleeHitting) { if (this.focusE === E) this.focusN = (this.focusN || 0) + 1; else { this.focusE = E; this.focusN = 1; } }   // (NOTES 264) Focus
    if (crit && C && !C.refunded && this.jewel('critFree') && C.S && C.S.def >= 0) { C.refunded = true; const m = this.magSize(C.S); if (C.S.ammo < m && Math.random() < [0, 0.2, 0.35, 0.5][this.jewelRank('critFree')]) C.S.ammo++; }   // Moss Ring: (NOTES 595) a crit may give its round back
    if (E.dead && !culled && this.jewel('overkill') && dmg > hp0 + 1 && this.procDepth < 1) {   // Garnet Ring: what is left over carries on
      let nx = null, nd = 600; for (const O of G.enemies) { if (O === E || O.dead || O.burrowed) continue; const d = O.pos.distanceTo(E.pos); if (d < nd) { nd = d; nx = O; } }
      if (nx) { const to = nx.pos.clone().add(V3(0, (nx.half || 40) * 0.5, 0)); G.fx.tracer(E.pos.clone().add(V3(0, 40, 0)), to, [0.85, 0.15, 0.2], 4, 0.12); this.procDepth++; try { this.dealDamage(nx, (dmg - hp0) * (1 + 0.25 * (this.jewelRank('overkill') - 1)), to, to.clone().sub(E.pos).normalize(), false, 0, true, 0, 0, 0, 0, [0.95, 0.3, 0.3]); } finally { this.procDepth--; } } }
    if (!fromProc && !this.meleeHitting && this.spells) this.spells.hit({ E, dealt, crit, head, at, dir });
    if (E.tetherUntil > G.time) this.tetherShare(E, dealt);
    if (!fromProc && this.procDepth < 1) buildHit(this, E, at, dealt, crit, head);
    const killed = E.dead;
    if (killed && head && C && !fromProc && this.cls.id === 'sniper' && C.S && C.S.def >= 0 && C.S.ammo < this.magSize(C.S)) { C.S.ammo++; this.play('S_Fit', 0.4, 1.7); }   // (NOTES 589) the Sniper: a headshot kill puts a round back in the magazine
    this.dmgAll = (this.dmgAll || 0) + (dealt > 0 ? dealt : 0);   // (NOTES 212) everything you did this run, gun or not: the leaderboard's number
    this.ridersOnHit(E, dealt, killed, at, fromProc, burn > 0 || slow > 0);
    sigAfter(this, E, dealt, killed, dir);
    if (G.descent) {   // who did the work this run, and what an attuned gun leaves on what it hits
      const dfn = C ? (C.def !== undefined ? C.def : C.S ? C.S.def : -1) : this.meleeHitting || this.wield ? -1 : this.slot.def;
      if (dfn >= 0) { const R = this.runDmg || (this.runDmg = {}); R[dfn] = (R[dfn] || 0) + dealt; if (C && !killed) attuneHit(this, E, attuneOf(DATA.weapons[dfn].name), dealt, procCoef, at); }
    }
    if (C) { C.hits++; if (SG) { const h = { dealt, crit, head, killed, at, dir }; if (SG.post) SG.post(this, E, C, sgG, h); if (killed && SG.kill) { E.sgKilled = true; SG.kill(this, E, C, sgG, h); } else if (!killed) E.sgLast = { C, t: G.time }; } }
    // bullets shove what they hit: a stumble back in proportion to the damage, and a short freeze on a kill
    if (!fromProc && dir && !E.remote && !killed) E.rocked(dir, dealt);
    if (!fromProc) {
      if (weak) { G.fx.sparks(at, dir ? dir.clone().negate() : UP, [1, 0.85, 0.3], 8); }
      if (fresh && !killed && this.S.OpenerStun && !E.isBoss) { this.stun(E, this.S.OpenerStun); G.fx.sparks(at, dir ? dir.clone().negate() : UP, [0.9, 0.9, 1], 5); G.audio.playAt('S_HitWall', at, 0.5, 0.8, 0.1); }   // Crowbar
      if (!killed && !this.meleeHitting && this.S.PointBlank && !E.isBoss && dir && G.time - (E.pbAt || -9) > 0.35 && E.pos.distanceTo(this.pos) < 420) {   // Focus Lens: a muzzle in the ribs
        E.pbAt = G.time; E.applyKnock(safeN2(dir).multiplyScalar(760).add(V3(0, 330, 0))); this.stun(E, 0.4);
        G.fx.puff(at, [1, 0.9, 0.7], 70, 0.25, dir.clone().multiplyScalar(300)); G.fx.flash(at, [1, 0.85, 0.5], 46, 0.1, false); this.addShake(0.25);
      }
      if (!killed && this.S.LowBurn && this.health < this.maxHealth * 0.35) E.applyBurn(dealt * this.S.LowBurn, 3);                // Adrenal Gland
      if (!killed && !this.meleeHitting && this.hotBarrel > 0) E.applyBurn(dealt * this.hotBarrel, 3);                              // Overclock
      if (head && killed && this.S.HeadPop && this.procDepth < 1) {                                                                  // Headhunter Scope
        this.procDepth++;
        const hp = E.pos.clone(); hp.y = E.headY() + 10;
        G.fx.gibs(hp, hexRGB(0x8a2a22), 0.5, 6);
        this.explodeAt(hp, 250, base * (1.75 + this.stat('HeadshotDamage')) * this.S.HeadPop, 0, true, false, lin(1, 0.3, 0.22), E);
        this.procDepth--;
      }
    }
    this.hitMarker = 0.18; this.hitKill = killed; this.hitHead = head || mark === 'crit'; this.hitScale = killed ? 1.6 : head || crit || mark === 'crit' ? 1.25 : 1;
    if (!fromProc || procCoef > 0.3) {
      const heavy = head || crit || killed || base > 80;
      // (NOTES 468) armour throws sparks, not sap; a weak place throws gold; and the sap of a big one is no bigger than anyone's: at ten hits a second it was a green cloud with the boss behind it
      if (!killed) { if (mark === 'shield') G.fx.sparks(at, dir ? dir.clone().negate() : UP, [0.8, 0.8, 0.88], 3); else G.fx.withSap(E.sap, () => G.fx.fleshHit(at, dir || V3(0, 1, 0), E.isBoss ? 0.8 : clamp(E.bodyScale, 0.7, 2), heavy && !E.isBoss)); if (mark === 'crit') G.fx.sparks(at, dir ? dir.clone().negate() : UP, [1, 0.75, 0.25], 5); }
      if (head) this.play('S_Headshot', 0.75, 1, 0.06); else if (crit || mark === 'crit') this.play('S_Crit', mark === 'crit' ? 0.75 : 0.55, 1, 0.06);
      // (NOTES 411) the hit is as heavy as what made it: the body is shoved, the sound is lower and fuller, some guns add a voice of their own
      const T = this.meleeHitting ? touchOf(null) : touchOf(this.slot && this.slot.def >= 0 ? this.W : null), hw = T.w * (head ? 1.25 : 1) * (fromProc ? 0.5 : 1); if (dir && E.puppet && E.puppet.jolt) E.puppet.jolt(dir.x, dir.z, hw);
      if (mark === 'shield') G.audio.playAt('S_HitWall', at, 0.5, 1.55, 0.12); else G.audio.playAt(E.kin && E.kin.hitS ? E.kin.hitS : Math.random() < 0.5 ? 'S_HitFlesh' : 'S_HitFlesh2', at, 0.6 + 0.22 * Math.min(1.6, T.w), clamp(1.24 - 0.26 * T.w, 0.72, 1.24), 0.1);
      if (T.snd && !fromProc && G.time - (this.sndT || -9) > 0.07) { this.sndT = G.time; G.audio.playAt(T.snd[0], at, T.snd[1], T.snd[2], 0.08); }
      this.play('S_HitMarker', 0.35, killed ? 0.8 : 1, 0.04);
    }
    let c = numColor;
    if (fromProc && numColor === WHITE) c = [0.75, 0.55, 1];
    if (crit) c = [1, 0.85, 0.2];
    if (head) c = [1, 0.3, 0.25]; if (mark === 'crit') c = [1, 0.58, 0.12]; else if (mark === 'shield' && !crit) c = [0.74, 0.74, 0.8];
    if (E.haltK) G.halt.mark(E, dealt, at, crit || head); else if (dealt >= 0.5) G.hud.floater(at.clone().add(V3(Math.random() * 30 - 15, Math.random() * 30 - 15, Math.random() * 30 - 15)), `${Math.round(dealt)}${crit ? '!' : ''}`, c, mark === 'crit' ? 1.4 : mark === 'shield' ? 0.9 : crit || head ? 1.3 : 0.95, mark);   // (NOTES 295) a sliver under half a point showed as "0"
    if (!fromProc && !killed) this.addMoney(Math.max(1, Math.round(10 * Math.min(1, procCoef * 1.5))) + moneyPerHit, true);
    if (crit && this.S.CritHeal) this.combatHeal(this.S.CritHeal);
    if (!killed && E.elite && !E.isBoss && this.S.EliteExecute && E.health < E.maxHealth * Math.min(0.3, this.S.EliteExecute)) { G.hud.floater(E.pos.clone().add(V3(0, 60, 0)), 'CULLED', [1, 0.2, 0.25], 1.2); E.kill(this, false); }
    const steal = this.stat('Lifesteal');
    if (steal > 0) { this.combatHeal(dealt * steal); if (G.time - (this.leechFx || -9) > 0.25 && !fromProc) { this.leechFx = G.time; G.fx.toward('leech', at.clone(), this.eye().add(V3(0, -50, 0))); } }
    if (head && !killed && this.stat('HeadMark') > 0) { E.markAmt = Math.max(E.markUntil > G.time ? E.markAmt || 0 : 0, this.stat('HeadMark')); E.markUntil = Math.max(E.markUntil || 0, G.time + 5); }
    if (!killed) {
      if (burn > 0) E.applyBurn(burn * mult * Math.max(1, this.flatScale()), 3);
      if (slow > 0) E.applySlow(slow, 2);
      const knock = this.stat('Knockback');
      if (knock > 0 && dir && dir.lengthSq() > 0) E.applyKnock(safeN2(dir).multiplyScalar(400 * knock).add(V3(0, 100 * knock, 0)));
    }
    // Weaken (NOTES 164): a stack of weakness against magic, used up by the next spell to hit (spellrun hurt)
    if (!killed && !fromProc && !this.meleeHitting && this.weakCh > 0 && Math.random() < this.weakCh * Math.min(1, procCoef)) {
      if (G.time - (E.weakT || -99) > WEAK_LAST) E.weakN = 0;
      E.weakN = Math.min(WEAK_MAX, (E.weakN || 0) + 1); E.weakT = G.time;
      if (G.time - (E.weakFx || -9) > 0.35) { E.weakFx = G.time; G.hud.floater(E.pos.clone().add(V3(0, 70, 0)), `WEAK ${E.weakN}`, [0.74, 0.5, 1], 0.8); }
    }
    if (!fromProc) {
      this.runProcs('OnHit', E, at, dealt, procCoef);
      if (crit) this.runProcs('OnCrit', E, at, dealt, procCoef);
      if (head) this.runProcs('OnHeadshot', E, at, dealt, procCoef);
    }
    return dealt;
  }
  handleProjectileHit(P, E, at) {
    const head = !P.fromProc && E.headAt(at), prevC = this.shotCtx;
    this.shotCtx = P.sx || null;
    this.dealDamage(E, P.damage, at, P.vel.clone().normalize(), head, P.procCoef, P.fromProc, P.critBonus, P.burn, P.slow, P.moneyPerHit, P.fromProc ? [0.75, 0.55, 1] : WHITE);
    if (P.chains > 0) {
      let prev = E; const done = new Set([E]);
      for (let c = 0; c < P.chains; c++) {
        const next = this.findNearestEnemy(prev.pos, 700, prev);
        if (!next || done.has(next)) break;
        done.add(next);
        this.game.fx.arc(prev.pos, next.pos, P.color);
        this.dealDamage(next, P.damage * 0.7, next.pos, V3(0, 0, 0), false, 0.3, true);
        prev = next;
      }
    }
    this.shotCtx = prevC;
  }
  // (NOTES 329) a worm digging under the floor is driven up by a shot into the ground over it, or a blast near it: it comes
  // up where it is (half the shot's damage to it), and can be shot like anything else
  flushWorms(at, r, dmg) {
    const G = this.game;
    for (const E of G.enemies) { if (!E.burrowed || E.dead || (!E.remote && (E.burrowT || 0) < 0.6) || !E.comeUp) continue; if (Math.hypot(E.pos.x - at.x, E.pos.z - at.z) > r + 70 * E.bodyScale || Math.abs(E.pos.y - at.y) > 260) continue;
      if (E.remote) { if (!(E.askedUp > G.time)) { E.askedUp = G.time + 0.5; G.net.sendFx(E, 'up', Math.round(Math.max(0, dmg * 0.5))); } continue; }   // (NOTES 534) a teammate's shot: the host brings it up
      E.comeUp(150 * E.bodyScale, 0, 0.45); E.upFor = -2;   // it stays up a while before it can dig again
      if (dmg > 0) this.dealDamage(E, dmg * 0.5, E.pos.clone(), V3(0, 1, 0), false, 0.5, false); }
  }
  explodeAt(at, radius, damage, procCoef, fromProc, selfKnock, color, ignore, soft = false) {
    this.game.blastAt(at, radius);
    const G = this.game;
    G.fx.explosion(at, radius, color, soft);
    if (soft) G.audio.playAt('S_Explosion', at, 0.35, 0.62, 0.08);   // a soft round (the Will-o'-Wisp) lands with a low, quiet pop (NOTES 168)
    else G.audio.playAt('S_Explosion', at, clamp(radius / 300, 0.5, 1.2), 1, 0.1);
    const d = at.distanceTo(this.pos);
    this.addShake(clamp(1 - d / (radius * 4 + 400), 0, 1) * clamp(radius / 250, 0.3, 1.2));
    const skip = ignore instanceof Set ? ignore : null;
    this.flushWorms(at, radius, 0);   // (NOTES 329) a blast drives a digging worm up out of the ground
    const hits = G.enemies.filter((E) => E !== ignore && !(skip && skip.has(E)) && !E.dead && E.spotTo(at).distanceTo(at) < radius + E.girth);
    for (const E of hits) {
      const fall = 1 - 0.5 * clamp(E.spotTo(at).distanceTo(at) / Math.max(1, radius), 0, 1);
      E.lastHitExplosive = true;
      if (this.S.BlastBurn && !E.dead) E.applyBurn(damage * this.S.BlastBurn, 3);
      if (this.S.BlastStun && !E.dead && !E.isBoss && !E.elite) this.stun(E, this.S.BlastStun);   // Concussive
      this.dealDamage(E, damage * fall * (E.isBoss ? this.blastBossK || 1 : 1), E.pos, E.pos.clone().sub(at).normalize(), false, procCoef * 0.5, fromProc, 0, 0, 0, 0, fromProc ? [1, 0.6, 0.3] : WHITE);
      if (!E.dead) E.applyKnock(safeN2(E.pos.clone().sub(at)).multiplyScalar(250).add(V3(0, 250, 0)));
    }
    if (selfKnock) {
      const to = this.pos.clone().sub(at);
      if (to.length() < radius * 1.1) {
        const s = 1 - clamp(to.length() / (radius * 1.1), 0, 1);
        this.blastJump(to, s, damage);
      }
    }
  }
  // (NOTES 429) thrown by your own rocket or stick. to: from the blast to you, near: 0 to 1. The throw is set, not added up, so
  // blasts do not stack into the sky: about 4 m (a jump is 2 m), a little more with the evolved Boomtown; it was 8 m, and 18 m.
  // It costs health, straight off (never the last point), stops your healing over time, and every launch inside 5 seconds of the
  // last costs double. Until you land you take 30% more damage (receiveDamage).
  blastCost() { const sg = this.slot.def >= 0 ? sigOf(this.W) : null, n = this.game.time - (this.bjAt || -99) < BJ.again ? this.bjN || 0 : 0; return this.maxHealth * Math.min(BJ.top, BJ.cost * Math.pow(2, n)) * ((sg && sg.launchCost) || 1); }
  // (NOTES 545) Dynamite Dan's special, made again: his own sticks never hurt him. One at his feet (or set off with right click beside him) throws him high and far,
  // the way he is going; the next one before he lands does less. He comes down with a blast of his own.
  leap(to, near, dmg) {
    const G = this.game, n = this.leapN || 0, k = Math.max(0.35, 1 - 0.22 * n) * Math.min(1, near * 2.7), w = this.inputDir(), d = V3(to.x, 0, to.z), off = d.length(), dir = V3(w.x, 0, w.z); if (off > 45) dir.addScaledVector(d.divideScalar(off), w.lengthSq() > 0.01 ? 0.08 : 0.8); const L = dir.length(); if (L > 1) dir.divideScalar(L);
    this.leapN = n + 1; this.leapDmg = Math.max(dmg || 0, n ? this.leapDmg || 0 : 0); this.leapY = this.pos.y; this.leapAt = G.time; this.rjAir = true; this.rjShots = 0; if (this.sliding) this.endSlide();
    const v = V3(this.vel.x * 0.3 + dir.x * LEAP.side * k, Math.max(this.vel.y * 0.4, LEAP.up * k), this.vel.z * 0.3 + dir.z * LEAP.side * k); this.launch(v, true, true); this.grounded = false; this.fovKick += 9; this.addShake(0.35); this.play('S_Launcher', 0.7, 0.75); this.play('S_Dash', 0.8, 0.7);
    const at = G.fx.floorAt ? G.fx.floorAt(this.pos.clone()) : this.pos.clone(); if (this.pos.y - at.y < 300) G.fx.dust(at, [0.6, 0.52, 0.42], 260); G.tip('leap', 'You land with an explosion of your own. The longer you fall, the bigger it is.');
  }
  // coming down from a leap
  leapLand() {
    const G = this.game, h = Math.max(0, (this.leapTop || this.pos.y) - this.pos.y), t = G.time - (this.leapAt || 0), dmg = this.leapDmg || 0; this.leapN = 0; this.leapTop = null; if (t < 0.35 || !(dmg > 0) || this.dead) return;
    const W = this.W || {}, k = clamp(h / 900, 0.35, 1), r = (230 + 130 * k) * (1 + this.stat('ExplosionRadius')), at = this.pos.clone().add(V3(0, -70, 0)), pc = this.shotCtx; this.shotCtx = null;
    this.explodeAt(at, r, dmg * (0.6 + 0.6 * k), 0.4, true, false, hexRGB(W.color || 0xff9a40)); this.shotCtx = pc; G.fx.dust(at, [0.6, 0.52, 0.42], r); this.addShake(0.4 + 0.3 * k); this.play('S_Slam', 0.8, 0.9); this.fovKick -= 4;
  }
  blastJump(to, near, dmg) {
    if (this.shotCtx && this.shotCtx.sig && this.shotCtx.sig.leap) { this.leap(to, near, dmg); return; }
    const G = this.game, T = G.time, sg = this.shotCtx && this.shotCtx.sig, s = Math.min(1, near * 1.3), d = to.clone().normalize(), up = BJ.up * ((sg && sg.selfLaunch) || 1) * s * (0.7 + 0.3 * Math.max(0, d.y)) * (this.rjAir ? 0.75 : 1);
    this.vel.x += d.x * BJ.side * s; this.vel.z += d.z * BJ.side * s; const h = Math.hypot(this.vel.x, this.vel.z); if (h > 1900) { this.vel.x *= 1900 / h; this.vel.z *= 1900 / h; }
    this.launch(V3(this.vel.x, Math.max(this.vel.y, up), this.vel.z), true, true);
    if (!this.rjAir) { this.rjAir = true; this.rjShots = 0; }   // (NOTES 350) Boomtown's 2 rockets in the air start counting
    if (s < 0.25 || this.game.godMode) return;
    const c = Math.min(this.health - 1, this.blastCost() * s * (0.7 + 0.3 * Math.max(0, d.y))); this.bjN = T - (this.bjAt || -99) < BJ.again ? (this.bjN || 0) + 1 : 1; this.bjAt = T; this.sinceDamage = 0;
    if (c > 0) { this.health -= c; this.hurtFlash = Math.min(1, this.hurtFlash + 0.2 + 1.2 * c / this.maxHealth); this.play('S_Hurt', 0.6, 1.1, 0.08); G.hud.floater(this.eye().add(this.forward().setY(0).normalize().multiplyScalar(150)).add(V3(0, -20, 0)), `-${Math.max(1, Math.round(c))} HEALTH`, [1, 0.4, 0.3], 1); }
    G.tip('blastJump', 'Your own rockets launch you, but it costs health. Launching again within 5 seconds costs twice as much, and you take 30% more damage in the air.');
  }
  findNearestEnemy(from, radius, exclude) {
    let best = null, bd = radius * radius;
    for (const E of this.game.enemies) { if (E === exclude || E.dead || E.emerging) continue; const d = E.pos.distanceToSquared(from); if (d < bd) { bd = d; best = E; } }
    return best;
  }
  onEnemyKilled(E, headshot) {
    { const cap = this.S.ShieldRegen || 0; if (cap > 0 && !this.dead && this.shieldReady()) { const add = Math.min(cap * (E.isBoss ? 0.6 : E.elite ? 0.2 : 0.08), cap - (this.kShield || 0), this.shieldCap() - this.overshield); if (add > 0) { this.kShield = (this.kShield || 0) + add; this.overshield += add; } this.kshT = this.game.time; } }   // the Shield mod: each kill builds it (NOTES 150)
    // Heal on Kill (weapon mod): a chance to heal 4% of max health, never more than once every 0.4 s, so it can't snowball
    if (this.stat('KillHeal') > 0 && !this.dead && this.game.time - (this.killHealT || -9) > 0.4 && Math.random() < this.stat('KillHeal')) { this.killHealT = this.game.time; this.heal(this.maxHealth * 0.04); }
    // spores, and now and then a mutation mod, banked for good the moment they drop (not on the training ground)
    if (this.game.descent && !this.game.range) this.sporeDrop(E);   // (NOTES 275) a boss a teammate finished pays here too
    const G = this.game;
    sigDeath(this, E, headshot);
    if (this.spells) this.spells.onKill(E);   // Feeding Frenzy
    this.jewelKill(E);
    this.kills++; if (headshot) this.headshots++;
    Meta.bump('kills'); if (headshot) Meta.bump('headshots'); if (E.elite) Meta.bump('eliteKills'); if ((E.elite || E.champion) && !E.isBoss && this.cls) Meta.addClsXp(this.cls.id, (E.champion ? 0.6 : 0.15 * elitePay(E)) * this.killCredit() * payOf(E));   /* (NOTES 331, 361) bigger late hordes don't multiply it */ if (!this.grounded) Meta.bump('airKills'); if (this.wallRunning) Meta.bump('wallKills');
    if (!G.range && !E.noPay && G.descent) { const D = G.descent; this.jewelXp(gunXpFor(E, D.level ? D.level.power : 1)); }   // (NOTES 548)
    if (!G.range && this.W && this.slot.def >= 0 && !this.wield) {   // the gun in hand levels up (mods.js gun levels, NOTES 116)
      const D = G.descent, pw = D && D.level ? D.level.power : 1;
      if (!E.noPay && Meta.addGunKill(this.W.name, gunXpFor(E, pw))) { if (Meta.gunMaxed(this.W.name)) this.refit(this.slot); else this.recompute(); }   // a new level: more damage at once (NOTES 274); its special may have just opened
    }
    const pay = E.money + (headshot ? Math.round(38 * Math.min(1, payScale(G.round))) : 0);   // the bonus shrinks with kill pay as the horde grows
    this.addMoney(pay, true);
    this.killPulse = 1;
    this.kst = this.game.time - (this.kstT || -9) < 0.8 ? Math.min(8, (this.kst || 0) + 1) : 0; this.kstT = this.game.time; this.play('S_Kill', 0.6, 1 + 0.045 * this.kst, 0.04);   // kills close together climb in pitch
    if (!G.descent) G.fx.coins(E.pos, clamp(Math.floor(pay / 40), 1, 8));
    if (E.isBoss) this.addShake(1.5);
    if (!G.descent) G.hud.floater(E.pos.clone().add(V3(0, 80, 0)), `+$${cash(pay)}`, [1, 0.85, 0.25], headshot ? 1.2 : 1);
    else this.creditKill(E);
    const S = this.slot;
    if (S.def >= 0 && this.stat('KillReload') > 0) S.ammo = Math.min(this.magSize(S), S.ammo + Math.round(this.stat('KillReload')));
    if (this.deadeyeT > 0 && (this.deadeyeExt || 0) < 4) { const e = Math.min(this.stat('DeadeyeExtend'), 4 - (this.deadeyeExt || 0)); this.deadeyeT += e; this.deadeyeExt = (this.deadeyeExt || 0) + e; }   // kills stretch Deadeye, 4 seconds at most
    if (this.meleeHitting) { if (this.cls.id === 'brawler') this.combatHeal(3); if (this.stat('MeleeAbilityReset') > 0 && !this.inRush) this.abilityCd = Math.max(0, this.abilityCd - 1); }
    if (this.procDepth < 1 && this.stat('Shrapnel') > 0 && !E.lastHitExplosive && S.def >= 0) { this.procDepth++; this.explodeAt(E.pos, 260, DATA.weapons[S.def].dmg * DATA.weapons[S.def].pellets * this.evoMult(S) * this.stat('Shrapnel'), 0, true, false, [0.8, 0.8, 0.85], E); this.procDepth--; }
    if (this.procDepth < 1 && this.stat('KillElement') > 0 && S.def >= 0 && !this.wield) {   // Primer, pressed: the kill sets the gun's element off on the nearest enemy
      const u = (S.tunes || []).find((t) => DATA.upgrades[t].elem); let O = null, od = 600;
      if (u !== undefined) for (const K of G.enemies) { if (K === E || K.dead || K.burrowed || K.emerging) continue; const d = K.pos.distanceTo(E.pos); if (d < od) { od = d; O = K; } }
      if (O) this.executeProc(DATA.upgrades[u], 1, O, O.pos.clone(), this.power(), 'OnHit');
    }
    if (this.procDepth < 1 && E.lastHitExplosive && this.stat('BlastChain') > 0) { this.procDepth++; this.explodeAt(E.pos, 300, this.power() * 1.2 * this.stat('BlastChain') * 2, 0, true, false, [1, 0.6, 0.25], E); this.procDepth--; }
    this.streak = (this.streakT > 0 ? (this.streak || 0) : 0) + 1; this.streakT = 3;
    { const t = G.time; this.multiT = (this.multiT || []).filter((x) => t - x < 1.2); this.multiT.push(t); }
    if (headshot && this.S.HeadCrit) this.headCritT = 3;
    buildKill(this, E);
    this.ridersOnKill(E);
    // fused parts that wait for a death: Boiling Blood bursts into flame, Black Ice shatters
    if (E.boilT > G.time && this.procDepth < 1) { this.procDepth++; const R = 300 * (E.reactKR || 1); G.fx.fireBurst(E.pos, R); this.play('S_Explosion', 0.35, 1.2); for (const O of G.enemies) if (O !== E && !O.dead && O.pos.distanceTo(E.pos) < R) O.applyBurn(E.boilD || 20, 3); this.procDepth--; }
    if (E.shatterT > G.time) { const R = 320 * (E.reactKR || 1); G.fx.frostBurst(E.pos, R); for (const O of G.enemies) if (O !== E && !O.dead && O.pos.distanceTo(E.pos) < R) O.applySlow(0.5, 2.5); }
    if (E.thermT > G.time) { const R = 320 * (E.reactKR || 1), d = E.thermD || this.power() * 0.5; G.fx.frostBurst(E.pos, R, [1, 0.85, 0.9]); G.fx.fireBurst(E.pos, R * 0.8); for (const O of G.enemies) if (O !== E && !O.dead && O.pos.distanceTo(E.pos) < R) { O.applyBurn(d, 3); O.applySlow(0.45, 2.5); O.applyBleed(d); } }   // Thermal Shock
    if (this.S.EliteBlast && E.elite && this.procDepth < 1) { this.procDepth++; this.explodeAt(E.pos, 440, this.power() * 2 * this.S.EliteBlast, 0, true, false, [1, 0.5, 0.2], E); this.procDepth--; }   // Rusty Shiv: an elite goes up when it goes down
    if (this.S.KillRush) { this.krN = Math.min(5, (this.krT > 0 ? this.krN || 0 : 0) + 1); this.krT = 5; }           // Energy Drink
    if (this.S.KillTempo) { this.ktN = Math.min(6, (this.ktT > 0 ? this.ktN || 0 : 0) + 1); this.ktT = 2; }        // Fanning Practice
    if (this.S.AirKillJump && !this.grounded && this.airJumps <= this.maxAirJumps()) {   // Featherweight: a kill in the air is a foothold
      this.airJumps++; const feet = V3(this.pos.x, this.pos.y - 88, this.pos.z);
      G.fx.ring(feet, 70, [0.8, 1, 0.85], 0.22); this.play('S_AirJump', 0.4, 1.5, 0.04);
    }
    if (this.S.GoldKill && !E.isBoss && Math.random() < this.S.GoldKill) {                // Midas Touch: now and then one turns to gold
      const bonus = Math.max(20, E.money * 4);
      this.addMoney(bonus, true); G.fx.gold(E.pos, 160);
      G.hud.floater(E.pos.clone().add(V3(0, 120, 0)), `GOLD  +$${cash(bonus)}`, [1, 0.85, 0.25], 1.4); this.play('S_Cash', 0.7, 1.2, 0.05);
    }
    if (this.S.KillHealth && (this.killHP || 0) < 60 * this.S.KillHealth) { this.killHPc = (this.killHPc || 0) + 1; if (this.killHPc >= 8) { this.killHPc = 0; this.killHP = (this.killHP || 0) + 1; this.recompute(); this.health = Math.min(this.maxHealth, this.health + 1); } }
    if (this.procDepth < 2) {
      if (this.multiT.length >= 3) { this.multiT.length = 0; this.runProcs('OnMultiKill', E, E.pos, 0, 1); }
      this.runProcs('OnKill', E, E.pos, 0, 1);
      if (E.elite || E.isBoss) this.runProcs('OnEliteKill', E, E.pos, 0, 1);
    }
  }
  // (NOTES 217) the Gunner's Sentry element rounds: each hit rolls each fitted element's chance and sets it off as a gun's would
  sentryElems(E, at, base) { for (const [k, st] of [['fire', 'TurFire'], ['ice', 'TurIce'], ['blood', 'TurBlood'], ['shock', 'TurShock']]) { const c = this.stat(st); if (c > 0 && Math.random() < c) { const U = DATA.upgrades[elemIndex(k)]; if (U) this.executeProc(U, 1, E, at, base, 'OnHit'); } } }
  runProcs(trigger, target, at, base, procCoef) {
    if (this.dead || this.procDepth > 2) return;
    const hitT = trigger === 'OnHit' || trigger === 'OnCrit' || trigger === 'OnHeadshot';
    const cm = 1 + this.stat('ProcChance');
    for (const [i, stk] of this.eff) {
      const U = DATA.upgrades[i];
      if (U.trigger !== trigger || !U.fx) continue;
      if (this.procCd[i] > 0) continue;
      if (this.procDepth > 0 && PROC_DAMAGE.includes(U.fx)) continue;   // a kill made by a buff never sets off another damaging buff: no chains through a crowd
      let ch = ((U.elem && this.modEl && this.modEl[U.elem] ? this.modEl[U.elem] : U.chance) + (U.elem ? this.stat('ElementChance') : 0)) * cm;   // an element mod sets its own chance   // Primer adds to the gun's elements
      const own = hitT && U.elem && this.modEl && this.modEl[U.elem] ? this.modEk[U.elem] : 0, sp = hitT ? sigProc(this.shotCtx && this.shotCtx.sig, U.fx) * (this.swapBoost ? 2 : 1) : 1;
      if (hitT) ch *= procCoef * sp;   // some guns set parts off more often; Quick Swap doubles the next hit
      if (U.chance < 1 && Math.random() >= ch) continue;
      if (U.cd > 0) this.procCd[i] = U.cd;
      // (NOTES 557) what an element is worth is the same share of the damage on every gun: it goes off as often a second on a fast gun as on a slow one, and is worth as many hits as it stands for.
      // It was worth one hit however fast the gun fired, so on a machine gun an element did next to nothing, and on a crossbow it beat everything else there was
      this.executeProc(U, stk, target, at, hitT ? base : this.power(), trigger, own ? Math.min(14, (own + this.stat('ElementChance')) * cm * sp / Math.min(1, ch)) : 0);
    }
  }
  tickProcs(dt) {
    if (this.swapBoost && this.game.time > this.swapBoost) this.swapBoost = 0;
    for (let i = 0; i < this.procCd.length; i++) this.procCd[i] = Math.max(0, this.procCd[i] - dt);
    if (this.game.phase !== 'Round') return;
    for (const [i, stk] of this.eff) {
      const U = DATA.upgrades[i];
      if (U.trigger !== 'Periodic') continue;
      this.periodic[i] -= dt;
      if (this.periodic[i] > 0) continue;
      this.periodic[i] = Math.max(0.2, U.cd);
      const near = this.findNearestEnemy(this.pos, 1200, null);
      if (['Chain', 'Freeze', 'Explode'].includes(U.fx) && !near) continue;
      this.executeProc(U, stk, near, near ? near.pos : this.pos, this.power(), 'Periodic');
    }
  }
  executeProc(U, stacks, target, at, base, trigger, worth = 0) {
    const G = this.game;
    this.procDepth++;
    // worth: an element mod of the gun in hand, and how many hits this one stands for (runProcs). Its base is what the hit did, with every bonus in it already, so what comes of it does not get
    // them a second time (`flat`): lightning, steam and storms did, and grew with the square of the build, while fire and bleeding did not
    const N = Math.max(1, stacks), el = U.elem ? 1 + this.stat('ElementDamage') : 1, mag = U.mag * N * el * (worth || 1), flat0 = this.flat; this.flat = !!worth;   // Elemental Damage (mod): the element's hit, and so its reaction
    const selfC = !['OnHit', 'OnCrit', 'OnHeadshot', 'OnKill', 'OnEliteKill', 'OnMultiKill', 'Periodic'].includes(trigger);
    const Me = this.pos;
    const alive = target && !target.dead;
    const near = (c, r, skip) => G.enemies.filter((E) => E !== skip && !E.dead && !E.emerging && E.pos.distanceTo(c) < r);
    if (this.S.HeatSink && ['Ignite', 'Freeze', 'Bleed', 'Chain', 'Fuse'].includes(U.fx)) this.heatSink();
    if (U.elem && alive && !selfC) this.react(U.elem, target, worth ? REACT * el * worth * base : mag * base);   // on an enemy carrying another element: a reaction
    switch (U.fx) {
      case 'Explode': {
        const p = selfC ? Me.clone().add(V3(0, -40, 0)) : target ? target.pos.clone() : at.clone();
        this.explodeAt(p, 230 * (1 + this.stat('ExplosionRadius')), mag * base, 0, true, false, lin(1, 0.55, 0.15), null);
        break;
      }
      case 'Chain': { this.procEl = 'shock';   // (NOTES 263) lightning, for a shield
        let from = target ? target.pos.clone() : Me.clone();
        const done = new Set(target ? [target] : []);
        const cc = lin(0.5, 0.8, 1);
        if (!target || trigger === 'Periodic') {
          from = Me.clone().add(V3(0, 60, 0));
          if (target) { G.fx.arc(from, target.pos, cc); this.dealDamage(target, mag * base, target.pos, V3(0, 0, 0), false, 0, true, 0, 0, 0, 0, lin(0.55, 0.8, 1)); from = target.pos.clone(); }
        }
        const carry = this.S.Conductor && target ? { burn: target.burnT > 0 ? target.burnDps : 0, bleed: target.bleedT > 0 ? target.bleedDps * target.bleedT : 0 } : null;   // Conductor
        if (target) { target.shockT = G.time + 3; if (G.time - (target.zpFx || -9) > 0.4) { target.zpFx = G.time; G.fx.partHit('shock', target.pos.clone().add(V3(0, 30, 0))); } }
        const jumps = 3 + (this.S.Conductor ? 1 : 0) + this.statRoll('ShockJumps'), reach = 700 * (1 + Math.min(0.8, Math.max(0, this.stat('ExplosionRadius'))));   // (NOTES 261) Overload adds jumps; Effect Range stretches them
        let left = jumps; for (let c = 0; c < jumps; c++) {
          let best = null, bd = reach * reach;
          for (const E of near(from, reach, null)) { if (done.has(E)) continue; const d = E.pos.distanceToSquared(from); if (d < bd) { bd = d; best = E; } }
          if (!best) break;
          G.fx.arc(from, best.pos, cc);
          this.flatNow = this.flat; this.dealDamage(best, mag * base * (1 + this.stat('ShockPower')), best.pos, V3(0, 0, 0), false, 0, true, 0, 0, 0, 0, lin(0.55, 0.8, 1));
          best.shockT = G.time + 3; if (carry && !best.dead) { if (carry.burn) best.applyBurn(carry.burn, 3); if (carry.bleed) best.applyBleed(carry.bleed); }
          done.add(best); from = best.pos.clone(); left--;
        }
        // (NOTES 557) what finds nobody left to jump to goes back into the one it came from, at less than half: against a boss on its own the mod did nothing at all
        if (left > 0 && worth && target && !target.dead) { G.fx.arc(target.pos.clone().add(V3(Math.random() * 120 - 60, 260, Math.random() * 120 - 60)), target.pos, cc); this.flatNow = true; this.dealDamage(target, mag * base * (1 + this.stat('ShockPower')) * 0.33 * left, target.pos, V3(0, 0, 0), false, 0, true, 0, 0, 0, 0, lin(0.55, 0.8, 1)); }
        G.audio.playAt('S_Zap', from, 0.5); this.procEl = null;
        break;
      }
      case 'Ignite':
        if (alive && !selfC) { target.applyBurn(mag * base, 3); if (G.time - (target.igFx || -9) > 0.35) { target.igFx = G.time; G.fx.partHit('fire', at.clone()); } }
        else { const c = selfC ? Me : at; for (const E of near(c, 380, target)) E.applyBurn(mag * base, 3); G.fx.fireBurst(c, 380); }
        break;
      case 'Freeze': {
        const s = Math.min(U.mag + 0.1 * (N - 1), 0.85);
        if (alive && !selfC && trigger !== 'Periodic') { target.applySlow(s, 2.5); if (G.time - (target.frFx || -9) > 0.5) { target.frFx = G.time; G.fx.partHit('ice', at.clone()); } }
        else { for (const E of near(Me, 550, null)) E.applySlow(s, 2.5); G.fx.frostBurst(Me, 550); }
        break;
      }
      case 'Heal': this.combatHeal(mag); if (G.time - (this.healFxT || -9) > 0.6) { this.healFxT = G.time; G.fx.heal(Me.clone().addScaledVector(this.forward(), 120).add(V3(0, 30, 0))); } break;
      case 'Money': this.addMoney(Math.round(mag * (trigger === 'OnKill' ? Math.min(1, payScale(G.round)) : 1)), true); break;
      case 'Shield': { const a = this.combatShield(mag); if (a > 0 && G.time - (this.shFxT || -9) > 0.8) { this.shFxT = G.time; G.fx.rune(V3(Me.x, Me.y - 85, Me.z), 130, [0.5, 0.8, 1], 0.5); } break; }   // shield from fighting goes through combatShield: a cooldown, a budget and a cap
      case 'Missile': {
        const from = Me.clone().add(V3(0, 90, 0));
        const aimE = alive ? target : this.findNearestEnemy(at, 2500, null);
        const dir = aimE ? aimE.pos.clone().sub(from).normalize().add(V3(0, 0.8, 0)) : V3(0, 1, 0);
        const knife = /Dagger/.test(U.name);   // a thrown blade is a blade, not a rocket
        G.projectiles.spawn({ pos: from, vel: dir.normalize().multiplyScalar(knife ? 1900 : 1500), damage: mag * base, splash: knife ? 0 : 140, fromProc: true, procCoef: 0, target: aimE, homing: knife ? 9 : 6, life: 4, kind: knife ? 'Dagger' : 'Missile', color: knife ? lin(0.6, 0.9, 1) : lin(1, 0.5, 0.2), radius: 10 });
        G.audio.playAt(knife ? 'S_Dash' : 'S_Launcher', from, knife ? 0.6 : 0.35, 1.5);
        break;
      }
      case 'RefundAmmo': { const S = this.slot; if (S.def >= 0) S.ammo = Math.min(this.magSize(S), S.ammo + Math.max(1, Math.ceil(mag * this.magSize(S)))); break; }
      case 'ResetDash': this.dashCharges = Math.min(this.maxDash(), this.dashCharges + Math.max(1, Math.round(mag))); break;
      case 'Nova': {
        const R = 420 * (1 + this.stat('ExplosionRadius') * 0.5);
        { const f = Me.clone().add(V3(0, -70, 0)); G.fx.ring(f, R, lin(1, 0.9, 0.5), 0.3); G.fx.rune(f, R * 0.5, lin(1, 0.9, 0.5), 0.35); for (let q = 0; q < 10; q++) { const a = q / 10 * 6.283; G.fx.tracer(f.clone().add(V3(0, 60, 0)), f.clone().add(V3(Math.cos(a) * R, 60, Math.sin(a) * R)), [1, 0.9, 0.5], 5, 0.12); } }
        for (const E of near(Me, R, null)) this.dealDamage(E, mag * base, E.pos, E.pos.clone().sub(Me).normalize(), false, 0, true, 0, 0, 0, 0, lin(1, 0.9, 0.5));
        break;
      }
      case 'Haste': this.haste = Math.max(this.haste, mag); this.hasteT = 4; break;
      case 'Rage': this.rage = Math.max(this.rage, mag); this.rageT = Math.max(this.rageT, trigger === 'OnWallRun' ? 1 : 4); break;
      case 'Execute': {
        const th = Math.min(U.mag * (1 + 0.25 * (N - 1)), 0.5);
        if (alive && !target.isBoss && target.healthFrac() < th) {
          G.fx.execute(target.pos);
          G.hud.floater(target.pos.clone().add(V3(0, 60, 0)), 'EXECUTED', [1, 0.2, 0.25], 1.2);
          target.kill(this, false);
        }
        break;
      }
      case 'Fuse': this.fuseProc(U.fuse, mag * base, target, alive, at); break;
      case 'Undertow': { const c = alive ? target.pos.clone() : at.clone(); this.wells.push({ at: c, r: 520, t: 1.5, dmg: 0, stun: this.stat('WellStun') > 0 }); G.fx.ring(c, 520, [0.35, 0.55, 1], 0.4); this.play('S_Frost', 0.3, 0.6); break; }
      case 'Bleed': if (alive) { target.applyBleed(mag * base); if (G.time - (target.blFx || -9) > 0.5) { target.blFx = G.time; G.fx.partHit('blood', at.clone()); } } break;
      case 'Clover': this.addLuck(1); break;
      case 'Cooldown': this.abilityCd = Math.max(0, this.abilityCd - mag); break;
      case 'Invuln': this.invuln = Math.max(this.invuln, U.mag); G.fx.rune(V3(Me.x, Me.y - 85, Me.z), 160, lin(0.8, 0.9, 1), U.mag); break;
      case 'Shockwave': {
        G.fx.ring(Me.clone().add(V3(0, -70, 0)), 450, lin(0.9, 0.9, 1), 0.35); G.fx.quake(Me, 300, [0.8, 0.8, 0.9]);
        for (const E of near(Me, 450, null)) {
          const away = safeN2(E.pos.clone().sub(Me));
          this.dealDamage(E, mag * base, E.pos, away, false, 0, true, 0, 0, 0, 0, lin(0.9, 0.9, 1));
          if (!E.dead) E.applyKnock(away.multiplyScalar(900).add(V3(0, 420, 0)));
        }
        break;
      }
      case 'Skip': {   // Deadeye Glass: the round glances off a skull and finds the next one
        if (!target) break;
        const nx = this.findNearestEnemy(target.pos, 800, target);
        if (!nx || nx.burrowed) break;
        const to = nx.pos.clone(); to.y = nx.headY() + 8;
        G.fx.tracer(at, to, [1, 0.9, 0.6], 4, 0.12); G.fx.sparks(at, UP, [1, 0.9, 0.6], 4); G.fx.flash(to, [1, 0.5, 0.35], 36, 0.12, false);
        G.audio.playAt('S_Ricochet', at, 0.7, 1.2, 0.1);
        this.dealDamage(nx, mag * base, to, to.clone().sub(at).normalize(), false, 0, true, 0, 0, 0, 0, [1, 0.3, 0.25]);
        break;
      }
      case 'Stagger':   // Heavy Barrel: the hit takes them off their feet
        if (alive && !target.isBoss) { this.stun(target, U.mag); G.fx.sparks(at, UP, [1, 0.9, 0.6], 5); G.fx.puff(at, [0.9, 0.85, 0.75], 50, 0.25); G.audio.playAt('S_HitWall', at, 0.5, 0.7, 0.1); }
        break;
      default: break;
    }
    this.flat = flat0; this.procDepth--;
  }

  // ------------------------------------------------------------------ interaction & casino
  updateFocus() {
    const G = this.game;
    if (this.inMenu()) {
      const S = this.menuStation, M = this.menu;
      const spinning = (M.type === 'Slots' || M.type === 'Roulette') ? M.stage === 1 : (M.type === 'MoneyTable' && M.stage === 2);
      if (M.type === 'Chest') { /* you paid for it: it waits for your choice */ }
      else if (!S || (!spinning && Math.hypot(S.pos.x - this.pos.x, S.pos.z - this.pos.z) > S.useRadius + 220) || !G.isCasinoOpen()) this.closeMenu();
      this.focus = S;
      return;
    }
    let best = null, bd = 1e9;
    for (const I of G.interactables.concat(G.quest.objs, G.mech.objs)) {
      if (!I.isUsable()) continue;
      const loc = I.type === 'Door' ? I.box3.getCenter(new THREE.Vector3()) : I.pos;
      if (Math.abs(loc.y - this.pos.y) > 320) continue;
      const d = Math.hypot(loc.x - this.pos.x, loc.z - this.pos.z);
      if (d < I.useRadius && d < bd) { bd = d; best = I; }
    }
    this.focus = best;
    // counters with wares: whichever item the crosshair is on (or nearest to) is the one E buys
    this.focusWare = null;
    if (best && best.wares && best.wares.length) {
      const e = G.camera.getWorldPosition(new THREE.Vector3()), f = G.camera.getWorldDirection(new THREE.Vector3()), v = new THREE.Vector3();
      let bw = null, bdot = 0.955;
      for (const w of best.wares) { v.copy(w.pos).sub(e); const d = v.length(); if (d > 420) continue; const dot = v.dot(f) / d; if (dot > bdot) { bdot = dot; bw = w; } }
      this.focusWare = bw;
    }
  }
  interact() {
    if (this.dead) return;
    if (this.inMenu()) { this.menuConfirm(); return; }
    const I = this.focus, G = this.game;
    if (!I || !I.isUsable()) return;
    switch (I.type) {
      case 'Quest': I.q.use(this); break;
      case 'Door': if (this.spend(I.cost)) { G.openDoor(I); G.audio.playAt('S_Door', I.pos, 1); } break;
      case 'WallBuy':
        if (this.hasWeapon(I.weapon)) {
          if (this.spend(Math.floor(I.cost / 2))) { for (const S of this.weapons) if (S.def === I.weapon) { S.ammo = this.magSize(S); S.reserve = this.reserveSize(S); } this.toast('Ammo refilled', '#cce6ff'); }
        } else if (this.spend(I.cost)) { this.giveWeapon(I.weapon); const W = DATA.weapons[I.weapon]; this.toast(`Bought ${W.name}`, RARITY_HEX[W.rarity]); }
        break;
      case 'AmmoCrate': { const G = this.game; if (G.time < (this.ammoReady || 0)) { this.toast(`The ammo box refills in ${Math.ceil(this.ammoReady - G.time)} s`, '#cce6ff'); break; } if (this.spend(I.cost)) { this.refillAll(); this.ammoReady = G.time + 90; this.toast('Ammo refilled. You can use the box again in 90 seconds.', '#cce6ff'); } break; }
      case 'ExitBell': G.ringBell(); break;
      // the casino has no menus: every station is played or bought from in the world
      case 'ArmsRoulette': I.wheelUse(this); break;
      case 'Slots': I.slotUse(this); break;
      case 'Chest': if (I.spells) this.openSpellChest(I); else this.openChest(I); break;
      case 'MysteryBox': I.boxUse(this); break;
      case 'Compressor': if (this.game.openPress) this.game.openPress(); break;
      case 'HighRoller': if (this.game.descent && this.game.openCraft) this.game.openCraft(this.wield); else if (!this.wield) this.benchUpgrade(); break;
      case 'Turret': I.bind(this); break;
      default: this.openMenu(I); break;
    }
  }
  openMenu(I) {
    const map = { Slots: 'Slots', ArmsRoulette: 'Roulette', MoneyTable: 'MoneyTable', UpgradeCounter: 'Pawn', StatBooth: 'Tonic', HighRoller: 'Vault' };
    if (!map[I.type]) return;
    this.menu = { type: map[I.type], stage: 0, offers: map[I.type] === 'Pawn' ? this.pawnOffers : [], reels: [0, 0, 0], rarity: 0, timer: 0, spinLen: 0, result: '', resultColor: '#fff', pending: -1, stake: 0, bet: 0, pocket: 0, page: 0, reroll: false };
    this.menuStation = I; this.menuHelp = false;
    this.fireHeld = this.offHeld = false; this.aiming = false;
    if (this.sliding) this.endSlide();
    this.play('S_UISelect', 0.6);
  }
  closeMenu() {
    const M = this.menu;
    if (M) {
      if (false) this.tableResolve();
      if (M.type === 'Chest') { if (M.offers.length) { this.chestTake(0); return; } }
      else if (M.type === 'Slots' && M.stage >= 1 && M.stage <= 2) { if (M.stage === 1) this.slotsResolve(); if (M.offers.length && M.offers[0] >= 0) this.addUpgrade(M.offers[0]); }
    }
    this.menu = null; this.menuStation = null;
  }
  handleChoice(i) {
    if (this.dead) return;
    if (!this.inMenu()) { if (this.game.descent) { this.spells.cast(i); return; }   // the Descent: keys 1 to 4 are your spells, the wheel swaps guns
      if (i < this.maxSlots) this.switchTo(i); else if (i === 3) this.setWield(!this.wield); return; }
    const M = this.menu;
    switch (M.type) {
      case 'Slots':
        if (M.stage === 2 && M.offers[i] >= 0 && i < M.offers.length) {
          const U = DATA.upgrades[M.offers[i]];
          this.addUpgrade(M.offers[i]); this.play('S_Upgrade', 0.8);
          M.result = `Took ${U.name}`; M.resultColor = RARITY_HEX[U.rarity];
          M.offers = []; M.stage = 0;
        }
        break;
      case 'Roulette':
        if (M.stage === 2 && i === 0 && M.pending >= 0) {
          const W = wdef(M.pending);
          this.giveWeapon(M.pending);
          M.pending = -1; M.stage = 0;
          this.toast(`Took ${W.name}`, RARITY_HEX[W.rarity]); this.closeMenu(); return;
        }
        break;
      case 'MoneyTable':
        if (M.stage === 0) {
          const stake = [500, Math.floor(this.money / 4), Math.floor(this.money / 2), this.money][i];
          if (stake <= 0 || !this.spend(stake)) { this.play('S_Deny', 0.6); return; }
          M.stake = stake; M.result = ''; M.reroll = false;
          M.hand = [this.bjCard(), this.bjCard()]; M.dealer = [this.bjCard(), this.bjCard()];
          this.play('S_UISelect', 0.7);
          if (this.bjTotal(M.hand) === 21) this.bjFinish(); else M.stage = 1;
        } else if (M.stage === 1) {
          if (i === 0 || i === 2) {
            if (i === 2) { if (M.hand.length !== 2 || !this.spend(M.stake)) { this.play('S_Deny', 0.6); return; } M.stake *= 2; }
            let c = this.bjCard();
            if (this.bjTotal(M.hand.concat([c])) > 21 && Math.random() < luckRerollChance(this.luck)) { c = this.bjCard(); M.reroll = true; }   // luck swaps a busting card once
            M.hand.push(c); this.play('S_UIMove', 0.7);
            if (this.bjTotal(M.hand) >= 21 || i === 2) this.bjFinish();
          } else if (i === 1) this.bjFinish();
        }
        break;
      case 'Pawn':
        if (isMelee(M.offers[i])) { const W = MELEE[M.offers[i] - MELEE_CODE]; if (this.spend(Math.round(MELEE_PRICE[W.rarity] * this.priceMult()))) { this.giveWeapon(M.offers[i]); this.toast(`Melee: ${W.name}`, RARITY_HEX[W.rarity]); this.play('S_Buy', 0.8); M.offers[i] = -1; } break; }
        if (M.offers[i] >= 0 && i < M.offers.length) {
          const U = DATA.upgrades[M.offers[i]];
          if (this.spend(Math.round(rarityPrice(rarityIndex(U.rarity)) * this.priceMult()))) { this.addUpgrade(M.offers[i]); this.play('S_Upgrade', 0.8); M.offers[i] = -1; }
        }
        break;
      case 'Tonic': this.buyTonic(M.page * 4 + i); break;
      case 'Vault': if (i === 0) this.vaultUpgrade(false); else if (i === 1) this.vaultUpgrade(true); break;
      case 'Chest':
        if (i === 3) { if (this.banishes > 0) { M.banish = !M.banish; this.play('S_UIMove', 0.6); } else this.play('S_Deny', 0.4); }
        else if (!(M.offers[i] >= 0)) break;
        else if (M.banish) {   // strike this one from every chest for the rest of the run and draw another in its place
          this.banned.add(M.offers[i]); this.banishes--; M.banish = false;
          const keep = M.offers.filter((_, k) => k !== i), fresh = this.chestOffers(M.tier, keep);
          M.offers = fresh.length > keep.length ? [...keep.slice(0, i), fresh[fresh.length - 1], ...keep.slice(i)] : keep;
          this.play('S_Switch', 0.8, 0.8);
        } else this.chestTake(i);
        break;
      default: break;
    }
  }
  menuConfirm() {
    const M = this.menu;
    switch (M.type) {
      case 'Slots': if (M.stage === 0) this.slotsPull(); else if (M.stage === 1) this.slotsStop(); break;
      case 'Roulette':   // E spins, the wheel stops on its own, E again claims what it landed on
        if (M.lock > 0) break;
        if (M.stage === 0) this.rouletteSpin(); else if (M.stage === 2) this.handleChoice(0);
        break;
      case 'MoneyTable': if (M.stage === 3) { M.stage = 0; M.result = ''; } break;
      case 'Pawn': { const cost = Math.round(400 * (1 + this.pawnRerolls) * this.priceMult()); if (this.spend(cost)) { this.pawnRerolls++; this.rollPawn(); M.offers = this.pawnOffers; } break; }
      case 'Tonic': M.page = 1 - M.page; this.play('S_UIMove', 0.6); break;
      case 'Vault': this.vaultUpgrade(false); break;
      default: break;
    }
  }
  tickMenu(dt) {
    const M = this.menu;
    if (M && M.lock > 0) M.lock -= dt;
    if (M && M.type === 'Roulette' && M.stage === 1) {
      // the wheel: spins freely until you brake (or it times out), then coasts to a stop
      M.ang += M.spd * dt;
      if (M.spinLen - M.timer >= M.free) M.brake = true;
      if (M.brake) { M.spd -= dt * 5.5; if (M.spd <= 0.12) { this.rouletteResolve(); return; } }
      const seg = Math.floor(M.ang / (Math.PI * 2 / M.wheel.length));
      if (seg !== M.lastSeg) { M.lastSeg = seg; this.play('S_SlotTick', 0.4, 1, 0.05); }
      M.timer = Math.max(0.01, M.timer - dt);
      return;
    }
    if (!M || M.timer <= 0) return;
    M.timer -= dt;
    if (M.timer > 0) {
      this.menuTick -= dt;
      if (this.menuTick <= 0 && M.stage >= 1) { this.menuTick = 0.06 + (0.22 - 0.06) * (1 - clamp(M.timer / Math.max(M.spinLen, 0.1), 0, 1)); this.play('S_SlotTick', 0.45, 1, 0.05); }
      return;
    }
    M.timer = 0;
    if (M.type === 'Slots' && M.stage === 1) { while (M.stage === 1 && M.skill && M.skill.stopped < 3) this.slotsStop(); }
    else if (M.type === 'Roulette' && M.stage === 1) this.rouletteResolve();
    else if (M.type === 'MoneyTable' && M.stage === 2) this.tableResolve();
  }
  // Slots is a stop-the-reels game: each reel runs its strip at its own speed and you stop them left to right.
  // What lines up decides the rarity of the three upgrades offered. Luck slows the reels.
  slotsPull() {
    if (!this.spend(this.slotPrice())) return;
    const M = this.menu;
    this.slotPulls++;
    this.play('S_SlotPull', 0.8);
    M.stage = 1; M.timer = M.spinLen = 9; M.result = ''; M.reroll = false; M.reels = [0, 0, 0];
    M.skill = { t0: this.game.time, off: [randInt(0, 15), randInt(0, 15), randInt(0, 15)], stopped: 0, pos: [0, 0, 0] };
  }
  slotReel(i) {
    const M = this.menu, K = M.skill;
    if (!K) return { sym: M.reels[i], next: M.reels[i], frac: 0, spinning: false };
    if (i < K.stopped) return { sym: SLOT_STRIP[K.pos[i]], next: SLOT_STRIP[K.pos[i]], frac: 0, spinning: false };
    const p = K.off[i] + (this.game.time - K.t0) * (6.5 + i * 2.2) / (1 + 0.04 * this.luck);
    const k = Math.floor(p) % SLOT_STRIP.length;
    return { sym: SLOT_STRIP[k], next: SLOT_STRIP[(k + 1) % SLOT_STRIP.length], frac: p - Math.floor(p), spinning: true, k };
  }
  slotsStop() {
    const M = this.menu, K = M.skill;
    if (!K || K.stopped >= 3) return;
    const r = this.slotReel(K.stopped);
    K.pos[K.stopped] = r.k; M.reels[K.stopped] = r.sym; K.stopped++;
    this.play('S_SlotStop', 0.8, 0.9 + K.stopped * 0.1);
    if (K.stopped >= 3) {
      const [a, b, c] = M.reels, TRIPLE = [1, 2, 2, 3, 4], PAIR = [0, 1, 1, 2, 3];
      const pair = a === b || a === c ? a : b === c ? b : -1;
      let R = 0;
      if (a === b && b === c) R = a === 6 ? 5 : a === 5 ? 2 : TRIPLE[a];
      else if (pair >= 0 && pair <= 4) R = PAIR[pair];
      else if (pair === 5) { R = 1; this.addLuck(1); }
      if (R === 0 && Math.random() < luckRerollChance(this.luck)) { R = 1; M.reroll = true; }
      M.rarity = R;
      this.slotsResolve();
    }
  }
  slotsResolve() {
    Meta.bump('slotSpins');
    const M = this.menu;
    this.play('S_SlotStop', 0.8);
    M.stage = 2; M.timer = 0; M.offers = [];
    if (M.reels[0] === 5 && M.reels[1] === 5 && M.reels[2] === 5) this.addLuck(3);
    for (let i = 0; i < 3; i++) for (let t = 0; t < 25; t++) { const u = rollUpgradeOfRarity(M.rarity, this.upgradeStacks); if (u >= 0 && !M.offers.includes(u)) { M.offers.push(u); break; } }
    if (!M.offers.length) { this.money += this.slotPrice(); M.stage = 0; M.result = 'No upgrades left. Refunded.'; M.resultColor = '#ccc'; return; }
    this.play(M.rarity === 4 ? 'S_Jackpot' : M.rarity === 5 ? 'S_Lose' : 'S_Win', 0.9);
    if (M.rarity === 4 || M.rarity === 5) this.game.banner(M.rarity === 5 ? 'CURSED' : 'JACKPOT', RARITY_HEX[RARITIES[M.rarity]], 2.5);
  }
  // Weapon roulette is a real wheel: ten wedges (weapons, and one or two busts) spin past the pointer and you
  // choose when to brake. Luck rolls better weapons onto the wheel, removes a bust and slows the spin.
  rouletteSpin() {
    const cost = Math.round(950 * this.priceMult());
    if (!this.spend(cost)) return;
    const M = this.menu;
    M.stage = 1; M.timer = M.spinLen = 10; M.result = ''; M.reroll = false; M.brake = false; M.lastSeg = -1; M.free = 1.1 + Math.random() * 1.2;   // spins freely this long, then coasts to a stop by itself
    this.play('S_SlotPull', 0.7, 0.9);
    M.wheel = [];
    for (let i = 0; i < 10; i++) M.wheel.push(rollWeaponOfRarity(rollRarity(this.luck, 1.25), this.weapons[0].def, this.weapons[1].def));
    { const k = randInt(0, 9); M.wheel[k] = MELEE_CODE + rollMelee(rarityIndex(rollRarity(this.luck, 1.25)), this.meleeDef); if (Math.random() < 0.5) M.wheel[(k + 5) % 10] = MELEE_CODE + rollMelee(rarityIndex(rollRarity(this.luck, 1.25)), this.meleeDef); }   // one or two melee weapons on every wheel
    M.wheel[randInt(0, 4)] = -1;
    if (Math.random() < luckRerollChance(this.luck)) M.reroll = true; else M.wheel[randInt(5, 9)] = -1;
    M.ang = Math.random() * Math.PI * 2; M.spd = 8.5 / (1 + 0.03 * this.luck);
  }
  roulettePointed() { const M = this.menu, n = M.wheel.length; return M.wheel[Math.floor((((M.ang % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2)) / (Math.PI * 2 / n)) % n]; }
  rouletteResolve() {
    const M = this.menu;
    M.timer = 0; M.spd = 0; M.pending = this.roulettePointed();
    this.play(M.pending < 0 ? 'S_Lose' : 'S_Win', 0.8);
    M.lock = 0.5;   // a mashed E can't buy another spin or grab the prize before you have seen it
    if (M.pending < 0) { M.stage = 0; M.result = 'Bust. Nothing won.'; M.resultColor = '#ff4d40'; return; }
    M.stage = 2;
  }
  bjCard() { return { r: randInt(1, 13), s: randInt(0, 3) }; }
  bjTotal(cards) { let t = 0, aces = 0; for (const c of cards) { if (c.r === 1) { aces++; t += 11; } else t += Math.min(10, c.r); } while (t > 21 && aces > 0) { t -= 10; aces--; } return t; }
  bjFinish() {
    const M = this.menu, me = this.bjTotal(M.hand);
    if (me <= 21) while (this.bjTotal(M.dealer) < 17) M.dealer.push(this.bjCard());
    const d = this.bjTotal(M.dealer), natural = me === 21 && M.hand.length === 2;
    M.stage = 3;
    let pay = 0;
    if (me > 21) { M.result = `Bust. Lost $${cash(M.stake)}`; M.resultColor = '#ff4d40'; }
    else if (d > 21 || me > d) pay = Math.round(M.stake * (natural ? 2.5 : 2) * (1 + 0.05 * this.luck));
    else if (me === d) { pay = M.stake; M.result = 'Push. Stake returned.'; M.resultColor = '#d9d9e6'; }
    else { M.result = `Dealer wins. Lost $${cash(M.stake)}`; M.resultColor = '#ff4d40'; }
    if (pay > M.stake) {
      M.result = `${natural ? 'Blackjack! ' : ''}Won $${cash(pay)}`; M.resultColor = '#66ff73';
      const big = pay >= 5000; this.play(big ? 'S_Jackpot' : 'S_Win', 0.9);
      if (big) this.game.banner(`BIG WIN  $${cash(pay)}`, lin(1, 0.85, 0.2), 2.5);
    } else if (pay === 0) this.play('S_Lose', 0.8);
    this.money += pay;
  }
  tableResolve() { /* replaced by blackjack */ }
  buyPawn(i) {
    const o = this.pawnOffers[i]; if (o == null || o < 0) return;
    if (isMelee(o)) { const W = MELEE[o - MELEE_CODE]; if (this.spend(Math.round(MELEE_PRICE[W.rarity] * this.priceMult()))) { this.giveWeapon(o); this.toast(`Melee: ${W.name}`, RARITY_HEX[W.rarity]); this.play('S_Buy', 0.8); this.pawnOffers[i] = -1; } return; }
    const U = DATA.upgrades[o];
    if (this.spend(Math.round(rarityPrice(rarityIndex(U.rarity)) * this.priceMult()))) { this.addUpgrade(o); this.play('S_Upgrade', 0.8); this.pawnOffers[i] = -1; }
  }
  pawnRerollPrice() { return Math.round(400 * (1 + this.pawnRerolls) * this.priceMult()); }
  pawnReroll() { if (this.spend(this.pawnRerollPrice())) { this.pawnRerolls++; this.rollPawn(); this.play('S_UISelect', 0.7); } }
  // what the three drums will stop on. Luck gives a dud pull one free second roll.
  slotRarity([a, b, c]) {
    const TRIPLE = [1, 2, 2, 3, 4], PAIR = [0, 1, 1, 2, 3], pair = a === b || a === c ? a : b === c ? b : -1;
    if (a === b && b === c) return a === 6 ? 5 : a === 5 ? 2 : TRIPLE[a];
    if (pair >= 0 && pair <= 4) return PAIR[pair];
    return pair === 5 ? 1 : 0;
  }
  slotsRoll() {
    const roll = () => [0, 1, 2].map(() => SLOT_STRIP[randInt(0, SLOT_STRIP.length - 1)]);
    let r = roll();
    if (this.slotRarity(r) === 0 && Math.random() < luckRerollChance(this.luck)) r = roll();
    return r;
  }
  slotsPayout(res) {
    Meta.bump('slotSpins');
    const R = this.slotRarity(res), clovers = res.filter((x) => x === 5).length;
    if (clovers >= 2) this.addLuck(clovers === 3 ? 3 : 1);
    const u = rollUpgradeOfRarity(R, this.upgradeStacks);
    if (u < 0) { this.money += this.slotPrice(); this.toast('No upgrades left. Refunded.', '#ccc'); return; }
    const U = DATA.upgrades[u], names = res.map((x) => SYMBOLS[x]).join('  ');
    this.play(R === 4 ? 'S_Jackpot' : R === 5 ? 'S_Lose' : 'S_Win', 0.9);
    if (R === 4 || R === 5) this.game.banner(R === 5 ? 'CURSED' : 'JACKPOT', RARITY_HEX[RARITIES[R]], 2.5);
    this.toast(`${names}:  ${U.rarity} upgrade`, RARITY_HEX[U.rarity]);
    this.addUpgrade(u);
  }
  buyTonic(i) {
    if (i < 0 || i > 7) return;
    const T = TONICS[i];
    if (this.tonicLevels[i] >= T.max) { this.toast(`${T.name} is maxed out`, '#ccc'); return; }
    if (!this.spend(this.tonicPrice(i))) return;
    this.tonicLevels[i]++; Meta.bump('tonics');
    const B = this.booth;
    switch (i) {
      case 0: B[STAT.MaxHealth] += 25; break; case 1: B[STAT.Damage] += 0.1; break; case 2: B[STAT.MoveSpeed] += 0.08; break; case 3: B[STAT.CritChance] += 0.06; break;
      case 4: B[STAT.FireRate] += 0.1; B[STAT.ReloadSpeed] += 0.1; break; case 5: B[STAT.Armor] += 8; break; case 6: this.slotBase = 3; break;
      case 7: B[STAT.ExtraJumps] += 1; B[STAT.DashCharges] += 1; break; default: break;
    }
    const old = this.maxHealth;
    this.recompute();
    if (this.maxHealth > old) this.health += this.maxHealth - old;
    this.play('S_Upgrade', 0.7);
    this.toast(`${T.name}  (level ${this.tonicLevels[i]})`, '#ffb359');
  }
  // ---------------------------------------------------------------- classes
  setClass(id) {
    this.cls = classById(id);
    this.trainMods = Meta.trainedMods(this.cls.id); this.cv = Meta.variant(this.cls.id); this.lvlHp = Meta.clsHp(this.cls.id);   // the Training Yard: perks learned, and the ability as fitted
    if (this.cls.id === 'gunslinger') this.slotBase = 3;
    this.imbue = null; if (this.spells) delete this.spells.bf.imbue; this.classSpells();
    if (this.cls.id === 'bomber') this.grenades = [0, 0, 1, 4];
    this.abilityCd = 0;
    const old = this.maxHealth; this.recompute(); this.health += Math.max(0, this.maxHealth - old);
  }
  gunCount() { let n = 0; for (let i = 0; i < this.maxSlots; i++) if (this.weapons[i].def >= 0) n++; return n; }
  grenadeMax() { return (this.cls.id === 'bomber' ? 6 : GRENADE_MAX) + Math.round(this.stat('GrenadeCap')); }
  abilityMax() { return this.cls.cd * this.up('f', 'cd') / (1 + Math.max(0, this.stat('AbilityCooldown'))); }   // (NOTES 343) the Sniper's hold Q is Fall Back now; the hook keeps its own recharge on 1
  abilityReady() { return this.abilityCd > 0 ? 1 - this.abilityCd / this.abilityMax() : 1; }
  useAbility() {
    const G = this.game, id = this.cls.id;
    if (!this.cls.ability) return;   // the Gunner has spells instead (NOTES 115)
    if (this.abilityCd > 0) { this.toast(`${this.cls.ability} recharging (${this.abilityCd.toFixed(1)}s)`, '#b3b3b3'); return; }
    const dir = new THREE.Vector3(); G.camera.getWorldDirection(dir);
    if (id === 'sniper') {
      // (NOTES 343) Fall Back: a leap away from where you look, and a cloud of smoke where you stood that slows whatever walks in
      const f = safeN2(dir); if (f.lengthSq() < 0.1) return; if (this.grappling) this.endGrapple(false); if (this.sliding) this.endSlide(); if (this.wallRunning) this.endWallRun();
      const far = this.cv === 'fbFar' ? 1.5 * (1 + (this.up('f', 'smoke') - 1) * 0.4) : 1; this.launch(V3(-f.x * 1150 * far, Math.max(this.vel.y, 560 * (far > 1 ? 1.15 : 1)), -f.z * 1150 * far), true, true); this.timeSinceJump = 0;   // (NOTES 344) Long Leap. launch() lifts you off the ground (setting vel and grounded did not: the ground took it back)
      this.rollT = Math.max(this.rollT || 0, 0.8);
      let at = G.fx.floorAt ? G.fx.floorAt(this.pos.clone()) : this.pos.clone(); if (this.pos.y - at.y > 220) at = this.pos.clone().add(V3(0, -140, 0));   // (NOTES 344) on a ledge the floor below is not where you stood
      // (NOTES 544) smoke, or a farther leap without it (Long Leap), or a flash in its place (Flash Powder). Both had been the smoke with something added
      if (!this.cv) { this.fallCloud = { at, t: 4 * this.up('f', 'smoke'), z: 0 };
        for (let k = 0; k < 14; k++) { const a = k / 14 * Math.PI * 2, r = 60 + Math.random() * 160; G.fx.add({ pos: at.clone().add(V3(Math.cos(a) * r, 20 + Math.random() * 50, Math.sin(a) * r)), vel: V3(Math.cos(a) * 60, 30 + Math.random() * 30, Math.sin(a) * 60), drag: 1.2, life: 3.6, size0: 120, size1: 230, c0: [0.62, 0.66, 0.62, 0.8], c1: [0.5, 0.54, 0.5, 0.5], tex: 'FX_Smoke' }); } G.fx.ring(at, 300, [0.75, 0.8, 0.75], 0.5); }
      G.fx.dust(at, [0.6, 0.58, 0.5], 200);
      if (this.cv === 'fbFlash') { const R = 330 * (1 + (this.up('f', 'slow') - 1) * 0.6), st = 1.5 * this.up('f', 'smoke'); G.fx.flash(at.clone().add(V3(0, 60, 0)), [1, 0.95, 0.8], R * 1.3, 0.22, true); G.fx.ring(at, R, [1, 0.95, 0.75], 0.35); G.fx.sparks(at.clone().add(V3(0, 40, 0)), V3(0, 1, 0), [1, 0.92, 0.6], 26); for (const E of G.enemies) if (!E.dead && Math.hypot(E.pos.x - at.x, E.pos.z - at.z) < R && Math.abs(E.pos.y - at.y) < 260) this.stun(E, st); this.play('S_Explosion', 0.5, 1.6); }   // (NOTES 344)
      if (this.alt('fbLoad')) { this.refillMags(); this.reloading = false; }   // Fresh Mags
      this.abilityCd = this.abilityMax() * (this.alt('fbCd') ? 0.7 : 1); this.play('S_Dash', 0.9, 0.8); this.play('S_Swing', 0.6, 0.7); this.fovKick += 6; if (G.vm.cast) G.vm.cast('drop', '#aab0a8', castThing('pellet')); return;
    }
    if (id === 'gunslinger') {
      this.deadeyeT = (this.cv === 'fan' ? 3 : this.cv === 'calm' ? 6 : 5) + this.stat('AbilityDuration'); this.deadeyeExt = 0; this.abilityCd = this.abilityMax();
      if (this.S.DeadeyeReload || this.alt('deFill')) { this.refillMags(); this.reloading = false; }   // Full Chamber (NOTES 302)
      this.play('S_PowerUp', 0.8, 1.3); this.fovKick += 6; G.banner('DEADEYE', lin(1, 0.8, 0.35), 1.2);
    } else if (id === 'brawler') {
      const f = safeN2(flat(dir.clone())); if (f.lengthSq() < 0.1) return;
      this.rushT = (this.cv === 'long' ? 0.62 : this.cv === 'check' ? 0.22 : 0.36) * this.up('f', 'far'); this.rushDir.copy(f); this.rushHits.clear(); this.abilityCd = this.abilityMax() * (this.cv === 'long' ? 1.25 : this.cv === 'check' ? 0.67 : 1);
      if (this.sliding) this.endSlide(); if (this.wallRunning) this.endWallRun();
      this.play('S_Dash', 0.9, 0.7); this.fovKick += 10; this.addShake(0.3); if (G.vm.cast) G.vm.cast('ram', '#ff6a4d');
    } else if (id === 'bomber') {
      const gt = this.cv === 'cluster' ? 4 : 5;   // Cluster Charge: the satchel is a cluster bomb
      const go = () => { if (this.dead) return; G.camera.getWorldDirection(dir); const from = (G.vm.castPoint && G.vm.castPoint(-1, 50)) || this.eye().addScaledVector(dir, 40).add(V3(0, -12, 0)); G.projectiles.spawn({ satchel: true, hand: 1, pos: from, vel: dir.clone().multiplyScalar(1100).add(V3(0, 280, 0)).addScaledVector(this.vel, 0.6), damage: 0, splash: GRENADES[gt].radius * (this.cv === 'twin' ? 0.75 : 1), gtype: gt, gravity: 1, bounces: 2, bounceDamp: 0.35, fuse: 1.5, life: 4, kind: 'Grenade', radius: 18, color: GRENADES[gt].color, procCoef: 0, fromProc: true }); };
      if (G.vm.cast && this.spells && this.spells.after) { G.vm.cast('toss', '#ff8a3a', thing(gt)); this.spells.after(letAt('toss'), go); } else go();   // (NOTES 425)
      this.abilityCd = this.abilityMax() * (this.cv === 'twin' ? 0.6 : 1); this.play('S_Dash', 0.6, 0.9);
    } else if (id === 'engineer') {
      // the shoulder turret comes out for a while and finds its own targets; the cooldown runs from now
      if (!this.shoulder) this.shoulder = new ShoulderTurret(G);
      this.shoulder.deploy(this); const ts = turretStats(this);
      this.abilityCd = this.abilityMax() * ts.cdK; this.play('S_MagIn', 0.9, 0.6); this.toast(`${ts.T.name} turret: ${Math.round(ts.time)}s`, '#6ec8ff'); if (G.vm.cast) G.vm.cast('sic', '#6ec8ff');
    }
    if (this.abilityCd > 0) this.runProcs('OnAbility', null, this.pos, 0, 1);
  }
  tickAbility(dt) {
    const G = this.game;
    if (this.abilityCd > 0) this.abilityCd -= dt;
    if (this.fallCloud) { const C = this.fallCloud; C.t -= dt; C.z -= dt; if (C.t <= 0) this.fallCloud = null; else if (C.z <= 0) { C.z = 0.4; for (const E of G.enemies) if (!E.dead && !E.isBoss && Math.hypot(E.pos.x - C.at.x, E.pos.z - C.at.z) < 330 && Math.abs(E.pos.y - C.at.y) < 260) E.applySlow(0.5 * this.up('f', 'slow'), 1); } }   // (NOTES 343) the smoke slows
    if (this.deadeyeT > 0) { this.deadeyeT -= dt; if (this.deadeyeT <= 0) this.play('S_Deny', 0.4, 0.7); }
    if (this.rushGuardT > 0) this.rushGuardT -= dt;
    if (this.rollT > 0) this.rollT -= dt;
    if (this.rushT > 0) {
      // Bull Rush: a straight charge. Everything it touches is hit once, hard, and thrown aside.
      this.rushT -= dt;
      this.vel.x = this.rushDir.x * 2500; this.vel.z = this.rushDir.z * 2500; if (this.vel.y < 0) this.vel.y *= 0.5;
      const W = MELEE[this.meleeDef], pw = this.stat('AbilityPower');
      const dmg = Math.max(W.dmg * (1 + this.stat('MeleeDamage')) * honeDamage(this.meleeTier || 0) * 2.2 * (1 + 0.06 * Math.max(0, effRound(G.round) - 1)), spellRef(G.round)) * (1 + pw) * this.up('f', 'dmg');
      this.inRush = true;
      for (const E of G.enemies) {
        if (E.dead || E.burrowed || this.rushHits.has(E)) continue;
        if (Math.hypot(E.pos.x - this.pos.x, E.pos.z - this.pos.z) > 150 + (E.hitR || E.radius) || Math.abs(E.pos.y - this.pos.y) > 260) continue;
        this.rushHits.add(E); this.meleeHitting = true;
        this.dealDamage(E, E.isBoss ? dmg * spellBossK(G.round) : dmg, E.pos, this.rushDir, false, 1, false, 0, 0, 0, 0, [1, 0.6, 0.3]);
        if (!E.dead && !E.isBoss) { E.applyKnock(this.rushDir.clone().multiplyScalar(700).add(V3(0, 320, 0))); if (pw > 0) E.applyStun(1.2); if (this.alt('rushStun')) this.stun(E, 1); }   // Trample (NOTES 302)
        this.addShake(0.25);
      }
      this.inRush = false; this.meleeHitting = false;
      if (this.rushT <= 0) { this.vel.x *= 0.35; this.vel.z *= 0.35; this.rushGuardT = 3; if (this.cv === 'check' && !this.dead) this.health = Math.min(this.maxHealth, this.health + this.maxHealth * 0.12); if (this.S.RushShield) { this.overshield = Math.min(this.shieldCap(), this.overshield + this.S.RushShield); this.haste = Math.max(this.haste, 0.3); this.hasteT = 3; } }
    }
    // Engineer: standing by the turret
    this.nearTurret = false; for (const T of this.turrets) if (T.pos.distanceTo(this.pos) < 520) this.nearTurret = true;
    if (this.shoulder) { this.shoulder.update(dt, this); if (this.shoulder.active) this.nearTurret = true; }
    this.tickBodyBuffs(dt);
  }
  // ---------------------------------------------------------------- gun modifiers (workbench)
  altKind() { return null; }   // alternate fire was taken out: a gun does one thing
  fireAlt(S, W) {
    const G = this.game, kind = this.altKind(), pw = this.power();
    const muzzle = G.vm.muzzleWorld(), eye = G.camera.position.clone(), dir = new THREE.Vector3(); G.camera.getWorldDirection(dir);
    const shell = (gtype, speed, altDmg, radius) => G.projectiles.spawn({ pos: muzzle.clone(), vel: dir.clone().multiplyScalar(speed).add(V3(0, 160, 0)), damage: 0, splash: radius, gtype, altDmg, gravity: 1, bounces: 0, fuse: 3, life: 4, kind: 'Grenade', radius: 12, color: GRENADES[gtype].color, procCoef: 0, fromProc: true });
    if (kind === 'AltLauncher') { shell(7, 2400, pw * 5, 320); S.altCd = 12; this.play('S_Explosion', 0.35, 1.8); }
    else if (kind === 'AltGravity') { shell(6, 2000, pw * 4, 520); S.altCd = 10; this.play('S_Grapple', 0.8, 0.6); }
    else if (kind === 'AltRail') { this.fireHitscan(eye, dir, 12000, pw * 6, 99, 1, W, 14, [0.6, 0.9, 1], muzzle); S.altCd = 6; this.play('S_Crit', 0.9, 0.5); }
    else if (kind === 'AltBuck') { for (let k = 0; k < 8; k++) this.fireHitscan(eye, vrandCone(dir, 7 * D2R), 1600, pw * 0.4, 0, 0.12, W, 3, [1, 0.9, 0.6], muzzle); S.altCd = 4; this.play('S_Explosion', 0.3, 2.2); }
    else return false;
    this.fireCd = 0.35; this.fireFeedback(W, 1.8, false); this.aimHold = 0;
    return true;
  }
  activeReload() {
    if (this.arFail) return;
    const p = 1 - this.reloadT / Math.max(0.01, this.reloadDur), S = this.slot;
    if (p >= 0.42 && p <= 0.62) { this.finishReload(); S.hot = this.magSize(S); this.toast('Perfect reload  -  hot magazine', '#ffcd5a'); this.play('S_Crit', 0.7, 1.4); this.game.vm.jolt && this.game.vm.jolt(0.6); }
    else { this.arFail = true; this.reloadT += this.reloadDur * 0.25; this.play('S_Deny', 0.5); }
  }
  // ---------------------------------------------------------------- the Descent: guns that grow, parts you can trade
  // A gun evolves by being used. Kills with it in this run count toward the next of four evolutions (what a paid
  // tune-up was); an elite counts three and a boss ten. A gun you put down keeps what it has earned only while you hold it.
  // In the Descent an evolution is one more part slot and an element to choose; the gun's parts level from the same kills.
  honeNeed() { return Math.round(12 / (1 + Math.max(0, this.stat('BladeHone')))); }
  evoNeed(S) { return S.mods.length >= 4 ? Infinity : Math.round(EVO_NEED[S.mods.length] / (1 + Math.max(0, this.stat('EvolveSpeed'))) / (S.def >= 0 && DATA.weapons[S.def] && crowned(DATA.weapons[S.def].name) ? 1.33 : 1)); }
  creditKill(E) {
    const kc = E.isBoss ? 1 : this.killCredit();   // a kill in the Descent's bigger hordes counts for less (data.js killCredit)
    if (this.game.descent) this.addInfection((E.isBoss ? 10 : E.elite ? 3 : 1) * kc);
    if (this.turretHitting) return;   // the shoulder turret's kill: its own
    const C = this.shotCtx || (E.sgLast && this.game.time - E.sgLast.t < 1.5 ? E.sgLast.C : null), n = (E.isBoss ? 10 : E.elite ? 3 : 1) * kc;
    if (this.meleeHitting || (this.wield && !C)) {   // the blade hones itself the same way
      if (this.game.descent) this.partXp({ blade: true }, n);
      if ((this.meleeTier || 0) < HONE_MAX) { this.meleeK = (this.meleeK || 0) + n; const need = this.honeNeed(); if (this.meleeK >= need) { this.meleeK -= need; this.honeFree = true; this.honeMelee(); this.honeFree = false; } }
      return;
    }
    const S = C && C.S && C.S.def >= 0 && (C.def === undefined || C.S.def === C.def) ? C.S : this.slot;
    if (!S || S.def < 0) return;
    if (this.game.descent) this.partXp(S, n);   // its parts level from its kills
    { const sg = sigOf(DATA.weapons[S.def]); if (sg && sg.evoByTie) return; }   // a gun that grows another way (the Lariat: by what it ties)
    if (!FEAT.evolve) return;   // guns no longer evolve from kills (NOTES 110)
    if (this.S.Catalyst && (E.burnT > 0) + (E.bleedT > 0) + (E.slowT > 0) + (E.shockT > this.game.time) >= 2) S.evoK = (S.evoK || 0) + n;   // Catalyst: it counts twice
    this.addEvo(S, n);
  }
  // Momentum (NOTES 107): moving well fuels the gun. Wallrunning, sliding, a grapple and time in the air fill it, a dash
  // tops it up, standing about drains it (walking along slowly). A short grace after each landing, so a run of hops keeps
  // it. Full, the gun fires 35% faster and reloads 50% faster and spells recharge 60% faster, in proportion below that.
  // It never touches damage.
  tickMomentum(dt) {
    if (this.dead || !FEAT.momentum) { this.mom = 0; return; }
    const sp = Math.hypot(this.vel.x, this.vel.z), moving = this.wallRunning || this.sliding || this.grappling || !this.grounded;
    let gain = 0;
    if (this.wallRunning) gain = 0.55; else if (this.sliding || this.grappling) gain = 0.45; else if (!this.grounded) gain = 0.3;
    if (this.dashT > 0) gain += 0.8;
    if (moving || this.dashT > 0) this.momGrace = 0.45; else this.momGrace = Math.max(0, (this.momGrace || 0) - dt);
    const loss = this.momGrace > 0 ? 0 : sp < 220 ? 0.5 : sp > 520 ? 0.1 : 0.16;
    const was = this.mom || 0;
    this.mom = clamp(was + (gain - loss) * dt, 0, 1);
    if (this.mom >= 0.98 && !this.momFull) { this.momFull = true; this.momPulse = 1; this.play('S_PowerUp', 0.28, 1.7); }
    else if (this.mom < 0.7) this.momFull = false;
    this.momPulse = Math.max(0, (this.momPulse || 0) - dt * 2.5);
  }
  momFire() { return 1 + 0.35 * (this.mom || 0); }
  momReload() { return 1 + 0.5 * (this.mom || 0); }
  momCd() { return 1 + 0.6 * (this.mom || 0); }
  // the level's certain new mod, handed over at the clear if no kill of yours dropped it (a teammate who got few kills,
  // or a level cleared before the count was reached): nobody finishes a level without it (NOTES 213)
  // (NOTES 390) what this level can drop, and its certain one: a mod you do not have, or an XP ball if you have them all
  modPool() { const D = this.game.descent, L = D && D.level; return dropPool(this.cls.id, L ? L.region : undefined); }
  guarPick() {
    const D = this.game.descent, all = this.modPool(), left = all.filter((m) => !Meta.modLevel(m.id));
    if (!left.length) { const t = fullBall(D.level.power); return { kind: 'xp', id: t, name: XPB[t].name }; }
    const pick = pickMod(left, levelFav(D.level, all.map((m) => m.id)), this.gotRun); return { kind: 'mod', id: pick.id, name: pick.name };
  }
  guarMod() {
    const D = this.game.descent; if (!D || !D.level || this.guarDone || this.game.range) return;
    this.guarDone = true; grantLoot(this, this.guarPick());
  }
  // (NOTES 430) the gun this level would drop, chosen and built while it loads
  // (NOTES 542) and every gun you carry is built in your hands once, with its picture: the first swap to each stopped the game for a moment
  handsReady() { const V = this.game.vm, S0 = this.slot; if (!V || !V.setWeapon || this.wield) return; if (this.cls.id === 'engineer') { viewArm(this.game, 'gun', 1); viewArm(this.game, 'coil', -1); V.castCold = true; }   /* (NOTES 566) */ for (const S of this.weapons) { if (!S || S.def < 0) continue; try { if (this.game.gunThumb) this.game.gunThumb(DATA.weapons[S.def].name); } catch (e) { /* no picture */ } if (S !== S0) V.setWeapon(S.def, Math.min(3, S.tier || 0), false); } if (S0 && S0.def >= 0) V.setWeapon(S0.def, Math.min(3, S0.tier || 0), false); }
  gunReady() { const L = gunsLeft(); this.gunNext = L.length ? pickGun(L) : undefined; if (this.gunNext) warmGun(this.game, this.gunNext); }
  // (NOTES 485) a Behemoth is fought alone, so what the horde round it used to be worth comes off it, a fortieth of its health at a time (beh.js tick):
  // n ordinary creatures' worth of spores, gun XP and chances of a drop, a tin of rounds every fourth time, a grenade every tenth. at: where it falls
  behPay(n, at, i) {
    const G = this.game, D = G.descent, E = { ai: 'Walker', pos: at, money: 0, has: () => false }, pw = D && D.level ? D.level.power : 1, spot = () => at.clone().add(new THREE.Vector3((Math.random() - 0.5) * 260, 0, (Math.random() - 0.5) * 260));
    for (let k = 0; k < n; k++) this.sporeDrop(E); this.jewelXp(n * gunXpFor(E, pw));
    if (this.W && this.slot.def >= 0 && !this.wield && Meta.addGunKill(this.W.name, n * gunXpFor(E, pw))) { if (Meta.gunMaxed(this.W.name)) this.refit(this.slot); else this.recompute(); }
    if (i % 4 === 0 && i < 40) G.pickups.spawn('Ammo', spot()); if (i % 10 === 5) G.pickups.spawn('Grenade', spot(), this.classGrenade(GRENADE_ROLL()));
  }
  sporeDrop(E) {
    if (E.noPay) return;   // (NOTES 377) got up a second time, or a piece of one that has paid already
    const D = this.game.descent, pw = D && D.level ? D.level.power : this.game.round || 1;
    this.sporeAcc = (this.sporeAcc || 0) + sporesFor(E, pw); const n = Math.floor(this.sporeAcc);
    if (n > 0) { this.sporeAcc -= n; Meta.addSpores(n); this.sporesRun = (this.sporesRun || 0) + n; }
    // what drops now lies on the ground where the enemy fell, to be walked over (loot.js, NOTES 143)
    const drop = (L) => { const at = E.pos.clone(); at.x += (Math.random() - 0.5) * 80; at.z += (Math.random() - 0.5) * 80; this.game.pickups.spawn('Loot', at, L); };
    // (NOTES 299) a deeper level has more kills (levelK) and a party's horde is bigger (1 + 0.6 a teammate), while every player
    // rolls every kill (NOTES 274): per kill, ordinary drops come down by both, so a level gives each player about what a
    // solo level 3 does. A champion by the party only; a boss as it was.
    const party = 1 + 0.6 * (this.game.net ? this.game.net.ghosts.size : 0), lvK = D && D.level ? levelK(this.game.round) * (D.hk || 1) : 1;
    const luck = 1 + this.stat('DropLuck'), dk = (E.isBoss ? 1 : E.champion ? 1 / party : 1 / (party * lvK)) * luck, roll = (p) => Math.random() < p * dk;   // luck: the Magpie Ring (NOTES 595)
    let modDrop = false;
    if (roll(modChance(E))) {
      const all = this.modPool(), left = all.filter((m) => !Meta.modLevel(m.id)), L = left.length && Math.random() < 0.75 ? left : all, pick = pickMod(L, levelFav(D && D.level, all.map((m) => m.id)), this.gotRun);   // mostly ones you don't have yet; the level's own twice as often until you have had one (NOTES 276)
      drop({ kind: 'mod', id: pick.id, name: pick.name }); modDrop = true;
    }
    if (roll(keyChance(E))) {   // (NOTES 260) a keystone, on its own roll: one you do not have if there is one
      const left = KEY_MODS.filter((m) => !Meta.modLevel(m.id)), L = left.length ? left : KEY_MODS, pick = L[Math.floor(Math.random() * L.length)];
      drop({ kind: 'mod', id: pick.id, name: pick.name });
    }
    { const t = D && D.level ? xpBallFrom(E, pw, dk) : 0; if (t) { drop({ kind: 'xp', id: t, name: XPB[t].name }); this.game.tip('firstXpb', 'An XP ball! Walk over it to pick it up. Use it on a gun, a class or a piece of jewelry.'); } }   // (NOTES 388)
    // the tutorial (NOTES 164): the first time through level 1, a mod drops about halfway through the horde (Fire Rate since
    // NOTES 274, when Weapon Damage went)
    // (NOTES 213) A teammate's game only counts the kills that are theirs and is never told the horde's size, so both of
    // these waited on numbers a teammate never has: co-op partners got no mods. A teammate goes by their own kills.
    const client = !!(this.game.net && this.game.net.role === 'client'), mine = this.kills | 0;
    { const g = this.game; if (D && D.level && D.level.n === 1 && !Meta.tipSeen('tutDmg') && (client ? mine >= 6 : g.toSpawn > 0 && g.killed >= Math.floor(g.toSpawn / 2))) { Meta.tipMark('tutDmg'); const M = modOf('rate'); drop({ kind: 'mod', id: M.id, name: M.name }); modDrop = true; this.guarDone = true; } }   // (it is that level's certain new mod)
    // NOTES 175: every level drops one mod you do not have yet, for certain, from a kill somewhere between a fifth and four fifths of the way through
    { const g = this.game; if (D && D.level && !this.guarDone && (client || g.toSpawn > 0)) {
      if (this.guarAt === undefined) this.guarAt = client ? 4 + Math.floor(Math.random() * 12) : Math.max(5, Math.floor(g.toSpawn * (0.2 + Math.random() * 0.6)));
      if ((client ? mine : g.killed) >= this.guarAt) { this.guarDone = true; const q = this.guarPick(); drop(q); modDrop = modDrop || q.kind === 'mod'; } } }
    if (modDrop) this.game.tip('firstMod', 'A mod dropped! Walk over it to pick it up. You can equip it on a gun in the Mods tab.');
    // (NOTES 410) a ring or a necklace, as strong as the level is deep; the first one ever is a sure thing on an early level
    { const g = this.game, lv = D && D.level, first = lv && !Meta.stat('jewelsFound') && !Meta.jewelOf('r_heart') && !this.jwFirst && (client ? mine >= 14 : g.toSpawn > 0 && g.killed >= g.toSpawn * 0.4);
      this.jwRest = (this.jwRest || 0) - 1; const more = (this.jwN || 0) < (D && D.endless ? 1e9 : JEWEL_CAP) && (E.isBoss || this.jwRest <= 0);   // (NOTES 422, 436)
      if (first) { this.jwFirst = true; this.jwN = (this.jwN || 0) + 1; this.jwRest = JEWEL_REST; const it = { b: 'r_heart' }; (this.jwPend = this.jwPend || new Set()).add(it.b); drop({ kind: 'jewel', it, name: jewelName(it) }); g.tip('firstRing', 'A ring dropped! Walk over it to equip it. Rings and earrings give health, armor, shield and other bonuses, and level up from your kills while you wear them.'); }
      else if (lv && more && Math.random() < jewelChance(E) * (E.isBoss ? luck : dk)) { this.jwN = (this.jwN || 0) + 1; this.jwRest = JEWEL_REST; const pend = (this.jwPend = this.jwPend || new Set()), it = rollJewel(pw, E.isBoss ? 'boss' : E.champion || E.elite ? 'elite' : 'low', [...Meta.jewelsHave(), ...pend], lv.behemoth ? null : levelJewels(lv.n).map((j) => j.id)); if (it) { pend.add(it.b); drop({ kind: 'jewel', it, name: jewelName(it) }); } else { const t = fullBall(pw); drop({ kind: 'xp', id: t, name: XPB[t].name }); } } }   /* (NOTES 548) you have every piece: an XP ball */
    // (NOTES 430) a gun you do not have: very rare, never more than GUN_CAP from one level
    if (D && D.level && (this.gunN || 0) < GUN_CAP && roll(gunChance(E))) {
      const pend = (this.gunPend = this.gunPend || new Set()), L = gunsLeft(pend);
      if (L.length) { const name = L.includes(this.gunNext) ? this.gunNext : pickGun(L); pend.add(name); this.gunN = (this.gunN || 0) + 1; drop({ kind: 'gun', id: name, name }); this.play('S_LevelUp', 0.55, 0.8); { const r = gunRar(name); this.game.hud.toast(`${aGun(r)} dropped!`, r === 'Common' ? '#ffcf4a' : RARITY_HEX[r]); } }
    }
    // clothes (NOTES 134): a rare drop, from the pieces any level gives and this level's own; never two of one piece lying about
    if (D && D.level && roll(cosChance(E))) {
      const pend = (this.cosPend = this.cosPend || new Set()), L = cosDropPool(D.level.key).filter((k) => { const [sl, id] = k.split(':'); return !Meta.cosOwned(sl, id) && !pend.has(k); });
      if (L.length) { const k = L[Math.floor(Math.random() * L.length)], [sl, id] = k.split(':'), I = cosItem(sl, id); pend.add(k); drop({ kind: 'cos', id: k, name: I.name }); }
    }
    // the Lectern's resources (NOTES 126): a Myconid Binding now and then from elites on level 15 on; a Psiloshard, rarely
    if (Math.random() < bindChance(E, pw)) drop({ kind: 'bind' });
    if (Math.random() < shardChance(E)) drop({ kind: 'shard' });
  }
  // what a kill counts toward evolves, hones and part levels here, and how many kills a number of those counts takes
  killCredit() { const D = this.game.descent; return D && HORDE ? killCredit(this.game.round) / (D.hk || 1) : 1; }
  killsLeft(units) { return Math.max(0, Math.ceil(units / this.killCredit() - 1e-6)); }
  addEvo(S, n) {
    S.evoK = (S.evoK || 0) + n;
    while (S.mods.length < 4 && S.evoK >= this.evoNeed(S)) { S.evoK -= this.evoNeed(S); if (!this.evolve(S)) break; }
  }
  evolve(S) {
    const W = DATA.weapons[S.def], D = !!this.game.descent;
    if (D) S.mods.push(EVO_MARK);   // in the Descent an evolve is a part slot and an element to choose, nothing more
    else { const u = rollGunMod(S.mods, W, this.cls.id, this.luck); if (u < 0) return false; S.mods.push(u); }
    S.tier = S.mods.length; if (D && S.tier === 1 && !(S.tunes || []).some((t) => elemOf(t))) S.tunePend = 1;
    this.recompute(); S.ammo = this.magSize(S); S.reserve = this.reserveSize(S);
    if (S === this.slot && !this.wield) this.game.vm.setWeapon(S.def, Math.min(4, S.tier), true);
    this.play('S_Upgrade', 0.9); Meta.bump('mods'); Meta.best('dEvo', S.tier); if (S.tier >= 3) Meta.bump('tier3');
    this.game.banner(`${W.name.toUpperCase()} EVOLVED  -  ${ROMAN[S.tier]}`, lin(1, 0.45, 0.85), 2.6);
    const next = S.tier < 4 ? `  ${sigOf(W) && sigOf(W).evoByTie ? this.evoNeed(S) : this.killsLeft(this.evoNeed(S))} ${sigOf(W) && sigOf(W).evoByTie ? 'enemies tied' : 'kills'} to the next.` : '  Fully evolved.';
    this.toast(D ? (S.tier === 1 ? `${W.name} I: one more part slot, and an element to choose at the workbench.${next}` : `${W.name} ${ROMAN[S.tier]}: one more part slot, and +10% damage.${next}`) : `${W.name} ${ROMAN[S.tier]}: +20% damage, a bigger magazine, a little faster.${next}`, '#ff8cff');
    this.game.fx.flash(this.pos, lin(1, 0.3, 0.9), 110, 0.45, true);
    return true;
  }
  // ---------------------------------------------------------------- the Descent's parts (cores.js)
  // A part is a kind at a level, I to V. It levels from the kills of the gun that carries it (an elite counts 3, a boss
  // 10; the blade's parts from the blade's kills). In the bag it keeps its level and its progress, and waits. A kind sits
  // once on a gun or on the blade, and the Compressor can press two at V into one slot (S.packs).
  // The bag: coreInv, upgrade index -> how many; bagXp, upgrade index -> the progress of each of them.
  bagPut(u, xp = 0) {
    if (!famOf(u)) return -1; const B = this.bagXp || (this.bagXp = {});
    this.coreInv[u] = (this.coreInv[u] || 0) + 1; (B[u] || (B[u] = [])).push(xp); return u;
  }
  // out of the bag: its progress, or -1 if the bag has none of it
  takePart(u) {
    if (!(this.coreInv[u] > 0)) return -1; this.coreInv[u]--; if (!this.coreInv[u]) delete this.coreInv[u];
    const B = this.bagXp && this.bagXp[u], xp = B && B.length ? B.pop() : 0; if (B && !B.length) delete this.bagXp[u];
    return xp;
  }
  bagParts() { const out = []; for (const k in this.coreInv) if (this.coreInv[k] > 0 && famOf(+k)) out.push(+k); return out; }
  bagXpOf(u) { const B = this.bagXp && this.bagXp[u]; return B && B.length ? B[B.length - 1] : 0; }
  // what is on a gun (or the blade, { blade: true }): its parts, the progress of each beside them, its pressed pairs
  partsOf(S) { return S.blade ? this.bladeCores : S.cores || (S.cores = []); }
  xpOf(S) {
    const L = this.partsOf(S), X = S.blade ? this.bladeXp || (this.bladeXp = []) : S.coreXp || (S.coreXp = []);
    while (X.length < L.length) X.push(0);
    X.length = L.length; return X;
  }
  packsOf(S) { return S.blade ? [] : S.packs || (S.packs = []); }
  usedSlots(S) { return this.partsOf(S).length + this.packsOf(S).length; }
  famOn(S, key) { return this.partsOf(S).findIndex((c) => { const F = famOf(c); return F && F.key === key; }); }
  hasFam(S, key) { return this.famOn(S, key) >= 0 || this.packsOf(S).some((P) => P.some((c) => famOf(c) && famOf(c).key === key)); }
  partGuns() { const out = []; for (let s = 0; s < this.maxSlots; s++) { const S = this.weapons[s]; if (S && S.def >= 0) out.push(S); } return out; }
  // after a change to what a gun carries: its numbers again, and a magazine that grew fills by what it grew
  afterFit(S, mag0) {
    if (S.blade) { this.recompute(); return; }
    this.refit(S); if (mag0 > 0 && this.magSize(S) > mag0) S.ammo = Math.min(this.magSize(S), S.ammo + this.magSize(S) - mag0);
  }
  addPart(S, u, xp = 0) { const mag0 = S.blade ? 0 : this.magSize(S), X = this.xpOf(S); this.partsOf(S).push(u); X.push(xp); this.afterFit(S, mag0); }
  cutPart(S, k) { const X = this.xpOf(S), u = this.partsOf(S).splice(k, 1)[0], xp = X.splice(k, 1)[0] || 0; this.afterFit(S); return { u, xp }; }
  // a part on S at slot k swapped for u (with progress xp); the one it replaces goes to the bag with its progress
  swapPart(S, k, u, xp = 0) {
    const L = this.partsOf(S), X = this.xpOf(S), mag0 = S.blade ? 0 : this.magSize(S), old = L[k];
    this.bagPut(old, X[k] || 0); L[k] = u; X[k] = xp; this.afterFit(S, mag0); return old;
  }
  // a gun's parts level from the kills it makes (n: 1, an elite 3, a boss 10); the blade's from the blade's
  partXp(S, n) {
    const L = this.partsOf(S); if (!L.length) return;
    const X = this.xpOf(S), up = [];
    for (let k = 0; k < L.length; k++) {
      const F = famOf(L[k]), r = rankOf(L[k]); if (!F || r >= MAX_LV) continue;
      X[k] += n; if (X[k] < LV_XP[r]) continue;
      X[k] = r + 1 >= MAX_LV ? 0 : X[k] - LV_XP[r]; L[k] = famIndex(F.key, r + 1); up.push(L[k]);
    }
    if (!up.length) return;
    const mag0 = S.blade ? 0 : this.magSize(S); this.recompute();
    if (mag0 > 0 && this.magSize(S) > mag0) S.ammo = Math.min(this.magSize(S), S.ammo + this.magSize(S) - mag0);
    const on = S.blade ? 'the blade' : DATA.weapons[S.def].name;
    for (const u of up) { const U = DATA.upgrades[u]; this.toast(`${U.name} on ${on}  -  ${S.blade ? BLADE[U.name][1] : U.desc}`, U.hex, 'U_' + u); }
    for (let i = 0; i < up.length; i++) Meta.bump('ranked');
    this.play('S_Upgrade', 0.7, 1.15);
  }
  // A part picked up goes onto the gun in your hands if it has a free slot and not that kind yet. If the gun has that
  // kind at a lower level, the new one takes its place and the old one goes to your bag. Otherwise into the bag.
  // { how: 'fit' | 'swap' | 'bag', S, to, u, old }
  placePart(u) {
    const F = famOf(u); if (!F) return { how: 'bag', u };
    const held = this.wield ? null : this.slot;
    if (held && held.def >= 0 && !held.turret) {
      const k = this.famOn(held, F.key);
      if (k >= 0 && rankOf(held.cores[k]) < rankOf(u)) { const old = this.swapPart(held, k, u); Meta.bump('fits'); return { how: 'swap', S: held, to: rankOf(u), u, old }; }
      if (!this.hasFam(held, F.key) && this.usedSlots(held) < this.partSlots(held)) { this.addPart(held, u); Meta.bump('fits'); return { how: 'fit', S: held, to: rankOf(u), u }; }
    }
    this.bagPut(u); return { how: 'bag', to: rankOf(u), u };
  }
  // ---- the machines (deeds.js)
  // The Compressor: two parts at V pressed into one slot on gun S, each part from that gun or from the bag (A, B:
  // { u, bag }). The pair keeps what both parts do, and each gains its pressed effect (cores.js PRESS). A pair has to be
  // two different kinds, and a part from the bag can't be a kind the gun already has. { ok, why, slots: in use after }
  packable(S) { return S && !S.blade && !S.turret && S.def >= 0 ? this.partsOf(S).filter((u) => rankOf(u) >= MAX_LV) : []; }
  pressPlan(S, A, B) {
    if (!machine('compressor')) return { ok: false, why: 'The Compressor is not home yet.' };
    if (!S || S.blade || S.turret || S.def < 0) return { ok: false, why: 'Choose a gun.' };
    if (!A || !B) return { ok: false, why: 'Choose two parts at V.' };
    const FA = famOf(A.u), FB = famOf(B.u);
    if (!FA || !FB || rankOf(A.u) < MAX_LV || rankOf(B.u) < MAX_LV) return { ok: false, why: 'Only parts at V can be pressed.' };
    if (FA.key === FB.key) return { ok: false, why: 'A pair has to be two different parts.' };
    for (const X of [A, B]) {
      const F = famOf(X.u);
      if (X.bag) { if (!((this.coreInv[X.u] || 0) > 0)) return { ok: false, why: `There is no ${F.name} V in your bag.` }; if (this.hasFam(S, F.key)) return { ok: false, why: `This gun has a ${F.name} already.` }; }
      else if (!this.partsOf(S).includes(X.u)) return { ok: false, why: `The ${F.name} is not on this gun.` };
    }
    const slots = this.usedSlots(S) - (A.bag ? 0 : 1) - (B.bag ? 0 : 1) + 1;
    if (slots > this.partSlots(S)) return { ok: false, why: 'This gun has no free slot for the pair.' };
    return { ok: true, why: '', slots };
  }
  press(S, A, B) {
    if (!this.pressPlan(S, A, B).ok) return false;
    const L = this.partsOf(S), X = this.xpOf(S);
    for (const Q of [A, B]) { if (Q.bag) this.takePart(Q.u); else { const k = L.indexOf(Q.u); L.splice(k, 1); X.splice(k, 1); } }
    this.packsOf(S).push([A.u, B.u]); this.afterFit(S); Meta.bump('packed'); this.play('S_Upgrade', 0.9, 0.85); return true;
  }
  pack(S, a, b) { return this.press(S, { u: a }, { u: b }); }
  unpack(S, k) {
    const Q = this.packsOf(S), P = Q[k]; if (!P) return false;
    Q.splice(k, 1); for (const u of P) this.bagPut(u); this.afterFit(S); return true;
  }
  // the Fortune Teller: a part in the bag rerolled into another kind at the same level (each kind once a room), or two
  // of one level given up for one of the next level
  fortuneOk(u) { return !!famOf(u) && (this.coreInv[u] || 0) > 0; }
  rollFam(skip) {
    const el = hasElement(this), L = FAMILIES.filter((F) => !Meta.upgradeLocked(F.lock || F.name) && !(skip && skip.has(F.key)) && !(F.need === 'el' && !el));
    return L.length ? L[Math.floor(Math.random() * L.length)].key : null;
  }
  fortuneReroll(u) {
    this.fortuneUsed = this.fortuneUsed || {};
    const F = famOf(u); if (!machine('fortune') || !this.fortuneOk(u) || this.fortuneUsed[F.key]) return -1;
    const key = this.rollFam(new Set([F.key])); if (!key) return -1;
    const xp = this.takePart(u), v = this.bagPut(famIndex(key, rankOf(u)), xp); this.fortuneUsed[key] = true;
    Meta.bump('fortune'); this.play('S_Upgrade', 0.8, 1.2); return v;
  }
  fortuneTrade(a, b) {
    if (!machine('fortune') || !this.fortuneOk(a) || !this.fortuneOk(b) || rankOf(a) !== rankOf(b) || rankOf(a) >= MAX_LV) return -1;
    if (a === b && (this.coreInv[a] || 0) < 2) return -1;
    const key = this.rollFam(); if (!key) return -1;
    this.takePart(a); this.takePart(b); const v = this.bagPut(famIndex(key, rankOf(a) + 1));
    Meta.bump('fortune'); this.play('S_Upgrade', 0.9, 0.8); return v;
  }
  // ---- elements: a gun's first evolve in the Descent leaves one to choose at the workbench. [{ key, fav }], or null.
  tuneOffer(S) {
    if (!S || !(S.tunePend > 0) || S.def < 0 || (S.tunes || []).some((t) => elemOf(t))) return null;
    const fav = favOf(sigOf(DATA.weapons[S.def])).filter((k) => k.startsWith('el:')).map((k) => k.slice(3));
    return ELEMS.map((E) => ({ key: E.key, fav: fav.includes(E.key) }));
  }
  tune(S, key) {
    const offer = this.tuneOffer(S); if (!offer || !offer.some((q) => q.key === key)) return false;
    S.tunes = (S.tunes || []).filter((t) => !elemOf(t)).concat([elemIndex(key)]); S.tunePend = 0;
    this.refit(S); Meta.bump('tunes'); this.play('S_Upgrade', 0.9, 1.05); return true;
  }
  // A reaction: an element (el) going off on enemy T while it carries another element's status. d: what the hit was
  // worth. Once a second and a half on one enemy; the trio or duo is cores.js reactionFor.
  react(el, T, d) {
    if (this.keyId === 'k_sat') return;   // (NOTES 260) Saturate: more elements, no reactions
    const G = this.game; if (!G.descent || !T || T.dead || this.procDepth > 2 || G.time < (T.reactT || 0)) return;
    const on = [];
    if (el !== 'fire' && T.burnT > 0) on.push('fire');
    if (el !== 'ice' && T.slowT > 0 && T.slowAmt >= 0.2) on.push('ice');
    if (el !== 'blood' && T.bleedT > 0) on.push('blood');
    if (el !== 'shock' && T.shockT > G.time) on.push('shock');
    const R = reactionFor(el, on, machine); if (!R) return;
    T.reactT = G.time + 1.5; Meta.bump('reacts');
    G.hud.floater(T.pos.clone().add(V3(0, (T.half || 60) + 50, 0)), R.name.toUpperCase(), new THREE.Color(R.hex).toArray(), 1.1);
    this.procDepth++; this.fuseProc(R.els ? R.els.join('+') : R.a + '+' + R.b, R.els ? d * TRIO : d, T, true, T.pos.clone()); this.procDepth--;
  }
  // the element on a gun: { fire: 1 }
  elemsOf(S) { const out = {}; for (const t of (S && S.tunes) || []) { const E = elemOf(t); if (E) out[E.key] = rankOf(t); } if (S === this.slot && this.modEl) for (const k in this.modEl) out[k] = out[k] || 1; return out; }

  // ---------------------------------------------------------------- the Descent's parts
  gainCore(u) {
    const U = DATA.upgrades[u];
    if (U.kind === 'me') { if (this.upgradeStacks[u] >= U.stacks) { if (this.game.descent) { this.heal(25); this.toast(`${U.name} is as high as it goes  -  +25 health instead`, '#7dff8a'); } else { this.addMoney(1500, true); this.toast(`${U.name} is as high as it goes  +$150`, '#ffd23a'); } } else { this.addUpgrade(u); this.toast(`${U.name}  -  ${U.desc}  (x${this.upgradeStacks[u]})`, U.hex); } }
    else if (famOf(u)) {
      if (this.S.PartAmmo && this.slot.def >= 0) { const S = this.slot; S.ammo = Math.min(this.magSize(S), S.ammo + Math.ceil(this.magSize(S) * this.S.PartAmmo)); }
      this.partsSeen = (this.partsSeen || 0) + 1;
      const W = this.placePart(u), F = famOf(u), gun = W.S && W.S.def >= 0 ? DATA.weapons[W.S.def].name : '', nm = `${F.name} ${RANK_NAME[W.to]}`;
      if (W.how === 'bag') this.coreNew = (this.coreNew || 0) + 1;
      this.toast(W.how === 'swap' ? `${nm} equipped on ${gun}  -  its ${RANK_NAME[rankOf(W.old)]} went to your bag` : W.how === 'fit' ? `${nm} equipped on ${gun}` : `${nm} in your bag  -  fit it at a workbench`, F.hex, 'U_' + W.u);
    }
    this.play('S_Upgrade', 0.8, 1.1); this.game.fx.flash(this.pos, lin(1, 0.9, 0.5), 80, 0.25, true);
  }
  refit(S) {
    this.recompute();
    S.ammo = Math.min(S.ammo, this.magSize(S)); S.reserve = Math.min(S.reserve, this.reserveSize(S));
    if (S === this.slot && !this.wield) this.game.vm.setWeapon(S.def, Math.min(4, S.tier), false);
  }
  // One part slot on a gun, one more each time it evolves, one more if it is Crowned (Ascension III): up to six.
  // The blade: three, and one more at each second hone.
  partSlots(S) {
    if (S && S.turret) return 0;
    if (S && S.blade) return 3 + Math.min(2, Math.floor((this.meleeTier || 0) / 2));
    const t = (S && S.mods && S.mods.length) || 0;
    return 1 + Math.min(4, t) + (S && S.def >= 0 && this.game.descent && DATA.weapons[S.def] && crowned(DATA.weapons[S.def].name) ? 1 : 0);
  }
  // fitting from the bag at the bench: onto a free slot, or in place of the same kind (that one goes to the bag)
  fitCore(S, u) {
    if (S.turret) { this.toast('The turret takes no parts: it evolves from the kills it makes itself.', '#ffb057'); return false; }
    const F = famOf(u); if (!F || !(this.coreInv[u] > 0)) return false;
    if (!S.blade && S.def < 0) return false;
    const k = this.famOn(S, F.key);
    if (k >= 0) { const xp = this.takePart(u); this.swapPart(S, k, u, xp); Meta.bump('fits'); return true; }
    if (this.hasFam(S, F.key)) { this.toast(`${F.name} is in a pressed pair on this gun already.`, '#ffb057'); return false; }
    if (this.usedSlots(S) >= this.partSlots(S)) { this.toast(S.blade ? 'Every slot on the blade is full. It gets another every second hone.' : 'Every slot on this gun is full. It gets another each time it evolves, and the Compressor can press two parts at V into one.', '#ffb057'); return false; }
    const xp = this.takePart(u); this.addPart(S, u, xp); Meta.bump('fits'); return true;
  }
  fitBlade(u) { return this.fitCore({ blade: true }, u); }
  pullBlade(u) { return this.pullCore({ blade: true }, u); }
  // off a gun (or the blade) and into the bag, with its progress
  pullCore(S, u) {
    if (S.turret) return false;
    const k = this.partsOf(S).lastIndexOf(u); if (k < 0) return false;
    const c = this.cutPart(S, k); this.bagPut(c.u, c.xp); return true;
  }
  returnCores(S) {
    const L = S.cores || [], Q = S.packs || []; if (!L.length && !Q.length) return;
    const X = this.xpOf(S); let n = 0;
    L.forEach((u, k) => { this.bagPut(u, X[k] || 0); n++; }); for (const P of Q) for (const u of P) { this.bagPut(u); n++; }
    this.toast(`${n} part${n > 1 ? 's' : ''} came back to your bag`, '#ffcd5a'); S.cores = []; S.coreXp = []; S.packs = []; S.tunes = []; S.tunePend = 0; S.tuneOffer = null;
  }
  // the numbers on the bench card, for the gun in hand
  gunSheet() {
    const S = this.slot; if (S.def < 0) return null; const W = DATA.weapons[S.def], st = (n) => this.stat(n);
    const extra = Math.min(this.game.descent ? 6 : 2, st('Multishot'));
    const sg = sigOf(W), sh = sg && sg.sheet ? sg.sheet(this, S, W) : null;
    const dmg = (W.dmg + this.passiveDmg(W)) * this.evoMult(S) * Math.max(0.1, 1 + st('Damage')) * ((sh && sh.dmg) || 1) * this.rifleK(W), rate = W.rate * this.rifleK(W) * (1 + st('FireRate')) * (1 + 0.03 * this.evoTier(S));
    const crit = sg && sg.noCrit ? 0 : Math.min((sg && sg.critCap) || 0.75, 0.05 + (W.critBonus || 0) + st('CritChance')), critX = 2 + st('CritDamage');
    const perShot = dmg * W.pellets * (1 + extra * 0.5);
    return { name: W.name, cls: W.cls, damage: dmg, pellets: W.pellets * (1 + extra), rate, dps: perShot * rate * (1 + crit * (critX - 1)), mag: this.magSize(S), reserve: this.reserveSize(S), reload: W.reload / Math.max(0.2, 1 + st('ReloadSpeed') + (W.one ? st('FireRate') : 0)),
      crit: crit * 100, critX, head: 100 * (1 + st('HeadshotDamage')), pierce: (W.pierce || 0) + st('Pierce'), bounce: st('Ricochet'), save: st('AmmoSave') * 100, steal: st('Lifesteal') * 100 };
  }
  // (NOTES 278) the Mutation Bench's live figure: the gun's sheet as if it were in your hands now, with its mods, its
  // level, your class, character mods and jewels, and its keystone. Single target, reloads counted, before bonuses
  // that depend on the moment (range, height, speed, the enemy's state).
  benchSheet(name) {
    const i = DATA.weapons.findIndex((w) => w.name === name); if (i < 0) return null;
    const keep = this.weapons[this.active], wield = this.wield; this.wield = null;
    this.weapons[this.active] = { def: i, tier: 0, mods: [], cores: [], coreXp: [], packs: [], tunes: [], ammo: 0, reserve: 0 };
    let out = null;
    try { this.recompute(); const sh = this.gunSheet(), k = this.keyId; if (sh) {
      const W = DATA.weapons[i]; let dps = sh.dps, rate = sh.rate, reload = sh.reload;
      if (k === 'k_glass') dps *= 1.5; else if (k === 'k_through') dps *= 0.8; else if (k === 'k_cull') dps *= 0.9; else if (k === 'k_marks') dps *= 0.7 / (1 + (sh.crit / 100) * (sh.critX - 1));
      else if (k === 'k_bottom') { dps *= 0.7; reload = 0; rate *= 0.7; } else if (k === 'k_spin') { dps *= 1.5; rate *= 1.5; }   /* Spin Up: most of a long burst at +60% */
      const mag = Math.max(1, sh.mag || W.mag || 1), up = reload > 0 && !W.cont ? (mag / rate) / (mag / rate + reload) : 1;
      out = { dps: dps * up, shot: sh.damage * (W.pellets || 1), name }; } }
    finally { this.weapons[this.active] = keep; this.wield = wield; this.recompute(); }
    return out;
  }
  benchCost(S) { return Math.round([10000, 20000, 40000, 50000][Math.min(3, S.mods.length)] * this.priceMult()); /* $1,000, $2,000, $4,000, $5,000 */ }
  benchUpgrade() {
    if (this.wield) return this.honeMelee();
    const J = this.benchJob;
    if (J) {
      if (J.t > 0) { this.toast(`Still working  -  ${Math.ceil(J.t)}s`, '#ccc'); this.play('S_Deny', 0.4); return; }
      this.benchJob = null;
      const S = J.S, W = DATA.weapons[J.def];
      if (S.def !== J.def) { this.addMoney(J.cost, false); this.toast(`${W.name} is gone  -  money returned`, '#ccc'); return; }
      S.mods.push(J.u); S.tier = S.mods.length;
      this.recompute(); S.ammo = this.magSize(S); S.reserve = this.reserveSize(S);
      if (S === this.slot && !this.wield) this.game.vm.setWeapon(S.def, Math.min(4, S.tier), true);
      this.play('S_Upgrade', 0.9);
      Meta.bump('mods'); if (S.tier >= 3) Meta.bump('tier3');
      this.game.hud.gotUpgrade(J.u, 1, `${W.name} modifier`);
      this.game.fx.flash(this.pos, lin(1, 0.3, 0.9), 90, 0.4, true);
      return;
    }
    const S = this.slot;
    if (S.def < 0) return;
    const W = DATA.weapons[S.def];
    if (S.mods.length >= 4) { this.toast(`${W.name} has all four modifiers`, '#ccc'); return; }
    const u = rollGunMod(S.mods, W, this.cls.id, this.luck);
    if (u < 0) { this.toast('Nothing more this gun can take', '#ccc'); return; }
    const cost = this.benchCost(S);
    if (!this.spend(cost)) return;
    this.benchJob = { S, def: S.def, u, t: 10, cost }; this.benchUses++;
    if (this.game.descent) { this.benchJob.t = 0; return this.benchUpgrade(); }   // in the Descent there is no time to wait: the bench is done as you pay
    this.play('S_Switch', 0.9, 0.7);
    this.toast(`Working on ${W.name}  -  come back in 10s to claim it`, '#ff8cff');
  }
  // ---------------------------------------------------------------- chests and tonics
  // Chests are the main thing money is for, so they are priced against what a round pays: about one wooden chest a
  // round if you buy nothing else, and the better tiers are something you save for. Every chest opened makes all of
  // them 8.5% dearer, and prices creep up 2% a round so hoarding cash does not beat the curve.
  chestPrice(tier) { const n = this.chestsOpened, r = Math.max(1, this.game.round || 1); return Math.round([600, 1400, 3000, 6000][tier] * Math.pow(1.085, n) * (1 + 0.02 * (r - 1)) * this.priceMult() / 10) * 10; }
  // three buffs to choose from; each card rolls its own rarity (the chest's, or one better with luck)
  chestOffers(tier, keep = []) {
    const out = keep.slice(), hiChance = Math.min(0.85, 0.3 + this.stat('ChestLuck')), ban = this.banned || (this.banned = new Set());
    for (let tries = 0; tries < 60 && out.length < 3; tries++) {
      const u = rollBuff(Math.random() < hiChance ? tier + 1 : tier, this.upgradeStacks, this.cls.id);
      if (u >= 0 && this.game.descent && moneyOnly(u)) continue;   // there is no money in the Descent: a buff that only pays would do nothing
      if (u >= 0 && !out.includes(u) && !ban.has(u)) out.push(u);
    }
    return out;
  }
  // ---- Infection (NOTES 108): kills feed it, each level is a mutation (one of three spells) taken with T. While you
  // choose, nothing can touch you (up to 8 s). A level that has nothing left to give heals you instead.
  addInfection(n) {
    const I = this.inf; if (!I || this.dead || this.game.range || !INFECTION) return;   // not on the training ground
    I.xp += n;
    while (I.xp >= infNeed(I.lv)) {
      I.xp -= infNeed(I.lv); I.lv++; I.banked++;
      this.play('S_LevelUp', 0.55, 1.15);
      this.game.banner(`INFECTION ${INF_ROMAN[I.lv] || I.lv}`, this.infColor(), 1.8);
      if (this.game.tip) this.game.tip('mutate', 'Press T to take a mutation. You can wait until the fight is over.');
      if (this.game.vm && this.game.vm.setInfection) this.game.vm.setInfection(I.lv);
    }
  }
  infColor() { const g = this.game; return strainRGB(g.strainNow ? g.strainNow() : 0)[2]; }   // the strain of where you are
  openMutation() {
    const G = this.game, D = G.descent, I = this.inf; if (!D || !I || this.dead || this.inMenu()) return;
    if (I.banked <= 0) { this.toast(`No mutation yet: ${Math.max(1, this.killsLeft(infNeed(I.lv) - I.xp))} more kills`, '#ccc'); return; }
    if (!I.offer) I.offer = chestSpells(this.spells.have(), this.cls.id, D.room);
    if (!I.offer.length) {   // every spell you could hold is at full power
      I.banked--; I.offer = null; this.heal(this.maxHealth * 0.35); this.toast('Fully mutated: healed instead', this.infHex()); this.play('S_Upgrade', 0.7); return;
    }
    if (!G.openChest) return;
    this.mutOpenT = 0; this.mutOpen = true; this.invuln = Math.max(this.invuln, 0.6);
    G.openChest(I.offer, (o, k, slot) => this.takeMutation(o, slot), this.spells);
  }
  tickMutation(dt) {
    if (!this.mutOpen) return;
    this.mutOpenT += dt;
    if (!this.game.chestOpen || !this.game.chestOpen() || this.dead) { this.mutOpen = false; return; }
    if (this.mutOpenT < 8) this.invuln = Math.max(this.invuln, 0.3);   // safe while you choose, not forever
  }
  takeMutation(o, slot = -1) {
    const G = this.game, I = this.inf; this.mutOpen = false;
    if (!I || I.banked <= 0 || !o || !SPELL[o.key]) return false;
    const sp = SPELL[o.key], had = this.spells.lvOf(o.key) > 0;
    if (!had && slot < 0 && this.spells.full()) return false;
    const gone = !had && slot >= 0 ? this.spells.slots[slot] : null;
    const n = this.spells.add(o.key, had ? -1 : slot); if (!n) return false;
    I.banked--; I.offer = null;
    this.play(sp.rar >= 3 ? 'S_LevelUp' : 'S_Upgrade', 0.9);
    const key = this.spells.slots.indexOf(o.key) + 1;
    if (n > 1) G.banner(`${sp.name.toUpperCase()}  -  FULL POWER`, [1, 0.82, 0.35], 2.4); else if (sp.rar >= 2) G.banner(sp.name.toUpperCase(), [1, 0.75, 0.3], 2);
    const where = sp.kind === 'passive' ? `${sp.name} is in slot ${key}. It goes off by itself` : `${sp.name} is on key ${key}`;
    this.toast(n > 1 ? `${sp.name} is at full power` : where + (gone && SPELL[gone] ? `, in place of ${SPELL[gone].name}` : ''), '#ffd36a');
    if (n === 1 && G.tip) G.tip('spell_keys', `Press 1 to 4 to cast your spells. ${this.maxSlots > 2 ? 'Scroll up for your first gun, down for your second, and click the wheel for your third.' : 'Scroll up for your first gun and down for your second.'}`);
    return true;
  }
  infHex() { const c = this.infColor(); return '#' + c.map((v) => Math.round(Math.max(0, Math.min(1, v)) * 255).toString(16).padStart(2, '0')).join(''); }
  // ---- the Descent's room chest: three spells, take one (spells.js, spellrun.js, chestui.js)
  spellChestDone(I) { const D = this.game.descent; return !!(D && this.spellChest && this.spellChest.seq === D.seq && this.spellChest.taken); }
  openSpellChest(I) {
    const G = this.game, D = G.descent; if (!D || this.inMenu() || this.dead) return;
    if (!this.spellChest || this.spellChest.seq !== D.seq) this.spellChest = { seq: D.seq, offers: chestSpells(this.spells.have(), this.cls.id, D.room), taken: false };
    const C = this.spellChest;
    if (C.taken) { this.toast('You have taken your spell from this chest', '#ccc'); return; }
    if (!C.offers.length) { this.toast('Nothing left in there: every spell you could take is at full power', '#ccc'); C.taken = true; return; }
    if (!G.openChest) return;
    G.openChest(C.offers, (o, k, slot) => this.takeSpell(I, o, slot), this.spells);
  }
  // a spell you hold goes to full power; a new one goes in the first empty slot, or in `slot` in place of what was there
  takeSpell(I, o, slot = -1) {
    const G = this.game, C = this.spellChest; if (!C || C.taken || !o || !SPELL[o.key]) return false;
    const sp = SPELL[o.key], had = this.spells.lvOf(o.key) > 0;
    if (!had && slot < 0 && this.spells.full()) return false;   // the chest asks which one to give up first
    const gone = !had && slot >= 0 ? this.spells.slots[slot] : null;
    const n = this.spells.add(o.key, had ? -1 : slot); if (!n) return false;
    C.taken = true;
    if (I && I.setOpened) I.setOpened(true);
    this.play(sp.rar >= 3 ? 'S_LevelUp' : 'S_Upgrade', 0.9);
    const key = this.spells.slots.indexOf(o.key) + 1;
    if (n > 1) G.banner(`${sp.name.toUpperCase()}  -  FULL POWER`, [1, 0.82, 0.35], 2.4); else if (sp.rar >= 2) G.banner(sp.name.toUpperCase(), [1, 0.75, 0.3], 2);
    const where = sp.kind === 'passive' ? `${sp.name} is in slot ${key}. It goes off by itself` : `${sp.name} is on key ${key}`;
    this.toast(n > 1 ? `${sp.name} is at full power` : where + (gone && SPELL[gone] ? `, in place of ${SPELL[gone].name}` : ''), '#ffd36a');
    if (n === 1 && G.tip) G.tip('spell_keys', `Press 1 to 4 to cast your spells. ${this.maxSlots > 2 ? 'Scroll up for your first gun, down for your second, and click the wheel for your third.' : 'Scroll up for your first gun and down for your second.'}`);
    if (G.fx && I) G.fx.flash(I.pos.clone().add(V3(0, 60, 0)), [1, 0.85, 0.4], 160, 0.4, true);
    return true;
  }
  openChest(I) {
    if (I.opened || this.inMenu()) return;
    const offers = this.chestOffers(I.tier);
    if (!offers.length) { this.toast('Nothing left for you in there', '#ccc'); return; }
    const paid = I.free ? 0 : this.chestPrice(I.tier);
    if (!this.spend(paid)) return;
    this.chestsOpened++; I.setOpened(true); I.holding = true;   // it stays until you have chosen
    if (this.S.ChestRefund) this.addMoney(Math.round(paid * Math.min(0.5, this.S.ChestRefund)), false);
    this.runProcs('OnChest', null, this.pos, 0, 1);
    this.play('S_Upgrade', 0.9);
    this.game.fx.flash(I.pos.clone().add(V3(0, 60, 0)), lin(1, 0.85, 0.4), 140, 0.4, true);
    Meta.bump('chests');
    // nothing can touch you for five seconds: time to read the cards, pick, and move
    this.invuln = Math.max(this.invuln, 5); this.safeT = 5;
    if (this.banishes == null) this.banishes = 2;
    this.menu = { type: 'Chest', stage: 0, offers, tier: I.tier, rerolls: 0, banish: false, result: '', resultColor: '#fff', page: 0 };
    this.menuStation = I; this.menuHelp = false; this.fireHeld = this.offHeld = false; this.aiming = false;
    if (this.sliding) this.endSlide();
  }
  chestTake(i) {
    const M = this.menu, I = this.menuStation; if (!M || M.type !== 'Chest' || !(M.offers[i] >= 0)) return;
    const u = M.offers[i], U = DATA.upgrades[u];
    M.offers = [];
    this.addUpgrade(u);
    this.play(rarityIndex(U.rarity) >= 3 ? 'S_LevelUp' : 'S_Upgrade', 0.9);
    if (rarityIndex(U.rarity) >= 3) this.game.banner(U.name.toUpperCase(), lin(1, 0.75, 0.25), 2.5);
    if (I) { I.holding = false; if (I.keep) I.setOpened(false); }
    this.invuln = Math.max(this.invuln, 2); this.safeT = Math.max(this.safeT || 0, this.invuln);   // and a moment to get clear
    this.menu = null; this.menuStation = null;
  }
  rollTonic() { const w = [5, 5, 4, 4, 4, 3, 1, 1.5], ok = (k) => this.tonicLevels[k] < Math.min(TONICS[k].max, 10) && !(k === 6 && this.maxSlots >= 3); let t = 0; for (let k = 0; k < 8; k++) if (ok(k)) t += w[k]; let r = Math.random() * t; for (let k = 0; k < 8; k++) if (ok(k)) { r -= w[k]; if (r <= 0) return k; } return 0; }
  gainTonic(i) {
    // a drink off the dead: one level of that tonic (if it is already full, another one that is not)
    if (this.tonicLevels[i] >= TONICS[i].max || (i === 6 && this.maxSlots >= 3)) { const open = TONICS.map((T, k) => k).filter((k) => this.tonicLevels[k] < TONICS[k].max && !(k === 6 && this.maxSlots >= 3)); if (!open.length) { this.addMoney(300, true); this.toast('Every tonic is maxed  +$30', '#ffd23a'); return; } i = open[randInt(0, open.length - 1)]; }
    const T = TONICS[i];
    this.tonicLevels[i]++; Meta.bump('tonics');
    const B = this.booth;
    switch (i) {
      case 0: B[STAT.MaxHealth] += 25; break; case 1: B[STAT.Damage] += 0.1; break; case 2: B[STAT.MoveSpeed] += 0.08; break; case 3: B[STAT.CritChance] += 0.06; break;
      case 4: B[STAT.FireRate] += 0.1; B[STAT.ReloadSpeed] += 0.1; break; case 5: B[STAT.Armor] += 8; break; case 6: this.slotBase = 3; break;
      case 7: B[STAT.ExtraJumps] += 1; B[STAT.DashCharges] += 1; break; default: break;
    }
    const old = this.maxHealth;
    this.recompute();
    if (this.maxHealth > old) this.health += this.maxHealth - old;
    this.play('S_Upgrade', 0.7);
    this.game.hud.gotTonic(i, this.tonicLevels[i]);
  }

  // Menu content for the HUD: the on-screen lines stay minimal (options, prices, results); anything that
  // explains how a station works goes in `help`, shown only when the player opens the "?" panel.
  menuText() {
    const M = this.menu; if (!M) return null;
    const lines = [], help = [], dim = '#c9bfae', gold = '#ffd24d', bone = '#f2e8d5';
    const add = (text, color = dim) => lines.push({ kind: 'info', text, color });
    const res = (text, color = gold) => lines.push({ kind: 'result', text, color });
    const opt = (key, name, o = {}) => lines.push(Object.assign({ kind: 'opt', key, name, color: bone }, o));
    let title = '', footer = '';
    const LM = luckMult(this.luck);
    switch (M.type) {
      case 'Slots':
        title = 'SLOTS';
        help.push({ kind: 'info', text: `Press F to stop each reel, left to right. What lines up sets the rarity of the three upgrades you choose from. Luck (${this.luck}) slows the reels. Each spin costs more than the last.`, color: dim });
        help.push({ kind: 'pay', rows: [['NO MATCH', 'Common', RARITY_HEX.Common], ['BELL or BAR x2', 'Uncommon', RARITY_HEX.Uncommon], ['CHERRY x3', 'Uncommon', RARITY_HEX.Uncommon], ['SEVEN x2', 'Rare', RARITY_HEX.Rare], ['BELL or BAR x3', 'Rare', RARITY_HEX.Rare], ['CROWN x2', 'Epic', RARITY_HEX.Epic], ['SEVEN x3', 'Epic', RARITY_HEX.Epic], ['CROWN x3', 'Legendary', RARITY_HEX.Legendary], ['CLOVER x3', '+3 Luck, Rare', '#7dff8a'], ['SKULL x3', 'Cursed', RARITY_HEX.Cursed]] });
        if (M.stage === 0) {
          if (M.result) res(M.result, M.resultColor);
          opt('F', 'Spin', { price: this.slotPrice() });
          footer = '[Tab] Leave';
        } else if (M.stage === 1) { footer = '[F] Stop reel'; }
        else {
          const rn = RARITIES[M.rarity];
          res(`${rn.toUpperCase()}${M.reroll ? '  (LUCK REROLL)' : ''}`, RARITY_HEX[rn]);
          M.offers.forEach((u, i) => { const U = DATA.upgrades[u]; const have = this.upgradeStacks[u]; opt(String(i + 1), U.name, { icon: `U_${u}`, suit: U.suit, tag: U.rarity.toUpperCase(), tagColor: RARITY_HEX[U.rarity], color: RARITY_HEX[U.rarity], desc: U.desc, note: have ? `owned x${have}` : '' }); });
          footer = '[Tab] Take the first';
        }
        break;
      case 'Roulette':
        title = 'WEAPON ROULETTE';
        help.push({ kind: 'info', text: `The wheel holds ten wedges: weapons and one or two busts. Press F to pay and spin; the wheel stops on its own, and E again claims whatever is under the pointer. Luck (${this.luck}) puts better weapons on the wheel, can remove a bust and slows the spin. Taking the weapon fills an empty slot, or replaces the one you are holding.`, color: dim });
        if (M.stage === 0) { if (M.result) res(M.result, M.resultColor); opt('F', 'Spin again', { price: Math.round(950 * this.priceMult()) }); footer = '[Tab] Leave'; }
        else if (M.stage === 1) { lines.push({ kind: 'wheel' }); const w = this.roulettePointed(); if (w < 0) res('BUST', '#ff4d40'); else res(wdef(w).name.toUpperCase(), RARITY_HEX[wdef(w).rarity]); footer = ''; }
        else {
          const W = DATA.weapons[M.pending];
          res(`${W.name.toUpperCase()}${M.reroll ? '  (LUCK RE-SPIN)' : ''}`, RARITY_HEX[W.rarity]);
          add(`${W.cls === 'Wonder' ? 'Wonder weapon' : W.cls}. ${W.desc}`);
          lines.push({ kind: 'stats', items: [['DAMAGE', `${W.dmg}${W.pellets > 1 ? ' x' + W.pellets : ''}`], ['RATE', `${W.rate.toFixed(1)}/s`], ['MAG', `${W.mag}`]] });
          opt('F', 'Claim', { color: gold });
          footer = '[Tab] Leave it';
        }
        break;
      case 'MoneyTable':
        title = 'BLACKJACK';
        help.push({ kind: 'info', text: `Get closer to 21 than the dealer without going over. Face cards count 10, aces 1 or 11. The dealer draws to 17. A win pays 2x, a two-card 21 pays 2.5x, a tie returns your stake. Double doubles the stake for exactly one more card. Luck (${this.luck}) adds ${this.luck * 5}% to winnings and has a ${Math.round(luckRerollChance(this.luck) * 100)}% chance to swap a card that would bust you.`, color: dim });
        if (M.stage === 0) {
          if (M.result) res(M.result, M.resultColor);
          opt('1', 'Minimum', { price: 500 });
          opt('2', 'Quarter', { price: Math.floor(this.money / 4) });
          opt('3', 'Half', { price: Math.floor(this.money / 2) });
          opt('4', 'All in', { price: this.money, color: '#ff664d' });
          footer = '[Tab] Leave';
        } else {
          const done = M.stage === 3;
          lines.push({ kind: 'cards', label: done ? `DEALER  ${this.bjTotal(M.dealer)}` : 'DEALER', cards: M.dealer, hide: done ? -1 : 1 });
          lines.push({ kind: 'cards', label: `YOU  ${this.bjTotal(M.hand)}${M.reroll ? '  (LUCK SWAP)' : ''}`, cards: M.hand, hide: -1 });
          if (!done) {
            add(`Stake $${cash(M.stake)}`, bone);
            opt('1', 'Hit'); opt('2', 'Stand');
            if (M.hand.length === 2) opt('3', 'Double', { price: M.stake });
            footer = '[Tab] Forfeit';
          } else { res(M.result, M.resultColor); footer = '[F] Again   [Tab] Leave'; }
        }
        break;
      case 'Pawn':
        title = 'UPGRADES';
        help.push({ kind: 'info', text: 'Sets: every upgrade carries a mark. Owning 3, 6 or 9 different upgrades with the same mark gives its bonus. Iron: +12% damage. Blood: +30 health, +1 regen. Gold: +15% money. Wind: +7% speed, faster dash.', color: dim });
        help.push({ kind: 'info', text: 'Four upgrades for sale. The stock changes every casino visit and luck makes rarer upgrades appear. Restock rolls four new ones and costs more each time.', color: dim });
        M.offers.forEach((u, i) => {
          if (u < 0) { opt(String(i + 1), 'Sold', { disabled: true }); return; }
          if (isMelee(u)) { const W = MELEE[u - MELEE_CODE]; opt(String(i + 1), W.name, { tag: 'MELEE  ' + W.rarity.toUpperCase(), tagColor: RARITY_HEX[W.rarity], color: RARITY_HEX[W.rarity], desc: `${W.desc} ${W.dmg} damage, ${reachText(W.range)}, replaces your ${MELEE[this.meleeDef].name}.`, price: Math.round(MELEE_PRICE[W.rarity] * this.priceMult()) }); return; }
          const U = DATA.upgrades[u]; const have = this.upgradeStacks[u];
          opt(String(i + 1), U.name, { icon: `U_${u}`, suit: U.suit, tag: U.rarity.toUpperCase(), tagColor: RARITY_HEX[U.rarity], color: RARITY_HEX[U.rarity], desc: U.desc, price: Math.round(rarityPrice(rarityIndex(U.rarity)) * this.priceMult()), note: have ? `owned x${have}` : '' });
        });
        opt('F', 'Restock', { price: Math.round(400 * (1 + this.pawnRerolls) * this.priceMult()), color: '#cfc5b4' });
        footer = '[Tab] Leave';
        break;
      case 'Tonic':
        title = 'TONICS';
        help.push({ kind: 'info', text: 'Permanent stat boosts for this run. Each level of a tonic costs more than the one before.', color: dim });
        for (let k = 0; k < 4; k++) {
          const idx = M.page * 4 + k, T = TONICS[idx], lv = this.tonicLevels[idx], max = lv >= T.max;
          opt(String(k + 1), T.desc, { icon: `TN_${idx}`, tag: max ? 'MAX' : `${lv}/${T.max}`, tagColor: max ? '#7dff8a' : '#cfc5b4', price: max ? undefined : this.tonicPrice(idx), disabled: max, color: '#ffd9a0' });
        }
        footer = `[F] Page ${M.page + 1}/2   [Tab] Leave`;
        break;
      case 'Chest': {
        title = `${['WOODEN', 'IRON', 'GILDED', 'RELIQUARY'][M.tier] || ''} CHEST`;
        help.push({ kind: 'info', text: 'Choose one of three buffs. Every buff feeds a build (Ember, Frost, Storm, Blood, Powder, Deadeye, Bulwark, Rush, Fortune, Blade): hold 2 of one build to wake its power, 5 for the second, 8 for the third. Two builds awake together can make a combination. Your builds are listed down the left of the screen, and the bar under each buff here shows what taking it does for its build. "Power" in a description means half a second of your current gun\'s damage. Banish strikes a buff from every chest for the rest of the run and draws another in its place; you get two banishes a run. Nothing can hurt you for five seconds after the chest opens.', color: dim });
        if (M.banish) res('BANISH WHICH ONE?', '#ff6a5a'); else res('CHOOSE ONE', gold);
        M.offers.forEach((u, i) => { const U = DATA.upgrades[u]; const have = this.upgradeStacks[u]; opt(String(i + 1), U.name, { icon: `U_${u}`, suit: U.suit, tag: U.rarity.toUpperCase(), tagColor: RARITY_HEX[U.rarity], color: M.banish ? '#ff9a8a' : RARITY_HEX[U.rarity], desc: U.desc, note: have ? `owned x${have}` : '', build: buildNote(this, U) }); });
        opt('4', M.banish ? 'Cancel banish' : `Banish one  (${this.banishes} left)`, { color: this.banishes > 0 ? bone : '#8a8078' });
        footer = '[Tab] Take the first';
        break;
      }
      case 'Vault': {
        title = 'WORKBENCH';
        help.push({ kind: 'info', text: 'Raises the tier of the weapon you are holding (max 3). Each tier: +75% damage, a bigger magazine and faster fire. Tier 3 adds pierce. Gamble pays half price for a chance at the upgrade; if it fails the money is lost.', color: dim });
        const S = this.slot;
        if (S.def >= 0) {
          const W = DATA.weapons[S.def];
          res(`${W.name.toUpperCase()}   ${'★'.repeat(S.tier)}${'☆'.repeat(3 - S.tier)}`, RARITY_HEX[W.rarity]);
          if (S.tier < 3) {
            const full = Math.round(VAULT_COST[S.tier] * this.priceMult());
            opt('1', `Upgrade to tier ${S.tier + 1}`, { price: full, color: gold });
            opt('2', 'Gamble', { tag: `${Math.round(Math.min(0.45 + 0.03 * this.luck, 0.75) * 100)}%`, tagColor: '#ff73d9', price: Math.floor(full / 2), color: '#ff73d9' });
          } else add('Max tier.', bone);
        }
        if (M.result) add(M.result, M.resultColor);
        footer = '[Tab] Leave';
        break;
      }
      default: break;
    }
    return { title, lines, help, footer, showHelp: !!this.menuHelp };
  }
}
