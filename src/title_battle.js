// The title's last stand (NOTES 170): three gnomes on the road into Bramble Farm at dusk, back to back against the
// Blight pouring out of the fields. Everything is the game's own: the farm is level 1's chunk, the creatures are the
// sculpted Blight bodies (Body3D, drawn through game.render's titleDraw hook), the gnomes are buildCharacter with the
// guns' display models, the shots and blasts are game.fx. Nothing here touches the game's own enemies or physics:
// the creatures are puppets walked in a straight line, and they die on a schedule the gnomes' guns keep.
import * as THREE from 'three';
import { DATA } from './data.js';
import { ARENAS, spots } from './map_descent.js';
import { Body3D } from './body3d.js';
import { isBlight, strainRGB } from './blight.js';
import { buildCharacter, animateCharacter } from './character.js';
import { DEFAULT_LOOK } from './cosmetics.js';
import { Meta } from './meta.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = (L) => L[Math.floor(Math.random() * L.length)];
// [creature, size, speed, hits it takes]
const KINDS = [['Sporeling', 0.95, 470, 1], ['Sporeling', 0.95, 470, 1], ['Rotcap', 1, 260, 2], ['Rotcap', 1, 260, 2], ['Creeper', 0.8, 300, 1], ['BlightRat', 0.9, 430, 1], ['Inkcap', 1, 270, 2], ['Puffball', 1.25, 220, 3], ['Bracketback', 1.6, 200, 6]];
// the squad: where each stands (right, forward from the middle of the road), which way it leans, its gun and how it fires
const SQUAD = [
  { at: [0, 0], gun: 'Iron Mule', mode: 'auto', look: null },
  { at: [-170, -60], gun: 'Sawbuck', mode: 'shotgun', look: { hat: 'cowboy', hatcol: 'own', beard: 'forked', outfit: 'rancher', legs: 'dust', tone: 't3', neck: 'kerchief', stache: 'handlebar' } },
  { at: [175, -50], gun: 'Intervention', mode: 'sniper', look: { hat: 'stocking', beard: 'braid', outfit: 'drifter', tone: 't2', gloves: 'leather', face: 'specs', haircol: 'ginger' } },
];
// the camera: four shots in the squad's frame [right, forward, up], each a slow dolly from a to b looking at `at`
// pan: a turn of the camera after it looks, so the fight sits in the gap between the logo (left) and the menu (right)
const SHOTS = [
  { a: [60, -720, 300], b: [40, -540, 255], at: [0, 1300, 120], pan: 0.16 },        // behind them and up a little: the guns, and the horde coming down the road
  { a: [-560, 720, 60], b: [-470, 540, 70], at: [0, 0, 135], pan: 0.04 },             // low in the field among the horde, the guns firing back at us
  { a: [-620, 460, 95], b: [-620, 230, 95], at: [0, 380, 110], pan: -0.36 },          // from the side: the squad in the middle, the horde coming in from the right
  { a: [-500, -900, 1000], b: [300, -800, 800], at: [0, 1100, 0], pan: 0 },        // up on the crane, the whole field
];
const D = 9;   // seconds a shot

export class TitleBattle {
  constructor(game) { this.g = game; this.on = false; this.t = 0; }
  start() {
    const g = this.g, A = ARENAS.find((a) => a && a.dest && a.dest.key === 'bramble'); if (!A) return false;
    this.arena = ARENAS.indexOf(A);
    const S = spots(A, A.dest.flip || 1), c = V3(A.c[0], 0, A.c[1]), sp = V3(S.spawn[0], 0, S.spawn[1]);
    this.F = c.clone().sub(sp).setY(0).normalize(); this.R = V3(-this.F.z, 0, this.F.x);   // forward into the farm, and to the right
    this.O = sp.clone().addScaledVector(this.F, 450); this.O.y = this.ground(this.O);
    g.world.showChunk(this.arena);
    this.oldPal = g.env.palette; g.env.palette = (P) => this.air(P);
    // the squad
    this.squad = SQUAD.map((Q, i) => {
      const look = Object.assign({}, DEFAULT_LOOK, Q.look || this.myLook());
      const root = new THREE.Group(), char = buildCharacter(look); root.add(char); g.scene.add(root);
      const at = this.at(Q.at[0], Q.at[1], 0); root.position.copy(at);
      const def = DATA.weapons.findIndex((w) => w.name === Q.gun), R = char.userData.rig; let gun = null;
      if (R && R.gun && def >= 0) {
        try { const m = g.vm.constructor.displayModel(g, def, 0); for (const c2 of R.gun.children.slice()) c2.visible = false;
          gun = new THREE.Group(); gun.add(m); m.rotation.y = Math.PI; m.scale.setScalar(1.3); gun.position.set(0, 1, -2); gun.scale.set(1 / (R.gun.scale.x || 1), 1, 1 / (R.gun.scale.z || 1)); R.gun.add(gun); } catch (e) { gun = null; }
      }
      return { Q, root, char, gun, yaw: Math.atan2(this.F.x, this.F.z), cd: rnd(0.2, 1), burst: 0, kick: 0, t: rnd(0, 5), target: null };
    });
    // the horde
    this.mobs = [];
    for (let i = 0; i < 30; i++) { const M = this.mob(); if (M) { this.place(M, rnd(0.2, 1)); this.mobs.push(M); } }
    this.boomT = 2.5; this.fires = [this.at(-900, 2300, 0), this.at(1300, 2900, 0), this.at(-1700, 1500, 0)].map((p) => { p.y = this.ground(p); return p; });
    this.t = 0; this.on = true;
    g.titleDraw = (B) => { for (const M of this.mobs) if (M.pup.feet) M.pup.draw(B.creature, B.fx, B.add, !M.dead); };
    return true;
  }
  stop() {
    if (!this.on) return; const g = this.g; this.on = false;
    for (const S of this.squad) S.root.removeFromParent();
    this.squad = []; this.mobs = []; g.titleDraw = null; g.env.palette = this.oldPal || null;
  }
  myLook() { try { return Meta.look() || {}; } catch (e) { return {}; } }
  // the air: a burning dusk. The sun low behind the barn, the fog thick and orange, the shadows violet
  air(P) {
    P.fog.setHex(0x7a3a2c); P.sky.setHex(0x1c0a18);
    P.lit.set(1.18, 0.86, 0.66, 1.06); P.shadow.set(0.4, 0.3, 0.5, 0.84); P.sprite.setRGB(1.1, 0.86, 0.72);
    P.sun.copy(this.F).multiplyScalar(-0.15).addScaledVector(this.F, 1).setY(0.22).normalize();
    P.fogStart = 600; P.fogDensity = 0.00016; P.fogMax = 0.86;
    return P;
  }
  at(r, f, h) { return this.O.clone().addScaledVector(this.R, r).addScaledVector(this.F, f).add(V3(0, h, 0)); }
  ground(p) { const y = this.g.fx.groundY(V3(p.x, 400, p.z), 1200); return y > -1e8 ? y : 0; }
  mob() {
    const [cr, sc, sp, hp] = pick(KINDS); if (!isBlight(cr)) return null;
    let pup; try { pup = new Body3D(cr, sc, [1, 1, 1], [1, 0.4, 0.2], 0); } catch (e) { return null; }
    if (!pup.is3D) return null;
    const st = pick([0, 1, 2, 3]); pup.setStrain(st); const [cap, flesh, glow] = strainRGB(st);
    return { pup, cr, sp: sp * rnd(0.85, 1.15), hp0: hp, hp, pos: V3(0, 0, 0), dead: false, deathT: 0, sap: { cap, flesh, glow } };
  }
  // somewhere out in the field ahead, `k` of the way from the near edge to the far one
  place(M, k = 1) {
    const f = 450 + k * 2150, r = rnd(-1, 1) * (300 + f * 0.3);
    M.pos.copy(this.at(r, f, 0)); M.pos.y = this.ground(M.pos); M.hp = M.hp0; M.dead = false; M.deathT = 0;
    M.pup.dying = false; M.pup.deathT = 0; M.pup.visible = true; if (M.pup.parts) for (const P of M.pup.parts) { P.visible = true; P.fly = null; }
  }
  chest(M) { return M.pos.clone().add(V3(0, (M.pup.heightCm || 150) * 0.55, 0)); }
  hit(M, from, dmg, heavy) {
    if (M.dead) return; const g = this.g, at = this.chest(M), dir = at.clone().sub(from).normalize();
    g.fx.withSap(M.sap, () => g.fx.fleshHit(at, dir, 1, heavy));
    M.hp -= dmg; M.pup.hurt(heavy ? 1 : 0.5); M.pup.flashT = 0.04;
    if (M.hp <= 0) { M.dead = true; M.deathT = 0; M.pup.startDeath(dir); g.fx.withSap(M.sap, () => g.fx.bloodBurst(at, heavy ? 120 : 80, M.sap.flesh)); }
  }
  muzzle(S) {
    if (!S.gun) return S.root.position.clone().add(V3(0, 100, 0)).addScaledVector(this.dirOf(S), 60);
    const b = new THREE.Box3().setFromObject(S.gun), c = b.getCenter(new THREE.Vector3()), d = this.dirOf(S), half = b.getSize(new THREE.Vector3()).length() * 0.5;
    return c.addScaledVector(d, half * 0.85);
  }
  dirOf(S) { return V3(Math.sin(S.yaw), 0, Math.cos(S.yaw)); }
  fire(S) {
    const g = this.g, T = S.target; if (!T || T.dead) return;
    const mz = this.muzzle(S), aim = this.chest(T), mode = S.Q.mode;
    if (mode === 'shotgun') {
      g.fx.flash(mz, [1, 0.72, 0.3], 70, 0.08); g.fx.puff(mz, [0.5, 0.45, 0.42], 60, 0.6, this.dirOf(S).multiplyScalar(160));
      for (let i = 0; i < 7; i++) g.fx.tracer(mz, aim.clone().add(V3(rnd(-60, 60), rnd(-40, 50), rnd(-60, 60))), [1, 0.78, 0.4], 3, 0.07);
      this.hit(T, mz, 3, true); for (const M of this.mobs) if (M !== T && !M.dead && M.pos.distanceTo(T.pos) < 160) this.hit(M, mz, 2, true);
      S.kick = 1;
    } else if (mode === 'sniper') {
      g.fx.flash(mz, [1, 0.85, 0.55], 90, 0.1); g.fx.puff(mz, [0.55, 0.5, 0.46], 80, 0.9, this.dirOf(S).multiplyScalar(220));
      g.fx.tracer(mz, aim.clone().addScaledVector(aim.clone().sub(mz).normalize(), 900), [1, 0.9, 0.6], 9, 0.12);
      this.hit(T, mz, 9, true); for (const M of this.mobs) if (M !== T && !M.dead && this.nearLine(mz, aim, M) < 70) this.hit(M, mz, 9, true);
      S.kick = 1.4;
    } else {
      g.fx.flash(mz, [1, 0.75, 0.35], 45, 0.05); g.fx.tracer(mz, aim.clone().add(V3(rnd(-30, 30), rnd(-30, 30), rnd(-30, 30))), [1, 0.8, 0.45], 5, 0.07);
      if (Math.random() < 0.85) this.hit(T, mz, 1, false); S.kick = 0.45;
    }
  }
  nearLine(a, b, M) { const p = this.chest(M), ab = b.clone().sub(a), t = Math.max(0, p.clone().sub(a).dot(ab) / ab.lengthSq()); return t > 2.5 ? 1e9 : p.distanceTo(a.clone().addScaledVector(ab, t)); }
  boom() {   // a stick of dynamite lobbed into the thickest of them
    const g = this.g, L = this.mobs.filter((M) => !M.dead && M.pos.distanceTo(this.O) > 550 && M.pos.distanceTo(this.O) < 2200); if (!L.length) return;
    let best = L[0], bn = 0; for (const M of L) { const n = L.filter((K) => K.pos.distanceTo(M.pos) < 380).length; if (n > bn) { bn = n; best = M; } }
    const at = best.pos.clone().add(V3(rnd(-80, 80), 30, rnd(-80, 80)));
    g.fx.explosion(at, 420, [1, 0.5, 0.15]); g.fx.fireBurst(at, 260);
    for (const M of this.mobs) if (!M.dead && M.pos.distanceTo(at) < 420) this.hit(M, at, 99, true);
    this.shake = 1;
  }
  tick(dt) {
    if (!this.on) return; const g = this.g; this.t += dt;
    // the horde comes on; the dead fall and come round again from the back
    for (const M of this.mobs) {
      if (M.dead) { M.deathT += dt; if (M.deathT > 1.8) this.place(M, rnd(0.6, 1)); }
      else {
        const to = this.O.clone().sub(M.pos).setY(0), d = to.length();
        if (d < 320) { this.hit(M, this.O, 99, true); continue; }   // nothing reaches them
        to.divideScalar(d); M.vel = to.multiplyScalar(M.sp); M.pos.addScaledVector(M.vel, dt); M.pos.y = this.ground(M.pos);
      }
      M.pup.groundY = M.pos.y;
      M.pup.tick(dt, M.pos.clone(), { vel: M.dead ? V3(0, 0, 0) : M.vel, grounded: true, faceToward: M.dead ? null : this.O.clone().add(V3(0, 100, 0)), speedRef: 300 });
    }
    // the squad: each turns to its mark and fires as its gun does
    for (const S of this.squad) {
      S.t += dt; S.cd -= dt; S.kick = Math.max(0, S.kick - dt * 6);
      if (!S.target || S.target.dead || S.target.pos.distanceTo(this.O) > 3000) {
        const L = this.mobs.filter((M) => !M.dead && M.pos.distanceTo(this.O) < 2900);
        if (S.Q.mode === 'sniper') S.target = L.sort((a, b) => b.hp0 - a.hp0 || a.pos.distanceTo(this.O) - b.pos.distanceTo(this.O))[0] || null;
        else { const side = S.Q.at[0]; S.target = L.sort((a, b) => (a.pos.distanceTo(this.O) - side * 0.4 * a.pos.clone().sub(this.O).dot(this.R) / 200) - (b.pos.distanceTo(this.O) - side * 0.4 * b.pos.clone().sub(this.O).dot(this.R) / 200))[0] || null; }
      }
      if (S.target) { const v = S.target.pos.clone().sub(S.root.position), want = Math.atan2(v.x, v.z); let dd = want - S.yaw; dd = Math.atan2(Math.sin(dd), Math.cos(dd)); S.yaw += dd * Math.min(1, dt * 7); }
      S.root.rotation.y = S.yaw;
      if (S.target && S.cd <= 0) {
        const mode = S.Q.mode;
        if (mode === 'auto') { this.fire(S); S.burst = (S.burst || 0) + 1; S.cd = S.burst % 6 === 0 ? rnd(0.35, 0.6) : 0.1; }
        else if (mode === 'shotgun') { if (S.target.pos.distanceTo(this.O) < 1500) { this.fire(S); S.cd = rnd(0.7, 1); } else S.cd = 0.2; }
        else { this.fire(S); S.cd = rnd(1.4, 1.9); }
      }
      animateCharacter(S.char, S.t, 0);
      const R = S.char.userData.rig; if (R) { R.armR.rotation.x -= S.kick * 0.35; R.armL.rotation.x -= S.kick * 0.2; R.body.rotation.x -= S.kick * 0.06; }
    }
    this.boomT -= dt; if (this.boomT <= 0) { this.boom(); this.boomT = rnd(2.2, 3.4); }
    // the air: embers rising off the fields, the fires out there, smoke rolling over
    const C = g.camera.position;
    for (let i = 0; i < 3; i++) if (Math.random() < dt * 12) {
      const p = C.clone().add(V3(rnd(-1600, 1600), rnd(-200, 500), rnd(-1600, 1600))); p.y = Math.max(p.y, this.ground(p) + 20);
      g.fx.add({ pos: p, vel: V3(rnd(-60, 60), rnd(50, 150), rnd(-60, 60)), life: rnd(2.5, 4.5), size0: rnd(7, 13), size1: 3, c0: [1, rnd(0.45, 0.7), 0.15, 1], c1: [1, 0.25, 0.05, 0], fadeOut: 0.5, tex: 'FX_Glow', kind: 'add', glow: 2.2 });
    }
    for (const f of this.fires) if (Math.random() < dt * 14) {
      const p = f.clone().add(V3(rnd(-90, 90), rnd(0, 60), rnd(-90, 90)));
      g.fx.add({ pos: p, vel: V3(rnd(-20, 20), rnd(180, 300), rnd(-20, 20)), drag: 0.6, life: rnd(0.7, 1.1), size0: rnd(90, 140), size1: rnd(30, 60), rot: rnd(0, 360), c0: [1, 0.62, 0.2, 1], c1: [0.9, 0.2, 0.05, 0], fadeOut: 0.6, tex: 'FX_Puff', kind: 'add', glow: 1.6 });
      if (Math.random() < 0.35) g.fx.add({ pos: p.clone().add(V3(0, 200, 0)), vel: V3(rnd(-40, 40), rnd(120, 200), rnd(-40, 40)), drag: 0.3, life: rnd(2.5, 3.5), size0: 160, size1: 520, rot: rnd(0, 360), rotVel: rnd(-20, 20), c0: [0.22, 0.14, 0.12, 0.7], c1: [0.3, 0.2, 0.18, 0], fadeOut: 0.6, tex: 'FX_Puff' });
      if (Math.random() < 0.2) g.fx.glowAt(f.clone().add(V3(0, 80, 0)), [1, 0.5, 0.15], 700, 0.3);
    }
    this.shake = Math.max(0, (this.shake || 0) - dt * 2.5);
  }
  // the camera, and how far into its shot (0..1) for the dip to dark between shots
  cam(T) {
    const k = Math.floor(T / D) % SHOTS.length, u = (T % D) / D, Sh = SHOTS[k], e = u * u * (3 - 2 * u);
    const L = (i) => Sh.a[i] + (Sh.b[i] - Sh.a[i]) * e, p = this.at(L(0), L(1), 0);
    p.y = this.ground(p) + L(2);
    const tg = this.at(Sh.at[0], Sh.at[1], 0); tg.y = this.O.y + Sh.at[2];
    const C = this.g.camera, s = this.shake || 0;
    C.position.copy(p).add(V3(rnd(-1, 1) * s * 14, rnd(-1, 1) * s * 10, rnd(-1, 1) * s * 14)); C.lookAt(tg); if (Sh.pan) C.rotateOnWorldAxis(V3(0, 1, 0), Sh.pan); C.updateMatrixWorld();
    return u;
  }
}
