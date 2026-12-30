// (NOTES 453) What comes up through the floor, or down on it, where a mark was laid (entities.js Hazards.marker, by its look):
//   3 a clump of thorns, root brown with bright tips, up and gone again     4 a chandelier: it hangs over the mark, shakes, and falls
// Everybody draws these for themselves from the mark, so a teammate sees what the host does.
import * as THREE from 'three';
import { PRIM, shapeId } from './world.js';
import { toonMaterial } from './render.js';
import { shape } from './propkit.js';
import { chandelier, chandGlowInto } from './props_keep.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z), MAX = 72, UP = 0.09, STAY = 0.62, DOWN = 0.4;
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _y = V3(0, 1, 0), _p = V3(), _s = V3();
// thorns: curved, crossed, thick at the foot. One unit across; drawn all together
const thornClump = () => ['thornclump', shape((G) => { for (let i = 0; i < 8; i++) { const a = i * 2.4, q = i ? 24 + 58 * Math.sqrt(i / 8) : 0, x = Math.cos(a) * q, y = Math.sin(a) * q, h = 178 - q * 0.75 + 26 * ((i * 5) % 3), b = a + 2.1 + (i % 3) * 0.5, w = 13 - q * 0.05, k = 16 + 7 * (i % 3), P = [[x, y, -14], [x + Math.cos(b) * k * 0.2, y + Math.sin(b) * k * 0.2, h * 0.36], [x + Math.cos(b) * k, y + Math.sin(b) * k, h * 0.72], [x + Math.cos(b) * k * 2.7, y + Math.sin(b) * k * 2.7, h]]; G.tube(P, (t) => w * (1 - t) ** 0.8 + 0.6, (t) => (t > 0.8 ? 0xf0a040 : t > 0.6 ? 0xa06a3c : 0x5c3f2a), { S: 5, M: 7, caps: 'flat' }); if (i % 2) G.tube([[x + Math.cos(b) * k * 0.3, y + Math.sin(b) * k * 0.3, h * 0.42], [x - Math.cos(b) * 22, y - Math.sin(b) * 22, h * 0.56]], (t) => 5.5 * (1 - t) + 0.4, 0x7c5434, { S: 4, M: 2, caps: 'flat' }); } })];
let TH = null; const LIST = [], FALLS = [];
function thornMesh(G) { if (!TH || TH.parent !== G.scene) { if (TH) TH.removeFromParent(); TH = new THREE.InstancedMesh(PRIM.GEOS[shapeId(...thornClump())], toonMaterial({ vcol: true, double: true }), MAX); TH.frustumCulled = false; TH.count = 0; TH.instanceMatrix.setUsage(THREE.DynamicDrawUsage); G.scene.add(TH); } return TH; }
function thornsUp(G, H) {
  thornMesh(G); if (LIST.length >= MAX) LIST.shift(); LIST.push({ p: H.pos.clone(), t: 0, r: H.radius / 105, yaw: Math.random() * 6.283, h: 0.85 + Math.random() * 0.3 });
  G.fx.dust(H.pos.clone().add(V3(0, 16, 0)), [0.56, 0.47, 0.37], H.radius); G.audio.playAt('S_HitWall', H.pos, 0.6, 1.1, 0.15); if (Math.random() < 0.5) G.audio.playAt('S_Swing', H.pos, 0.6, 0.6, 0.15);
}
// (NOTES 457) a sac of spores comes down and goes off: a green clap and a puff of it, gone at once
function sporeBurst(G, H) {
  const at = H.pos.clone().add(V3(0, 40, 0)), fx = G.fx; G.audio.playAt('S_Gib', H.pos, 0.8, 0.75, 0.15); G.audio.playAt('S_Splat', H.pos, 0.8, 0.7, 0.15); fx.flash(at, [0.75, 1, 0.35], H.radius * 1.5, 0.14, true); const R = G.descent && G.descent.rule; if (R && R.splash) R.splash(H.pos, 0.9);
  for (let i = 0; i < 9; i++) { const a = Math.random() * 6.283, s = H.radius * (0.7 + Math.random()), w = Math.random(); fx.add({ pos: at.clone(), vel: V3(Math.cos(a) * s, 120 + Math.random() * 260, Math.sin(a) * s), drag: 2.4, gravity: 260, life: 0.75, size0: 60, size1: 150, rot: Math.random() * 360, c0: [0.6 + 0.3 * w, 0.72 + 0.2 * w, 0.28, 0.95], c1: [0.42, 0.5, 0.2, 0], fadeOut: 0.6, tex: 'FX_Puff' }); }
}
// a chandelier over a mark. It is there from the start of the warning, lets go for the last half second, and lies broken a while
const FALL = 0.5, HANG = 1000;
let GLOW = null;
function hang(G, H) {
  const o = new THREE.Group(), R = 170; o.add(new THREE.Mesh(PRIM.GEOS[shapeId(...chandelier(R, 340))], toonMaterial({ vcol: true, double: true }))); GLOW = GLOW || toonMaterial({ vcol: true, double: true, glow: 1.5 }); const f = new THREE.Mesh(PRIM.GEOS[shapeId('chdrop', shape((g) => chandGlowInto(g, R)))], GLOW); o.add(f); o.position.copy(H.pos); o.position.y += HANG; G.scene.add(o);
  const F = { o, f, H, t: 0, seed: Math.random() * 9, down: -1 }; FALLS.push(F); return F;
}
// (NOTES 478) the Lamplighter's gas: it hangs over the mark, thicker and thicker, and goes off
const CLOUDS = [];
function cloud(G, H) { CLOUDS.push({ H, t: 0, n: 0 }); G.audio.playAt('S_Gas', H.pos, 0.5, 1.5, 0.15); }
function cloudTick(G, dt) { for (let i = CLOUDS.length - 1; i >= 0; i--) { const Q = CLOUDS[i], H = Q.H, k = H.age / H.delay; if (H.age >= H.delay) { CLOUDS.splice(i, 1); continue; } Q.n -= dt; if (Q.n > 0) continue; Q.n = 0.075 - 0.035 * k; const a = Math.random() * 6.283, r = Math.sqrt(Math.random()) * H.radius * 0.82, s = 0.7 + 0.6 * Math.random(); G.fx.add({ pos: H.pos.clone().add(V3(Math.cos(a) * r, 26 + 60 * Math.random(), Math.sin(a) * r)), vel: V3((Math.random() - 0.5) * 40, 20 + 46 * Math.random(), (Math.random() - 0.5) * 40), drag: 0.6, life: 0.95, size0: 74 * s, size1: 190 * s, rot: Math.random() * 360, rotVel: (Math.random() - 0.5) * 50, c0: [0.8, 0.84, 0.36, 0.34 + 0.24 * k], c1: [0.66, 0.74, 0.3, 0], fadeIn: 0.2, fadeOut: 0.6, tex: 'FX_Smoke' }); } }
export const LOOKS = { 7: { warn: cloud, hit(G, H) { const at = H.pos.clone().add(V3(0, 60, 0)); G.fx.explosion(at, H.radius, [1, 0.62, 0.2], false, false); G.audio.playAt('S_Explosion', H.pos, 0.75, 1.25, 0.12); G.audio.playAt('S_Flame', H.pos, 0.7, 1.1, 0.1); } }, 5: { hit(G, H) { const R = G.descent && G.descent.rule; if (R && R.splash) R.splash(H.pos, Math.max(0.9, Math.min(3, H.radius / 170))); else G.fx.dust(H.pos.clone().add(V3(0, 20, 0)), [0.5, 0.44, 0.34], H.radius); } }, 6: { hit: sporeBurst }, 3: { hit: thornsUp }, 4: { warn: hang, hit(G, H) { const F = FALLS.find((q) => q.H === H); if (F) { F.down = 0; F.o.position.set(H.pos.x, H.pos.y + 40, H.pos.z); F.f.visible = false; } const at = H.pos.clone().add(V3(0, 30, 0)); G.fx.dust(at, [0.62, 0.55, 0.45], H.radius * 1.2); G.fx.sparks(at, V3(0, 1, 0), [1, 0.75, 0.35], 26); G.audio.playAt('S_ShieldBreak', H.pos, 1.1, 0.7, 0.1); G.audio.playAt('S_HitWall', H.pos, 1, 0.5, 0.1); G.audio.playAt('S_Slam', H.pos, 0.9, 0.8, 0.1); for (let i = 0; i < 12; i++) { const a = Math.random() * 6.283, k = Math.random(); G.fx.add({ pos: at.clone(), vel: V3(Math.cos(a) * (180 + 360 * k), 240 + 320 * Math.random(), Math.sin(a) * (180 + 360 * k)), grav: 1200, life: 0.8, size0: 20, size1: 10, c0: i % 3 ? [0.85, 0.65, 0.25, 1] : [1, 0.8, 0.4, 1], c1: [0.6, 0.45, 0.2, 0.4], tex: 'FX_Puff' }); } } } };
// (NOTES 577) what other files keep going on the floor by themselves: { tick(G, dt), clear() }
export const TICKS = [];
export function looksTick(G, dt) {
  for (const T of TICKS) T.tick(G, dt);
  if (CLOUDS.length) cloudTick(G, dt);
  if (LIST.length || (TH && TH.count)) {
    let n = 0; for (let i = LIST.length - 1; i >= 0; i--) { LIST[i].t += dt; if (LIST[i].t > UP + STAY + DOWN) LIST.splice(i, 1); }
    for (const Q of LIST) { const u = Q.t < UP ? Q.t / UP : Q.t < UP + 0.08 ? 1.12 - 0.12 * (Q.t - UP) / 0.08 : Q.t < UP + STAY ? 1 : Math.max(0, 1 - (Q.t - UP - STAY) / DOWN), k = u * u * (3 - 2 * Math.min(1, u)); _q.setFromAxisAngle(_y, Q.yaw); TH.setMatrixAt(n++, _m.compose(_p.copy(Q.p).setY(Q.p.y - (1 - Math.min(1, k)) * 60), _q, _s.set(Q.r, Math.max(0.02, k) * Q.h * Math.min(1.25, Q.r), Q.r))); } TH.count = n; TH.visible = n > 0; TH.instanceMatrix.needsUpdate = true;
  }
  for (let i = FALLS.length - 1; i >= 0; i--) { const F = FALLS[i], H = F.H, o = F.o; F.t += dt;
    if (F.down < 0) { const left = H.delay - H.age, a = Math.min(1, F.t / 0.25); if (H.age > H.delay + 0.3) F.down = 9; const s = Math.sin(F.t * 24 + F.seed) * 0.05 * Math.min(1, F.t * 2); o.scale.setScalar(0.3 + 0.7 * a); if (left > FALL) { o.position.y = H.pos.y + HANG; o.rotation.set(s, F.t * 0.4, s * 0.8); } else { const u = 1 - Math.max(0, left) / FALL; o.position.y = H.pos.y + 40 + (HANG - 40) * (1 - u * u); o.rotation.set(0.12 * u, o.rotation.y + dt * 1.6, 0.1 * u); } }
    else { F.down += dt; const u = Math.min(1, F.down / 0.18); o.rotation.x = 0.12 + 0.1 * u; o.rotation.z = 0.1 - 0.24 * u; o.scale.set(1 + 0.12 * u, Math.max(0.05, 1 - 0.62 * u) * Math.max(0.02, 1 - Math.max(0, F.down - 0.9) / 0.4), 1 + 0.12 * u); if (F.down > 1.3) { o.removeFromParent(); FALLS.splice(i, 1); } }
  }
}
export function looksClear() { for (const T of TICKS) T.clear(); LIST.length = CLOUDS.length = 0; if (TH) TH.count = 0; for (const F of FALLS) F.o.removeFromParent(); FALLS.length = 0; }
