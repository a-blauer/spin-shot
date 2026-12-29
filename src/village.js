// Thimblewick at run time: puts you in the village (no enemies, no guns out, the sky open), stands its people in their
// places, and sets out the things you use: the shop counter, your wardrobe, the casino's tables and machines, and the
// Way Down. Using one calls game.onVillage(kind, arg), which main.js answers with the right window.
import * as THREE from 'three';
import { V } from './mapkit.js';
import { Interactable } from './interact.js';
import { ARENAS, VILLAGE_IDX } from './map_descent.js';
import { VSPOTS } from './map_village.js';
import { buildCharacter, animateCharacter, compactCharacter } from './character.js';
import { DEFAULT_LOOK, COSMETICS } from './cosmetics.js';
import { buildPortal, tickPortal } from './portal.js';
import { Meta, UNLOCK_AT } from './meta.js';
import { levels, levelOf } from './levels.js';
import { makeSign, signFontsReady } from './village_signs.js';
import { CasinoRigs } from './casino_world.js';
import { FEAT } from './data.js';
import { Net } from './net.js';
import { GNOME_LOOK, gnomeOf } from './town.js';
import { Meter } from './range.js';
import { VillageLife } from './village_life.js';

// the people of the village, dressed from the same wardrobe as you
const look = (o) => { const L = Object.assign({}, DEFAULT_LOOK, o); for (const k of Object.keys(o)) if (COSMETICS[k] && !COSMETICS[k].some((I) => I.id === o[k])) L[k] = DEFAULT_LOOK[k]; return L; };
const PEOPLE = {
  // the three brought home from the bottom of the Descent: here only once rescued
  gunshop: { name: 'Pennywhistle', look: GNOME_LOOK.forge, need: 'forge' },
  trainer: { name: 'Old Hobnail', look: GNOME_LOOK.trainer, need: 'trainer' },
  lectern: { name: 'Mother Inkcap', look: GNOME_LOOK.lectern, need: 'lectern' },
  shop: { name: 'Mossbottom', look: look({ hat: 'acorn', outfit: 'apron', beard: 'round', haircol: 'grey', nose: 'potato', tone: 't3', hatcol: 'mustard', face: 'none' }) },
  mods: { name: 'Fernwick', look: look({ hat: 'mushroom', outfit: 'apron', face: 'specs', beard: 'forked', haircol: 'snow', nose: 'long', tone: 't6' }) },   // the mycologist at the Mutation Bench
  records: { name: 'Penwick', look: look({ hat: 'gnome', hatcol: 'navy', hattip: 'tassel', outfit: 'pinstripe', face: 'specs', neck: 'bowtie', beard: 'long', haircol: 'snow', nose: 'long', tone: 't2' }) },
  gate: { name: 'Old Brannock', look: look({ hat: 'cap', outfit: 'rancher', beard: 'braid', haircol: 'ginger', nose: 'bulb', tone: 't9', back: 'pack' }) },
  roulette: { name: 'Pip', look: look({ hat: 'gambler', outfit: 'quilted', beard: 'short', haircol: 'black', nose: 'button', tone: 't9', hatcol: 'red' }) },
  blackjack: { name: 'Dame Fennel', look: look({ hat: 'curl', hatcol: 'plum', outfit: 'drifter', body: 'f', beard: 'none', stache: 'none', hair: 'long', haircol: 'auburn', nose: 'pointed', tone: 't1', blush: 'rosy' }) },
  dice: { name: 'Clatterby', look: look({ hat: 'jester', hatcol: 'teal', hattip: 'bell', outfit: 'singlet', beard: 'forked', haircol: 'brown', nose: 'hook', tone: 't4' }) },
};
const FOLK = [
  look({ hat: 'mushroom', outfit: 'rancher', beard: 'curly', haircol: 'blonde', tone: 't10' }), look({ hat: 'stocking', hatcol: 'forest', outfit: 'drifter', beard: 'twin', haircol: 'grey', tone: 't2' }),
  look({ hat: 'wizard', hatcol: 'plum', hattip: 'star', outfit: 'duster', beard: 'wizard', haircol: 'snow', tone: 't3' }), look({ hat: 'pot', outfit: 'apron', beard: 'none', stache: 'walrus', haircol: 'dkbrown', tone: 't11' }),
  look({ hat: 'gnome', hatcol: 'pink', outfit: 'quilted', beard: 'braid', haircol: 'ginger', tone: 't1', hattip: 'flower' }),
];
// what each says when you walk up, before you open their window
const HELLO = {   // (NOTES 308) plain: who they are and what they do
  gunshop: ['I sell rings and earrings.', 'I get new jewelry after every level.'],
  trainer: ['Spend class points here to improve your abilities.', 'Ready to train?'],
  lectern: ['I can combine two rank 10 mods into one.', 'Bring me two rank 10 mods.'],
  mods: ['Equip and rank up your mods here.', 'Got new mods? Let’s equip them.'],
  shop: ['Hats, boots and coats.', 'New clothes in stock.'],
  gate: ['Pick a level here and go.', 'Gather your party first.'],
  records: ['Your challenges and mastery level are in the book.', 'Rewards to claim? Come in.'],
  roulette: ['Red or black? Place your bets.'], blackjack: ['Twenty-one. Take a seat.'], dice: ['Over or under? Place your bet.'],
};

const FOLK_KEPT = new Map(), SIGNS_KEPT = []; let towns = 0;
export class Village {
  constructor(game) {
    this.nth = ++towns; this.g = game; this.on = false; this.built = false; this.people = []; this.uses = []; this.t = 0;
    this.A = ARENAS[VILLAGE_IDX];
    this.rng = { on: false, slots: [], meter: new Meter(), seen: new Map(), saved: null };   // (NOTES 323) the Firing Range
  }
  // local village coordinates to the world (three.js x, z)
  w(x, y) { return [this.A.c[0] + x, this.A.c[1] + y]; }
  // ---- arrive in the village: everything put away, the sky out, standing on the south road looking up the valley
  enter() {
    const g = this.g, P = g.player; if (!this.A) return; g.phys.use(VILLAGE_IDX);
    if (!this.built) this.build();
    this.on = true; g.village = this;
    g.phase = 'Village'; g.phaseTimer = 0; g.round = 0;
    if (g.descent) { g.descent.wipe(); g.descent.arena = VILLAGE_IDX; g.descent.room = 0; }
    for (const E of g.enemies) E.remove = true; g.hazards.clear();
    g.world.showChunk(VILLAGE_IDX); g.guard.enter(VILLAGE_IDX, this.A);
    g.env.noSky = false;
    for (const p of this.people) p.root.visible = !p.need || Meta.gnomeHome(p.need); for (const I of this.uses) { I.enabled = true; I.group.visible = true; } for (const M of this.signs || []) { M.visible = true; if (M.userData.redraw) M.userData.redraw(); } if (this.life) this.life.show(true); if (this.rigs) this.rigs.visible = true;
    this.spawn();
    g.vm.hidden = true;
    try { g.navRebuild(P.pos); } catch (e) { /* the village is off the rooms' walking grid: nothing walks here */ }
  }
  spawn() {
    const P = this.g.player, [sx, sy, yaw] = VSPOTS.spawn, [x, y] = this.w(sx, sy);
    const n = this.g.net.active ? (this.g.net.role === 'client' ? 1 + Math.random() * 1.1 : 0) : 0, a = Math.random() * 6.28;
    P.pos.set(x + Math.cos(a) * 160 * n, 120, y + Math.sin(a) * 160 * n); P.vel.set(0, 0, 0); P.yaw = yaw; P.pitch = -0.04;
    if (P.dead) P.revive(); P.health = P.maxHealth;
  }
  // leaving for a run: the village stays built, its people and stations hidden
  leave() {
    this.rangeOut();
    const g = this.g; this.on = false; g.village = null; g.env.noSky = !!g.map.noSky;
    for (const p of this.people) p.root.visible = false; for (const I of this.uses) { I.enabled = false; I.group.visible = false; } for (const M of this.signs || []) M.visible = false; if (this.life) this.life.show(false); if (this.rigs) this.rigs.visible = false;
    g.vm.hidden = false; if (this.mark) this.mark.visible = false;
  }
  // (NOTES 553) one of the townsfolk, dressed, posed and drawn together. It takes a tenth of a second and more, there are some thirty of them, and the town is made anew each time you come home: they are kept, and move from the town that was into the one that is
  folk(L, pose) {
    const k = JSON.stringify([L, pose]); let Q = FOLK_KEPT.get(k); if (!Q) FOLK_KEPT.set(k, Q = []); let root = Q.find((o) => o.userData.town !== this.nth); if (root) { root.removeFromParent(); root.userData.town = this.nth; return root; }
    root = buildCharacter(L, { hands: VillageLife.hands(pose) }); if (root.userData.rig && root.userData.rig.gun) root.userData.rig.gun.visible = false;
    compactCharacter(root, true);   // (NOTES 210) ninety draw calls a villager down to about fifteen
    VillageLife.pose(root, pose);   // (NOTES 415) and then to three or four: a gnome who only stands needs no joints
    root.userData.town = this.nth; root.userData.kept = true; Q.push(root); return root;
  }
  // ---- the people and the things to use
  build() {
    const g = this.g; this.built = true;
    const person = (key, [x, y, yaw], L, name, pose = {}) => {
      const root = this.folk(L, pose), [wx, wy] = this.w(x, y); root.position.set(wx, 0, wy); root.rotation.set(0, yaw + Math.PI, 0); root.scale.setScalar(1); root.visible = true;
      g.scene.add(root); const p = { key, root, name, yaw0: yaw, yaw, at: [wx, wy], t: Math.random() * 10, said: 0, need: '' }; this.people.push(p); return p;
    };
    for (const k of ['shop', 'gunshop', 'trainer', 'lectern', 'gate', 'records', 'mods']) { const p = person(k, (VSPOTS[k] || VSPOTS.gunshop).npc, PEOPLE[k].look, PEOPLE[k].name); p.need = PEOPLE[k].need || ''; }
    if (FEAT.casino) for (const k of ['roulette', 'blackjack', 'dice']) person(k, VSPOTS.casino[k].npc, PEOPLE[k].look, PEOPLE[k].name);   // the casino is closed (NOTES 110)
    VSPOTS.folk.forEach((f, i) => f[3] || person('folk', f, FOLK[i % FOLK.length], ''));   // (who sits is in village_life.js)
    this.life = new VillageLife(this, VSPOTS, person, look);   // (NOTES 415) the stallkeepers, the walkers, the children and the animals
    // a thing to use: a prompt within reach, and E opens its window
    const use = (kind, [x, y], prompt, arg, r = 210, can = null) => {
      const [wx, wy] = this.w(x, y), I = new Interactable(g, 'Quest', V(wx, wy, 0), 0, 0, -1, '', V(100, 100, 100));
      I.useRadius = r; I.village = kind;
      I.q = { usable: () => this.on, prompt: () => prompt(), use: () => { if (can && !can()) return; if (g.onVillage) g.onVillage(kind, arg); } };
      g.scene.add(I.group); g.interactables.push(I); this.uses.push(I); return I;
    };
    use('shop', VSPOTS.shop.at, () => `[F] Clothes  -  Mossbottom\nSpores: ${Meta.spores().toLocaleString()}`, null, 260);
    // the rescued: each station stands empty, and tells you so, until its gnome is home
    const lost = (id) => `Unlocks when you clear level ${UNLOCK_AT[id]}.`;   // stations open as levels are cleared (NOTES 111)
    use('gunshop', VSPOTS.gunshop.at, () => (Meta.gnomeHome('forge') ? `[F] The Jeweler  -  Pennywhistle` : `The Jeweler's shop is closed.\n${lost('forge')}`), null, 260, () => Meta.gnomeHome('forge'));
    use('trainer', VSPOTS.trainer.at, () => (Meta.gnomeHome('trainer') ? '[F] The Training Yard  -  Old Hobnail\nImprove each class’s abilities' : `The Training Yard is closed.\n${lost('trainer')}`), null, 300, () => Meta.gnomeHome('trainer'));
    use('lectern', VSPOTS.lectern.at, () => { if (!Meta.gnomeHome('lectern')) return `The Lectern is closed.\n${lost('lectern')}`; return `[F] The Lectern  -  Mother Inkcap${Meta.shards() ? `\nPsiloshards: ${Meta.shards()}` : ''}`; }, null, 260, () => Meta.gnomeHome('lectern'));
    use('records', VSPOTS.records.at, () => { const n = Meta.claimable().length; return `[F] Hall of Records  -  Penwick\n${n ? `${n} reward${n > 1 ? 's' : ''} to claim` : 'Your mastery level and challenges'}`; }, null, 250);
    use('mods', VSPOTS.mods.at, () => `[F] The Mutation Bench  -  Fernwick\nSpores: ${Meta.spores().toLocaleString()}  -  mods found: ${Meta.modsOwned().length}`, null, 280);   // in the Mycelarium (NOTES 113)
    use('wardrobe', VSPOTS.wardrobe.at, () => '[F] Wardrobe\nChange your clothes', null);
    use('rangeguns', VSPOTS.range.rack, () => '[F] Gun Rack\nTry any gun you own', null, 240);   // (NOTES 324)
    use('wardrobe', VSPOTS.wardrobe.mirror, () => '[F] Mirror\nChange your clothes', null);
    if (FEAT.casino) {
      use('roulette', VSPOTS.casino.roulette.at, () => '[F] Roulette', null);
      use('blackjack', VSPOTS.casino.blackjack.at, () => '[F] Blackjack', null);
      use('dice', VSPOTS.casino.dice.at, () => '[F] High-Low dice', null);
      VSPOTS.casino.slots.forEach((s, i) => use('slots', s, () => '[F] Slot machine', i, 150));
    }
    // the Way Down: the same arch as the rooms' doors, lit gold, its words over it
    const gate = use('gate', VSPOTS.gate.at, () => { if (this.g.net.role === 'client') return '[F] The Way Down\nThe host chooses the level'; const n = Math.min(levels().length, Meta.levelsCleared() + 1), L = levelOf(n); return `[F] The Way Down\nChoose a level  -  next: Level ${L.n}, ${L.name}`; }, null, 330);
    buildPortal(gate, 1, 0xffcd5a, false);
    // the painted signs, once the village's lettering has loaded
    this.signs = [];
    signFontsReady().then(() => VSPOTS.signs.forEach((S, i) => { let M = SIGNS_KEPT[i]; if (!M) { const [x, y] = this.w(S.at[0], S.at[1]); M = SIGNS_KEPT[i] = makeSign(S.kind, S.o, new THREE.Vector3(x, S.at[2], y), new THREE.Vector3(S.face[0], 0, S.face[1]), S.h, S.glow || 0); M.userData.kept = true; } M.removeFromParent(); M.visible = this.on; g.scene.add(M); this.signs.push(M); if (this.on && M.userData.redraw) M.userData.redraw(); }));   // (NOTES 553) painted once and taken along from town to town, as the folk are: it took a second each time you came home
    this.gate = gate;
    if (FEAT.casino) this.rigs = new CasinoRigs(this);
    for (const I of this.uses) { I.enabled = false; I.group.visible = false; }
  }
  // a gold diamond turning over Penwick's head while rewards wait to be claimed (checked twice a second)
  recMark(p, t) {
    if (!this.mark) { this.mark = new THREE.Mesh(new THREE.OctahedronGeometry(13, 0), new THREE.MeshBasicMaterial({ color: 0xffcd5a })); this.mark.scale.set(1, 1.5, 1); this.g.scene.add(this.mark); this.markOn = false; this.markT = 0; }
    if (t - this.markT > 0.5) { this.markT = t; this.markOn = Meta.claimable().length > 0; }
    this.mark.visible = this.on && this.markOn; if (!this.mark.visible) return;
    this.mark.position.set(p.at[0], 236 + Math.sin(t * 2.4) * 8, p.at[1]); this.mark.rotation.y = t * 1.6;
  }
  // ---- every frame in the village
  tick(dt) {
    if (!this.on) return;
    const g = this.g, P = g.player, t = (this.t += dt);
    if (P.health < P.maxHealth) P.health = P.maxHealth;
    this.tickRange(dt);
    if (this.gate) tickPortal(this.gate, g, dt);
    // people: an easy idle; they turn to face you when you come near, and say hello once in a while
    if (this.life) this.life.tick(dt);
    for (const p of this.people) {
      if (p.life && (p.life.walk || p.life.kid || p.life.sit)) continue;   // village_life.js moves these
      if (!p.life) p.t += dt; const dx = P.pos.x - p.at[0], dz = P.pos.z - p.at[1], d = Math.hypot(dx, dz);
      const want = d < 520 ? Math.atan2(-dx, -dz) : p.yaw0;   // a yaw faces (-sin, -cos): toward you
      let dy = ((want - p.yaw + Math.PI * 3) % (Math.PI * 2)) - Math.PI; p.yaw += dy * Math.min(1, dt * 4);
      p.root.rotation.y = p.yaw + Math.PI;
      animateCharacter(p.root, p.t, 0, { preview: true, rest: true });
      // a gnome still lost in the Descent says nothing
      if (p.key !== 'folk' && p.root.visible && d < 420 && t - p.said > 25 && HELLO[p.key]) { p.said = t; const L = p.key === 'records' && Meta.claimable().length ? ['You have rewards to claim.'] : HELLO[p.key]; g.hud.toast(`${p.name}: “${L[Math.floor(Math.random() * L.length)]}”`, '#f4e4c0'); }
      if (p.key === 'records') this.recMark(p, t);
    }
    // fireflies drifting over the grass and round the pond, and smoke from the chimneys
    this.ff = (this.ff || 0) + dt * 14;
    while (this.ff >= 1) {
      this.ff -= 1;
      const a = Math.random() * 6.28, r = 300 + Math.random() * 2200, pos = new THREE.Vector3(P.pos.x + Math.cos(a) * r, 60 + Math.random() * 220, P.pos.z + Math.sin(a) * r);
      g.fx.add({ pos, vel: new THREE.Vector3((Math.random() - 0.5) * 40, (Math.random() - 0.3) * 20, (Math.random() - 0.5) * 40), drag: 0.1, life: 2.4 + Math.random() * 2, size0: 7, size1: 3, c0: [1, 0.92, 0.5, 0.9], c1: [1, 0.8, 0.3, 0], fadeIn: 0.5, tex: 'FX_Glow', kind: 'add', glow: 1.4 });
    }
    for (const M of this.signs || []) if (M.userData.tick) M.userData.tick(dt);
    if (this.rigs) { this.rigs.tick(dt); this.rigs.tickLabels(dt); this.watch(); }
    // smoke curling up from the chimneys, and the campfire: flames, sparks, and its light breathing
    this.sm = (this.sm || 0) + dt * 5;
    while (this.sm >= 1) { this.sm -= 1; for (const [x0, y0, z] of VSPOTS.smoke) { if (Math.random() < 0.55) continue; const [x, y] = this.w(x0, y0); g.fx.add({ pos: new THREE.Vector3(x + (Math.random() - 0.5) * 20, z, y + (Math.random() - 0.5) * 20), vel: new THREE.Vector3(18 + Math.random() * 14, 55 + Math.random() * 25, 6), drag: 0.25, life: 4 + Math.random() * 2, size0: 36, size1: 150, c0: [0.86, 0.84, 0.82, 0.32], c1: [0.9, 0.88, 0.86, 0], tex: 'FX_Smoke', kind: 'fx' }); } }
    { const [fx, fy] = this.w(VSPOTS.fire[0], VSPOTS.fire[1]); this.fl = (this.fl || 0) + dt * 30;
      if (Math.random() < dt * 5) g.fx.add({ pos: new THREE.Vector3(fx + (Math.random() - 0.5) * 30, 150, fy + (Math.random() - 0.5) * 30), vel: new THREE.Vector3(6, 40 + Math.random() * 20, 0), drag: 0.3, life: 1.8, size0: 16, size1: 64, c0: [0.95, 0.93, 0.9, 0.26], c1: [1, 1, 1, 0], tex: 'FX_Smoke', kind: 'fx' });   // the pot steams
      while (this.fl >= 1) { this.fl -= 1; const a = Math.random() * 6.28, r = Math.random() * 26; g.fx.add({ pos: new THREE.Vector3(fx + Math.cos(a) * r, 22, fy + Math.sin(a) * r), vel: new THREE.Vector3((Math.random() - 0.5) * 20, 90 + Math.random() * 70, (Math.random() - 0.5) * 20), drag: 0.6, life: 0.5 + Math.random() * 0.4, size0: 34 + Math.random() * 20, size1: 6, c0: [1, 0.72, 0.3, 0.95], c1: [1, 0.3, 0.08, 0], tex: 'FX_Flame', kind: 'add', glow: 1.6 }); if (Math.random() < 0.12) g.fx.add({ pos: new THREE.Vector3(fx, 40, fy), vel: new THREE.Vector3((Math.random() - 0.5) * 60, 150 + Math.random() * 120, (Math.random() - 0.5) * 60), drag: 0.3, life: 1.4, size0: 5, size1: 2, c0: [1, 0.8, 0.4, 1], c1: [1, 0.4, 0.1, 0], tex: 'FX_Glow', kind: 'add', glow: 2 }); } }
    // the casino hums when you are near it
    if (FEAT.casino && g.audio && g.audio.loop) { const [cx, cy] = this.w(VSPOTS.casino.c[0], VSPOTS.casino.c[1]), d = Math.hypot(P.pos.x - cx, P.pos.z - cy); g.audio.loop('S_AmbCasino', Math.max(0, Math.min(0.35, (2600 - d) / 3000))); }
  }
  // ---- the Firing Range (NOTES 323): step past its gate and your loadout's guns are in your hands, the lanes fill with
  // dummies that never fall, and the damage you deal is counted (hud.js draws the count); step back out and the guns go away
  inRange() { const R = VSPOTS.range, P = this.g.player, x = P.pos.x - this.A.c[0], y = P.pos.z - this.A.c[1]; return !!R && x < R.x1 + 40 && x > R.x0 - 200 && y > R.y0 - 60 && y < R.y1 + 60; }
  tickRange(dt) {
    if (this.g.abPrev) return;   // (NOTES 417) the Training Yard's preview is using it
    const g = this.g, R = this.rng, inR = this.inRange() && !g.player.dead;
    if (inR && !R.on) this.rangeIn(); else if (!inR && R.on) this.rangeOut();
    if (!R.on) return;
    for (const S of R.slots) { const E = S.E;
      if (E && !E.dead) { E.pos.x = S.at.x; E.pos.z = S.at.z; if (E.vel) { E.vel.x = 0; E.vel.z = 0; } E.attackDamage = 0; if (E.health < E.maxHealth * 0.2) E.health = E.maxHealth * 0.5; }
      else { S.deadT = (S.deadT || 0) + dt; if (S.deadT > 1) { S.E = this.rangeDummy(S.at); S.deadT = 0; } } }
    let dmg = 0;
    for (const S of R.slots) { const E = S.E; if (!E) continue; const was = R.seen.get(E), now = E.dead ? 0 : E.health; if (was !== undefined && was > now) dmg += was - now; R.seen.set(E, now); }
    for (const E of R.seen.keys()) if (!g.enemies.includes(E)) R.seen.delete(E);
    R.meter.add(g.time || 0, dmg, 0);
  }
  rangeDummy(at) {
    const g = this.g, def = (g.map && g.map.enemies && g.map.enemies[0]) || 0, E = g.spawnEnemy(def, at.clone(), false, -1, 1, 1, 0, false);
    E.rangeTarget = true; E.noDrops = true; E.attackDamage = 0; E.maxHealth = 1e9; E.health = 5e8; E.emerge = 0;   // never at full health (no first-hit bonuses), never falls
    this.rng.seen.set(E, E.health); return E;
  }
  rangeIn() {
    const g = this.g, P = g.player, R = this.rng, RS = VSPOTS.range; R.on = true; Meta.setPractice(true);   // (NOTES 324) nothing here counts toward progress
    R.saved = { w: P.weapons.map((S) => Object.assign({}, S)), active: P.active };
    if (!P.cls || P.cls.id !== Meta.cls()) P.setClass(Meta.cls());
    const picks = Meta.loadout().map((n) => g.data.weapons.findIndex((w) => w.name === n)).filter((i) => i >= 0);
    if (P.cls.id === 'sniper') { const si = g.data.weapons.findIndex((w) => w.name === Meta.gunNow('Intervention')); if (si >= 0 && !picks.includes(si)) picks.push(si); }
    P.weapons.forEach((S) => { S.def = -1; S.cores = []; S.mods = []; S.sg = null; }); P.active = 0;
    for (const d of picks.length ? picks : [0]) P.giveWeapon(d);
    P.switchTo(0); P.refillAll(); P.recompute(); g.vm.hidden = false; g.vm.setWeapon(P.weapons[0].def, 0, false);
    // the dummies: one close, three side by side (splash), four in a row (pierce), one far off
    const lay = [[[6, 0]], [[12, -70], [12, 0], [12, 70]], [[16, 0], [17.2, 0], [18.4, 0], [19.6, 0]], [[25, 0]]];
    R.slots = [];
    lay.forEach((L, i) => { for (const [m, off] of L) { const [x, z] = this.w(RS.line - m * 100, RS.lanes[i] + off), at = new THREE.Vector3(x, 0, z); R.slots.push({ at, E: this.rangeDummy(at), deadT: 0 }); } });
    R.meter.reset();
    g.hud.toast('Firing Range: try your loadout guns here. Your damage is shown at the top left.', '#ffd27a');
  }
  // (NOTES 324) the rack: the guns in your hands now, and swapping the one you hold for any gun you own
  rangeGuns() { const P = this.g.player, D = this.g.data.weapons, a = P.weapons[P.active], L = P.weapons.filter((S) => S.def >= 0).map((S) => D[S.def].name); return a && a.def >= 0 ? [D[a.def].name, ...L.filter((n) => n !== D[a.def].name)] : L; }
  rangeEquip(name) {
    const g = this.g, P = g.player, d = g.data.weapons.findIndex((w) => w.name === name); if (d < 0) return;
    if (!this.rng.on) return;
    const have = P.weapons.findIndex((S) => S.def === d); if (have >= 0) { P.switchTo(have); g.vm.setWeapon(d, 0, false); return; }
    const S = P.weapons[P.active]; S.def = d; S.tier = 0; S.cores = []; S.mods = []; S.sg = null; P.refillAll(); P.recompute(); g.vm.setWeapon(d, 0, false);
    this.rng.meter.reset(); g.hud.toast(`${name} equipped`, '#ffd27a');
  }
  rangeOut() {
    const R = this.rng; if (!R.on) return; R.on = false; const g = this.g, P = g.player; Meta.setPractice(false);
    for (const S of R.slots) { const E = S.E; if (E && !E.dead) { E.dead = true; E.remove = true; if (E.puppet) E.puppet.visible = false; } }
    R.slots = []; R.seen.clear();
    if (R.saved) { R.saved.w.forEach((o, i) => { if (P.weapons[i]) Object.assign(P.weapons[i], o); }); P.active = R.saved.active; R.saved = null; P.recompute(); }
    if (this.on) g.vm.hidden = true;
  }
  // ---- the casino, live: sit down at a game (stand at it, look at the table), tell the party what you play, and show
  // what they play on the same tables
  seat(kind, i = 0) {
    if (!this.rigs) return; const P = this.g.player, S = this.rigs.seat(kind, i);
    P.pos.set(S.at.x, P.pos.y, S.at.z); P.vel.set(0, 0, 0);
    const eye = P.eye ? P.eye() : P.pos.clone().add(new THREE.Vector3(0, 60, 0)), d = S.look.clone().sub(eye);
    P.yaw = Math.atan2(-d.x, -d.z); P.pitch = Math.atan2(d.y, Math.hypot(d.x, d.z));
  }
  broadcast(cz) { if (Net.room) Net.room.presence({ cz }).catch(() => {}); }
  watch() {
    if (!Net.room) return; this.seen = this.seen || {};
    for (const p of Net.room.peers()) {
      if (p.isMe || !p.presence || !p.presence.cz) continue;
      const c = p.presence.cz, key = p.peer + c.k + (c.i || 0); if (this.seen[key] === c.s) continue; this.seen[key] = c.s;
      const who = String(p.presence.name || 'A friend').slice(0, 16), R = this.rigs;
      try {
        if (c.k === 'slot' && Array.isArray(c.r)) R.spinSlots(c.i | 0, c.r.slice(0, 3)).then(() => R.say('slot' + (c.i | 0), c.w ? `${who}  +${c.w}` : `${who}: no luck`));
        else if (c.k === 'rou') { R.rouletteBets(c.b || {}); if (Number.isInteger(c.n)) R.spinRoulette(c.n).then(() => R.say('rou', `${who}: ${c.n}${c.w ? '  +' + c.w : ''}`)); }
        else if (c.k === 'bj') R.blackjackHands((c.d || []).map(([r, s]) => ({ r, s })), (c.y || []).map(([r, s]) => ({ r, s })), !!c.h);
        else if (c.k === 'dice' && Number.isInteger(c.n)) R.rollDice(c.n, c.t, !!c.o).then(() => R.say('dice', `${who}: ${c.n}${c.w ? '  +' + c.w : ''}`));
      } catch (e) { /* a garbled message: ignore it */ }
    }
  }
  nearCasino() { const P = this.g.player, [cx, cy] = this.w(VSPOTS.casino.c[0], VSPOTS.casino.c[1]); return Math.hypot(P.pos.x - cx, P.pos.z - cy) < 1700; }
  // the place you stand to use a thing (for tests)
  spot(kind) { const I = this.uses.find((u) => u.village === kind); return I ? I.pos.clone() : null; }
}
