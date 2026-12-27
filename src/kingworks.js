// (NOTES 516) What the Gilded King throws about, on its way: the big rings, the sceptre, his hammer, and his crown when it is off. He does it on the host (boss_gilt_ai.js) and says so
// in a few numbers; every machine flies the thing itself, out of the hand that its own king has it in. What it does where it comes down is the mark's (Hazards.marker), but for the
// crown, which goes about by itself: each machine asks only after its own player.
//   ring     out of the gold where it stands and flat into his left hand, round with him, and off, spinning. It lies about you, rattles flat, sinks, and stands again where it stood
//   sceptre  up out of the gold to him and upright in his arms; then end over end, and it falls over away from him, and gets up where it lies
//   hammer   end over end, twice, and into the gold head first, and there it sticks until he has it out
//   crown    over the gold to him; and driven, a top: straight on, off every edge of the place, slower and slower, and over
import * as THREE from 'three';
import { V3, rnd, clamp } from './rules_journey.js';
import { ease } from './rules.js';
import { spray } from './hoardworks.js';

const UP = V3(0, 1, 0), RR = 296, RZ = 212, HOLD = 0.4, S = 2.7, D2R = Math.PI / 180, _q = new THREE.Quaternion(), _r = new THREE.Quaternion(), _e = new THREE.Euler(), _m = new THREE.Matrix4(), _x = V3(), _y = V3(), _z = V3(), DUST = [0.86, 0.68, 0.36], FLAT = new THREE.Quaternion().setFromAxisAngle(V3(1, 0, 0), -Math.PI / 2);
const lerp = (a, b, t) => a + (b - a) * t;

export class Kingworks {
  constructor(Ru) { this.R = Ru; this.mal = null; this.top = { on: 0, t: 0, p: V3(), v: V3(), a: 0, ps: 0, hit: 0 }; for (const h of Ru.hoops6) h.home = [h.x, h.y, h.a]; }
  him(id) { const R = this.R, E = R.g.enemies.find((q) => q.id === id) || R.foe, Q = E && E.puppet && E.puppet.actor; return Q && Q.isGilt && E.puppet.feet ? { E, Q, B: E.puppet, root: E.puppet.rootMatrix() } : null; }
  // which of the host's words are for these
  cued(kind, a) {
    const R = this.R, g = R.g;
    if (kind === 'hoopup') { const h = R.hoops6[a[0] | 0]; if (!h) return true; h.on = false; h.lie = 0; h.fly = { t: 0, x: +a[1] || 0, y: +a[2] || 0, s: (+a[3] || 0) * D2R, fl: (+a[4] || 100) / 100, id: a[5], c: h.G.position.clone().add(V3(0, RZ, 0)), q: h.G.quaternion.clone() }; R.loud('S_RingUp', h.G.position, 0.9, rnd(0.9, 1.1)); spray(g, h.G.position.clone().add(V3(0, 30, 0)), 16, 420, { s: 24, spread: 150 }); return true; }
    if (kind === 'pegin') { const Q = R.peg; Q.busy = 1; Q.t = 0; Q.id = a; Q.go = null; Q.lay = null; Q.dn = 0; Q.from = Q.G.position.clone(); Q.q0 = Q.G.quaternion.clone(); R.loud('S_PegOut', Q.G.position, 1.1, 1); spray(g, Q.G.position.clone().add(V3(0, 20, 0)), 22, 480, { s: 24 }); return true; }
    if (kind === 'pegup') { R.peg.go = { a: R.w(+a[0] || 0, +a[1] || 0), b: R.w(+a[2] || 0, +a[3] || 0), w: (+a[4] || 0) / 100, fl: (+a[5] || 100) / 100, bx: +a[2] || 0, by: +a[3] || 0, t: 0 }; return true; }
    if (kind === 'mal') { const H = this.him(a[4]); if (!H) return true; const yw = (+a[3] || 0) / 100, m = new THREE.Matrix4().multiplyMatrices(H.root, H.Q.hammer()), to = R.w(+a[0] || 0, +a[1] || 0), d = V3(Math.sin(yw), 0, Math.cos(yw)); this.mal = { t: 0, T: Math.max(0.3, (+a[2] || 100) / 100), id: a[4], d, q0: new THREE.Quaternion().setFromRotationMatrix(_m.extractRotation(m)), g0: V3(0, -110, 0).applyMatrix4(m), to }; return true; }
    if (kind === 'malout') { if (this.mal) { const p = this.mal.to; spray(g, p.clone().add(V3(0, 20, 0)), 26, 760, { s: 32, spread: 90 }); g.fx.dust(p.clone().add(V3(0, 20, 0)), DUST, 220); } return true; }
    if (kind === 'topin') { this.topIn(+a[0] || 0, +a[1] || 0, Math.max(0.2, (+a[2] || 60) / 100)); return true; } if (kind === 'topgo' || kind === 'top') { this.topGo(+a[0] || 0, +a[1] || 0, (+a[2] || 0) / 1000, (+a[3] || 0) / 1000, kind === 'top'); return true; }
    return false;
  }
  tick(dt) { for (const h of this.R.hoops6) this.ring(h, dt); this.sceptre(dt); this.hammer(dt); this.crown(dt); }
  // a ring, by where its middle is and how it is turned
  place(h, c, q) { h.G.quaternion.copy(q); h.G.position.copy(c).sub(_x.set(0, RZ, 0).applyQuaternion(q)); }
  ring(h, dt) {
    const R = this.R, F = h.fly; if (F) {
      F.t += dt; const H = this.him(F.id); if (F.t < HOLD && H) {     // to his hand; he has it by the rim, the rest of it is out beyond
        const p = H.Q.at('hand', 0, 0, 0, H.root), f = H.B.feet, d = V3(p.x - f.x, 0, p.z - f.z); if (d.length() < 50) d.set(Math.sin(H.B.yaw3 || 0), 0, Math.cos(H.B.yaw3 || 0)); d.normalize(); const k = ease(clamp(F.t / 0.24, 0, 1)), c = p.addScaledVector(d, RR), q = _q.setFromAxisAngle(V3(d.z, 0, -d.x), 0.16).multiply(FLAT); F.c1 = V3().lerpVectors(F.c, c, k); F.c1.y += 260 * 4 * k * (1 - k); F.q1 = F.q.clone().slerp(q, k); this.place(h, F.c1, F.q1); return; }
      const T = Math.max(0.2, F.fl - HOLD), u = clamp((F.t - HOLD) / T, 0, 1), to = R.w(F.x, F.y, 22), a = F.c1 || F.c, c = V3().lerpVectors(a, to, u); c.y = lerp(a.y, to.y, u * u) + 150 * 4 * u * (1 - u); const w = F.t * 9; _q.setFromEuler(_e.set(0.1 * Math.sin(w) * (1 - u * 0.4), F.s + (F.t - HOLD) * 11, 0.1 * Math.cos(w) * (1 - u * 0.4), 'YXZ')).multiply(FLAT); if (F.q1 && u < 0.2) _q.slerp(F.q1, 1 - u / 0.2); this.place(h, c, _q); if (u >= 1) { h.fly = null; h.lie = 0.001; h.lx = F.x; h.ly = F.y; h.ls = F.s + T * 11; h.lp = 0; } return;
    }
    if (!h.lie) return; h.lie += dt; const t = h.lie, W = 0.85, D = 1.25, N = 1.75, U = 2.3;
    if (t < N) { const k = clamp(t / W, 0, 1), tip = 0.24 * (1 - k) ** 1.4; h.lp += dt * (10 + 34 * k); _r.setFromAxisAngle(_x.set(Math.cos(h.lp), 0, Math.sin(h.lp)), tip); _q.setFromAxisAngle(UP, h.ls).multiply(FLAT).premultiply(_r); const dn = clamp((t - D) / (N - D), 0, 1); this.place(h, R.w(h.lx, h.ly, 20 + RR * Math.sin(tip) - 90 * dn * dn), _q); if (t < W && Math.random() < dt * 26) spray(R.g, R.w(h.lx + Math.cos(h.lp) * RR, h.ly + Math.sin(h.lp) * RR, 10), 1, 200, { s: 18 }); return; }
    // and up again where it stood
    if (h.up !== 1) { h.up = 1; [h.x, h.y, h.a] = h.home; h.G.quaternion.setFromAxisAngle(UP, -h.a); const p = R.w(h.x, h.y, 20); spray(R.g, p, 18, 420, { s: 24, spread: 150 }); R.loud('S_RingUp', p, 0.5, 0.8); } const k = ease(clamp((t - N) / (U - N), 0, 1)); h.G.position.copy(R.w(h.x, h.y, -620 * (1 - k))); if (k >= 1) { h.lie = 0; h.up = 0; R.setHoop(h); }
  }
  sceptre(dt) {
    const R = this.R, Q = R.peg; if (Q.busy) {
      Q.t += dt; const H = this.him(Q.id), y = H ? H.B.yaw3 || 0 : 0;
      if (!Q.go || (Q.go.t += dt) < Q.go.w) { if (!H) { Q.busy = 0; Q.G.position.copy(Q.from); Q.G.quaternion.copy(Q.q0); return; } const p = H.Q.at('hand', 0, 0, 0, H.root).add(H.Q.at('handR', 0, 0, 0, H.root)).multiplyScalar(0.5), k = ease(clamp(Q.t / 0.42, 0, 1)), l = Q.from.distanceTo(p); p.add(V3(Math.sin(y) * 34, -330, Math.cos(y) * 34)); Q.G.position.lerpVectors(Q.from, p, k); Q.G.position.y += clamp(l * 0.22, 60, 620) * 4 * k * (1 - k); Q.G.quaternion.copy(Q.q0).slerp(_q.setFromAxisAngle(V3(Math.cos(y), 0, -Math.sin(y)), -0.06), k); Q.rel = Q.G.position.clone(); return; }
      const F = Q.go, u = clamp((F.t - F.w) / F.fl, 0, 1), d = V3(F.b.x - F.a.x, 0, F.b.z - F.a.z).normalize(), ax = V3(d.z, 0, -d.x), mid = V3(0, 330, 0), c = V3().lerpVectors((Q.rel || F.a).clone().add(mid), F.a.clone().addScaledVector(d, 110).add(V3(0, 300, 0)), u); c.y += 760 * 4 * u * (1 - u) * 0.7; const an = u < 1 ? u * Math.PI * 0.94 : 0; Q.G.quaternion.setFromAxisAngle(ax, an); Q.G.position.copy(c).sub(mid.clone().applyQuaternion(Q.G.quaternion));
      if (u >= 1) { const v = (Q.dn = (Q.dn || 0) + dt), w = clamp(v / 0.24, 0, 1), a2 = Math.PI * (0.94 + 0.5 * w * w); Q.G.quaternion.setFromAxisAngle(ax, a2); Q.G.position.copy(F.a.clone().add(V3(0, 40, 0))).sub(V3(0, 690, 0).applyQuaternion(Q.G.quaternion)); if (v > 1.3) { Q.busy = 0; Q.dn = 0; Q.go = null; Q.x = F.bx; Q.y = F.by; Q.up = 0; Q.lay = Q.G.quaternion.clone(); Q.lp = Q.G.position.clone(); } }
    } else if (Q.lay) { Q.up += dt; const k = ease(clamp((Q.up - 1.0) / 0.8, 0, 1)); Q.G.position.lerpVectors(Q.lp, R.w(Q.x, Q.y), k); Q.G.quaternion.copy(Q.lay).slerp(_q.setFromEuler(_e.set(0.14, 0, 0.1, 'XYZ')), k); if (k >= 1) Q.lay = null; }
  }
  // his hammer. th: which way it points, from its grip to its head, over the level
  hammer(dt) {
    const M = this.mal; if (!M) return; M.t += dt; const H = this.him(M.id); if (!H || H.E.dead || (H.Q.mal !== false && M.t > 0.2)) { if (H) H.Q.malW = null; this.mal = null; return; }
    const u = clamp(M.t / M.T, 0, 1), th = (u < 1 ? 65 - 843 * u : -58 + 5 * Math.exp(-(M.t - M.T) * 7) * Math.sin((M.t - M.T) * 38)) * D2R, c = Math.cos(th), s = Math.sin(th), q = M.d; _y.set(-q.x * c, -s, -q.z * c); _z.set(-q.x * s, c, -q.z * s); _m.makeBasis(_x.crossVectors(_y, _z), _y, _z); _r.setFromRotationMatrix(_m); if (u < 0.14) _r.copy(M.q0).slerp(_q.setFromRotationMatrix(_m), u / 0.14); const end = V3(M.to.x, M.to.y - 46, M.to.z).addScaledVector(V3(-q.x * Math.cos(-58 * D2R), -Math.sin(-58 * D2R), -q.z * Math.cos(-58 * D2R)), 40 * S), p = V3().lerpVectors(M.g0, end, u); p.y += (430 + 0.10 * M.g0.distanceTo(end)) * 4 * u * (1 - u); p.sub(_x.set(0, -110 * S, 0).applyQuaternion(_r)); H.Q.malW = (H.Q.malW || new THREE.Matrix4()).compose(p, _r, _z.setScalar(S)); if (u < 1 && (M.w = (M.w || 0) - dt) <= 0) { M.w = 0.2; this.R.g.audio.playAt('S_HammerSwing', p, 0.7, 1.25); }
  }
  // his crown
  take() { const R = this.R, i = R.bits.indexOf(this.top.b); if (this.top.b && i >= 0) R.bits.splice(i, 1); return this.top.b; }
  topIn(x, y, T) { const O = this.top, b = this.take(); if (!b) return; O.on = 1; O.t = 0; O.T = T; O.from = b.p.clone(); O.q0 = b.q.clone(); O.to = V3(x, 0, y); this.R.loud('S_CrownTake', b.p, 1, 0.8); spray(this.R.g, b.p, 12, 380, { s: 24 }); }
  topGo(x, y, vx, vy, on) { const O = this.top; if (!O.b) return; this.take(); O.p.set(x, 0, y); if (on) { O.v.set(vx * 1000, 0, vy * 1000); return; } O.on = 2; O.t = 0; O.v.set(vx * 1500, 0, vy * 1500); O.n = 0; const p = this.R.w(x, y, 60); this.R.loud('S_HammerHit', p, 1.3, 1.1); this.R.loud('S_CrownOn', p, 1.2, 0.9); this.R.g.fx.sparks(p, UP, [1, 0.9, 0.6], 14); }
  draw(b, x, y, h, tip, spin, way = null) { const p = this.R.w(x, y, h); if (way) p.y = way; b.p.copy(p); b.q.setFromAxisAngle(_x.set(Math.cos(this.top.ps), 0, Math.sin(this.top.ps)), tip).multiply(_q.setFromAxisAngle(UP, spin)); this.lay(b); }
  lay(b) { b.m.matrix.compose(b.p, b.q, _z.setScalar(b.s)).multiply(_m.makeTranslation(-b.c.x, -b.c.y, -b.c.z)); b.m.matrixWorldNeedsUpdate = true; }
  crown(dt) {
    const O = this.top, b = O.b, R = this.R, g = R.g; if (!O.on || !b) { if (O.disc) O.disc.visible = false; return; } O.t += dt; O.a += dt * 24; O.ps += dt * 7;
    if (O.on === 1) { const u = ease(clamp(O.t / O.T, 0, 1)), a = R.loc(O.from), h = 134 + 300 * 4 * u * (1 - u); O.p.set(lerp(a[0], O.to.x, u), 0, lerp(a[1], O.to.z, u)); b.p.copy(R.w(O.p.x, O.p.z, h)); b.q.copy(O.q0).slerp(_r.setFromAxisAngle(UP, O.a), clamp(u * 1.4, 0, 1)); this.lay(b); if (O.t > O.T + 0.9) this.stop(); return; }
    if (!O.disc) { O.disc = new THREE.Mesh(new THREE.CircleGeometry(1, 40).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { a: { value: 1 } }, vertexShader: 'varying vec2 p; void main() { p = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'uniform float a; varying vec2 p; void main() { float r = length(p); gl_FragColor = vec4(0.72, 0.03, 0.04, a * (0.42 * smoothstep(1.0, 0.7, r) + 0.6 * smoothstep(0.86, 0.9, r) * smoothstep(1.0, 0.97, r))); }' })); O.disc.scale.setScalar(168); O.disc.renderOrder = 1; O.disc.userData.noShadow = true; R.root.add(O.disc); }
    const LIFE = 8, C = R.court, v = O.v, sp = Math.hypot(v.x, v.z) || 1, want = O.t < LIFE ? 720 : 720 * clamp(1 - (O.t - LIFE) / 1.4, 0, 1), k = Math.exp(-dt * 1.5), s1 = want + (sp - want) * k; v.multiplyScalar(s1 / sp); O.p.addScaledVector(v, dt); let hit = false;
    if (O.p.x < C[0] + 60 && v.x < 0 || O.p.x > C[2] - 60 && v.x > 0) { v.x = -v.x; hit = true; } if (O.p.z < C[1] + 60 && v.z < 0 || O.p.z > C[3] - 60 && v.z > 0) { v.z = -v.z; hit = true; } if (hit) { const p = R.w(O.p.x, O.p.z, 60); R.loud('S_Clack', p, 0.9, 1.3); g.fx.sparks(p, UP, [1, 0.9, 0.6], 8); if (R.host) R.cue('top', [Math.round(O.p.x), Math.round(O.p.z), Math.round(v.x), Math.round(v.z)]); }
    const out = clamp((O.t - LIFE) / 1.4, 0, 1), tip = 0.13 + 0.9 * out ** 2; this.draw(b, O.p.x, O.p.z, 130 + 90 * Math.sin(tip) * (1 - out * 0.5), tip, O.a); O.disc.visible = out < 0.7; O.disc.position.copy(R.w(O.p.x, O.p.z, 9)); O.disc.material.uniforms.a.value = 1 - out;
    if ((O.w = (O.w || 0) - dt) <= 0) { O.w = 0.07; const p = R.w(O.p.x, O.p.z, 12); spray(g, p, 2, 300, { s: 22, spread: 90 }); if ((O.ws = (O.ws || 0) - 0.07) <= 0) { O.ws = 0.3; g.audio.playAt('S_CoinRoll', p, 0.7, 1.7); } }
    // it goes through your legs
    const P = g.player, E = R.foe; O.hit -= dt; if (E && !P.dead && O.hit <= 0 && out < 0.5) { const p = R.w(O.p.x, O.p.z, 0), dx = P.pos.x - p.x, dz = P.pos.z - p.z, d = Math.hypot(dx, dz) || 1; if (d < 168 && P.pos.y - 90 < p.y + 190) { O.hit = 1; p.y += 60; P.receiveDamage(E.attackDamage * 0.8, { pos: p, label: 'The Gilded King', isHaz: true }, false, 0, 0, false, 'The Gilded King'); P.applyKnockback(V3(dx / d * 620 + v.x * 0.4, 380, dz / d * 620 + v.z * 0.4)); R.loud('S_Clack', p, 1.2, 0.9); } }
    if (O.t > LIFE + 1.4 || !E) this.stop();
  }
  // over, and it lies there until he wants it again
  stop() { const O = this.top, b = O.b; O.on = 0; if (O.disc) O.disc.visible = false; if (!b) return; b.rest = false; b.v.set(O.v.x * 0.1, 60, O.v.z * 0.1); b.w.set(rnd(-2, 2), 3, rnd(-2, 2)); b.t = 0; this.R.bits.push(b); }
  off() { const O = this.top; if (O.disc) { O.disc.geometry.dispose(); O.disc.material.dispose(); } }
}
