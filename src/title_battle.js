// The title's last stand (NOTES 170, 172): five gnomes holding a line against the Blight, cut like a trailer across
// five of the levels: Bramble Farm burning at dusk, Sporefall Wood in its green haze, the Ironworks gate at night,
// the Weeping Garden under the moon, the Glimmer Caves. Everything is the game's own: each place is its level's chunk
// (world.showChunk), the creatures are the sculpted Blight (Body3D, drawn through game.render's titleDraw hook), the
// gnomes are buildCharacter holding the guns' display models in both hands (fitHeld/poseHeld), the shots, flames
// and blasts are game.fx. Nothing here touches the game's own enemies or physics: the creatures are puppets walked
// in a straight line at the guns, and they die on a schedule the guns keep.
import * as THREE from 'three';
import { DATA } from './data.js';
import { ARENAS, spots } from './map_descent.js';
import { Body3D } from './body3d.js';
import { isBlight, strainRGB } from './blight.js';
import { buildCharacter, animateCharacter, fitHeld, poseHeld } from './character.js';
import { DEFAULT_LOOK } from './cosmetics.js';
import { Meta } from './meta.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = (L) => L[Math.floor(Math.random() * L.length)];
const UP = V3(0, 1, 0);
// [creature, size, speed, hits it takes]
const KINDS = [['Sporeling', 0.95, 480, 1], ['Sporeling', 0.95, 480, 1], ['Rotcap', 1, 270, 2], ['Rotcap', 1, 270, 2], ['Creeper', 0.8, 310, 1], ['BlightRat', 0.9, 440, 1],
  ['Inkcap', 1, 280, 2], ['Puffball', 1.25, 230, 3], ['Bracketback', 1.6, 210, 6], ['Bracketback', 2.2, 170, 12], ['Shrieker', 1, 300, 2]];
// the squad: where each stands (right, forward from the middle of the line), its gun and how it fires
const SQUAD = [
  { at: [0, 0], gun: 'Iron Mule', mode: 'auto', look: null },
  { at: [-175, -55], gun: 'Sawbuck', mode: 'shotgun', look: { hat: 'cowboy', beard: 'forked', outfit: 'rancher', legs: 'dust', tone: 't3', neck: 'kerchief', stache: 'handlebar' } },
  { at: [180, -50], gun: 'Intervention', mode: 'sniper', look: { hat: 'stocking', beard: 'braid', outfit: 'drifter', tone: 't2', gloves: 'leather', face: 'specs', haircol: 'ginger' } },
  { at: [-345, -140], gun: 'Hellfire Hose', mode: 'flame', look: { hat: 'pot', beard: 'round', outfit: 'mechanic', tone: 't4', gloves: 'blackg', haircol: 'black' } },
  { at: [350, -150], gun: 'Dynamite Dan', mode: 'lob', look: { hat: 'beanie', beard: 'long', outfit: 'lumber', tone: 't1', neck: 'scarf', haircol: 'grey' } },
];
// the places: each its level, its air (fog, sky, light, shadow, sprite tint, sun height, fog start and density, fog
// cap), what floats in it, how wide the horde comes (narrow through a gate), and its three shots
const SCENES = [
  { key: 'bramble', air: [0x7a3a2c, 0x1c0a18, [1.18, 0.86, 0.66, 1.06], [0.4, 0.3, 0.5, 0.84], [1.1, 0.86, 0.72], 0.22, 600, 0.00016, 0.86], mote: 'ember', spread: 1, shots: ['over', 'chase', 'crane'] },
  { key: 'sporefall', air: [0x40502e, 0x0c120a, [0.98, 1.06, 0.82, 1.02], [0.32, 0.42, 0.36, 0.84], [0.9, 1.05, 0.8], 0.3, 400, 0.0002, 0.88], mote: 'spore', spread: 0.6, shots: ['low', 'boom', 'orbit'] },
  { key: 'iron', air: [0x4a1a14, 0x0c0406, [1.22, 0.8, 0.6, 1.06], [0.38, 0.28, 0.42, 0.84], [1.1, 0.82, 0.7], 0.12, 500, 0.00018, 0.86], mote: 'ember', spread: 0.14, shots: ['side', 'chase', 'over'] },
  { key: 'garden', air: [0x2a3450, 0x070a1c, [0.82, 0.92, 1.16, 1.02], [0.3, 0.34, 0.62, 0.86], [0.86, 0.92, 1.1], 0.45, 500, 0.00018, 0.86], mote: 'wisp', spread: 0.55, shots: ['crane', 'boom', 'low'] },
  { key: 'caves', air: [0x1c1632, 0x05040c, [0.86, 0.86, 1.18, 1.02], [0.34, 0.28, 0.62, 0.86], [0.92, 0.86, 1.12], 0.6, 400, 0.0002, 0.88], mote: 'spark', spread: 0.45, shots: ['orbit', 'side', 'over'] },
];
// the camera's moves, in the line's frame [right, forward, up]; pan turns it after it looks, so the fight sits in the gap
// between the logo (left) and the menu (right)
const MOVES = {
  over: { type: 'dolly', a: [60, -700, 300], b: [40, -500, 245], at: [0, 1300, 120], pan: 0.16 },        // behind them and above: the guns, and the horde coming
  low: { type: 'dolly', a: [-560, 720, 60], b: [-470, 520, 70], at: [0, 0, 135], pan: 0.04 },           // low among the horde, the guns firing back at us
  side: { type: 'dolly', a: [-620, 460, 95], b: [-620, 200, 95], at: [0, 380, 110], pan: -0.36 },      // from the side, the horde coming in from the right
  crane: { type: 'dolly', a: [-500, -900, 1000], b: [300, -800, 760], at: [0, 1100, 0], pan: 0 },      // up on the crane, the whole field
  orbit: { type: 'orbit', r: 420, h: 150, a0: -0.9, a1: 0.5, at: [0, 500, 110], pan: 0.1 },            // swinging round behind the line
  chase: { type: 'chase', pan: 0.12 },                                                                 // riding behind one of them as it charges
  boom: { type: 'boom', slow: 0.3, pan: 0.1 },                                                         // a blast in slow time
};
const SHOT = 6.5;   // seconds a shot

export class TitleBattle {
  constructor(game) { this.g = game; this.on = false; this.t = 0; this.scene = -1; this.shot = -1; }
  start(only = null) {
    const g = this.g; this.oldPal = g.env.palette; g.env.palette = (P) => this.air(P);
    this.only = only;
    this.squad = SQUAD.map((Q) => {
      const look = Object.assign({}, DEFAULT_LOOK, Q.look || this.myLook());
      const root = new THREE.Group(), char = buildCharacter(look); root.add(char); g.scene.add(root);
      const def = DATA.weapons.findIndex((w) => w.name === Q.gun); let gun = null;
      if (def >= 0) { try { const H = fitHeld(char, g.vm.constructor.displayModel(g, def, 0)); gun = H ? H.model : null; } catch (e) { gun = null; } }
      return { Q, root, char, gun, yaw: 0, cd: rnd(0.2, 1), burst: 0, kick: 0, t: rnd(0, 5), target: null };
    });
    this.mobs = []; for (let i = 0; i < 50; i++) { const M = this.mob(); if (M) this.mobs.push(M); }
    this.lobs = []; this.t = 0; this.slow = 1; this.shot = -1; this.on = true;
    if (!this.setScene(only !== null ? this.sceneIndex(only) : 0)) { this.stop(); return false; }
    g.titleDraw = (B) => { for (const M of this.mobs) if (M.pup.feet && M.live) M.pup.draw(B.creature, B.fx, B.add, !M.dead); };
    return true;
  }
  sceneIndex(key) { const i = SCENES.findIndex((S) => S.key === key); return i < 0 ? 0 : i; }
  stop() {
    if (!this.on) return; const g = this.g; this.on = false;
    for (const S of this.squad || []) S.root.removeFromParent();
    this.squad = []; this.mobs = []; this.lobs = []; g.titleDraw = null; g.env.palette = this.oldPal || null;
  }
  myLook() { try { return Meta.look() || {}; } catch (e) { return {}; } }
  // a new place: its chunk, its air at once, the line set down on its way in and the horde spread over its ground
  setScene(i) {
    const g = this.g, SC = SCENES[i], A = ARENAS.find((a) => a && a.dest && a.dest.key === SC.key); if (!A) return false;
    this.scene = i; this.SC = SC; this.arena = ARENAS.indexOf(A);
    const S = spots(A, A.dest.flip || 1), c = V3(A.c[0], 0, A.c[1]), sp = V3(S.spawn[0], 0, S.spawn[1]);
    this.F = c.clone().sub(sp).setY(0).normalize(); this.R = V3(-this.F.z, 0, this.F.x);
    this.O = sp.clone().addScaledVector(this.F, 450); this.O.y = 0; this.O.y = this.ground(this.O);
    g.world.showChunk(this.arena);
    try { g.env.update(1, g.camera.position, g.zone); } catch (e) { /* the air settles next frame */ }   // a cut, not a fade: the new air at once
    for (const S2 of this.squad) { const p = this.at(S2.Q.at[0], S2.Q.at[1], 0); p.y = this.ground(p); S2.root.position.copy(p); S2.yaw = Math.atan2(this.F.x, this.F.z); S2.target = null; }
    for (const M of this.mobs) this.place(M, Math.random());
    this.fires = [[-700, 1800], [800, 2400], [-300, 3100], [1500, 1400]].map(([r, f]) => { const p = this.at(r * Math.max(0.35, SC.spread), f, 0); p.y = this.ground(p); return p; });
    this.lobs = [];
    return true;
  }
  air(P) {
    const SC = this.SC; if (!SC) return P; const [fog, sky, lit, sh, spr, sunUp, fs, fd, fm] = SC.air;
    P.fog.setHex(fog); P.sky.setHex(sky); P.lit.set(...lit); P.shadow.set(...sh); P.sprite.setRGB(...spr);
    P.sun.copy(this.F).setY(sunUp).normalize(); P.fogStart = fs; P.fogDensity = fd; P.fogMax = fm;
    return P;
  }
  at(r, f, h) { return this.O.clone().addScaledVector(this.R, r).addScaledVector(this.F, f).add(V3(0, h, 0)); }
  ground(p) { const base = this.O ? this.O.y : 0, y = this.g.fx.groundY(V3(p.x, base + 400, p.z), 1400); return y > -1e8 ? y : base; }
  mob() {
    const [cr, sc, sp, hp] = pick(KINDS); if (!isBlight(cr)) return null;
    let pup; try { pup = new Body3D(cr, sc, [1, 1, 1], [1, 0.4, 0.2], 0); } catch (e) { return null; }
    if (!pup.is3D) return null;
    const st = pick([0, 1, 2, 3]); pup.setStrain(st); const [cap, flesh, glow] = strainRGB(st);
    return { pup, cr, sp: sp * rnd(0.85, 1.15), hp0: hp, hp, pos: V3(0, 0, 0), vel: V3(0, 0, 0), dead: false, deathT: 0, burnT: 0, live: false, sap: { cap, flesh, glow } };
  }
  // somewhere out ahead, `k` of the way from the near edge to the far one; narrow where the place makes them funnel
  place(M, k = 1) {
    const f = 450 + k * 2300, w = this.SC ? this.SC.spread : 1, r = rnd(-1, 1) * (120 + w * (200 + f * 0.32));
    M.pos.copy(this.at(r, f, 0)); M.pos.y = this.ground(M.pos); M.hp = M.hp0; M.dead = false; M.deathT = 0; M.burnT = 0; M.live = true;
    M.pup.dying = false; M.pup.deathT = 0; M.pup.visible = true; M.pup.flashT = 0; if (M.pup.parts) for (const P of M.pup.parts) { P.visible = true; P.fly = null; }
  }
  chest(M) { return M.pos.clone().add(V3(0, (M.pup.heightCm || 150) * 0.55, 0)); }
  hit(M, from, dmg, heavy) {
    if (M.dead) return; const g = this.g, at = this.chest(M), dir = at.clone().sub(from).normalize();
    g.fx.withSap(M.sap, () => g.fx.fleshHit(at, dir, 1, heavy));
    M.hp -= dmg; M.pup.hurt(heavy ? 1 : 0.4); M.pup.flashT = 0;   // the flinch, not the white hit flash: on the title it read as a white ghost
    if (M.hp <= 0) this.kill(M, dir, heavy);
  }
  kill(M, dir, heavy) { if (M.dead) return; const g = this.g, at = this.chest(M); M.dead = true; M.deathT = 0; M.pup.startDeath(dir); g.fx.withSap(M.sap, () => g.fx.bloodBurst(at, heavy ? 130 : 85, M.sap.flesh)); }
  muzzle(S) {
    if (!S.gun) return S.root.position.clone().add(V3(0, 100, 0)).addScaledVector(this.dirOf(S), 60);
    const b = new THREE.Box3().setFromObject(S.gun), c = b.getCenter(new THREE.Vector3()), d = this.dirOf(S), half = b.getSize(new THREE.Vector3()).length() * 0.5;
    return c.addScaledVector(d, half * 0.85);
  }
  dirOf(S) { return V3(Math.sin(S.yaw), 0, Math.cos(S.yaw)); }
  dist(M) { return M.pos.distanceTo(this.O); }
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
  // the hose: a roaring cone of fire; whatever stands in it burns
  flame(S, dt) {
    const g = this.g, mz = this.muzzle(S), d = this.dirOf(S), n = Math.max(1, Math.round(dt * 90));
    for (let i = 0; i < n; i++) {
      const v = d.clone().multiplyScalar(rnd(1100, 1500)).add(V3(rnd(-120, 120), rnd(-40, 120), rnd(-120, 120)));
      g.fx.add({ pos: mz.clone().addScaledVector(d, 10), vel: v, drag: 1.2, gravity: -120, life: rnd(0.55, 0.8), size0: rnd(20, 34), size1: rnd(130, 190), rot: rnd(0, 360), rotVel: rnd(-180, 180),
        c0: [1, 0.85, 0.4, 1], c1: [0.7, 0.12, 0.04, 0], fadeOut: 0.5, tex: 'FX_Puff', kind: 'add', glow: 1.8 });
    }
    if (Math.random() < dt * 12) g.fx.glowAt(mz.clone().addScaledVector(d, 300), [1, 0.5, 0.15], 600, 0.2);
    for (const M of this.mobs) { if (M.dead) continue; const v = M.pos.clone().sub(S.root.position), L = v.length(); if (L < 1050 && v.normalize().dot(d) > 0.93) { M.burnT = 2.2; M.hp -= dt * 5; if (M.hp <= 0) this.kill(M, d, true); } }
    S.kick = Math.max(S.kick, 0.15);
  }
  nearLine(a, b, M) { const p = this.chest(M), ab = b.clone().sub(a), t = Math.max(0, p.clone().sub(a).dot(ab) / ab.lengthSq()); return t > 2.5 ? 1e9 : p.distanceTo(a.clone().addScaledVector(ab, t)); }
  boom(at) {
    const g = this.g;
    g.fx.explosion(at, 460, [1, 0.5, 0.15]); g.fx.fireBurst(at, 280); g.fx.glowAt(at.clone().add(V3(0, 120, 0)), [1, 0.55, 0.2], 1400, 0.35);
    for (const M of this.mobs) if (!M.dead && M.pos.distanceTo(at) < 460) this.kill(M, M.pos.clone().sub(at).setY(0.3).normalize(), true);
    const dc = g.camera.position.distanceTo(at); this.shake = Math.max(this.shake || 0, Math.min(1.6, 2600 / Math.max(600, dc)));
  }
  cluster(lo = 700, hi = 2200) {
    const L = this.mobs.filter((M) => !M.dead && M.live && this.dist(M) > lo && this.dist(M) < hi); if (!L.length) return null;
    let best = L[0], bn = 0; for (const M of L) { const n = L.filter((K) => K.pos.distanceTo(M.pos) < 380).length; if (n > bn) { bn = n; best = M; } }
    return best;
  }
  tick(dt0) {
    if (!this.on) return; const g = this.g, dt = dt0 * this.slow; this.t += dt;
    for (const M of this.mobs) {
      if (!M.live) continue;
      if (M.dead) { M.deathT += dt; if (M.deathT > 1.9) this.place(M, rnd(0.65, 1)); }
      else {
        const to = this.O.clone().sub(M.pos).setY(0), d = to.length();
        if (d < 330) { this.kill(M, to.clone().normalize().negate(), true); continue; }   // nothing reaches them
        to.divideScalar(d); M.vel.copy(to).multiplyScalar(M.sp); M.pos.addScaledVector(M.vel, dt); M.pos.y = this.ground(M.pos);
        if (M.burnT > 0) { M.burnT -= dt; if (Math.random() < dt * 20) g.fx.add({ pos: this.chest(M).add(V3(rnd(-30, 30), rnd(-40, 30), rnd(-30, 30))), vel: V3(0, rnd(120, 220), 0), life: rnd(0.4, 0.6), size0: 40, size1: 90, rot: rnd(0, 360), c0: [1, 0.7, 0.25, 1], c1: [0.8, 0.15, 0.05, 0], fadeOut: 0.5, tex: 'FX_Puff', kind: 'add', glow: 1.5 }); }
      }
      M.pup.groundY = M.pos.y;
      M.pup.tick(dt, M.pos.clone(), { vel: M.dead ? V3(0, 0, 0) : M.vel, grounded: true, faceToward: M.dead ? null : this.O.clone().add(V3(0, 100, 0)), speedRef: 300 });
    }
    for (const S of this.squad) {
      S.t += dt; S.cd -= dt; S.kick = Math.max(0, S.kick - dt * 6);
      const mode = S.Q.mode, range = mode === 'flame' ? 1000 : mode === 'shotgun' ? 1500 : 2900;
      if (!S.target || S.target.dead || this.dist(S.target) > range + 100) {
        const L = this.mobs.filter((M) => !M.dead && M.live && this.dist(M) < range);
        if (mode === 'sniper') S.target = L.sort((a, b) => b.hp0 - a.hp0 || this.dist(a) - this.dist(b))[0] || null;
        else if (mode === 'lob') S.target = this.cluster();
        else { const side = S.Q.at[0], score = (M) => this.dist(M) - side * 0.5 * M.pos.clone().sub(this.O).dot(this.R) / 200; S.target = L.sort((a, b) => score(a) - score(b))[0] || null; }
      }
      if (S.target) { const v = S.target.pos.clone().sub(S.root.position), want = Math.atan2(v.x, v.z); let dd = want - S.yaw; dd = Math.atan2(Math.sin(dd), Math.cos(dd)); S.yaw += dd * Math.min(1, dt * 7); }
      S.root.rotation.y = S.yaw;
      if (mode === 'flame') { if (S.target && this.dist(S.target) < 1000) this.flame(S, dt); }
      else if (S.target && S.cd <= 0) {
        this.fire(S);
        if (mode === 'auto') { S.burst = (S.burst || 0) + 1; S.cd = S.burst % 7 === 0 ? rnd(0.3, 0.5) : 0.085; }
        else S.cd = mode === 'shotgun' ? rnd(0.6, 0.9) : mode === 'lob' ? rnd(1.6, 2.4) : rnd(1.2, 1.7);
      }
      animateCharacter(S.char, S.t, 0); poseHeld(S.char, Math.min(1, S.kick), 0);
      const R = S.char.userData.rig; if (R) R.body.rotation.x -= S.kick * 0.05;
    }
    // the dynamite in the air: a fizzing spark, a trail of smoke, and the blast where it lands
    for (const L of this.lobs) {
      L.t -= dt; L.v.y -= 2000 * dt; L.p.addScaledVector(L.v, dt);
      g.fx.add({ pos: L.p.clone(), life: 0.08, size0: 46, size1: 30, c0: [1, 0.6, 0.2, 1], c1: [1, 0.3, 0.1, 0], tex: 'FX_Glow', kind: 'add', glow: 2.5 });
      if (Math.random() < dt * 40) g.fx.puff(L.p, [0.4, 0.36, 0.34], 30, 0.5);
      if (L.t <= 0) { L.done = true; this.boom(V3(L.p.x, this.ground(L.p) + 30, L.p.z)); }
    }
    this.lobs = this.lobs.filter((L) => !L.done);
    // the air: embers, spores, wisps or crystal sparks drifting, the fires burning out there, smoke rolling off them
    const C = g.camera.position, mote = this.SC.mote;
    const MOTE = { ember: [[1, 0.55, 0.15], [1, 0.25, 0.05]], spore: [[0.7, 1, 0.35], [0.3, 0.6, 0.1]], wisp: [[0.75, 0.85, 1], [0.5, 0.4, 1]], spark: [[0.8, 0.6, 1], [0.4, 0.8, 1]] }[mote];
    for (let i = 0; i < 4; i++) if (Math.random() < dt0 * 12) {
      const p = C.clone().add(V3(rnd(-1600, 1600), rnd(-200, 600), rnd(-1600, 1600))); p.y = Math.max(p.y, this.ground(p) + 20);
      g.fx.add({ pos: p, vel: V3(rnd(-60, 60), mote === 'ember' ? rnd(50, 160) : rnd(-20, 60), rnd(-60, 60)), life: rnd(2.5, 4.5), size0: rnd(7, 14), size1: 3, c0: [...MOTE[0], 1], c1: [...MOTE[1], 0], fadeOut: 0.5, tex: 'FX_Glow', kind: 'add', glow: 2.2 });
    }
    for (const f of this.fires) if (Math.random() < dt * 14) {
      const p = f.clone().add(V3(rnd(-90, 90), rnd(0, 60), rnd(-90, 90)));
      g.fx.add({ pos: p, vel: V3(rnd(-20, 20), rnd(180, 300), rnd(-20, 20)), drag: 0.6, life: rnd(0.7, 1.1), size0: rnd(90, 140), size1: rnd(30, 60), rot: rnd(0, 360), c0: [1, 0.62, 0.2, 1], c1: [0.9, 0.2, 0.05, 0], fadeOut: 0.6, tex: 'FX_Puff', kind: 'add', glow: 1.6 });
      if (Math.random() < 0.35) g.fx.add({ pos: p.clone().add(V3(0, 200, 0)), vel: V3(rnd(-40, 40), rnd(120, 200), rnd(-40, 40)), drag: 0.3, life: rnd(2.5, 3.5), size0: 160, size1: 520, rot: rnd(0, 360), rotVel: rnd(-20, 20), c0: [0.22, 0.14, 0.12, 0.7], c1: [0.3, 0.2, 0.18, 0], fadeOut: 0.6, tex: 'FX_Puff' });
      if (Math.random() < 0.2) g.fx.glowAt(f.clone().add(V3(0, 80, 0)), [1, 0.5, 0.15], 700, 0.3);
    }
    this.shake = Math.max(0, (this.shake || 0) - dt0 * 2.5);
  }
  // the camera: which place and which shot T falls in, set a shot up when it starts, and move it; returns how far into
  // the shot (0..1) for the dip to dark between shots
  cam(T) {
    const per = 3, k = Math.floor(T / SHOT), sceneI = this.only !== null ? this.sceneIndex(this.only) : Math.floor(k / per) % SCENES.length;
    if (sceneI !== this.scene) this.setScene(sceneI);
    const u = (T % SHOT) / SHOT, Mv = MOVES[this.SC.shots[k % per]];
    if (k !== this.shot) { this.shot = k; this.startShot(Mv); }
    this.slow = Mv.slow && u > 0.12 ? Mv.slow : 1;
    const e = u * u * (3 - 2 * u), C = this.g.camera; let p, tg;
    if (Mv.type === 'dolly') {
      const L = (i) => Mv.a[i] + (Mv.b[i] - Mv.a[i]) * e; p = this.at(L(0), L(1), 0); p.y = this.ground(p) + L(2);
      tg = this.at(Mv.at[0], Mv.at[1], 0); tg.y = this.O.y + Mv.at[2];
    } else if (Mv.type === 'orbit') {
      const a = Mv.a0 + (Mv.a1 - Mv.a0) * e, c = this.at(0, 120, 0); p = c.clone().addScaledVector(this.F, -Math.cos(a) * Mv.r).addScaledVector(this.R, Math.sin(a) * Mv.r); p.y = this.ground(p) + Mv.h;
      tg = this.at(Mv.at[0], Mv.at[1], 0); tg.y = this.O.y + Mv.at[2];
    } else if (Mv.type === 'chase') {   // behind and beside the runner, looking past it at the guns
      const M = this.rider; if (M && !M.dead) this.ride = M.pos.clone();
      const at = this.ride || this.at(0, 1200, 0); p = at.clone().addScaledVector(this.F, 380).addScaledVector(this.R, 150); p.y = Math.max(this.ground(p), at.y) + 150;
      tg = at.clone().lerp(this.O, 0.35); tg.y = at.y + 70;
    } else {   // boom: low beside the crowd the blast will hit, and the blast lands on it in slow time
      const c = this.boomAt || this.at(0, 1200, 0); p = c.clone().addScaledVector(this.R, -660 + 90 * e).addScaledVector(this.F, -380); p.y = this.ground(p) + 120;
      tg = c.clone(); tg.y = c.y + 110;
      if (!this.boomed && u > 0.28) { this.boomed = true; this.boom(c.clone().add(V3(0, 30, 0))); }
    }
    const s = this.shake || 0;
    C.position.copy(p).add(V3(rnd(-1, 1) * s * 16, rnd(-1, 1) * s * 12, rnd(-1, 1) * s * 16)); C.lookAt(tg); if (Mv.pan) C.rotateOnWorldAxis(UP, Mv.pan); C.updateMatrixWorld();
    return u;
  }
  startShot(Mv) {
    if (this.rider) this.rider.hp = this.rider.hp0;   // the last shot's rider can die again
    this.boomed = false; this.ride = null; this.rider = null;
    if (Mv.type === 'chase') { const L = this.mobs.filter((M) => !M.dead && M.live && this.dist(M) > 1600 && this.dist(M) < 2700 && M.sp > 380); this.rider = L.length ? pick(L) : null; if (this.rider) this.rider.hp = 1e9; }   // the one we ride with lasts the shot
    if (Mv.type === 'boom') { const M = this.cluster(900, 1700); this.boomAt = M ? M.pos.clone() : this.at(0, 1200, 0); this.boomAt.y = this.ground(this.boomAt); }
  }
}
