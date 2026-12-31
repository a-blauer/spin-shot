// What makes each gun its own gun.
// Every weapon has one signature: a rule that changes how it is played and what you want to fit to it. A signature is
// a handful of hooks the player's firing and damage code calls (shot, pre, crit, post, kill, reload, tick), plus two
// plain tables: `aff` multiplies a stat while the gun is in your hands (so the same part is worth more on the right
// gun), and `proc` multiplies how often on-hit parts go off. `noCrit` guns never roll a random crit: theirs are earned.
//
// A shot carries a context `C` from the trigger pull to everything it hits, including rockets that land later:
//   C.mult   damage multiplier for the whole shot        C.base   damage of one projectile, after C.mult
//   C.pierce extra pierce   C.chains extra jumps         C.forceCrit  every hit of this shot crits
//   C.last   this was the last round in the magazine     C.hits   how many things the shot has hit so far
//   C.g      the gun's own state, kept on its slot       C.gen    how many links down a chain reaction we are
import * as THREE from 'three';
import { DATA } from './data.js';
import { Meta } from './meta.js';
import { SIG2, sig2Tick, sig2Amp, sig2After } from './signatures2.js';
import { perkOf, withPerk, perkTick } from './perks.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const GOLD = [1, 0.84, 0.3];
const near = (G, c, r, skip) => G.enemies.filter((E) => E !== skip && !E.dead && !E.emerging && E.pos.distanceTo(c) < r);
const say = (p, pos, text, col, size = 1.05) => p.game.hud.floater(pos.clone().add(V3(0, 60, 0)), text, col, size);
const front = (p) => p.eye().add(p.forward().multiplyScalar(150));
// (NOTES 350) Boomtown: once your own blast has thrown you into the air, you get 2 rockets before you have to land again.
// (It replaces 349's health cost a rocket, very high up.) p.rjAir: thrown by your own blast this time in the air; p.rjShots: rockets since.
const RJ_SHOTS = 2;
const rjCan = (p) => { if (p.grounded) { p.rjAir = false; p.rjShots = 0; } if (!p.rjAir || p.rjShots < RJ_SHOTS) return true;
  if (p.game.time > (p.rjSayT || 0)) { p.rjSayT = p.game.time + 1.2; say(p, front(p), 'LAND TO FIRE AGAIN', [1, 0.6, 0.3], 0.95); p.play('S_Dry', 0.5); } return false; };
// (NOTES 429) on the ground soon after a blast jump: what the next one costs
const bjHud = (p) => (p.game.time - (p.bjAt || -99) < 5 ? [`NEXT JUMP COSTS ${Math.round(p.blastCost())} HEALTH`, '#ff7a5a'] : null);
const later = (p, t, fn) => { (p.sgQ || (p.sgQ = [])).push({ t, fn }); };
const mark = (G, E, amt, time) => { const cur = E.markUntil > G.time ? E.markAmt || 0 : 0; E.markAmt = Math.max(cur, amt); E.markUntil = Math.max(E.markUntil || 0, G.time + time); };
const dist = (p, E) => E.pos.distanceTo(p.pos);

export const SIG = {
  // ------------------------------------------------------------------ pistols
  'Tin Star': {
    name: 'Bounty', short: 'Kills load gold bullets: +150% damage, and they go through 2 enemies.',
    text: 'Each kill loads a gold bullet, up to 6. Gold bullets deal +150% damage and go through 2 enemies. A kill with a gold bullet loads another one.',
    play: 'Kill weak enemies to load gold bullets, then use them on a tough one.', fav: ['Piercing Tip', 'Marksman Scope', 'Heavy Rounds'], aff: { Pierce: 2, HeadshotDamage: 1.5 },
    shot(p, S, W, g, C) { if (g.gold > 0) { g.gold--; C.mult *= 2.5; C.pierce += 2; C.tracer = GOLD; p.game.fx.flash(p.game.vm.muzzleWorld(), GOLD, 50, 0.1, true); p.play('S_Coin', 0.35, 1.5); } },
    kill(p, E, C, g) { if ((g.gold || 0) < 6) { g.gold = (g.gold || 0) + 1; if (g.gold === 1 || g.gold === 6) say(p, E.pos, g.gold === 6 ? '6 GOLD BULLETS' : 'GOLD BULLET', GOLD); } },
    hud: (p, S, W, g) => (g.gold > 0 ? [`GOLD BULLETS x${g.gold}`, '#ffd23a'] : null),
  },
  'Saloon Six': {
    name: 'Sixth Chamber', short: 'Always holds 6 bullets. The 6th always crits for double damage. Magazine size turns into damage (up to +150%).',
    text: 'The magazine always holds 6 bullets. Extra magazine size adds damage instead, up to +150%. The 6th bullet always crits and deals double damage.',
    play: 'Use the first 5 bullets on small enemies and save the 6th for a big one.', fav: ['Extended Mag', 'Quick Hands', 'Hollow Tip'], aff: { MagSize: 1.5, ReloadSpeed: 1.5 },
    mag: () => 6,
    sheet: (p, S) => ({ dmg: 1 + Math.min(1.5, Math.max(0, p.stat('MagSize'))) + 0.1 * p.evoTier(S) }),
    shot(p, S, W, g, C) { C.mult *= 1 + Math.min(1.5, Math.max(0, p.stat('MagSize'))) + 0.1 * p.evoTier(S); if (C.last) { C.forceCrit = true; C.mult *= 2; C.tracer = [1, 0.35, 0.2]; p.addShake(0.7); p.fovKick += 3; say(p, front(p), 'SIXTH CHAMBER', [1, 0.45, 0.25]); } },
    hud: (p, S) => (S.ammo === 1 ? ['SIXTH CHAMBER', '#ff7a4a'] : null),
  },
  Copperhead: {
    name: 'Venom', short: 'Hits poison enemies, and the poison stacks. Poisoned enemies explode when they die. Elemental Damage makes the poison stronger.',
    text: 'Each hit adds poison worth 40% of the hit over 3 s, up to 80% with Elemental Damage. The poison stacks. When a poisoned enemy dies, it explodes and passes half of its poison to nearby enemies. Poison passed on like this doesn’t stack and doesn’t spread again.',
    play: 'Hit several enemies and keep moving while the poison does its work. More bullets mean more poison. Crits don’t affect it.', fav: ['Serrated', 'Split Barrel', 'Extended Mag'], aff: { Multishot: 1.5, MagSize: 1.5 }, proc: { Bleed: 2 },
    post(p, E, C, g, h) { if (h.killed) return; const G = p.game; E.applyBleed(h.dealt * 0.4 * (1 + Math.min(1, Math.max(0, p.stat('ElementDamage')))) * (this.venomK || 1), false, 1); E.sgVenom = G.time + 3.2; if (G.time > (E.sgVfx || 0)) { E.sgVfx = G.time + 0.5; G.fx.puff(h.at, [0.45, 0.9, 0.3], 26, 0.4); } },
  },
  Sidewinders: {
    name: 'Twin Fangs', short: 'No random crits. If 2 bullets hit the same enemy, the second one crits. Split Shot works better on this gun.',
    text: 'Fires 2 bullets per shot. No random crits. When more than one bullet of a shot hits the same enemy, every bullet after the first crits. Split Shot works better on this gun, and its extra bullets can crit the same way.',
    play: 'Get close or aim so both bullets hit. Crit damage helps a lot. Crit chance does nothing.', fav: ['Hollow Tip', 'Split Barrel', 'Marksman Scope'], aff: { CritDamage: 1.5, Multishot: 1.5 }, noCrit: true,
    crit(p, E, C) { if (C.seen.has(E)) return true; C.seen.add(E); return false; },
  },
  // ------------------------------------------------------------------ SMGs
  'Back-Alley': {
    name: 'Mugger', short: 'Within 4.5 m: +50% damage and life steal. Close kills drop a spore. Weaker beyond 15 m.',
    text: 'Within 4.5 m it deals 50% more damage and each bullet heals you a little. A kill at that range drops a spore. Beyond 15 m it deals 25% less damage.',
    play: 'Fight up close. That’s where it deals the most damage and heals you.', fav: ['Leech Rounds', 'Heavy Rounds', 'Rapid Bolt'], aff: { Lifesteal: 2 },
    pre: (p, E) => { const d = dist(p, E); return d < 450 ? 1.5 : 1.5 - 0.75 * clamp((d - 450) / 1050, 0, 1); },
    post(p, E, C, g, h) { if (dist(p, E) < 450 + E.radius) p.combatHeal(h.dealt * (0.015 + p.stat('Lifesteal'))); },
    kill(p, E) { if (dist(p, E) < 450 + E.radius) { Meta.addSpores(1); p.sporesRun = (p.sporesRun || 0) + 1; say(p, E.pos, 'MUGGED', GOLD, 0.95); } },   // a spore, not money (NOTES 135)
  },
  "Hornet's Nest": {
    name: 'Swarm', short: 'Each hit on an enemy adds +2.5% damage against it, up to +75%. At the maximum, hits also damage 2 nearby enemies.',
    text: 'Each hit adds a stack to the enemy: +2.5% damage per stack, up to 30 stacks. At 30 stacks, each hit also damages 2 nearby enemies. Stacks last 2 s.',
    play: 'Keep shooting the same enemy. It’s one of the best guns against bosses.', fav: ['Feed Loop', 'Extended Mag', 'Rapid Bolt'], aff: { AmmoSave: 2, MagSize: 1.5 },
    pre: (p, E) => { const s = E.sgSting; return s && s.until > p.game.time ? 1 + 0.025 * s.n : 1; },
    post(p, E, C, g, h) {
      const G = p.game; if (h.killed) { g.n = 0; return; }
      let s = E.sgSting; if (!s || s.until < G.time) s = E.sgSting = { n: 0 };
      s.n = Math.min(30, s.n + 1); s.until = G.time + 2; g.n = s.n; g.nT = s.until;
      if (s.n === 30 && !s.full) { s.full = true; say(p, E.pos, 'SWARMED', [1, 0.9, 0.3], 1.2); p.play('S_PowerUp', 0.35, 1.7); }
      if (s.n >= 30 && G.time > (g.spillT || 0)) {
        g.spillT = G.time + 0.11; let k = 0;
        for (const O of near(G, E.pos, 460, E)) { if (k++ >= 2) break; G.fx.tracer(h.at, O.pos.clone().add(V3(0, 50, 0)), [1, 0.9, 0.3], 2, 0.07); p.dealDamage(O, h.dealt * 0.4, O.pos, O.pos.clone().sub(E.pos).normalize(), false, 0, true, 0, 0, 0, 0, [1, 0.9, 0.3]); }
      }
    },
    hud: (p, S, W, g) => (g.n > 0 && g.nT > p.game.time ? [`STINGS  ${g.n}/30`, g.n >= 30 ? '#ffe36a' : '#d8c890'] : null),
  },
  Rustler: {
    name: 'Hot Hand', short: 'Crits refund the bullet and raise your fire rate. Effect Duration makes the bonus last longer.',
    text: 'A crit refunds its bullet and adds 6% fire rate, up to +60%. A shot that doesn’t crit removes 2 stacks. The bonus lasts 1.5 s after you stop shooting, longer with Effect Duration.',
    play: 'Build crit chance. With enough of it, you almost never run out of ammo.', fav: ['Keen Sight', 'Hollow Tip', 'Marksman Scope'], aff: { CritChance: 1.5 },
    rate: (p, S, W, g) => 1 + 0.06 * (g.heat || 0),
    post(p, E, C, g, h) {
      if (C.echo) return;
      if (h.crit) { if (!C.refund) { C.refund = true; if (C.S.ammo < p.magSize(C.S)) C.S.ammo++; } g.heat = Math.min(10, (g.heat || 0) + 1); }
      else if (!C.cool) { C.cool = true; g.heat = Math.max(0, (g.heat || 0) - 2); }
      g.heatT = p.game.time + 1.5 * (1 + Math.max(0, p.stat('EffectDuration')));
    },
    tick(p, S, W, g) { if (g.heat > 0 && p.game.time > (g.heatT || 0)) g.heat = 0; },
    hud: (p, S, W, g) => (g.heat > 0 ? [`HOT HAND  +${g.heat * 6}%`, g.heat >= 10 ? '#ff7a4a' : '#ffb347'] : null),
  },
  // ------------------------------------------------------------------ rifles
  'Quarter Horse': {
    name: 'Trick Shot', short: 'No random crits. Hits bounce to another enemy, and bounces always crit.',
    text: '+40% damage, but no random crits. Each hit bounces to another enemy. Bounced bullets always crit, and each extra bounce deals 25% more damage. With no other enemy nearby, the bullet hits the same enemy again for less damage. Bullet Bounce adds bounces.',
    play: 'Shoot one enemy to hit the others around it. Bullet Bounce lets one bullet hit a whole group.', fav: ['Ricochet', 'Hollow Tip', 'Heavy Rounds'], aff: { Ricochet: 2, CritDamage: 1.5 }, noCrit: true,
    sheet: () => ({ dmg: 1.4 }), shot(p, S, W, g, C) { C.mult *= 1.4; },
    ric: { add: 1, mul: 0.8, grow: 1.25, crit: true, self: 0.6 },
  },
  'Lawman AR': {
    name: 'Warrant', short: 'Hits mark the enemy: it takes +3% damage per hit, up to +36%. Magazine Size raises the limit.',
    text: 'Each hit marks the enemy for 6 s. A marked enemy takes 3% more damage from everything per mark, up to +36%, or up to +60% with Magazine Size. The first 4 bullets of a burst are perfectly accurate.',
    play: 'Mark a big enemy, then switch to a stronger gun while the marks last.', fav: ['Extended Mag', 'Split Barrel', 'Cryo Cell'], aff: { MagSize: 1.5, Multishot: 1.5 },
    shot(p, S, W, g) { const T = p.game.time; if (T - (g.lastT || -9) > 0.3) g.burst = 0; g.burst = (g.burst || 0) + 1; g.lastT = T; },
    spread: (p, S, W, g) => ((g.burst || 0) <= 4 ? 0.12 : 1),
    post(p, E, C, g, h) {
      if (h.killed) return; const G = p.game;
      const cap = Math.min(20, Math.round(12 * (1 + 0.5 * Math.max(0, p.stat('MagSize'))))), n = Math.min(cap, (E.sgWarT > G.time ? E.sgWar || 0 : 0) + 1); E.sgWar = n; E.sgWarT = G.time + 6; mark(G, E, 0.03 * n, 6);   /* (NOTES 259) Magazine Size raises the most marks, to 20 */
      if (n === cap && !E.sgWanted) { E.sgWanted = true; say(p, E.pos, `WANTED  +${3 * cap}%`, [1, 0.85, 0.4], 1.2); p.play('S_Bell', 0.3, 1.4); }
    },
  },
  'Long Rider': {
    name: 'Long Shot', short: 'More damage from far away: up to +120% at 30 m. Perfectly accurate while aiming.',
    text: 'Damage goes up with distance: no bonus within 8 m, up to +120% at 30 m and beyond. Perfectly accurate while aiming.',
    play: 'Keep your distance and shoot when enemies are lined up.', fav: ['Marksman Scope', 'Piercing Tip', 'Heavy Rounds'], aff: { HeadshotDamage: 1.5, Pierce: 2 },
    spread: (p) => (p.aiming ? 0 : 1),
    pre: (p, E) => 1 + 1.2 * clamp((dist(p, E) - 800) / 2200, 0, 1),
    kill(p, E, C, g, h) { if (dist(p, E) > 2900 && p.game.time > (g.sayT || 0)) { g.sayT = p.game.time + 1.5; say(p, E.pos, 'LONG SHOT', [0.8, 0.9, 1]); } },
  },
  'Gold Rush': {
    name: 'Paydirt', short: 'Hits can drop spores. +1% damage per 5 spores found this level, up to +100%.',
    text: '1 in 25 hits drops a spore. The gun gains 1% damage for every 5 spores you’ve found this level, up to +100% at 500 spores.',
    play: 'Pick up every spore you see. The gun gets stronger as the level goes on.', fav: ['Heavy Rounds', 'Rapid Bolt', 'Keen Sight'], aff: { HeadshotDamage: 1.25 },
    rich: (p) => clamp((p.sporesRun || 0) / 500, 0, 1),   // spores found this level, not money (NOTES 135)
    post(p, E, C, g, h) { if (Math.random() < 0.04) { Meta.addSpores(1); p.sporesRun = (p.sporesRun || 0) + 1; } },
    sheet(p) { return { dmg: 1 + this.rich(p) }; },
    shot(p, S, W, g, C) { C.mult *= 1 + this.rich(p); },
    hud(p) { const r = this.rich(p); return [`PAYDIRT  +${Math.round(r * 100)}%`, r >= 1 ? '#ffd23a' : '#d8c890']; },
  },
  // ------------------------------------------------------------------ shotguns
  Sawbuck: {
    name: 'Both Barrels', short: 'Reload speed also adds damage (up to +80%). A kill reloads one barrel.',
    text: 'Each 1% of reload speed also adds 1% damage, up to +80%. A shot that kills reloads one barrel instantly.',
    play: 'Reload speed is the best stat for this gun: it raises both its damage and its speed.', fav: ['Quick Hands', 'Heavy Rounds', 'Split Barrel'], aff: { ReloadSpeed: 2 },
    sheet: (p) => ({ dmg: 1 + Math.min(0.8, Math.max(0, p.stat('ReloadSpeed'))) }),
    shot(p, S, W, g, C) { C.mult *= 1 + Math.min(0.8, Math.max(0, p.stat('ReloadSpeed'))); },   /* (NOTES 258) a ceiling, so Speed Loader cannot double it */
    kill(p, E, C) { const S = C.S; if (C.fed || S.reserve <= 0 || S.ammo >= p.magSize(S)) return; C.fed = true; S.ammo++; S.reserve--; p.play('S_Switch', 0.6, 1.5); },
  },
  Homesteader: {
    name: 'Hold the Line', short: 'Max health and armor add damage. Hits give you shield.',
    text: '+1% damage for every 2 max health above 150 and for every point of armor, up to +150%. Each shot that hits gives you 6 shield (at most once every 0.5 s, up to 15% of your health) and knocks enemies back.',
    play: 'Build armor and max health to raise its damage, and fight up close.', fav: ['Heavy Rounds', 'Leech Rounds'],
    tough: (p) => clamp(Math.max(0, p.maxHealth - 150) / 200 + Math.max(0, p.stat('Armor')) / 100, 0, 1.5),
    sheet(p) { return { dmg: 1 + this.tough(p) }; },
    shot(p, S, W, g, C) { C.mult *= 1 + this.tough(p); },
    post(p, E, C, g, h) {
      if (!C.shielded) { C.shielded = true; p.combatShield(6); }
      if (!h.killed && !E.isBoss && h.dir) E.applyKnock(V3(h.dir.x * 130, 30, h.dir.z * 130));
    },
    hud(p) { const t = this.tough(p); return t > 0 ? [`HOLD THE LINE  +${Math.round(t * 100)}%`, '#9fd0ff'] : null; },
  },
  Stampede: {
    name: 'Stampede', short: 'Keep shooting to fire 8% faster and deal 4% more damage per shot. Reload Speed keeps part of the bonus through a reload.',
    text: 'Each shot makes the next one 8% faster and 4% stronger. The bonus resets when you stop shooting for 1 s. A reload keeps part of it, as much as your Reload Speed bonus, up to 60%. A bigger magazine lets you build a bigger bonus.',
    play: 'Keep the trigger held. Magazine size and mods that save ammo help the most.', fav: ['Extended Mag', 'Feed Loop', 'Heavy Rounds'], aff: { MagSize: 2, AmmoSave: 2 },
    shot(p, S, W, g, C) { const T = p.game.time; if (T - (g.lastT || -9) > 1) g.run = 0; C.mult *= 1 + Math.min(1, 0.04 * (g.run || 0)); g.run = (g.run || 0) + 1; g.lastT = T; },
    rate: (p, S, W, g) => 1 + Math.min(2, 0.08 * Math.max(0, (g.run || 0) - 1)),
    reload(p, S, W, g) { const k = Math.min(0.6, Math.max(0, p.stat('ReloadSpeed'))); g.run = Math.floor((g.run || 0) * k); g.keepT = p.game.time + W.reload / (1 + Math.max(-0.5, p.stat('ReloadSpeed'))) + 1; },   /* (NOTES 259) Reload Speed keeps part of the run through a reload */
    tick(p, S, W, g) { if (g.run > 0 && p.game.time - (g.lastT || 0) > 1 && p.game.time > (g.keepT || 0)) g.run = 0; },
    hud: (p, S, W, g) => (g.run > 1 ? [`STAMPEDE  +${Math.round(Math.min(2, 0.08 * (g.run - 1)) * 100)}%`, g.run > 12 ? '#ff7a4a' : '#ffb347'] : null),
  },
  "Dragon's Breath": {
    name: 'Wildfire', short: '+40% damage to burning enemies. Enemies that die while burning explode and spread the fire.',
    text: 'Deals 40% more damage to burning enemies. An enemy that dies while burning explodes and sets nearby enemies on fire. Those can explode too.',
    play: 'Set one enemy in a group on fire and the fire spreads by itself. Fire and explosion mods make it stronger.', fav: ['Incendiary', 'Blast Cap', 'Split Barrel'], aff: { ExplosionRadius: 1.5 }, proc: { Ignite: 2, Explode: 1.5 },
    pre: (p, E) => (E.burnT > 0 ? 1.4 : 1),
    post(p, E, C, g, h) { E.sgWild = p.game.time + 5; E.sgWildD = Math.max(E.sgWildD || 0, C.base * 4); },
  },
  // ------------------------------------------------------------------ machine guns
  'Iron Mule': {
    name: 'Mule Kick', short: 'Every 6th shot deals triple damage. Element mods trigger twice as often.',
    text: 'Every 6th shot deals triple damage, has a small explosion and knocks enemies down. Element mods (fire, frost, blood, shock) trigger twice as often on this gun.',
    play: 'A great gun for element mods.', fav: ['Incendiary', 'Cryo Cell', 'Arc Coil', 'Blast Cap', 'Serrated'], proc: 2,
    shot(p, S, W, g, C) { g.n = (g.n || 0) + 1; if (g.n % 6 === 0) { C.mult *= 3; C.slug = true; C.tracer = [1, 0.6, 0.2]; p.addShake(0.45); p.play('S_Blunt', 0.35, 0.8); } },
    post(p, E, C, g, h) {
      if (!C.slug || C.slugDone) return; C.slugDone = true;
      p.explodeAt(h.at, 200 * (1 + p.stat('ExplosionRadius')), C.base * 0.5, 0.5, false, false, [1, 0.6, 0.2], E);
      if (!E.dead) p.stun(E, 0.6);
    },
    hud: (p, S, W, g) => { const k = 5 - ((g.n || 0) % 6); return k === 0 ? ['BIG SHOT READY', '#ff9a3a'] : null; },
  },
  Thresher: {
    name: 'Harvest', short: 'Each kill puts 4 bullets back in the magazine, more with Magazine Size.',
    text: 'Each kill puts 4 bullets back in the magazine for free. Magazine Size raises that, up to 10.',
    play: 'Very strong against big groups. Against a single big enemy it runs out of ammo fast.', fav: ['Feed Loop', 'Rapid Bolt', 'Piercing Tip'], aff: { AmmoSave: 2 },
    kill(p, E, C) { const S = C.S, m = p.magSize(S); if (S.ammo < m) S.ammo = Math.min(m, S.ammo + Math.min(10, Math.round(4 * (1 + Math.max(0, p.stat('MagSize')))))); },   /* (NOTES 259) */
  },
  // ------------------------------------------------------------------ snipers
  Widowmaker: {
    name: 'First Blood', short: 'Double damage to enemies at full health. Headshot kills refund the bullet.',
    text: 'Deals double damage to enemies at full health. A headshot kill refunds the bullet.',
    play: 'Start fights with it, and shoot a new enemy each time.', fav: ['Marksman Scope', 'Heavy Rounds', 'Piercing Tip'], aff: { HeadshotDamage: 1.5, Damage: 1.25 },
    pre: (p, E, C) => (E.health >= E.maxHealth * 0.95 ? 2 : 1),
    kill(p, E, C, g, h) { if (!h.head || C.fed) return; C.fed = true; const S = C.S; if (S.ammo < p.magSize(S)) S.ammo++; say(p, E.pos, 'CLEAN KILL', [0.85, 0.95, 1]); },
  },
  'Railroad Spike': {
    name: 'Skewer', short: '+25% damage for each enemy the shot goes through, and it pins them in place.',
    text: 'The shot deals 25% more damage for each enemy it has already gone through and pins each one in place. Each point of Piercing adds 15% to that bonus.',
    play: 'Wait for enemies to line up, then shoot through all of them.', fav: ['Piercing Tip', 'Heavy Rounds', 'Quick Hands'],
    pierceGain: (p) => 0.25 + 0.15 * Math.max(0, p.stat('Pierce')), pin: 1.2,
  },
  // ------------------------------------------------------------------ launchers
  'Dynamite Dan': {
    // (NOTES 545) made again: it hurt him, set him off by accident and hardly lifted him. Now only a stick at his feet or one he sets off himself throws him, it costs nothing, and he lands with a blast (player.js leap)
    name: 'Blast Jump', short: 'Throw dynamite at your feet to launch yourself high into the air. It doesn’t hurt you, and you land with an explosion.',
    text: 'Dynamite thrown at your feet explodes at once and launches you high into the air in the direction you’re moving. Your dynamite never hurts you. You land with an explosion that deals about as much damage as a stick. Right click sets off all of your dynamite, which also launches you if you’re close to it. Projectile Speed shortens the fuse, down to half. You can’t aim down sights with this gun.',
    leap: true,
    fuse: (p) => Math.max(0.7, 1.4 / (1 + Math.max(0, p.stat('ProjSpeed')))),   // (NOTES 259) Projectile Speed shortens the fuse
    aimKey(p, S) {
      const G = p.game; let n = 0;
      for (const P of G.projectiles.list) if (!P.done && P.kind === 'Dynamite' && P.sx && P.sx.S === S) { P.byKey = true; G.projectiles.detonate(P, P.pos.clone()); n++; }
      if (n) p.play('S_UIMove', 0.6, 0.7); else p.play('S_Deny', 0.4);
    },
    play: 'Look down, throw, and hold the direction you want to go. Land in the middle of a group.', fav: ['Blast Cap', 'Heavy Rounds', 'Spring Step'], aff: { ExplosionRadius: 1.5 },
  },
  Boomtown: {
    name: 'Death From Above', short: 'In the air, your rockets have bigger explosions. Your own rockets launch you higher for half the health. After a rocket jump, you can fire 2 rockets before you land.',
    text: 'While you’re in the air, rockets have a 30% bigger explosion, up to 60% with Projectile Size. Your own explosions launch you a little higher and cost half the health. After a rocket jump, you can fire 2 rockets before you land.',
    play: 'Shoot at your feet to jump, then shoot down. Extra jumps keep you in the air longer.', fav: ['Spring Step', 'Heavy Rounds', 'Quick Hands'], aff: { ExplosionRadius: 1.5, AirDamage: 1.5 }, selfLaunch: 1.15, launchCost: 0.5,
    shot(p, S, W, g, C) { if (!p.grounded && p.rjAir) p.rjShots = (p.rjShots || 0) + 1;
      if (!p.grounded) { C.splashMul =   /* (NOTES 348) no damage bonus in the air now (was x1.8); the bigger blast and the launch stay */ 1.3 + 0.5 * Math.min(0.6, Math.max(0, p.stat('ProjSize'))); if (p.game.time > (g.sayT || 0)) { g.sayT = p.game.time + 2; say(p, front(p), 'DEATH FROM ABOVE', [1, 0.6, 0.3]); } } },
    can: (p) => rjCan(p),
    hud: (p) => (!p.grounded ? [p.rjAir ? `AIRBORNE  ${Math.max(0, RJ_SHOTS - (p.rjShots || 0))} LEFT` : 'AIRBORNE  BIG BLAST', '#ff9a3a'] : bjHud(p)),
  },
  'Fireworks Finale': {
    name: 'Grand Finale', short: 'Extra projectiles are full rockets. The last shot fires twice as many.',
    text: 'Extra projectiles are full-damage rockets on this gun, not half. The last shot in the magazine fires twice as many rockets.',
    play: 'Each Split Shot adds more rockets. Reload fast to get to the big last shot again.', fav: ['Split Barrel', 'Quick Hands', 'Blast Cap'], aff: { Multishot: 1.5, ReloadSpeed: 1.5 }, fullMulti: true,
    shot(p, S, W, g, C) { if (C.last) { C.pelletMul = 2; p.addShake(0.8); say(p, front(p), 'GRAND FINALE', [1, 0.6, 0.85], 1.2); } },
    hud: (p, S) => (S.ammo === 1 ? ['FINALE NEXT', '#ff9ad8'] : null),
  },
  // ------------------------------------------------------------------ energy
  'Tesla Coil': {
    name: 'Conductor', short: 'Lightning deals 5% more damage with each jump. Piercing adds jumps. Extra jumps hit the first enemy again.',
    text: 'Lightning deals 5% more damage with each jump instead of less. Each point of Piercing adds a jump. If there is no new enemy to jump to, it hits the first one again for 25% damage.',
    play: 'Strongest against groups: the last enemy in the chain takes the most damage.', fav: ['Piercing Tip', 'Arc Coil', 'Heavy Rounds'], aff: { Pierce: 2 }, proc: { Chain: 2 },
    chain: { mul: 1.05, back: 0.25, add: (p) => Math.round(Math.max(0, p.stat('Pierce'))) },
  },
  "Will-o'-Wisp": {
    name: 'Haunt', short: 'Each kill creates a ghost that flies to the nearest enemy and explodes.',
    text: 'Each kill creates a ghost that flies to the nearest enemy and explodes. Ghost kills create ghosts too, up to 5 in a chain.',
    play: 'Kill small enemies next to a big one. Their ghosts will hit it.', fav: ['Heavy Rounds', 'Blast Cap', 'Cryo Cell'], aff: { ExplosionRadius: 1.5, Damage: 1.25 },
    kill(p, E, C) {
      const gen = C.gen || 0; if (gen >= 5) return;
      const G = p.game, W = C.W, C2 = Object.assign({}, C, { gen: gen + 1, base: C.base * 0.85, seen: new Set(), hits: 0 });
      const col = [0.6, 1, 0.85];
      G.projectiles.spawn({ pos: E.pos.clone().add(V3(0, 70, 0)), vel: V3((Math.random() - 0.5) * 500, 520, (Math.random() - 0.5) * 500), damage: C2.base, splash: W.splash * (1 + p.stat('ExplosionRadius')), slow: W.slow, homing: 7, life: 4, kind: 'Orb', radius: 11, color: col, procCoef: 0.5, sx: C2, soft: true });
      G.fx.flash(E.pos, col, 80, 0.2, false);
    },
  },
  'Frostbite Beam': {
    name: 'Deep Freeze', short: 'Keep the beam on an enemy to freeze it. Frozen enemies take double damage.',
    text: 'Keep the beam on an enemy for about 1 s to freeze it for 3 s. Frozen enemies take double damage from everything except the beam. When they die, they shatter, which damages and slows nearby enemies. Bosses can’t be frozen, but take 50% more damage instead.',
    play: 'Freeze enemies, then switch to your strongest gun to finish them.', fav: ['Cryo Cell', 'Extended Mag', 'Feed Loop'], aff: { MagSize: 1.5, AmmoSave: 1.5 }, proc: { Freeze: 2 }, frost: true,
    post(p, E, C, g, h) {
      const G = p.game; if (h.killed || E.sgFrozen > G.time) return;
      E.sgFrost = (E.sgFrostT > G.time ? E.sgFrost || 0 : 0) + 1; E.sgFrostT = G.time + 1.5;
      if (E.sgFrost < (E.isBoss ? 60 : E.elite ? 34 : 22)) return;
      E.sgFrost = 0; const dur = E.isBoss ? 4 : 3;
      E.sgFrozen = G.time + dur; E.sgFrozenAmt = E.isBoss ? 0.5 : 1;
      if (!E.isBoss) p.stun(E, dur);
      G.fx.frostBurst(E.pos, 160); p.play('S_Frost', 0.7, 1.1); say(p, E.pos, E.isBoss ? 'FROSTBITTEN' : 'FROZEN', [0.6, 0.9, 1], 1.2);
    },
  },
  'Hellfire Hose': {
    name: 'Scorched Earth', short: 'Sets the ground on fire. Enemies in your fire take 25% more damage. Effect Range makes the fire bigger.',
    text: 'The flames leave the ground burning for 4 s. Effect Range makes the fire up to 80% bigger. Enemies standing in it burn and take 25% more damage from everything.',
    play: 'Shoot the ground in front of enemies so they have to walk through the fire.', fav: ['Incendiary', 'Extended Mag', 'Feed Loop'], aff: { MagSize: 1.5, AmmoSave: 1.5 }, proc: { Ignite: 2 },
    flameEnd(p, C, g, at, hit) { if (hit || !C.flameAt) { if (!C.flameHit) C.flameAt = at.clone(); if (hit) C.flameHit = true; } },
    after(p, S, W, g, C) {
      const G = p.game; if (!C.flameAt || G.time < (g.zT || 0)) return; g.zT = G.time + 0.18;
      const fl = G.phys.raycast(C.flameAt.clone().add(V3(0, 20, 0)), V3(0, -1, 0), 500); if (!fl) return;
      const P0 = fl.point;
      const rk = 1 + Math.min(0.8, Math.max(0, p.stat('ExplosionRadius')));   /* (NOTES 259) Effect Range widens the burning ground */
      for (const Z of p.gzones) if (Z.hose && Z.at.distanceTo(P0) < 120 * rk) { Z.t = 4; return; }
      let n = 0, old = -1; p.gzones.forEach((Z, i) => { if (Z.hose) { n++; if (old < 0) old = i; } }); if (n >= 16) p.gzones.splice(old, 1);
      p.gzones.push({ at: P0.clone(), r: 165 * rk, t: 4, tick: 0, dps: C.base * 6, hose: true, mark: 0.25 });
    },
  },
  // ------------------------------------------------------------------ wonder weapons
  Buzzsaw: {
    name: 'Rip Saw', short: 'Blades deal 25% more damage after every bounce, up to double. Hits make enemies bleed.',
    text: 'Blades bounce off walls, floors and enemies. Every bounce adds 25% damage, up to double. Each hit also makes the enemy bleed for 40% more. Bullet Bounce adds wall bounces, and Piercing adds enemies.',
    play: 'Fire into a group. The blade bounces from enemy to enemy and hits harder each time.', fav: ['Ricochet', 'Serrated', 'Piercing Tip'], aff: { Ricochet: 2 }, proc: { Bleed: 2 }, bounceGain: 0.25, bounceMax: 1,
    sawBounces: (p) => 2 * Math.round(Math.max(0, p.stat('Ricochet'))),
    post(p, E, C, g, h) { if (!h.killed) E.applyBleed(h.dealt * 0.4); },
  },
  Thunderhead: {
    name: 'Static', short: 'Moving builds charge: up to +150% damage and 3 more jumps. Effect Duration makes the charge last longer.',
    text: 'Moving builds charge, and standing still drains it. Effect Duration slows the drain. Each shot uses some charge. At full charge, shots deal 150% more damage, jump 3 more times and have a bigger explosion. The faster you move, the faster it charges.',
    play: 'Keep moving. Sprint, slide and dash between shots.', fav: ['Swiftness', 'Quick Step', 'Arc Coil'], proc: { Chain: 1.5 },
    tick(p, S, W, g, dt) { const sp = Math.hypot(p.vel.x, p.vel.z); const k = sp / 840; g.c = clamp((g.c || 0) + (sp > 200 ? dt * 0.3 * Math.min(4, k * k) : -dt * 0.3 / (1 + Math.max(0, p.stat('EffectDuration')))), 0, 1); },   // 840 is a plain run: anything faster fills it faster than firing drains it
    shot(p, S, W, g, C) { const c = g.c || 0; C.mult *= 1 + 1.5 * c; C.chains += Math.round(3 * c); C.splashMul = 1 + 0.5 * c; g.c = Math.max(0, c - 0.09); if (c > 0.9) p.game.fx.flash(p.game.vm.muzzleWorld(), [1, 0.95, 0.5], 90, 0.12, true); },
    hud: (p, S, W, g) => [`STATIC  ${Math.round((g.c || 0) * 100)}%`, (g.c || 0) > 0.9 ? '#fff27a' : '#d8c890'],
  },
  'Fan of Knives': {
    name: '52 Pickup', short: 'Reload early to throw all your remaining knives at once. Split Shot throws more.',
    text: 'If you reload with ammo left, you throw all of it: 3 knives per round in a wide fan, up to 5 with Split Shot, 45 at most. A bigger magazine means a bigger throw.',
    play: 'Throw a few times, then reload when enemies are close.', fav: ['Quick Hands', 'Extended Mag', 'Piercing Tip'], aff: { ReloadSpeed: 2, MagSize: 1.5 },
    reload(p, S, W, g) {
      const n = S.ammo; if (n <= 0 || S.reserve <= 0) return;
      const G = p.game, k = Math.min(45, Math.round(n * (3 + 2 * Math.min(1, Math.max(0, p.stat('Multishot')))))), dmg = W.dmg * p.evoMult(S);
      const muzzle = G.vm.muzzleWorld(), dir = new THREE.Vector3(); G.camera.getWorldDirection(dir);
      const up = new THREE.Vector3().setFromMatrixColumn(G.camera.matrixWorld, 1), prev = p.shotCtx;
      p.shotCtx = { sig: this, W, S, g, mult: 1, base: dmg, pierce: 0, chains: 0, seen: new Set(), hits: 0, gen: 0 };
      for (let i = 0; i < k; i++) p.fireProjectile(muzzle, dir.clone().applyAxisAngle(up, -(i - (k - 1) / 2) * Math.min(0.07, 1.4 / k)).add(V3(0, (Math.random() - 0.5) * 0.05, 0)).normalize(), dmg, 0.2, W);
      p.shotCtx = prev; S.ammo = 0; p.addShake(0.8); p.play('S_SwingBig', 0.8, 1.2); say(p, front(p), '52 PICKUP', [0.9, 0.9, 1], 1.2);
    },
    hud: (p, S) => (S.ammo > 0 && S.ammo < p.magSize(S) ? [`RELOAD THROWS ${Math.min(45, Math.round(S.ammo * (3 + 2 * Math.min(1, Math.max(0, p.stat('Multishot'))))))}`, '#cfd6de'] : null),
  },
  Intervention: {
    name: 'Zeroed In', short: 'Each shot that doesn’t crit adds 20% crit chance to the next one. Above 100%, shots can crit twice.',
    text: 'Each shot that misses or doesn’t crit adds 20% crit chance to the next one. A crit resets the bonus. Crit chance above 100% is the chance to crit twice, which deals 50% more damage, up to double with Crit Damage.',
    play: 'Build crit chance until every shot crits.', fav: ['Keen Sight', 'Hollow Tip', 'Marksman Scope'], aff: { CritChance: 1.5, CritDamage: 1.5 }, critCap: 9,
    critAdd: (p, E, C, g) => 0.2 * (g.pity || 0),
    crit(p, E, C, g, rolled, cc) {
      if (C.cat === undefined) { C.cat = rolled; C.dbl = rolled && cc > 1 && Math.random() < cc - 1; if (rolled) g.pity = 0; if (C.dbl) say(p, E.pos, 'DOUBLE CRIT', [0.8, 0.95, 1], 1.3); }
      return C.cat;
    },
    pre: (p, E, C) => (C.dbl ? 1.5 + 0.5 * Math.min(1, Math.max(0, p.stat('CritDamage'))) : 1),
    after(p, S, W, g, C) { if (!C.cat) g.pity = Math.min(5, (g.pity || 0) + 1); },
    hud: (p, S, W, g) => (g.pity > 0 ? [`ZEROED  +${g.pity * 20}%`, '#9fe0ff'] : null),
  },
};

// ------------------------------------------------------------------ the second rack (NOTES 431)
Object.assign(SIG, {
  'Triple Crown': {
    name: 'In Step', short: 'Hit with all 3 bullets of a burst to fire the next one 10% faster, up to 50%.',
    text: 'When all 3 bullets of a burst hit, your next burst comes 10% faster, up to 50% faster. A burst with a miss resets it.',
    play: 'Only shoot when you’re sure to hit. Big groups are easier than one far runner.', fav: ['Heavy Rounds', 'Hollow Tip', 'Extended Mag'], aff: { CritChance: 1.5 },
    shot(p, S, W, g, C) { if (!C.bstI) g.hit = 0; },
    post(p, E, C, g) { if (!C.cnt) { C.cnt = true; g.hit = (g.hit || 0) + 1; } },
    after(p, S, W, g, C) { if (!C.bstEnd) return; const was = g.run || 0; g.run = g.hit >= C.bstN ? Math.min(5, was + 1) : 0; if (g.run === 5 && was < 5) say(p, front(p), 'PERFECT BURST', GOLD); },
    rate: (p, S, W, g) => 1 + 0.1 * (g.run || 0),
    hud: (p, S, W, g) => (g.run > 0 ? [`BURSTS ${g.run * 10}% FASTER`, g.run > 4 ? '#ffd23a' : '#ffb347'] : null),
  },
  Surveyor: {
    name: 'True Line', short: 'Each headshot in a row adds 20% damage, up to +100%. A miss resets it.',
    text: 'Each headshot in a row adds 20% damage to your next shots, up to +100%. A body shot keeps the bonus. A miss resets it.',
    play: 'Take your time and aim for the head.', fav: ['Marksman Scope', 'Heavy Rounds', 'Quick Hands'], aff: { HeadshotDamage: 1.5 },
    shot(p, S, W, g, C) { C.mult *= 1 + 0.2 * (g.run || 0); if (g.run > 4) C.tracer = GOLD; },
    post(p, E, C, g, h) { if (h.head && !C.cnt) { C.cnt = true; const was = g.run || 0; g.run = Math.min(5, was + 1); if (g.run === 5 && was < 5) say(p, E.pos, 'TRUE LINE', GOLD); } },
    after(p, S, W, g, C) { if (!C.hits) g.run = 0; },
    hud: (p, S, W, g) => (g.run > 0 ? [`TRUE LINE  +${g.run * 20}%`, g.run > 4 ? '#ffd23a' : '#ffb347'] : null),
  },
  Mammoth: {
    name: 'Big Game', short: '+60% damage to elites, champions and bosses. Briefly stuns elites and champions.',
    text: 'Deals 60% more damage to elites, champions and bosses. Elites and champions are also stunned for a moment and pushed back.',
    play: 'Save both shots for something big and use another gun on small enemies.', fav: ['Heavy Rounds', 'Quick Hands', 'Piercing Tip'], aff: { ReloadSpeed: 1.5 },
    pre: (p, E) => (E.isBoss || E.elite || E.champion ? 1.6 : 1),
    post(p, E, C, g, h) { if (h.killed || E.isBoss || !(E.elite || E.champion) || p.game.time < (E.bgT || 0)) return; E.bgT = p.game.time + 1.2; p.stun(E, 1.4); if (h.dir) E.applyKnock(V3(h.dir.x * 620, 220, h.dir.z * 620)); p.game.fx.flash(h.at, [1, 0.8, 0.45], 150, 0.14, true); },
  },
  Chatterbox: {
    name: 'Settle In', short: 'Hold the trigger: up to +50% damage and 70% less spread after 3 seconds. A reload keeps half of it.',
    text: 'The longer you hold the trigger, the stronger and more accurate it gets: up to +50% damage and 70% less spread after about 3 seconds. Letting go resets it. A reload keeps half.',
    play: 'Hold the trigger and move your aim from enemy to enemy. A bigger magazine helps.', fav: ['Extended Mag', 'Feed Loop', 'Heavy Rounds'], aff: { MagSize: 1.5 },
    shot(p, S, W, g, C) { const T = p.game.time; if (T - (g.lastT || -9) > 0.45 && T > (g.keepT || 0)) g.heat = 0; const dt = Math.min(0.2, T - (g.lastT || T)); g.heat = Math.min(1, (g.heat || 0) + (dt > 0.18 ? 0 : dt / 3)); g.lastT = T; C.mult *= 1 + 0.5 * g.heat; if (g.heat > 0.98) C.tracer = [1, 0.75, 0.3]; },
    spread: (p, S, W, g) => 1 - 0.7 * (g.heat || 0),
    reload(p, S, W, g) { g.heat = (g.heat || 0) * 0.5; g.keepT = p.game.time + W.reload / (1 + Math.max(-0.5, p.stat('ReloadSpeed'))) + 0.6; },
    tick(p, S, W, g) { if (g.heat > 0 && p.game.time - (g.lastT || 0) > 0.45 && p.game.time > (g.keepT || 0)) g.heat = 0; },
    hud: (p, S, W, g) => (g.heat > 0.08 ? [`SETTLED IN  +${Math.round(g.heat * 50)}%`, g.heat > 0.98 ? '#ffd23a' : '#ffb347'] : null),
  },
  Blunderbuss: {
    name: 'Bowl Over', short: 'The explosion knocks enemies back. Enemies knocked into a wall or another enemy take half the damage again.',
    text: 'The explosion knocks enemies back. An enemy that flies into a wall or another enemy takes half of the explosion’s damage again, and so does the enemy it hits.',
    play: 'Shoot at the front of a group, or at enemies with a wall behind them.', fav: ['Split Barrel', 'Quick Hands', 'Heavy Rounds'], aff: { ReloadSpeed: 1.5 },
    shot(p, S, W, g, C) { C.bowl = new Map(); },
    post(p, E, C, g, h) { if (C.bowl && !h.killed && !E.isBoss) C.bowl.set(E, (C.bowl.get(E) || 0) + h.dealt); },
    after(p, S, W, g, C) {
      const f = p.forward(), L = (p.bowls = p.bowls || []);
      for (const [E, d] of C.bowl || []) { if (E.dead || E.anchored || E.ai === 'Flyer') continue; const k = E.champion ? 0.45 : E.elite ? 0.7 : 1; E.applyKnock(V3(f.x * 1150 * k, 330, f.z * 1150 * k)); L.push({ E, t: 0.5, dmg: Math.min(d, C.base * W.pellets) * 0.5, x: f.x, z: f.z }); }
    },
  },
  Doorknocker: {
    name: 'Straight Through', short: 'Shots go through every enemy in a line and deal 15% more damage for each. Piercing adds 10% more.',
    text: 'Each shot goes through every enemy in its way and deals 15% more damage for each one it has gone through. Each point of Piercing adds another 10%.',
    play: 'Wait for enemies to line up.', fav: ['Piercing Tip', 'Heavy Rounds', 'Quick Hands'], aff: { Pierce: 1.5 },
    shot(p, S, W, g, C) { C.pierce += 14; }, pierceGain: (p) => 0.15 + 0.1 * Math.max(0, p.stat('Pierce')),
  },
  Carpenter: {
    name: 'Nailed Down', short: 'The 8th nail pins an enemy in place for 1.5 s. Pinned enemies take 30% more damage from nails.',
    text: 'The 8th nail in an enemy pins it in place for 1.5 seconds, and nails deal 30% more damage to it while it’s pinned. An enemy can be pinned again after 4 seconds. Bosses can’t be pinned: the 8th nail deals 3 times its damage instead.',
    play: 'Pin fast or big enemies first, then deal with the rest.', fav: ['Hair Trigger', 'Extended Mag', 'Piercing Tip'], aff: { MagSize: 1.5 },
    pre: (p, E) => (E.nailT > p.game.time ? 1.3 : 1),
    post(p, E, C, g, h) {
      const T = p.game.time; if (h.killed) return; if (T - (E.nailAt || -9) > 3) E.nailN = 0; E.nailAt = T; E.nailN = (E.nailN || 0) + 1; if (E.nailN < 8 || T < (E.nailCd || 0)) return; E.nailN = 0; E.nailCd = T + 4;
      if (E.isBoss) { p.dealDamage(E, C.base * 3, h.at, h.dir, false, 0, true, 0, 0, 0, 0, [0.95, 0.9, 0.7]); return; }
      E.nailT = T + 1.5; p.stun(E, 1.5); p.game.fx.sparks(E.feet().add(V3(0, 12, 0)), V3(0, 1, 0), [1, 0.9, 0.7], 8); p.game.audio.playAt('S_HitWall', E.pos, 0.7, 0.8); say(p, E.pos, 'PINNED', [0.95, 0.9, 0.75], 0.85);
    },
  },
  Windfall: {
    name: 'Cluster', short: 'Each grenade splits into 3 small ones when it explodes.',
    text: 'Each grenade throws out 3 small ones when it explodes. Each small one deals 30% of the damage and has about half the explosion size. Projectile Size makes all of them bigger.',
    play: 'Aim for the middle of a group.', fav: ['Blast Cap', 'Quick Hands', 'Extended Mag'], aff: { ExplosionRadius: 1.5 },
    shot(p, S, W, g, C) { C.splashMul = 1 + 0.4 * Math.min(0.6, Math.max(0, p.stat('ProjSize'))); },
    pEnd(p, P, at) {
      if (P.child || !P.sx) return; const G = p.game, a0 = Math.random() * 6.28, sx = P.sx, d = P.damage * 0.3, r = P.splash * 0.55, col = P.color;
      later(p, 0.02, () => { for (let i = 0; i < 3; i++) { const a = a0 + i * 2.094; G.projectiles.spawn({ child: 1, kind: 'Apple', contact: true, pos: at.clone().add(V3(0, 26, 0)), vel: V3(Math.cos(a) * 300, 470, Math.sin(a) * 300), damage: d, splash: r, gravity: 1.25, radius: 6.5, procCoef: 0.35, life: 2, color: col, sx, soft: true }); } });
    },
  },
  Thumper: {
    name: 'Range Found', short: 'Each hit on the same enemy makes the explosions 10% bigger and 4% stronger, up to 10 times.',
    text: 'Each direct hit on the same enemy makes the explosions 10% bigger and the shots 4% stronger, up to 10 times. Switching to another enemy keeps half.',
    play: 'Keep shooting something big in the middle of a group.', fav: ['Blast Cap', 'Extended Mag', 'Heavy Rounds'], aff: { ExplosionRadius: 1.5 },
    shot(p, S, W, g, C) { const n = g.n || 0; C.splashMul = 1 + 0.1 * n; C.mult *= 1 + 0.04 * n; },
    post(p, E, C, g) { if (C.cnt) return; C.cnt = true; if (g.E === E) g.n = Math.min(10, (g.n || 0) + 1); else { g.E = E; g.n = Math.floor((g.n || 0) / 2); } g.T = p.game.time; },
    tick(p, S, W, g) { if (g.n > 0 && p.game.time - (g.T || 0) > 4 && !p.reloading) g.n = 0; },
    hud: (p, S, W, g) => (g.n > 0 ? [`EXPLOSIONS ${g.n * 10}% BIGGER`, g.n > 9 ? '#ffd23a' : '#ffb347'] : null),
  },
});
Object.assign(SIG, SIG2);   // the oddities: weapons that are not guns at all
SIG.Lawman = SIG['Lawman AR'];   // the Gold Rush became the Lawman and carries the old Lawman AR's Warrant (NOTES 168)
// A gun's favoured parts work harder on it, but only half as much harder as they first did: x2 is x1.5, x1.5 is x1.25.
{ const half = (m) => 1 + (m - 1) * 0.5;
  for (const k in SIG) { const S = SIG[k];
    if (typeof S.proc === 'number') S.proc = half(S.proc); else if (S.proc) for (const f in S.proc) S.proc[f] = half(S.proc[f]);
    if (S.aff) for (const f in S.aff) S.aff[f] = half(S.aff[f]); } }
export const sigAmp = sig2Amp, sigAfter = sig2After;
// (NOTES 214) The oddities (signatures2.js) are not guns with a rule on top: the rule IS how they fire and feed. Gated
// behind level 30 with the rest, a Come-Back Kid was one boomerang that never came back and an Old Faithful had one
// shot. Theirs is always on.
const ODD = new Set(Object.keys(SIG2));
export const sigCore = (name) => ODD.has(String(name).replace(/^Legendary /, ''));
// (NOTES 545) is there anything to gain from evolving it? An oddity's special is always on; some have more to come at level 30 (`up`)
export const evolves = (name) => !sigCore(name) || !!(SIG[String(name).replace(/^Legendary /, '')] || {}).up; Meta.evolves = evolves;
const own = (W) => (W && !globalThis.__nosig && SIG[W.legendOf || W.name] && (globalThis.__sigAll || ODD.has(W.legendOf || W.name) || Meta.gunMaxed(W.name)) && SIG[W.legendOf || W.name]) || null;   // a special works once its gun is level 30 (NOTES 116); the training ground can turn every one on (__sigAll)   // __nosig: the test harness measures a gun with and without its rule
export const sigOf = (W) => { const s = own(W), K = W && W.legend ? perkOf(W) : null; return K ? withPerk(s, K) : s; };   // (NOTES 568) a legendary gun's perk, laid over its special
// a gun's own running state lives on its slot and is thrown away when the slot holds a different gun
export function sigState(S) { if (!S.sg || S.sg.def !== S.def) S.sg = { def: S.def }; return S.sg; }
// how much more often an on-hit part of kind `fx` goes off on this gun
export const sigProc = (sig, fx) => (!sig || !sig.proc ? 1 : typeof sig.proc === 'number' ? sig.proc : sig.proc[fx] || 1);

// Things that outlive the shot and the gun: delayed blasts, and what happens when something poisoned, burning or frozen
// dies. They work whichever gun is in your hands by then, which is what makes a two-gun plan worth having.
export function sigTick(p, dt) {
  const G = p.game, Q = p.sgQ;
  if (Q && Q.length) for (let i = Q.length - 1; i >= 0; i--) { Q[i].t -= dt; if (Q[i].t <= 0) { const f = Q[i].fn; Q.splice(i, 1); f(); } }
  p.sgFxT = (p.sgFxT || 0) - dt;
  if (p.sgFxT <= 0) {
    p.sgFxT = 0.22;
    for (const E of G.enemies) if (!E.dead && E.sgFrozen > G.time) G.fx.add({ pos: E.pos.clone().add(V3((Math.random() - 0.5) * 50, 20 + Math.random() * 90, (Math.random() - 0.5) * 50)), life: 0.4, size0: 50, size1: 90, rot: Math.random() * 360, c0: [0.85, 0.96, 1, 0.9], c1: [0.5, 0.8, 1, 0], fadeOut: 0.6, tex: 'FX_Snow', kind: 'add', glow: 1.6 });
  }
  if (p.bowls && p.bowls.length) for (let i = p.bowls.length - 1; i >= 0; i--) {   // (NOTES 431) thrown by the Blunderbuss: into a wall, or into somebody
    const B = p.bowls[i], E = B.E; B.t -= dt; if (E.dead || B.t <= 0) { p.bowls.splice(i, 1); continue; }
    const dir = V3(B.x, 0, B.z); let hit = null; if (B.t < 0.46) { for (const O of G.enemies) if (O !== E && !O.dead && !O.emerging && !O.burrowed && Math.abs(O.pos.y - E.pos.y) < 130 && (O.pos.x - E.pos.x) * B.x + (O.pos.z - E.pos.z) * B.z > 0 && Math.hypot(O.pos.x - E.pos.x, O.pos.z - E.pos.z) < 62 * ((E.bodyScale || 1) + (O.bodyScale || 1)) * 0.75) { hit = O; break; } }
    const wall = !hit && G.phys.raycast(E.pos, dir, 70 + 30 * (E.bodyScale || 1)); if (!hit && !(wall && Math.abs(wall.normal.y) < 0.4)) continue;
    p.bowls.splice(i, 1); const at = E.pos.clone(); G.fx.puff(at, [0.8, 0.72, 0.6], 70, 0.4); G.audio.playAt('S_Blunt', at, 0.7, 0.85, 0.1);
    p.dealDamage(E, B.dmg, at, dir, false, 0, true, 0, 0, 0, 0, [1, 0.8, 0.45]); if (hit && !hit.dead) { p.dealDamage(hit, B.dmg, hit.pos.clone(), dir, false, 0, true, 0, 0, 0, 0, [1, 0.8, 0.45]); if (!hit.dead) hit.applyKnock(V3(B.x * 520, 180, B.z * 520)); }
  }
  sig2Tick(p, dt); perkTick(p, dt);
  if (p.wield || p.slot.def < 0) return;
  const W = DATA.weapons[p.slot.def], sig = sigOf(W);
  if (sig && sig.tick) sig.tick(p, p.slot, W, sigState(p.slot), dt);
}
export function sigDeath(p, E, head) {
  const G = p.game, T = G.time, at = E.pos.clone();
  // a kill the shot did not see happen (it bled out a moment later, or a co-op host confirmed it) still belongs to the gun
  const L = E.sgLast;
  if (!E.sgKilled && L && T - L.t < 1.5 && L.C.sig && L.C.sig.kill) { E.sgKilled = true; L.C.sig.kill(p, E, L.C, L.C.g, { head: !!head, at, killed: true, dealt: 0, crit: false, dir: null }); }
  E.sgLast = null;
  const ven = E.sgVenom > T ? (E.bleeds || []).filter((b) => b[2] === 1) : [];   // Copperhead: the poison moves on. (NOTES 587) Only what bullets put there (1): what has jumped here (2) stays. All of it used to go on to everybody near, again and again, and a crowd was gone from one kill
  if (ven.length) {
    const total = ven.reduce((a, b) => a + b[0], 0) * Math.max(0.5, ...ven.map((b) => b[1])) * 0.5;
    G.fx.puff(at.clone().add(V3(0, 50, 0)), [0.45, 0.9, 0.3], 120, 0.7); G.fx.ring(E.feet(), 380, [0.45, 0.9, 0.3], 0.35);
    for (const O of near(G, at, 380, E)) { const B = O.bleeds || [], i = B.findIndex((b) => b[2] === 2); if (i >= 0) { if (B[i][0] * B[i][1] >= total) continue; B.splice(i, 1); } O.applyBleed(total, true, 2); }   // one dose of this at a time, the stronger one
  }
  if (E.sgWild > T && E.burnT > 0) {                                      // Dragon's Breath: the fire moves on
    const dmg = E.sgWildD || 100, dps = E.burnDps;
    later(p, 0.16, () => {
      const R = 300 * (1 + p.stat('ExplosionRadius'));
      for (const O of near(G, at, R, E)) { O.applyBurn(Math.max(dps, dmg * 0.1), 3); O.sgWild = G.time + 5; O.sgWildD = Math.max(O.sgWildD || 0, dmg * 0.8); }
      G.fx.fireBurst(at, R * 0.8); p.explodeAt(at, R, dmg, 0, true, false, [1, 0.5, 0.12], null);
    });
  }
  if (E.sgFrozen > T) {                                                   // Frostbite Beam: frozen things shatter
    const dmg = Math.min(E.maxHealth * 0.3, 4000);
    later(p, 0.05, () => {
      G.fx.frostBurst(at, 330); G.audio.playAt('S_ShieldBreak', at, 0.7, 1.3);
      for (const O of near(G, at, 330, E)) { O.applySlow(0.6, 3); p.dealDamage(O, dmg, O.pos, O.pos.clone().sub(at).normalize(), false, 0, true, 0, 0, 0, 0, [0.6, 0.9, 1]); }
    });
  }
}

// the card text every station shows: the gun's rule in a line
for (const W of DATA.weapons) { const s = SIG[W.legendOf || W.name]; if (s) { W.base = W.desc; W.desc = `${s.name}: ${s.short}`; } }
// (NOTES 259) the mods each live gun's special gets more from, shown under the special at the Mutation Bench
export const READS = {
  'Saloon Six': ['mag', 'drum'], Copperhead: ['eldmg'], Sidewinders: ['split'], Rustler: ['dur'], 'Quarter Horse': ['bounce'], Lawman: ['mag', 'drum'],
  Sawbuck: ['reload', 'light'], Homesteader: ['vit', 'armor'], Stampede: ['reload', 'light'], 'Iron Mule': ['fire', 'ice', 'blood', 'shock', 'range'], Thresher: ['mag', 'drum'],
  'Dynamite Dan': ['speed'], Boomtown: ['size'], 'Tesla Coil': ['pierce'], "Will-o'-Wisp": ['range'], 'Hellfire Hose': ['range', 'speed'], Buzzsaw: ['bounce'], Thunderhead: ['dur'],
  'Fan of Knives': ['split'], Intervention: ['critx'], 'Come-Back Kid': ['bounce', 'rate'], Whaler: ['reload', 'light'], 'William Tell': ['head', 'reload'],
  'Long Rider': ['pierce', 'head'], "Dragon's Breath": ['fire', 'range'], 'Triple Crown': ['rate', 'crit'], Surveyor: ['head'], Mammoth: ['reload', 'light'], Chatterbox: ['mag', 'drum'], Blunderbuss: ['reload', 'split'], Doorknocker: ['pierce'], Carpenter: ['mag', 'drum'], Windfall: ['size', 'range'], Thumper: ['range', 'mag'],
  'Loaded Dice': ['split', 'range'], Gusher: ['mag', 'range', 'speed'], 'Old Faithful': ['range', 'speed', 'rate'],
};
