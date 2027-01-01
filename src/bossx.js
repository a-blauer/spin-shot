// The twenty bosses of the Descent. Each has one thing about it that is its own: a rule for how it is hurt, something
// it does to the room, or something it makes. Everything dangerous is laid down as a hazard (marker, ring, fire), so
// a guest sees exactly what the host does.
import * as THREE from 'three';
import { voiceOf } from './audio.js';
import { DATA, lin, frandRange, randInt } from './data.js';
import { SIG, SIG_MOVES, sigAttack, sigTick } from './boss_sig.js';
import { OWN_MOVES, ownAttack, gateHit, hollowHit, toadHit, stagHit, lampHit, gafferHit, moleHit, giltHit, grannyHit, skarnHit } from './bossact.js';
import { wormHit } from './boss_worm.js';
 import { captainHit, sirenHit, knightHit, tallowHit } from './bossact.js'; 

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const flat = (v) => { const d = Math.hypot(v.x, v.z) || 1; return V3(v.x / d, 0, v.z / d); };
export const X_ATTACKS = ['Spin', 'Erupt', 'Storm', 'Vent', 'Vortex', 'Tide', 'Strafe', 'Devour', 'Eclipse', 'Nova', 'Chase', 'Cross', 'Rain', 'Burrow', 'Lash'].concat(SIG_MOVES, OWN_MOVES.filter((n) => !SIG_MOVES.includes(n)));
// moves no boss of the Descent uses any more: shockwaves to jump, and the ground slam (NOTES 124)
const NO_MOVES = ['Ring', 'Nova', 'Slam'];
const defOf = (art) => DATA.enemies.findIndex((e) => e.art === art);
const say = (E, text, col = [1, 0.9, 0.3]) => E.game.hud.floater(E.pos.clone().add(V3(0, E.half * 0.7, 0)), text, col, 1.6);
const players = (G) => [G.player, ...G.net.ghosts.values()].filter((T) => !T.dead);
// the room the fight is in: its middle, half its width, and the four raised slabs
function room(E) { const D = E.game.descent, A = D && D.A(); return A ? { c: V3(A.c[0], 0, A.c[1]), r: Math.min(A.hx, A.hy) - 260, hx: A.hx - 160, hz: A.hy - 160, pl: A.plinths } : { c: E.home || (E.home = E.pos.clone().setY(0)), r: 1300, hx: 1300, hz: 1300, pl: [] }; }
const ground = (E, at) => { const h = E.game.phys.raycastDown(V3(at.x, at.y + 400, at.z), 2000); return h ? h.point : V3(at.x, 0, at.z); };
const kids = (E, art, n, r0 = 200, r1 = 600, hp = 0.6) => { const G = E.game, d = defOf(art), out = []; if (d < 0) return out; const fly = DATA.enemies[d].ai === 'Flyer'; for (let i = 0; i < n; i++) { const at = G.findFreeLocationNear(E.pos, r0, r1); if (at) { const K = G.spawnEnemy(d, at.add(V3(0, fly ? 300 : 90, 0)), false, -1, 1, hp, 0, false); if (K) out.push(K); } } return out; };


// ------------------------------------------------------------------ a fight in three acts
// Every boss of the Descent changes twice, at two thirds and at one third of its health. Each change stops the fight
// for a breath (it cannot be hurt, and a ring goes out from it that you jump), then it comes back with two moves it
// did not have, shown off at once; it rests less between moves and starts stringing them together. In the last act
// the room itself turns on you, in a way that belongs to that boss.
//   col: the colour of what it lays down    n: what the two changes are called    p2/p3: the moves each brings
//   mod: the last act's pressure: 'rings' from the middle of the room, 'hail' on your head, 'pools' where you stood
const PH = {
  Gatekeeper: { col: [1, 0.66, 0.3], n: ['IT TEARS UP THE FLOOR', 'NOTHING LEFT TO GUARD'] },
  HollowKing: { col: [1, 0.66, 0.3], n: ['THE KING WILL HAVE HIS HALL', 'ALL THAT IS LEFT IS THE CROWN'] },
  OldToad: { col: [1, 0.75, 0.35], n: ['NOW HE IS AWAKE', 'HE WANTS HIS WATER BACK'] },
  Lamplighter: { col: [1, 0.72, 0.3], n: ['HE TURNS THE GAS UP', 'HE IS BURNING THE LAST OF IT'] },
  Gaffer: { col: [1, 0.62, 0.25], n: ['HE CALLS THE WHOLE SHIFT IN', 'HE WILL FINISH IT HIMSELF'] },
  Mouldwarp: { col: [1, 0.76, 0.34], n: ['HE HAS LOST A CROWN', 'ONE CROWN LEFT'] },
  Gilded: { col: [1, 0.82, 0.4], n: ['HIS GOLD IS CRACKING', 'HIS CROWN IS OFF'] },
   Eightfinger: { col: [1, 0.55, 0.28], n: ['HE THROWS THE BOTTLE AWAY', 'HE WHISTLES FOR A WAVE'] }, 
  Tallow: { col: [1, 0.66, 0.26], n: ['HE GROWS TWO MORE HANDS', 'HE IS BURNING FROM BOTH ENDS'] },
  Headless: { col: [0.5, 1, 0.68], n: ['HIS HORSE THROWS HIM OFF', 'HE PUTS HIS HEAD ON'] },
  Siren: { col: [1, 0.72, 0.42], n: ['THE LIGHTS GO OUT', 'SHE SINGS FROM THE FISH'] },
  Granny: { col: [0.70, 0.95, 0.40], n: ['SHE HAS MORE BOTTLES', 'SHE DRINKS TWO AT ONCE'] },
  Skarn: { col: [1, 0.55, 0.3], n: ['HE’S GETTING OUT THE BOMBS', 'HE’S SLIDING OFF THE WOLF'] },
  Rootworm: { col: [1, 0.5, 0.72], n: ['IT GOES INTO THE WALLS', 'IT HAS HAD ENOUGH OF YOU'] },
  GraftStag: { col: [1, 0.7, 0.8], n: ['THE SISTERS PULL HARDER', 'THERE IS NOT MUCH LEFT OF HIM'] },
  BroodMother: { col: [0.7, 1, 0.4], n: ['THE NEST WAKES', 'THE WHOLE BROOD'], p2: ['Pools', 'Chase'], p3: ['Nova', 'Rain'], mod: 'pools' },
  Ironhide: { col: [1, 0.6, 0.3], n: ['IT SEES RED', 'NOTHING STOPS IT'], p2: ['Hook', 'Nova'], p3: ['Cross', 'Leap'], mod: 'rings' },
  HiveQueen: { col: [1, 0.8, 0.2], n: ['THE HIVE ANSWERS', 'ROYAL FURY'], p2: ['Ring', 'Chase'], p3: ['Rain', 'Cross'], mod: 'hail' },
  KingOoze: { col: [0.5, 1, 0.3], n: ['IT SPREADS', 'IT IS EVERYWHERE'], p2: ['Barrage', 'Nova'], p3: ['Chase', 'Rain'], mod: 'pools' },
  Carapace: { col: [0.6, 0.85, 1], n: ['THE SHELL CRACKS', 'BARE AND FURIOUS'], p2: ['Nova', 'Leap'], p3: ['Cross', 'Rain'], mod: 'rings' },
  Wyrm: { col: [0.9, 0.5, 0.2], n: ['THE FLOOR IS ITS OWN', 'NOWHERE TO STAND'], p2: ['Ring', 'Chase'], p3: ['Cross', 'Rain'], mod: 'pools' },
  Thunderhead: { col: [1, 0.9, 0.4], n: ['THE SKY COMES DOWN', 'THE EYE OF IT'], p2: ['Cross', 'Chase'], p3: ['Nova', 'Barrage'], mod: 'hail' },
  TwinHound: { col: [1, 0.45, 0.15], n: ['IT TASTES BLOOD', 'THE LAST OF THE PACK'], p2: ['Nova', 'Pools'], p3: ['Cross', 'Chase'], mod: 'pools' },
  Furnace: { col: [1, 0.4, 0.1], n: ['THE DOORS BLOW OPEN', 'WHITE HEAT'], p2: ['Cross', 'Ring'], p3: ['Rain', 'Chase'], mod: 'rings' },
  Hydra: { col: [0.4, 0.95, 0.3], n: ['ANOTHER HEAD WAKES', 'EVERY HEAD AT ONCE'], p2: ['Cross', 'Chase'], p3: ['Rain', 'Nova'], mod: 'pools' },
  MirrorQueen: { col: [0.8, 0.9, 1], n: ['THE GLASS BREAKS', 'A THOUSAND EDGES'], p2: ['Cross', 'Barrage'], p3: ['Chase', 'Rain'], mod: 'hail' },
  Unblinking: { col: [0.8, 0.5, 1], n: ['IT OPENS WIDER', 'IT SEES ALL OF YOU'], p2: ['Cross', 'Ring'], p3: ['Rain', 'Chase'], mod: 'rings' },
  Mantis: { col: [0.6, 1, 0.5], n: ['THE BLADES COME OUT', 'THE HARVEST'], p2: ['Cross', 'Nova'], p3: ['Chase', 'Rain'], mod: 'hail' },
  Toad: { col: [0.4, 0.8, 0.6], n: ['THE WATER RISES', 'THE OLD MIRE'], p2: ['Nova', 'Barrage'], p3: ['Chase', 'Cross'], mod: 'rings' },
  BoneDragon: { col: [1, 0.5, 0.15], n: ['IT TAKES THE AIR', 'ALL OF ITS FIRE'], p2: ['Cross', 'Rain'], p3: ['Chase', 'Nova'], mod: 'hail' },
  Titan: { col: [1, 0.8, 0.3], n: ['THE SPRING WINDS TIGHTER', 'IT WILL NOT RUN DOWN'], p2: ['Nova', 'Cross'], p3: ['Rain', 'Chase'], mod: 'rings' },
  Leviathan: { col: [0.3, 0.7, 1], n: ['THE DEEP STIRS', 'THE WHOLE SEA'], p2: ['Cross', 'Barrage'], p3: ['Rain', 'Chase'], mod: 'pools' },
  Devourer: { col: [1, 0.3, 0.3], n: ['IT IS STILL HUNGRY', 'IT WILL EAT THE ROOM'], p2: ['Nova', 'Leap'], p3: ['Cross', 'Rain'], mod: 'rings' },
  Nameless: { col: [0.8, 0.55, 1], n: ['IT TAKES A SHAPE', 'IT TAKES YOURS'], p2: ['Cross', 'Chase'], p3: ['Rain', 'Nova'], mod: 'hail' },
};
const colOf = (E) => (PH[E.boss.art] || {}).col || [1, 0.5, 0.2];
// under the floor at speed (a worm digging): straight off, no build-up
const dig = (E, dir, speed) => { E.moveToward(dir, 1); E.bossMoveOverride = speed; E.vel.x = dir.x * speed; E.vel.z = dir.z * speed; };
const lead = (T, t = 0.5) => { const p = T.pos.clone(); if (T.vel) p.addScaledVector(V3(T.vel.x, 0, T.vel.z), t); return p; };
// no boss of any kind throws shockwaves (NOTES 124, 441)
export function noWaves(E, C) { if (E.noRing) return; E.noRing = true; const ban = NO_MOVES.map(C.idx); E.attackMask = E.attackMask.filter((i) => !ban.includes(i)); if (!E.attackMask.length) E.attackMask = [C.idx('Volley')]; }
export function phaseName(E) { const D = PH[E.boss.art]; return D && E.phase > 1 ? D.n[E.phase - 2] : ''; }
// true while it is changing: it does nothing else then
export function phaseX(E, dt, C) {
  const G = E.game, D = PH[E.boss.art];
  noWaves(E, C);   // split pieces too: no shockwaves
  if (!D || E.gen) return false;   // the pieces of a split boss do not go through its phases
  const hpf = E.health / E.maxHealth, [p2_, p3_] = E.boss.stages || [0.67, 0.34], want0 = hpf < p3_ ? 3 : hpf < p2_ ? 2 : 1, want = E.boss.art === 'Headless' || E.boss.art === 'Tallow' ? Math.min(want0, (E.phase || 1) + 1) : want0, dmg = E.attackDamage, Rm = room(E);
  if (E.phase === undefined) {   // its first kit: what it came with, less the shockwaves and the slam, and the first of its own moves
    E.phase = 1; const own = (SIG[E.boss.art] || []).map(C.idx).filter((i) => i >= 0), ban = NO_MOVES.map(C.idx);
    E.attackMask = E.attackMask.filter((i) => !ban.includes(i)).concat(own.slice(0, 1)); if (!E.attackMask.length) E.attackMask = own.slice(0, 1);
    E.baseMask = E.attackMask.slice();
  }
  if (want > E.phase && !(E.ward > 0) && !E.burrowed) {
    // its own moves (boss_sig.js): the second arrives now and is shown off at once; in the last act it leans on both
    const own = (SIG[E.boss.art] || []).map(C.idx).filter((i) => i >= 0);
    E.queue = want === 2 ? own.slice(1) : own.slice();
    E.phase = want; E.phaseT = 1.4;  if (E.boss.art === 'Eightfinger') E.phaseT = want === 2 ? 2.05 : 1.65; if (E.boss.art === 'Siren') E.phaseT = want === 2 ? 5.75 : 1.7; if (E.boss.art === 'Headless') { E.phaseT = want === 2 ? 3.4 : 2.6; E.queue = [C.idx(want === 2 ? 'HdlBowl' : 'HdlPlunge')]; } if (E.boss.art === 'Tallow') { E.phaseT = want === 2 ? 3.3 : 2.0; E.queue = [C.idx(want === 2 ? 'TalMelt' : 'TalToccata')]; }  E.bossAttack = -1; E.windup = 0; E.exposedT = 0;
    E.attackMask = E.baseMask.concat(own.slice(1).filter((i) => !E.baseMask.includes(i))).concat(want >= 3 ? own : []);
    G.audio.play('S_Phase', 1); G.audio.playAt(voiceOf(E), E.pos, 0.9, want === 3 ? 0.75 : 0.9); G.shakeAt(E.pos, 600);
    if (E.boss.art !== 'Siren' && E.boss.art !== 'Headless' && E.boss.art !== 'Tallow') G.fx.flash(E.pos, D.col, 500, 0.5, true);   // no ring any more: a roar and a flash, nothing to jump
    E.puppet.setTint([1.5, 1.5, 1.5]);
    // it gets bigger and meaner every act; the world stops for a beat so the moment lands
    if (E.boss.art !== 'Headless' && E.boss.art !== 'Tallow') { E.puppet.baseScale *= 1.07; E.bodyScale *= 1.07; E.baseSpeed *= 1.08; }
    G.hitstop = Math.max(G.hitstop || 0, 0.3); G.hud.bossAct = { t: 0, n: want, text: D.n[want - 2], col: D.col };
    if (E.boss.art !== 'Siren' && E.boss.art !== 'Headless' && E.boss.art !== 'Tallow') G.fx.explosion(E.pos, 520, lin(D.col[0], D.col[1], D.col[2]), false, false);   /* the Siren's own moment is that the lights go out (showtime.js) */
  }
  if (E.phaseT > 0) {
    E.phaseT -= dt; E.stop(); E.windup = Math.min(1, E.phaseT);
    if (E.phaseT <= 0) { E.bossTimer = 0.4; E.puppet.setTint(E.enraged ? [1, 0.72, 0.66] : [1, 1, 1]); }
    return true;
  }
  // what was marked a moment ago catches fire and stays
  if (E.pq && E.pq.length) { for (const Q of E.pq) { Q.t -= dt; if (Q.t <= 0) { const H = G.hazards.fire(Q.at, dmg * 0.3, 230, 7, D.col); if (H) H.label = E.boss.name; } } E.pq = E.pq.filter((Q) => Q.t > 0); }
  // (the last act's room-wide pressure is gone: rings, hail and pools were the same for every boss. Its own moves carry it)
  return false;
}

// ------------------------------------------------------------------ every frame, before it chooses what to do
export function mechX(E, dt, C) {
  const G = E.game, B = E.boss, hpf = E.health / E.maxHealth, M = E.mx || (E.mx = { t: 0, n: 0 });
  M.t += dt; sigTick(E, dt);
  switch (B.mech) {
    case 'eggs':   // the Brood Mother: sacs that hatch unless you burst them
      if (M.t > (E.enraged ? 7 : 10)) { M.t = 0; const K = kids(E, 'EggSac', 2, 300, 800, 0.5); if (K.length) { say(E, 'EGGS', [0.8, 1, 0.5]); G.audio.playAt('S_Gib', E.pos, 1, 1.3); } }
      break;
    case 'swarm': {   // the Hive Queen: never alone
      const alive = G.enemies.filter((K) => !K.dead && K.def.art === 'Hornet').length;
      if (M.t > (hpf < 0.5 ? 4 : 7) && alive < 8) { M.t = 0; kids(E, 'Hornet', hpf < 0.5 ? 3 : 2, 200, 500, 0.5); }
      break; }
    case 'twin':   // the hounds: kill one and the other remembers
      if (E.twin && E.twin.dead && !M.alone) { M.alone = true; E.enraged = true; E.baseSpeed *= 1.3; E.health = Math.min(E.maxHealth, E.health + E.maxHealth * 0.3); E.puppet.setTint([1.2, 0.6, 0.5]); G.banner('IT HOWLS FOR THE OTHER', lin(1, 0.35, 0.2), 3); G.audio.playAt('S_BossRoar', E.pos, 1, 1.3); }
      break;
    case 'heads': {   // the Hydra: leave it alone and it mends
      if (E.sinceHit > 4 && hpf < 1) { E.health = Math.min(E.maxHealth, E.health + E.maxHealth * 0.012 * dt); if (M.t > 1.2) { M.t = 0; say(E, 'MENDING', [0.5, 1, 0.6]); } }
      const st = hpf < 0.33 ? 2 : hpf < 0.66 ? 1 : 0;
      if (st > M.n) { M.n = st; E.xRate = 1 + st * 0.3; G.banner('ANOTHER HEAD WAKES', lin(0.4, 1, 0.6), 2.5); G.audio.playAt('S_Screech', E.pos, 1, 0.7); }
      break; }
    case 'reflect':   // the Mirror Queen: when she shines, what you fire comes back
      if (M.up > 0) { M.up -= dt; if (M.up <= 0) { E.puppet.setTint(E.enraged ? [1, 0.72, 0.66] : [1, 1, 1]); E.exposedT = 2; M.t = 0; } }
      else if (M.t > 11) { M.up = 4; G.banner('THE MIRROR IS UP  -  HOLD YOUR FIRE', lin(0.7, 0.95, 1), 2.6); E.puppet.setTint([1.7, 1.9, 2.1]); G.audio.playAt('S_Shield', E.pos, 1, 1.2); G.fx.flash(E.pos, [0.7, 0.95, 1], 260, 0.3, true); }
      break;
    case 'stealth':   // the Mantis: you see it when it strikes
      if (E.bossAttack >= 0 || E.sinceHit < 1.2 || E.exposedT > 0) { M.t = 0; if (M.hid) { M.hid = false; E.puppet.setTint([1, 1, 1]); } }
      else if (M.t > 2.5 && !M.hid) { M.hid = true; E.puppet.setTint([0.16, 0.2, 0.2]); G.fx.puff(E.pos, [0.3, 0.4, 0.3], 200, 0.5); }
      E.baseSpeed = B.speed * (M.hid ? 1.5 : 1) * (E.enraged ? 1.15 : 1);
      break;
    case 'storm':   // Thunderhead: it never stops raining on you
      if (M.t > (E.enraged ? 2.6 : 4)) { M.t = 0; for (const T of players(G)) G.hazards.marker(ground(E, T.pos), E.attackDamage * 0.7, 190, 1.0, [1, 0.9, 0.4]); }
      break;
    case 'devour':
      if (M.grown) E.puppet.baseScale = E.bodyScale * (1 + M.grown * 0.05);
      break;
    default: break;
  }
}

// what sign a hit gets, and nothing else (a guest's own shots: what they do is the host's to say)
export function markX(E, dir, role) { const m = E.boss.mech, M = E.mx || {}; if (m === 'gate') { if (role && role.startsWith('Plate') && !(M.plates <= 0)) E.hitMark = 'shield'; } else if (m === 'hollow') hollowHit(E, 0, dir, role); else if (m === 'toad') toadHit(E, 0, dir, role); else if (m === 'stag') stagHit(E, 0, dir, role); else if (m === 'lamp') lampHit(E, 0, dir, role); else if (m === 'gaffer') gafferHit(E, 0, dir, role); else if (m === 'mole') moleHit(E, 0, dir, role); else if (m === 'gilt') giltHit(E, 0, dir, role);  else if (m === 'captain') captainHit(E, 0, dir, role); else if (m === 'siren') sirenHit(E, 0, dir, role); else if (m === 'headless') knightHit(E, 0, dir, role); else if (m === 'tallow') tallowHit(E, 0, dir, role);  else if (m === 'granny') grannyHit(E, 0, dir, role); else if (m === 'skarn') skarnHit(E, 0, dir, role); else if (m === 'worm') wormHit(E, 0, dir, role); }
// ------------------------------------------------------------------ what a hit does to it
export function hitX(E, dmg, fromDir, headshot, role = null) {
  const B = E.boss, G = E.game, M = E.mx || {};
  switch (B.mech) {
    case 'gate': return gateHit(E, dmg, fromDir, role);
    case 'hollow': return hollowHit(E, dmg, fromDir, role);
    case 'toad': return toadHit(E, dmg, fromDir, role);
    case 'stag': return stagHit(E, dmg, fromDir, role);
    case 'lamp': return lampHit(E, dmg, fromDir, role);
    case 'gaffer': return gafferHit(E, dmg, fromDir, role);
    case 'mole': return moleHit(E, dmg, fromDir, role);
    case 'gilt': return giltHit(E, dmg, fromDir, role);
    case 'granny': return grannyHit(E, dmg, fromDir, role);
     case 'captain': return captainHit(E, dmg, fromDir, role); case 'siren': return sirenHit(E, dmg, fromDir, role); case 'headless': return knightHit(E, dmg, fromDir, role); case 'tallow': return tallowHit(E, dmg, fromDir, role); 
    case 'skarn': return skarnHit(E, dmg, fromDir, role);
    case 'worm': return wormHit(E, dmg, fromDir, role);
    case 'front': {   // Old Ironhide: iron plate all over. Make it miss a charge and it stands winded; what you put into it then
      // cracks the plates off one by one, and every plate gone lets more through for good
      E.mx = M; if (M.plates === undefined) M.plates = 4;
      const left = M.plates / 4, open = E.exposedT > 0;
      if (open) {
        M.chip = (M.chip || 0) + dmg;
        if (M.plates > 0 && M.chip > E.maxHealth * 0.06) { M.chip = 0; M.plates--; const at = E.puppet.shed ? E.puppet.shed(M.plates) : null; if (at) { G.fx.withSap(E.sap, () => G.fx.gibs(at, E.bodyColor, E.bodyScale, 8)); } say(E, M.plates ? `A PLATE CRACKS OFF  -  ${M.plates} LEFT` : 'THE LAST PLATE IS GONE', [1, 0.8, 0.4]); G.audio.playAt('S_ShieldBreak', E.pos, 1, 0.8); G.fx.sparks(E.pos.clone().add(V3(0, E.half * 0.6, 0)), V3(0, 1, 0), [1, 0.7, 0.3], 30); }
        return dmg;
      }
      if (left > 0) E.hitMark = 'shield';
      return dmg * (0.2 + 0.8 * (1 - left));   // plated: a fifth gets through; each plate lost lets more in
    }
    case 'reflect':
      if (M.up > 0) { E.hitMark = 'shield'; if (!(E.xSay > G.time)) { E.xSay = G.time + 0.25; const P = G.player; if (!P.dead) P.receiveDamage(Math.min(P.maxHealth * 0.12, 6 + dmg * 0.02), E, false); } return 0; }
      return dmg;
    case 'stealth': return M.hid ? dmg * 0.5 : dmg;
    default: return dmg;
  }
}

// ------------------------------------------------------------------ when it dies
export function deathX(E) {
  const G = E.game, B = E.boss;
  if (B.mech === 'split' && (E.gen || 0) < 2) {   // King Ooze: cut it and there are two
    for (const s of [-1, 1]) {
      const at = G.findFreeLocationNear(E.pos, 150, 500) || E.pos.clone();
      const K = G.spawnEnemy(B.minion, at.clone().add(V3(0, 120, 0)), false, E.bossIndex, Math.pow(0.66, (E.gen || 0) + 1), 0.4 * Math.pow(0.55, E.gen || 0), 0, false);
      K.gen = (E.gen || 0) + 1; K.noLoot = true; K.splitRoot = E.splitRoot || E; K.introDone = true; K.splitRoot.splitMax = (K.splitRoot.splitMax || 0) + K.maxHealth;   // a piece of the same King: no new entrance, one shared health bar K.money = Math.round(E.money * 0.2); K.emerge = 0.6; K.launch(V3(s * 500, 600, frandRange(-300, 300)));
      // the pieces leap and leave pools, but only the whole of it throws rings; and they do not all move at once
      const AT = ['Charge', 'Slam', 'Volley', 'Summon', 'Leap', 'Teleport', 'Ring', 'Barrage', 'Sweep', 'Hook', 'Pools', 'NailWall', 'Ambush', 'Dive'].concat(X_ATTACKS);   // the order enemies.js keeps them in
      K.attackMask = K.attackMask.filter((i) => !['Ring', 'Nova'].includes(AT[i])); if (!K.attackMask.length) K.attackMask = [AT.indexOf('Leap')]; K.bossTimer = 1.4 + Math.random() * 2.6 + (s > 0 ? 1 : 0);
    }
    if ((G.splitSaid || 0) <= (E.gen || 0)) { G.splitSaid = (E.gen || 0) + 1; G.banner((E.gen || 0) === 0 ? 'IT COMES APART' : 'AND AGAIN', lin(0.4, 1, 0.7), 2); }   // once for each time it splits, not once a piece
    E.noLoot = true;   // it came apart: the loot waits for the last piece
  }
}

// ------------------------------------------------------------------ the moves that are theirs alone. Returns true while it handles the attack.
export function attackX(E, name, dt, C) {
  const G = E.game, { Pl, To, dist, feet, done } = C, dmg = E.attackDamage, Rm = room(E), M = E.mx || (E.mx = { t: 0, n: 0 });
  if (OWN_MOVES.includes(name)) return ownAttack(E, name, dt, C);
  if (SIG_MOVES.includes(name)) return sigAttack(E, name, dt, C);   // each boss's own (boss_sig.js)
  switch (name) {
    case 'Nova': {   // plants itself and throws out rings one after another, fast and slow by turns: jump each
      E.stop(); const n = 2 + (E.phase || 1), col = colOf(E);
      if (E.bossStep === 0) { E.windup = Math.min(1, E.bossT / 0.8); if (E.bossT > 0.8) { E.bossStep = 1; E.bossT = 0; E.novaN = 0; } return true; }
      E.windup = 0.5;
      if (E.novaN < n && E.bossT > E.novaN * 0.9) { E.novaN++; G.hazards.ring(ground(E, E.pos), dmg * 0.55, E.novaN % 2 ? 900 : 1350, Rm.r * 1.6, col); G.shakeAt(E.pos, 500); G.audio.playAt('S_Stomp', E.pos, 1, 0.8 + E.novaN * 0.08); E.lungeT = 0.2; }
      if (E.novaN >= n && E.bossT > n * 0.9 + 0.4) done();
      return true; }
    case 'Chase': {   // a mark that dogs your steps and then goes off where you stand: take it somewhere you do not need
      E.stop(); E.windup = 0.6; const col = colOf(E), steps = 5 + (E.phase || 1);
      if (E.bossStep === 0) { E.bossStep = 1; E.chaseEnd = 0; say(E, 'MARKED', col); G.audio.playAt('S_Screech', E.pos, 0.8, 1.2); }
      if (E.bossStep <= steps && E.bossT > E.bossStep * 0.45) { E.bossStep++; for (const T of players(G)) G.hazards.marker(ground(E, T.pos), dmg * 0.6, 200, 0.75, col); }
      if (E.bossStep > steps && !E.chaseEnd) { E.chaseEnd = 1; for (const T of players(G)) { const at = ground(E, lead(T, 0.4)); G.hazards.marker(at, dmg * 1.3, 480, 1.1, col); (E.pq = E.pq || []).push({ at, t: 1.1 }); } }
      if (E.bossT > 0.45 * (steps + 1) + 1.3) done();
      return true; }
    case 'Cross': {   // lines of fire through it, the long way and the wide way; then the diagonals. Stand in a quarter between
      E.stop(); E.windup = 1; const col = colOf(E), last = (E.phase || 1) >= 3;
      const line = (ang) => { for (let r = 280; r < Rm.r * 1.6; r += 420) for (const sg of [-1, 1]) { const p = V3(E.pos.x + Math.cos(ang) * r * sg, 0, E.pos.z + Math.sin(ang) * r * sg); if (Math.abs(p.x - Rm.c.x) < Rm.hx && Math.abs(p.z - Rm.c.z) < Rm.hz) G.hazards.marker(ground(E, p), dmg * 0.9, 215, 1.2, col); } };
      if (E.bossStep === 0 && E.bossT > 0.5) { E.bossStep = 1; E.crossA = Math.atan2(To.z, To.x); line(E.crossA); line(E.crossA + Math.PI / 2); G.audio.playAt('S_Screech', E.pos, 0.9, 0.7); }
      if (E.bossStep === 1 && E.bossT > 1.9) { E.bossStep = 2; line(E.crossA + Math.PI / 4); line(E.crossA - Math.PI / 4); }
      if (E.bossStep === 2 && last && E.bossT > 3.3) { E.bossStep = 3; line(E.crossA + Math.PI / 8); line(E.crossA + Math.PI * 5 / 8); }
      if (E.bossT > (last ? 4.7 : 3.3)) done();
      return true; }
    case 'Rain': {   // it comes down on where you are going, and round it, again and again, while the thing walks at you
      E.windup = 0.4; if (E.anchored) E.stop(); else E.moveToward(flat(To), 0.55); const col = colOf(E), n = 4 + (E.phase || 1) * 2;
      if (E.bossStep < n && E.bossT > E.bossStep * 0.55) { E.bossStep++; for (const T of players(G)) { const c = lead(T, 0.5); G.hazards.marker(ground(E, c), dmg * 0.8, 240, 1.0, col); const a0 = Math.random() * 6.283; for (let i = 0; i < 3; i++) { const a = a0 + i * 2.094; G.hazards.marker(ground(E, V3(c.x + Math.cos(a) * 520, 0, c.z + Math.sin(a) * 520)), dmg * 0.8, 200, 1.25, col); } } }
      if (E.bossStep >= n && E.bossT > n * 0.55 + 1) done();
      return true; }
    case 'Spin': {   // Carapace: pulls everything in and goes across the room like a thrown stone, three times
      if (E.bossStep === 0) { E.windup = 1; E.stop(); if (E.bossT > 0.9) { E.bossStep = 1; E.bossT = 0; E.spinN = 0; E.chargeDir = flat(To); G.audio.playAt('S_Stomp', E.pos, 1, 1.3); } return true; }
      E.moveToward(E.chargeDir, 1); E.bossMoveOverride = 1700; E.windup = 0.6;
      for (const T of players(G)) if (T.pos.distanceTo(E.pos) < 150 + 70 * E.bodyScale && !(T.spinHit > G.time)) { T.spinHit = G.time + 0.8; T.receiveDamage(dmg * 1.1, E, true); T.applyKnockback(E.chargeDir.clone().multiplyScalar(1200).add(V3(0, 450, 0))); }
      const off = E.pos.clone().sub(Rm.c); off.y = 0;
      if (E.bossT > 1.5 || (E.bossT > 0.25 && off.length() > Rm.r && off.dot(E.chargeDir) > 0)) {
        E.spinN++; E.bossT = 0; G.shakeAt(E.pos, 500); G.fx.dust(E.feet(), lin(0.4, 0.5, 0.55), 220); G.audio.playAt('S_Stomp', E.pos, 1, 1);
        if (E.spinN >= (E.enraged ? 4 : 3)) done(); else E.chargeDir = flat(Pl.clone().sub(E.pos));
      }
      return true; }
    case 'Erupt': {   // the great worm: down into the floor, and the ground churns toward you as it comes; where it stops
      //                  the ground is marked, and it bursts up through that. Enraged, twice running
      const col = lin(0.9, 0.5, 0.2);
      if (E.bossStep === 0) { E.windup = 1; E.stop(); if (E.bossT > 0.7) { E.bossStep = 1; E.bossT = 0; E.dive(); E.collides = false; } return true; }
      if (E.bossStep === 1) { E.stop(); E.diveK = Math.min(1, E.bossT / 0.6); if (E.bossT > 0.6) { E.bossStep = 2; E.bossT = 0; E.diveK = 1; } return true; }
      if (E.bossStep === 2) {   // under the floor, after you: you can see it come
        const d2 = Math.hypot(Pl.x - E.pos.x, Pl.z - E.pos.z);
        if (d2 > 150 && E.bossT < 1.7) { dig(E, G.flowDirection(E.pos, false, true), 1500); E.tunnelFx(dt, 2.5); return true; }
        E.stop(); E.bossStep = 3; E.bossT = 0; E.eruptAt = ground(E, E.pos); G.hazards.marker(E.eruptAt, dmg * 1.5, 400, 1.3, col); G.audio.playAt('S_Stomp', E.pos, 1, 0.6);
        return true;
      }
      if (E.bossStep === 3) { E.stop(); if (E.bossT > 1.3) { E.comeUp(0, 0, 0.5); E.bossStep = 4; E.bossT = 0; E.stayT = 0; G.hazards.marker(E.eruptAt, dmg * 0.8, 420, 0.12, col); G.shakeAt(E.pos, 800); G.fx.dust(E.eruptAt, lin(0.4, 0.3, 0.2), 320); } return true; }
      E.stop();
      if (E.bossT > 0.7) { E.eruptN = (E.eruptN || 0) + 1; if (E.enraged && E.eruptN < 2) { E.bossStep = 0; E.bossT = 0.5; } else { E.eruptN = 0; E.exposedT = 2.6; say(E, 'OUT OF THE GROUND'); done(); } }
      return true; }
    case 'Burrow': {   // the great worm moves: down, a line of churned ground going round you, the ground cracks, and up
      const col = lin(0.9, 0.5, 0.2);
      if (E.bossStep === 0) {
        E.windup = Math.min(1, E.bossT / 0.4); E.stop();
        if (E.bossT > 0.4) { E.bossStep = 1; E.bossT = 0; E.dive(); E.collides = false; const a = Math.random() * 6.283; E.digTo = G.findFreeLocationNear(V3(Pl.x + Math.cos(a) * 800, Pl.y, Pl.z + Math.sin(a) * 800), 0, 400) || G.findFreeLocationNear(Pl, 600, 1000) || E.pos.clone(); }
        return true; }
      if (E.bossStep === 1) { E.stop(); E.diveK = Math.min(1, E.bossT / 0.6); if (E.bossT > 0.6) { E.bossStep = 2; E.bossT = 0; E.diveK = 1; } return true; }
      if (E.bossStep === 2) {
        const dx = E.digTo.x - E.pos.x, dz = E.digTo.z - E.pos.z, d = Math.hypot(dx, dz), far = Math.hypot(Pl.x - E.pos.x, Pl.z - E.pos.z) > 1300;
        // far off, it follows the walking grid round whatever is in the way; near, straight to its spot
        if (d > 80 && E.bossT < 3.5) { dig(E, far ? G.flowDirection(E.pos, false, true) : V3(dx / d, 0, dz / d), 1800); E.tunnelFx(dt, 2.5); return true; }
        E.stop(); E.bossStep = 3; E.bossT = 0; G.fx.dust(ground(E, E.pos), lin(...col), 240); G.hazards.marker(ground(E, E.pos), dmg * 0.6, 260, 0.6, col); G.audio.playAt('S_Stomp', E.pos, 1, 0.7);
        return true;
      }
      if (E.bossStep === 3) { E.stop(); if (E.bossT > 0.6) { E.comeUp(0, 0, 0.6); E.bossStep = 4; E.bossT = 0; E.stayT = 0; G.shakeAt(E.pos, 600); } return true; }
      E.stop(); if (E.bossT > 0.6) { E.bossTimer = Math.min(E.bossTimer, 1.2); done(); }
      return true; }
    case 'Lash': {   // the great worm stays in its hole and drives its roots through the floor at you: a line of them bursting up
      //              one after another from it to past you (enraged, three lines). Step out of the line
      E.stop(); const col = colOf(E);
      if (E.bossStep === 0) {
        E.windup = Math.min(1, E.bossT / 0.7);
        if (E.bossT > 0.7) {
          E.bossStep = 1; E.windup = 0; E.lungeT = 0.35; G.audio.playAt('S_BossRoar', E.pos, 0.9, 1.15); G.shakeAt(E.pos, 500);
          const d0 = flat(To), L = Math.min(2800, Math.max(1000, Math.hypot(To.x, To.z) + 600));
          for (const a of E.enraged ? [-0.3, 0, 0.3] : [0]) {
            const d = V3(d0.x * Math.cos(a) - d0.z * Math.sin(a), 0, d0.x * Math.sin(a) + d0.z * Math.cos(a));
            for (let r = 240, i = 0; r < L; r += 200, i++) { const p = E.pos.clone().addScaledVector(d, r); if (Math.abs(p.x - Rm.c.x) > Rm.hx + 200 || Math.abs(p.z - Rm.c.z) > Rm.hz + 200) break; G.hazards.marker(ground(E, p), dmg * 0.8, 140, 0.5 + i * 0.07, col); }
          }
        }
        return true; }
      if (E.bossT > 2.4) done();
      return true; }
    case 'Storm': {   // Thunderhead: the whole floor, twice
      E.windup = 1; E.stop();
      const waves = E.enraged ? 3 : 2;
      if (E.bossStep < waves && E.bossT > 0.5 + E.bossStep * 1.5) {
        for (let i = 0; i < 11; i++) { const a = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random()) * Rm.r; G.hazards.marker(ground(E, V3(Rm.c.x + Math.cos(a) * r, 0, Rm.c.z + Math.sin(a) * r)), dmg * 0.9, 250, 1.4, [1, 0.9, 0.4]); }
        E.bossStep++; G.audio.playAt('S_Screech', E.pos, 0.8, 0.6);
      }
      if (E.bossStep >= waves && E.bossT > 0.5 + waves * 1.5) done();
      return true; }
    case 'Vent': {   // the Furnace: it has to let the heat out, and then it is soft
      E.windup = 1; E.stop();
      if (E.bossStep === 0 && E.bossT > 1.0) {
        E.bossStep = 1; G.banner('IT VENTS', lin(1, 0.5, 0.15), 2);
        for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2, at = ground(E, V3(E.pos.x + Math.cos(a) * 520, E.pos.y, E.pos.z + Math.sin(a) * 520)); G.hazards.fire(at, dmg * 0.5, 210, 7); }
        G.shakeAt(E.pos, 700); G.audio.playAt('S_BossRoar', E.pos, 1, 0.9);
      }
      if (E.bossT > 1.6) { E.exposedT = 4; E.puppet.setTint([1.3, 1.0, 0.6]); say(E, 'COOLING  -  HIT IT NOW'); done(); }
      return true; }
    case 'Vortex': {   // the Unblinking: it looks at you and you come to it
      E.windup = 1; E.stop();
      if (E.bossStep === 0) { E.bossStep = 1; G.banner('DO NOT LET IT PULL YOU IN', lin(0.8, 0.5, 1), 2.4); G.hazards.fire(feet, dmg * 0.9, 430, 4.2, lin(0.7, 0.3, 1)); G.audio.playAt('S_Screech', E.pos, 1, 0.5); E.vN = 0; }
      const P = G.player; if (!P.dead) { const d = E.pos.clone().sub(P.pos); d.y = 0; const L = d.length(); if (L > 200 && L < 3200) { d.normalize(); P.vel.x += d.x * 2300 * dt; P.vel.z += d.z * 2300 * dt; } }
      if (E.bossT > 1 + E.vN * 1.1 && E.vN < 3) { E.vN++; for (const T of players(G)) G.hazards.marker(ground(E, T.pos), dmg * 0.55, 220, 0.8, [0.8, 0.5, 1]); }
      if (E.bossT > 4.2) done();
      return true; }
    case 'Tide': {   // Grandfather Toad: the floor goes under; the four slabs do not
      E.stop();
      if (E.bossStep === 0) { E.bossStep = 1; E.windup = 1; G.banner('THE MIRE RISES  -  GET ON A SLAB', lin(0.5, 1, 0.3), 3); G.audio.playAt('S_BossRoar', E.pos, 1, 0.5); for (const p of Rm.pl) G.fx.ring(V3(p[0], 96, p[1]), 380, [0.6, 1, 0.5], 0.8); if (G.descent) { G.descent.zone(Rm.c.x, Rm.c.z, Rm.r + 1600, 0x1e4a1a, 6, 0.3, 3); for (const p of Rm.pl) G.descent.zone(p[0], p[1], 330, 0xc8ffb0, 94, 0.5, 8); } }
      if (E.bossStep === 1 && E.bossT > 3) { E.bossStep = 2; E.windup = 0; if (G.descent) G.descent.zone(Rm.c.x, Rm.c.z, Rm.r + 1600, 0x1e4a1a, 50, 0.7, 5); G.audio.playAt('S_Stomp', E.pos, 1, 0.5); }
      if (E.bossStep === 2) { E.tideT = (E.tideT || 0) - dt; if (E.tideT <= 0) { E.tideT = 0.5; for (const P of players(G)) if (P.pos.y - 90 < 55) P.receiveDamage(dmg * 0.3, E, false); } }
      if (E.bossT > 8) done();
      return true; }
    case 'Strafe': {   // the Bone Dragon: a line of fire through where you stand, then another across it
      E.windup = 1; E.stop();
      const n = E.enraged ? 3 : 2;
      if (E.bossStep < n && E.bossT > 0.4 + E.bossStep * 1.3) {
        const d = flat(To), a = E.bossStep * 1.2 - 0.3, dir = V3(d.x * Math.cos(a) - d.z * Math.sin(a), 0, d.x * Math.sin(a) + d.z * Math.cos(a)), base = Pl.clone().addScaledVector(dir, -900);
        (E.lines = E.lines || []).push({ t: 1.1, pts: [...Array(8).keys()].map((i) => ground(E, base.clone().addScaledVector(dir, i * 260))) });
        for (const p of E.lines[E.lines.length - 1].pts) G.hazards.marker(p, dmg * 0.8, 170, 1.1, lin(0.35, 0.85, 1));
        E.bossStep++; G.audio.playAt('S_Screech', E.pos, 1, 0.8);
      }
      if (E.lines) { for (const L of E.lines) { L.t -= dt; if (L.t <= 0 && !L.lit) { L.lit = true; for (const p of L.pts) G.hazards.fire(p, dmg * 0.45, 170, 6, lin(0.35, 0.85, 1)); } } }
      if (E.bossStep >= n && E.bossT > 0.6 + n * 1.3 + 1.2) { E.lines = null; done(); }
      return true; }
    case 'Devour': {   // the Devourer: it calls food, and whatever you leave alive it eats
      E.windup = 1; E.stop();
      if (E.bossStep === 0 && E.bossT > 0.8) { E.bossStep = 1; E.meal = kids(E, 'Grub', E.enraged ? 7 : 5, 300, 800, 0.7); G.banner('KILL THEM BEFORE IT FEEDS', lin(1, 0.4, 0.5), 2.6); G.fx.dust(feet, lin(0.6, 0.25, 0.3), 260); E.windup = 0; }
      if (E.bossStep === 1) {
        E.windup = 0;
        if (E.bossT > 6.5) {
          let ate = 0; for (const K of E.meal || []) if (!K.dead) { ate++; G.fx.flash(K.pos, [1, 0.3, 0.4], 120, 0.3, true); K.noLoot = true; K.money = 0; K.takeHit(1e9, K.pos, V3(0, 1, 0), false); }
          if (ate) { E.health = Math.min(E.maxHealth, E.health + E.maxHealth * 0.04 * ate); M.grown = Math.min(8, (M.grown || 0) + ate); E.attackDamage *= 1 + 0.03 * ate; say(E, `FED  x${ate}`, [1, 0.4, 0.5]); G.audio.playAt('S_Gib', E.pos, 1.2, 0.6); } else { E.exposedT = 3; say(E, 'STARVED'); }
          done();
        } else if (E.bossT > 1.2 && (E.meal || []).every((K) => K.dead)) { E.exposedT = 3; say(E, 'STARVED'); done(); }
      }
      return true; }
    case 'Eclipse': {   // the Nameless: the light goes, all but one piece of it
      E.windup = 1; E.stop();
      if (E.bossStep === 0) {
        E.bossStep = 1; const a = Math.random() * Math.PI * 2, r = Rm.r * 0.5; E.safe = ground(E, V3(Rm.c.x + Math.cos(a) * r, 0, Rm.c.z + Math.sin(a) * r));
        G.banner('STAND IN THE LIGHT', lin(1, 1, 0.85), 3); if (G.descent) { G.descent.zone(E.safe.x, E.safe.z, 470, 0xfff0c0, E.safe.y + 6, 0.55, 4.3); G.descent.zone(E.safe.x, E.safe.z, 500, 0xffffff, E.safe.y + 4, 0.35, 4.3); } G.audio.playAt('S_BossRoar', E.pos, 1, 0.45);
      }
      if (E.bossStep === 1 && E.bossT > 4.2) {
        E.bossStep = 2; G.hud.hurtWhite = 0.5; G.shakeAt(E.pos, 1200);
        for (const P of players(G)) if (Math.hypot(P.pos.x - E.safe.x, P.pos.z - E.safe.z) > 480) P.receiveDamage(Math.max(dmg * 1.6, (P.maxHealth || 150) * 0.5), E, false);
      }
      if (E.bossT > 5) done();
      return true; }
    default: return false;
  }
}

// Things that stand where they are put: egg sacs that hatch, tentacles that come down on whoever is near.
export function thinkTotem(E, dt) {
  const G = E.game, D = E.def;
  E.stop(); E.tt = (E.tt || 0) + dt;
  if (D.hatch) {
    if (E.tt > D.hatch) { const d = defOf(D.hatchArt); for (let i = 0; i < (D.hatchN || 3); i++) { const at = G.findFreeLocationNear(E.pos, 60, 260); if (at && d >= 0) { const K = G.spawnEnemy(d, at.add(V3(0, 80, 0)), false, -1, 1, 0.7, 0, false); if (K) { K.noLoot = true; } } } G.fx.puff(E.pos, [0.8, 0.9, 0.5], 160, 0.5); G.audio.playAt('S_Gib', E.pos, 0.9, 1.4); E.noLoot = true; E.money = 0; E.takeHit(1e9, E.pos, V3(0, 1, 0), false); }
    else E.windup = E.tt > D.hatch - 1.5 ? 1 : 0;
    return;
  }
  E.attackCd -= dt;
  if (E.slamT > 0) { E.slamT -= dt; E.windup = 1; if (E.slamT <= 0) { E.lungeT = 0.3; E.windup = 0; } return; }
  if (E.attackCd <= 0) for (const T of players(G)) if (Math.hypot(T.pos.x - E.pos.x, T.pos.z - E.pos.z) < D.range) { E.attackCd = D.cd; E.slamT = 0.9; G.hazards.marker(ground(E, T.pos), E.attackDamage, 230, 0.9, lin(0.7, 0.4, 0.9)); break; }
}
