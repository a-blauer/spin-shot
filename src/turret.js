// The Engineer's turret. It fires whatever gun is bound to it: press F on it while holding a gun and that gun is the
// turret's from then on (you get back whatever it held before). With nothing bound it fires a built-in sentry gun.
import * as THREE from 'three';
import { DATA, hexRGB, RARITY_HEX, zombieHealth } from './data.js';
import { toonMaterial } from './render.js';
import { PRIM } from './world.js';
import { ViewModel } from './viewmodel.js';
import { gunSound } from './gunsound.js';
import { Meta } from './meta.js';
import { chamferBox, chamferRod } from './gunlook.js';
import { MK, mkTag } from './netmesh.js';

const mats = new Map(), METALS = { 0x5a5f6b: 0.9, 0x2c2e35: 0.6, 0xc89e42: 1, 0xc87a3a: 1, 0x6b707c: 0.9, 0x868b96: 1, 0x3b3e47: 0.7, 0x8a8478: 0.4 };   // which of its colours are bare metal
const mat = (hexc, glow = 0) => { const k = hexc + '|' + glow; if (!mats.has(k)) { const m = toonMaterial({ glow, metal: glow > 0 ? 0 : METALS[hexc] || 0 }); m.uniforms.uColor.value.set(hexc); mats.set(k, m); } return mats.get(k); };
const box = (parent, x, y, z, sx, sy, sz, col, glow = 0, geo = 0) => { const m = new THREE.Mesh((geo === 0 ? chamferBox(sx, sy, sz) : geo === 1 && sx === sz ? chamferRod(sx, sy) : null) || PRIM.GEOS[geo], mat(col, glow)); m.position.set(x, y, z); m.scale.set(sx, sy, sz); parent.add(m); return m; };
const SENTRY = { name: 'Sentry Gun', dmg: 26, rate: 4, pellets: 1, range: 2200, mode: 'Hitscan', splash: 0, color: 0x9CCBFF, critBonus: 0, burn: 0, slow: 0, cls: 'SMG', rarity: 'Common', spread: 1.5 };

export class Turret {
  constructor(game, pos, builtinOnly = false) {
    this.game = game; this.type = 'Turret'; this.useRadius = 210; this.enabled = true; this.open = false;
    this.builtinOnly = builtinOnly;                 // the second turret (Twin Mount) cannot take a gun
    this.bound = null;                              // { def, tier, mods }
    this.cd = 0; this.scan = 0; this.target = null; this.shock = 0; this.age = 0; this.kick = 0;
    this.group = new THREE.Group(); this.pos = this.group.position;
    // (NOTES 211) Rebuilt as a machine that could stand and work: a tripod whose legs run from a socket head down to
    // spiked feet and are braced to each other; a pintle and a brass traverse ring; a yoke whose cheeks carry the gun on
    // trunnions, so it tips about its own middle; a water-cooled gun with spade grips, a belt coming up out of its
    // ammunition box into the feed, and a lit sight that goes red when it has something.
    const G0 = this.group, strut = (par, a, b, d, col, geo = 1) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), m = box(par, (A.x + B.x) / 2, (A.y + B.y) / 2, (A.z + B.z) / 2, d, A.distanceTo(B), d, col, 0, geo); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize()); return m; };
    const HUB = 60, mids = [];
    for (let k = 0; k < 3; k++) {   // one leg straight back, two splayed forward
      const a = Math.PI / 2 + k * 2.0944 + Math.PI, cx = Math.cos(a), sz = Math.sin(a), top = [cx * 9, HUB - 2, sz * 9], knee = [cx * 36, 30, sz * 36], foot = [cx * 62, 5, sz * 62];
      strut(G0, top, knee, 8, GUNMETAL); strut(G0, [cx * 31, 34, sz * 31], foot, 5.5, 0x868b96);   // the upper tube and the thinner one that slides out of it
      const cl = box(G0, knee[0], knee[1], knee[2], 11, 5, 11, BRASS, 0, 1); cl.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(cx * 53, -55, sz * 53).normalize());   // its clamp
      box(G0, foot[0], 2.5, foot[2], 17, 5, 17, DARK, 0, 1); box(G0, foot[0] + cx * 5, 4, foot[2] + sz * 5, 5, 9, 5, DARK, 0, 3).rotation.x = Math.PI;   // the foot plate and its spike
      box(G0, cx * 13, HUB - 3, sz * 13, 9, 9, 9, 0x6b707c, 0, 2);   // the knuckle it hangs from
      mids.push([cx * 24, 41, sz * 24]);
    }
    for (let k = 0; k < 3; k++) strut(G0, mids[k], mids[(k + 1) % 3], 3, 0x868b96);   // braces, leg to leg
    cylA(G0, 0, HUB, 0, 24, 12, 'y', GUNMETAL); torus(G0, 0, HUB + 6, 0, 25, 'y', BRASS); cylA(G0, 0, HUB + 13, 0, 11, 16, 'y', 0x6b707c);   // the socket head and the pintle
    this.yawG = new THREE.Group(); this.yawG.position.y = 84; this.group.add(this.yawG);
    const Y = this.yawG;
    cylA(Y, 0, 0, 0, 34, 5, 'y', GUNMETAL); torus(Y, 0, 2.6, 0, 33, 'y', BRASS); for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; box(Y, Math.cos(a) * 15, 3, Math.sin(a) * 15, 1.6, 1.2, 1.6, DARK); }   // the turntable, its ring, its bolts
    for (const x of [-18, 18]) { box(Y, x, 13, 0, 4.5, 22, 20, 0x6b707c, 0, 7); cylA(Y, x, 22, 0, 20, 4.5, 'x', 0x6b707c); cylA(Y, x * 1.17, 22, 0, 9, 3, 'x', BRASS); box(Y, x * 1.26, 22, 0, 1.5, 4, 4, DARK, 0, 2); }   // the cheeks, rounded over the trunnions, and their caps
    box(Y, 0, 3.5, -8, 36, 3, 5, GUNMETAL);   // the tie bar behind
    { const w = new THREE.Group(); w.position.set(25, 9, 9); Y.add(w); torus(w, 0, 0, 0, 13, 'x', BRASS); cylA(w, 0, 0, 0, 3.5, 4, 'x', DARK); box(w, 0, 0, 0, 1.4, 11, 1.4, BRASS); box(w, 0, 0, 0, 1.4, 1.4, 11, BRASS); cylA(w, 2.5, 5.5, 0, 2.4, 5, 'x', LEATHER); cylA(Y, 21.5, 9, 9, 3, 5, 'x', GUNMETAL); }   // the elevating wheel
    this.head = new THREE.Group(); this.head.position.y = 22; this.yawG.add(this.head);
    const H = this.head;
    cylA(H, 0, 0, 0, 7, 31, 'x', DARK);   // the trunnion pin, through the gun's middle
    box(H, 0, 0, -10, 15, 17, 38, GUNMETAL, 0, 7); box(H, 0, 9, -10, 12.5, 2.4, 34, 0x6b707c, 0, 7); box(H, 0, 10.6, -22, 6, 1.4, 5, BRASS);   // the receiver, its top cover and the catch
    for (const [y, z] of [[5, -24], [-5, -24], [5, 4], [-5, 4]]) for (const x of [-7.7, 7.7]) box(H, x, y, z, 1, 2, 2, BRASS, 0, 2);   // rivets
    box(H, 0, 1, 12, 20, 9, 9, DARK, 0, 7); box(H, -10.4, 1, 12, 1, 5, 6, 0x0c0c0e);   // the feed block, and the slot the belt goes in at
    box(H, 9, -6, 6, 5, 7, 9, 0x3b3e47, 0, 7);   // the chute the empties drop from
    for (const y of [-6.5, 6.5]) box(H, 0, y, -31, 17, 2.2, 7, DARK, 0, 7); for (const x of [-6, 6]) { cylA(H, x, 0, -33.5, 4.2, 12, 'y', LEATHER); for (const y of [-6.5, 6.5]) cylA(H, x, y, -33.5, 5, 1.6, 'y', BRASS); }   // the spade grips
    box(H, 0, 0, -31.5, 5, 5, 2.5, BRASS, 0, 7);   // the thumb trigger between them
    // the ammunition box hangs off the left cheek's side of the gun, and the belt climbs out of it into the feed
    box(H, -22, -9, 10, 15, 17, 26, 0x56704a, 0, 7); box(H, -22, 0.4, 10, 16, 2, 27, 0x47603c, 0, 7); box(H, -29.8, -6, 10, 0.8, 4, 6, BRASS); box(H, -22, -9, 23.2, 9, 5, 0.6, 0x47603c);
    for (let i = 0; i < 7; i++) { const t = i / 6, bx = -19 + t * 8.5, by = 2 + Math.sin(t * Math.PI) * 5.5 - t * 0.6; const r = cylA(H, bx, by, 12, 2.2, 7, 'z', BRASS); r.rotation.z = 0; box(H, bx, by, 15.8, 1.6, 1.6, 1.6, COPPER, 0, 3).rotation.x = Math.PI / 2; }
    // the sight: a hooded lens on the top cover (the light the turret looks with), and a stub of aerial
    cylA(H, 0, 14.5, -6, 9, 10, 'z', DARK); torus(H, 0, 14.5, -0.6, 9, 'z', BRASS); box(H, 0, 10.6, -6, 6, 2, 8, 0x3b3e47);
    this.eyeM = box(H, 0, 14.5, -0.4, 6.4, 6.4, 3, 0x6ec8ff, 1.2, 2);
    cylA(H, 5.4, 17, -20, 0.8, 14, 'y', DARK); box(H, 5.4, 24.5, -20, 2, 2, 2, 0xff5a3a, 1.4, 2);
    this.gunG = new THREE.Group(); this.gunG.position.set(0, 0, 0); this.head.add(this.gunG);
    this.setGun(null);
    this.place(pos);
    game.scene.add(this.group); mkTag(this.group, 'turret', [(game.player && game.player.turretType) || null]); this.group.userData.mkNoCh = true;   // (NOTES 339) partners draw it too
    game.interactables.push(this);
  }
  get W() { return this.bound ? DATA.weapons[this.bound.def] : SENTRY; }
  setGun(b) {
    this.bound = b; this.shots = 0;
    while (this.gunG.children.length) this.gunG.remove(this.gunG.children[0]);
    if (b) {
      try { const g = ViewModel.displayModel(this.game, b.def, Math.min(4, b.tier || 0)); const bb = new THREE.Box3().setFromObject(g), c = bb.getCenter(new THREE.Vector3()); g.position.sub(c); const s = 1.5; const h = new THREE.Group(); h.add(g); h.scale.setScalar(s); h.rotation.y = Math.PI; this.gunG.add(h); this.len = (bb.max.z - bb.min.z) * s * 0.5; }
      catch (e) { this.len = 30; }
    } else {   // its own gun: the barrel in a water jacket, which is the part that kicks back
      const g = this.gunG;
      cylA(g, 0, 0, 38, 14.5, 44, 'z', 0x4a4e58); for (const z of [17, 59]) { cylA(g, 0, 0, z, 16, 3, 'z', BRASS); } for (const z of [27, 38, 49]) torus(g, 0, 0, z, 15.4, 'z', GUNMETAL);   // the jacket, its end caps and bands
      cylA(g, 0, 8, 24, 4, 3, 'y', BRASS); cylA(g, 0, -7.6, 54, 3, 3, 'y', BRASS);   // the filler cap on top, the steam port underneath
      cylA(g, 0, 0, 65, 6, 10, 'z', DARK); cylA(g, 0, 0, 71.5, 10, 4, 'z', GUNMETAL); cylA(g, 0, 0, 73.8, 5, 0.8, 'z', 0x0c0c0e);   // the muzzle and its recoil booster
      box(g, 0, 9.5, 57, 1.4, 5, 1.4, DARK); box(g, 0, 12, 57, 2.4, 1, 2.4, BRASS);   // the foresight
      this.len = 68;
    }
  }
  place(p) { this.group.position.copy(p); this.target = null; this.game.fx.ring(p, 120, [0.43, 0.78, 1], 0.4); }
  isUsable() { return !this.builtinOnly && this.game.player.cls.id === 'engineer'; }
  prompt(P) {
    const S = P.slot, held = S.def >= 0 ? DATA.weapons[S.def] : null;
    const cur = `Turret gun: ${this.W.name}.`;
    if (!held) return cur;
    if (P.gunCount() < 2) return `${cur}\nPick up a second gun and you can bind one to the turret.`;
    return `[F] Bind ${held.name} to the turret\n${cur} ${this.bound ? `You get the ${this.W.name} back.` : 'It is the turret\'s from then on.'}`;
  }
  muzzle() { const v = new THREE.Vector3(0, 0, this.len + 6); return this.head.localToWorld(v); }
  update(dt) {
    const G = this.game, P = G.player, W = this.W;
    this.age += dt; this.cd -= dt; this.scan -= dt; this.kick = Math.max(0, this.kick - dt * 8);
    this.gunG.position.z = -this.kick * 5;
    const eye = new THREE.Vector3(this.pos.x, this.pos.y + 106 * this.group.scale.y, this.pos.z), range = Math.min(W.range || 2200, 2600) * (1 + P.stat('TurretRange')) * (this.rangeK || 1);
    if (this.scan <= 0 || (this.target && (this.target.dead || this.target.burrowed))) {
      this.scan = 0.25; let best = null, bd = range;
      for (const E of G.enemies) {
        if (E.dead || E.burrowed) continue;
        const d = E.pos.distanceTo(eye); if (d >= bd) continue;
        const see = E.pos.clone(); see.y += (E.hitH || 100) * 0.15;   // it looks at what it will shoot at, not at the thing's feet
        if (!G.phys.lineOfSight(eye, see)) continue;
        bd = d; best = E;
      }
      this.target = best;
    }
    const T = this.target;
    if (!T) {   // nothing to shoot: it sweeps an arc about where it last pointed (it used to spin round and round like a fan)
      if (this.home === undefined || this.had) { this.home = this.yawG.rotation.y; this.sw = 0; this.had = false; }
      this.sw += dt; const want0 = this.home + Math.sin(this.sw * 0.9) * 1.1; this.yawG.rotation.y += (want0 - this.yawG.rotation.y) * Math.min(1, dt * 5); this.head.rotation.x += (0 - this.head.rotation.x) * Math.min(1, dt * 4); }
    else {
      this.had = true; const aim = T.pos.clone(); aim.y += (T.hitH || 100) * 0.15;
      const dx = aim.x - eye.x, dz = aim.z - eye.z, want = Math.atan2(dx, dz);
      let dy = want - this.yawG.rotation.y; while (dy > Math.PI) dy -= Math.PI * 2; while (dy < -Math.PI) dy += Math.PI * 2;
      this.yawG.rotation.y += dy * Math.min(1, dt * 12);
      const wp = Math.max(-0.9, Math.min(0.6, -Math.atan2(aim.y - eye.y, Math.hypot(dx, dz)))), dp = wp - this.head.rotation.x;   // the yoke lets it tip 50 degrees up, 35 down
      this.head.rotation.x += dp * Math.min(1, dt * 12);
      if (this.cd <= 0 && Math.abs(dy) < 0.12 && Math.abs(dp) < 0.12) this.fire(T, aim, W, P);
    }
    // Shock Fence: anything that gets close is zapped and slowed
    const shock = P.stat('TurretShock');
    if (shock > 0) { this.shock -= dt; if (this.shock <= 0) { this.shock = 1; for (const E of G.enemies) if (!E.dead && !E.burrowed && E.pos.distanceTo(this.pos) < 380) { E.applySlow(E.isBoss ? 0.25 : 0.5, 1.3); P.dealDamage(E, P.power() * 0.25 * shock, E.pos, null, false, 0, true, 0, 0, 0, 0, [0.5, 0.8, 1]); G.fx.arc(eye, E.pos, [0.5, 0.8, 1]); } } }
    this.eyeM.material = mat(T ? 0xff5a3a : 0x6ec8ff, 1.2);
  }
  fire(T, aim, W, P) {
    const G = this.game, cont = W.mode === 'Beam' || W.mode === 'Flame';
    const rate = (cont ? 8 : W.rate * 0.7) * (1 + P.stat('TurretRate')) * (this.rateK || 1);   // (NOTES 480) rateK, rangeK: the Gunner's ranks
    this.cd = 1 / Math.max(0.3, rate);
    // a bound gun still has a magazine: the turret stops to reload it
    if (this.bound) { this.shots = (this.shots || 0) + (cont ? W.rate / 8 : 1); if (this.shots >= (W.mag || 1)) { this.shots = 0; this.cd += W.reload || 2; } }
    const tier = this.bound ? (this.bound.tier || 0) : 0;
    const round = Math.max(1, G.round);
    let dmg = this.dmgOverride ? this.dmgOverride : ((this.bound ? W.dmg * (1 + 0.2 * tier) * (cont ? W.rate / 8 : 1) : Math.max(SENTRY.dmg * (1 + 0.15 * (round - 1)), zombieHealth(round) * 0.12)) * (1 + P.stat('TurretDamage')));   // a Sentry (the Gunner's spell) hits by spell power
    const from = this.muzzle(), col = hexRGB(W.color || 0x9CCBFF);
    this.kick = 1;
    if (from.distanceTo(P.pos) < 3200) gunSound(G.audio, this.bound ? W.name : 'Back-Alley', 0.3, false);
    G.fx.flash(from, [1, 0.85, 0.5], 60, 0.06, false);
    const pellets = Math.max(1, W.pellets || 1), spread = (W.spread || 1) * 0.012;
    for (let p = 0; p < pellets; p++) {
      const dir = aim.clone().sub(from).normalize(); dir.x += (Math.random() - 0.5) * spread; dir.y += (Math.random() - 0.5) * spread; dir.z += (Math.random() - 0.5) * spread; dir.normalize();
      if (W.mode === 'Hitscan' || cont) {
        let hit = null, bt = (W.range || 2200) * (1 + P.stat('TurretRange')) * (this.rangeK || 1); const wall = G.phys.raycast(from, dir, bt); if (wall) bt = wall.distance;
        for (const E of G.enemies) { if (E.dead || E.burrowed) continue; const t = G.rayEnemy(from, dir, bt, E, 6); if (t !== null && t < bt) { bt = t; hit = E; } }
        const at = from.clone().addScaledVector(dir, bt);
        G.fx.tracer(from, at, col, cont ? 8 : 3, 0.06);
        if (hit) { P.dealDamage(hit, dmg, at, dir, hit.headAt(at), 0.25 / pellets, false, W.critBonus || 0, (W.burn || 0) + P.stat('TurretBurn'), W.slow || 0, 0); if (W.splash > 0) P.explodeAt(at, W.splash, dmg * 0.6, 0.1, true, false, col, hit); }
        else if (wall && W.splash > 0) P.explodeAt(at, W.splash, dmg * 0.6, 0.1, true, false, col, null);
      } else if (W.mode === 'Chain') P.fireChain(from, dir, dmg, W);
      else P.fireProjectile(from, dir, dmg, 0.25 / pellets, W);
    }
  }
  // E on the turret: the gun in your hands becomes the turret's
  bind(P) {
    const S = P.slot; if (S.def < 0) return;
    if (P.gunCount() < 2) { P.toast('You need a second gun before you can give one to the turret', '#ccc'); P.play('S_Deny', 0.5); return; }
    const old = this.bound, W = DATA.weapons[S.def];
    this.setGun({ def: S.def, tier: S.tier, mods: (S.mods || []).slice() });
    if (old) { S.def = old.def; S.tier = old.tier; S.mods = old.mods || []; S.ammo = P.magSize(S); S.reserve = P.reserveSize(S); P.recompute(); G_vm(P, S); }
    else { P.returnCores(S); S.def = -1; S.tier = 0; S.mods = []; S.ammo = 0; S.reserve = 0; P.cycleWeapon(1); }
    P.toast(`${W.name} is bound to the turret`, RARITY_HEX[W.rarity]); P.play('S_MagIn', 0.9, 0.8);
  }
  destroy() { this.game.scene.remove(this.group); const i = this.game.interactables.indexOf(this); if (i >= 0) this.game.interactables.splice(i, 1); }
}
function G_vm(P, S) { P.reloading = false; P.fireCd = 0.4; P.game.vm.setWeapon(S.def, Math.min(4, S.tier), true); }

// ---- The Engineer's shoulder turret. It rides on your right shoulder, comes out for a while when you call it (F), finds
// its own targets and fires on them, then folds away. Its type is chosen at the workbench, and gun parts fitted to it
// there work on it: their numbers (damage, fire rate, crit; a bigger magazine keeps it out longer, faster reload brings
// it back sooner, more projectiles add pellets) and their on-hit effects.
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
export const TURRET_TYPES = [
  { id: 'sentry', name: 'Sentry', text: 'A quick hitscan gun that is good at any range.', rate: 3, dmg: 1, range: 2400, pellets: 1, spread: 1.2, col: 0x9ccbff, snd: 'Back-Alley' },
  { id: 'scatter', name: 'Scattergun', text: 'Blasts of six pellets. Murderous up close, useless far off.', rate: 1.1, dmg: 0.5, range: 1000, pellets: 6, spread: 7, col: 0xffc070, snd: 'Sawbuck' },
  { id: 'tesla', name: 'Tesla Coil', text: 'Lightning that jumps on to 3 more enemies and slows everything it touches.', rate: 0.9, dmg: 2.4, range: 1500, chains: 3, col: 0x9a8cff, snd: 'Tesla Coil' },
  { id: 'flamer', name: 'Flamer', text: 'A short cone of fire that sets everything in it on fire.', rate: 8, dmg: 0.13, range: 650, flame: true, col: 0xff7a1a, snd: 'Hellfire Hose' },
];
export const turretType = (id) => TURRET_TYPES.find((t) => t.id === id) || TURRET_TYPES[0];
export const TURRET_TIME = 10;
// what the fitted parts add up to
export function turretStats(P) {
  const m = {}, procs = [], lvK = 1 + 0.035 * Math.max(0, Meta.clsLevel('engineer') - 1);   /* (NOTES 331) 3.5% a level, up to +49% at 15 */   // no parts: what it has is its type, the class's own stats and (NOTES 317) +1% damage per Engineer class level past the first
  const T = turretType(P.turretType), s = (k) => m[k] || 0, up = (id) => (P.up ? P.up('f', id) : 1);   // (NOTES 480)
  return {
    T, procs,
    tier: 0, dmg: Math.max(0.1, 1 + s('Damage') + P.stat('TurretDamage')) * lvK * up('dmg'), rate: Math.max(0.2, 1 + s('FireRate') + P.stat('TurretRate')) * up('rate') * (P.cv === 'over' ? 1.6 : 1), crit: s('CritChance'),
    time: TURRET_TIME * up('time') * (1 + s('MagSize')) * (P.cv === 'over' ? 0.6 : P.cv === 'watch' ? 1.8 : 1), cdK: (1 / (1 + s('ReloadSpeed'))) * (P.cv === 'watch' ? 1.35 : 1) * (P.alt && P.alt('turCd') ? 0.75 : 1), pellets: (T.pellets || 1) + Math.round(s('Multishot')) * (T.pellets > 1 ? 2 : 1),
    chains: (T.chains || 0) + Math.round(s('Pierce') + s('Ricochet')), range: T.range * (1 + P.stat('TurretRange')), steal: s('Lifesteal'), burn: P.stat('TurretBurn') + (P.alt && P.alt('turFire') ? 0.6 : 0),   /* Incendiary Rounds (NOTES 302) */
  };
}
// ---- the shoulder turret's body, shared by the turret itself and the workbench. Built about its swivel: the mount below,
// the yoke turns (yawG), the head tips (head), and the business end (barrel) is built along +z and turned to face -z.
const cylA = (parent, x, y, z, d, len, axis, col, glow = 0, geo = 1) => { const m = box(parent, x, y, z, d, len, d, col, glow, geo); if (axis === 'z') m.rotation.x = Math.PI / 2; else if (axis === 'x') m.rotation.z = Math.PI / 2; return m; };
const torus = (parent, x, y, z, d, axis, col, glow = 0) => { const m = box(parent, x, y, z, d, d, d, col, glow, 8); if (axis === 'y') m.rotation.x = Math.PI / 2; else if (axis === 'x') m.rotation.y = Math.PI / 2; return m; };
const GUNMETAL = 0x5a5f6b, DARK = 0x2c2e35, BRASS = 0xc89e42, LEATHER = 0x5a3a24, COPPER = 0xc87a3a;
export function turretBody() {
  const group = new THREE.Group(), arm = new THREE.Group(); group.add(arm);
  // the mount: a riveted plate strapped to the shoulder, a pedestal and a brass swivel ring
  box(arm, 0, -6.4, 0.4, 12.5, 2.2, 11.5, GUNMETAL, 0, 7); box(arm, 0, -5.2, 0.4, 10.4, 0.5, 9.4, 0x6b707c, 0, 7);
  for (const x of [-4.4, 4.4]) { box(arm, x, -8.6, 0.4, 1.6, 4.4, 10.6, LEATHER); box(arm, x, -6.6, -5.3, 2.2, 1.6, 0.5, BRASS); }
  for (const [x, z] of [[-5, -4], [5, -4], [-5, 4.8], [5, 4.8]]) box(arm, x, -5, z, 0.8, 0.8, 0.8, BRASS, 0, 2);
  cylA(arm, 0, -3.6, 0, 5.6, 3, 'y', 0x6b707c); torus(arm, 0, -2.1, 0, 7.2, 'y', BRASS);
  const yawG = new THREE.Group(); arm.add(yawG);
  // the yoke: a turntable and two arms that hold the head on its trunnions
  cylA(yawG, 0, -1.2, 0, 7, 1.2, 'y', GUNMETAL);
  for (const x of [-4.5, 4.5]) { box(yawG, x, 1.4, 0.4, 1.3, 6, 4.6, GUNMETAL); cylA(yawG, x * 1.13, 2.5, 0, 2.6, 0.9, 'x', BRASS); }
  const head = new THREE.Group(); head.position.y = 2.5; yawG.add(head);
  // the head: an armoured box with a bevelled top, a lit sensor in a hood, a stub of aerial
  box(head, 0, 0, 0.6, 7.2, 4.8, 9, GUNMETAL); box(head, 0, 2.7, 0.9, 6, 0.7, 7.6, 0x6b707c); box(head, 0, -2.6, 0.6, 6.4, 0.5, 8, DARK);
  box(head, 0, 0.2, 5.1, 7.8, 5.4, 1.2, 0x3b3e47); for (const y of [-1.2, 0.4, 2]) box(head, 0, y, 5.8, 5.6, 0.5, 0.3, DARK);   // the back plate, louvred
  const stripe = []; for (const x of [-3.7, 3.7]) { box(head, x, 0, 0.6, 0.3, 3.6, 7.4, 0x3b3e47); stripe.push(box(head, x * 1.03, 0.9, 0.6, 0.2, 0.7, 6.8, 0x6ec8ff, 0.5)); }
  cylA(head, 0, 1.4, -4.1, 2.8, 1.2, 'z', DARK); const eye = box(head, 0, 1.4, -4.6, 1.7, 1.7, 1.7, 0x6ec8ff, 1.2, 2);
  cylA(head, -2.6, 4.6, 3.4, 0.3, 3.8, 'y', DARK); box(head, -2.6, 6.6, 3.4, 0.7, 0.7, 0.7, 0xff5a3a, 1.4, 2);
  const barrel = new THREE.Group(); barrel.rotation.y = Math.PI; barrel.position.z = -4.4; head.add(barrel);
  return { group, arm, yawG, head, barrel, eye, stripe };
}
// what sticks out of the head, by type, built along +z from the face of the head
export function dressTurret(barrel, T, stripe) {
  while (barrel.children.length) barrel.remove(barrel.children[0]);
  const B = barrel, c = T.col;
  if (stripe) for (const m of stripe) m.material = mat(c, 0.5);
  if (T.id === 'sentry') {
    cylA(B, 0, 0, 2.4, 3, 4.4, 'z', GUNMETAL); for (const z of [1, 2.4, 3.8]) torus(B, 0, 0, z, 3.2, 'z', DARK);   // the cooling shroud
    cylA(B, 0, 0, 7.4, 1.3, 9, 'z', DARK); box(B, 0, 0, 11.6, 2.4, 1.3, 1.8, GUNMETAL); for (const x of [-0.8, 0.8]) box(B, x, 0, 11.6, 0.3, 1.5, 0.9, DARK);   // barrel and its brake
    torus(B, 0, 0, 10.2, 1.9, 'z', c, 1.2);
    box(B, 3.8, -1, -0.6, 1.8, 2.6, 3.4, 0x4a4a2a); for (let i = 0; i < 4; i++) box(B, 2.6 - i * 0.5, -2.4 - i * 0.6, -0.6, 0.7, 0.5, 1.2, BRASS);   // the ammunition box and its belt
  } else if (T.id === 'scatter') {
    for (const x of [-1.15, 1.15]) { cylA(B, x, 0, 4.6, 1.8, 8.2, 'z', DARK); cylA(B, x, 0, 9.2, 2.5, 1.2, 'z', GUNMETAL, 0, 3).rotation.x = -Math.PI / 2; torus(B, x, 0, 8.6, 2.1, 'z', c, 0.9); }
    for (const z of [1.6, 5.6]) box(B, 0, 0, z, 5, 2.4, 0.9, GUNMETAL); box(B, 0, 1.4, 3.6, 1.2, 0.6, 5, BRASS);
    for (let i = 0; i < 3; i++) cylA(B, -2.9 + i * 0.6, -1.9, 1, 0.9, 2.2, 'y', 0xa8281e);   // a few shells in a side carrier
  } else if (T.id === 'tesla') {
    cylA(B, 0, 0, 1.6, 2.8, 3, 'z', 0xe6e0d0); for (const z of [0.8, 1.8, 2.8]) torus(B, 0, 0, z, 3.2, 'z', 0x8a8478);   // the insulator
    cylA(B, 0, 0, 5.6, 1, 6, 'z', BRASS); for (let i = 0; i < 4; i++) torus(B, 0, 0, 4 + i * 1.1, 3.8 - i * 0.35, 'z', COPPER);   // the coil
    box(B, 0, 0, 9.6, 2.8, 2.8, 2.8, c, 1.4, 2); torus(B, 0, 0, 9.6, 4, 'x', c, 0.9); torus(B, 0, 0, 9.6, 4, 'y', c, 0.6);   // the charged ball, in its rings
  } else {
    cylA(B, 0, 0, 4.4, 2.2, 7, 'z', DARK); for (const z of [2.6, 4.8]) torus(B, 0, 0, z, 2.6, 'z', BRASS);
    cylA(B, 0, 0, 8.6, 2.8, 1.8, 'z', GUNMETAL, 0, 3).rotation.x = -Math.PI / 2;   // the flared nozzle
    box(B, 0, -1.1, 9.6, 0.9, 0.9, 0.9, c, 2, 2);   // the pilot light
    cylA(B, 0, -3, 1.4, 3, 5.2, 'z', 0xa8281e); for (const z of [-0.6, 3.4]) cylA(B, 0, -3, z, 3.1, 0.4, 'z', BRASS); box(B, 0, -1.6, 4.6, 0.6, 1.8, 0.6, BRASS);   // the fuel tank and its feed
  }
}
// the turret as the workbench shows it: the whole thing at rest, its head tipped up a touch
MK.turret = (t) => turretModel(t);   // (NOTES 339) how a partner draws a turret (and a shoulder turret)
export function turretModel(typeId) { const b = turretBody(); dressTurret(b.barrel, turretType(typeId), b.stripe); b.head.rotation.x = 0.12; b.yawG.rotation.y = 0.5; return b.group; }

export class ShoulderTurret {
  constructor(game) {
    this.game = game; this.t = 0; this.out = 0; this.cd = 0; this.scan = 0; this.target = null; this.kick = 0; this.typeId = '';
    this.group = new THREE.Group(); this.group.visible = false; this.host = game.vm ? game.vm.scene : game.scene; this.host.add(this.group); if (game._shoulderT && game._shoulderT !== this) game._shoulderT.destroy(); game._shoulderT = this;   // one at a time: a new player's replaces the last one's   // (NOTES 318) drawn with the gun in hand, over the world: it never lags the camera, clips into walls or fades in fog
    const b = turretBody(); this.group.add(b.group); this.arm = b.arm; this.yawG = b.yawG; this.head = b.head; this.barrel = b.barrel; this.eyeM = b.eye; this.stripe = b.stripe;
    // (NOTES 318) seen from your own eyes the shoulder plate and its straps hung in the air as loose blocks: they are hidden, and a
    // strut runs from the swivel down and out of the corner of the screen to the shoulder
    for (const m of b.arm.children) if (m !== b.yawG && m.position.y < -4.5) m.visible = false;
    // (NOTES 340) a boom from the swivel out past the right edge of the screen, back toward your shoulder: hung down out of the
    // corner the strut read as a pole in the air
    { const s = box(b.arm, -16, -5.6, 5, 30, 2.6, 3, GUNMETAL, 0, 7); s.rotation.y = 0.35; s.rotation.z = 0.12;   /* (NOTES 346) out to the left: it rides the left shoulder now */ box(b.arm, 0.6, -4.6, 0.4, 4.2, 2.2, 4.2, 0x6b707c, 0, 7); cylA(b.arm, -3.2, -5.4, 1.2, 3.2, 3.6, 'z', BRASS); }
  }
  dress(T) { if (this.typeId === T.id) return; this.typeId = T.id; dressTurret(this.barrel, T, this.stripe); }
  deploy(P) { const S = turretStats(P); this.t = S.time; this.cd = 0.3; this.dress(S.T); }
  get active() { return this.t > 0; }
  muzzle() { const v = this.head.localToWorld(new THREE.Vector3(0, 0, -15)); return this.host === this.game.scene ? v : v.applyMatrix4(this.game.camera.matrixWorld); }   // the gun-in-hand's space is the camera's own
  update(dt, P) {
    const G = this.game; this.t = Math.max(0, this.t - dt); this.out += ((this.t > 0 ? 1 : 0) - this.out) * Math.min(1, dt * 9); this.kick = Math.max(0, this.kick - dt * 8);
    this.group.visible = this.out > 0.02 && !P.dead;
    if (!this.group.visible) return;
    // on the right shoulder, just in view at the top right
    const cam = G.camera, q = cam.quaternion, r = new THREE.Vector3(1, 0, 0).applyQuaternion(q), u = new THREE.Vector3(0, 1, 0).applyQuaternion(q), f = new THREE.Vector3(0, 0, -1).applyQuaternion(q);
    const W0 = cam.position.clone().addScaledVector(r, -24).addScaledVector(u, -27 + 22 * this.out).addScaledVector(f, 42);   // where it sits, in the world
    if (this.host === G.scene) { this.group.position.copy(W0); this.group.quaternion.copy(q); } else { this.group.position.set(-24, -27 + 22 * this.out, -42);   /* (NOTES 346) left of the crosshair, low: on the right a big gun hid it */ this.group.quaternion.identity(); }
    this.arm.scale.setScalar(Math.max(0.01, this.out * 0.46)); this.group.updateMatrixWorld(true);
    this.barrel.position.z = this.kick * 1.6;
    if (this.t <= 0) return;
    const S = turretStats(P), T = S.T; this.dress(T);
    this.cd -= dt; this.scan -= dt;
    const eye = cam.position.clone().addScaledVector(r, 30).addScaledVector(u, 8);
    if (this.scan <= 0 || (this.target && (this.target.dead || this.target.burrowed))) {
      this.scan = 0.2; let best = null, bd = S.range;
      for (const E of G.enemies) { if (E.dead || E.burrowed || E.emerging) continue; const d = E.pos.distanceTo(eye); if (d >= bd || !G.phys.lineOfSight(eye, E.pos)) continue; bd = d; best = E; }
      this.target = best;
    }
    const E = this.target;
    // turn the head toward it (in the camera's frame)
    if (E) { const aim = E.pos.clone(); aim.y += (E.hitH || 100) * 0.15; const loc = aim.clone().sub(W0).applyQuaternion(q.clone().invert()); this.yawG.rotation.y += (Math.atan2(-loc.x, -loc.z) - this.yawG.rotation.y) * Math.min(1, dt * 14); this.head.rotation.x += (Math.atan2(loc.y, Math.hypot(loc.x, loc.z)) - this.head.rotation.x) * Math.min(1, dt * 14); if (this.cd <= 0) this.fire(E, aim, S, P); }
    else { this.yawG.rotation.y *= 1 - Math.min(1, dt * 4); this.head.rotation.x *= 1 - Math.min(1, dt * 4); }
    this.eyeM.material = mat(E ? 0xff5a3a : 0x6ec8ff, 1.2);
  }
  fire(E, aim, S, P) {
    const G = this.game, T = S.T, rate = T.rate * S.rate; this.cd = 1 / rate; this.kick = 1;
    const round = Math.max(1, G.round), base = 1.5 * Math.max(26 * (1 + 0.15 * (round - 1)), zombieHealth(round) * 0.12) * S.dmg * T.dmg;   // (NOTES 316, 317) 1.5 (was 2, and evolving to 4x): it also takes your damage bonuses
    const from = this.muzzle(), col = hexRGB(T.col);
    if (!T.flame || Math.random() < 0.3) gunSound(G.audio, T.snd, T.flame ? 0.18 : 0.28, false);
    const hit = (O, d, at, dir, coef) => {
      P.turretHitting = true; try { P.dealDamage(O, d, at, dir, O.headAt(at), coef, false, S.crit, S.burn > 0 ? d * 0.3 * S.burn : 0, 0, 0); } finally { P.turretHitting = false; }
      if (S.steal > 0) P.combatHeal(d * S.steal);
      for (const u of S.procs) { const U = DATA.upgrades[u]; if (Math.random() < U.chance * coef * (1 + P.stat('ProcChance'))) P.executeProc(U, 1, O, at, d, 'OnHit'); }
    };
    if (T.flame) {
      const dir = aim.clone().sub(from).normalize();
      for (let k = 0; k < 2; k++) G.fx.add({ pos: from.clone(), vel: dir.clone().multiplyScalar(900 + Math.random() * 300).add(V3((Math.random() - 0.5) * 160, (Math.random() - 0.5) * 120, (Math.random() - 0.5) * 160)), drag: 1.2, life: 0.45, size0: 14, size1: 70, c0: [1, 0.65, 0.2, 0.9], c1: [1, 0.25, 0.05, 0], tex: 'FX_Puff', glow: 1 });
      for (const O of G.enemies) { if (O.dead || O.burrowed) continue; const v = O.pos.clone().sub(from), d = v.length(); if (d > S.range) continue; if (v.normalize().dot(dir) < 0.93) continue; hit(O, base, O.pos, dir, 0.15); O.applyBurn(base * 1.5, 3); }
      return;
    }
    if (T.chains) {
      let at = from, cur = E, k = 0; const done = new Set();
      while (cur && k <= S.chains) {
        done.add(cur); G.fx.arc(at, cur.pos.clone().add(V3(0, 60, 0)), col); hit(cur, base * Math.pow(0.7, k), cur.pos, cur.pos.clone().sub(at).normalize(), k ? 0.3 : 0.6); cur.applySlow(0.4, 1.5);
        at = cur.pos.clone().add(V3(0, 60, 0)); let nx = null, nd = 560; for (const O of G.enemies) { if (O.dead || done.has(O) || O.burrowed) continue; const d = O.pos.distanceTo(cur.pos); if (d < nd) { nd = d; nx = O; } } cur = nx; k++;
      }
      G.audio.playAt('S_Zap', from, 0.3, 1.2); return;
    }
    G.fx.flash(from, [1, 0.85, 0.5], 30, 0.05, false);
    const spread = (T.spread || 1) * 0.012;
    for (let k = 0; k < S.pellets; k++) {
      const dir = aim.clone().sub(from).normalize(); dir.x += (Math.random() - 0.5) * spread; dir.y += (Math.random() - 0.5) * spread; dir.z += (Math.random() - 0.5) * spread; dir.normalize();
      let bt = S.range, best = null; const wall = G.phys.raycast(from, dir, bt); if (wall) bt = wall.distance;
      for (const O of G.enemies) { if (O.dead || O.burrowed) continue; const t = G.rayEnemy(from, dir, bt, O, 6); if (t !== null && t < bt) { bt = t; best = O; } }
      const at = from.clone().addScaledVector(dir, bt); G.fx.tracer(from, at, col, 3, 0.05);
      if (best) hit(best, base, at, dir, 0.5 / S.pellets);
    }
  }
  destroy() { this.host.remove(this.group); }
}

if (typeof window !== 'undefined') { window.__turretModel = turretModel; window.__Turret = Turret; }

// ---- the Mortar Sentry (NOTES 424, the user: "the mortar sentry model needs to be updated... it looks very poor"; it was four plain
// cylinders). The Sentry Gun's heavy brother, of the same iron, brass and leather: a fat bronze bombard hung by its trunnions between two
// cheeks on a turntable, three stout legs, a tray of shells behind it, and an arm that takes a shell from the tray, swings it over the top
// and drops it down the muzzle after every shot. It faces -z. It tips to the angle the shot really leaves at.
const latheM = (parent, prof, col, S = 28, glow = 0) => { const g = new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(r, y)), S); g.computeVertexNormals(); const m = new THREE.Mesh(g, mat(col, glow)); parent.add(m); return m; };
const BRONZE = 0xbf8a3c, IRONC = 0x3b3e47, WOODC = 0x67432a;
METALS[BRONZE] = 0.85;
const mortarShell = (par) => {   // a pot-bellied shell: iron body, copper driving band, brass nose, four fins at the tail. Its nose is along +y
  const g = new THREE.Group(); par.add(g);
  latheM(g, [[0, -12], [3.6, -12], [4.4, -9], [9, -3], [9.6, 2], [8.4, 9], [4.8, 15], [4.8, 15]], IRONC, 18); latheM(g, [[9.7, 0], [10.2, 0], [10.2, 4], [9.7, 4]], COPPER, 18); latheM(g, [[4.9, 14.5], [4.9, 16.5], [2.6, 21], [0, 22.5]], BRASS, 14);
  for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + 0.4, f = box(g, Math.cos(a) * 5.2, -13, Math.sin(a) * 5.2, 6.5, 9, 1.4, 0xa8281e); f.rotation.y = -a; } return g;
};
export function mortarModel() {
  const group = new THREE.Group(), strut = (par, a, b, d, col, geo = 1) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), m = box(par, (A.x + B.x) / 2, (A.y + B.y) / 2, (A.z + B.z) / 2, d, A.distanceTo(B), d, col, 0, geo); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize()); return m; };
  // the bed: a dished iron plate in a brass rim, three short legs splayed from under it to round feet
  latheM(group, [[0, 15], [30, 15], [40, 19], [43, 24], [43, 28], [38, 30], [0, 30]], GUNMETAL, 32); torus(group, 0, 27, 0, 92, 'y', BRASS);
  for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4 + 0.2; box(group, Math.cos(a) * 36, 30.6, Math.sin(a) * 36, 4, 3, 4, BRASS, 0, 2); }
  for (let k = 0; k < 3; k++) { const a = -Math.PI / 2 + Math.PI + k * 2.0944, c = Math.cos(a), s = Math.sin(a); strut(group, [c * 30, 24, s * 30], [c * 57, 9, s * 57], 12, IRONC); const kn = box(group, c * 41, 19.5, s * 41, 17, 7, 17, BRASS, 0, 1); kn.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(c * 27, -15, s * 27).normalize()); latheM(group, [[0, 0], [15, 0], [16, 3], [13, 8], [7, 11], [0, 12]], DARK, 18).position.set(c * 61, 0, s * 61); }
  const yawG = new THREE.Group(); yawG.position.y = 30; group.add(yawG); const Y = yawG;
  cylA(Y, 0, 2, 0, 66, 5, 'y', 0x6b707c); torus(Y, 0, 4.6, 0, 64, 'y', BRASS);
  // the cheeks: stepped oak plates shod with iron, brass caps over the trunnions, a tie bar before and behind
  const cheek = new THREE.Shape(); cheek.moveTo(-26, 0); cheek.lineTo(27, 0); cheek.lineTo(27, 10); cheek.quadraticCurveTo(16, 14, 13, 30); cheek.absarc(0, 32, 13, 0, Math.PI, false); cheek.lineTo(-13, 26); cheek.quadraticCurveTo(-16, 16, -26, 12); cheek.closePath();
  for (const s of [-1, 1]) {
    const g = new THREE.ExtrudeGeometry(cheek, { depth: 6, bevelEnabled: true, bevelThickness: 1.2, bevelSize: 1.2, bevelSegments: 1, curveSegments: 10 }), m = new THREE.Mesh(g, mat(WOODC)); m.rotation.y = Math.PI / 2; m.position.set(s * 27 - 3, 5, 0); Y.add(m);
    box(Y, s * 27, 6.5, 0, 9.4, 4, 56, IRONC, 0, 7); cylA(Y, s * 31.4, 37, 0, 21, 3, 'x', IRONC); cylA(Y, s * 33.4, 37, 0, 13, 4, 'x', BRASS); box(Y, s * 35.8, 37, 0, 2, 5, 5, DARK, 0, 2);
    for (const z of [-19, 19]) box(Y, s * 31.4, 12, z, 2, 4, 4, BRASS, 0, 2);
  }
  for (const z of [-21, 21]) cylA(Y, 0, 11, z, 5, 48, 'x', IRONC);
  // the elevating gear on its right: a toothed brass quarter on the trunnion, and the wheel that works it
  { const w = new THREE.Group(); w.position.set(41, 17, 17); Y.add(w); torus(w, 0, 0, 0, 19, 'x', BRASS); cylA(w, 0, 0, 0, 5, 5, 'x', DARK); for (const r of [0, 1.05, 2.1]) { const q = box(w, 0, 0, 0, 1.8, 17, 2, BRASS); q.rotation.x = r; } cylA(w, 4, 7.5, 0, 3.4, 7, 'x', LEATHER); cylA(Y, 36, 17, 17, 4, 12, 'x', GUNMETAL); }
  // the barrel: a bombard, thick at the breech, hooped, belled at the lip. Its trunnions are at the origin, the muzzle is up +y
  const tube = new THREE.Group(); tube.position.y = 37; Y.add(tube); const T = new THREE.Group(); tube.add(T);
  latheM(T, [[0, -33], [5, -33], [7, -30], [5, -26], [9, -24], [18, -20], [22.5, -12], [23, -2], [21, 10], [19.4, 24], [19.6, 34], [23.5, 40], [26, 44], [26, 48], [23, 50], [16.2, 50], [15.4, 46], [15.4, 20]], BRONZE, 34);
  latheM(T, [[15.3, 47], [15.2, 22], [0, 20]], 0x120c08, 24);   // the bore
  for (const [y, r, h, c] of [[-15, 22.4, 5, IRONC], [4, 22.8, 6, IRONC], [27, 20.2, 4.5, BRASS]]) latheM(T, [[r - 1, y], [r + 1.4, y], [r + 1.8, y + h / 2], [r + 1.4, y + h], [r - 1, y + h]], c, 34);
  for (let k = 0; k < 10; k++) { const a = k * Math.PI / 5; box(T, Math.cos(a) * 24.6, 7, Math.sin(a) * 24.6, 2.6, 2.6, 2.6, BRASS, 0, 2); }
  cylA(T, 0, 0, 0, 13, 58, 'x', IRONC); cylA(T, 0, -14, 20, 3, 6, 'z', BRASS);   // the trunnions; the touch-hole's cup
  { const e = new THREE.Group(); e.position.set(-17, 18, -16); e.rotation.y = 0.8; T.add(e); cylA(e, 0, 0, 0, 9, 11, 'y', DARK); torus(e, 0, 5.4, 0, 9, 'y', BRASS); }
  const eye = box(T, -17, 23.8, -16, 6.4, 3, 6.4, 0x6ec8ff, 1.2, 2);   // its sight: the same lit lens the Sentry Gun looks with, along the barrel
  // the tray of shells behind, and the arm that feeds it
  const tray = new THREE.Group(); tray.position.set(0, 5, 45); Y.add(tray); box(tray, 0, 2, 0, 56, 4, 24, WOODC); for (const z of [-11, 11]) box(tray, 0, 9, z, 56, 4, 2.4, WOODC); for (const x of [-27, 27]) box(tray, x, 8, 0, 2.6, 10, 24, IRONC); strut(Y, [-14, 5, 24], [-14, 5, 40], 5, IRONC); strut(Y, [14, 5, 24], [14, 5, 40], 5, IRONC);
  for (const x of [-18, 18]) { const s = mortarShell(tray); s.position.set(x, 17, 0); }
  const arm = new THREE.Group(); arm.position.y = 37; Y.add(arm);   // it turns about the trunnions' line, so its hand is over the muzzle whatever the angle
  strut(arm, [39, 0, 0], [39, 66, 0], 5, GUNMETAL); cylA(arm, 38.5, 0, 0, 12, 5, 'x', BRASS); strut(arm, [40, 66, 0], [8, 74, 0], 4.4, GUNMETAL); box(arm, 39, 66, 0, 7.5, 7.5, 7.5, BRASS, 0, 2);
  torus(arm, 0, 74, 0, 23, 'y', BRASS); for (const s of [-1, 1]) box(arm, s * 11.4, 74, 0, 2.4, 9, 5, DARK);
  const shell = mortarShell(arm); shell.position.y = 74;   // held tail down over the muzzle
  return { group, yawG, tube, T, arm, shell, eye };
}
MK.mortarSentry = () => mortarModel().group;
export class MortarSentry {
  constructor(game, pos) { Object.assign(this, mortarModel()); this.game = game; this.group.position.copy(pos); this.pos = this.group.position; this.lean = 0.5; this.since = 9; this.age = 0; this.up = 0; game.scene.add(this.group); mkTag(this.group, 'mortarSentry', []); this.group.userData.mkNoCh = true; game.fx.ring(pos, 120, [1, 0.78, 0.35], 0.4); }
  // at: where the next one is to land (or null); T: how long it is in the air
  update(dt, at, T = 1) {
    this.age += dt; this.since += dt; const s = this.since, k = Math.min(1, dt * 7);
    if (at) { const d = at.clone().sub(this.pos), h = Math.hypot(d.x, d.z) || 1; let w = Math.atan2(-d.x, -d.z) - this.yawG.rotation.y; w = Math.atan2(Math.sin(w), Math.cos(w)); this.yawG.rotation.y += w * k; const lean = Math.max(0.2, Math.min(1.02, Math.atan2(h / T, (d.y - 95 + 490 * T * T) / T))); this.lean += (lean - this.lean) * k; }
    this.eye.material = mat(at ? 0xff5a3a : 0x6ec8ff, 1.2);
    const kick = s < 0.07 ? s / 0.07 : Math.exp(-(s - 0.07) * 7) * Math.cos((s - 0.07) * 17), drop = this.age < 0.35 ? 1 - this.age / 0.35 : 0;
    this.tube.rotation.x = -this.lean; this.T.position.y = -11 * Math.max(-0.25, kick) * (s < 2 ? 1 : 0); this.yawG.position.y = 30 - (s < 2 ? 3.5 * Math.max(0, kick) : 0);
    this.group.scale.set(1.15 + drop * 0.25, 1.15 * Math.max(0.05, 1 - drop * 0.9), 1.15 + drop * 0.25);   // it unfolds as it lands
    // the arm: away as it fires, back to the tray, up over the top with the next, and lets it go down the bore
    const ss = (a, b) => { const x = Math.max(0, Math.min(1, (s - a) / (b - a))); return x * x * (3 - 2 * x); }, over = -this.lean, back = 1.5;
    this.arm.rotation.x = over + (back - over) * (s > 1.4 ? 0.42 : s < 0.44 ? 0.42 + 0.58 * ss(0.02, 0.34) : s < 0.92 ? 1 - ss(0.46, 0.84) : 0.42 * ss(0.98, 1.25));
    this.shell.visible = s > 0.38 && s < 0.99; this.shell.position.y = 74 - 46 * Math.pow(Math.max(0, Math.min(1, (s - 0.84) / 0.13)), 2);
  }
  muzzle() { return this.T.localToWorld(new THREE.Vector3(0, 52, 0)); }
  fire() { this.since = 0; }
  gone() { this.game.scene.remove(this.group); }
}
