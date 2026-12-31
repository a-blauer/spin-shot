// (NOTES 458) Highbough: the Blight is eating through the ropes the rangers' village hangs by. By the share of the horde that is down the
// rangers let the next bridge down, and a while after that the deck behind it goes: rope after rope, leaning, and then all of it, and
// whatever is still on it goes with it. So the way to clear a deck is to keep them on it to the last and be off it yourself. It is the
// same for the four decks, one after the other, up to the ledge before the great oak.
//   a deck    whole, going (its ropes part, one by one: WARN seconds at most, less once nobody is left on it), falling, gone
//   a bridge  drawn up with its eyes painted on you, let down, and when the deck at its far end has gone, hanging
//   a line    shot over when its bridge comes down. Jump to the bar and it takes you across
//   an owl    whoever goes over the edge is fetched back, for a fifth of their health
// The horde climbs: it comes up over the rails out of the dark. What is knocked off a deck is dead, and it is yours.
import * as THREE from 'three';
import { addRules, ease } from './rules.js';
import { Journey, V3, TAU, rnd, clamp } from './rules_journey.js';
import { V, R } from './mapkit.js';
import { PRIM, shapeId } from './world.js';
import { G as U } from './render.js';
import { gnome } from './rules_ch1.js';
import { animateCharacter } from './character.js';
import { Owl, Flock } from './owl.js';
import { lodGeo, lodPick } from './lod.js';
import * as P from './props_bough.js';
import { DECKS, BRIDGES, LINES, PERCH, TREES, LEDGE, FLOOR, EDGE, DOORY, railsOf, ledgeRim, Y } from './ch2_bough.js';

const lerp = (a, b, t) => a + (b - a) * t, sst = (a, b, x) => ease(clamp((x - a) / (b - a), 0, 1)), UPV = V3(0, 1, 0);
const OPEN = [0.12, 0.32, 0.52, 0.7], WARN = 16, SOON = 4.5, UPA = 1.7, GRAV = 1750, HALF = 90;
const WOOD = [[0.61, 0.43, 0.27], [0.42, 0.3, 0.2], [0.73, 0.53, 0.34], [0.8, 0.7, 0.5]];
// many pieces as one mesh: [pair, x, y, z, yaw, s]
function merge(L, mx, my) {
  let nv = 0, ni = 0; const Gs = L.map((q) => { const g = PRIM.GEOS[shapeId(q[0][0], q[0][1])]; nv += g.attributes.position.count; ni += g.index.count; return g; }), pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), col = new Float32Array(nv * 3), kind = new Float32Array(nv), idx = new Uint32Array(ni), v = V3(), any = (k) => Gs.some((q) => q.attributes[k]), cut = any('aCut') ? new Int16Array(nv * 4) : null, mat = any('aMat') ? new Uint8Array(nv * 4) : null;   // (NOTES 530) the marks of the tools go with them
  let o = 0, w = 0;
  L.forEach((q, i) => { const g = Gs[i], A = g.attributes, Q = R(0, q[4] || 0, 0).quat3(), at = V(q[1] - mx, q[2] - my, q[3] || 0).to3(), s = q[5] || 1, n = A.position.count; for (let k = 0; k < n; k++) { v.fromBufferAttribute(A.position, k).multiplyScalar(s).applyQuaternion(Q).add(at); v.toArray(pos, (o + k) * 3); v.fromBufferAttribute(A.normal, k).applyQuaternion(Q); v.toArray(nor, (o + k) * 3); col[(o + k) * 3] = A.color.getX(k); col[(o + k) * 3 + 1] = A.color.getY(k); col[(o + k) * 3 + 2] = A.color.getZ(k); if (A.aKind) kind[o + k] = A.aKind.getX(k); if (cut && A.aCut) for (let e = 0; e < 4; e++) { const f = A.aCut.array[k * 4 + e]; cut[(o + k) * 4 + e] = s === 1 || A.aCut.array[k * 4 + 3] < -28000 || (e < 3 && A.aCut.array[k * 4 + 2] < 0) ? f : f * s; } if (mat && A.aMat) for (let e = 0; e < 4; e++) mat[(o + k) * 4 + e] = A.aMat.array[k * 4 + e]; } for (let k = 0; k < g.index.count; k++) idx[w++] = g.index.getX(k) + o; o += n; });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setAttribute('aKind', new THREE.BufferAttribute(kind, 1)); if (cut) g.setAttribute('aCut', new THREE.BufferAttribute(cut, 4)); if (mat) g.setAttribute('aMat', new THREE.BufferAttribute(mat, 4)); g.setIndex(new THREE.BufferAttribute(idx, 1)); g.computeBoundingSphere(); lodGeo(g, [[2300, 4], [3900, 8], [6400, 17]], true); g.userData.keep = true; return g;
}
// one thing stretched between two places (a shape 1000 long, up)
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _s = V3(), _d = V3(), NIL = new THREE.Matrix4().makeScale(0, 0, 0);
// many of one shape, drawn together. put(i, ...) sets one; hide(i)
class Batch {
  constructor(R, pair, n, glow = 0, mat = null) { const m = (this.m = new THREE.InstancedMesh(PRIM.GEOS[shapeId(pair[0], pair[1])], mat || R.mat(glow), n)); m.frustumCulled = false; if (glow) m.userData.noShadow = true; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); for (let i = 0; i < n; i++) m.setMatrixAt(i, NIL); m.count = 0; R.root.add(m); }
  add() { return this.m.count++; }
  span(i, a, b, w = 1) { _d.subVectors(b, a); const L = _d.length() || 1; _q.setFromUnitVectors(UPV, _d.divideScalar(L)); this.m.setMatrixAt(i, _m.compose(a, _q, _s.set(w, L / 1000, w))); this.m.instanceMatrix.needsUpdate = true; return _q; }
  at(i, p, q, s = 1) { this.m.setMatrixAt(i, _m.compose(p, q, _s.setScalar(s))); this.m.instanceMatrix.needsUpdate = true; }
  hide(i) { this.m.setMatrixAt(i, NIL); this.m.instanceMatrix.needsUpdate = true; }
}

export class Bough extends Journey {
  get ownReach() { return true; }
  build() {
    const g = this.g, T = this.T_, K = (this.K = T.decks), A = this.A; this.off = this.off || []; this.fr = 0; this.nb = 0; this.ng = 0; this.going = -1; this.credit = true; this.lift = null; this.ride = null; this.oak = -1; this.half = -1; this.lx = [];
    K.reset(); g.phys.slabs = K.all; g.fence = (Q) => this.rail(Q); g.carry = (Q, dt) => this.hold(Q, dt); g.letGo = (Q) => this.drop1(Q);
    const mist = U.mist.value.clone(); U.mist.value.set(420, 1700, 1500, 1.55); U.moon.value.set(0.5, 0.42, 0.76, 1); this.off.push(() => { K.reset(); g.phys.slabs = []; g.fence = g.carry = g.letGo = null; U.mist.value.copy(mist); U.moon.value.w = 0; const W = g.world; if (W && W.lights) W.lights = W.lights.filter((q) => !this.lx.includes(q)); });
    const solid = this.mat(0, { surface: true, leaf: true, cut: 1, hewn: 1 }), lit = this.mat(1.15), light = (x, y, z, size, c) => { const q = { p: this.abs(x, y, z), c: new THREE.Color(c.r, c.g, c.b), size, ch: -1, n: 1 }; (g.world.lights = g.world.lights || []).push(q); this.lx.push(q); return q; };
    this.rp = new Batch(this, P.hawser(), 96); this.sk = [1, 2, 3].map((k) => new Batch(this, P.ropeSac(k), 14)); this.sg = [1, 2, 3].map((k) => new Batch(this, P.ropeSacGlow(k), 14, 1.2));
    // ---- the decks
    this.dk = DECKS.map((D, i) => { const F = D.F, G = new THREE.Group(), geo = D.geo || (D.geo = [merge(F.solid, F.mx, F.my), merge(F.glow, F.mx, F.my)]), m = new THREE.Mesh(geo[0], solid), q = new THREE.Mesh(geo[1], lit); q.userData.noShadow = true; m.onBeforeRender = q.onBeforeRender = lodPick; G.position.copy(this.abs(F.mx, F.my, D.z)); G.add(m, q); this.root.add(G);
      const Q = { i, D, G, st: 0, t: 0, ax: 0, ay: 0, vx: 0, vy: 0, cut: 0, S: K.L.find((s) => s.deck === i), rails: railsOf(i), at: G.position.clone(), w: V3(), lamps: F.lamps.map(([x, y, z, s, c]) => ({ q: light(x, y, D.z + z, s, c), o: V3(x - F.mx, z, y - F.my) })) };
      Q.ropes = D.ropes.map(([x, y, t, up], k) => { const [tx, ty, r] = TREES[t], d = Math.hypot(x - tx, y - ty) || 1, rr = P.boughR(r, up) * 1.05, cx = F.mx - x, cy = F.my - y, cl = Math.hypot(cx, cy) || 1, foot = V3(x + cx / cl * 34 - F.mx, 292, y + cy / cl * 34 - F.my), top = this.abs(tx + (x - tx) / d * rr, ty + (y - ty) / d * rr, D.z + up), s = 0.36 + 0.3 * ((k * 0.618) % 1), v = (k + i) % 3; const b = this.sk[v].add(); this.sg[v].add(); return { k, foot, top, i: this.rp.add(), v, b, s, sac: V3(), x: x - F.mx, y: y - F.my, cut: -1, low: -1 }; });
      return Q; });
    this.dk.forEach((Q) => { const F = Q.D.F; for (const q of F.solid) { const geo = PRIM.GEOS[shapeId(q[0][0], q[0][1])]; g.guard.add(geo, new THREE.Matrix4().compose(V(q[1] - F.mx, q[2] - F.my, q[3] || 0).to3().add(Q.at), R(0, q[4] || 0, 0).quat3(), new THREE.Vector3().setScalar(q[5] || 1)), () => Q.st < 2); } });   // (NOTES 463) a deck is drawn as one piece: its houses are named to the guard one by one
    // ---- the bridges, drawn up; the ropes they hang by; the rangers at the winch
    this.br = BRIDGES.map((q, i) => { const L = Math.hypot(q.b[0] - q.a[0], q.b[1] - q.a[1]), G = new THREE.Group(), H = new THREE.Group(), D = q.to < 4 ? this.dk[q.to] : null, yaw = Math.atan2(q.b[1] - q.a[1], q.b[0] - q.a[0]) * 57.2958 - 90; const at = this.abs(q.b[0], q.b[1], q.b[2]); if (D) { D.G.add(G); G.position.copy(at).sub(D.at); } else { this.root.add(G); G.position.copy(at); } G.quaternion.copy(R(0, yaw, 0).quat3()); G.add(H); const m = this.piece(P.drawBridge(Math.round(L), q.w), H); m.material = solid; this.piece(P.bridgeEyes(Math.round(L), q.w), H, 0, 0, 0, 0, 1, 0.9); const B = { i, q, L, G, H, D, yaw, st: i ? 0 : 2, t: 0, th: i ? UPA : Math.atan2(q.a[2] - q.b[2], L), v: 0, rest: Math.atan2(q.a[2] - q.b[2], L), S: K.L.find((s) => s.bridge === i), tie: [], w: q.w };
      if (D) for (const e of [-1, 1]) B.tie.push([this.rp.add(), e]); H.rotation.x = B.th; this.ties(B); return B; });
    this.crew = []; BRIDGES.forEach((q, n) => { if (q.to > 3) return; const D = this.dk[q.to], a = Math.atan2(q.b[1] - q.a[1], q.b[0] - q.a[0]), ux = Math.cos(a), uy = Math.sin(a), w = q.w + 70, e = n === 3 ? 1 : -1, x = q.b[0] + ux * 175 - uy * e * (w / 2 + 260) + ux * 40, y = q.b[1] + uy * 175 + ux * e * (w / 2 + 260) + uy * 40, dr = new THREE.Group(); dr.position.copy(this.abs(x, y, D.D.z + 104)).sub(D.at); dr.quaternion.copy(R(0, a * 57.2958 - 90, 0).quat3()); D.G.add(dr); const wh = new THREE.Group(); dr.add(wh); this.piece(P.drum(), wh); this.br[n].drum = wh;
      for (const s of n === 3 ? [1] : [-1, 1]) { const c = gnome(n * 2 + (s > 0 ? 1 : 0)), H = new THREE.Group(), gx = x + ux * s * 0 - uy * 0 + ux * -96 + (-uy) * s * 62, gy = y + uy * -96 + ux * s * 62; H.position.copy(this.abs(gx, gy, D.D.z)).sub(D.at); H.rotation.y = Math.atan2(ux, uy) + Math.PI; H.add(c); D.G.add(H); this.crew.push({ c, H, D, n, t: n * 1.7 + s, st: 0, x: gx, y: gy }); } });
    // ---- the lines
    this.zl = new Batch(this, P.zipLine(), LINES.length);
    this.ln = LINES.map((q, i) => { const D = this.dk[q.from], E = q.from < 3 ? this.dk[q.from + 1] : null, za = D.D.z, zb = E ? E.D.z : this.gh(q.b[0], q.b[1]), yaw = Math.atan2(q.b[1] - q.a[1], q.b[0] - q.a[0]) * 57.2958, a = this.abs(q.a[0], q.a[1], za + 378), b = this.abs(q.b[0], q.b[1], zb + 330), put = (O, x, y, z, w) => { const m = this.piece(P.zipPost(), O ? O.G : this.root); m.position.copy(this.abs(x, y, z)); if (O) m.position.sub(O.at); m.quaternion.copy(R(0, w, 0).quat3()); m.material = solid; return m; }; put(D, q.a[0], q.a[1], za, yaw); const pb = put(E, q.b[0], q.b[1], zb - 48, yaw + 180); void pb; const m = this.zl.add(); const bar = new THREE.Group(); this.piece(P.zipBar(), bar); this.piece(P.zipBarGlow(), bar, 0, 0, 0, 0, 1, 1.4); bar.visible = false; this.root.add(bar); const d = b.clone().sub(a), Ln = d.length(); d.divideScalar(Ln); return { i, q, a, b, d, L: Ln, m, bar, st: 0, t: 0, s: 0 }; });
    // (NOTES 468) what stops each bridge coming down: a knot grown on its landing
    [1, 2, 4, 5].forEach((n, k) => { const B = this.br[n], q = B.q, D = this.dk[k], ux = (q.b[0] - q.a[0]) / B.L, uy = (q.b[1] - q.a[1]) / B.L; this.bud({ at: OPEN[k], on: D.G, free: true, p: this.abs(q.a[0] - ux * 165, q.a[1] - uy * 165, D.D.z - 4).sub(D.at), s: 1.35, where: 'at the bridge', then: 'Then shoot the knot at the bridge to lower it.', ready: () => this.players().some((p) => (this.place(p) ?? -9) >= k), done: () => this.cue('open', k) }); });
    this.bud({ at: 0.94, last: true, p: this.abs(0, DOORY - 120, LEDGE.z + 380), n: V3(0, 0.1, -1), s: 1.8, where: 'on the oak’s door', then: 'Then shoot the knot on the oak’s door to open it.', done: () => this.cue('oak') }); this.after = 'The oak is open.';
    // ---- the owls
    this.flock = new Flock(this, PERCH.length);
    this.owls = PERCH.map(([d, x, y, a], i) => { const O = new Owl(this, i + 1), z = (d >= 0 && d < 4 ? DECKS[d].z : this.gh(x, y)) + 452, D = d >= 0 && d < 4 ? this.dk[d] : null, at = this.abs(x, y, z), l = D ? at.clone().sub(D.at) : null; O.deck = d; if (!D) { const m = this.piece(P.perch(430), this.root); m.position.copy(this.abs(x, y, z - 452)); m.quaternion.copy(R(0, a + 90, 0).quat3()); m.material = solid; this.solid(x, y, 28, 28, 430); } O.sit(at, -a / 57.2958, D ? () => (D.st < 2 ? l.clone().applyQuaternion(D.G.quaternion).add(D.G.position) : null) : null); return O; });
    // ---- what has grown over the oak's door
    { const y = DOORY; this.door = this.abs(0, y, LEDGE.z); this.knot = [-1, 1].map((s) => { const G = new THREE.Group(); G.position.copy(this.abs(0, y - 30, LEDGE.z)); this.root.add(G); const m = this.piece(P.doorKnot(s), G); m.material = solid; this.piece(P.doorKnotGlow(s), G, 0, 0, 0, 0, 1, 1.25); return { G, s, t: -1, vis: true }; }); this.shutD = this.block(0, y + 60, P.OAK.door, 90, 1300); this.amber = light(0, y - 420, LEDGE.z + 420, 320, { r: 1, g: 0.62, b: 0.24 }); this.amber.size = 12; }
  }
  // ---- where things are. (the ground here is whatever floor is there: Terrain.H)
  gh(x, y) { return this.T_.H(this.A.c[0] + x, this.A.c[1] + y); }
  w(x, y, z = 0) { return V3(this.A.c[0] + x, this.gh(x, y) + z, this.A.c[1] + y); }
  deckAt(p, pad = 0) { for (const D of this.dk) if (D.st < 2 && D.S.has(p.x, p.z, pad)) return D; return null; }
  onDeck(D, p) { return D.S.has(p.x, p.z, 40) && p.y > D.S.y(p.x, p.z) - 60; }
  // the place somebody is at, by number: -1 the hill, 0 to 3 a deck, 4 the ledge; null in between
  place(p) { const y = p.z - this.A.c[1]; for (const D of this.dk) if (D.S.has(p.x, p.z, 60)) return D.i; return y < EDGE + 130 ? -1 : y > LEDGE.y - 60 ? 4 : null; }
  // the first deck that will bear anybody, not earlier than this one
  next(i) { let k = Math.max(0, i); while (k < 4 && (this.dk[k].st > 1 || (this.dk[k].st === 1 && this.dk[k].t > 7))) k++; return k; }
  // open boards near a place on the floor k (a deck, or 4 the ledge)
  open(k, x, z, r = 340) { const g = this.g, L = []; let best = null, bs = 1e9; if (k > 3) { const c = this.abs(0, 12700, 0); for (let i = 0; i < 40; i++) { const u = c.x + rnd(-1900, 1900), v = c.z + rnd(-650, 900); if (this.D.openAt(u, v)) { const s = Math.hypot(u - x, v - z); if (s < bs) { bs = s; best = [u, v]; } } } } else { const S = this.dk[k].S; for (let i = 0; i < 110; i++) { const u = rnd(S.x0, S.x1), v = rnd(S.z0, S.z1); if (S.inside(u, v) < r || !this.D.openAt(u, v)) continue; const s = Math.hypot(u - x, v - z); if (s < bs) { bs = s; best = [u, v]; } } } void L; void g; if (!best) best = k > 3 ? [this.A.c[0], this.A.c[1] + 12700] : [this.A.c[0] + this.dk[k].S.mx, this.A.c[1] + this.dk[k].S.my]; return V3(best[0], this.T_.H(best[0], best[1]), best[1]); }

  // ================================================================ the host
  run(dt) {
    // (NOTES 468) a deck goes once somebody is over on the next one, and not by the count of the dead; or, if nobody will, after a while
    if (this.going < 0 && this.ng < 4 && this.nb > this.ng && this.br[[1, 2, 4, 5][this.ng]].st === 2) { const over = this.players().some((p) => (this.place(p) ?? -9) > this.ng); this.goT = (this.goT || 0) + (over ? dt * 20 : dt); if (this.goT > 50) { this.goT = 0; this.cue('go', this.ng); } }
    if (this.going >= 0) { const D = this.dk[this.going], Ps = this.players(), all = Ps.length > 0 && Ps.every((p) => !D.S.has(p.x, p.z, 20)); if (D.t > WARN || (all && D.t > SOON)) this.cue('drop', this.going); }
    this.falls(dt);
  }
  // it stands out on the rim, behind a rail or a house: a hop in to the nearest open boards
  hop(E, cx, cy) {
    const g = this.g, n = g.navCell, L = []; for (let j = -6; j <= 6; j++) for (let i = -6; i <= 6; i++) if (g.navFree(cx + i, cy + j) && g.navDist[(cy + j) * g.navW + cx + i] < 1e8) L.push([i * i + j * j, g.navOX + (cx + i + 0.5) * n, g.navOY + (cy + j + 0.5) * n]); L.sort((a, b) => a[0] - b[0]); const T = 0.72, from = V3(E.pos.x, E.pos.y + 30, E.pos.z);
    for (const [, x, z] of L.slice(0, 14)) { const d = V3(x - E.pos.x, 0, z - E.pos.z), l = d.length() || 1; if (l > 60 && g.phys.raycast(from, d.multiplyScalar(1 / l), l)) continue; this.hops = (this.hops || 0) + 1; E.over = 1; E.launch(V3((x - E.pos.x) / T, 565, (z - E.pos.z) / T)); return; } this.climb(E);
  }
  // what has gone over the edge, and what has been left behind
  falls(dt) {
    const g = this.g; if ((this.ft = (this.ft || 0) - dt) > 0) return; this.ft = 0.1; const Ps = this.players();
    for (const E of g.enemies) { if (E.dead || E.remote || E.isBoss || E.ai === 'Flyer' || E.burrowed) continue; const f = E.pos.y - E.half;
      if (E.over) { if (E.grounded || (E.over -= 0.1) <= 0 || (E.vel.y < 0 && f < E.gz - 440)) E.over = 0; else continue; }
      if (E.grounded) { E.gz = f; if (E.lostT > 0.9 || (this.cutOff(E.pos) && Ps.length)) { E.cutT = (E.cutT || 0) + 0.1; if (E.cutT > 1.6 + (E.id % 7) * 0.3) { E.cutT = 0; this.leapOff(E, Ps); } } else E.cutT = 0; const [cx, cy] = g.cellOf(E.pos.x, E.pos.z); if (g.navFree(cx, cy) || E.anchored) { if (E.rimT) E.rimT = 0; } else if ((E.rimT = (E.rimT || 0) + 0.1) > 1.2) { E.rimT = 0; this.hop(E, cx, cy); } continue; }
      const z0 = E.gz ?? this.T_.H(E.pos.x, E.pos.z); if (f > z0 - 420) continue;
      if (E.leapt || (E.sinceHit > 4 && !E.sunk)) { E.leapt = false; this.climb(E); continue; }   /* it was coming after you, or missed its step: up again */
      E.dropAt = this.shelf(E); this.smash(E, 1); }
  }
  cutOff(p) { const k = this.place(p); return k === -1 && this.dk[0].st > 1; }
  // left behind on a hill nobody is on: it goes off the edge after you, and comes up where you are
  leapOff(E, Ps) { let P0 = Ps[0], d = 1e9; for (const p of Ps) { const q = Math.hypot(p.x - E.pos.x, p.z - E.pos.z); if (q < d) { d = q; P0 = p; } } if (d < 700) return; const dx = P0.x - E.pos.x, dz = P0.z - E.pos.z, l = Math.hypot(dx, dz) || 1; E.leapt = true; E.launch(V3(dx / l * 900, 760, dz / l * 900)); }
  // where what it dropped is put: open boards near whoever is nearest
  shelf(E) { const Ps = this.players(); let p = Ps[0], d = 1e9; for (const q of Ps) { const e = Math.hypot(q.x - E.pos.x, q.z - E.pos.z); if (e < d) { d = e; p = q; } } if (!p) return E.pos.clone(); const k = this.place(p); if (k === null || k < 0) return p.clone(); for (let i = 0; i < 14; i++) { const a = Math.random() * TAU, r = rnd(200, 620), x = p.x + Math.cos(a) * r, z = p.z + Math.sin(a) * r; if (this.D.openAt(x, z)) return V3(x, this.T_.H(x, z) + 60, z); } return p.clone(); }
  // ---- up over the rail. A place on the rim of the floor somebody is on, not in their face: { p, n: the way in }
  rim(k0 = null) {
    const Ps = this.players(); if (!Ps.length) return null; const p = Ps[Math.floor(Math.random() * Ps.length)], k = k0 ?? this.place(p); if (k === null || k < 0) return null; const me = this.g.player, f = me.pos === p ? me.forward() : null; let best = null, bs = -1e9;
    const L = k < 4 ? this.dk[k].rails : this.lrim || (this.lrim = ledgeRim()); if (k < 4 && this.dk[k].st > 1) return null; const tot = L.reduce((s, e) => s + Math.hypot(e[2] - e[0], e[3] - e[1]), 0);
    for (let i = 0; i < 40; i++) { let u = Math.random() * tot, e = L[0]; for (const q of L) { const l = Math.hypot(q[2] - q[0], q[3] - q[1]); if (u <= l) { e = q; break; } u -= l; } const l = Math.hypot(e[2] - e[0], e[3] - e[1]), t = clamp(u, 60, Math.max(60, l - 60)) / l, x = lerp(e[0], e[2], t), y = lerp(e[1], e[3], t); let nx = -(e[3] - e[1]) / l, ny = (e[2] - e[0]) / l; const cx = k < 4 ? this.dk[k].S.mx : 0, cy = k < 4 ? this.dk[k].S.my : 13000; if ((cx - x) * nx + (cy - y) * ny < 0) { nx = -nx; ny = -ny; }
      if (TREES.some(([tx, ty, r]) => Math.hypot(x - nx * 130 - tx, y - ny * 130 - ty) < r * 1.12 + 150)) continue; const w = this.abs(x, y, 0), d = Math.min(...Ps.map((q) => Math.hypot(q.x - w.x, q.z - w.z))); if (d < 640 || !this.D.openAt(w.x + nx * 260, w.z + ny * 260)) continue; const back = f ? ((w.x - p.x) * f.x + (w.z - p.z) * f.z) / (Math.hypot(w.x - p.x, w.z - p.z) || 1) : 1; if (back < -0.35 && d < 1300) continue; const s = -Math.abs(d - 1250) / 900 + back * 0.4 + Math.random() * 1.3; if (s > bs) { bs = s; best = { x: w.x, z: w.z, nx, nz: ny, top: k < 4 ? this.dk[k].S.y(w.x, w.z) : this.T_.H(w.x + nx * 170, w.z + ny * 170) }; } }
    return best;
  }
  spawnAt(fly) { if (fly) return null; const k = this.players().map((p) => this.place(p)); if (k.length && k.every((q) => q === null || q < 0)) return null; if (this.half >= 0 && k.includes(4) && Math.random() < 0.6) { const p = this.w(rnd(-260, 260), DOORY - 260); return p.setY(p.y + 90); } const r = this.rim(); if (!r) return null; this.pend = r; return V3(r.x - r.nx * 180, r.top - 300, r.z - r.nz * 180); }
  born(E) { let r = this.pend; this.pend = null; if (r) { this.was = r; this.wasT = this.t; } else if (this.was && this.t - this.wasT < 0.02) { const q = rnd(-170, 170); r = { ...this.was, x: this.was.x - this.was.nz * q, z: this.was.z + this.was.nx * q }; }   /* (a swarm: the rest of it beside the first) */
    if (E.ai === 'Flyer' || E.anchored || E.isBoss) return; const D = r ? null : this.deckAt(E.pos); if (r) this.climb(E, r); else if (D) this.climb(E, this.rim(D.i) || this.rim()); }
  climb(E, r = this.rim()) {
    if (!r) { this.g.recycle(E); return; } const top = r.top, G0 = 1568, up = rnd(170, 260), rise = 430, v = Math.sqrt(2 * G0 * (rise + up)), t1 = (v - Math.sqrt(2 * G0 * up)) / G0, T = (v + Math.sqrt(2 * G0 * up)) / G0, out = E.radius + rnd(40, 90), inn = rnd(230, 420);
    E.emerge = 0; E.stuckT = 0; E.lostT = 0; E.sunk = E.leapt = false; E.collides = false; E.grounded = false; E.pos.set(r.x - r.nx * out + r.nz * rnd(-30, 30), top - rise + E.half, r.z - r.nz * out - r.nx * rnd(-30, 30)); E.over = 2.6; E.gz = top; E.launch(V3(0, v, 0)); E.yaw = Math.atan2(r.nx, r.nz); (this.climbs = this.climbs || []).push({ E, nx: r.nx, nz: r.nz, top, a: (out - E.radius * 0.7) / t1 * 0.8, b: (inn + out) / (T - t1) }); if (Math.random() < 0.3) this.loud('S_Snarl', V3(r.x, top, r.z), 0.5, rnd(0.8, 1.2));
  }

  // ================================================================ everyone
  frame(dt) {
    const g = this.g, me = g.player, eye = g.camera ? g.camera.position : me.pos; this.fn = (this.fn || 0) + 1;
    if (this.climbs && this.climbs.length) this.climbs = this.climbs.filter((C) => { const E = C.E; if (E.dead || E.remove) return false; const f = E.pos.y - E.half, low = E.vel.y > 0 && f < C.top + 26; E.vel.x = C.nx * (low ? C.a : C.b); E.vel.z = C.nz * (low ? C.a : C.b); if (low) return true; E.collides = true; return false; });   // up beside the rim, and only then in over it
    for (const D of this.dk) this.deckTick(D, dt); for (const B of this.br) this.bridgeTick(B, dt); for (const L of this.ln) this.lineTick(L, dt); for (const O of this.owls) O.tick(dt, eye); this.flock.draw(this.owls, g.camera); this.folk(dt); this.doorTick(dt); this.watch(dt); this.others(dt);
  }
  deckTick(D, dt) {
    if (D.st === 3) return; const g = this.g, G = D.G; D.t += dt; const t = this.t;
    if (D.st < 2) {
      // it hangs: a breath of sway, and as its ropes part it leans away from what still holds it
      let tx = 0, ty = 0; for (const r of D.ropes) if (r.cut >= 0) { const l = Math.hypot(r.x, r.y) || 1; tx -= r.x / l; ty -= r.y / l; } const n = D.ropes.length, k = 0.052 * D.cut / n, l = Math.hypot(tx, ty) || 1; tx = tx / l * k; ty = ty / l * k; const j = D.st === 1 ? 0.0022 * (1 + D.cut * 0.5) : 0.0007;
      tx += j * Math.sin(t * (D.st ? 3.1 : 0.63) + D.i); ty += j * Math.sin(t * (D.st ? 2.6 : 0.51) + D.i * 2); D.vx += ((tx - D.ax) * 26 - D.vx * 3.6) * dt; D.vy += ((ty - D.ay) * 26 - D.vy * 3.6) * dt; D.ax += D.vx * dt; D.ay += D.vy * dt; if (D.st === 0 && Math.abs(D.ax) + Math.abs(D.ay) < 0.004) { D.S.lean(D.D.z); this.leanTo(D, D.ax * 0.5, D.ay * 0.5, D.D.z); } else { const z = D.D.z - 26 * D.cut / n; D.S.lean(z, D.ax, D.ay); this.leanTo(D, D.ax, D.ay, z); }
      if (D.st === 1) { if ((this.layT = (this.layT || 0) - dt) <= 0) { this.layT = 0.25; this.K.lay(); } const last = n - 2, due = Math.min(last, Math.floor((D.t - 0.9) / (WARN - 1.6) * last) + 1); while (D.cut < due) this.part(D); if (Math.random() < dt * 5) this.dust(D); }
    } else {   // down it goes, the near end first
      D.v += GRAV * dt; D.y -= D.v * dt; D.tw += dt; const a = D.ax, b = D.ay + (0.12 + 0.5 * D.tw) * D.tw; G.position.y = D.y; D.q = D.q || G.quaternion.clone(); const e = new THREE.Euler(-0.55 * D.tw * D.tw - 0.1 * D.tw, 0, 0.16 * D.sg * D.tw * D.tw); G.quaternion.copy(D.q).multiply(new THREE.Quaternion().setFromEuler(e)); void a; void b; for (const q of D.lamps) q.q.p.copy(q.o).applyQuaternion(G.quaternion).add(G.position);
      if (D.y < FLOOR + 150) { D.st = 3; D.t = 0; G.visible = false; for (const q of D.lamps) q.q.p.y = -1e6; const at = V3(D.at.x, FLOOR + 200, D.at.z); g.audio.play('S_Explosion', 0.55, 0.42); g.audio.play('S_Slam', 0.8, 0.4); g.player.addShake(0.35); for (let i = 0; i < 20; i++) g.fx.dust(at.clone().add(V3(rnd(-2600, 2600), rnd(0, 300), rnd(-1800, 1800))), [0.34, 0.42, 0.52], 900); }
    }
    for (const r of D.ropes) this.ropeTick(D, r, dt);
  }
  leanTo(D, ax, ay, z) { D.G.position.y = z; D.G.quaternion.setFromUnitVectors(UPV, V3(-ax, 1, -ay).normalize()); }
  ropeTick(D, r, dt) {
    if (r.gone) return; const R = this.rp;
    if (r.cut < 0) { if (D.st === 0 && r.set && (this.fn + r.k + D.i * 3) % 11) return; r.set = true; const foot = r.foot.clone().applyQuaternion(D.G.quaternion).add(D.G.position), q = R.span(r.i, foot, r.top); r.sac.lerpVectors(foot, r.top, r.s); this.sk[r.v].at(r.b, r.sac, q); this.sg[r.v].at(r.b, r.sac, q, 1 + 0.06 * Math.sin(this.t * 2.2 + r.k * 2) + (D.st === 1 ? 0.16 * Math.abs(Math.sin(this.t * 9 + r.k)) : 0)); return; }
    r.cut += dt; const t = r.cut, L = r.len, foot = r.foot.clone().applyQuaternion(D.G.quaternion).add(D.G.position);   /* parted: the upper end swings in to the trunk, the lower whips down on to the boards */
    if (t < 7) { const a = 0.62 * Math.exp(-t * 0.8) * Math.cos(t * 3.4), l = L * (1 - r.s) * 0.98; R.span(r.i, r.top, V3(r.top.x + r.dx * Math.sin(a) * l, r.top.y - Math.cos(a) * l, r.top.z + r.dz * Math.sin(a) * l)); }
    if (r.low >= 0) { if (D.st === 3 || t > 9) { R.hide(r.low); r.low = -1; return; } const k = Math.min(1, t / 0.55), a = lerp(1.35, -0.05, k * k), l = L * r.s * 0.8, o = r.out; R.span(r.low, foot, V3(foot.x + o.x * Math.cos(a) * l, foot.y + Math.sin(a) * l, foot.z + o.z * Math.cos(a) * l), 0.95); }
  }
  // the next rope goes: the one furthest from the way off
  part(D, quiet = false) {
    const L = D.ropes.filter((r) => r.cut < 0); if (!L.length) return; const g = this.g, ex = 0, ey = 1; void ex; void ey; L.sort((a, b) => a.y - b.y + 0.35 * (Math.abs(b.x) - Math.abs(a.x))); const r = L[0], foot = r.foot.clone().applyQuaternion(D.G.quaternion).add(D.G.position); r.cut = 0; D.cut++; r.len = foot.distanceTo(r.top); const a = r.k * 2.3 + D.i, o = V3(Math.cos(a), 0, Math.sin(a)); r.out = o; r.low = this.rp.add(); { const dx = foot.x - r.top.x, dz = foot.z - r.top.z, q = Math.hypot(dx, dz) || 1; r.dx = dx / q; r.dz = dz / q; } const at = r.sac.clone(); this.sk[r.v].hide(r.b); this.sg[r.v].hide(r.b);
    if (quiet) return; g.audio.playAt('S_Grapple', at, 1.2, 0.5); g.audio.playAt('S_SwingBig', at, 1, 0.55); g.audio.playAt('S_Slam', foot, 0.8, 0.62); g.audio.play('S_Door', 0.42, rnd(0.38, 0.5)); g.shakeAt(foot, 700); this.sacs(at); D.vx += rnd(-0.02, 0.02); this.chips(foot, 7, WOOD, 460, 18);
  }
  sacs(at) { const fx = this.g.fx; for (let i = 0; i < 9; i++) fx.add({ pos: at.clone(), vel: V3(rnd(-260, 260), rnd(40, 420), rnd(-260, 260)), gravity: 900, life: rnd(0.6, 1.2), size0: rnd(14, 34), size1: 4, c0: [0.95, 0.78, 0.32, 1], c1: [0.8, 0.8, 0.3, 0], fadeOut: 0.4, tex: 'FX_Disc', glow: 0.8 }); }
  dust(D) { const S = D.S, x = rnd(S.x0, S.x1), z = rnd(S.z0, S.z1); if (!S.has(x, z)) return; this.g.fx.dust(V3(x, S.y(x, z) + 14, z), [0.5, 0.42, 0.32], 60); }
  // ---- a bridge
  ties(B) { if (!B.tie.length) return; const w = B.w / 2, c = Math.cos(B.H.rotation.x), q = Math.sin(B.H.rotation.x), M = B.G; M.updateWorldMatrix(true, false); for (const [r, e] of B.tie) this.rp.span(r, V3(e * (w + 6), 606, 175).applyMatrix4(M.matrixWorld), V3(e * (w - 22), q * B.L * 0.97, -c * B.L * 0.97).applyMatrix4(M.matrixWorld), 0.42); }
  bridgeTick(B, dt) {
    if (B.D && B.D.st === 3) { if (B.tie.length) { for (const [r] of B.tie) this.rp.hide(r); B.tie = []; } return; }
    if (B.st === 0 || B.st === 2 || B.st === 5) { if (B.st === 0) B.H.rotation.x = UPA + 0.008 * Math.sin(this.t * 0.8 + B.i); if ((B.D && B.D.st) || (this.fn + B.i * 2) % 12 === 0) this.ties(B); return; } B.t += dt; const g = this.g;
    if (B.st === 1) { const k = clamp(B.t / 2.1, 0, 1), was = B.th; B.th = lerp(UPA, B.rest, k * k * (1.4 - 0.4 * k)); if (B.t > 2.1) { const q = B.t - 2.1; B.th = B.rest + 0.07 * Math.exp(-q * 5) * Math.abs(Math.sin(q * 11)); if (!B.hit) { B.hit = true; const p = this.abs(B.q.a[0], B.q.a[1], B.q.a[2]); g.audio.playAt('S_Slam', p, 1.4, 0.6); g.audio.playAt('S_Explosion', p, 0.4, 0.6); g.shakeAt(p, 900); for (let i = 0; i < 8; i++) g.fx.dust(p.clone().add(V3(rnd(-B.w / 2, B.w / 2), 20, rnd(-60, 60))), [0.55, 0.47, 0.36], 150); this.K.turn(B.S, true); } if (q > 0.8) { B.st = 2; B.th = B.rest; } } if (B.drum) B.drum.rotation.x += (was - B.th) * 9; if (!B.hit && Math.random() < dt * 9) this.loud('S_Chain', B.G.getWorldPosition(V3()), 0.7, rnd(0.6, 0.8)); }
    else if (B.st === 3) { const f = B.th + Math.PI / 2; B.v += (-2.6 * Math.sin(f) - B.v * 0.55) * dt; B.th += B.v * dt; if (B.t > 14) B.st = 5; }   // its far end has gone: it hangs
    B.H.rotation.x = B.th; this.ties(B);
  }
  // ---- a line: the rangers shoot it over
  lineTick(L, dt) {
    if (L.st === 0 || L.st === 3) return; const g = this.g; L.t += dt;
    if (L.st === 1) { const k = clamp(L.t / 0.55, 0, 1), end = L.b.clone().lerp(L.a, k); end.y += 170 * Math.sin(k * Math.PI); this.zl.span(L.m, L.b, end); if (k >= 1) { L.st = 2; L.bar.visible = true; g.audio.playAt('S_HitWall', L.a, 1, 0.8); L.s = 60; } }
    if (L.st === 2) { if (!L.drawn) { L.drawn = true; this.zl.span(L.m, L.a, L.b); } L.bar.position.copy(L.a).addScaledVector(L.d, L.s); L.bar.quaternion.setFromAxisAngle(UPV, Math.atan2(-L.d.z, L.d.x)); if (!L.used) { L.s += (60 - L.s) * Math.min(1, dt * 1.6); L.bar.rotation.z = 0.05 * Math.sin(this.t * 1.7 + L.i); } L.used = false; if (this.dk[L.q.from].st > 1) { L.st = 3; L.t = 0; this.zl.hide(L.m); L.bar.visible = false; } }
  }
  bar(L) { return L.a.clone().addScaledVector(L.d, 60).add(V3(0, -98, 0)); }

  // ================================================================ the player on this machine
  // a rail: you can jump it, not walk through it
  rail(Q) {
    if (Q.pos.y - HALF > 1400 || Q.pos.y < 300) return; const f = Q.pos.y - HALF, cx = this.A.c[0], cy = this.A.c[1], r = 44; const seg = (ax, ay, bx, by, z) => { if (f > z + 74 || f < z - 90) return; const dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, px = Q.pos.x - cx - ax, py = Q.pos.z - cy - ay, s = px * ux + py * uy; if (s < -20 || s > L + 20) return; const d = -px * uy + py * ux; if (Math.abs(d) >= r) return; const k = d < 0 ? -1 : 1, m = (r - Math.abs(d)) * k; Q.pos.x += -uy * m; Q.pos.z += ux * m; const v = -Q.vel.x * uy + Q.vel.z * ux; if (v * k < 0) { Q.vel.x -= -uy * v; Q.vel.z -= ux * v; } };
    for (const D of this.dk) if (D.st < 2 && D.S.has(Q.pos.x, Q.pos.z, 70)) { const z = D.S.y(Q.pos.x, Q.pos.z); for (const e of D.rails) seg(e[0], e[1], e[2], e[3], z); }
    for (const B of this.br) { if (!B.S.on || !B.S.has(Q.pos.x, Q.pos.z, 70)) continue; const { a, b, w } = B.q, ux = (b[0] - a[0]) / B.L, uy = (b[1] - a[1]) / B.L, z = B.S.y(Q.pos.x, Q.pos.z); for (const e of [-1, 1]) { const o = e * (w / 2 - 6); seg(a[0] - uy * o + ux * 40, a[1] + ux * o + uy * 40, b[0] - uy * o - ux * 40, b[1] + ux * o - uy * 40, z); } }
  }
  // what has hold of you moves you (game.carry): true, and you go nowhere by yourself
  hold(Q, dt) {
    if (this.lift) return this.fly(Q, dt); const L = this.ride; if (!L) return false; if (Q.dead || Q.downed || L.st !== 2) { this.ride = null; return false; }
    this.rv = Math.min(2150, (this.rv || 700) + 2900 * dt); L.s += this.rv * dt; L.used = true; const p = L.a.clone().addScaledVector(L.d, L.s); Q.pos.set(p.x, p.y - 98 - 84, p.z); Q.vel.copy(L.d).multiplyScalar(this.rv); Q.grounded = false; Q.timeSinceJump = 0.3; Q.sliding = false; Q.wallRunning = false; Q.dashT = 0; L.bar.rotation.z = 0.2; if ((this.whir = (this.whir || 0) - dt) <= 0) { this.whir = 0.16; this.g.audio.play('S_Chain', 0.22, 1.5 + this.rv / 2600); } Q.fovKick = Math.max(Q.fovKick || 0, 5);
    if (L.s > L.L - 210) { this.ride = null; Q.vel.copy(L.d).multiplyScalar(820); Q.vel.y = 240; Q.launchedT = 0.08; Q.airJumps = 0; }
    return true;
  }
  // is there a deck, a bridge or the hill under him, no further down than one falls anyway?
  under(x, z, f) { for (const S of this.K.L) if (S.on && S.has(x, z, 0)) { const y = S.y(x, z); if (y < f + 30 && y > f - 1500) return true; } const h = this.g.phys.raycastDown(V3(x, f + 40, z), 900, false); return !!h && h.normal.y > 0.5 && this.place(h.point) !== null; }
  drop1(Q) { const L = this.ride; if (this.lift) return true; if (!L) return false; this.ride = null; Q.vel.copy(L.d).multiplyScalar(this.rv * 0.62); Q.vel.y = 560; Q.launchedT = 0.08; Q.airJumps = 0; Q.timeSinceJump = 0; return true; }
  watch(dt) {
    const g = this.g, Q = g.player, inGame = this.on || this.D.cleared; if (Q.dead) { this.lift = null; this.ride = null; return; }
    const k = this.place(Q.pos), f = Q.pos.y - HALF; if (Q.grounded && k !== null) { this.lastK = k; this.lastZ = f; } if (this.lift || this.ride) return;
    // over the edge
    // (NOTES 591) only if there is nothing under you: off a roof you come down on the deck it stands on, and need nobody (the user: "jumping on the roof triggered the owl to pick you up")
    const z0 = this.lastZ ?? this.gh(0, Y(-8700)); if (f < z0 - 330 && !Q.grounded && !this.under(Q.pos.x, Q.pos.z, f)) { this.fetch(Q, true); return; }
    // left behind on the hill, or on nothing
    if (inGame && k !== null && k < 0 && this.dk[0].st > 1) { this.lone = (this.lone || 0) + dt; if (this.lone > 1.1) { this.lone = 0; this.fetch(Q, false); return; } } else this.lone = 0;
    // a bar to jump for
    if (!Q.grounded) for (const L of this.ln) { if (L.st !== 2 || this.dk[L.q.from].st > 1) continue; const b = this.bar(L); if (Math.hypot(b.x - Q.pos.x, b.z - Q.pos.z) < 130 && Math.abs(b.y - Q.pos.y - 60) < 170) { this.ride = L; this.rv = Math.max(620, Q.vel.length()); L.s = 60; g.audio.play('S_Grapple', 0.7, 1.1); g.audio.play('S_Dash', 0.4, 0.9); break; } }
    else for (const L of this.ln) if (L.st === 2 && this.dk[L.q.from].st < 2 && Math.hypot(L.a.x - Q.pos.x, L.a.z - Q.pos.z) < 420) g.tip('boughLine', 'Jump and grab the bar to ride the rope across.');
  }
  // an owl for you. hurt: you fell
  fetch(Q, hurt) {
    const g = this.g, k = this.next(Math.max(this.lastK ?? 0, hurt ? 0 : this.ng)), to = this.open(k, Q.pos.x, Q.pos.z).add(V3(0, HALF + 6, 0)), from = Q.pos.clone(), O = this.near(from); this.lift = { t: 0, from, to, dur: hurt ? 1.9 : 2.2, O }; Q.vel.set(0, 0, 0); Q.invuln = Math.max(Q.invuln || 0, 2.4);
    if (hurt) { const m = Q.maxHealth || 100, d = m * 0.2; if (!g.godMode) Q.health = Math.max(Math.min(Q.health, m * 0.12), Q.health - d); Q.hurtFlash = Math.min(1, (Q.hurtFlash || 0) + 0.5); g.audio.play('S_Hurt', 0.8, 1); Q.addShake(0.5); g.tip('boughOwl', 'If you fall, an owl brings you back up, but you lose 20% of your health.'); }
    const mid = from.clone().lerp(to, 0.45); mid.y = Math.max(from.y, to.y) + 330; const d = to.clone().sub(from).setY(0), l = d.length() || 1; d.divideScalar(l); this.lift.c = new THREE.CatmullRomCurve3([from, from.clone().add(V3(d.x * 120, hurt ? -150 : 160, d.z * 120)), mid, to.clone().add(V3(-d.x * 160, 190, -d.z * 160)), to], false, 'centripetal'); g.audio.play('S_Wings', 0.9, 0.7); if (O) { O.busy = true; O.gone = false; O.path = null; O.load = true; O.k = 1; }
  }
  near(p) { let b = null, d = 1e18; for (const O of this.owls) { if (O.busy && !O.gone) continue; const q = O.G.position.distanceTo(p); if (q < d) { d = q; b = O; } } return b; }
  fly(Q, dt) {
    const F = this.lift, O = F.O; F.t += dt; const u = clamp(F.t / F.dur, 0, 1), e = u * u * (3 - 2 * u), p = F.c.getPoint(e), v = F.c.getTangent(clamp(e, 0.01, 0.99)); Q.pos.copy(p); Q.vel.set(0, 0, 0); Q.grounded = false; Q.timeSinceJump = 0.3; Q.sliding = Q.wallRunning = false; Q.dashT = 0; Q.invuln = Math.max(Q.invuln || 0, 0.5);
    if (O) { const a = Math.min(1, F.t / 0.28), at = p.clone().add(V3(v.x * 120, 356, v.z * 120)), s = F.o0 || (F.o0 = at.clone().add(V3(rnd(-900, 900), 700, rnd(-900, 900)))); O.G.position.lerpVectors(s, at, 1 - (1 - a) ** 3); O.yaw += Math.atan2(Math.sin(Math.atan2(-v.z, v.x) - O.yaw), Math.cos(Math.atan2(-v.z, v.x) - O.yaw)) * Math.min(1, dt * 9); O.flap = 3; O.glide = 0; O.k = 1; }
    if ((this.wing = (this.wing || 0) - dt) <= 0) { this.wing = 0.33; this.g.audio.play('S_Wings', 0.5, 0.8); }
    if (u >= 1) { this.lift = null; Q.vel.set(0, -60, 0); Q.launchedT = 0; Q.airJumps = 0; this.lastZ = F.to.y - HALF; if (O) this.home(O); }
    return true;
  }
  // back to its post, or if that has gone to the next one along, or off among the trees
  home(O) { O.load = null; const D = O.deck >= 0 && O.deck < 4 ? this.dk[O.deck] : null, p = O.G.position.clone(); if (D && D.st > 0) { this.off1(O); return; } const h = (O.on0 && O.on0()) || (O.home && O.home[0]); if (!h) { this.off1(O); return; } const to = h.clone().add(V3(0, 184, 0)); O.go([p, p.clone().lerp(to, 0.5).add(V3(0, 420, 0)), to.clone().add(V3(0, 120, 0)), to], 2.2, { ease: 'out' }, () => { O.busy = false; O.on = O.on0 || null; }); }
  // away into the wood with what it has
  off1(O, d = 0) { const p = O.G.position.clone(), a = this.w(p.x > this.A.c[0] ? 7400 : -7400, clamp(p.z - this.A.c[1] + 2600, -8000, 14000)); O.go([p, p.clone().add(V3((a.x - p.x) * 0.12, 260, (a.z - p.z) * 0.12)), p.clone().lerp(a, 0.55).setY(p.y + 700), V3(a.x, p.y + 900, a.z)], 4.6 + d, { ease: 'in', heavy: !!O.load }, () => { O.gone = true; if (O.load && O.load.H) O.load.H.visible = false; }); }
  // the others of a party: whoever is on a line has a bar, whoever is in the air over nothing has an owl
  others() { const L0 = this.ln; for (const Q of this.g.net.ghosts ? this.g.net.ghosts.values() : []) { if (!Q || !Q.pos || Q.dead) continue; for (const L of L0) { if (L.st !== 2 || L.used) continue; const x = Q.pos.x - L.a.x, y = Q.pos.y + 182 - L.a.y, z = Q.pos.z - L.a.z, s = x * L.d.x + y * L.d.y + z * L.d.z; if (s < 90 || s > L.L) continue; if (Math.hypot(x - L.d.x * s, y - L.d.y * s, z - L.d.z * s) < 120) { L.s = s; L.used = true; } } } }

  // ================================================================ the rangers
  folk(dt) {
    const g = this.g, p = g.player.pos; for (const Q of this.crew) { if (Q.st === 3) continue; const B = this.br[Q.n], w = Q.H.getWorldPosition(this._v || (this._v = V3())), far = w.distanceTo(p); Q.t += dt; Q.c.visible = far < 3600; if (!Q.c.visible) continue; const work = B.st === 1; animateCharacter(Q.c, Q.t * (work ? 1.6 : 1), 0, { preview: true, rest: true }); const r = Q.c.userData.rig; if (!r) continue;
      if (Q.st === 2) { r.armR.rotation.x = lerp(r.armR.rotation.x, -3.0, 0.95); r.armL.rotation.x = lerp(r.armL.rotation.x, -3.0, 0.95); continue; }
      if (work) { const a = Q.t * 7.5; r.armR.rotation.x = -1.35 + 0.42 * Math.sin(a); r.armL.rotation.x = -1.35 + 0.42 * Math.sin(a); r.armR.rotation.z = 0.18 * Math.cos(a); r.armL.rotation.z = 0.18 * Math.cos(a); } else if (B.st === 2 && B.t < 9) { const k = sst(0.1, 0.5, Math.sin(Q.t * 0.9 + Q.n)); r.armR.rotation.x = lerp(r.armR.rotation.x, -2.7 + 0.3 * Math.sin(Q.t * 9), k); r.armL.rotation.x = lerp(r.armL.rotation.x, -2.5 + 0.3 * Math.sin(Q.t * 9 + 1), k); } }
  }
  // their deck is going: an owl for each of them
  away(D) { const L = this.crew.filter((q) => q.D === D && q.st === 0), Os = this.owls.filter((o) => o.deck === D.i && !o.busy); L.forEach((Q, i) => { const O = Os[i]; Q.st = 1; if (!O) { Q.H.visible = false; Q.st = 3; return; } const w = Q.H.getWorldPosition(V3()), p = O.G.position.clone(); O.go([p, p.clone().lerp(w, 0.45).add(V3(0, 420, 0)), w.clone().add(V3(0, 360, 0)), w.clone().add(V3(0, 336, 0))], 1.5 + i * 0.5, { ease: 'both', keep: true }, () => { if (Q.st !== 1) return; Q.st = 2; const H = Q.H; O.G.add(H); H.position.set(0, -336, 0); H.rotation.set(0, Math.PI / 2, 0); O.load = Q; this.loud('S_Wings', w, 1, 0.75); this.off1(O); }); }); for (const O of Os.slice(L.length)) this.off1(O, 0.6); }

  // ================================================================ the oak's door
  doorTick(dt) {
    const g = this.g; if (this.half >= 0) this.half += dt; if (this.oak >= 0) this.oak += dt; const a = this.amber; a.size = this.oak >= 0 ? lerp(120, 330, sst(0, 1.6, this.oak)) : this.half >= 0 ? lerp(12, 130, sst(0, 1, this.half)) : 12;
    for (const K of this.knot) { if (K.t < 0 || !K.vis) continue; K.t += dt; const t = K.t; if (K.how === 'torn') { K.v = (K.v || 0) + 1500 * dt; K.G.position.x += K.s * -40 * dt; K.G.position.z += (this.w(0, 0).z - this.w(0, 1).z) * dt * 900 * Math.min(1, t * 2); K.G.position.y += (240 - K.v) * dt; K.G.rotation.x += dt * 1.9 * Math.sign(this.w(0, 1).z - this.w(0, 0).z) * -1; K.G.rotation.y += dt * 0.7 * K.s; if (t > 2.2) { K.vis = false; K.G.visible = false; } } else { const k = clamp(t / 1.7, 0, 1); K.G.scale.set(1 - 0.55 * k, 1 - 0.8 * k * k, 1 - 0.6 * k); K.G.position.y = LEDGE.z - 40 * k * k; if (t > 1.8) { K.vis = false; K.G.visible = false; } } }
    if ((this.half >= 0 || this.oak >= 0) && Math.random() < dt * (this.oak >= 0 ? 16 : 7)) { const p = this.door.clone().add(V3(rnd(-330, 330), rnd(40, 900), 0)), o = this.w(0, 0).sub(this.w(0, 1)).setY(0); g.fx.add({ pos: p, vel: o.multiplyScalar(rnd(60, 190)).add(V3(rnd(-20, 20), rnd(-10, 30), 0)), life: rnd(2, 4), size0: rnd(6, 12), size1: 3, c0: [1, 0.78, 0.38, 1], c1: [1, 0.6, 0.2, 0], fadeIn: 0.3, fadeOut: 1.2, tex: 'FX_Disc', kind: 'fx', glow: 1 }); }
  }

  // ================================================================ said to everyone
  cued(kind, a) {
    const g = this.g;
    if (kind === 'open') { const k = a | 0; this.nb = Math.max(this.nb, k + 1); for (const n of [[1], [2, 3], [4], [5]][k]) this.let(this.br[n]); for (const L of this.ln) if (L.q.from === k && L.st === 0) { L.st = 1; L.t = 0; } g.banner(k < 3 ? 'THE NEXT BRIDGE IS DOWN' : 'THE WAY TO THE OAK IS OPEN', [1, 0.82, 0.4], 2.6); g.audio.play('S_Win', 0.45); return; }
    if (kind === 'go') { const D = this.dk[a | 0]; if (D.st) return; D.st = 1; D.t = 0; this.going = D.i; g.banner(`${D.D.name.toUpperCase()} IS COLLAPSING`, [1, 0.45, 0.25], 3); g.audio.play('S_Deny', 0.7, 0.7); g.audio.play('S_Door', 0.9, 0.34); this.part(D); this.away(D); return; }
    if (kind === 'drop') { this.falling(this.dk[a | 0]); return; }
    if (kind === 'oak') { this.openOak(); return; }
    super.cued(kind, a);
  }
  let(B) { if (B.st) return; B.st = 1; B.t = 0; }
  falling(D, quiet = false) {
    if (D.st > 1) return; const g = this.g, i = D.i; for (const H of g.hazards.list) if (D.S.has(H.pos.x, H.pos.z, 30) && Math.abs(H.pos.y - D.S.y(H.pos.x, H.pos.z)) < 90) { H.damage = 0; H.age = 99; }      /* (NOTES 591) what burned on it goes with it: it used to stay in the air */
    D.st = 2; D.t = 0; D.v = 60; D.y = D.G.position.y; D.tw = 0; D.sg = D.ax < 0 ? -1 : 1; this.going = -1; this.ng = Math.max(this.ng, i + 1); while (D.ropes.some((r) => r.cut < 0)) this.part(D, true);
    this.K.turn(D.S, false); for (const b of D.D.bodies) b.on = false; for (const B of this.br) { if (B.q.to === i) this.K.turn(B.S, false); if (B.i === [1, 2, 4, 5][i] || (i === 1 && B.i === 3)) { this.K.turn(B.S, false); if (B.st < 3) { B.st = 3; B.t = 0; B.v = 0; } } }
    if (quiet) { D.st = 3; D.G.visible = false; for (const q of D.lamps) q.q.p.y = -1e6; for (const r of D.ropes) { r.gone = true; this.rp.hide(r.i); if (r.low >= 0) this.rp.hide(r.low); } } else { g.audio.play('S_Explosion', 0.8, 0.55); g.audio.play('S_Slam', 1, 0.5); g.audio.play('S_Groan1', 0.8, 0.32); g.shakeAt(g.player.pos, 1000); for (let k = 0; k < 26; k++) { const p = V3(rnd(D.S.x0, D.S.x1), 0, rnd(D.S.z0, D.S.z1)); p.y = D.S.y(p.x, p.z); this.chips(p, 5, WOOD, 700, 30); g.fx.dust(p, [0.5, 0.43, 0.34], 240); } }
    // whoever is on it goes with it, and what lies on it comes with you
    const down = [D.S, ...this.br.filter((B) => B.q.to === i || B.i === [1, 2, 4, 5][i] || (i === 1 && B.i === 3)).map((B) => B.S)], over = (p) => down.some((S) => S.has(p.x, p.z, 60)); let went = 0; for (const d of g.fx.decals) if (d.pos && over(d.pos)) d.age = 1e9; for (const E of g.enemies) if (E.dead && !E.isBoss && over(E.pos)) E.remove = true;
    if (this.host) for (const E of g.enemies) if (!E.dead && !E.isBoss && E.ai !== 'Flyer' && over(E.pos) && E.pos.y > D.D.z - 200) { went++; E.sunk = true; E.gz = D.D.z; E.over = 0; E.collides = true; E.grounded = false; E.launch(V3(rnd(-60, 60), rnd(-60, 120), rnd(-60, 60))); }
    this.sweep(D); if (i === 3) this.tear(quiet); else if (!quiet) this.reached(`${D.D.name} collapsed` + (went > 1 ? `. ${went} enemies fell with it` : '')); if (this.host) { g.flowTimer = 0; g.narrowDirty = true; }
  }
  // what lay on the boards: drops go to where the nearest of you is; what a player has stood there is taken up
  sweep(D) {
    const g = this.g, Q = g.player, S = D.S, on = (p) => p && S.has(p.x, p.z, 60) && p.y < D.D.z + 900, k = this.next(Math.max(this.place(Q.pos) ?? 0, D.i + 1));
    for (const q of g.pickups.list) if (on(q.base)) { const p = this.open(k, Q.pos.x, Q.pos.z, 200); q.base.set(p.x + rnd(-160, 160), p.y + 70, p.z + rnd(-160, 160)); }
    for (const H of g.hazards.list) if (on(H.pos)) H.age = Math.max(H.age, H.life);
    for (const T of Q.turrets || []) if (on(T.pos)) { const p = this.open(k, Q.pos.x, Q.pos.z, 260); T.pos.set(p.x, p.y, p.z); }
    for (const I of g.interactables) if (I.pos && I.group && I.type !== 'Turret' && on(I.pos)) { I.enabled = false; I.pos = I.pos.clone().setY(-1e5); D.G.attach(I.group); }   // (goes down with it)
  }
  // the last of them takes half of what holds the oak shut along with it
  tear(quiet) { const K = this.knot[0]; this.half = 0; if (quiet) { K.vis = false; K.G.visible = false; return; } K.how = 'torn'; K.t = 0; const g = this.g; g.audio.play('S_Explosion', 0.6, 0.7); g.audio.play('S_Gib', 0.8, 0.5); this.cue1 = true; if (this.host) this.cue('say', 'The oak broke open. Fight on the ledge'); }
  openOak() { if (this.oak >= 0) return; this.oak = 0; const g = this.g; for (const K of this.knot) if (K.vis && K.t < 0) { K.how = 'dead'; K.t = 0; } if (this.shutD) { this.shutD(); this.shutD = null; } g.audio.play('S_Win', 0.8, 0.8); g.audio.play('S_Groan1', 0.6, 0.45); this.sacs(this.door.clone().add(V3(0, 500, 0))); }
  smash(E, k, dir, by) { super.smash(E, k, dir, by); if (E.dead && E.puppet) E.puppet.visible = false; }

  // ================================================================ the level's own asks
  tick(dt) { super.tick(dt); if (this.host && this.oak < 0 && (this.D.cleared || (!this.budNow && this.share() >= 1 && this.ng > 3 && this.g.spawned >= this.g.toSpawn && this.g.aliveCount() === 0))) this.cue('oak'); }
  endReady() { return this.ng > 3 && this.players().some((p) => this.place(p) === 4); }
  cxTick() { if (this.every('in', 2.1)) this.burst(this.size(20), this.w(0, DOORY - 300), { rate: 18, emerge: 0.3, where: () => this.w(rnd(-300, 300), rnd(DOORY - 460, DOORY - 200)), each: (E) => { E.frenzyT = 7; } }); }
  afar() { return this.ng < 4 && this.nb > this.ng && !this.players().some((p) => (this.place(p) ?? -9) > this.ng); }
  bars(d) { return d.ai === 'Burrower'; }
  spawnBias(x, z) { const y = z - this.A.c[1]; return this.dk[0].st < 2 && y > -9880 ? 0.5 : 0; }
  bot() { const P0 = this.players()[0], k = P0 ? this.place(P0) : 0, to = this.going >= 0 ? this.going + 1 : Math.min(this.nb, 4), want = clamp(Math.max(to, k ?? 0), 0, 4); return want > 3 ? this.w(0, 12700) : this.w(this.dk[want].S.mx + 120, this.dk[want].S.my + (want === (k ?? -9) ? 0 : -250)); }
  // where to: over the bridge, off a deck that is going
  mark() { const g = this.g, p = g.player.pos, k = this.place(p), b = this.budMark(); if (k === null) return b; if (k >= 0 && this.going === k) { const B = this.br[[1, 2, 4, 5][k]], q = B.q; return { pos: this.abs(q.a[0], q.a[1], q.a[2] + 260), at: k < 3 ? this.abs(this.dk[k + 1].S.mx, this.dk[k + 1].S.my, DECKS[k + 1].z) : this.w(0, 12700), text: 'This way' }; } if (k < this.nb && k >= 0 && k < 4) { const q = this.br[[1, 2, 4, 5][k]].q; return { pos: this.abs(q.b[0], q.b[1], q.b[2] + 300), at: k < 3 ? this.abs(this.dk[k + 1].S.mx, this.dk[k + 1].S.my, DECKS[k + 1].z) : this.w(0, 12700), text: k < 3 ? DECKS[k + 1].name : 'The great oak' }; } if (k < 0) return { pos: this.abs(0, -9600, 1100), text: 'The Landing' }; return b; }
  panel() {
    const k = this.going, me = this.place(this.g.player.pos); if (k >= 0) { const D = this.dk[k], left = Math.max(0, Math.ceil(WARN - D.t)), here = me === k; return { title: here ? 'GET OFF THIS PLATFORM' : 'GOAL', text: `${D.D.name} is collapsing`, prog: `${left}`, frac: clamp(D.t / WARN, 0, 1), how: here ? 'Cross to the next one. Everything left on this one will fall.' : 'Everything left on it will fall.' }; }
    if (me !== null && me < this.nb && me < 4 && me >= 0) return { title: 'GOAL', text: me < 3 ? 'Cross to the next platform' : 'Cross to the great oak', prog: '', frac: 0, how: 'This one collapses when someone has crossed.' };
    if (me !== null && me < 0) return { title: 'GOAL', text: 'Go up to the Landing', prog: '', frac: 0, how: '' };
    return this.budPanel();
  }
  get k() { return this.nb * 10 + this.ng; }
  dbg() { return ['b' + this.nb, 'g' + this.ng, 'going' + this.going, this.dk.map((d) => d.st).join(''), 'oak' + this.oak.toFixed(0)].join(' '); }
  extra() { return [Math.round((this.fr || 0) * 1000), this.nb, this.ng, this.going >= 0 ? this.going * 100 + Math.round(this.dk[this.going].t) : -1, this.oak >= 0 ? 1 : 0]; }
  extraSync(a) { if (!Array.isArray(a)) return; this.fr = (+a[0] || 0) / 1000; const late = this.t < 3 || (this.miss = (a[1] | 0) > this.nb || (a[2] | 0) > this.ng ? (this.miss || 0) + 1 : 0) > 6; if (!late) return; while (this.ng < (a[2] | 0)) this.falling(this.dk[this.ng], true); while (this.nb < (a[1] | 0)) { for (const n of [[1], [2, 3], [4], [5]][this.nb]) { const B = this.br[n]; if (B.st === 0) { B.st = 2; B.th = B.rest; B.H.rotation.x = B.rest; this.ties(B); this.K.turn(B.S, true); } } for (const L of this.ln) if (L.q.from === this.nb && L.st === 0) { L.st = 1; L.t = 0; } this.nb++; } if ((a[3] | 0) >= 0 && a[3] !== -1 && this.going < 0) { const D = this.dk[Math.floor(a[3] / 100)]; if (D && !D.st) { D.st = 1; D.t = a[3] % 100; this.going = D.i; } } if (a[4] && this.oak < 0) this.openOak(); }
}
addRules({ bough: { rule: Bough, name: 'The ropes', line: 'Clear each platform, shoot the knot at its bridge, then cross. The platform behind you collapses with everything on it.', goal: null, piece: ['Final wave', 'They come out of the oak.', '%'] } });
