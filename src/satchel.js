// (NOTES 515) A satchel of bombs, for the ride on the little dragon's back (level 23). From up there a gun does not reach the floor to any purpose; the player: "maybe before riding him
// you can pick up a satchel of bombs and then throw them from his back when flying?"
//
//   on the ground   the bombardier's cart stands in the last part of the level with four satchels hung before it. When the ride is due everybody takes one, by walking up to it
//   on his back     the gun is put away and a bomb is in your hand. Fire throws it, held down it throws one after the other. It comes down where you look: a ring on the floor
//                   there shows how far it reaches
//
// Every screen has its own of this; who has a satchel is said to all ('bag'). What a bomb does is a grenade's business (grenades.js 8, player.js grenadeBlast).
import * as THREE from 'three';
import { V3, clamp } from './rules_journey.js';
import { V, R as RR } from './mapkit.js';
import { GRENADES } from './grenades.js';
import { thing } from './pickup3d.js';
import { letAt } from './castmoves.js';
import { CART } from './ribshape.js';
import * as K from './props_bombs.js';

const BOMB = 8, EVERY = 0.42, REACH = 6400, FALL = 1.5;

export class Satchel {
  constructor(Ru) {
    this.R = Ru; const G = (this.G = new THREE.Group()); G.position.copy(Ru.w(CART[0], CART[1], 0)); G.quaternion.copy(RR(0, CART[2], 0).quat3()); Ru.root.add(G);
    this.bags = K.HOOKS.map((x, i) => { const m = Ru.piece(K.satchel(i), G, x, K.RAIL.y, K.RAIL.z, 0, 1, 0.0001); m.userData.sw = i * 1.7; return m; });
    this.got = new Set(); this.open = false; this.since = 0; this.cd = 0; this.asked = 0; this.up = false; this.t = 0;
    const g = new THREE.RingGeometry(0.966, 1, 72, 1); g.rotateX(-Math.PI / 2); const m = new THREE.MeshBasicMaterial({ color: 0xffd98a, transparent: true, opacity: 0.62, depthWrite: false, side: THREE.DoubleSide, fog: false }); this.ring = new THREE.Mesh(g, m); this.ring.renderOrder = 6; this.ring.visible = false; this.ring.frustumCulled = false; this.ring.userData.noShadow = true; Ru.root.add(this.ring); this._d = V3(); this._c = V3();
  }
  off() { this.down(); this.ring.geometry.dispose(); this.ring.material.dispose(); }
  me() { return String(this.R.g.net.me || 'me'); }
  get mine() { return this.got.has(this.me()); }
  get at() { return this.R.w(CART[0], CART[1], 90); }

  // ================================================================ taking one
  begin() { this.open = true; this.got.clear(); this.since = 0; for (const b of this.bags) b.visible = true; }
  take(id) { id = String(id); if (this.got.has(id)) return; const b = this.bags[this.got.size % this.bags.length]; this.got.add(id); if (this.got.size === 1) this.since = 0; b.visible = false; const g = this.R.g, p = b.getWorldPosition(V3()); this.R.loud('S_Pickup', p, 0.9, 0.8); if (id !== this.me()) return; g.player.play('S_MagIn', 0.8, 0.7); g.fx.glowAt(p, [1, 0.8, 0.4], 260, 0.3); }
  end() { this.open = false; this.got.clear(); }
  // the host: everybody who is on his feet has one; or somebody has had his for a good while
  ready() { const g = this.R.g, P = g.player, L = P.dead || P.downed ? [] : [this.me()]; if (g.net.ghosts) for (const [k, Q] of g.net.ghosts) if (Q && !Q.dead && Q.fresh) L.push(String(k)); return this.got.size > 0 && (L.every((id) => this.got.has(id)) || this.since > 11); }

  // ================================================================ in your hands
  hold() { const P = this.R.g.player; if (P.held === this) return; P.held = this; this.up = true; this.cd = 0.35; this.said = false; }
  down() { const P = this.R.g.player; if (P.held === this) { P.held = null; P.heldFire = false; } this.up = false; if (this.ring) this.ring.visible = false; }
  size() { const P = this.R.g.player; return GRENADES[BOMB].radius * (1 + P.stat('ExplosionRadius')); }
  // where it is to come down: what the middle of the view is on, or the creature nearest to that
  aimAt() {
    const g = this.R.g, c = this._c.copy(g.camera.position), d = this._d; g.camera.getWorldDirection(d); const hit = g.phys.raycast(c, d, REACH), T = this.R.T_; let t = hit ? hit.distance : REACH, best = null, bs = 1e9;
    for (const E of g.enemies) { if (E.dead || E.burrowed) continue; const x = E.pos.x - c.x, y = E.pos.y - c.y, z = E.pos.z - c.z, a = x * d.x + y * d.y + z * d.z; if (a < 150 || a > t + 260) continue; const o = Math.hypot(x - d.x * a, y - d.y * a, z - d.z * a), w = E.radius + 30 + a * 0.02; if (o < w && o / w + a * 1e-4 < bs) { bs = o / w + a * 1e-4; best = E; } }
    if (best) return { p: best.pos.clone().setY(best.pos.y - best.half * 0.5), n: true }; const p = c.clone().addScaledVector(d, t); if (!hit && T) p.y = Math.max(p.y, T.H(p.x, p.z)); return { p, n: hit ? !hit.normal || hit.normal.y > 0.45 : false };
  }
  lob() {
    const g = this.R.g, P = g.player, vm = g.vm; this.cd = EVERY; if (vm.cast) vm.cast('toss', '#ffb347', thing('bomb')); P.play('S_Swing', 0.55, 1.25, 0.06);
    const go = () => {
      if (P.dead || P.held !== this) return; const N = GRENADES[BOMB], to = this.aimAt().p, dir = this._d.clone(), from = (vm.castPoint && vm.castPoint(-1, 70)) || P.eye().addScaledVector(dir, 60), T = clamp(from.distanceTo(to) / 2900, 0.34, 1.35), v = to.sub(from).multiplyScalar(1 / T); v.y += 0.5 * 980 * FALL * T;
      g.projectiles.spawn({ hand: 1, pos: from, vel: v, damage: 0, splash: N.radius, gtype: BOMB, gravity: FALL, bounces: 0, contact: true, life: T + 1.6, kind: 'Bomb', radius: 20, color: N.color, procCoef: 0, fromProc: true }); this.n = (this.n || 0) + 1;
    };
    if (P.spells && P.spells.after) P.spells.after(letAt('toss'), go); else go();
  }

  frame(dt) {
    const Ru = this.R, g = Ru.g, P = g.player, W = Ru.whelp; this.t += dt; this.since += dt; this.asked -= dt;
    // the satchels stir a little on their bar, and shine while they are wanted
    const want = this.open && !this.mine && W.mode === 'walk'; for (const b of this.bags) { b.rotation.x = 0.05 * Math.sin(this.t * 1.6 + b.userData.sw); b.material.uniforms.uGlow.value = this.open ? 0.16 + 0.16 * Math.sin(this.t * 4 + b.userData.sw) : 0.0001; }
    if (want && !P.dead && !P.downed && this.asked <= 0) { const q = this.at; if (Math.hypot(P.pos.x - q.x, P.pos.z - q.z) < 330 && Math.abs(P.pos.y - q.y) < 320) { this.asked = 0.8; if (Ru.host) Ru.cue('bag', this.me()); else Ru.ask(['bag', this.me()]); } }
    // on his back
    const on = W.mode === 'ride' && W.mine && W.mine.u > 0.72 && !P.dead && !P.downed; if (!on) { if (this.up) this.down(); return; } this.hold(); this.cd -= dt; const vm = g.vm; if (!this.said) { this.said = true; g.hud.toast('Left click throws a bomb. Jump and he lets go of you.', '#ffd08a'); }
    if (P.heldFire && this.cd <= 0) this.lob(); else if (vm.cast && !vm.cM && !vm.wild && this.cd < 0.1) vm.cast('ready', '#ffb347', thing('bomb'));
    const q = this.aimAt(), r = this.ring; r.visible = q.n; if (q.n) { r.position.copy(q.p); if (Ru.T_) r.position.y = Ru.T_.H(q.p.x, q.p.z); r.position.y += 30; r.scale.setScalar(this.size()); }
  }
  // what stands at the bottom right instead of the gun
  hud(H, x, y, S, C) { H.glyph('bomb', x - 34 * S, y - 26 * S, 42 * S); H.tx('Bombs', x - 88 * S, y - 10 * S, 40, C.cream, 'right', { head: true }); H.tx('Left click', x, y + 26 * S, 17, C.dim, 'right'); }
  state() { return [this.open ? 1 : 0, [...this.got].slice(0, 8)]; }
  restore(a) { if (!Array.isArray(a)) return; this.open = !!a[0]; if (Array.isArray(a[1])) for (const id of a[1].slice(0, 8)) this.got.add(String(id)); }
}
void V;
