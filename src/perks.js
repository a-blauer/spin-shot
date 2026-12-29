// (NOTES 568) Legendary perks. Five psiloshards turn a gun into its legendary version: LEGEND_DMG times the damage (data.js), and
// one of three perks made for that gun. The other two can be had later for a psiloshard each time you change it.
//
// A perk is a second set of the hooks a gun's special has (signatures.js), laid over it by `withPerk`: what the special does it
// does first, then the perk; what multiplies is multiplied. It never needs the special: a gun can be legendary before it is
// evolved. Hooks get the same things as a special's, except that the state they are handed is the perk's own (g.pk).
//   shot after post kill reload tick pre crit critAdd rate spread hurt pierceGain pMake pHit pTick pWall pEnd   as in signatures.js
//   magAdd   rounds on top of the magazine      stats   { stat: amount } while the gun is in your hands
//   speed()  how much faster you run             reach   how much farther a spray goes      rangeK   how far its pellets go
//   recoil   what is left of the kick            ricAdd()  more bounces                       chainEnd()  the last one lightning got to
//   caught() a boomerang back in the hand        pBounce() a thrown thing off a wall          rollAdd, homeK, pressK   what those guns ask
import { V3, clamp, GOLD, near, later, dist, camDir } from './sigkit.js';
import { Meta } from './meta.js';

const T = (p) => p.game.time;
const M = 100;   // a metre
const flat = (v) => Math.hypot(v.x, v.z);
const moving = (p) => flat(p.vel) > 300;
const firing = (p) => T(p) - (p.lastShotAt || -9) < 0.35;
const mid = (E) => E.pos.clone().add(V3(0, 20, 0));
// the nearest n to a place, but for those in `skip`
const closest = (p, at, r, n, ...skip) => near(p.game, at, r).filter((E) => !skip.includes(E) && !E.burrowed).sort((a, b) => a.pos.distanceToSquared(at) - b.pos.distanceToSquared(at)).slice(0, n);
// a share of a hit that has all your bonuses in it already, to someone else
const share = (p, E, dmg, from, col = [1, 0.8, 0.42]) => { if (!E || E.dead || !(dmg > 0)) return; p.flatNow = true; p.dealDamage(E, dmg, mid(E), E.pos.clone().sub(from).normalize(), false, 0, true, 0, 0, 0, 0, col); };
// ... and to everyone round a place: all of it in the middle, a bit over half at the edge
const spill = (p, at, R, dmg, skip, col) => { for (const E of near(p.game, at, R + 30, skip)) share(p, E, dmg * (1 - 0.45 * clamp(E.pos.distanceTo(at) / R, 0, 1)), at, col); };
const boom = (p, at, R, dmg, skip, col, soft = false) => { const G = p.game; G.fx.explosion(at, R * 0.8, col, soft); G.audio.playAt('S_Explosion', at, soft ? 0.3 : 0.5, soft ? 0.8 : 1.15, 0.1); G.blastAt && G.blastAt(at, R); spill(p, at, R, dmg, skip, col); };
const once = (C, k) => (C[k] ? false : (C[k] = true));
const big = (E) => E.isBoss || E.champion;
// every so often at most, for an effect on one enemy
const due = (p, E, k, gap) => { const t = T(p); if (t < (E[k] || 0)) return false; E[k] = t + gap; return true; };
// a count on one enemy that is forgotten after a while
const stack = (p, E, k, top, secs) => { const t = T(p), q = E[k] && E[k].t > t ? E[k] : (E[k] = { n: 0, t: 0 }); q.n = Math.min(top, q.n + 1); q.t = t + secs; return q.n; };
const stacks = (p, E, k) => (E[k] && E[k].t > T(p) ? E[k].n : 0);
const shove = (E, dir, v, up = 160) => { if (dir && !E.isBoss && !E.anchored) { const q = E.champion ? 0.4 : E.elite ? 0.6 : 1; E.applyKnock(V3(dir.x * v * q, up * q, dir.z * v * q)); } };
const dull = (p, E, amt, secs) => { E.dullK = amt; E.dullT = T(p) + secs; };   // it hits you for less (player.receiveDamage)
// a thing that flies back to your hand. hit: what it does to those on its way
const BACK = {
  pTick(p, P, dt) {
    const to = p.eye().add(V3(0, -34, 0)).sub(P.pos), d = to.length(), v = 1500 + 2600 * Math.min(1, P.age * 1.6); if (d < 90 + v * dt || P.age > 2.5) { if (P.age <= 2.5 && P.got) P.got(); p.game.projectiles.kill(P); return true; }
    to.divideScalar(d); P.vel.copy(to).multiplyScalar(v); P.pos.addScaledVector(P.vel, dt); P.group.quaternion.setFromUnitVectors(V3(0, 0, -1), to); if (P.wheel) P.wheel.rotation.x -= 25 * dt;
    if (P.cutD > 0) for (const E of p.game.enemies) if (!E.dead && !E.burrowed && !E.emerging && !P.hit.has(E) && E.pos.distanceTo(P.pos) < 62 + E.radius) { P.hit.add(E); share(p, E, P.cutD, P.pos, [0.86, 0.93, 1]); p.game.fx.sparks(P.pos.clone(), V3(0, 1, 0), [0.9, 0.95, 1], 3); }
    return true;
  },
};
const flyBack = (p, P0, at, o = {}) => { const P = p.game.projectiles.spawn(Object.assign({ kind: P0.kind, pos: at.clone(), vel: V3(0, 1, 0), damage: 0, splash: 0, sx: { sig: BACK }, pierce: 99, life: 4, radius: P0.radius, color: P0.color, procCoef: 0, soft: true, child: 1, quiet: 1 }, o)); return P; };

// ------------------------------------------------------------------------------------------------ three for each gun
// sign: the colour and one or two pictures (perk_signs.js)
export const PERKS = {
  // ---------------------------------------------------------------- pistols
  'Saloon Six': [
    { name: 'From the Hip', text: 'Fires 60% faster while you’re not aiming.', sign: ['gun', 'gun', 'rapid'], rate: (p) => (p.aiming ? 1 : 1.6) },
    { name: 'Magnum Rounds', text: 'Each hit explodes for 40% of its damage within 2.5 m.', sign: ['dmg', 'round', 'boom'],
      post(p, E, C, k, h) { if (once(C, 'pkA')) boom(p, h.at.clone(), 2.5 * M, h.dealt * 0.4, E, [1, 0.62, 0.25], true); } },
    { name: 'One More', text: 'If the 6th bullet kills an enemy, you get it back, up to 3 times per magazine.', sign: ['crit', 'skull', 'round'],
      kill(p, E, C, k) { if (C.pkB || C.S.ammo > 0 || (k.n || 0) >= 3) return; C.pkB = true; k.n = (k.n || 0) + 1; C.S.ammo = 1; p.play('S_Switch', 0.6, 1.5); }, reload(p, S, W, k) { k.n = 0; } },
  ],
  Copperhead: [
    { name: 'Strong Venom', text: 'Each hit poisons for another 40% of its damage over 3 seconds. The poison stacks.', sign: ['poison', 'drop', 'burst'], venomK: 2,
      post(p, E, C, k, h) { if (h.killed) return; if (!C.sig.aff) E.applyBleed(h.dealt * 0.4, false, 1);   /* with the special on it is one stronger dose, not two: an enemy holds 40 at a time */ if (due(p, E, 'pkV', 0.4)) p.game.fx.puff(h.at, [0.5, 0.95, 0.25], 34, 0.45); } },
    { name: 'Corrosive Venom', text: 'Enemies you hit take 20% more damage from everything for 4 seconds.', sign: ['poison', 'drop', 'target'],
      post(p, E, C, k, h) { if (h.killed) return; E.expose(0.2, 4); if (due(p, E, 'pkV', 0.5)) p.game.fx.puff(h.at, [0.75, 0.9, 0.2], 30, 0.5, V3(0, 60, 0)); } },
    { name: 'Numbing Venom', text: 'Enemies you hit move 35% slower and deal 30% less damage to you for 3 seconds.', sign: ['poison', 'drop', 'slow'],
      post(p, E, C, k, h) { if (h.killed) return; E.applySlow(0.35, 3); dull(p, E, 0.3, 3); if (due(p, E, 'pkV', 0.5)) p.game.fx.puff(h.at, [0.35, 0.8, 0.55], 30, 0.5); } },
  ],
  Sidewinders: [
    { name: 'Full Auto', text: 'Hold the trigger to keep firing, 40% faster.', sign: ['gun', 'rapid'], stats: { FullAuto: 1 }, rate: () => 1.4 },
    { name: 'Bank Shots', text: 'Bullets that miss bounce off the wall to the closest enemy for 75% damage.', sign: ['dmg', 'bounce', 'target'], stats: { BankShot: 1 } },
    { name: 'Blood Fangs', text: 'When both bullets hit the same enemy, you heal 1.5% of your max health.', sign: ['hp', 'twice', 'cross'],
      post(p, E, C, k, h) { if (C.pkE === E && once(C, 'pkH')) { p.combatHeal(p.maxHealth * 0.015); if (T(p) > (k.t || 0)) { k.t = T(p) + 0.3; p.game.fx.toward('leech', h.at.clone(), p.eye().add(V3(0, -50, 0))); } } C.pkE = E; } },
  ],
  // ---------------------------------------------------------------- rifles
  'Quarter Horse': [
    { name: 'Extra Bounce', text: 'Bullets bounce to 1 more enemy.', sign: ['dmg', 'bounce', 'twice'], ricAdd: () => 1 },
    { name: 'Kick', text: 'Hits knock enemies back and stun them for 0.4 seconds, once every 1.5 seconds per enemy.', sign: ['crit', 'boot', 'stun'],
      post(p, E, C, k, h) { if (h.killed || big(E) || !due(p, E, 'pkS', 1.5)) return; p.stun(E, 0.4); shove(E, h.dir, 420, 140); p.game.fx.sparks(h.at, V3(0, 1, 0), [1, 0.9, 0.6], 5); } },
    { name: 'Full Gallop', text: 'You run 15% faster with this gun out, and it deals 30% more damage while you’re moving.', sign: ['move', 'boot', 'burst'], speed: () => 1.15, pre: (p) => (moving(p) ? 1.3 : 1) },
  ],
  Lawman: [
    { name: 'Steady Hands', text: 'Headshots deal 35% more damage. 60% less spread and recoil.', sign: ['dmg', 'head', 'burst'], spread: () => 0.4, recoil: 0.4, pre: (p, E, C, k, head) => (head ? 1.35 : 1) },
    { name: 'Open Warrant', text: 'When an enemy you shot dies, the 3 closest enemies take 25% more damage from everything for 5 seconds.', sign: ['dmg', 'skull', 'target'],
      kill(p, E) { for (const O of closest(p, E.pos, 12 * M, 3, E)) { O.expose(0.25, 5); p.game.fx.tracer(mid(E), mid(O), GOLD, 3, 0.12); p.game.fx.flash(mid(O), GOLD, 60, 0.18, false); } } },
    { name: 'Backup', text: 'Every 6th bullet that hits also hits 2 enemies close to your target for 80% damage.', sign: ['gun', 'rounds', 'twice'],
      post(p, E, C, k, h) { if (!once(C, 'pkA')) return; k.n = (k.n || 0) + 1; if (k.n % 6) return; for (const O of closest(p, E.pos, 8 * M, 2, E)) { p.game.fx.tracer(h.at, mid(O), [1, 0.9, 0.6], 3, 0.08); share(p, O, h.dealt * 0.8 * (h.killed ? 1.5 : 1), h.at); } } },
  ],
  'Long Rider': [
    { name: 'Far Shot', text: '35% more damage to enemies more than 12 m away.', sign: ['dmg', 'far', 'burst'], pre: (p, E) => (dist(p, E) > 12 * M ? 1.35 : 1) },
    { name: 'Straight On', text: 'Bullets go through 2 more enemies and lose no damage on the way.', sign: ['dmg', 'pierce'], stats: { Pierce: 2 }, pierceGain: () => 0 },
    { name: 'Fresh Horse', text: 'Reloads 35% faster, and reloading makes you run 30% faster for 3 seconds.', sign: ['move', 'reload', 'boot'], stats: { ReloadSpeed: 0.35 }, reload(p, S, W, k) { k.t = T(p) + 3; }, speed: (p, S, W, k) => ((k.t || 0) > T(p) ? 1.3 : 1) },
  ],
  'Triple Crown': [
    { name: 'Finisher', text: 'If the first 2 bullets of a burst hit the same enemy, the 3rd one deals double damage to it.', sign: ['dmg', 'twice', 'burst'],
      shot(p, S, W, k, C) { if (!C.bstI) { k.E = null; k.n = 0; } }, pre: (p, E, C, k) => (C.bstI >= 2 && k.E === E && k.n >= 2 ? 2 : 1),
      post(p, E, C, k, h) { if (!once(C, 'pkA')) return; if (C.bstI >= 2 && k.E === E && k.n >= 2) p.game.fx.sparks(h.at, V3(0, 1, 0), GOLD, 7); if (k.E === E) k.n++; else if (!k.E) { k.E = E; k.n = 1; } } },
    { name: 'Tight Burst', text: 'Headshots deal 35% more damage. 70% less spread and recoil.', sign: ['dmg', 'head', 'target'], spread: () => 0.3, recoil: 0.35, pre: (p, E, C, k, head) => (head ? 1.35 : 1) },
    { name: 'Triple Mark', text: 'When all 3 bullets of a burst hit the same enemy, it takes 25% more damage from everything for 4 seconds.', sign: ['dmg', 'rounds', 'target'],
      shot(p, S, W, k, C) { if (!C.bstI) { k.E = null; k.n = 0; } },
      post(p, E, C, k, h) { if (!once(C, 'pkA')) return; if (!k.E) { k.E = E; k.n = 1; } else if (k.E === E && ++k.n >= 3 && !h.killed) { E.expose(0.25, 4); p.game.fx.flash(h.at, GOLD, 70, 0.16, false); } } },
  ],
  Surveyor: [
    { name: 'Second Head', text: 'Headshots bounce to another enemy’s head for 70% damage.', sign: ['dmg', 'head', 'bounce'],
      post(p, E, C, k, h) { if (!h.head || !once(C, 'pkA')) return; const O = closest(p, E.pos, 12 * M, 4, E).find((q) => p.game.phys.lineOfSight(E.pos, q.pos)); if (!O) return; const to = O.pos.clone(); to.y = O.headY ? O.headY() : to.y + 60; p.game.fx.tracer(h.at, to, [0.8, 0.95, 1], 4, 0.1); p.game.audio.playAt('S_Ricochet', to, 0.5, 1.2, 0.1); share(p, O, h.dealt * 0.7, h.at, [1, 0.3, 0.25]); } },
    { name: 'Quick Sights', text: 'Fires 35% faster.', sign: ['gun', 'rapid', 'far'], rate: () => 1.35 },
    { name: 'Range Flag', text: 'Headshots make the enemy take 25% more damage from everything for 5 seconds.', sign: ['dmg', 'head', 'target'],
      post(p, E, C, k, h) { if (h.head && !h.killed) { E.expose(0.25, 5); p.game.fx.flash(h.at, [1, 0.45, 0.3], 60, 0.15, false); } } },
  ],
  Mammoth: [
    { name: 'Double Load', text: 'Holds 4 bullets instead of 2.', sign: ['gun', 'rounds', 'twice'], magAdd: 2 },
    { name: 'Heavy Impact', text: 'Each shot explodes where it hits, for 30% damage within 3 m.', sign: ['dmg', 'round', 'boom'],
      post(p, E, C, k, h) { if (once(C, 'pkA')) boom(p, h.at.clone(), 3 * M, h.dealt * 0.3, E, [1, 0.7, 0.35]); } },
    { name: 'Trophies', text: 'Each elite, champion or boss you kill with it adds 6% damage until the level ends, up to +48%.', sign: ['dmg', 'crown', 'burst'],
      room: (p) => { const D = p.game.descent; return D ? D.seq + ':' + (D.level ? D.level.key : '') : ''; },
      kill(p, E, C, k) { if (!(E.elite || E.champion || E.isBoss) || E.pkTr) return; E.pkTr = 1; const r = this.room(p); if (k.r !== r) { k.r = r; k.n = 0; } k.n = Math.min(8, (k.n || 0) + 1); p.play('S_Coin', 0.5, 0.8); },
      shot(p, S, W, k, C) { if (k.n && k.r === this.room(p)) C.mult *= 1 + 0.06 * k.n; }, hud: (p, S, W, k) => (k.n ? [`TROPHIES  +${k.n * 6}%`, k.n >= 8 ? '#ffd23a' : '#ffb347'] : null) },
  ],
  Intervention: [
    { name: 'Exploding Rounds', text: 'Headshots explode for 35% of their damage within 4 m.', sign: ['dmg', 'head', 'boom'],
      post(p, E, C, k, h) { if (h.head && once(C, 'pkA')) boom(p, h.at.clone(), 4 * M, h.dealt * 0.35, E, [1, 0.55, 0.3]); } },
    { name: 'Quick Bolt', text: 'Fires 35% faster and reloads 40% faster.', sign: ['gun', 'rapid', 'reload'], rate: () => 1.35, stats: { ReloadSpeed: 0.4 } },
    { name: 'Marked Target', text: 'Enemies you hit take 30% more damage from everything for 6 seconds.', sign: ['dmg', 'target', 'burst'],
      post(p, E, C, k, h) { if (h.killed) return; E.expose(0.3, 6); p.game.fx.flash(h.at, [1, 0.4, 0.3], 70, 0.18, false); } },
  ],
  // ---------------------------------------------------------------- submachine guns
  Rustler: [
    { name: 'Sharp Eyes', text: '+12% crit chance and +25% crit damage.', sign: ['crit', 'crit', 'burst'], stats: { CritChance: 0.12, CritDamage: 0.25 } },
    { name: 'Sparks', text: 'Crits jump to 1 nearby enemy for 60% of their damage.', sign: ['shock', 'crit', 'bolt'],
      post(p, E, C, k, h) { if (!h.crit || !once(C, 'pkA')) return; const O = closest(p, E.pos, 6 * M, 1, E)[0]; if (!O) return; if (T(p) > (k.t || 0)) { k.t = T(p) + 0.07; p.game.fx.arc(h.at, mid(O), [1, 0.9, 0.45], 0.5); } share(p, O, h.dealt * 0.6, h.at, [1, 0.95, 0.5]); } },
    { name: 'Getaway', text: 'Each crit makes you run 3% faster for 3 seconds, up to 24%.', sign: ['move', 'crit', 'boot'],
      post(p, E, C, k, h) { if (h.crit) { k.n = Math.min(8, (k.t > T(p) ? k.n || 0 : 0) + 1); k.t = T(p) + 3; } }, speed: (p, S, W, k) => (k.t > T(p) ? 1 + 0.03 * k.n : 1) },
  ],
  Chatterbox: [
    { name: 'Big Drum', text: 'Holds 60 more bullets and deals 15% more damage.', sign: ['gun', 'rounds', 'burst'], magAdd: 60, pre: () => 1.15 },
    { name: 'Suppressing Fire', text: 'Enemies you hit move 25% slower and deal 30% less damage to you for 2 seconds.', sign: ['blue', 'rounds', 'slow'],
      post(p, E, C, k, h) { if (h.killed) return; E.applySlow(0.25, 2); dull(p, E, 0.3, 2); } },
    { name: 'Hot Lead', text: 'After 1.5 seconds of firing, bullets bounce to 1 more enemy for 60% damage.', sign: ['dmg', 'clock', 'bounce'],
      ricAdd: (p) => ((p.sustain || 0) > 1.5 ? 1 : 0), hud: (p) => ((p.sustain || 0) > 1.5 && firing(p) ? ['BULLETS BOUNCE', '#ffd23a'] : null) },
  ],
  Carpenter: [
    { name: 'Long Nails', text: 'Nails go through 2 more enemies.', sign: ['dmg', 'pierce'], stats: { Pierce: 2 } },
    { name: 'Nail Bomb', text: 'Enemies you kill throw out 8 nails, each for full damage.', sign: ['dmg', 'skull', 'scatter'],
      kill(p, E, C) { if (C.gen || (E.pkNb && true)) return; E.pkNb = 1; const G = p.game, W = C.W, C2 = Object.assign({}, C, { gen: 1, seen: new Set(), hits: 0 }), a0 = Math.random() * 6.28, at = mid(E); G.fx.sparks(at, V3(0, 1, 0), [1, 0.92, 0.75], 10); G.audio.playAt('S_HitWall', at, 0.5, 1.3, 0.1);
        for (let i = 0; i < 8; i++) { const a = a0 + i * 0.7854; G.projectiles.spawn({ pos: at.clone(), vel: V3(Math.cos(a) * 2600, 60 + 120 * Math.random(), Math.sin(a) * 2600), damage: C.base, splash: 0, sx: C2, pierce: 1, life: 0.45, kind: W.pk || 'Nail', radius: 10, color: [0.95, 0.85, 0.6], procCoef: 0.1, soft: true, child: 1 }); } } },
    { name: 'Hammer Down', text: 'Each nail in the same enemy adds 2% damage against it, up to +50%.', sign: ['dmg', 'target', 'twice'],
      pre: (p, E) => 1 + 0.02 * stacks(p, E, 'pkN'), post(p, E, C, k, h) { if (!h.killed) stack(p, E, 'pkN', 25, 3); } },
  ],
  // ---------------------------------------------------------------- shotguns
  Sawbuck: [
    { name: 'Four Barrels', text: 'Holds 4 shells instead of 2.', sign: ['gun', 'rounds', 'twice'], magAdd: 2 },
    { name: 'Point Blank', text: '50% more damage to enemies within 5 m.', sign: ['dmg', 'near', 'burst'], pre: (p, E) => (dist(p, E) < 5 * M + E.radius ? 1.5 : 1) },
    { name: 'Kickback', text: 'Firing in the air pushes you the other way, up to twice per jump. This gun deals 40% more damage while you’re in the air.', sign: ['move', 'air', 'burst'],
      tick(p, S, W, k) { if (p.grounded) k.n = 0; }, pre: (p) => (p.grounded ? 1 : 1.4),
      shot(p, S, W, k) { if (p.grounded || (k.n || 0) >= 2) return; k.n = (k.n || 0) + 1; const d = camDir(p.game); p.vel.x -= d.x * 620; p.vel.z -= d.z * 620; p.vel.y = Math.max(p.vel.y - d.y * 460, Math.min(p.vel.y, 0) * 0.4 + 120); } },
  ],
  Homesteader: [
    { name: 'Buckshot', text: 'Fires 3 more pellets per shot.', sign: ['dmg', 'scatter'], shot(p, S, W, k, C) { C.pelletAdd = 3; } },
    { name: 'Hold Your Ground', text: 'After you stand still for 1 second: 40% more damage, and you take 25% less.', sign: ['blue', 'anchor', 'shield'],
      pre: (p) => ((p.stillT || 0) > 1 ? 1.4 : 1), hurt: (p, S, W, k, a) => ((p.stillT || 0) > 1 ? a * 0.75 : a), hud: (p) => ((p.stillT || 0) > 1 ? ['HOLDING YOUR GROUND  +40%', '#9fd0ff'] : null) },
    { name: 'Shove', text: 'Hits push enemies far back and slow them by 50% for 2 seconds.', sign: ['blue', 'burst', 'slow'],
      post(p, E, C, k, h) { if (h.killed) return; E.applySlow(0.5, 2); if (due(p, E, 'pkS', 0.4)) shove(E, h.dir, 760, 200); } },
  ],
  Stampede: [
    { name: 'Never Empty', text: '20% chance to not use a shell.', sign: ['gun', 'dice', 'round'], stats: { AmmoSave: 0.2 } },
    { name: 'Trample', text: 'Each shot that hits an enemy adds 3% damage against it, up to +24%, and slows it by 30%.', sign: ['dmg', 'hurt', 'slow'],
      pre: (p, E) => 1 + 0.03 * stacks(p, E, 'pkN'), post(p, E, C, k, h) { if (h.killed) return; if (!C.pkSet) C.pkSet = new Set(); if (C.pkSet.has(E)) return; C.pkSet.add(E); stack(p, E, 'pkN', 8, 3); E.applySlow(0.3, 1.5); } },
    { name: 'Running Start', text: 'You run 25% faster while firing, and this gun deals 25% more damage while you’re moving.', sign: ['move', 'boot', 'burst'], speed: (p) => (firing(p) ? 1.25 : 1), pre: (p) => (moving(p) ? 1.25 : 1) },
  ],
  "Dragon's Breath": [
    { name: 'Hotter Fire', text: 'Each shot also burns enemies for 90% of its damage over 3 seconds. The burn doesn’t stack.', sign: ['fire', 'flame', 'burst'],
      shot(p, S, W, k, C) { C.pkM = new Map(); }, post(p, E, C, k, h) { if (C.pkM && !h.killed) C.pkM.set(E, (C.pkM.get(E) || 0) + h.dealt); }, after(p, S, W, k, C) { for (const [E, d] of C.pkM || []) if (!E.dead) E.applyBurn(d * 0.3, 3); } },
    { name: 'Long Flame', text: 'Reaches 50% farther, with 35% less spread.', sign: ['fire', 'flame', 'far'], rangeK: 1.5, spread: () => 0.65 },
    { name: 'Fireproof', text: 'You take 35% less damage from enemies that are on fire, and this gun deals 15% more damage to them.', sign: ['fire', 'flame', 'shield'], pre: (p, E) => (E.burnT > 0 ? 1.15 : 1), hurt: (p, S, W, k, a, src) => (src && src.burnT > 0 ? a * 0.65 : a) },
  ],
  Blunderbuss: [
    { name: 'Second Shell', text: 'Holds 2 shells instead of 1.', sign: ['gun', 'rounds', 'twice'], magAdd: 1 },
    { name: 'Long Barrel', text: 'Reaches 60% farther, with 25% less spread.', sign: ['gun', 'far', 'target'], rangeK: 1.6, spread: () => 0.75 },
    { name: 'Rusty Scrap', text: 'Hits also make enemies bleed for 40% of the damage over 3 seconds.', sign: ['hp', 'drop', 'burst'], post(p, E, C, k, h) { if (!h.killed) E.applyBleed(h.dealt * 0.4); } },
  ],
  Doorknocker: [
    { name: 'Battering Ram', text: 'The first enemy hit is stunned for 1 second and thrown back. Anyone it flies into takes the same damage.', sign: ['crit', 'burst', 'stun'],
      post(p, E, C, k, h) { if (h.killed || big(E) || !once(C, 'pkA')) return; p.stun(E, 1); shove(E, h.dir, 1150, 260); (p.bowls = p.bowls || []).push({ E, t: 0.5, dmg: C.base, x: h.dir.x, z: h.dir.z }); } },
    { name: 'Breaching Charge', text: 'Each slug also explodes in the first enemy it hits, for 35% damage within 3 m.', sign: ['dmg', 'round', 'boom'], post(p, E, C, k, h) { if (once(C, 'pkA')) boom(p, h.at.clone(), 3 * M, h.dealt * 0.35, null, [1, 0.62, 0.3]); } },
    { name: 'Fast Hands', text: 'Fires and reloads 30% faster.', sign: ['gun', 'rapid', 'reload'], rate: () => 1.3, stats: { ReloadSpeed: 0.3 } },
  ],
  // ---------------------------------------------------------------- machine guns
  'Iron Mule': [
    { name: 'Red Hot', text: 'After 2 seconds of firing, bullets set enemies on fire for 3.5 times their damage over 3 seconds.', sign: ['fire', 'clock', 'flame'],
      post(p, E, C, k, h) { if (!h.killed && (p.sustain || 0) > 2) E.applyBurn(h.dealt * 1.17, 3); }, shot(p, S, W, k, C) { if ((p.sustain || 0) > 2 && !C.tracer) C.tracer = [1, 0.42, 0.12]; } },
    { name: 'Dig In', text: 'After you stand still for 1 second: 40% faster fire rate and 50% less spread.', sign: ['gun', 'anchor', 'rapid'], rate: (p) => ((p.stillT || 0) > 1 ? 1.4 : 1), spread: (p) => ((p.stillT || 0) > 1 ? 0.5 : 1), hud: (p) => ((p.stillT || 0) > 1 ? ['DUG IN  +40%', '#ffd23a'] : null) },
    { name: 'Long Belt', text: 'Holds 100 more bullets and reloads 40% faster.', sign: ['gun', 'rounds', 'reload'], magAdd: 100, stats: { ReloadSpeed: 0.4 } },
  ],
  Thresher: [
    { name: 'Clean Cut', text: 'Bullets go through 1 more enemy.', sign: ['dmg', 'pierce'], stats: { Pierce: 1 } },
    { name: 'Shredder', text: 'Each hit on the same enemy adds 1% damage against it, up to +45%.', sign: ['dmg', 'target', 'twice'], pre: (p, E) => 1 + 0.01 * stacks(p, E, 'pkN'), post(p, E, C, k, h) { if (!h.killed) stack(p, E, 'pkN', 45, 3); } },
    { name: 'Good Harvest', text: 'Each kill makes you run and fire 3% faster for 4 seconds, up to 30%.', sign: ['move', 'skull', 'rapid'],
      kill(p, E, C, k) { k.n = Math.min(10, (k.t > T(p) ? k.n || 0 : 0) + 1); k.t = T(p) + 4; }, rate: (p, S, W, k) => (k.t > T(p) ? 1 + 0.03 * k.n : 1), speed: (p, S, W, k) => (k.t > T(p) ? 1 + 0.03 * k.n : 1) },
  ],
  Thumper: [
    { name: 'Aftershock', text: 'Each hit explodes again 0.4 seconds later for 45% damage.', sign: ['dmg', 'boom', 'clock'],
      post(p, E, C, k, h) { if (!once(C, 'pkA')) return; const at = h.at.clone(), d = C.base * 0.45, R = 150 * (C.splashMul || 1) * (1 + p.stat('ExplosionRadius')); later(p, 0.4, () => p.explodeAt(E.dead ? at : E.pos.clone(), R, d, 0.2, true, false, [1, 0.75, 0.4], null, true)); } },
    { name: 'Fast Feed', text: 'Fires 30% faster.', sign: ['gun', 'rapid'], rate: () => 1.3 },
    { name: 'Rattle', text: 'Every 4th hit on an enemy stuns it for 0.8 seconds. Bosses take 15% more damage instead.', sign: ['crit', 'rounds', 'stun'], pre: (p, E) => (E.isBoss ? 1.15 : 1),
      post(p, E, C, k, h) { if (h.killed || E.isBoss || !once(C, 'pkA')) return; if (stack(p, E, 'pkN', 4, 4) >= 4) { E.pkN.n = 0; p.stun(E, 0.8); p.game.fx.flash(h.at, [1, 0.9, 0.55], 80, 0.14, false); } } },
  ],
  // ---------------------------------------------------------------- launchers
  'Dynamite Dan': [
    { name: 'Bigger Sticks', text: 'Explosions are 30% bigger and deal 20% more damage.', sign: ['dmg', 'boom', 'burst'], shot(p, S, W, k, C) { C.splashMul = (C.splashMul || 1) * 1.3; C.mult *= 1.2; } },
    { name: 'Three at Once', text: 'Throws 3 sticks at a time. Each one deals 45% damage.', sign: ['dmg', 'scatter', 'boom'], shot(p, S, W, k, C) { C.pelletMul = 3; C.fan = 0.13; C.mult *= 0.45; } },
    { name: 'Firecrackers', text: 'After each explosion, 5 firecrackers go off around it for 15% damage each.', sign: ['dmg', 'boom', 'scatter'],
      pEnd(p, P, at) { if (P.child || P.kind !== 'Dynamite') return; const G = p.game, d = P.damage * 0.15, R = P.splash * 0.55, a0 = Math.random() * 6.28; for (let i = 0; i < 5; i++) { const a = a0 + i * 2.4, q = at.clone().add(V3(Math.cos(a) * P.splash * 0.32, 30 + 60 * Math.random(), Math.sin(a) * P.splash * 0.32)); later(p, 0.28 + i * 0.13, () => { G.fx.sparks(q, V3(0, 1, 0), [[1, 0.35, 0.25], [1, 0.9, 0.35], [0.45, 0.9, 1]][i % 3], 9); p.explodeAt(q, R, d, 0.15, true, false, [[1, 0.45, 0.25], [1, 0.85, 0.35], [0.5, 0.85, 1]][i % 3], null, true); }); } } },
  ],
  Boomtown: [
    { name: 'Guided Rockets', text: 'Rockets steer toward your crosshair and deal 15% more damage.', sign: ['dmg', 'target', 'seek'], shot(p, S, W, k, C) { C.mult *= 1.15; },
      pTick(p, P, dt) { if (P.kind !== 'Rocket' || P.child || P.age < 0.08 || p.dead) return; const e = p.game.camera.position.clone(), d = camDir(p.game), to = p.aimPoint(e, d).sub(P.pos), L = to.length(); if (L < 160) return; const sp = P.vel.length(); P.vel.lerp(to.multiplyScalar(sp / L), Math.min(1, dt * 7)).setLength(sp); } },
    { name: 'Napalm', text: 'Explosions leave the ground burning for 4 seconds.', sign: ['fire', 'boom', 'flame'],
      pEnd(p, P, at) { if (P.child || p.gzones.length > 9) return; const f = p.game.fx.floorAt(at); if (Math.abs(f.y - at.y) > 420) return; p.gzones.push({ at: f, r: P.splash * 0.62, t: 4, tick: 0.1, dps: P.damage * 0.16 }); } },
    { name: 'Spare Rockets', text: 'Holds 2 more rockets and reloads 35% faster.', sign: ['gun', 'rounds', 'reload'], magAdd: 2, stats: { ReloadSpeed: 0.35 } },
  ],
  Windfall: [
    { name: 'Cider Puddles', text: 'Explosions leave a puddle for 4 seconds that hurts enemies and slows them by 40%.', sign: ['poison', 'boom', 'slow'],
      pEnd(p, P, at) { if (P.child) return; const L = (p.pkPools = p.pkPools || []); if (L.length > 7) L.shift(); L.push({ at: p.game.fx.floorAt(at), r: P.splash * 0.75, t: 4, z: 0, d: P.damage * 0.075, C: P.sx }); } },
    { name: 'Full Basket', text: 'Holds 3 more grenades and reloads 35% faster.', sign: ['gun', 'rounds', 'reload'], magAdd: 3, stats: { ReloadSpeed: 0.35 } },
    { name: 'Heavy Fruit', text: 'Explosions are 25% bigger, deal 15% more damage and throw smaller enemies into the air.', sign: ['dmg', 'boom', 'jump'],
      shot(p, S, W, k, C) { C.splashMul = (C.splashMul || 1) * 1.25; C.mult *= 1.15; }, post(p, E, C, k, h) { if (!h.killed && !E.isBoss && !E.champion && !E.anchored && E.grounded && due(p, E, 'pkU', 1.2)) E.launch(V3(0, E.elite ? 420 : 620, 0), false, true); } },
  ],
  // ---------------------------------------------------------------- energy
  'Tesla Coil': [
    { name: 'Long Chain', text: 'Lightning jumps to 3 more enemies.', sign: ['shock', 'bolt', 'twice'], shot(p, S, W, k, C) { C.chains += 3; } },
    { name: 'Overload', text: 'The last enemy lightning jumps to explodes for 80% damage within 3.5 m.', sign: ['shock', 'bolt', 'boom'],
      chainEnd(p, C, k, E, dmg) { p.explodeAt(mid(E), 3.5 * M, dmg * 0.8, 0.2, true, false, [0.65, 0.85, 1], null, true); } },
    { name: 'Paralyze', text: 'Lightning stuns enemies for 0.7 seconds, once every 3 seconds per enemy.', sign: ['shock', 'bolt', 'stun'], post(p, E, C, k, h) { if (!h.killed && !E.isBoss && due(p, E, 'pkS', 3)) p.stun(E, 0.7); } },
  ],
  "Will-o'-Wisp": [
    { name: 'Seeking Wisps', text: 'Shots steer toward enemies.', sign: ['spell', 'ghost', 'seek'], pMake(p, o) { o.homing = Math.max(o.homing || 0, 3.2); } },
    { name: 'Cold Spirits', text: 'Shots slow enemies by 60%. The 8th hit freezes them for 1.5 seconds.', sign: ['frost', 'ghost', 'snow'],
      post(p, E, C, k, h) { if (h.killed) return; E.applySlow(0.6, 2); if (!E.isBoss && stack(p, E, 'pkN', 8, 4) >= 8) { E.pkN.n = 0; p.stun(E, 1.5); p.game.fx.frostBurst(E.pos, 120); p.game.audio.playAt('S_Frost', E.pos, 0.5, 1.1); } } },
    { name: 'Split Spirits', text: 'When a shot hits an enemy, 2 small wisps fly to other enemies for 30% damage each.', sign: ['spell', 'ghost', 'scatter'],
      pHit(p, P, E, at) { if (P.child || !P.sx || P.sx.gen) return; const G = p.game, L = closest(p, E.pos, 9 * M, 2, E); for (const O of L) { const d = mid(O).sub(at).normalize().multiplyScalar(1500).add(V3(0, 260, 0)); const Q = G.projectiles.spawn({ child: 1, kind: 'Orb', pos: at.clone(), vel: d, damage: P.damage * 0.3, splash: 0, slow: P.slow, homing: 9, radius: 7, procCoef: 0.15, life: 1.6, color: P.color, sx: Object.assign({}, P.sx, { gen: 1, seen: new Set(), hits: 0 }), soft: true }); Q.target = O; Q.hit.add(E); } } },
  ],
  'Hellfire Hose': [
    { name: 'Long Nozzle', text: 'Flames reach 50% farther.', sign: ['fire', 'flame', 'far'], reach: 1.5 },
    { name: 'Blue Flame', text: '30% more damage to enemies that are already on fire.', sign: ['frost', 'flame', 'burst'], pre: (p, E) => (E.burnT > 0 ? 1.3 : 1), flameCol: [[0.72, 0.9, 1, 1], [0.12, 0.34, 1, 1]] },
    { name: 'Backdraft', text: 'Enemies that die on fire explode for 12% of their max health within 3.5 m.', sign: ['fire', 'skull', 'boom'],
      kill(p, E) { if (!(E.burnT > 0) || E.pkBd) return; E.pkBd = 1; const at = mid(E), d = E.maxHealth * (E.isBoss ? 0.02 : E.champion || E.elite ? 0.08 : 0.12), C = p.shotCtx; later(p, 0.12, () => { const G = p.game; if (T(p) > (p.pkBdT || 0)) { p.pkBdT = T(p) + 0.06; G.fx.fireBurst(at, 280); G.audio.playAt('S_Explosion', at, 0.4, 0.9, 0.1); } for (const O of near(G, at, 3.5 * M)) { O.applyBurn(Math.max(8, d * 0.1), 2); share(p, O, d, at, [1, 0.6, 0.2]); } }); } },
  ],
  Gusher: [
    { name: 'Thick Oil', text: 'Oil builds up twice as fast.', sign: ['use', 'drop', 'twice'], post(p, E, C, k, h) { if (!h.killed && E.sgOil > 0) E.sgOil = Math.min(40, E.sgOil + 1); } },
    { name: 'Slippery', text: 'Oiled enemies move 60% slower and take 20% more damage from everything.', sign: ['use', 'drop', 'slow'], post(p, E, C, k, h) { if (h.killed) return; E.applySlow(0.6, 2); E.expose(0.2, 2); } },
    { name: 'Self-Lighting Oil', text: 'Enemies with 30 stacks of oil catch fire by themselves.', sign: ['fire', 'drop', 'flame'], post(p, E, C, k, h) { if (h.killed || !(E.sgOil >= 30) || !due(p, E, 'pkS', 1)) return; E.applyBurn(Math.max(8, (E.sgOilD || 5) * 3), 3); } },
  ],
  'Old Faithful': [
    { name: 'Long Nozzle', text: 'Steam reaches 40% farther.', sign: ['blue', 'cloud', 'far'], reach: 1.4 },
    { name: 'Scald', text: 'Enemies hit by steam take 20% more damage from everything for 3 seconds.', sign: ['fire', 'cloud', 'target'], post(p, E, C, k, h) { if (!h.killed) E.expose(0.2, 3); } },
    { name: 'High Pressure', text: 'Pressure builds 60% faster.', sign: ['blue', 'cloud', 'rapid'], pressK: 1.6 },
  ],
  Thunderhead: [
    { name: 'Storm Cloud', text: 'Enemies you kill leave a small cloud for 4 seconds. It strikes the closest enemy twice a second for full damage.', sign: ['shock', 'cloud', 'bolt'],
      kill(p, E, C) { if (E.pkCl) return; E.pkCl = 1; const L = (p.pkClouds = p.pkClouds || []); if (L.length >= 5) L.shift(); L.push({ at: E.pos.clone().add(V3(0, 330, 0)), t: 4, z: 0.35, d: C.base }); } },
    { name: 'Tailwind', text: 'Each shot that hits makes you run 3% faster for 3 seconds, up to 24%.', sign: ['move', 'bolt', 'boot'], post(p, E, C, k) { if (!once(C, 'pkA')) return; k.n = Math.min(8, (k.t > T(p) ? k.n || 0 : 0) + 1); k.t = T(p) + 3; }, speed: (p, S, W, k) => (k.t > T(p) ? 1 + 0.03 * k.n : 1) },
    { name: 'Sky Strike', text: 'Every 6th shot also calls lightning from the sky for 3 times the damage within 3 m.', sign: ['shock', 'below', 'bolt'],
      shot(p, S, W, k, C) { k.n = (k.n || 0) + 1; if (k.n % 6 === 0) C.sky = true; },
      post(p, E, C, k, h) { if (!C.sky || !once(C, 'pkA')) return; const at = h.at.clone(), G = p.game, d = C.base * 3; later(p, 0.09, () => { G.fx.both('arc', [at.clone().add(V3(60, 1500, 40)), at, [1, 0.95, 0.6], 2.4], [at.clone().add(V3(60, 1500, 40)), at, [1, 0.95, 0.6], 2.4]); G.audio.playAt('S_Zap', at, 0.8, 0.6); p.explodeAt(at, 3 * M, d, 0.3, true, false, [1, 0.92, 0.5], null, false); }); } },
  ],
  // ---------------------------------------------------------------- the odd ones
  Buzzsaw: [
    { name: 'Twin Blades', text: 'Fires 2 blades at once. Each one deals 65% damage.', sign: ['dmg', 'saw', 'twice'], shot(p, S, W, k, C) { C.pelletMul = 2; C.fan = 0.16; C.mult *= 0.65; } },
    { name: 'Big Blade', text: 'Blades are 60% bigger and deal 20% more damage.', sign: ['dmg', 'saw', 'burst'], shot(p, S, W, k, C) { C.mult *= 1.2; }, pMake(p, o) { o.radius *= 1.6; } },
    { name: 'Return Blade', text: 'Blades fly back to you at the end, and go back into the magazine.', sign: ['gun', 'saw', 'reload'],
      pEnd(p, P, at) { if (P.child || !P.sx || !P.sx.S) return; const S = P.sx.S; const B = flyBack(p, P, at); B.got = () => { if (S.ammo < p.magSize(S) && !(p.reloading && p.slot === S)) { S.ammo++; p.play('S_Switch', 0.5, 1.3); } }; } },
  ],
  'Fan of Knives': [
    { name: 'Full Hand', text: 'Throws 2 more knives.', sign: ['dmg', 'knife', 'scatter'], shot(p, S, W, k, C) { C.pelletAdd = 2; } },
    { name: 'Recall', text: 'Knives fly back to your hand and hit enemies on the way for 70% damage.', sign: ['dmg', 'knife', 'reload'],
      pEnd(p, P, at) { if (P.child || !P.sx) return; const B = flyBack(p, P, at); B.cutD = P.damage * 0.7 * p.damageMult(null); } },
    { name: 'Serrated Edge', text: 'Hits make enemies bleed for 45% of the damage over 3 seconds.', sign: ['hp', 'knife', 'drop'], post(p, E, C, k, h) { if (!h.killed) E.applyBleed(h.dealt * 0.45); } },
  ],
  'Come-Back Kid': [
    { name: 'Heavy Wood', text: 'Boomerangs are 50% bigger and deal full damage on the way back.', sign: ['dmg', 'boomerang', 'burst'], homeK: 1, pMake(p, o) { o.radius *= 1.5; } },
    { name: 'Sparkwood', text: 'Each hit also shocks 2 nearby enemies for 40% damage.', sign: ['shock', 'boomerang', 'bolt'],
      post(p, E, C, k, h) { for (const O of closest(p, E.pos, 5 * M, 2, E)) { p.game.fx.arc(h.at, mid(O), [0.7, 0.9, 1], 0.5); share(p, O, h.dealt * 0.4, h.at, [0.75, 0.92, 1]); } } },
    { name: 'Good Catch', text: 'Each catch makes you run 8% faster and your next throws 8% stronger for 4 seconds, up to 3 times.', sign: ['move', 'boomerang', 'boot'],
      caught(p, k) { k.n = Math.min(3, (k.t > T(p) ? k.n || 0 : 0) + 1); k.t = T(p) + 4; }, shot(p, S, W, k, C) { if (k.t > T(p)) C.mult *= 1 + 0.08 * k.n; }, speed: (p, S, W, k) => (k.t > T(p) ? 1 + 0.08 * k.n : 1), hud: (p, S, W, k) => (k.t > T(p) ? [`+${k.n * 8}% SPEED AND DAMAGE`, k.n > 2 ? '#ffd23a' : '#ffb347'] : null) },
  ],
  'Loaded Dice': [
    { name: 'Third Die', text: 'Throws 1 more die. Each one deals 30% less damage, but doubles come up far more often.', sign: ['dmg', 'dice', 'scatter'], shot(p, S, W, k, C) { C.pelletAdd = (C.pelletAdd || 0) + 1; C.mult *= 0.7; } },
    { name: 'Weighted Dice', text: 'Every die rolls 1 higher, so you can roll a 7.', sign: ['crit', 'dice', 'burst'], rollAdd: 1 },
    { name: 'Second Roll', text: 'Each die explodes a second time for 40% damage.', sign: ['dmg', 'dice', 'boom'],
      pEnd(p, P, at) { if (P.child || !P.roll) return; const r = P.splash * 0.85, d = P.damage * 0.4, q = at.clone(); later(p, 0.45, () => p.explodeAt(q, r, d, 0.2, true, false, [1, 0.8, 0.5], null, true)); } },
  ],
  'William Tell': [
    { name: 'Explosive Tip', text: 'Bolts explode 0.6 seconds after they hit, for 45% damage within 3.5 m.', sign: ['dmg', 'arrow', 'boom'],
      post(p, E, C, k, h) { if (!once(C, 'pkA')) return; const at = h.at.clone(), d = C.base * 0.45; later(p, 0.6, () => p.explodeAt(E.dead ? at : mid(E), 3.5 * M, d, 0.3, true, false, [1, 0.6, 0.28], null)); } },
    { name: 'Quick Crank', text: 'Fires and reloads 50% faster.', sign: ['gun', 'arrow', 'rapid'], rate: () => 1.5, stats: { ReloadSpeed: 0.5 } },
    { name: 'Splinters', text: 'Headshots throw splinters at 3 nearby enemies for 30% damage each.', sign: ['dmg', 'head', 'scatter'],
      post(p, E, C, k, h) { if (!h.head || !once(C, 'pkA')) return; for (const O of closest(p, E.pos, 9 * M, 3, E)) { p.game.fx.tracer(h.at, mid(O), [0.95, 0.85, 0.6], 4, 0.12); share(p, O, h.dealt * 0.3, h.at, [1, 0.85, 0.5]); } } },
  ],
};

// what is left standing after the shot: storm clouds and cider puddles, whichever gun is in your hands by now
export function perkTick(p, dt) {
  const G = p.game;
  if (p.pkClouds && p.pkClouds.length) for (let i = p.pkClouds.length - 1; i >= 0; i--) { const Q = p.pkClouds[i]; Q.t -= dt; Q.z -= dt; Q.f = (Q.f || 0) - dt;
    if (Q.f <= 0) { Q.f = 0.09; for (let j = 0; j < 2; j++) G.fx.puff(Q.at.clone().add(V3((Math.random() - 0.5) * 130, (Math.random() - 0.5) * 34, (Math.random() - 0.5) * 130)), [0.34, 0.37, 0.46], 74, 0.6); }
    if (Q.z <= 0) { Q.z = 0.5; const E = closest(p, Q.at.clone().add(V3(0, -300, 0)), 6.5 * M, 1)[0]; if (E) { const to = mid(E); G.fx.both('arc', [Q.at, to, [1, 0.95, 0.6], 0.8], [Q.at, to, [1, 0.95, 0.6], 0.8]); G.audio.playAt('S_Zap', to, 0.35, 1.2, 0.1); p.dealDamage(E, Q.d, to, V3(0, -1, 0), false, 0, true, 0, 0, 0, 0, [1, 0.95, 0.55]); } }
    if (Q.t <= 0) p.pkClouds.splice(i, 1); }
  if (p.pkPools && p.pkPools.length) for (let i = p.pkPools.length - 1; i >= 0; i--) { const Q = p.pkPools[i]; Q.t -= dt; Q.z -= dt; Q.f = (Q.f || 0) - dt;
    if (!Q.drawn) { Q.drawn = true; for (let j = 0; j < 4; j++) { const b = j * 1.571 + Math.random(), q = j ? Q.r * 0.42 : 0; G.fx.decal('FX_Blood', Q.at.clone().add(V3(Math.cos(b) * q, 2, Math.sin(b) * q)), V3(0, 1, 0), Q.r * (j ? 1.1 : 1.7), [0.74, 0.42, 0.08, 0.9], Q.t + 0.4, true); } }
    if (Q.f <= 0) { Q.f = 0.12; const a = Math.random() * 6.28, r = Math.sqrt(Math.random()) * Q.r * 0.85; G.fx.puff(Q.at.clone().add(V3(Math.cos(a) * r, 12, Math.sin(a) * r)), [0.86, 0.6, 0.2], 24, 0.5, V3(0, 46, 0)); }
    if (Q.z <= 0) { Q.z = 0.5; for (const E of G.enemies) if (!E.dead && !E.burrowed && Math.hypot(E.pos.x - Q.at.x, E.pos.z - Q.at.z) < Q.r && Math.abs(E.pos.y - Q.at.y) < 260) { E.applySlow(0.4, 0.8); p.dealDamage(E, Q.d, mid(E), V3(0, 1, 0), false, 0, true, 0, 0, 0, 0, [1, 0.78, 0.3]); } }
    if (Q.t <= 0) p.pkPools.splice(i, 1); }
}

// ------------------------------------------------------------------------------------------------ over the special
const kof = (g) => g.pk || (g.pk = {});
// called one after the other. The number says which of a hook's arguments is the state
const BOTH = { shot: 3, after: 3, reload: 3, tick: 3, post: 3, kill: 3 }, TIMES = { rate: 3, spread: 3, pre: 3, speed: 3 };
const MEMO = new Map();
export function withPerk(sig, K) {
  let M1 = MEMO.get(K); if (!M1) MEMO.set(K, M1 = new Map()); const had = M1.get(sig); if (had) return had;
  const O = Object.create(sig); O.perk = K; if (!sig) { O.name = K.name; O.short = K.text; O.text = K.text; O.fav = []; }
  const own = (h, a, i) => { a[i] = kof(a[i]); return K[h](...a); };
  for (const h in BOTH) if (K[h]) O[h] = sig && sig[h] ? function (...a) { sig[h].apply(this, a); own(h, a, BOTH[h]); } : function (...a) { own(h, a, BOTH[h]); };
  for (const h in TIMES) if (K[h]) O[h] = sig && sig[h] ? function (...a) { const v = sig[h].apply(this, a); return v * own(h, a, TIMES[h]); } : function (...a) { return own(h, a, TIMES[h]); };
  if (K.hurt) O.hurt = function (p, S, W, g, a, src) { const v = sig && sig.hurt ? sig.hurt.call(this, p, S, W, g, a, src) : a; return v > 0 ? K.hurt(p, S, W, kof(g), v, src) : v; };
  if (K.hud) O.hud = function (p, S, W, g) { return (sig && sig.hud ? sig.hud.call(this, p, S, W, g) : null) || K.hud(p, S, W, kof(g)); };
  if (K.critAdd) O.critAdd = function (p, E, C, g) { return (sig && sig.critAdd ? sig.critAdd.call(this, p, E, C, g) : 0) + K.critAdd(p, E, C, kof(g)); };
  if (K.pierceGain) O.pierceGain = function (p) { return Math.max(sig && sig.pierceGain ? sig.pierceGain.call(this, p) : 0, K.pierceGain(p)); };
  // a thrown or fired thing: what the special does to it, and then the perk if it is still there
  for (const h of ['pTick', 'pHit', 'pWall']) if (K[h]) O[h] = function (p, P, a, b) { const v = sig && sig[h] ? sig[h].call(this, p, P, a, b) : undefined; if (P.done || v === true) return v; const w = K[h](p, P, a, b); return w === undefined ? v : w; };
  for (const h of ['pEnd', 'pMake', 'pBounce']) if (K[h]) O[h] = function (p, P, a) { if (sig && sig[h]) sig[h].call(this, p, P, a); K[h](p, P, a); };
  if (K.caught) O.caught = function (p, P) { if (sig && sig.caught) sig.caught.call(this, p, P); K.caught(p, kof(P.sx.g)); };
  if (K.chainEnd) O.chainEnd = (p, C, E, dmg) => K.chainEnd(p, C, kof(C.g), E, dmg);
  for (const h of ['magAdd', 'stats', 'reach', 'rangeK', 'recoil', 'ricAdd', 'flameCol', 'rollAdd', 'homeK', 'pressK', 'venomK']) if (K[h] !== undefined) O[h] = K[h];
  M1.set(sig, O); return O;
}
// the perk a gun has now. __perk: a test's own choice, { gun: 0, 1 or 2 }
export const perksOf = (gun) => PERKS[String(gun).replace(/^Legendary /, '')] || [];
export function perkOf(W) { if (!W || !W.legend) return null; const b = W.legendOf, t = globalThis.__perk; const i = t ? (typeof t === 'number' ? t : t[b] !== undefined ? t[b] : -1) : Meta.gunPerk(b); return i >= 0 ? (PERKS[b] || [])[i] || null : null; }
if (typeof window !== 'undefined' && /[?&]test/.test(location.search)) window.__PERKS = PERKS;
