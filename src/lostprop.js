// (NOTES 473) Lost property. What the Big Folk left on the platform still works, and a label hangs by each thing with a target on it. Shoot it:
//   jack    a jack-in-the-box: up he comes, and he knocks about whoever is near for six seconds; then he is a while being wound down again
//   gram    a gramophone: as long as the record lasts, everything that can hear it has to dance, and does nothing else
//   rocket  a crate of fireworks: ten of them, into the thick of the horde
//   trap    a rat trap: it goes off under whatever walks on it, or when it is shot, and sets itself again
// None of them does a gnome any harm. The host says when each goes off (its target's state) and who is hit; everyone plays the same thing.
import * as THREE from 'three';
import { ease } from './rules.js';
import { V3, TAU, rnd, clamp } from './rules_journey.js';
import { V, R as Rot } from './mapkit.js';
import * as P from './props_lost.js';

const B = P.JB, lerp = (a, b, t) => a + (b - a) * t, UP = V3(0, 1, 0), WAIT = { jack: 12, gram: 20, rocket: 22, trap: 6.5 }, LAST = { jack: 6.2, gram: 6.6, rocket: 3.6, trap: 0.5 }, HP = { jack: 0.7, gram: 0.7, rocket: 0.7, trap: 0.25 };
export const HEAR = 1500;   // how far the music carries
const STARS = [[1, 0.35, 0.25], [1, 0.8, 0.3], [0.45, 0.85, 1], [0.55, 1, 0.5], [1, 0.55, 0.8]], WOOD = [[0.82, 0.66, 0.4], [0.62, 0.44, 0.26], [0.93, 0.86, 0.68]];
export class Lost {
  constructor(Ru, i, [kind, x, y, yaw = 0]) {
    Object.assign(this, { R: Ru, i, kind, x, y, yaw, st: 0, t: 0, back: 0, sw: rnd(0, 6), j: 0 }); const z = (this.z = Ru.gh(x, y)), G = (this.G = new THREE.Group()), pc = (p, o = G, a = 0, b = 0, c = 0, w = 0, s = 1, g = 0) => Ru.piece(p, o, a, b, c, w, s, g), grp = (o, a, b, c) => { const g = new THREE.Group(); g.position.copy(V(a, b, c).to3()); o.add(g); return g; }; G.position.copy(Ru.abs(x, y, z)); G.quaternion.copy(Rot(0, yaw, 0).quat3()); Ru.root.add(G);
    const size = { jack: [B + 6, 2 * B + 20], gram: [330, 270], rocket: [380, 270], trap: [240, 70] }[kind];
    if (kind === 'jack') { pc(P.jackBox()); this.lid = grp(G, 0, B, 2 * B); pc(P.jackLid(), this.lid); this.crank = grp(G, B + 62, 0, B); pc(P.jackCrank(), this.crank); this.spr = Array.from({ length: 7 }, () => pc(P.jackSpring())); this.man = grp(G, 0, 0, 0); pc(P.jackMan(), this.man); for (const m of this.spr) m.visible = false; this.man.visible = false; this.h = 0; this.bop = null; }
    else if (kind === 'gram') { pc(P.gram()); this.disc = grp(G, 0, 0, 262); pc(P.gramDisc(), this.disc); this.arm = grp(G, 236, 150, 250); pc(P.gramArm(), this.arm); this.arm.rotation.y = -0.5; this.notes = Array.from({ length: 9 }, (_, k) => { const m = pc(P.note(k)); m.visible = false; return { m, t: -1, v: V3() }; }); this.nT = 0; }
    else if (kind === 'rocket') { pc(P.rocketBox()); this.rk = Array.from({ length: 10 }, (_, k) => { const a = k * 2.4, r = 40 + 16 * k, H = grp(G, Math.cos(a) * r * 1.3, Math.sin(a) * r * 0.8, 330), m = pc(P.rocket(k), H); H.rotation.set(rnd(-0.14, 0.14) + Math.sin(a) * 0.16, 0, -Math.cos(a) * 0.16); return { k, H, m, q: H.quaternion.clone(), p: H.position.clone(), fly: null, up: 1 }; }); }
    else { pc(P.trap()); this.bar = grp(G, 0, 0, 48); pc(P.trapBar(), this.bar); }
    if (kind !== 'trap') { const [u, v] = { jack: [-B - 120, -B + 10], gram: [-430, -250], rocket: [-500, -170] }[kind], c = Math.cos(yaw / 57.29578), s = Math.sin(yaw / 57.29578), tx = x + u * c - v * s, ty = y + u * s + v * c, H = grp(G, u, v, 0); pc(P.tagPost(i), H); this.tag = grp(H, P.TAGP[0], 0, P.TAGP[2]); const [a, b] = P.tag(0); pc(a, this.tag, 0, 0, -198); this.eye = [pc(b, this.tag, 0, 0, -198, 0, 1, 0.9), pc(b, this.tag, 0, 0, -198, 180, 1, 0.9)]; const w = size[0]; this.free = Ru.block ? Ru.block(x, y, w, kind === 'rocket' ? 260 : w, size[1], yaw) : null; void tx; void ty; }
    const T = (this.T = Ru.target({ x, y, r: kind === 'trap' ? 230 : size[0] * 1.04, h: size[1] + (kind === 'trap' ? 0 : 60), hp: HP[kind], bulk: true, col: [1, 0.85, 0.5] })); T.lost = this; T.pos.y = z + T.h / 2;
    if (kind !== 'trap') { const q = V3(0, 0, 0); this.tag.getWorldPosition(q); const L = (this.L = Ru.target({ x: q.x - Ru.A.c[0], y: q.z - Ru.A.c[1], r: 96, h: 250, hp: HP[kind] * 0.5, bulk: true, col: [1, 0.6, 0.4] })); L.lost = this; L.lab = true; L.pos.set(q.x, z + 290, q.z); }
  }
  get at() { return this.G.position; }
  // somebody hit it (their own screen)
  hit(at) { const Ru = this.R; Ru.chips(at, 3, WOOD, 260, 10); Ru.loud('S_HitWood', at, 0.5, rnd(1.1, 1.4)); this.j = 1; }
  // the host: the label gone, the thing goes
  go() { if (this.T.st === 0) this.R.set(this.T, 1); }
  turned(st, live) {
    const Ru = this.R, k = this.kind; this.st = st; this.t = live ? 0 : 99; if (this.L) this.L.shut = st !== 0; if (!live) return; const at = this.at;
    if (st === 0) { this.back = 0; if (k !== 'trap') Ru.loud('S_Latch', at, 0.5, 1.3); return; }
    this.n = 0; if (k === 'jack') { Ru.loud('S_Boing', at, 1.2); Ru.loud('S_JackLaugh', at, 0.9); this.bop = null; } else if (k === 'gram') { Ru.loud('S_Gram', at.clone().setY(this.z + 500), 1.5); this.nT = 0.2; } else if (k === 'rocket') Ru.loud('S_Fuse', at, 0.9); else { this.shake = 1; Ru.loud('S_Snap', at, 1.2); Ru.g.fx.dust(at.clone().setY(this.z + 20), [0.7, 0.6, 0.45], 90); }
  }
  // the host, every frame
  run(dt) {
    const Ru = this.R, g = Ru.g, k = this.kind, on = this.st === 1, t = this.t;
    if (on && t > LAST[k] + WAIT[k]) { Ru.set(this.T, 0); return; }
    if (k === 'trap') { if (!on) { if ((this.look = (this.look || 0) - dt) > 0) return; this.look = 0.1; for (const E of g.enemies) if (this.over(E, 0)) { this.go(); break; } } else if (!this.n && t > 0.05) { this.n = 1; const d = V3(0, 0.6, 0); for (const E of g.enemies.slice()) if (this.over(E, 70)) { Ru.smash(E, 1.05, d); if (!E.dead && !E.isBoss) E.applyKnock(V3(rnd(-160, 160), 420, rnd(-160, 160))); } } return; }
    if (!on || t > LAST[k]) return;
    if (k === 'jack') { if (t > 0.5 + this.n * 0.62 && t < 5.4) { this.n++; let best = null, bd = 1050; for (const E of g.enemies) { if (E.dead || E.burrowed || E.remote || E.ai === 'Flyer') continue; const d = Math.hypot(E.pos.x - this.at.x, E.pos.z - this.at.z); if (d < bd) { bd = d; best = E; } } if (best) Ru.cue('bop', [this.i, Math.round(Math.atan2(best.pos.x - this.at.x, best.pos.z - this.at.z) * 100) / 100, Math.round(clamp(bd, 330, 780))]); }
      const Q = this.bop; if (Q && !Q.hit && Q.t > 0.2) { Q.hit = true; const p = V3(this.at.x + Math.sin(Q.a) * Q.d, 0, this.at.z + Math.cos(Q.a) * Q.d); Ru.each(p, 270, (E) => { if (E.ai === 'Flyer') return; const d = V3(Math.sin(Q.a), 0.5, Math.cos(Q.a)); Ru.smash(E, 0.85, d); if (!E.dead && !E.isBoss) E.applyKnock(V3(d.x * 720, 420, d.z * 720)); }); } }
    if (k === 'rocket' && this.n < 10 && t > 0.35 + this.n * 0.24) { const L = g.enemies.filter((E) => !E.dead && !E.burrowed && Math.hypot(E.pos.x - this.at.x, E.pos.z - this.at.z) < 3000), E = L[Math.floor(Math.random() * L.length)], c = E ? Ru.loc(E.pos) : [this.x + rnd(-1500, 1500), this.y + rnd(-1500, 1500)]; Ru.cue('rk', [this.i, this.n++, Math.round(c[0] + rnd(-60, 60)), Math.round(c[1] + rnd(-60, 60))]); }
  }
  // is this one standing on the board
  over(E, more) { if (E.dead || E.remote || E.burrowed || E.isBoss || E.ai === 'Flyer' || E.emerge > 0 || E.pos.y - E.half > this.z + 130) return false; const dx = E.pos.x - this.at.x, dz = E.pos.z - this.at.z, c = Math.cos(this.yaw / 57.29578), s = Math.sin(this.yaw / 57.29578), u = dx * c + dz * s, v = -dx * s + dz * c, r = E.radius * 0.6; return Math.abs(u) < P.TRAP[0] + r + more && Math.abs(v) < P.TRAP[1] + r + more; }
  cued(kind, a) {
    const Ru = this.R; if (kind === 'bop') { this.bop = { t: 0, a: +a[1] || 0, d: +a[2] || 500, hit: false }; Ru.loud('S_Boing', this.at, 0.7, rnd(1.2, 1.5)); return; }
    if (kind === 'rk') { const q = this.rk[a[1] | 0]; if (!q) return; const w = q.H.getWorldPosition(V3()), to = Ru.abs(+a[2] || 0, +a[3] || 0, Ru.gh(+a[2] || 0, +a[3] || 0) + 60); q.fly = { t: 0, a: w, b: to, T: clamp(w.distanceTo(to) / 2300, 0.45, 1.1), c: V3((w.x + to.x) / 2 + rnd(-200, 200), Math.max(w.y, to.y) + rnd(700, 1100), (w.z + to.z) / 2 + rnd(-200, 200)) }; q.up = 0; Ru.root.attach(q.H); Ru.loud('S_Fizz', w, 0.9, rnd(0.9, 1.15)); }
  }
  // everyone, every frame
  tick(dt) {
    const Ru = this.R, g = Ru.g, k = this.kind, t = (this.t += dt), on = this.st === 1; this.j = Math.max(0, this.j - dt * 5); this.sw += dt;
    if (g.player.pos.distanceToSquared(this.at) > 6.4e7 && !on) return;
    if (this.tag) { const w = on ? 0 : 1; this.eyeK = clamp((this.eyeK ?? 1) + clamp(w - (this.eyeK ?? 1), -dt * 6, dt * 2), 0, 1); this.tag.rotation.set(0.1 * Math.sin(this.sw * 1.7) + 0.5 * this.j * Math.sin(this.sw * 22), 0.7 * Math.sin(this.sw * 0.5 + this.i), 0.08 * Math.sin(this.sw * 1.3 + 1)); for (const m of this.eye) { m.visible = this.eyeK > 0.02; m.material.uniforms.uGlow.value = 0.35 + 0.5 * (0.5 + 0.5 * Math.sin(this.sw * 3.4)); m.scale.setScalar(1); } }
    if (k === 'trap') { const u = on ? (t < LAST.trap ? clamp(t / 0.06, 0, 1) : t < LAST.trap + WAIT.trap - 1.6 ? 1 : 1 - ease(clamp((t - LAST.trap - WAIT.trap + 1.6) / 1.4, 0, 1))) : 0; this.bar.rotation.x = -Math.PI * u; if (on && !this.rat && t > LAST.trap + WAIT.trap - 1.6 && t < 90) { this.rat = true; Ru.loud('S_Chain', this.at, 0.35, 1.6); } if (!on) this.rat = false; this.shake = Math.max(0, (this.shake || 0) - dt * 5); this.G.position.y = this.z + 26 * this.shake * Math.abs(Math.sin(t * 40)); return; }
    if (k === 'jack') {
      const out = on && t < LAST.jack, e = LAST.jack - t, h0 = out ? (t < 0.5 ? 1 + 0.42 * Math.exp(-t * 6) * Math.sin(t * 24 - 1.5) - Math.exp(-t * 22) : clamp(e / 0.35, 0, 1)) : 0, wob = out ? 26 * Math.sin(t * 7.3) : 0; this.lid.rotation.x = on ? (t < LAST.jack ? 2.25 * clamp(t / 0.1, 0, 1) + 0.16 * Math.exp(-t * 3) * Math.sin(t * 20) : 2.25 * (1 - ease(clamp((t - LAST.jack) / 0.25, 0, 1)))) : 0.02 * Math.max(0, Math.sin(this.sw * 9)) * this.j; if (on && t > LAST.jack + 0.5 && t < LAST.jack + WAIT.jack) { this.crank.rotation.x += dt * 5; if ((this.ck = (this.ck || 0) - dt) <= 0) { this.ck = 0.63; Ru.loud('S_Tick', this.at, 0.25, 1.2); } }
      const Q = this.bop; if (Q) { Q.t += dt; if (Q.t > 0.2 && !Q.fx) { Q.fx = true; const p = V3(this.at.x + Math.sin(Q.a) * Q.d, this.z + 40, this.at.z + Math.cos(Q.a) * Q.d); g.fx.dust(p, [0.75, 0.66, 0.5], 120); Ru.loud('S_HitWood', p, 0.9, 0.7); Ru.loud('S_Stomp', p, 0.5, 1.4); } }
      this.man.visible = h0 > 0.02; if (!this.man.visible) { for (const m of this.spr) m.visible = false; return; }
      const q = Q && Q.t < 0.56 ? (Q.t < 0.1 ? -0.25 * Q.t / 0.1 : Q.t < 0.2 ? lerp(-0.25, 1, (Q.t - 0.1) / 0.1) : 1 - ease((Q.t - 0.2) / 0.36)) : 0, H = (2 * B + 330) * h0, wa = Q ? Q.a : t, c = Math.cos(this.yaw / 57.29578), s = Math.sin(this.yaw / 57.29578), wx = Q ? Math.sin(Q.a) : 0, wz = Q ? Math.cos(Q.a) : 0, lx = wx * c + wz * s, lz = -wx * s + wz * c, reach = Q ? Q.d * q : 0, top = V3(lx * reach + wob, lerp(H, 210, Math.max(0, q)), lz * reach + wob * 0.6), a0 = V3(0, 30, 0), a1 = V3(-lx * reach * 0.12, H * 0.72 + 150 * Math.max(0, q), -lz * reach * 0.12), at = (u) => V3().addScaledVector(a0, (1 - u) ** 2).addScaledVector(a1, 2 * u * (1 - u)).addScaledVector(top, u * u); void wa;
      this.spr.forEach((m, i) => { const p = at(i / 7), r = at((i + 1) / 7).sub(p), l = r.length(); m.visible = true; m.position.copy(p); m.quaternion.setFromUnitVectors(UP, r.multiplyScalar(1 / (l || 1))); m.scale.set(0.86, l / 100, 0.86); }); const d = at(1).sub(at(0.9)).normalize(); this.man.position.copy(top); this.man.quaternion.setFromUnitVectors(UP, d); const p = g.player.pos, fa = Q && Q.t < 0.6 ? Math.atan2(lx, lz) : Math.atan2((p.x - this.at.x) * c + (p.z - this.at.z) * s, -(p.x - this.at.x) * s + (p.z - this.at.z) * c); this.man.rotateY(fa + Math.PI); return;
    }
    if (k === 'gram') {
      const play = on && t < LAST.gram, f = play ? clamp(t / 0.3, 0, 1) * clamp((LAST.gram - t) / 0.7, 0, 1) : 0; this.disc.rotation.y -= dt * 8.2 * f; this.arm.rotation.y += clamp((play ? 0.06 : -0.5) - this.arm.rotation.y, -dt * 1.4, dt * 3); this.G.scale.setScalar(1 + 0.02 * f * Math.sin(t * 13.8));
      if (play) { const T = g.time + 0.25; for (const E of g.enemies) if (!E.dead && !E.isBoss && E.ai !== 'Flyer' && !(E.emerge > 0) && Math.hypot(E.pos.x - this.at.x, E.pos.z - this.at.z) < HEAR) E.danceT = T; if ((this.nT -= dt) <= 0) { this.nT = 0.24; const n = this.notes.find((q) => q.t < 0); if (n) { n.t = 0; n.m.visible = true; n.m.position.copy(V(rnd(-80, 80), -60, 940 + rnd(-60, 60)).to3()); n.v.set(rnd(-220, 220), rnd(160, 320), rnd(-460, -220)); } } }
      for (const n of this.notes) { if (n.t < 0) continue; n.t += dt; if (n.t > 1.9) { n.t = -1; n.m.visible = false; continue; } n.m.position.addScaledVector(n.v, dt); n.v.multiplyScalar(1 - dt * 0.7); n.m.position.x += Math.sin(n.t * 7 + n.v.y) * 60 * dt; n.m.rotation.set(0, Math.sin(n.t * 5) * 0.6, Math.sin(n.t * 8) * 0.25); n.m.scale.setScalar(1.5 * ease(clamp(n.t / 0.15, 0, 1)) * ease(clamp((1.9 - n.t) / 0.4, 0, 1))); } return;
    }
    // the rockets
    for (const q of this.rk) {
      const F = q.fly; if (F) { F.t += dt; const u = clamp(F.t / F.T, 0, 1), at = (v) => V3().addScaledVector(F.a, (1 - v) ** 2).addScaledVector(F.c, 2 * v * (1 - v)).addScaledVector(F.b, v * v), p = at(u), d = at(Math.min(1, u + 0.02)).sub(at(Math.max(0, u - 0.02))).normalize(); q.H.position.copy(p); q.H.quaternion.setFromUnitVectors(UP, d); if ((F.s = (F.s || 0) - dt) <= 0) { F.s = 0.02; const b = p.clone().addScaledVector(d, -120); g.fx.add({ pos: b, vel: d.clone().multiplyScalar(-320).add(V3(rnd(-60, 60), rnd(-60, 60), rnd(-60, 60))), life: rnd(0.25, 0.5), size0: rnd(18, 34), size1: 8, c0: [1, 0.8, 0.4, 1], c1: [1, 0.4, 0.15, 0], tex: 'FX_Disc', glow: 1.2 }); }
        if (u >= 1) { q.fly = null; q.H.visible = false; this.star(F.b, STARS[q.k % 5]); if (Ru.host) Ru.each(F.b, 290, (E) => { const d2 = V3(E.pos.x - F.b.x, 0, E.pos.z - F.b.z).normalize(); d2.y = 0.7; Ru.smash(E, 0.85, d2); if (!E.dead && !E.isBoss) E.applyKnock(V3(d2.x * 420, 380, d2.z * 420)); }); } }
      else if (!q.up && (!on || t > LAST.rocket + WAIT.rocket - 2 + q.k * 0.15)) { q.up = 0.001; this.G.attach(q.H); q.H.position.copy(q.p); q.H.quaternion.copy(q.q); q.H.scale.setScalar(1); q.H.visible = true; }
      if (q.up > 0 && q.up < 1) { q.up = Math.min(1, q.up + dt * 2.5); q.H.position.y = q.p.y - 300 * (1 - ease(q.up)); }
    }
  }
  star(at, C) { const Ru = this.R, g = Ru.g, top = at.clone().setY(at.y + 190); g.fx.flash(top, C, 620, 0.3, true); for (let i = 0; i < 30; i++) { const a = i * 2.4, e = Math.asin(1 - 1.3 * (i + 0.5) / 30), s = rnd(620, 860); g.fx.add({ mode: 'streak', pos: top.clone(), vel: V3(Math.cos(a) * Math.cos(e) * s, Math.sin(e) * s, Math.sin(a) * Math.cos(e) * s), drag: 1.6, gravity: 500, life: rnd(0.6, 1), size0: 11, size1: 4, stretch: 4, c0: [...C, 1], c1: [1, 0.9, 0.6, 0], fadeOut: 0.4, glow: 1.5, tex: 'FX_Spark', kind: 'add' }); } Ru.loud('S_Explosion', at, 0.75, rnd(1.2, 1.5)); g.shakeAt(at, 160); }
}
void TAU;
