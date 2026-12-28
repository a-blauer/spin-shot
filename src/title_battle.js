// The title's trailer (NOTES 170-174): five gnomes fighting through the Blight behind the logo, cut like an attract
// mode. Ten beats over three places (about a minute, then round again), third person and first person in turn:
//   Bramble Farm at dusk: the crane down on the line / first person on the Iron Mule, backing off and sweeping the
//   front of the horde / tracking alongside the line as it pushes up the road / first person, the Boomtown: two
//   rockets into the thick of them.
//   The Sleeping Wood: pushing in behind the line / first person, the Sawbuck at close range, two barrels and a reload /
//   swinging round the line / first person down the Intervention's sight, picking off the big ones.
//   The Moonlit Crown: the reveal, rising over the whole horde / first person, the Hellfire Hose.
// Moves are eased and steady (no shake, no probe of the ground: the levels' way in is flat), cuts land between beats,
// a quick fade through dark only when the place changes, and the fight is framed into the clear space under the logo
// and left of the menu. Everything is the game's own: each place is its level's chunk (world.showChunk), the creatures
// are the sculpted Blight (Body3D, drawn through game.render's titleDraw hook), the gnomes are buildCharacter holding
// the guns' display models in both hands (fitHeld/poseHeld), the first-person gun is the real view model (setWeapon,
// update, fire), the shots, flames and blasts are game.fx. Nothing touches the game's own enemies or physics.
import * as THREE from 'three';
import { DATA } from './data.js';
import { ARENAS, spots, ensureArena } from './map_descent.js';
import { Body3D } from './body3d.js';
import { isBlight, strainRGB } from './blight.js';
import { buildCharacter, animateCharacter, fitHeld, poseHeld, heldMuzzle, compactCharacter } from './character.js';
import { DEFAULT_LOOK } from './cosmetics.js';
import { Meta } from './meta.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = (L) => L[Math.floor(Math.random() * L.length)];
const ease = (u) => 0.5 - 0.5 * Math.cos(Math.PI * Math.max(0, Math.min(1, u)));
// [creature, size, speed, hits it takes]
const KINDS = [['Sporeling', 0.95, 480, 1], ['Sporeling', 0.95, 480, 1], ['Rotcap', 1, 270, 2], ['Rotcap', 1, 270, 2], ['Creeper', 0.8, 310, 1], ['BlightRat', 0.9, 440, 1],
  ['Inkcap', 1, 280, 2], ['Puffball', 1.25, 230, 3], ['Bracketback', 1.6, 210, 6], ['Bracketback', 1.9, 170, 12], ['Shrieker', 1, 300, 2]];
const HORDE = 110;
// the squad: where each stands (right, forward from the middle of the line), its gun and how it fires
const SQUAD = [
  { at: [0, 0], gun: 'Iron Mule', mode: 'auto', look: null },
  { at: [-175, -55], gun: 'Sawbuck', mode: 'shotgun', look: { hat: 'cowboy', beard: 'forked', outfit: 'rancher', legs: 'dust', tone: 't3', neck: 'kerchief', stache: 'handlebar' } },
  { at: [180, -50], gun: 'Intervention', mode: 'sniper', look: { body: 'f', hat: 'stocking', beard: 'none', stache: 'none', hair: 'braids', outfit: 'drifter', tone: 't2', gloves: 'leather', face: 'specs', haircol: 'ginger', nose: 'button', blush: 'rosy' } },
  { at: [-345, -140], gun: 'Hellfire Hose', mode: 'flame', look: { hat: 'pot', beard: 'round', outfit: 'mechanic', tone: 't4', gloves: 'blackg', haircol: 'black' } },
  { at: [350, -150], gun: 'Dynamite Dan', mode: 'lob', look: { hat: 'beanie', beard: 'long', outfit: 'lumber', tone: 't1', neck: 'scarf', haircol: 'grey' } },
];
// the places: its level, its air (fog, sky, light, shadow, sprite tint, sun height, fog start and density, fog cap),
// what floats in it, how wide the horde comes
const PLACES = {
  gate: { from: [-120, -4350], air: [0xffa86a, 0x4f6fc4, [1.2, 0.95, 0.72, 1.04], [0.52, 0.44, 0.74, 0.88], [1.16, 0.96, 0.8], 0.3, 2000, 0.0001, 0.8], mote: 'ember', spread: 0.8 },   // (NOTES 386) sundown, and bright enough to see every face
  wood: { from: [420, 1300], air: [0xb8dc90, 0x3f8f9a, [1.06, 1.06, 0.8, 1.04], [0.4, 0.56, 0.56, 0.88], [1, 1.12, 0.86], 0.55, 1200, 0.00015, 0.84], mote: 'spore', spread: 0.6 },
  crown: { from: [0, -3000], air: [0x8f8fe0, 0x2a2f86, [1.0, 1.02, 1.3, 1.06], [0.46, 0.46, 0.86, 0.9], [0.98, 1, 1.2], 0.5, 1500, 0.00012, 0.82], mote: 'wisp', spread: 0.6 },
};
// the beats. Third person: the camera's start and end (a, b) in the line's frame [right, forward, up], the point it
// frames (na, nb) and where on the screen that point sits (sa, sb, 0..1 from the top left); orbit: radius, height and
// the angles it swings through. First person: the gun, and how it is used. move: how fast the line walks (+ forward)
const BEATS = [
  { place: 'gate', dur: 6.5, type: 'dolly', front: 1, fov: 42, a: [-420, 880, 74], b: [-120, 800, 104], na: [-20, -60, 96], nb: [0, -60, 90], sa: [0.72, 0.6], sb: [0.715, 0.6], move: 0 },   // the five of them, face on, firing past you
  { place: 'gate', dur: 5, type: 'fp', gun: 'Iron Mule', use: 'auto', move: -90 },
  { place: 'gate', dur: 5.5, type: 'dolly', fov: 56, a: [-420, -620, 420], b: [-250, -430, 190], na: [0, 700, 60], nb: [0, 600, 90], sa: [0.68, 0.52], sb: [0.7, 0.54], move: 60 },
  { place: 'gate', dur: 5, type: 'fp', gun: 'Boomtown', use: 'rocket', at: [1.1, 3.0], move: 0 },
  { place: 'wood', dur: 5, type: 'dolly', front: 1, fov: 40, a: [-420, 330, 70], b: [-250, 300, 96], na: [-175, -55, 92], sa: [0.72, 0.56], move: 0 },   // one gnome, close
  { place: 'wood', dur: 5, type: 'fp', gun: 'Sawbuck', use: 'shotgun', move: 0 },
  { place: 'wood', dur: 5.5, type: 'dolly', front: 1, fov: 46, a: [-190, 760, 62], b: [120, 560, 92], na: [0, 0, 92], sa: [0.735, 0.58], move: 150 },
  { place: 'wood', dur: 5.5, type: 'fp', gun: 'Intervention', use: 'sniper', move: 0 },
  { place: 'crown', dur: 7, type: 'dolly', fov: 58, giant: 1, a: [-140, -520, 60], b: [-300, -640, 130], na: [0, 900, 230], nb: [0, 900, 330], sa: [0.68, 0.66], sb: [0.68, 0.74], move: 0 },   // the big one
  { place: 'crown', dur: 5, type: 'fp', gun: 'Hellfire Hose', use: 'flame', move: 80 },
];
const LOOP = BEATS.reduce((a, B) => a + B.dur, 0);

export class TitleBattle {
  static PLACES = PLACES; static BEATS = BEATS;   // (for the tests)
  static mouse = [0, 0];   // where the pointer is over the page, -1..1 each way (main.js keeps it)
  constructor(game) { this.g = game; this.on = false; this.t = 0; this.beat = -1; this.placeKey = ''; }
  start() {
    const g = this.g; this.oldPal = g.env.palette; g.env.palette = (P) => this.air(P);
    this.oldFov = g.player.fov; this.oldDef = g.player.weapons[0].def;
    this.squad = SQUAD.map((Q, i) => {
      const look = Object.assign({}, DEFAULT_LOOK, Q.look || this.myLook());
      const root = new THREE.Group(), char = compactCharacter(buildCharacter(look)); root.add(char); g.scene.add(root);
      const def = DATA.weapons.findIndex((w) => w.name === Q.gun); let gun = null;
      if (def >= 0) { try { const H = fitHeld(char, g.vm.constructor.displayModel(g, def, 0)); gun = H ? H.model : null; } catch (e) { gun = null; } }
      return { Q, i, root, char, gun, yaw: 0, cd: rnd(0.2, 1), burst: 0, kick: 0, t: rnd(0, 5), target: null, ph: rnd(0, 6) };
    });
    this.mobs = []; for (let i = 0; i < HORDE; i++) { const M = this.mob(); if (M) this.mobs.push(M); }
    this.lobs = []; this.rockets = []; this.t = 0; this.on = true; this.fp = null;
    if (!this.setPlace('gate')) { this.stop(); return false; }
    g.titleDraw = (B) => { const cf = this.B && this.B.front ? this.g.camera.position.clone().sub(this.P).dot(this.F) + 500 : -1e9;   // face on, the camera stands between the two sides: nothing of theirs in front of it
      for (const M of this.mobs) if (M.pup.feet && M.live && (cf < 0 || M.pos.clone().sub(this.P).dot(this.F) > cf)) M.pup.draw(B.creature, B.fx, B.add, !M.dead); const G = this.giant; if (G && G.on && G.pup.feet) G.pup.draw(B.creature, B.fx, B.add, true); };
    try { this.cam(0); } catch (e) { /* the first frame sets it */ }   // where the camera stands is known before the first shot is fired
    return true;
  }
  stop() {
    if (!this.on) return; const g = this.g; this.on = false;
    for (const S of this.squad || []) S.root.removeFromParent();
    this.squad = []; this.mobs = []; this.giant = null; this.lobs = []; this.rockets = []; g.titleDraw = null; g.env.palette = this.oldPal || null;
    if (this.oldFov) g.player.fov = this.oldFov; g.player.weapons[0].def = this.oldDef; g.vm.hidden = true;
    try { if (this.oldDef >= 0) g.vm.setWeapon(this.oldDef, 0, false); } catch (e) { /* the run sets its own */ }
  }
  myLook() { try { return Meta.look() || {}; } catch (e) { return {}; } }
  // a new place: its chunk, its air at once, the line set down on its way in and the horde spread over its ground
  setPlace(key) {
    const g = this.g, PL = PLACES[key], A0 = ARENAS.find((a) => a && a.dest && a.dest.key === key); if (!A0) return false; let A = A0;
    this.placeKey = key; this.PL = PL; this.arena = ARENAS.indexOf(A); A = ensureArena(this.arena); g.phys.use(this.arena);
    const S = spots(A, A.dest.flip || 1), c = V3(A.c[0], 0, A.c[1]), sp = V3(S.spawn[0], 0, S.spawn[1]);
    this.F = c.clone().sub(sp).setY(0).normalize(); this.R = V3(-this.F.z, 0, this.F.x);
    if (PL.from) { this.F.set(0, 0, 1); this.R.set(-1, 0, 0); }   // a place that says where the line stands: facing up the map
    const o = PL.from ? V3(A.c[0] + PL.from[0], 0, A.c[1] + PL.from[1]) : sp.clone().addScaledVector(this.F, 600); o.y = A.terrain ? A.terrain.H(o.x, o.z) : this.probe(o); this.O = o; this.adv = 0;
    g.world.showChunk(this.arena);
    try { g.env.update(1, g.camera.position, g.zone); } catch (e) { /* the air settles next frame */ }   // a cut, not a fade: the new air at once
    for (const S2 of this.squad) { S2.yaw = Math.atan2(this.F.x, this.F.z); S2.target = null; }
    for (const M of this.mobs) this.place(M, Math.random());
    this.fires = [[-900, 1800], [1000, 2400], [-400, 3100], [1600, 1400], [-1700, 2600]].map(([r, f]) => { const p = this.at(r * PL.spread, f, 0, true); p.y = this.gy(p); return p; });
    this.lobs = []; this.rockets = [];
    return true;
  }
  air(P) {
    const PL = this.PL; if (!PL) return P; const [fog, sky, lit, sh, spr, sunUp, fs, fd, fm] = PL.air;
    P.fog.setHex(fog); P.sky.setHex(sky); P.lit.set(...lit); P.shadow.set(...sh); P.sprite.setRGB(...spr);
    P.sun.copy(this.F).setY(sunUp).normalize(); P.fogStart = fs; P.fogDensity = fd; P.fogMax = fm;
    return P;
  }
  // the line's centre now (it walks), and a point in its frame; fixed = in the place's own frame (fires, the line's start)
  get P() { return this.O.clone().addScaledVector(this.F, this.adv); }
  at(r, f, h, fixed = false) { return (fixed ? this.O.clone() : this.P).addScaledVector(this.R, r).addScaledVector(this.F, f).add(V3(0, h, 0)); }
  // the ground at a place: flat, or the hills of a place that has them (NOTES 448)
  gy(p) { const T = this.arena !== undefined && ARENAS[this.arena] && ARENAS[this.arena].terrain; return T ? T.H(p.x, p.z) : this.O.y; }
  ground() { return this.O.y; }
  probe(p) { const y = this.g.fx.groundY(V3(p.x, 400, p.z), 1400); return y > -1e8 ? y : 0; }
  mob() {
    const [cr, sc, sp, hp] = pick(KINDS); if (!isBlight(cr)) return null;
    let pup; try { pup = new Body3D(cr, sc, [1, 1, 1], [1, 0.4, 0.2], 0); } catch (e) { return null; }
    if (!pup.is3D) return null;
    const st = pick([0, 1, 2, 3]); pup.setStrain(st); const [cap, flesh, glow] = strainRGB(st);
    return { pup, cr, sp: sp * rnd(0.85, 1.15), hp0: hp, hp, pos: V3(0, 0, 0), vel: V3(0, 0, 0), dead: false, deathT: 0, burnT: 0, live: false, sap: { cap, flesh, glow } };
  }
  // somewhere out ahead of the line, `k` of the way from the near edge to the far one
  place(M, k = 1) {
    const f = 650 + k * 3200, r = rnd(-1, 1) * (180 + this.PL.spread * (260 + f * 0.42));
    M.pos.copy(this.at(r, f, 0)); M.pos.y = this.gy(M.pos); M.hp = M.hp0; M.dead = false; M.deathT = 0; M.burnT = 0; M.live = true;
    M.pup.dying = false; M.pup.deathT = 0; M.pup.go = null; M.pup.thud = 0; M.pup.visible = true; M.pup.flashT = 0; if (M.pup.parts) for (const P of M.pup.parts) { P.visible = true; P.fly = null; }
  }
  // the giant: a Bracketback five times over, wading in behind its own horde for the reveal
  big(on) {
    if (!this.giant && on) { try { const pup = new Body3D('Bracketback', 7.5, [1, 1, 1], [1, 0.4, 0.2], 0); pup.setStrain(3); this.giant = { pup, pos: V3(0, 0, 0), vel: V3(0, 0, 0), t: 0 }; } catch (e) { return; } }
    const G = this.giant; if (!G) return; G.on = on && G.pup.is3D; if (G.on) { G.t = 0; G.pos.copy(this.at(200, 4300, 0)); G.pos.y = this.gy(G.pos); }
  }
  chest(M) { return M.pos.clone().add(V3(0, (M.pup.heightCm || 150) * 0.55, 0)); }
  // (NOTES 529) too near the camera to be shown, or, face on, on its near side: a blast there filled the whole title and its splashes stood in front of it like pale spikes
  unseen(p, near = 750) { const c = this.g.camera.position; return p.distanceTo(c) < near || !!(this.B && this.B.front && p.clone().sub(this.P).dot(this.F) < c.clone().sub(this.P).dot(this.F) + 800); }
  hit(M, from, dmg, heavy) {
    if (M.dead) return; const g = this.g, at = this.chest(M), dir = at.clone().sub(from).normalize();
    if (!this.unseen(at)) g.fx.withSap(M.sap, () => g.fx.fleshHit(at, dir, 1, heavy));
    M.hp -= dmg; M.pup.hurt(heavy ? 1 : 0.4); M.pup.flashT = 0;   // the flinch, not the white hit flash
    if (M.hp <= 0) this.kill(M, dir, heavy);
  }
  kill(M, dir, heavy) { if (M.dead) return; const g = this.g, at = this.chest(M); M.dead = true; M.deathT = 0; M.pup.startDeath(dir, { push: heavy ? 1.5 : 1 }); if (!this.unseen(at)) g.fx.withSap(M.sap, () => g.fx.bloodBurst(at, heavy ? 130 : 85, M.sap.flesh)); }
  dist(M) { return M.pos.distanceTo(this.P); }
  alive(lo = 0, hi = 1e9) { return this.mobs.filter((M) => !M.dead && M.live && this.dist(M) > lo && this.dist(M) < hi); }
  cluster(lo = 700, hi = 2400) {
    const L = this.alive(lo, hi); if (!L.length) return null;
    let best = L[0], bn = 0; for (const M of L) { const n = L.filter((K) => K.pos.distanceTo(M.pos) < 420).length; if (n > bn) { bn = n; best = M; } }
    return best;
  }
  boom(at, R = 460) {
    const g = this.g, hid = this.unseen(at);
    if (!hid) { g.fx.explosion(at, R, [1, 0.5, 0.15]); g.fx.fireBurst(at, R * 0.6); g.fx.glowAt(at.clone().add(V3(0, 120, 0)), [1, 0.55, 0.2], R * 3, 0.35); }
    for (const M of this.mobs) if (!M.dead && M.pos.distanceTo(at) < R) this.kill(M, M.pos.clone().sub(at).setY(0.3).normalize(), true);
    const dc = g.camera.position.distanceTo(at); this.shake = Math.max(this.shake || 0, Math.min(hid ? 0.4 : 1, (R * 3) / Math.max(600, dc)));
  }
  // ---------------------------------------------------------------- the squad in third person
  muzzle(S) {
    if (!S.gun) return S.root.position.clone().add(V3(0, 100, 0)).addScaledVector(this.dirOf(S), 60);
    const m = heldMuzzle(S.char, S.shots = (S.shots | 0) + 1); if (m) return m;
    const b = new THREE.Box3().setFromObject(S.gun), c = b.getCenter(new THREE.Vector3()), d = this.dirOf(S), half = b.getSize(new THREE.Vector3()).length() * 0.5;
    return c.addScaledVector(d, half * 0.85);
  }
  dirOf(S) { return V3(Math.sin(S.yaw), 0, Math.cos(S.yaw)); }
  fire(S) {
    const g = this.g, T = S.target; if (!T || T.dead) return;
    const mz = this.muzzle(S), aim = this.chest(T), mode = S.Q.mode, d = this.dirOf(S);
    if (mode === 'shotgun') {
      g.fx.flash(mz, [1, 0.72, 0.3], 80, 0.08); g.fx.puff(mz, [0.5, 0.45, 0.42], 70, 0.6, d.clone().multiplyScalar(180));
      for (let i = 0; i < 8; i++) g.fx.tracer(mz, aim.clone().add(V3(rnd(-70, 70), rnd(-40, 60), rnd(-70, 70))), [1, 0.78, 0.4], 3, 0.07);
      this.hit(T, mz, 4, true); for (const M of this.mobs) if (M !== T && !M.dead && M.pos.distanceTo(T.pos) < 180) this.hit(M, mz, 3, true);
      S.kick = 1;
    } else if (mode === 'sniper') {
      g.fx.flash(mz, [1, 0.85, 0.55], 100, 0.1); g.fx.puff(mz, [0.55, 0.5, 0.46], 90, 0.9, d.clone().multiplyScalar(240));
      g.fx.tracer(mz, aim.clone().addScaledVector(aim.clone().sub(mz).normalize(), 1200), [1, 0.92, 0.65], 10, 0.14);
      this.hit(T, mz, 12, true); for (const M of this.mobs) if (M !== T && !M.dead && this.nearLine(mz, aim, M) < 80) this.hit(M, mz, 12, true);
      S.kick = 1.4;
    } else if (mode === 'lob') {   // a stick of dynamite, lobbed: it flies, fizzing, and goes off where it lands
      const at = T.pos.clone(), tt = Math.max(0.6, mz.distanceTo(at) / 1500), v = at.clone().sub(mz).divideScalar(tt); v.y += 0.5 * 2000 * tt;
      this.lobs.push({ p: mz.clone(), v, t: tt }); g.fx.flash(mz, [1, 0.6, 0.25], 60, 0.08); g.fx.puff(mz, [0.5, 0.45, 0.42], 70, 0.7, d.clone().multiplyScalar(140)); S.kick = 1.2;
    } else {
      g.fx.flash(mz, [1, 0.75, 0.35], 50, 0.05); g.fx.tracer(mz, aim.clone().add(V3(rnd(-30, 30), rnd(-30, 30), rnd(-30, 30))), [1, 0.8, 0.45], 5, 0.07);
      if (Math.random() < 0.85) this.hit(T, mz, 1, false); S.kick = 0.45;
    }
  }
  // fire from the hose: a roaring cone of additive flame from `from` along `d`; whatever stands in it burns
  flameFrom(from, d, dt, spread = 120, big = 1) {
    const g = this.g, n = Math.max(1, Math.round(dt * 90 * big));
    for (let i = 0; i < n; i++) {
      const v = d.clone().multiplyScalar(rnd(1100, 1500)).add(V3(rnd(-spread, spread), rnd(-40, 120), rnd(-spread, spread)));
      g.fx.add({ pos: from.clone().addScaledVector(d, 10), vel: v, drag: 1.2, gravity: -120, life: rnd(0.55, 0.8), size0: rnd(20, 34) * big, size1: rnd(130, 190) * big, rot: rnd(0, 360), rotVel: rnd(-180, 180),
        c0: [1, 0.85, 0.4, 1], c1: [0.7, 0.12, 0.04, 0], fadeOut: 0.5, tex: 'FX_Puff', kind: 'add', glow: 1.8 });
    }
    if (Math.random() < dt * 12) g.fx.glowAt(from.clone().addScaledVector(d, 300), [1, 0.5, 0.15], 600, 0.2);
    const flat = d.clone().setY(0).normalize();
    for (const M of this.mobs) { if (M.dead) continue; const v = M.pos.clone().sub(from).setY(0), L = v.length(); if (L < 1100 && v.normalize().dot(flat) > 0.93) { M.burnT = 2.2; M.hp -= dt * 5; if (M.hp <= 0) this.kill(M, flat, true); } }
  }
  nearLine(a, b, M) { const p = this.chest(M), ab = b.clone().sub(a), t = Math.max(0, p.clone().sub(a).dot(ab) / ab.lengthSq()); return t > 2.5 ? 1e9 : p.distanceTo(a.clone().addScaledVector(ab, t)); }
  tickSquad(dt, move) {
    for (const S of this.squad) {
      const hideMe = this.fp && S.i === 0; S.root.visible = !hideMe;   // in first person the camera is the gnome in the middle
      S.t += dt; S.cd -= dt; S.kick = Math.max(0, S.kick - dt * 6);
      // each keeps its place in the line but not stock still: a step out and back, a little ahead and behind
      const sway = Math.sin(S.t * 0.8 + S.ph) * 45, surge = Math.sin(S.t * 0.6 + S.ph * 1.7) * 35;
      const p = this.at(S.Q.at[0] * (this.B && this.B.front ? 0.74 : 1) + sway * (this.B && this.B.front ? 0.4 : 1), S.Q.at[1] + surge, 0); p.y = this.gy(p);
      const prev = S.root.position.clone(); S.root.position.copy(p); const spd = dt > 0 ? prev.setY(p.y).distanceTo(p) / dt : 0;
      const mode = S.Q.mode, range = mode === 'flame' ? 1000 : mode === 'shotgun' ? 1500 : 3200;
      if (!S.target || S.target.dead || this.dist(S.target) > range + 100) {
        const L = this.alive(0, range);
        if (mode === 'sniper') S.target = L.sort((a, b) => b.hp0 - a.hp0 || this.dist(a) - this.dist(b))[0] || null;
        else if (mode === 'lob') S.target = this.cluster();
        else { const side = S.Q.at[0], score = (M) => this.dist(M) - side * 0.5 * M.pos.clone().sub(this.P).dot(this.R) / 200; S.target = L.sort((a, b) => score(a) - score(b))[0] || null; }
      }
      if (S.target) { const v = S.target.pos.clone().sub(S.root.position), want = Math.atan2(v.x, v.z); let dd = want - S.yaw; dd = Math.atan2(Math.sin(dd), Math.cos(dd)); S.yaw += dd * Math.min(1, dt * 7); }
      S.root.rotation.y = S.yaw;
      if (!hideMe) {
        if (mode === 'flame') { S.duty = ((S.duty || 0) + dt) % 3.4; if (S.target && !(this.B && this.B.front) && this.dist(S.target) < 1000 && S.duty < 1.6) { this.flameFrom(this.muzzle(S), this.dirOf(S), dt, 70, 0.55); S.kick = Math.max(S.kick, 0.15); } }
        else if (S.target && S.cd <= 0) {
          this.fire(S);
          if (mode === 'auto') { S.burst = (S.burst || 0) + 1; S.cd = S.burst % 7 === 0 ? rnd(0.3, 0.5) : 0.085; }
          else S.cd = mode === 'shotgun' ? rnd(0.7, 1) : mode === 'lob' ? rnd(2.6, 3.4) : rnd(1.4, 1.9);
        }
      }
      animateCharacter(S.char, S.t, Math.abs(move) + spd * 0.6); poseHeld(S.char, Math.min(1, S.kick), 0);
      const R = S.char.userData.rig; if (R) R.body.rotation.x -= S.kick * 0.05;
    }
  }
  // ---------------------------------------------------------------- first person: the real view model
  fpStart(B) {
    const g = this.g, def = DATA.weapons.findIndex((w) => w.name === B.gun); if (def < 0) { this.fp = null; return; }
    g.player.weapons[0].def = def; g.player.active = 0; g.vm.hidden = false; g.vm.setWeapon(def, 0, true);   // drawn, as a swap is
    this.fp = { B, def, yaw: Math.atan2(this.F.x, this.F.z), pitch: -0.02, cd: 0.6, shots: 0, rel: 0, ammo: 2, fired: 0, look: { x: 0, y: 0 } };
  }
  fpEnd() { const g = this.g; this.fp = null; g.vm.hidden = true; }
  fpTick(dt, bt) {
    const g = this.g, fp = this.fp, B = fp.B, C = g.camera;
    // where to look: the thick of them, or the next big one, eased (the view lags its mark a little, like a hand on a mouse)
    let mark = null;
    if (B.use === 'sniper') mark = (fp.mark && !fp.mark.dead) ? fp.mark : (fp.mark = this.alive(1200, 3600).sort((a, b) => b.hp0 - a.hp0)[0] || null);
    else if (B.use === 'rocket') mark = this.cluster(1200, 3200);
    else if (B.use === 'shotgun') mark = this.alive(0, 1400).sort((a, b) => this.dist(a) - this.dist(b))[0] || null;
    else mark = (fp.mark && !fp.mark.dead && this.dist(fp.mark) < 2600) ? fp.mark : (fp.mark = this.alive(500, 2400).sort((a, b) => this.dist(a) - this.dist(b))[Math.floor(Math.random() * 3)] || null);
    const eye = this.at(0, 0, 0); eye.y = this.gy(eye) + 150 + Math.abs(Math.sin(bt * 5.2)) * (Math.abs(B.move) > 0 ? 3 : 0.6);
    if (mark) { const v = this.chest(mark).sub(eye); const wy = Math.atan2(v.x, v.z), wp = Math.atan2(v.y, Math.hypot(v.x, v.z)); let dy = wy - fp.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); const k = Math.min(1, dt * (B.use === 'sniper' ? 2.2 : 3.2)); fp.look.x = dy * k; fp.yaw += dy * k; fp.pitch += (Math.max(-0.25, Math.min(0.1, wp)) - fp.pitch) * k; }
    const dir = V3(Math.sin(fp.yaw) * Math.cos(fp.pitch), Math.sin(fp.pitch), Math.cos(fp.yaw) * Math.cos(fp.pitch));
    C.position.copy(eye); C.lookAt(eye.clone().add(dir)); C.updateMatrixWorld();
    g.player.fov = B.use === 'sniper' ? 78 : 96;
    // the gun
    fp.cd -= dt; const ready = bt > 0.55 && g.vm.switchT <= 0.05;
    let reloading = false;
    if (B.use === 'shotgun') { if (fp.rel > 0) { fp.rel -= dt; reloading = true; if (fp.rel <= 0) fp.ammo = 2; } }
    if (ready && fp.cd <= 0) {
      const mz = g.vm.muzzleWorld(), aim = mark ? this.chest(mark) : eye.clone().addScaledVector(dir, 2000);
      if (B.use === 'auto' && mark) {
        g.vm.fire(0.35, false); g.fx.flash(mz, [1, 0.75, 0.35], 26, 0.04, false); g.fx.tracer(mz, aim.clone().add(V3(rnd(-40, 40), rnd(-30, 30), rnd(-40, 40))), [1, 0.8, 0.45], 4, 0.06);
        if (Math.random() < 0.8) this.hit(mark, eye, 1, false); fp.cd = 0.09;
      } else if (B.use === 'rocket') {
        if (B.at.some((t) => bt >= t && fp.fired < B.at.indexOf(t) + 1)) {
          fp.fired++; g.vm.fire(1.6, false); g.fx.flash(mz, [1, 0.7, 0.3], 60, 0.1, false); g.fx.puff(mz, [0.5, 0.46, 0.42], 90, 1, dir.clone().multiplyScalar(-120));
          const to = mark ? mark.pos.clone().add(V3(0, 40, 0)) : eye.clone().addScaledVector(dir, 2400); this.rockets.push({ p: mz.clone(), to, v: to.clone().sub(mz).normalize().multiplyScalar(2800) });
          this.shake = Math.max(this.shake || 0, 0.35);
        }
        fp.cd = 0.05;
      } else if (B.use === 'shotgun' && mark && fp.ammo > 0 && !reloading) {
        if (this.dist(mark) < 1300) {
          g.vm.fire(1.4, false); g.fx.flash(mz, [1, 0.72, 0.3], 50, 0.07, false); g.fx.puff(mz, [0.5, 0.45, 0.42], 60, 0.7, dir.clone().multiplyScalar(160));
          for (let i = 0; i < 9; i++) g.fx.tracer(mz, aim.clone().add(V3(rnd(-90, 90), rnd(-50, 70), rnd(-90, 90))), [1, 0.78, 0.4], 3, 0.07);
          this.hit(mark, eye, 6, true); for (const M of this.mobs) if (M !== mark && !M.dead && M.pos.distanceTo(mark.pos) < 220) this.hit(M, eye, 4, true);
          fp.ammo--; fp.cd = 0.45; this.shake = Math.max(this.shake || 0, 0.2); if (fp.ammo <= 0) { fp.rel = 1.5; fp.cd = 1.6; }
        } else fp.cd = 0.1;
      } else if (B.use === 'sniper' && mark && bt > 1.1) {
        g.vm.fire(1.2, false); g.fx.tracer(mz, aim.clone().addScaledVector(aim.clone().sub(mz).normalize(), 1500), [1, 0.92, 0.65], 8, 0.14);
        this.hit(mark, eye, 99, true); for (const M of this.mobs) if (M !== mark && !M.dead && this.nearLine(eye, aim, M) < 90) this.hit(M, eye, 99, true);
        fp.mark = null; fp.cd = 1.5;
      } else if (B.use === 'flame') {
        this.flameFrom(mz, dir, dt, 90); if (Math.random() < dt * 6) g.vm.fire(0.12, true); fp.cd = 0;
      }
    }
    g.vm.update(dt, { look: fp.look, localVel: V3(0, 0, B.move > 0 ? -B.move : -B.move * 0.6), grounded: true, sprinting: false, sliding: false, aiming: B.use === 'sniper' && bt > 0.6,
      wallSide: 0, reloading, reloadFrac: reloading ? 1 - fp.rel / 1.5 : 0, ammo: B.use === 'shotgun' ? fp.ammo : 30, empty: false, spool: B.use === 'auto' ? 1 : 0, charge: 0 });
    fp.look = { x: 0, y: 0 };
  }
  // ---------------------------------------------------------------- the world going on
  tick(dt) {
    if (!this.on) return; const g = this.g; this.t += dt;
    const B = this.B || BEATS[0], move = B.move || 0;
    this.adv += move * dt;
    for (const M of this.mobs) {
      if (!M.live) continue;
      if (M.dead) { M.deathT += dt; if (M.pup.thud) { g.fx.dust(M.pup.feet.clone(), [0.42, 0.36, 0.26], 50 * M.pup.thud); M.pup.thud = 0; } if (M.deathT > 2.2) this.place(M, rnd(0.55, 1)); }
      else {
        const to = this.P.sub(M.pos).setY(0), d = to.length(), near = this.fp && B.use === 'shotgun' ? 300 : 520;
        if (d < near) { this.kill(M, to.clone().normalize().negate(), true); continue; }   // nothing reaches them
        to.divideScalar(d); M.vel.copy(to).multiplyScalar(M.sp); M.pos.addScaledVector(M.vel, dt); M.pos.y = this.gy(M.pos);
        if (M.burnT > 0) { M.burnT -= dt; if (Math.random() < dt * 20) g.fx.add({ pos: this.chest(M).add(V3(rnd(-30, 30), rnd(-40, 30), rnd(-30, 30))), vel: V3(0, rnd(120, 220), 0), life: rnd(0.4, 0.6), size0: 40, size1: 90, rot: rnd(0, 360), c0: [1, 0.7, 0.25, 1], c1: [0.8, 0.15, 0.05, 0], fadeOut: 0.5, tex: 'FX_Puff', kind: 'add', glow: 1.5 }); }
        if (this.dist(M) > 4400) this.place(M, rnd(0.3, 1));   // the line walked away from it: it comes again from ahead
      }
      M.pup.groundY = M.pos.y;
      M.pup.tick(dt, M.pos.clone(), { vel: M.dead ? V3(0, 0, 0) : M.vel, grounded: true, faceToward: M.dead ? null : this.P.add(V3(0, 100, 0)), speedRef: 300 });
    }
    { const G = this.giant; if (G && G.on) { G.t += dt; G.vel.copy(this.F).multiplyScalar(-190); G.pos.addScaledVector(G.vel, dt); G.pos.y = this.gy(G.pos); G.pup.groundY = G.pos.y; G.pup.tick(dt * 0.55, G.pos.clone(), { vel: G.vel, grounded: true, faceToward: this.P.add(V3(0, 100, 0)), speedRef: 300 });
      const st = Math.floor(G.t / 0.95); if (st !== G.st) { G.st = st; this.shake = Math.max(this.shake || 0, 0.45); g.fx.puff(G.pos.clone().add(V3(rnd(-160, 160), 30, rnd(-160, 160))), [0.6, 0.56, 0.7], 420, 1.2); } } }
    this.tickSquad(dt, move);
    // the dynamite in the air, and the rockets: a fizzing spark or a flaring motor, smoke behind, a blast where it lands
    for (const L of this.lobs) {
      L.t -= dt; L.v.y -= 2000 * dt; L.p.addScaledVector(L.v, dt);
      g.fx.add({ pos: L.p.clone(), life: 0.08, size0: 46, size1: 30, c0: [1, 0.6, 0.2, 1], c1: [1, 0.3, 0.1, 0], tex: 'FX_Glow', kind: 'add', glow: 2.5 });
      if (Math.random() < dt * 40) g.fx.puff(L.p, [0.4, 0.36, 0.34], 30, 0.5);
      if (L.t <= 0) { L.done = true; this.boom(V3(L.p.x, this.gy(L.p) + 30, L.p.z)); }
    }
    for (const K of this.rockets) {
      K.p.addScaledVector(K.v, dt);
      g.fx.add({ pos: K.p.clone(), life: 0.06, size0: 70, size1: 40, c0: [1, 0.8, 0.4, 1], c1: [1, 0.4, 0.1, 0], tex: 'FX_Glow', kind: 'add', glow: 3 });
      g.fx.puff(K.p, [0.5, 0.46, 0.44], 50, 0.9);
      if (K.p.distanceTo(K.to) < 120 || K.p.y < this.gy(K.p)) { K.done = true; const at = V3(K.p.x, this.gy(K.p) + 30, K.p.z); this.boom(at, 640); for (let i = 0; i < 2; i++) { const a = rnd(0, 6.28), q = at.clone().add(V3(Math.cos(a) * 380, 0, Math.sin(a) * 380)); setTimeout(() => { if (this.on) this.boom(q, 380); }, 180 + i * 220); } }
    }
    this.lobs = this.lobs.filter((L) => !L.done); this.rockets = this.rockets.filter((K) => !K.done);
    // the air: embers, spores or wisps drifting, the fires burning out there, smoke rolling off them
    const C = g.camera.position, mote = this.PL.mote;
    const MOTE = { ember: [[1, 0.55, 0.15], [1, 0.25, 0.05]], spore: [[0.7, 1, 0.35], [0.3, 0.6, 0.1]], wisp: [[0.75, 0.85, 1], [0.5, 0.4, 1]] }[mote];
    for (let i = 0; i < 4; i++) if (Math.random() < dt * 12) {
      const p = C.clone().add(V3(rnd(-1600, 1600), rnd(-200, 600), rnd(-1600, 1600))); p.y = Math.max(p.y, this.O.y + 20);
      g.fx.add({ pos: p, vel: V3(rnd(-60, 60), mote === 'ember' ? rnd(50, 160) : rnd(-20, 60), rnd(-60, 60)), life: rnd(2.5, 4.5), size0: rnd(7, 14), size1: 3, c0: [...MOTE[0], 1], c1: [...MOTE[1], 0], fadeOut: 0.5, tex: 'FX_Glow', kind: 'add', glow: 2.2 });
    }
    for (const f of this.fires) if (Math.random() < dt * 14 && !this.unseen(f, 1300)) {
      const p = f.clone().add(V3(rnd(-90, 90), rnd(0, 60), rnd(-90, 90)));
      g.fx.add({ pos: p, vel: V3(rnd(-20, 20), rnd(180, 300), rnd(-20, 20)), drag: 0.6, life: rnd(0.7, 1.1), size0: rnd(90, 140), size1: rnd(30, 60), rot: rnd(0, 360), c0: [1, 0.62, 0.2, 1], c1: [0.9, 0.2, 0.05, 0], fadeOut: 0.6, tex: 'FX_Puff', kind: 'add', glow: 1.6 });
      if (Math.random() < 0.35) g.fx.add({ pos: p.clone().add(V3(0, 200, 0)), vel: V3(rnd(-40, 40), rnd(120, 200), rnd(-40, 40)), drag: 0.3, life: rnd(2.5, 3.5), size0: 160, size1: 520, rot: rnd(0, 360), rotVel: rnd(-20, 20), c0: [0.22, 0.14, 0.12, 0.7], c1: [0.3, 0.2, 0.18, 0], fadeOut: 0.6, tex: 'FX_Puff' });
      if (Math.random() < 0.2) g.fx.glowAt(f.clone().add(V3(0, 80, 0)), [1, 0.5, 0.15], 700, 0.3);
    }
    this.shake = Math.max(0, (this.shake || 0) - dt * 1.6);
  }
  // ---------------------------------------------------------------- the camera
  // which beat T falls in; set the place and the beat up when they start; move the camera. Returns how dark to fade the
  // screen (0..1): a quick dip only where the place changes.
  cam(T, dt = 1 / 60) {
    const t = ((T % LOOP) + LOOP) % LOOP; let i = 0, t0 = 0; while (i < BEATS.length - 1 && t >= t0 + BEATS[i].dur) { t0 += BEATS[i].dur; i++; }
    const B = BEATS[i], bt = t - t0, u = bt / B.dur;
    if (i !== this.beat) {
      const newPlace = B.place !== this.placeKey; this.beat = i; this.B = B;
      if (newPlace) this.setPlace(B.place);
      if (this.fp) this.fpEnd();
      if (B.type === 'fp') this.fpStart(B); else this.g.player.fov = B.fov || 64;
      this.big(!!B.giant);
    }
    const k = Math.min(1, dt * 2.5); this.mx = (this.mx || 0) + ((TitleBattle.mouse[0] || 0) - (this.mx || 0)) * k; this.my = (this.my || 0) + ((TitleBattle.mouse[1] || 0) - (this.my || 0)) * k;
    if (B.type === 'fp' && this.fp) this.fpTick(dt, bt);
    else {
      const e = ease(u), L = (A, Bv, j) => A[j] + (Bv[j] - A[j]) * e, C = this.g.camera;
      let p, n = this.at(L(B.na, B.nb || B.na, 0), L(B.na, B.nb || B.na, 1), 0); n.y = this.O.y + L(B.na, B.nb || B.na, 2);
      if (B.type === 'dolly') { p = this.at(L(B.a, B.b, 0), L(B.a, B.b, 1), 0); p.y = Math.max(this.O.y + L(B.a, B.b, 2), this.gy(p) + 50); }
      else if (B.type === 'track') { p = this.at(B.side, B.f0 + (B.f1 - B.f0) * e, 0); p.y = this.O.y + B.h; }   // alongside, keeping pace with the line
      else { const a = B.a0 + (B.a1 - B.a0) * e, c = this.at(0, 120, 0); p = c.addScaledVector(this.F, -Math.cos(a) * B.r).addScaledVector(this.R, Math.sin(a) * B.r); p.y = this.O.y + B.h; }
      p.addScaledVector(this.R, this.mx * 40); p.y -= this.my * 20;
      const s = this.shake || 0, w = this.t * 9;
      C.position.copy(p).add(V3(Math.sin(w * 1.3) * s * 5, Math.sin(w * 1.7) * s * 4, Math.cos(w * 1.1) * s * 5)); C.lookAt(n);
      const tH = Math.tan(((C.fov || 60) * Math.PI) / 360), tW = tH * (C.aspect || 1.6), sa = B.sa, sb = B.sb || B.sa;
      C.rotateY(Math.atan((L(sa, sb, 0) - 0.5) * 2 * tW)); C.rotateX(Math.atan((L(sa, sb, 1) - 0.5) * 2 * tH)); C.updateMatrixWorld();
    }
    if (B.type === 'fp' && this.shake > 0) { const C = this.g.camera, s = this.shake, w = this.t * 11; C.rotateX(Math.sin(w * 1.7) * s * 0.012); C.rotateY(Math.sin(w * 1.3) * s * 0.012); C.updateMatrixWorld(); }   // a blast rocks the view
    // the dip: only where the place changes (the cut into the next place, and out of the last one)
    const next = BEATS[(i + 1) % BEATS.length], prevB = BEATS[(i + BEATS.length - 1) % BEATS.length];
    let f = 0; if (next.place !== B.place) f = Math.max(f, 1 - (B.dur - bt) / 0.4); if (prevB.place !== B.place) f = Math.max(f, 1 - bt / 0.4);
    return Math.max(0, Math.min(1, f));
  }
}
