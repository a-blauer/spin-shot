// (NOTES 579) A giant, for as long as it lasts. There is a vat in the garden, and whoever drinks from it grows to four and a half times his height: he walks over cabbages, whatever is under his boots is flat, a jump of his lands on
// everything round it, and a pumpkin is something he picks up with F and throws. After that he is a gnome again and has to wait before the next one.
// The machine of the one who has drunk moves him (as with the boars, boars.js); every machine sees each giant's feet come down where he walks; the host decides who was under them.
// Over the wire: gi [who, 1|0] drunk, and over; gl [who, x, y] he has landed; gg [who, which] a pumpkin is in his hands; gt [who, x, y, z, vx, vy, vz] and off it goes.
import * as THREE from 'three';
import { V3, rnd, clamp } from './rules_journey.js';
import * as P from './props_granny.js';
export const BIG = 4.6, LASTS = 16, AGAIN = 40, STEP = 470, FOOT = 265, LAND = 640;
const EYE = 156, G0 = 2700, ease = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }, SOIL = [0.60, 0.46, 0.30], GREEN = [0.55, 0.94, 0.29];
export class Giants {
  // o: { vats: [[x, y]], veg, land(x, y, m) where he may go, posts() -> [[x, y, r]] what he goes round, pull: { at() -> place or null, go() } what else he can get hold of }
  constructor(Ru, o) {
    this.R = Ru; this.o = o; this.t = 0; this.me = null; this.them = new Map(); this.fly = []; this.cd = 0; const g = Ru.g; g.carry = (Q, dt) => this.hold(Q, dt); g.letGo = (Q) => this.jump(Q); g.mountHit = (Q, n) => (this.me && this.me.s > 1.4 ? n * 0.35 : n);
    this.V = o.vats.map(([x, y, open], i) => { const G = Ru.group(x, y, 0, 0); G.position.y = Ru.gh(x, y) - 4; Ru.piece(P.vat(), G); const L = new THREE.Group(); G.add(L); Ru.piece(P.vatLid(), L); L.position.set(0, P.VAT.lip, 0); const w = Ru.piece(P.vatGlow(), G, 0, 0, 0, 0, 1, 1); return { i, x, y, G, lid: L, w, open: !!open, lt: open ? 9 : 0, at: Ru.w(x, y, 60) }; });
    this.use = { type: 'Quest', pos: V3(), useRadius: 420, enabled: true, near: null, isUsable: () => !!this.pick(), prompt: () => this.say(), q: { usable: () => !!this.pick(), prompt: () => '', use: (Q) => this.used(Q) } }; g.mech.objs.push(this.use);
  }
  off() { const g = this.R.g; g.carry = g.letGo = g.mountHit = null; g.mountBar = null; const L = g.mech.objs, i = L.indexOf(this.use); if (i >= 0) L.splice(i, 1); if (g.player.focus === this.use) g.player.focus = null; this.busy(g.player, false); for (const G of (g.net.ghosts ? g.net.ghosts.values() : [])) G.giant = null; }
  open(i, live = true) { const v = this.V[i]; if (!v || v.open) return; v.open = true; v.lt = live ? 0 : 9; if (live) this.R.loud('S_VatLid', v.at, 1.2, 1); }

  // ================================================================ what F does just now
  pick() {
    const Q = this.R.g.player, u = this.use, M = this.me; this.what = ''; if (Q.dead || Q.downed) return null;
    if (M) { if (M.s < BIG * 0.9 || M.left <= 0) return null; if (M.has || M.pullT > 0) { if (!(M.pullT > 0)) { this.what = 'throw'; u.pos.copy(Q.pos); return M; } return null; } const p = this.o.pull && this.o.pull.at(); if (p && Math.hypot(p.x - M.p.x, p.z - M.p.z) < 1000) { this.what = 'pull'; u.pos.copy(Q.pos); return M; } const v = this.o.veg.near(M.p, 520); if (v) { this.what = 'grab'; this.near = v; u.pos.copy(Q.pos); return v; } return null; }
    for (const v of this.V) if (v.open && v.lt > 0.5 && Math.hypot(v.x + this.R.A.c[0] - Q.pos.x, v.y + this.R.A.c[1] - Q.pos.z) < 420) { this.what = this.cd > 0 ? 'wait' : 'drink'; u.pos.copy(v.at).setY(Q.pos.y); this.vat = v; return v; } return null;
  }
  say() { if (this.what === 'wait') return `Ready again in ${Math.ceil(this.cd)} s`; return { drink: '[F] Drink the brew', grab: '[F] Pick up the pumpkin', pull: '[F] Pull up the turnip', throw: '[F] Throw it' }[this.what] || ''; }
  used(Q) { if (!this.pick()) return; const w = this.what; if (w === 'drink') this.drink(Q); else if (w === 'grab') this.grab(Q, this.near); else if (w === 'pull') { this.me.pullT = 1.15; this.R.g.audio.play('S_GiantHeave', 1, 1); this.o.pull.go(); } else if (w === 'throw') this.hurl(Q); }
  id() { return String(this.R.g.net.me || 'me'); }
  tell(kind, a) { const R = this.R; if (R.host) R.cue(kind, a); else R.ask([kind, ...a]); }
  drink(Q) {
    const R = this.R, g = R.g; if (this.me) return; if (Q.sliding) Q.endSlide(); if (Q.grappling) Q.endGrapple(false); const p = Q.pos.clone(); p.y = R.T_.H(p.x, p.z); this.me = { t: 0, left: LASTS, s: 1, p, y0: Q.pos.y - 91 - p.y, v: V3(), up: 0, vy: 0, ph: 0, sd: 1, has: null, pullT: 0, ch: 0, bob: 0 }; this.me.up = Math.max(0, this.me.y0); g.audio.play('S_Drink', 1, 1); this.tell('gi', [this.id(), 1]); g.vm && g.vm.jolt && g.vm.jolt(0.5);
  }
  over() { const M = this.me; if (!M || M.out) return; M.out = true; M.t1 = 0; this.R.g.audio.play('S_GiantShrink', 1, 1); if (M.has) this.hurl(this.R.g.player, 0.25); this.tell('gi', [this.id(), 0]); }
  letGo(Q) { const M = this.me; this.me = null; this.busy(Q, false); this.cd = this.o.again ? this.o.again() : AGAIN; this.R.g.mountBar = null; Q.pos.set(M.p.x, M.p.y + 92, M.p.z); if (this.R.safeSpot) this.R.safeSpot(Q); Q.vel.set(0, 60, 0); Q.grounded = false; Q.timeSinceJump = 1; }
  // both hands are full: the gun goes down, and fire throws (player.js held)
  busy(Q, on) { const H = this.hands || (this.hands = {}); if (on) Q.held = H; else if (Q.held === H) { Q.held = null; Q.heldFire = false; } }
  jump() { const M = this.me; if (!M) return false; if (M.s > BIG * 0.9 && M.up < 4 && M.vy <= 0 && !(M.pullT > 0)) { M.vy = 1480; M.up = 5; this.R.g.audio.play('S_GiantJump', 0.9, 1); } return true; }
  // ---- how he goes: like something that heavy, but he goes
  hold(Q, dt) {
    const M = this.me; if (!M) return false; const R = this.R, g = R.g, T = R.T_; if (Q.dead || Q.downed) { this.letGo(Q); return false; } M.t += dt;
    // up he goes, with a wobble at the top; and down again, faster
    if (M.out) { M.t1 += dt; const u = clamp(M.t1 / 0.55, 0, 1); M.s = 1 + (BIG - 1) * (1 - u * u * (3 - 2 * u)); if (u >= 1) { this.letGo(Q); return true; } } else if (M.t < 0.35) M.s = 1; else { const u = clamp((M.t - 0.35) / 0.95, 0, 1), e = 1 + Math.pow(2, -7 * u) * -1 * Math.cos(u * 9.5); M.s = 1 + (BIG - 1) * clamp(e, 0, 1.12); if (!M.grew && u > 0) { M.grew = true; g.audio.play('S_GiantGrow', 1, 1); Q.fovKick = Math.max(Q.fovKick || 0, 12); } M.left -= dt * (u >= 1 ? 1 : 0); if (M.left <= 0) this.over(); }
    M.pullT = Math.max(0, M.pullT - dt); M.ch = Math.max(0, M.ch - dt); const k = clamp((M.s - 1) / (BIG - 1), 0, 1), d = Q.inputDir(), w = Math.min(1, d.length()); if (Q.dashT > 0) { Q.dashT = 0; if (k > 0.9 && !(M.ch > 0)) M.ch = 0.5; }
    const still = M.t < 0.5 || M.pullT > 0, top = still ? 0 : (M.ch > 0 ? 2050 : 380 + 880 * k) * w, wx = d.x * top, wz = d.z * top, acc = (M.up > 0 ? 900 : M.ch > 0 ? 9000 : 3400) * dt, ax = wx - M.v.x, az = wz - M.v.z, al = Math.hypot(ax, az); if (al > acc) { M.v.x += ax / al * acc; M.v.z += az / al * acc; } else { M.v.x = wx; M.v.z = wz; }
    // where he may go: not over the fences, round what is as high as he is
    const c = R.A.c, m = 60 + 110 * k, ok = (x, z) => this.o.land(x - c[0], z - c[1], m); let nx = M.p.x + M.v.x * dt, nz = M.p.z + M.v.z * dt; if (!ok(nx, nz)) { if (ok(nx, M.p.z)) { nz = M.p.z; M.v.z *= 0.6; } else if (ok(M.p.x, nz)) { nx = M.p.x; M.v.x *= 0.6; } else if (ok(M.p.x, M.p.z)) { nx = M.p.x; nz = M.p.z; M.v.multiplyScalar(0.5); } } for (const [x, y, r] of this.o.posts()) { const qx = nx - c[0] - x, qz = nz - c[1] - y, l = Math.hypot(qx, qz), rr = r + 60 + 70 * k; if (l < rr && l > 1) { const px = c[0] + x + qx / l * rr, pz = c[1] + y + qz / l * rr; if (ok(px, pz)) { nx = px; nz = pz; } } }
    const gone = Math.hypot(nx - M.p.x, nz - M.p.z); M.p.x = nx; M.p.z = nz; const y1 = T.H(nx, nz); if (M.up > 0 || M.vy > 0) { M.vy -= G0 * dt; M.up += M.vy * dt; if (M.up <= 0) { const v = -M.vy; M.up = 0; M.vy = 0; if (v > 700 && k > 0.8) { const [x, y] = R.loc(M.p); this.landed('me', M.p, true); this.tell('gl', [this.id(), Math.round(x), Math.round(y)]); Q.addShake && Q.addShake(0.22); } } } M.p.y += (y1 - M.p.y) * Math.min(1, dt * 10);
    // his feet
    if (k > 0.75 && M.up <= 0) { M.ph += gone / STEP; if (M.ph >= 1) { M.ph -= 1; M.sd = -M.sd; const f = V3(M.v.x, 0, M.v.z).normalize(), at = M.p.clone().addScaledVector(f, 120).add(V3(-f.z * 95 * M.sd, 0, f.x * 95 * M.sd)); this.foot('me', at, true); } }
    M.bob += ((M.up > 0 ? 0 : -Math.abs(Math.sin(M.ph * Math.PI)) * 34 * k * clamp(gone / Math.max(1e-3, dt) / 700, 0, 1)) - M.bob) * Math.min(1, dt * 12);
    Q.pos.set(M.p.x, M.p.y + M.up + EYE * M.s + M.bob - (Q.eyeZ || 66), M.p.z); Q.vel.set(M.v.x, 0, M.v.z); Q.grounded = true; Q.timeSinceJump = 0.3; Q.sliding = false; Q.wallRunning = false; Q.airJumps = 0; this.busy(Q, !!(M.has || M.pullT > 0)); if (M.has && M.hasT > 0.45 && Q.heldFire) this.hurl(Q); g.mountBar = M.out ? null : { f: clamp(M.left / LASTS, 0, 1), name: 'Giant' }; return true;
  }

  // ================================================================ boots. Everybody sees and hears them; the host says who was under one
  foot(who, at, mine) {
    const R = this.R, g = R.g, d = g.camera.position.distanceTo(at), big = who === 'me' || d < 4200; at.y = R.T_.H(at.x, at.z); if (big) { R.loud('S_GiantStep', at, mine ? 0.75 : 1.1, rnd(0.94, 1.06)); for (let i = 0; i < 6; i++) { const a = i * 1.05 + rnd(0, 0.6), v = rnd(180, 420); g.fx.add({ pos: at.clone().add(V3(Math.cos(a) * 120, 14, Math.sin(a) * 120)), vel: V3(Math.cos(a) * v, rnd(30, 120), Math.sin(a) * v), drag: 3.4, life: rnd(0.45, 0.8), size0: rnd(70, 110), size1: rnd(170, 240), c0: [...SOIL, 0.5], c1: [...SOIL, 0], tex: 'FX_Puff', mist: true }); } R.chips(at.clone().add(V3(0, 16, 0)), 4, [[0.42, 0.28, 0.18], [0.48, 0.64, 0.26]], 420, 20); if (mine) g.player.addShake && g.player.addShake(0.05); else if (d < 1500) g.shakeAt(at, 90); }
    for (const v of this.o.veg.under(at.x, at.z, 110)) this.o.veg.squash(v, true); this.tread(who, at, FOOT, 1.15, 0.30);
  }
  landed(who, at, mine) { const R = this.R, g = R.g; at = at.clone(); at.y = R.T_.H(at.x, at.z); R.loud('S_GiantLand', at, 1.3, 1); g.fx.dust(at.clone().add(V3(0, 10, 0)), SOIL, 520); R.chips(at.clone().add(V3(0, 20, 0)), 16, [[0.42, 0.28, 0.18], [0.36, 0.24, 0.15], [0.48, 0.64, 0.26]], 760, 30); g.shakeAt(at, mine ? 260 : 420); for (const v of this.o.veg.under(at.x, at.z, 300)) this.o.veg.squash(v, true); this.tread(who, at, LAND, 0.95, 0.34); }
  // r round, k of an ordinary goblin's health at the middle; kb of a big one's
  tread(who, at, r, k, kb) {
    const R = this.R; if (!R.host) return; let n = 0; const by = who === 'me' ? null : who; for (const E of [...R.g.enemies]) { if (E.dead || E.remote || E.burrowed || E.flung) continue; const x = E.pos.x - at.x, z = E.pos.z - at.z, d = Math.hypot(x, z); if (d > r + E.radius || E.pos.y - E.half > at.y + 260) continue; const big = E.ai === 'Brute' || E.grown || E.isBoss, o = V3(x, 0, z).normalize(); o.y = 0.4; R.smash(E, (big ? kb : k) * (d < r * 0.6 ? 1 : 0.72), o, by); if (!E.dead && !E.isBoss) { E.applyKnock(V3(o.x * 420, 380, o.z * 420)); E.staggerT = Math.max(E.staggerT || 0, 0.4); } if (E.dead) n++; }
    if (n && (this.sq || 0) < this.t) { this.sq = this.t + 0.06; R.loud('S_GobSquish', at, clamp(0.6 + n * 0.12, 0.6, 1.2), rnd(0.9, 1.12)); }
  }
  // ================================================================ a pumpkin in both hands
  grab(Q, v) { const M = this.me; if (!v || v.st || M.has) return; this.o.veg.pull(v); M.has = { k: v.k, s: v.s, i: v.i }; M.hasT = 0; this.tell('gg', [this.id(), v.i]); this.R.g.audio.play('S_GiantHeave', 0.8, 1.2); }
  hurl(Q, k = 1) {
    const M = this.me, h = M && M.has; if (!h) return; M.has = null; const f = V3(-Math.sin(Q.yaw) * Math.cos(Q.pitch), Math.sin(Q.pitch), -Math.cos(Q.yaw) * Math.cos(Q.pitch)), a = Q.pos.clone().add(V3(0, (Q.eyeZ || 66) - 120, 0)).addScaledVector(f, 330), v = f.clone().multiplyScalar(3500 * k); v.y += 420 * k; v.x += M.v.x * 0.5; v.z += M.v.z * 0.5; const c = this.R.A.c, n = [this.id(), h.k, a.x - c[0], a.z - c[1], a.y, v.x, v.y, v.z].map((q, i) => (i ? Math.round(q) : q)); this.R.g.audio.play('S_GiantThrow', 1, 1); if (this.held) this.held.visible = false; this.throwIt(n, true); this.tell('gt', n);
  }
  throwIt(a, mine) { const c = this.R.A.c, q = { who: mine ? 'me' : String(a[0]), k: a[1] | 0, p: V3(c[0] + (+a[2] || 0), +a[4] || 0, c[1] + (+a[3] || 0)), v: V3(+a[5] || 0, +a[6] || 0, +a[7] || 0), t: 0, m: null, w: V3(rnd(-3, 3), rnd(-2, 2), rnd(-3, 3)) }; q.m = this.pump(q.k); q.m.position.copy(q.p); this.fly.push(q); }
  // (k 9: the turnip)
  pump(k) { const o = new THREE.Group(); if (k === 9) { this.R.piece(P.turnip(), o, 0, 0, -330, 0, 1); this.R.piece(P.turnipTop(), o, 0, 0, 405, 0, 1); } else this.R.piece(P.pumpkin(k), o, 0, 0, -270, 0, 1); this.R.root.add(o); return o; }
  burst(q) {
    const R = this.R, g = R.g, p = q.p.clone(); p.y = R.T_.H(p.x, p.z) + 60; R.loud('S_PumpBurst', p, 1.5, rnd(0.95, 1.05)); const big = q.k === 9; R.chips(p, big ? 34 : 26, big ? [[0.69, 0.23, 0.49], [0.96, 0.92, 0.84], [0.54, 0.16, 0.39], [0.42, 0.62, 0.26]] : [[0.91, 0.48, 0.12], [0.96, 0.62, 0.22], [0.98, 0.80, 0.44]], big ? 1200 : 980, big ? 90 : 62); g.shakeAt(p, 380); g.fx.dust(p, [0.90, 0.56, 0.24], 420);
    for (let i = 0; i < 16; i++) { const a = rnd(0, 6.28), v = rnd(260, 900); g.fx.add({ pos: p.clone().add(V3(rnd(-120, 120), rnd(0, 160), rnd(-120, 120))), vel: V3(Math.cos(a) * v, rnd(200, 820), Math.sin(a) * v), gravity: 1500, life: rnd(0.5, 1.0), size0: rnd(70, 140), size1: 40, c0: [0.98, 0.68, 0.26, 0.95], c1: [0.90, 0.44, 0.12, 0], tex: 'FX_Drop' }); }
    for (const v of this.o.veg.under(p.x, p.z, 260)) this.o.veg.squash(v, true); this.tread(q.who, p, big ? 980 : 640, big ? 2 : 1.25, big ? 0.9 : 0.55); R.root.remove(q.m);
  }

  // ================================================================ the wire
  asked(a) { const k = a[0]; if (k !== 'gi' && k !== 'gl' && k !== 'gg' && k !== 'gt') return false; this.R.cue(k, a.slice(1)); return true; }
  cued(kind, a) {
    if (kind !== 'gi' && kind !== 'gl' && kind !== 'gg' && kind !== 'gt') return false; if (!Array.isArray(a)) return true; const id = String(a[0]), own = id === this.id() || (id === 'me' && this.R.host && !this.R.g.net.active); if (own) return true;
    if (kind === 'gi') { if (a[1]) this.them.set(id, { t: 0, s: 1, ph: 0, sd: 1, out: false, p: null, has: null }); else { const M = this.them.get(id); if (M) { M.out = true; M.t1 = 0; } } const G = this.ghost(id); if (G) this.R.loud(a[1] ? 'S_GiantGrow' : 'S_GiantShrink', G.pos, 1.2, 1); return true; }
    const M = this.them.get(id); if (kind === 'gl') { this.landed(id, this.R.w(+a[1] || 0, +a[2] || 0), false); return true; } if (kind === 'gg') { const v = this.o.veg.L[a[1] | 0]; if (v) { this.o.veg.pull(v); if (M) M.has = { k: v.k }; } return true; } if (kind === 'gt') { if (M) { M.has = null; if (M.pk) M.pk.visible = false; } this.throwIt(a, false); return true; } return true;
  }
  ghost(id) { const L = this.R.g.net.ghosts; return L ? L.get(id) : null; }

  // ================================================================ every frame
  frame(dt) {
    this.t += dt; this.cd = Math.max(0, this.cd - dt); const R = this.R, g = R.g, Q = g.player, M = this.me;
    for (const v of this.V) { v.lt += v.open ? dt : 0; const u = clamp(v.lt / 0.75, 0, 1); v.lid.position.set(-520 * u, P.VAT.lip + 420 * 4 * u * (1 - u) * (v.open ? 1 : 0) - 330 * ease((u - 0.4) / 0.6), 60 * u); v.lid.rotation.z = u * 1.9; if (v.open && u >= 1 && !v.dn) { v.dn = true; if (v.lt < 2) R.loud('S_LidDown', v.at, 0.9, 1); v.lid.rotation.z = 0.16; } if (v.dn) { v.lid.rotation.z = 0.16; v.lid.position.set(-470, 22, 60); }
      v.w.visible = v.open || v.lt > 0; v.gl = (v.gl ?? 1) + ((this.cd > 0 && !M ? 0.35 : 1) - (v.gl ?? 1)) * Math.min(1, dt * 3); v.w.material.uniforms.uGlow.value = v.gl; v.w.scale.y = 1 + 0.03 * Math.sin(this.t * 3 + v.i); if (v.open && g.camera.position.distanceToSquared(v.at) < 2.6e7 && Math.random() < dt * 5) { const a = rnd(0, 6.28), r = rnd(20, 150); g.fx.add({ pos: v.at.clone().add(V3(Math.cos(a) * r, 230, Math.sin(a) * r)), vel: V3(rnd(-12, 12), rnd(60, 150), rnd(-12, 12)), drag: 0.4, life: rnd(0.8, 1.6), size0: rnd(10, 20), size1: rnd(22, 40), c0: [...GREEN, 0.85], c1: [0.8, 1, 0.4, 0], tex: 'FX_Disc', kind: 'fx', glow: 1 }); } }
    // what he holds, in front of him; low, so that he sees where he throws it
    if (M && M.has) { M.hasT += dt; if (!this.held || this.heldK !== M.has.k) { if (this.held) R.root.remove(this.held); this.held = this.pump(M.has.k); this.heldK = M.has.k; } const u = ease(M.hasT / 0.4), f = V3(-Math.sin(Q.yaw), 0, -Math.cos(Q.yaw)), e = V3(M.p.x, M.p.y + M.up + EYE * M.s + M.bob, M.p.z), at = e.addScaledVector(f, 640).add(V3(0, -470 - 380 * (1 - u) + 420 * Math.sin(Q.pitch) * 0.8, 0)); this.held.visible = true; this.held.position.copy(at); this.held.rotation.set(0.10 * Math.sin(this.t * 2), Q.yaw, 0.06 * Math.sin(this.t * 1.7)); } else if (this.held) this.held.visible = false;
    // the others
    for (const [id, O] of this.them) {
      const G = this.ghost(id); if (!G || G.dead || !G.fresh) { this.them.delete(id); if (G) G.giant = null; if (O.pk) R.root.remove(O.pk); continue; } O.t += dt; if (O.out) { O.t1 += dt; O.s = 1 + (BIG - 1) * (1 - ease(O.t1 / 0.55)); if (O.t1 > 0.6) { this.them.delete(id); G.giant = null; if (O.pk) R.root.remove(O.pk); continue; } } else { const u = clamp((O.t - 0.35) / 0.95, 0, 1); O.s = O.t < 0.35 ? 1 : 1 + (BIG - 1) * clamp(1 - Math.pow(2, -7 * u) * Math.cos(u * 9.5), 0, 1.12); }
      const y = R.T_.H(G.pos.x, G.pos.z), up = Math.max(0, G.pos.y - (y + EYE * O.s - 66)); if (!O.p) O.p = V3(G.pos.x, y, G.pos.z); const mx = G.pos.x - O.p.x, mz = G.pos.z - O.p.z, l = Math.hypot(mx, mz); O.p.set(G.pos.x, y, G.pos.z); G.giant = { s: O.s, y: y + (up > 60 ? up : 0) - 4 }; if (O.s > BIG * 0.75 && up < 60) { O.ph += Math.min(l, 400) / STEP; if (O.ph >= 1) { O.ph -= 1; O.sd = -O.sd; const f = V3(mx, 0, mz).normalize(); this.foot(id, O.p.clone().addScaledVector(f, 120).add(V3(-f.z * 95 * O.sd, 0, f.x * 95 * O.sd)), false); } }
      if (O.has) { if (!O.pk || O.pkk !== O.has.k) { if (O.pk) R.root.remove(O.pk); O.pk = this.pump(O.has.k); O.pkk = O.has.k; } const f = V3(Math.sin(G.yaw), 0, Math.cos(G.yaw)); O.pk.visible = true; O.pk.position.set(G.pos.x + f.x * 330, y + up + 470, G.pos.z + f.z * 330); O.pk.rotation.y = G.yaw; } else if (O.pk) O.pk.visible = false;
    }
    for (const q of this.fly) { q.t += dt; q.v.y -= 2100 * dt; q.p.addScaledVector(q.v, dt); q.m.position.copy(q.p); q.m.rotation.x += q.w.x * dt; q.m.rotation.y += q.w.y * dt; q.m.rotation.z += q.w.z * dt; const y = R.T_.H(q.p.x, q.p.z); if (q.p.y < y + 150 || q.t > 5) { this.burst(q); q.done = true; } } if (this.fly.length) this.fly = this.fly.filter((q) => !q.done);
    // what is near a giant's boots would rather be somewhere else (the host)
    if (R.host && (this.fT = (this.fT || 0) - dt) <= 0) { this.fT = 0.35; const L = []; if (M && M.s > 3) L.push(M.p); for (const O of this.them.values()) if (O.s > 3 && O.p) L.push(O.p); if (L.length) for (const E of g.enemies) { if (E.dead || E.remote || E.isBoss || E.grown || E.ai === 'Brute' || E.ai === 'Flyer' || E.burrowed || E.flung || E.stance || !E.def.folk || E.fleeT > 0) continue; if (L.some((p) => Math.hypot(p.x - E.pos.x, p.z - E.pos.z) < 820) && Math.random() < 0.55) { E.fleeT = rnd(1.1, 1.9); if (Math.random() < 0.12) R.loud('S_GobPanic', E.pos, 0.8, rnd(0.95, 1.15)); } } }
  }
}
