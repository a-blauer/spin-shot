// Flat-vector sprite effects (port of ADMHFx): muzzle stars, white impact crescents, blood sprays & splats,
// gibs that bounce and settle, puffs, shock rings, tracers, lightning, coins and persistent decals.
// CPU-simulated particles drawn through three instanced sprite batches (masked / translucent / additive).
import * as THREE from 'three';
import { Lights } from './lights.js';
import { SpriteBatch, sprite, Cam, Atlas } from './render.js';
import { Billows, Chips } from './fxsolid.js';
import { FT } from './fxmat.js';
import { Waves } from './wave.js';
import { Bolts } from './spell_fx.js';
import { thing } from './pickup3d.js';

const UP = new THREE.Vector3(0, 1, 0);
const _r = new THREE.Vector3(), _u = new THREE.Vector3(), _a = new THREE.Vector3(), _t = new THREE.Vector3(), _s = new THREE.Vector3(); const _col = [0, 0, 0, 0];
const rnd = (a, b) => a + Math.random() * (b - a);
const vrand = () => { const v = new THREE.Vector3(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)); while (v.lengthSq() > 1 || v.lengthSq() < 1e-4) v.set(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)); return v.normalize(); };
const lerpC = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t, (a[3] ?? 1) + ((b[3] ?? 1) - (a[3] ?? 1)) * t];
const easeOut = (t) => 1 - (1 - t) * (1 - t);

export function decalBasis(n, spinDeg, outRight, outUp) {
  const ref = Math.abs(n.y) > 0.9 ? new THREE.Vector3(1, 0, 0) : UP;
  outUp.copy(ref).addScaledVector(n, -ref.dot(n)).normalize();
  outRight.crossVectors(outUp, n).normalize();
  if (spinDeg) {
    const q = new THREE.Quaternion().setFromAxisAngle(n, spinDeg * Math.PI / 180);
    outUp.applyQuaternion(q); outRight.applyQuaternion(q);
  }
}

const _dn = new THREE.Vector3();
export class Fx {
  constructor(game, scene) {
    this.game = game;
    this.batches = {
      sprite: new SpriteBatch(scene, 'sprite', 'fx', 3000, 4),
      fx: new SpriteBatch(scene, 'fx', 'fx', 3000, 5),
      add: new SpriteBatch(scene, 'add', 'fx', 2000, 6),
      creature: new SpriteBatch(scene, 'sprite', 'creatures' + (game.map && game.map.pack ? (Array.isArray(game.map.pack) ? game.map.pack[0] : game.map.pack) : ''), 1600, 4),   // a full horde is 64 bodies of up to 7 parts, plus the dying, the summoned and the limbs on the floor: 600 ran out and the newest bodies went undrawn
    };
    this.puffs = new Billows(scene); this.chips = new Chips(scene);   // (NOTES 368)
    this.waves = new Waves(scene); this.bolts = new Bolts(scene);   // (NOTES 499)
    this.scene0 = scene; this.mainAtlas = 'creatures' + (game.map && game.map.pack ? (Array.isArray(game.map.pack) ? game.map.pack[0] : game.map.pack) : '');
    this.parts = [];
    this.decals = []; this.hD = []; this.hN = []; this.hd = 0; this.hn = 0;
    this.serial = 0;
  }
  groundY(p, maxDown = 600) {
    const h = this.game.phys.raycastDown(new THREE.Vector3(p.x, p.y + 20, p.z), maxDown + 20);
    return h ? h.point.y : -1e9;
  }
  // The Blight does not bleed: while `sap` is set (a strain's cap, flesh and glow), blood becomes a burst of lit spores, meat
  // becomes chips of cap and stalk, and the stain on the floor is a damp patch of the strain's flesh.
  withSap(S, fn) { const old = this.sap; this.sap = S; try { fn(); } finally { this.sap = old; } }
  sapify(o) {
    const S = this.sap, t = o.tex || '';
    const mixc = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
    if (t === 'FX_BloodSpray') { const g = mixc(S.flesh, S.glow, 0.55); o.tex = 'FX_Puff'; o.mist = true; o.c0 = [g[0], g[1], g[2], 0.85]; o.c1 = [g[0], g[1], g[2], 0]; o.glow = 0.6; }
    else if (t.startsWith('FX_Gib_')) { const eye = t === 'FX_Gib_Eye'; const c = eye ? S.glow : (t === 'FX_Gib_Bone' ? S.flesh : S.cap); o.chip = eye ? 0 : t === 'FX_Gib_Bone' ? 1 : t === 'FX_Gib_Meat_1' ? 0 : 2; o.c0 = [c[0], c[1], c[2], 1]; if (eye) o.glow = 1; o.sapSplat = o.splat; o.splat = false; }
    else if (t === 'FX_Disc' && o.splat) { const c = mixc(S.flesh, S.glow, 0.3); o.c0 = [c[0], c[1], c[2], 1]; o.sapSplat = true; o.splat = false; }
    if (o.splat) { o.sapSplat = true; o.splat = false; }
    if (o.sapSplat) o.sapC = mixc(S.flesh, [0.1, 0.08, 0.06], 0.45);
    return o;
  }
  // what is drawn as a shape rather than a picture: true if it was taken
  solid(o) {
    const t = o.tex, m = !o.mode || o.mode === 'bill';
    if ((t === 'FX_Puff' || t === 'FX_Smoke') && m) { const c = o.c0; if (c && !o.hot && !o.mist && c[0] > 0.84 && c[2] < 0.6 && c[0] - c[2] > 0.4 && c[1] > 0.25) { const e = o.c1 || c, h = [c[0] * 0.45 + e[0] * 0.55, c[1] * 0.45 + e[1] * 0.55, c[2] * 0.45 + e[2] * 0.55]; o = Object.assign({}, o, { hot: h[0] > 0.6 ? h : c, heat: 0.92, cool: 1, c1: [0.3, 0.24, 0.22, 1] }); }   /* the colour of fire: it is fire */ this.puffs.add(o); return true; }
    if ((t === 'FX_Flame' || t === 'FX_FlameUp') && m) { let c = o.c0 || [1, 0.6, 0.2, 1]; if (c[0] >= c[1] && c[1] > c[2]) c = [c[0], Math.min(c[1], c[0] * 0.6), Math.min(c[2], c[0] * 0.17), 1];   /* (NOTES 499) every ordinary flame is the same gold and orange: pale yellow ones looked green over grass and sand */ this.puffs.add({ pos: o.pos, vel: o.vel, drag: o.drag, gravity: o.gravity, life: (o.life || 0.4) * 1.15, delay: o.delay, size0: (o.size0 || 50) * 0.62, size1: (o.size1 || o.size0 || 50) * 0.62, c0: [c[0] * 0.4, c[1] * 0.3, c[2] * 0.3, 1], c1: [0.14, 0.12, 0.12, 1], hot: c, heat: 0.85, flame: 1 }); return true; }
    if (t === 'FX_BloodSpray' && m) { this.puffs.add(Object.assign({}, o, { c0: [0.62, 0.05, 0.07, 1], c1: [0.36, 0.02, 0.04, 1], size0: (o.size0 || 50) * 0.7, size1: (o.size1 || 50) * 0.8 })); return true; }
    if (t === 'FX_Disc' && m && o.gravity > 300 && (o.size0 || 20) >= 7) {   // (NOTES 373) clods and drops thrown up: small tumbling lumps, not flat discs
      const c = o.c0 || [1, 1, 1, 1], spl = o.sapSplat || o.splat, S = this.sap, sz = o.size0 || 20; const kn = o.chip || 0, pt = kn === 4 || kn === 5; this.chips.add({ kind: kn, pos: o.pos, vel: o.vel, gravity: o.gravity, size: sz * (pt ? 1.7 : kn === 1 ? 1.6 : 1.05), life: (o.life || 1) * (pt ? 2.4 : 1), delay: o.delay, floor: o.groundY, c: [c[0], c[1], c[2]], inner: pt ? [Math.min(1, c[0] * 1.08), Math.min(1, c[1] * 1.16), Math.min(1, c[2] * 1.14)] : [c[0] * 0.8, c[1] * 0.78, c[2] * 0.76], glow: Math.min(0.8, (o.glow || 0) * 0.6),
        onLand: spl ? (P) => { const s2 = rnd(26, 50) * Math.max(0.6, sz / 30); if (S) this.decal('FX_Puff', new THREE.Vector3(P.pos.x, P.floor, P.pos.z), UP, s2, [S.flesh[0] * 0.55 + 0.045, S.flesh[1] * 0.55 + 0.036, S.flesh[2] * 0.55 + 0.027, 0.8], 24); else this.decal('FX_Blood_' + Math.floor(Math.random() * 4), new THREE.Vector3(P.pos.x, P.floor, P.pos.z), UP, s2 * 1.2, [1, 1, 1, 1], 24); } : null }); return true; }
    const gib = t && t.startsWith('FX_Gib_');
    if (gib || t === 'FX_Shard' || (t === 'FX_Hole' && o.vel && o.gravity)) {
      const c = o.c0 || [1, 1, 1, 1], S = this.sap, shard = t === 'FX_Shard', spl = o.sapSplat || o.splat, sz = o.size0 || 20;
      const kind = o.chip ?? (shard && !o.bounce ? 1 : gib ? (t.endsWith('Bone') ? 1 : 0) : 0), red = [0.55, 0.06, 0.08];
      this.chips.add({ kind, pos: o.pos, vel: o.vel, drag: o.chip === 4 || o.chip === 5 ? o.drag : 0, gravity: o.gravity ?? 0, size: sz * (kind === 1 ? 2.1 : kind === 4 || kind === 5 ? 1.7 : 1.25), life: o.life, delay: o.delay, floor: o.groundY, c: gib && !S ? (t.endsWith('Bone') ? [0.9, 0.84, 0.7] : red) : [c[0], c[1], c[2]], inner: o.inner || (S && gib ? S.flesh : S && shard ? S.flesh : null), glow: shard && !S ? Math.min(0.85, o.glow || 0) : t.endsWith('Eye') ? 1 : 0,
        onLand: spl ? (P) => { const s2 = rnd(30, 60) * Math.max(0.6, sz / 30); if (S) { const q = [S.flesh[0] * 0.55 + 0.045, S.flesh[1] * 0.55 + 0.036, S.flesh[2] * 0.55 + 0.027]; this.decal('FX_Puff', new THREE.Vector3(P.pos.x, P.floor, P.pos.z), UP, s2, [q[0], q[1], q[2], 0.8], 24); } else this.decal('FX_Blood_' + Math.floor(Math.random() * 4), new THREE.Vector3(P.pos.x, P.floor, P.pos.z), UP, s2 * 1.2, [1, 1, 1, 1], 24); } : null });
      return true; }
    return false;
  }
  add(o) {
    if (this.sap) o = this.sapify(o);
    if (o.pos && this.solid(o)) return o;   // clouds, flames and chips are real shapes (fxsolid.js)
    const P = Object.assign({
      mode: 'bill', pos: new THREE.Vector3(), vel: new THREE.Vector3(), axis: null, gravity: 0, drag: 0, size0: 50, size1: 50, stretch: 1,
      rot: 0, rotVel: 0, life: 0.3, age: 0, delay: 0, c0: [1, 1, 1, 1], c1: null, fadeIn: 0, fadeOut: 0.4, groundY: -1e9, bounce: 0,
      settle: false, splat: false, settled: false, kind: 'fx', tex: 'FX_Disc', glow: 0, right: null, up: null, atlas: 'fx',
    }, o);
    if (!P.c1) P.c1 = P.c0;
    P.spr = P.sprObj || sprite(P.tex);
    if (this.parts.length > 2400) {
      // drop the oldest long-lived debris first
      const i = this.parts.findIndex((q) => q.settled || q.life > 3);
      this.parts.splice(i >= 0 ? i : 0, 1);
    }
    this.parts.push(P);
    return P;
  }

  // (NOTES 533) the glow round something that stays alight: asked for in every step, drawn until the next step asks again. (It was a row of short flashes, a new one every 0.16 s, and every lamp flickered.) It swells and sinks a little, slowly
  halo(p, c, size, a = 0.42, sway = 0.14) { let q = this.hN[this.hn]; if (!q) { if (this.hn > 95) return; q = this.hN[this.hn] = { p: new THREE.Vector3(), c: [0, 0, 0], s: 0, a: 0, w: 0 }; } this.hn++; q.p.copy(p); q.c[0] = c[0]; q.c[1] = c[1]; q.c[2] = c[2]; q.s = size; q.a = a; q.w = sway; }
  drawHalos() {
    if (!this.hd) return; const spr = sprite('FX_Glow'), B = this.batches.add, T = performance.now() / 1000;
    for (let i = 0; i < this.hd; i++) { const q = this.hD[i], d = q.p.distanceTo(Cam.pos); let w = Math.min(q.s * 1.2, d * 0.55); const a = q.a * (1 + q.w * Math.sin(T * 1.7 + (q.p.x + q.p.z) * 0.0021)), k = Math.min(0.5, w * 0.45 / Math.max(1, d)); _a.copy(q.p).lerp(Cam.pos, k); w *= 1 - k; B.pushBasis(spr, _a, Cam.right, Cam.up, w, w, q.c[0], q.c[1], q.c[2], a, 0, 0, 2); }
  }
  update(dt) {
    { const h = this.hD; this.hD = this.hN; this.hd = this.hn; this.hN = h; this.hn = 0; }
    FT.value = (FT.value + dt) % 1000; this.waves.update(dt); this.bolts.update(dt); this.puffs.update(dt, this.game.camera && this.game.camera.position); this.chips.update(dt, this.game.camera && this.game.camera.position);
    this.tickPins(dt); const L = this.parts; let kn = 0;      // (NOTES 614) what stays moves up in the same row: a new row was made in every picture
    for (let li = 0; li < L.length; li++) { const P = L[li];
      if (P.hang) { L[kn++] = P; continue; }   // (NOTES 607) time stands still
      if (P.delay > 0) { P.delay -= dt; L[kn++] = P; continue; }
      P.age += dt;
      if (P.age >= P.life) continue;
      if (!P.settled) {
        P.vel.y -= P.gravity * dt;
        if (P.drag > 0) P.vel.multiplyScalar(Math.max(0, 1 - P.drag * dt));
        P.pos.addScaledVector(P.vel, dt);
        P.rot += P.rotVel * dt;
        if (P.spin && P.mode === 'fixed') { P.right.applyAxisAngle(UP, P.spin * dt); P.up.applyAxisAngle(UP, P.spin * dt); }
        if (P.groundY > -1e8 && P.pos.y < P.groundY + 2 && P.vel.y < 0) {
          P.pos.y = P.groundY + 2;
          if (P.sapSplat) { P.sapSplat = false; this.decal('FX_Puff', new THREE.Vector3(P.pos.x, P.groundY, P.pos.z), UP, rnd(30, 60) * Math.max(0.6, P.size0 / 30), [P.sapC[0], P.sapC[1], P.sapC[2], 0.8], 24); }
          if (P.splat) {
            P.splat = false;
            this.decal('FX_Blood_' + Math.floor(Math.random() * 4), new THREE.Vector3(P.pos.x, P.groundY, P.pos.z), UP, rnd(35, 80) * Math.max(0.6, P.size0 / 30), [1, 1, 1, 1], 24);
          }
          if (P.bounce > 0 && -P.vel.y > 200) {
            P.vel.y = -P.vel.y * P.bounce; P.vel.x *= 0.5; P.vel.z *= 0.5; P.rotVel *= 0.5;
          } else if (P.settle) {
            P.settled = true; P.vel.set(0, 0, 0); P.mode = 'fixed';
            P.right = new THREE.Vector3(); P.up = new THREE.Vector3();
            decalBasis(UP, P.rot, P.right, P.up);
            P.pos.y = P.groundY + 1 + (this.serial++ % 8) * 0.15;
          } else { P.vel.set(0, 0, 0); P.gravity = 0; }
        }
      }
      L[kn++] = P;
    }
    L.length = kn;
    // decals expire
    { const Q = this.decals; let n = 0; for (let i = 0; i < Q.length; i++) { const d = Q[i]; d.age += dt; if (d.age < d.life) Q[n++] = d; else if (this.oldD && this.oldD.length < 200) this.oldD.push(d); } Q.length = n; }
  }

  draw() {
    for (const b of Object.values(this.batches)) b.begin();
    const draw = (P) => {
      const t = Math.min(1, P.age / Math.max(P.life, 1e-4));
      const size = P.size0 + (P.size1 - P.size0) * easeOut(t);
      let alpha = 1;
      if (P.fadeIn > 0 && t < P.fadeIn) alpha = t / P.fadeIn;
      if (P.fadeOut > 0 && t > 1 - P.fadeOut) alpha *= (1 - t) / P.fadeOut;
      let w = size, h = size * P.stretch;
      if (P.mode === 'bill') {
        // never let a billboard swallow the screen when it pops right in your face
        const mx = P.pos.distanceTo(Cam.pos) * 0.55;
        if (w > mx) { h *= mx / w; w = mx; }
        const c = Math.cos(P.rot * Math.PI / 180), s = Math.sin(P.rot * Math.PI / 180);
        _r.copy(Cam.right).multiplyScalar(c).addScaledVector(Cam.up, s);
        _u.copy(Cam.up).multiplyScalar(c).addScaledVector(Cam.right, -s);
      } else if (P.mode === 'streak') {
        _a.copy(P.vel.lengthSq() > 1 ? P.vel : (P.axis || Cam.up)).normalize();
        _t.subVectors(Cam.pos, P.pos).normalize();
        _s.crossVectors(_a, _t).normalize();
        if (_s.lengthSq() < 1e-6) _s.copy(Cam.up);
        _r.copy(_a); _u.copy(_s);
        w = size * P.stretch; h = size;
      } else {
        _r.copy(P.right); _u.copy(P.up);
      }
      const masked = P.kind === 'sprite' || P.kind === 'creature' || P.kind.charCodeAt(1) === 95;
      if (masked && alpha < 1) { w *= Math.max(0.02, alpha); h *= Math.max(0.02, alpha); }
      let at = P.pos; if (P.kind === 'add' && P.tex === 'FX_Glow' && w > 70 && P.mode === 'bill') { const d = P.pos.distanceTo(Cam.pos), k = Math.min(0.5, w * 0.45 / Math.max(1, d)); at = _a.copy(P.pos).lerp(Cam.pos, k); w *= 1 - k; h *= 1 - k; }   // (NOTES 499) a big glow is drawn nearer by its own size, and as much smaller: the ground used to cut it off in a straight line
      let col = P.c0; if (P.c0 !== P.c1) { const A = P.c0, Z = P.c1; col = _col; col[0] = A[0] + (Z[0] - A[0]) * t; col[1] = A[1] + (Z[1] - A[1]) * t; col[2] = A[2] + (Z[2] - A[2]) * t; col[3] = (A[3] ?? 1) + ((Z[3] ?? 1) - (A[3] ?? 1)) * t; }
      const a = masked ? (col[3] ?? 1) : (col[3] ?? 1) * alpha;
      this.batches[P.kind].pushBasis(P.spr, at, _r, _u, w * (P.flip ? -1 : 1), h, col[0], col[1], col[2], a, 0, 0, P.glow);
    };
    for (const D of this.decals) draw(D);
    for (const P of this.parts) if (P.delay <= 0) draw(P);
    this.drawHalos();
  }
  // a creature drawn from another sheet than this map's own gets a batch of its own (the Descent draws on every sheet)
  kindFor(atlas) {
    if (!atlas || atlas === this.mainAtlas || !Atlas.tex[atlas]) return 'creature';
    const k = 'c_' + atlas; if (!this.batches[k]) this.batches[k] = new SpriteBatch(this.scene0, 'sprite', atlas, 900, 4);
    return k;
  }
  end() { for (const b of Object.values(this.batches)) b.end(); }
  tickDecals(dt) { for (const d of this.decals) d.age += dt; }

  // ================================================================== effects (three-space vectors, colours [r,g,b])
  flash(pos, color, radius, life = 0.12, light = true) {
    const c = [...color];
    this.add({ pos: pos.clone(), life: Math.max(0.05, life), size0: radius * 1.6, size1: radius * 2.4, rot: rnd(0, 360), c0: [...lerpC(c, [1, 1, 1], 0.25)], c1: [c[0], c[1], c[2], 1], fadeOut: 0.6, tex: Math.random() < 0.5 ? 'FX_Star' : 'FX_Star2', glow: 0.6 });
    if (light) this.add({ pos: pos.clone(), life: Math.max(0.05, life), size0: radius * 4, size1: radius * 5, c0: [c[0], c[1], c[2], 0.9], c1: [c[0], c[1], c[2], 0], tex: 'FX_Glow', kind: 'add', glow: 2 });
  }
  glowAt(pos, color, size, life) {
    this.add({ pos: pos.clone(), life, size0: size, size1: size * 1.3, c0: [color[0], color[1], color[2], 1], c1: [color[0], color[1], color[2], 0], fadeOut: 0.8, tex: 'FX_Glow', kind: 'add', glow: 2 });
  }
  puff(pos, color, size, life, vel = null) {
    this.add({ pos: pos.clone(), vel: (vel ? vel.clone() : new THREE.Vector3()).add(new THREE.Vector3(0, 40, 0)), drag: 2, life, size0: size * 0.6, size1: size * 1.4, rot: rnd(0, 360), rotVel: rnd(-60, 60), c0: [color[0], color[1], color[2], 0.9], c1: [color[0], color[1], color[2], 0], fadeOut: 0.7, tex: 'FX_Puff' });
  }
  // front false (NOTES 441): no ring racing out along the ground, for things bosses do over and over
  explosion(pos, radius, color, soft = false, front = true) {
    Lights.flash(pos, color && color.isColor ? color : new THREE.Color(1, 0.72, 0.4), Math.max(320, Math.min(900, radius * 2.2)), 0.9, 0.24);   // (NOTES 198)
    const R = Math.max(60, radius);
    const ground = this.groundY(pos, R + 200);
    if (soft) return this.mistBurst(pos, R, color, ground);
    // (NOTES 368) a flash; a knot of fire that cools from the outside in as it swells and is smoke by the end; smoke that goes on
    // up; and if there is ground under it, dirt thrown out low and clods thrown up
    const cold = Math.min(1, Math.max(0, color[1] - color[0], color[2] - color[0]) * 2.2), hot = lerpC(color, [1, 0.6, 0.16], 0.5 * (1 - cold)), soot = (a) => [a[0] + (color[0] * 0.42 - a[0]) * cold * 0.6, a[1] + (color[1] * 0.42 - a[1]) * cold * 0.6, a[2] + (color[2] * 0.42 - a[2]) * cold * 0.6, 1], near = ground > -1e8 && pos.y - ground < R, big = Math.min(1.6, R / 300);
    this.add({ pos: pos.clone(), life: 0.1, size0: R * 0.8, size1: R * 1.5, rot: rnd(0, 360), c0: [1, 0.96, 0.82, 1], c1: [...hot], fadeOut: 0.5, tex: 'FX_Star', glow: 1.4 });
    this.add({ pos: pos.clone(), life: 0.34, size0: R * 2, size1: R * 2.7, c0: [hot[0], hot[1], hot[2], 0.9], c1: [color[0], color[1], color[2], 0], fadeOut: 0.6, tex: 'FX_Glow', kind: 'add', glow: 2.2 });
    const n = Math.min(9, Math.max(4, Math.round(R / 48)));
    this.puffs.add({ pos: pos.clone(), vel: new THREE.Vector3(0, R * 0.5, 0), drag: 4, life: 0.62 * (0.8 + 0.25 * big), size0: R * 0.62, size1: R * 1.2, c0: soot([0.52, 0.43, 0.38]), c1: soot([0.68, 0.62, 0.58]), hot, heat: 1.25, cool: 0.7 });   // (NOTES 499) the heart of it, which the rest come out of; a blue or a green one is blue or green all through
    for (let i = 0; i < n; i++) {
      const d = vrand(); d.y = Math.abs(d.y) * 0.75 + 0.12; const k = rnd(0.75, 1.2);
      this.puffs.add({ pos: pos.clone().addScaledVector(d, R * 0.16), vel: d.clone().multiplyScalar(R * rnd(1.1, 1.9)), drag: 5.2, gravity: -70, life: rnd(0.6, 0.95) * (0.8 + 0.25 * big), size0: R * 0.46 * k, size1: R * 0.92 * k, c0: soot([0.52, 0.43, 0.38]), c1: soot([0.68, 0.62, 0.58]), hot, heat: rnd(1.0, 1.25), cool: rnd(0.5, 0.72) });
    }
    for (let i = 0; i < Math.ceil(n * 0.5); i++) { const d = vrand(); d.y = Math.abs(d.y) * 0.5 + 0.6; this.puffs.add({ pos: pos.clone().addScaledVector(d, R * 0.25), vel: d.clone().multiplyScalar(R * rnd(0.5, 1)).add(new THREE.Vector3(0, 110, 0)), drag: 2.4, gravity: -60, delay: 0.2 + i * 0.04, life: rnd(0.8, 1.3), size0: R * 0.3, size1: R * rnd(0.5, 0.72), c0: soot([0.55, 0.48, 0.44]), c1: soot([0.72, 0.67, 0.63]), hot, heat: 0.5, cool: 0.3 }); }
    for (let i = 0; i < 9; i++) {
      const v = vrand().add(new THREE.Vector3(0, 0.7, 0)).normalize().multiplyScalar(rnd(900, 1900));
      this.add({ mode: 'streak', pos: pos.clone(), vel: v, gravity: 1800, life: rnd(0.35, 0.7), size0: 13 * big + 4, size1: 6, stretch: 7, c0: [1, 0.9, 0.55, 1], c1: [hot[0], hot[1] * 0.7, hot[2] * 0.6, 1], groundY: ground, tex: 'FX_Spark', kind: 'add', glow: 2 });
    }
    if (near) {
      const g = new THREE.Vector3(pos.x, ground + 4, pos.z), m = Math.min(18, Math.round(9 + R / 50));
      if (front) this.ground(g, 'FX_Shock', R * 0.25, R, [...lerpC(color, [1, 1, 1], 0.5).slice(0, 3), 0.55], 0.24, { glow: 1.4 });
      for (let i = 0; i < m; i++) { const a = ((i + Math.random()) / m) * 6.283, o = new THREE.Vector3(Math.cos(a), 0, Math.sin(a)); this.puffs.add({ pos: g.clone().addScaledVector(o, R * 0.3).add(new THREE.Vector3(0, R * 0.05, 0)), vel: o.clone().multiplyScalar(R * rnd(1.9, 3)).add(new THREE.Vector3(0, rnd(20, 90), 0)), drag: 4.4, life: rnd(0.45, 0.8), size0: R * 0.1, size1: R * rnd(0.2, 0.3), c0: [0.74, 0.65, 0.5, 0.5], c1: [0.8, 0.73, 0.6, 1] }); }
      for (let i = 0; i < Math.min(8, 3 + R / 70); i++) { const a = rnd(0, 6.283); this.chips.add({ kind: 0, pos: g.clone().add(new THREE.Vector3(Math.cos(a) * R * 0.15, 10, Math.sin(a) * R * 0.15)), vel: new THREE.Vector3(Math.cos(a) * rnd(120, 520), rnd(450, 1050), Math.sin(a) * rnd(120, 520)), size: rnd(12, 30) * (0.7 + big * 0.3), life: rnd(1.6, 2.8), floor: ground, c: [0.4, 0.31, 0.22], inner: [0.27, 0.2, 0.15] }); }
      this.decal('FX_Scorch', new THREE.Vector3(pos.x, ground, pos.z), UP, R * 0.9, [1, 1, 1, 0.55], 30, true);
    }
  }
  // a soft burst for the orbs that fire fast (the Wisp): a tinted flash, a glow that fades, a ring of mist, a few motes;
  // no white star, no fireball, no scorch
  mistBurst(pos, R, color, ground) {
    const c = color, pale = lerpC(c, [1, 1, 1], 0.3);
    this.add({ pos: pos.clone(), life: 0.12, size0: R * 0.45, size1: R * 0.8, rot: rnd(0, 360), c0: [pale[0], pale[1], pale[2], 0.6], c1: [c[0], c[1], c[2], 0], fadeOut: 0.6, tex: 'FX_Star', glow: 0.5 });
    this.add({ pos: pos.clone(), life: 0.26, size0: R * 1.3, size1: R * 1.8, c0: [c[0], c[1], c[2], 0.45], c1: [c[0], c[1], c[2], 0], fadeOut: 0.5, tex: 'FX_Glow', kind: 'add', glow: 1.1 });
    for (let i = 0; i < 4; i++) {
      const d = vrand(); d.y = d.y * 0.5 + 0.3;
      this.add({ pos: pos.clone().addScaledVector(d, R * 0.2), vel: d.clone().multiplyScalar(R * rnd(0.8, 1.4)).add(new THREE.Vector3(0, 50, 0)), drag: 3.5, gravity: -80, life: rnd(0.35, 0.6),
        size0: R * rnd(0.22, 0.32), size1: R * rnd(0.45, 0.6), rot: rnd(0, 360), rotVel: rnd(-60, 60), c0: [pale[0], pale[1], pale[2], 0.55], c1: [c[0] * 0.4, c[1] * 0.4, c[2] * 0.4, 0], fadeOut: 0.5, tex: 'FX_Puff' });
    }
    for (let i = 0; i < 5; i++) {
      const v = vrand().add(new THREE.Vector3(0, 0.6, 0)).normalize().multiplyScalar(rnd(500, 1000));
      this.add({ mode: 'streak', pos: pos.clone(), vel: v, gravity: 900, drag: 2, life: rnd(0.25, 0.45), size0: 7, size1: 4, stretch: 3, c0: [pale[0], pale[1], pale[2], 1], c1: [c[0], c[1], c[2], 0], groundY: ground, tex: 'FX_Spark', glow: 0.6 });
    }
    if (ground > -1e8 && pos.y - ground < R) this.ring(new THREE.Vector3(pos.x, ground + 4, pos.z), R * 0.8, pale, 0.22);
  }
  tracer(a, b, color, width = 5, life = 0.06) {
    const d = new THREE.Vector3().subVectors(b, a);
    const len = d.length();
    if (len < 1) return;
    d.divideScalar(len);
    this.add({ mode: 'streak', axis: d.clone(), pos: a.clone().add(b).multiplyScalar(0.5), life, size0: width * 0.7, size1: width * 0.7, stretch: len / Math.max(width * 0.7, 0.1),
      c0: [color[0], color[1], color[2], 0.55], c1: [color[0], color[1], color[2], 0], fadeOut: 1, tex: 'FX_Spark', kind: 'add', glow: 2 });
    if (len > 300) {
      const sz = width * 1.4;
      this.add({ mode: 'streak', pos: a.clone().addScaledVector(d, Math.min(420, len * 0.6)), vel: d.clone().multiplyScalar(26000), life: Math.min(Math.max(0.012, (len - 450) / 26000), 0.25), size0: sz * 0.8, size1: sz, stretch: 280 / sz,
        c0: [...lerpC(color, [1, 1, 1], 0.5)], c1: [color[0], color[1], color[2], 1], fadeOut: 0, tex: 'FX_Spark', kind: 'add', glow: 3 });
    }
  }
  // (NOTES 566) drawn here with a, and on a teammate's screen with b (null: not there, not here): what is at the side of your own view is on your back in theirs
  both(k, a, b) { const r = this.rec; if (a) { this.rec = null; try { this[k](...a); } finally { this.rec = r; } } if (r && b && !this.recIn && r.length < 400) { try { r.push([k, b.map((y) => fxPack(y))]); } catch (e) { /* cannot be sent */ } } }
  arc(a, b, color, w = 1) {
    this.bolts.add(a, b, color, w);   // (NOTES 499) one crooked line with forks off it (spell_fx.js Bolts): it was a chain of pictures of lightning, end to end
    this.add({ pos: b.clone(), life: 0.15, size0: 60, size1: 100, c0: [color[0], color[1], color[2], 1], c1: [color[0], color[1], color[2], 0], tex: 'FX_Glow', kind: 'add', glow: 2 });
  }
  // ------------------------------------------------------------------ the effect kit
  // Every kind of effect has its own shape, so you can tell what just happened without reading a number:
  // fire is tongues of flame and embers, frost is a crystal and flying shards, lightning comes down from above and forks
  // along the ground, blood sprays, a blow to the ground cracks it and throws dust, and anything that marks an area is a
  // turning circle of script. A plain ring is only ever the front of a shockwave.
  floorAt(pos) { const g = this.groundY(pos, 700); return new THREE.Vector3(pos.x, g > -1e8 ? g + 3 : pos.y, pos.z); }
  ground(pos, tex, r0, r1, color, life, o = {}) {
    const r = new THREE.Vector3(), u = new THREE.Vector3(); decalBasis(UP, rnd(0, 360), r, u);
    return this.add(Object.assign({ mode: 'fixed', right: r, up: u, pos: pos.clone().add(new THREE.Vector3(0, 1 + (this.serial++ % 8) * 0.2, 0)), life, size0: r0 * 2, size1: r1 * 2,
      c0: [color[0], color[1], color[2], color[3] ?? 1], c1: [color[0], color[1], color[2], 0], fadeOut: 0.6, tex, kind: 'add', glow: 2 }, o));
  }
  // the front of a blast: a hard thin line racing out, a fainter one after it, and a skirt of dust it kicks up
  ring(pos, radius, color, life = 0.35) {
    const c = lerpC(color, [1, 1, 1], 0.35);
    this.ground(pos, 'FX_Shock', radius * 0.25, radius, c, life, { glow: 2.4 });
    this.ground(pos, 'FX_Ring', radius * 0.1, radius * 0.8, [color[0], color[1], color[2], 0.5], life * 1.25, { delay: life * 0.15 });
    const n = Math.min(12, Math.max(5, Math.round(radius / 45)));
    for (let i = 0; i < n; i++) { const a = (i + Math.random()) / n * 6.283, out = new THREE.Vector3(Math.cos(a), 0, Math.sin(a));
      this.add({ pos: pos.clone().addScaledVector(out, radius * 0.2).add(new THREE.Vector3(0, 8, 0)), vel: out.multiplyScalar(radius / Math.max(0.12, life) * 0.9).add(new THREE.Vector3(0, rnd(20, 70), 0)), drag: 3.2, life: life * rnd(1.1, 1.6),
        size0: radius * 0.1, size1: radius * 0.34, rot: rnd(0, 360), rotVel: rnd(-50, 50), c0: [color[0] * 0.5 + 0.4, color[1] * 0.5 + 0.4, color[2] * 0.5 + 0.4, 0.55], c1: [color[0], color[1], color[2], 0], fadeOut: 0.7, tex: 'FX_Smoke' }); }
  }
  fireBurst(pos, R, color = [1, 0.5, 0.12]) {
    const f = this.floorAt(pos), hot = lerpC(color, [1, 0.9, 0.45], 0.45);
    this.ground(f, 'FX_FireRing', R * 0.25, R, hot, 0.38, { glow: 2.6 });
    this.ground(f, 'FX_Disc', R * 0.3, R * 0.8, [color[0], color[1], color[2], 0.35], 0.3);
    const n = Math.min(16, Math.max(7, Math.round(R / 28)));
    for (let i = 0; i < n; i++) { const a = (i + Math.random()) / n * 6.283, d = R * rnd(0.25, 0.9), h = R * rnd(0.2, 0.42);
      this.add({ pos: new THREE.Vector3(f.x + Math.cos(a) * d, f.y + h * 0.4, f.z + Math.sin(a) * d), vel: new THREE.Vector3(Math.cos(a) * 60, rnd(160, 320), Math.sin(a) * 60), drag: 1.5, delay: d / R * 0.12, life: rnd(0.35, 0.6),
        size0: h, size1: h * 0.5, rot: rnd(-12, 12), c0: [hot[0], hot[1], hot[2], 1], c1: [color[0], color[1] * 0.5, color[2] * 0.3, 1], fadeOut: 0.5, tex: 'FX_FlameUp', glow: 1.3 }); }
    for (let i = 0; i < 12; i++) { const v = vrand(); v.y = Math.abs(v.y) + 0.6; this.add({ mode: 'streak', pos: f.clone().add(new THREE.Vector3(rnd(-R, R) * 0.5, 20, rnd(-R, R) * 0.5)), vel: v.normalize().multiplyScalar(rnd(250, 700)), gravity: -160, drag: 1.2, life: rnd(0.5, 1.0), size0: 7, size1: 3, stretch: 3, c0: [1, 0.85, 0.4, 1], c1: [1, 0.3, 0.05, 1], fadeOut: 0.5, tex: 'FX_Spark', kind: 'add', glow: 2 }); }
    for (let i = 0; i < 4; i++) this.add({ pos: f.clone().add(new THREE.Vector3(rnd(-R, R) * 0.4, R * 0.3, rnd(-R, R) * 0.4)), vel: new THREE.Vector3(0, rnd(120, 220), 0), drag: 1, delay: 0.15, life: rnd(0.8, 1.3), size0: R * 0.26, size1: R * 0.6, rot: rnd(0, 360), rotVel: rnd(-30, 30), c0: [0.36, 0.29, 0.27, 0.55], c1: [0.5, 0.45, 0.43, 0], fadeOut: 0.7, tex: 'FX_Smoke' });
    this.glowAt(f.clone().add(new THREE.Vector3(0, 60, 0)), color, R * 2.6, 0.3);
    this.decal('FX_Scorch', f, UP, R * 0.9, [1, 1, 1, 0.5], 14, true);
  }
  frostBurst(pos, R, color = [0.55, 0.85, 1]) {
    const f = this.floorAt(pos), pale = lerpC(color, [1, 1, 1], 0.6);
    this.ground(f, 'FX_Snow', R * 0.2, R, pale, 0.55, { glow: 2.2, fadeOut: 0.5 });
    this.ground(f, 'FX_Snow', R * 0.9, R * 0.95, [color[0], color[1], color[2], 0.5], 2.2, { kind: 'fx', glow: 0.6, fadeOut: 0.4, delay: 0.2 });   // the rime it leaves
    const n = Math.min(18, Math.max(8, Math.round(R / 24)));
    for (let i = 0; i < n; i++) { const a = (i + Math.random()) / n * 6.283, v = new THREE.Vector3(Math.cos(a), rnd(0.15, 0.9), Math.sin(a)).normalize().multiplyScalar(R * rnd(2.6, 4.4));
      this.add({ mode: 'streak', pos: f.clone().add(new THREE.Vector3(0, 30, 0)), vel: v, drag: 3.5, gravity: 500, life: rnd(0.3, 0.55), size0: rnd(9, 16), size1: 4, stretch: 4, c0: [1, 1, 1, 1], c1: [color[0], color[1], color[2], 1], fadeOut: 0.4, tex: 'FX_Shard', glow: 1.4 }); }
    { const m = Math.min(14, Math.max(6, Math.round(R / 26))); for (let i = 0; i < m; i++) { const a = (i / m) * 6.283 * 2.4 + rnd(-0.3, 0.3), d = R * (0.15 + 0.68 * (i / m)), h = R * rnd(0.2, 0.42) * (1.15 - 0.5 * (i / m)), lean = new THREE.Vector3(Math.cos(a) * 0.45, 1, Math.sin(a) * 0.45).normalize();
      this.chips.add({ kind: 3, pos: new THREE.Vector3(f.x + Math.cos(a) * d, f.y - 4, f.z + Math.sin(a) * d), q: new THREE.Quaternion().setFromUnitVectors(UP, lean), gravity: 0, size: h, sx: rnd(0.55, 0.85), life: rnd(0.9, 1.4), delay: (d / R) * 0.1, grow: 0.13, c: [pale[0] * 0.85, pale[1] * 0.95, pale[2]], glow: 0.62 }); } }
    for (let i = 0; i < 4; i++) { const a = rnd(0, 6.283); this.add({ pos: f.clone().add(new THREE.Vector3(Math.cos(a) * R * 0.4, 30, Math.sin(a) * R * 0.4)), vel: new THREE.Vector3(Math.cos(a) * R, 30, Math.sin(a) * R), drag: 3, life: rnd(0.6, 1), size0: R * 0.16, size1: R * 0.42, rot: rnd(0, 360), c0: [0.9, 0.96, 1, 0.5], c1: [0.8, 0.9, 1, 0], fadeOut: 0.7, tex: 'FX_Smoke' }); }
    this.glowAt(f.clone().add(new THREE.Vector3(0, 50, 0)), color, R * 2.2, 0.25);
  }
  // (NOTES 545) the Whaler's pins: a short harpoon driven through whoever it is into the ground, for as long as he is held there
  pin(at, secs = 3, a = 0) {
    const g = thing('harpoon'), d = new THREE.Vector3(Math.sin(a) * 0.36, -1, Math.cos(a) * 0.36).normalize(); g.scale.setScalar(132); g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, -1), d); this.game.scene.add(g); (this.pinsL || (this.pinsL = [])).push({ g, d, at: this.floorAt(at), t: 0, T: Math.min(8, secs), hit: false }); this.tickPins(0);
  }
  tickPins(dt) {
    const L = this.pinsL; if (!L || !L.length) return;
    for (const P of L) { P.t += dt; const u = P.t < 0.09 ? 1 - P.t / 0.09 : 0, o = P.t > P.T ? Math.min(1, (P.t - P.T) / 0.22) : 0, sh = P.t < 0.4 ? Math.sin(P.t * 70) * 0.05 * (1 - P.t / 0.4) : 0;
      P.g.position.copy(P.at).addScaledVector(P.d, -56 - 330 * u + 120 * o * o); P.g.rotation.z += sh * dt * 20; if (!u && !P.hit) { P.hit = true; this.sparks(P.at.clone().add(new THREE.Vector3(0, 6, 0)), UP, [1, 0.9, 0.7], 5); this.dust(P.at, [0.7, 0.62, 0.5], 46); }
      if (o >= 1) { this.game.scene.remove(P.g); P.gone = true; } }
    this.pinsL = L.filter((P) => !P.gone);
  }
  // (NOTES 541) hot water bursting out of the ground: a column of steam and water shot straight up, spreading at the top and coming down as drops, the ground cracked under it
  geyser(pos, R) {
    const f = this.floorAt(pos), W = [0.95, 0.98, 1, 1], C = [0.8, 0.9, 0.95, 1], at = (r, y) => { const a = rnd(0, 6.283); return new THREE.Vector3(f.x + Math.cos(a) * r, f.y + y, f.z + Math.sin(a) * r); };
    this.decal('FX_Crack', f, UP, R * 0.85, [1, 1, 1, 0.55], 7, true);
    for (let i = 0; i < 15; i++) { const t = i / 15; this.add({ pos: at(R * 0.1, 4), vel: new THREE.Vector3(rnd(-50, 50), 1750 - 700 * t + rnd(-80, 80), rnd(-50, 50)), drag: 2.5, gravity: 300, delay: t * 0.24, life: rnd(0.5, 0.75), size0: R * 0.22, size1: R * rnd(0.5, 0.72), rot: rnd(0, 360), rotVel: rnd(-120, 120), c0: W, c1: C, fadeOut: 0.5, tex: 'FX_Puff' }); }
    for (let i = 0; i < 9; i++) this.add({ mode: 'streak', pos: at(R * 0.08, 20), vel: new THREE.Vector3(rnd(-60, 60), rnd(1300, 2100), rnd(-60, 60)), drag: 2.2, gravity: 500, delay: i * 0.02, life: rnd(0.3, 0.5), size0: R * 0.09, size1: R * 0.04, stretch: 3.4, c0: [0.66, 0.86, 0.96, 0.6], c1: [0.55, 0.78, 0.92, 0], fadeOut: 0.6, tex: 'FX_Disc', glow: 0.1 });
    for (let i = 0; i < 8; i++) { const a = (i + Math.random()) / 8 * 6.283, c = Math.cos(a), s = Math.sin(a); this.add({ pos: new THREE.Vector3(f.x + c * R * 0.18, f.y + 12, f.z + s * R * 0.18), vel: new THREE.Vector3(c * R * 3.4, rnd(60, 150), s * R * 3.4), drag: 3.6, delay: 0.02, life: rnd(0.45, 0.7), size0: R * 0.16, size1: R * 0.36, rot: rnd(0, 360), c0: W, c1: C, fadeOut: 0.6, tex: 'FX_Puff' });
      this.add({ pos: new THREE.Vector3(f.x, f.y + rnd(520, 640), f.z), vel: new THREE.Vector3(c * rnd(140, 300), rnd(40, 160), s * rnd(140, 300)), drag: 1.6, gravity: 260, delay: 0.22 + rnd(0, 0.1), life: rnd(0.5, 0.8), size0: R * 0.3, size1: R * 0.62, rot: rnd(0, 360), c0: W, c1: C, fadeOut: 0.6, tex: 'FX_Puff' }); }
    for (let i = 0; i < 16; i++) { const a = rnd(0, 6.283), v = rnd(90, 330), z = rnd(9, 17), wet = i < 11; this.add({ pos: at(R * 0.15, 10), vel: new THREE.Vector3(Math.cos(a) * v, rnd(700, 1350), Math.sin(a) * v), gravity: 2100, delay: rnd(0, 0.16), life: 1.2, size0: z, size1: z, rot: rnd(0, 360), rotVel: rnd(-500, 500), groundY: f.y, bounce: wet ? 0 : 0.3, fadeOut: 0.25, c0: wet ? [0.72, 0.9, 0.98, 1] : [0.42, 0.32, 0.24, 1], tex: 'FX_Disc' }); }
    this.glowAt(f.clone().add(new THREE.Vector3(0, 80, 0)), [0.2, 0.25, 0.28], R * 1.7, 0.2);   // (a breath of light: five at once were one white glare)
  }
  // lightning: a bolt down from overhead, a white core, and forks that run out along the ground from where it lands
  shockStrike(pos, R, color = [0.6, 0.8, 1]) {
    const f = this.floorAt(pos), top = f.clone().add(new THREE.Vector3(rnd(-120, 120), 1100, rnd(-120, 120)));
    this.arc(top, f, color); this.arc(top, f, [1, 1, 1]);
    const n = Math.min(8, Math.max(4, Math.round(R / 60)));
    for (let i = 0; i < n; i++) { const a = (i + Math.random() * 0.6) / n * 6.283, L = R * rnd(0.6, 1);
      const r = new THREE.Vector3(Math.cos(a), 0, Math.sin(a)), u = new THREE.Vector3(-Math.sin(a), 0, Math.cos(a));
      this.add({ mode: 'fixed', right: r, up: u, pos: f.clone().addScaledVector(r, L * 0.5), life: rnd(0.16, 0.3), delay: rnd(0, 0.05), size0: L, size1: L * 1.1, c0: [1, 1, 1, 1], c1: [color[0], color[1], color[2], 0], fadeOut: 0.5, tex: 'FX_Zap', kind: 'add', glow: 3 }); }
    this.add({ pos: f.clone().add(new THREE.Vector3(0, 30, 0)), life: 0.12, size0: R * 0.7, size1: R * 1.1, rot: rnd(0, 360), c0: [1, 1, 1, 1], c1: [color[0], color[1], color[2], 0], tex: 'FX_Star2', kind: 'add', glow: 3 });
    this.sparks(f, UP, color, 10); this.glowAt(f.clone().add(new THREE.Vector3(0, 60, 0)), color, R * 3, 0.18);
    this.decal('FX_Scorch', f, UP, Math.min(90, R * 0.35), [1, 1, 1, 0.8], 10);
  }
  // (NOTES 584) lightning that runs along the ground, one place of many: short sparks over the floor and one that jumps knee-high. Eight eels at once strike sixty places in a second, so no bolt out of the sky,
  // little white, and none of it right before the eye
  groundZap(pos, R, color = [0.6, 0.8, 1]) {
    const f = this.floorAt(pos), e = this.game && this.game.player ? this.game.player.pos : null, near = e ? Math.max(0, Math.min(1, (Math.hypot(e.x - f.x, e.z - f.z) - 120) / 260)) : 1, c0 = [0.55 + color[0] * 0.45, 0.55 + color[1] * 0.45, 0.55 + color[2] * 0.45, 0.35 + 0.55 * near], c1 = [color[0], color[1], color[2], 0], a0 = Math.random() * 6.283;
    for (let i = 0; i < 3; i++) { const a = a0 + i * 2.094 + rnd(-0.4, 0.4), L = R * rnd(0.8, 1.15), r = new THREE.Vector3(Math.cos(a), 0, Math.sin(a)), u = new THREE.Vector3(-Math.sin(a), 0, Math.cos(a)); this.add({ mode: 'fixed', right: r, up: u, pos: f.clone().addScaledVector(r, L * 0.45).add(new THREE.Vector3(0, 6, 0)), life: rnd(0.14, 0.24), size0: L, size1: L * 1.1, c0, c1, fadeOut: 0.5, tex: 'FX_Zap', kind: 'add', glow: 2.1 }); }
    if (near > 0.25) { const a = Math.random() * 6.283, h = R * rnd(1.25, 1.7); this.add({ mode: 'fixed', right: new THREE.Vector3(0, 1, 0), up: new THREE.Vector3(Math.cos(a), 0, Math.sin(a)), pos: f.clone().add(new THREE.Vector3(rnd(-20, 20), h * 0.48, rnd(-20, 20))), life: rnd(0.12, 0.18), size0: h, size1: h * 1.05, c0, c1, fadeOut: 0.5, tex: 'FX_Zap', kind: 'add', glow: 2.2 }); }
    this.sparks(f, UP, color, 5); this.decal('FX_Scorch', f, UP, Math.min(70, R * 0.3), [1, 1, 1, 0.6], 6);
  }
  bloodBurst(pos, R, color = [0.75, 0.05, 0.08]) {
    const f = this.floorAt(pos), g = f.y;
    const n = Math.min(18, Math.max(8, Math.round(R / 22)));
    for (let i = 0; i < n; i++) { const a = (i + Math.random()) / n * 6.283, v = new THREE.Vector3(Math.cos(a), rnd(0.5, 1.4), Math.sin(a)).normalize().multiplyScalar(R * rnd(2.2, 3.6));
      this.add({ mode: 'streak', pos: pos.clone(), vel: v, gravity: 1700, life: 1.2, size0: rnd(9, 15), size1: 8, stretch: 3, groundY: g, splat: i % 3 === 0, c0: [color[0], color[1], color[2], 1], fadeOut: 0.1, tex: 'FX_Drop' }); }
    for (let i = 0; i < 6; i++) this.add({ pos: pos.clone(), vel: vrand().multiplyScalar(R * rnd(0.8, 1.6)).add(new THREE.Vector3(0, 80, 0)), drag: 4, gravity: 300, life: rnd(0.3, 0.55), size0: R * 0.2, size1: R * 0.55, rot: rnd(0, 360), c0: [1, 1, 1, 1], c1: [0.7, 0.7, 0.7, 0], fadeOut: 0.6, tex: 'FX_BloodSpray' });
    this.add({ pos: pos.clone(), life: 0.5, size0: R * 0.5, size1: R * 1.3, rot: rnd(0, 360), c0: [color[0], color[1], color[2], 0.5], c1: [color[0] * 0.6, 0, 0, 0], fadeOut: 0.8, tex: 'FX_Smoke' });
    this.decal('FX_Blood_' + Math.floor(Math.random() * 4), f, UP, R * 0.8, [1, 1, 1, 1], 22);
  }
  // What a gun part's effect looks like where it lands: small and quick, one look per kind, never words.
  partHit(kind, pos) {
    const P = (o) => this.add(o), cam = this.game.camera.position, d = cam.clone().sub(pos); if (d.lengthSq() > 1) pos = pos.clone().addScaledVector(d.normalize(), 26);
    switch (kind) {
      case 'fire': for (let i = 0; i < 4; i++) P({ pos: pos.clone().add(new THREE.Vector3(rnd(-16, 16), rnd(-10, 6), rnd(-16, 16))), vel: new THREE.Vector3(rnd(-30, 30), rnd(140, 240), rnd(-30, 30)), drag: 1.4, life: rnd(0.3, 0.45), size0: rnd(40, 56), size1: 14, rot: rnd(-15, 15), c0: [1, 0.62, 0.22, 1], c1: [0.95, 0.25, 0.04, 1], fadeOut: 0.5, tex: 'FX_FlameUp', kind: 'add', glow: 1.6 });
        this.glowAt(pos, [1, 0.38, 0.08], 90, 0.15); break;
      case 'ice': for (let i = 0; i < 6; i++) P({ mode: 'streak', pos: pos.clone(), vel: vrand().multiplyScalar(rnd(220, 420)), drag: 3, gravity: 600, life: rnd(0.25, 0.45), size0: rnd(8, 12), size1: 3, stretch: 3, c0: [1, 1, 1, 1], c1: [0.55, 0.85, 1, 1], fadeOut: 0.4, tex: 'FX_Shard' });
        P({ pos: pos.clone(), life: 0.3, size0: 26, size1: 70, rot: rnd(0, 60), c0: [0.95, 1, 1, 1], c1: [0.55, 0.85, 1, 0], fadeOut: 0.6, tex: 'FX_Snow', kind: 'add', glow: 1.5 }); break;
      case 'blood': for (let i = 0; i < 4; i++) P({ mode: 'streak', pos: pos.clone(), vel: new THREE.Vector3(rnd(-260, 260), rnd(120, 320), rnd(-260, 260)), gravity: 1700, life: 0.7, size0: 10, size1: 7, stretch: 3, c0: [0.75, 0.05, 0.08, 1], fadeOut: 0.1, tex: 'FX_Drop' });
        P({ pos: pos.clone(), life: 0.25, size0: 30, size1: 70, rot: rnd(0, 360), c0: [0.8, 0.08, 0.1, 0.9], c1: [0.5, 0, 0, 0], fadeOut: 0.7, tex: 'FX_BloodSpray' }); break;
      case 'shock': for (let i = 0; i < 2; i++) P({ pos: pos.clone().add(vrand().multiplyScalar(14)), life: 0.1 + i * 0.04, size0: 46, size1: 66, rot: rnd(0, 360), c0: [1, 1, 1, 1], c1: [0.6, 0.65, 1, 0], tex: 'FX_Zap', kind: 'add', glow: 2.5 });
        for (let i = 0; i < 4; i++) P({ mode: 'streak', pos: pos.clone(), vel: vrand().multiplyScalar(rnd(220, 420)), drag: 4, life: rnd(0.12, 0.22), size0: 4, size1: 3, stretch: 3, c0: [0.95, 0.95, 1, 1], c1: [0.6, 0.7, 1, 1], fadeOut: 0.3, tex: 'FX_Spark', kind: 'add', glow: 2 });
        this.glowAt(pos, [0.6, 0.65, 1], 90, 0.1); break;
      case 'mark': P({ pos: pos.clone(), life: 0.4, size0: 90, size1: 40, c0: [1, 0.35, 0.45, 1], c1: [1, 0.2, 0.3, 0], fadeOut: 0.5, tex: 'FX_Ring', kind: 'add', glow: 2 }); break;
      case 'echo': P({ pos: pos.clone(), life: 0.3, size0: 30, size1: 120, c0: [1, 1, 1, 0.9], c1: [1, 0.75, 0.85, 0], fadeOut: 0.7, tex: 'FX_Ring', kind: 'add', glow: 1.5 }); break;
      case 'stagger': P({ pos: pos.clone(), life: 0.22, size0: 90, size1: 115, rot: rnd(-40, 40), c0: [1, 0.35, 0.4, 1], c1: [0.7, 0.05, 0.1, 0], fadeOut: 0.6, tex: 'FX_Slash', kind: 'add', glow: 1.5 }); break;
      case 'pin': P({ pos: pos.clone(), life: 0.18, size0: 40, size1: 70, rot: rnd(0, 360), c0: [1, 1, 1, 1], c1: [0.8, 0.85, 1, 0], tex: 'FX_Star2', kind: 'add', glow: 2 }); break;
    }
  }
  // a line held between two points for as long as it is renewed (a tether, a bolt): steady, unlike a tracer's flash
  beam(a, b, color, width, life, solid) {
    const d = new THREE.Vector3().subVectors(b, a), len = d.length(); if (len < 1) return; d.divideScalar(len);
    this.add({ mode: 'streak', axis: d, pos: a.clone().add(b).multiplyScalar(0.5), life, size0: width, size1: width, stretch: len / width, c0: [color[0], color[1], color[2], solid ? 1 : 0.85], fadeOut: 0.15, tex: solid ? 'FX_Disc' : 'FX_Spark', kind: solid ? 'fx' : 'add', glow: solid ? 0 : 1.8 });
  }
  // something flying from a point to the player's eye: life stolen (red motes), scrap (a green-grey chip), a status
  // turned into cooldown (a blue spark). Kept to a few.
  toward(kind, from, to) {
    const C = { leech: [[1, 0.35, 0.45], 'FX_Glow', 20], scrap: [[0.62, 1, 0.75], 'FX_Coin', 22], sink: [[0.55, 0.75, 1], 'FX_Spark', 22] }[kind]; if (!C) return;
    const n = kind === 'scrap' ? 1 : 2;
    for (let i = 0; i < n; i++) { const p = from.clone().add(new THREE.Vector3(rnd(-20, 20), rnd(20, 60), rnd(-20, 20))), t = rnd(0.35, 0.5), v = to.clone().sub(p).divideScalar(t);
      this.add({ pos: p, vel: v, life: t, size0: C[2], size1: C[2] * 0.6, rot: rnd(0, 360), rotVel: kind === 'scrap' ? 400 : 0, c0: [C[0][0], C[0][1], C[0][2], 1], c1: [C[0][0], C[0][1], C[0][2], 0.4], fadeOut: 0.25, tex: C[1], kind: 'add', glow: 1.6 }); }
  }
  // (NOTES 499) a blast out of the hand (wave.js): the front, dust that rolls along with it, grit thrown up, a few hard streaks. kind: air | warp (the Mage's, folded, no grit) | gild (gold, no dust)
  wave(at, yaw, reach, arc, color, kind = 'air') {
    const g = this.floorAt(at), A = Math.min(360, arc) * Math.PI / 180, all = arc >= 360, warp = kind === 'warp', gild = kind === 'gild'; if (at.y - g.y > 260) g.y = at.y - 150;
    this.waves.add(g, yaw, reach, arc, color, { life: 0.4, h: gild ? 120 : 175, fold: warp ? 1 : 0 }); this.waves.add(g, yaw, reach * 0.8, arc * (all ? 1 : 0.86), warp ? [color[0] * 0.75, color[1] * 0.8, color[2]] : lerpC(color, [1, 1, 1], 0.4), { life: 0.36, h: gild ? 70 : 105, delay: 0.07, fold: warp ? 1 : 0 });
    Lights.flash(new THREE.Vector3(g.x + Math.sin(yaw) * (all ? 0 : 160), g.y + 110, g.z + Math.cos(yaw) * (all ? 0 : 160)), new THREE.Color(color[0], color[1], color[2]), Math.min(900, reach * 1.1), 0.9, 0.24);
    const n = all ? 16 : Math.max(6, Math.round(11 * A / 1.7)), dir = (i, m) => { const a = yaw + (all ? (i + Math.random()) / m * 6.283 : ((i + Math.random()) / m - 0.5) * A); return new THREE.Vector3(Math.sin(a), 0, Math.cos(a)); };
    if (!gild) for (let i = 0; i < n; i++) { const d = dir(i, n), k = rnd(0.8, 1.15); this.puffs.add({ pos: g.clone().addScaledVector(d, 120).add(new THREE.Vector3(0, 14, 0)), vel: d.multiplyScalar(reach * 3.1 * k).add(new THREE.Vector3(0, rnd(10, 50), 0)), drag: 3.6, life: rnd(0.5, 0.8), size0: 34, size1: rnd(80, 120), c0: warp ? [0.62, 0.52, 0.78, 0.45] : [0.78, 0.7, 0.56, 0.5], c1: warp ? [0.5, 0.42, 0.7, 1] : [0.82, 0.75, 0.62, 1] }); }
    if (!warp) for (let i = 0; i < 7; i++) { const d = dir(i, 7), v = d.clone().multiplyScalar(rnd(260, 700)).add(new THREE.Vector3(0, rnd(280, 620), 0)); this.chips.add({ kind: gild ? 1 : 0, pos: g.clone().addScaledVector(d, rnd(120, reach * 0.55)).add(new THREE.Vector3(0, 8, 0)), vel: v, size: rnd(9, 20), life: rnd(0.9, 1.5), floor: g.y, c: gild ? [1, 0.78, 0.3] : [0.46, 0.36, 0.26], inner: gild ? [1, 0.88, 0.5] : [0.32, 0.24, 0.18], glow: gild ? 0.6 : 0 }); }
    for (let i = 0; i < (all ? 18 : 12); i++) { const d = dir(i, all ? 18 : 12); d.y = rnd(-0.03, 0.16); this.add({ mode: 'streak', pos: new THREE.Vector3(at.x, g.y + rnd(50, 130), at.z).addScaledVector(d, 130), vel: d.multiplyScalar(reach * rnd(3.4, 5)), drag: 4.2, life: rnd(0.2, 0.32), size0: 7, size1: 3, stretch: 9, c0: [...lerpC(color, [1, 1, 1], 0.5).slice(0, 3), 0.8], c1: [color[0], color[1], color[2], 0], tex: 'FX_Spark', kind: 'add', glow: 1.6 }); }
  }
  // rings of light flying from p along d, opening from r0 to r1 across
  rings(p, d, r0, r1, dist, color, n = 3, life = 0.42, fold = 1) { for (let i = 0; i < n; i++) this.waves.ring(p, d, r0, r1 * (1 - 0.12 * i), dist, life, i * 0.06, i % 2 ? lerpC(color, [1, 1, 1], 0.45) : color, fold); }
  // a blow to the ground: it cracks, dust rolls out low, and chips of it are thrown up
  quake(pos, R, color = [0.7, 0.6, 0.48], front = true) {
    const f = this.floorAt(pos);
    this.decal('FX_Crack', f, UP, R * 1.15, [1, 1, 1, 0.5], 9, true);   /* (NOTES 485) laid over the floor as a shade of it: cut out in black it looked like a scribble */
    if (front) this.ground(f, 'FX_Shock', R * 0.2, R, lerpC(color, [1, 1, 1], 0.5), 0.3, { glow: 1.6 });
    this.dust(f, color, R * 0.5);
    for (let i = 0; i < 12; i++) { const a = rnd(0, 6.283), d = R * rnd(0.1, 0.7), sz = rnd(10, 22); this.add({ pos: new THREE.Vector3(f.x + Math.cos(a) * d, f.y + 6, f.z + Math.sin(a) * d), vel: new THREE.Vector3(Math.cos(a) * rnd(60, 220), rnd(380, 820), Math.sin(a) * rnd(60, 220)), gravity: 2100, life: 1.1, size0: sz, size1: sz, rot: rnd(0, 360), rotVel: rnd(-500, 500), groundY: f.y, bounce: 0.3, fadeOut: 0.25, c0: [color[0] * 0.55, color[1] * 0.55, color[2] * 0.55, 1], tex: 'FX_Hole', kind: 'sprite' }); }
  }
  // a turning circle of script on the floor: an aura, a ward, a field that lasts
  rune(pos, R, color, life = 0.8) {
    const f = this.floorAt(pos);
    this.ground(f, 'FX_Rune', R * 0.85, R, color, life, { spin: 0.9, fadeIn: 0.12, fadeOut: 0.4, glow: 2 });
    this.ground(f, 'FX_Disc', R * 0.9, R * 0.9, [color[0], color[1], color[2], 0.12], life, { fadeIn: 0.12, fadeOut: 0.4, glow: 1 });
  }
  heal(pos, color = [0.5, 1, 0.6]) {
    for (let i = 0; i < 5; i++) this.add({ pos: pos.clone().add(new THREE.Vector3(rnd(-40, 40), rnd(-50, 10), rnd(-40, 40))), vel: new THREE.Vector3(0, rnd(90, 170), 0), drag: 0.8, delay: i * 0.05, life: rnd(0.6, 0.9), size0: rnd(12, 20), size1: 8, c0: [color[0], color[1], color[2], 1], c1: [color[0], color[1], color[2], 0], fadeOut: 0.6, tex: 'FX_Cross', kind: 'add', glow: 2 });
  }
  gold(pos, R = 160) {
    const f = this.floorAt(pos); this.coins(pos, 8);
    this.ground(f, 'FX_Shock', R * 0.2, R, [1, 0.85, 0.3], 0.3);
    for (let i = 0; i < 6; i++) this.add({ pos: pos.clone().add(new THREE.Vector3(rnd(-50, 50), rnd(-20, 60), rnd(-50, 50))), delay: i * 0.04, life: 0.3, size0: 10, size1: 44, rot: rnd(0, 360), rotVel: 200, c0: [1, 0.95, 0.6, 1], c1: [1, 0.8, 0.2, 0], fadeOut: 0.6, tex: 'FX_Star2', kind: 'add', glow: 2.4 });
  }
  // a killing mark: a skull that jumps up off the body and is gone
  execute(pos, color = [1, 0.3, 0.25]) {
    this.add({ pos: pos.clone().add(new THREE.Vector3(0, 40, 0)), vel: new THREE.Vector3(0, 240, 0), drag: 3, life: 0.6, size0: 46, size1: 90, c0: [1, 1, 1, 1], c1: [color[0], color[1], color[2], 0], fadeOut: 0.5, tex: 'FX_SkullFx', glow: 1.2 });
    this.add({ pos: pos.clone().add(new THREE.Vector3(0, 40, 0)), life: 0.14, size0: 120, size1: 200, rot: rnd(0, 360), c0: [color[0], color[1], color[2], 1], c1: [color[0], color[1], color[2], 0], tex: 'FX_Star', kind: 'add', glow: 2 });
  }
  gibs(pos, body, scale, count) {
    const ground = this.groundY(pos, 900);
    const kinds = ['FX_Gib_Meat_0', 'FX_Gib_Meat_1', 'FX_Gib_Bone', 'FX_Gib_Meat_0', 'FX_Gib_Eye', 'FX_Gib_Meat_1'];
    const n = Math.min(40, Math.max(3, count));
    for (let i = 0; i < n; i++) {
      const v = vrand(); v.y = v.y * 0.4 + 0.9;
      const sz = rnd(16, 30) * scale;
      const skin = i % 4 === 1 ? [...lerpC(body, [1, 1, 1], 0.15)] : [1, 1, 1, 1];
      this.add({ pos: pos.clone().addScaledVector(vrand(), 25 * scale), vel: v.normalize().multiplyScalar(rnd(400, 950) * Math.sqrt(scale)), gravity: 2200, life: rnd(9, 14),
        size0: sz, size1: sz, rot: rnd(0, 360), rotVel: rnd(-720, 720), groundY: ground, bounce: 0.3, settle: true, splat: i % 3 === 0, fadeOut: 0.1, c0: skin, tex: kinds[i % kinds.length], kind: 'sprite' });
    }
    for (let i = 0; i < 8; i++) {
      this.add({ pos: pos.clone(), vel: vrand().multiplyScalar(rnd(150, 500) * scale).add(new THREE.Vector3(0, 150, 0)), drag: 4, gravity: 500, life: rnd(0.3, 0.55),
        size0: 40 * scale, size1: 90 * scale, rot: rnd(0, 360), c0: [1, 1, 1, 1], c1: [0.7, 0.7, 0.7, 0], fadeOut: 0.6, tex: 'FX_BloodSpray' });
    }
    this.add({ pos: pos.clone(), life: 0.12, size0: 110 * scale, size1: 160 * scale, rot: rnd(0, 360), c0: [1, 1, 1, 1], c1: [1, 1, 1, 0], tex: 'FX_Slash', glow: 0.5 });
    this.bloodPool(pos, 110 * scale);
  }
  fleshHit(pos, dir, scale, heavy) {
    const d = dir.lengthSq() > 0 ? dir.clone().normalize() : UP.clone();
    const s0 = (heavy ? 90 : 60) * scale;
    this.add({ pos: pos.clone().addScaledVector(d, -10), life: heavy ? 0.11 : 0.08, size0: s0, size1: s0 * 1.35, rot: rnd(0, 360), c0: [1, 1, 1, 1], c1: [1, 1, 1, 0], fadeOut: 0.4, tex: 'FX_Slash', glow: 0.5 });
    for (let i = 0; i < (heavy ? 5 : 3); i++) {
      const v = d.clone().addScaledVector(vrand(), 0.6).add(new THREE.Vector3(0, 0.25, 0)).normalize().multiplyScalar(rnd(300, 700));
      const sz = rnd(22, 40) * scale;
      this.add({ pos: pos.clone(), vel: v, drag: 5, gravity: 900, life: rnd(0.22, 0.4), size0: sz, size1: sz * 1.8, rot: rnd(0, 360), c0: [1, 1, 1, 1], c1: [0.8, 0.8, 0.8, 0], fadeOut: 0.5, tex: 'FX_BloodSpray' });
    }
    const ground = this.groundY(pos, 600);
    for (let i = 0; i < (heavy ? 3 : 1); i++) {
      const v = d.clone().addScaledVector(vrand(), 0.5).add(new THREE.Vector3(0, 0.6, 0)).normalize().multiplyScalar(rnd(250, 550));
      const sz = rnd(9, 15);
      this.add({ pos: pos.clone(), vel: v, gravity: 2000, life: 1.5, size0: sz, size1: sz, groundY: ground, splat: true, c0: [0.75, 0.06, 0.09, 1], fadeOut: 0, tex: 'FX_Disc' });
    }
  }
  sparks(pos, normal, color, count) {
    const n = normal.lengthSq() > 0 ? normal.clone().normalize() : UP.clone();
    for (let i = 0; i < Math.max(2, count); i++) {
      this.add({ mode: 'streak', pos: pos.clone().addScaledVector(n, 2), vel: n.clone().addScaledVector(vrand(), 0.75).normalize().multiplyScalar(rnd(500, 1300)), gravity: 1600, drag: 2,
        life: rnd(0.12, 0.28), size0: 5, size1: 5, stretch: 7, c0: [...lerpC(color, [1, 1, 1], 0.4)], c1: [color[0], color[1], color[2], 1], fadeOut: 0.3, tex: 'FX_Spark', kind: 'add', glow: 2 });
    }
    this.add({ pos: pos.clone().addScaledVector(n, 4), life: 0.07, size0: 26, size1: 36, rot: rnd(0, 360), c0: [1, 0.95, 0.7, 1], c1: [1, 0.7, 0.3, 0], tex: 'FX_Star2', glow: 0.8 });
    this.add({ pos: pos.clone().addScaledVector(n, 8), vel: n.clone().multiplyScalar(90).add(new THREE.Vector3(0, 30, 0)), drag: 2, life: rnd(0.35, 0.6), size0: 18, size1: 46, rot: rnd(0, 360),
      c0: [0.75, 0.72, 0.66, 0.85], c1: [0.6, 0.58, 0.55, 0], tex: 'FX_Puff' });
    this.decal('FX_Hole', pos, n, rnd(9, 14), [1, 1, 1, 1], 14);
  }
  dust(pos, color, radius) {
    const n = Math.min(14, Math.max(4, Math.round(radius / 13)));
    const light = lerpC(color, [0.8, 0.77, 0.7], 0.38);   // (NOTES 503) its own colour, and torn from the start: it came as a row of pale round balls
    for (let i = 0; i < n; i++) {
      const a = rnd(0, Math.PI * 2);
      const out = new THREE.Vector3(Math.cos(a), 0, Math.sin(a));
      this.add({ pos: pos.clone().addScaledVector(out, radius * 0.3).add(new THREE.Vector3(0, 10, 0)), vel: out.multiplyScalar(radius * rnd(2.5, 4)).add(new THREE.Vector3(0, rnd(40, 120), 0)),
        drag: 4, life: rnd(0.5, 0.95), size0: radius * 0.36, size1: radius * rnd(0.7, 1.1), rot: rnd(0, 360), rotVel: rnd(-40, 40), c0: [light[0], light[1], light[2], 0.54], c1: [light[0], light[1], light[2], 0], fadeOut: 0.6, tex: 'FX_Puff' });
    }
  }
  debris(tex, pos, vel, size, life, spin, settle, sprObj = null, atlasKind = 'sprite', flip = false) {
    this.add({ pos: pos.clone(), vel: vel.clone(), gravity: 2100, life, size0: size, size1: size, rot: rnd(-20, 20), rotVel: spin, groundY: this.groundY(pos, 900), bounce: 0.35, settle,
      fadeOut: 0.1, tex, sprObj, kind: atlasKind, flip, stretch: sprObj ? sprObj.h / sprObj.w : 1 });
  }
  coins(pos, count) {
    const ground = this.groundY(pos, 600);
    for (let i = 0; i < Math.min(12, Math.max(1, count)); i++) {
      const v = vrand(); v.y = v.y * 0.3 + 1.2;
      this.add({ pos: pos.clone(), vel: v.normalize().multiplyScalar(rnd(350, 650)), gravity: 2000, life: rnd(0.7, 1), size0: 16, size1: 16, groundY: ground, bounce: 0.45, rotVel: rnd(-300, 300), fadeOut: 0.3, tex: 'FX_Coin', glow: 0.4 });
    }
  }
  decal(tex, pos, normal, size, tint = [1, 1, 1, 1], life = 20, translucent = false) {
    if (this.sap && tex.startsWith('FX_Blood_')) { const S = this.sap; tex = 'FX_Puff'; tint = [S.flesh[0] * 0.5 + 0.05, S.flesh[1] * 0.5 + 0.04, S.flesh[2] * 0.5 + 0.03, 0.85]; }
    const n = _dn.copy(normal).normalize(), F = this.oldD || (this.oldD = []);
    const D = F.pop() || { mode: 'fixed', right: new THREE.Vector3(), up: new THREE.Vector3(), pos: new THREE.Vector3(), life: 0, age: 0, delay: 0, size0: 0, size1: 0, stretch: 1, c0: null, c1: null, fadeIn: 0, fadeOut: 0.08, kind: 'sprite', spr: null, glow: 0, rot: 0 };      // (NOTES 615: used again)
    decalBasis(n, rnd(0, 360), D.right, D.up); D.pos.copy(pos).addScaledVector(n, 0.8 + (this.serial++ % 12) * 0.12); D.life = life; D.age = 0; D.size0 = D.size1 = size; D.c0 = D.c1 = tint; D.kind = translucent ? 'fx' : 'sprite'; D.spr = sprite(tex);
    this.decals.push(D);
    if (this.decals.length > 160) F.push(this.decals.shift());
  }
  bloodPool(near, size) {
    const h = this.game.phys.raycastDown(new THREE.Vector3(near.x, near.y + 20, near.z), 920);
    if (!h) return;
    this.decal('FX_Blood_' + Math.floor(Math.random() * 4), h.point, h.normal, size, [1, 1, 1, 1], 26);
  }
}

// (NOTES 336) co-op: what your abilities draw is drawn for your partners too. While Fx.rec is a list, each top-level call
// to one of these (not the calls they make inside) is written down as [name, args]; the player sends the list a few
// times a second and a partner's game calls the same thing (net.js onAbility). Vectors go as {v:[x,y,z]}; a call that
// carries anything else that cannot be sent (a mesh, a texture, a function) is left out.
const MIRROR = ['geyser', 'pin', 'add', 'flash', 'glowAt', 'puff', 'explosion', 'mistBurst', 'tracer', 'arc', 'ground', 'ring', 'wave', 'rings', 'fireBurst', 'frostBurst', 'shockStrike', 'beam', 'toward', 'quake', 'rune', 'heal', 'dust', 'sparks', 'decal', 'execute'];
const r2 = (n) => Math.round(n * 100) / 100;
export function fxPack(x, d = 0) {
  if (x === null || x === undefined || typeof x === 'boolean' || typeof x === 'string') return x;
  if (typeof x === 'number') return Number.isFinite(x) ? r2(x) : 0;
  if (x && x.isVector3) return { v: [Math.round(x.x), Math.round(x.y), Math.round(x.z)] };
  if (d > 2 || typeof x !== 'object' || x.isObject3D || x.isTexture || x.isMaterial) throw 0;
  if (Array.isArray(x)) return x.slice(0, 8).map((y) => fxPack(y, d + 1));
  const o = {}; for (const k in x) { const y = x[k]; if (typeof y === 'function') throw 0; if (k === 'sprObj' || k === 'spr' || k === 'follow' || k === 'onDie') throw 0; o[k] = fxPack(y, d + 1); } return o;
}
export function fxUnpack(x, d = 0) {
  if (x === null || typeof x !== 'object' || d > 3) return x;
  if (Array.isArray(x)) return x.map((y) => fxUnpack(y, d + 1));
  if (Array.isArray(x.v) && x.v.length === 3 && Object.keys(x).length === 1) return new THREE.Vector3(+x.v[0] || 0, +x.v[1] || 0, +x.v[2] || 0);
  const o = {}; for (const k in x) o[k] = fxUnpack(x[k], d + 1); return o;
}
export const FX_MIRROR = new Set(MIRROR);
for (const k of MIRROR) {
  const f = Fx.prototype[k]; if (typeof f !== 'function') continue;
  Fx.prototype[k] = function (...a) {
    if (this.rec && !this.recIn && this.rec.length < 400) { try { this.rec.push([k, a.map((y) => fxPack(y))]); } catch (e) { /* cannot be sent: drawn here only */ } }
    this.recIn = (this.recIn || 0) + 1; try { return f.apply(this, a); } finally { this.recIn--; }
  };
}
