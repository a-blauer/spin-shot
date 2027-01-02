// (NOTES 463) Nothing that is drawn comes through your eyes. A map's things are solid by plain boxes and posts, and what is drawn is often
// wider: a trunk's roots, the eaves of a house, the mouldings of an arch. You could put your head into those and see the back of them. So
// your head, a ball as big as the near plane needs, is kept off the very triangles that are drawn: every sculpted piece of the level you
// are in, wherever it stands, and what the level's rule has put there and moves about.
//   - One search tree to a shape, made the first time anybody comes near one of them (one a frame), the big ones while the level starts.
//   - It only ever pushes sideways, and off the side you came from. Under a low roof you are let down a little, not pushed about.
//   - Plants, cloth, rope and what lies flat on the ground let you through, as they always have.
//   - Should you find yourself inside something (set down there, or it came over you), it leaves you alone until you are out.
import * as THREE from 'three';
import { MeshBVH } from 'three-mesh-bvh';
import { PRIM } from './world.js';

const SOFT = /^(?:[a-z]*(?:fern|bells|fiddle|flower|clump|bush|tuft|grass|wheat|reeds|sedge|bracken|daisy|lily|lotus|pennant|banner|bunting|swag|flags?|rope|hawser|veins|path|band)\d*|wfiddle|rcat|dbeans|abherb|vtcl|hdmush|rpuff|rnet|onestr|ostrung|klanc|obann|vwash|bwash|bline|blineg|blimb|bdrift|dapple|cspears|cspill|bpaint|brail|vrug|vshirts|dscare|rtgburn|bzline|bzbar|bzbarg|twater)$/;
// what stands about singly and is round, more or less: you go round the outside of it, and do not catch in every fold of its bark
const ROUND = /^(?:wtrunk|btrunk|dfartree|wrock|vrock|wstump|bstump|dmenhir|ctower|kcol|bmast|bpost|rbuoy|rpot|rjar|ojar|vcrate|bcrate|mbstook2|vbutt|vdummy|dstack2|abrubble3|cking|karm|hdbrazier|cmile)$/;
const BAND = 40;
// its outline from above at a height (its own measure): the hull of what is drawn within a hand of there, or null
function hullOf(geo, y) {
  const U = geo.userData, H = U.hulls || (U.hulls = new Map()), k = Math.round(y / BAND); if (H.has(k)) return H.get(k); const lo = k * BAND - 36, hi = k * BAND + 36, p = geo.attributes.position, I = geo.index, n = U.lod ? U.lod[0][2] : I ? I.count : p.count, L = [], at = (j) => (I ? I.array[j] : j);
  for (let i = 0; i + 2 < n; i += 3) for (let e = 0; e < 3; e++) { const a = at(i + e), c = at(i + (e + 1) % 3), ya = p.getY(a), yc = p.getY(c); if (ya >= lo && ya <= hi) L.push([p.getX(a), p.getZ(a)]); for (const q of [lo, hi]) if ((ya - q) * (yc - q) < 0) { const t = (q - ya) / (yc - ya); L.push([p.getX(a) + (p.getX(c) - p.getX(a)) * t, p.getZ(a) + (p.getZ(c) - p.getZ(a)) * t]); } }
  let out = null; if (L.length > 2) { L.sort((a, c) => a[0] - c[0] || a[1] - c[1]); const half = (Q) => { const S = []; for (const q of Q) { while (S.length > 1 && (S[S.length - 1][0] - S[S.length - 2][0]) * (q[1] - S[S.length - 2][1]) - (S[S.length - 1][1] - S[S.length - 2][1]) * (q[0] - S[S.length - 2][0]) <= 1e-6) S.pop(); S.push(q); } S.pop(); return S; }; out = half(L).concat(half(L.slice().reverse())); if (out.length < 3) out = null; }
  H.set(k, out); return out;
}
// how far a place is outside an outline (less than nothing: inside), and which way is out: writes _h
const _h = { d: 0, x: 0, z: 0 };
function offHull(C, x, z) {
  let best = 1e9, bx = 0, bz = 0, inD = -1e9, ix = 0, iz = 0; for (let i = 0; i < C.length; i++) { const a = C[i], c = C[(i + 1) % C.length], ux = c[0] - a[0], uz = c[1] - a[1], l = Math.hypot(ux, uz) || 1, nx = uz / l, nz = -ux / l, s = (x - a[0]) * nx + (z - a[1]) * nz; if (s > inD) { inD = s; ix = nx; iz = nz; } const t = Math.max(0, Math.min(1, ((x - a[0]) * ux + (z - a[1]) * uz) / (l * l))), qx = x - a[0] - ux * t, qz = z - a[1] - uz * t, d = Math.hypot(qx, qz); if (d < best) { best = d; bx = qx; bz = qz; } }
  if (inD <= 0) { _h.d = inD; _h.x = ix; _h.z = iz; } else { _h.d = best; _h.x = bx / (best || 1); _h.z = bz / (best || 1); } return _h;
}
const CELL = 400, _m = new THREE.Matrix4(), _b = new THREE.Box3(), _v = new THREE.Vector3(), _e = new THREE.Vector3(), _l = new THREE.Vector3(), _d = new THREE.Vector3(), _s = new THREE.Vector3(), _t = new THREE.Vector3(), _ray = new THREE.Ray();
const UPS = [new THREE.Vector3(0.05, 1, 0.03).normalize(), new THREE.Vector3(1, 0.11, 0.2).normalize(), new THREE.Vector3(-0.3, 0.13, -1).normalize()];
const ARMS = /^(?:Arm|Hand|Key|Antler|Wing|Crown|Foot|Shin|Shank)/;
const nameOf = (geo) => String((geo.userData && geo.userData.shape) || '').split('|')[0];
export const softShape = (geo) => { const n = nameOf(geo); return !n || SOFT.test(n) || !!geo.userData.leaf || !!geo.userData.water; };
// the search tree of a shape, over a list of its own (the drawn one stays as it is). Far versions of it come after the full one
function treeOf(geo) {
  const U = geo.userData; if (U.guard !== undefined) return U.guard; const p = geo.attributes.position; if (!p) return (U.guard = null);
  const g = new THREE.BufferGeometry(), I = geo.index, n = U.lod ? U.lod[0][2] : I ? I.count : p.count; g.setAttribute('position', new THREE.BufferAttribute(p.array.constructor === Float32Array ? p.array : new Float32Array(p.array), 3));
  const L = p.count > 65535 ? new Uint32Array(n) : new Uint16Array(n); if (I) for (let i = 0; i < n; i++) L[i] = I.array[i]; else for (let i = 0; i < n; i++) L[i] = i; g.setIndex(new THREE.BufferAttribute(L, 1));
  return (U.guard = new MeshBVH(g, { targetLeafSize: 12 }));
}

export class Guard {
  constructor(g) { this.g = g; this.ch = -2; this.grid = new Map(); this.L = []; this.extra = []; this.want = []; this.off = new Set(); this.held = 0; this.dip = 0; this.free = 0; this.old = new THREE.Vector3(); this.has = false; this.dyn = []; this.dynT = 0; this.hit = { target: null }; this.tgt = {}; }
  // a level is shown: what stands in it, by squares of the floor
  enter(ch, A) {
    this.ch = ch; this.grid.clear(); this.L.length = 0; this.want.length = 0; this.off.clear(); this.has = false; this.extra.length = 0; this.dyn.length = 0; this.dynR = null; const W = this.g.world, M = W && W.chunkMeshes; if (!M || !A || !A.c) return;
    const x0 = A.c[0] - A.hx - 200, x1 = A.c[0] + A.hx + 200, z0 = A.c[1] - A.hy - 200, z1 = A.c[1] + A.hy + 200, big = new Set();
    for (const m of M) { const k_ = m.userData.chunk, on = k_ > ch && k_ < ch + 1 ? () => W.shows(k_, ch) : null;   /* (NOTES 609) what is only on one side of a level with two */ if (k_ === ch && m.geometry.userData.shape && m.geometry.userData.shape.startsWith('figure|')) { _b.copy(m.geometry.boundingBox).applyMatrix4(m.matrix); this.put(m.geometry, m.matrix.clone(), _b, null, x0, x1, z0, z1); continue; } if ((k_ !== ch && !on) || !m.isInstancedMesh || m.userData.glows) continue; const geo = m.geometry; if (softShape(geo)) continue; if (!geo.boundingBox) geo.computeBoundingBox(); const bb = geo.boundingBox, E = m.instanceMatrix.array, tri = (geo.index ? geo.index.count : geo.attributes.position.count) / 3;
      for (let i = 0; i < m.count; i++) { _m.fromArray(E, i * 16); _b.copy(bb).applyMatrix4(_m); if (_b.max.x < x0 || _b.min.x > x1 || _b.max.z < z0 || _b.min.z > z1 || _b.max.y - _b.min.y < 34) continue; this.put(geo, _m.clone(), _b, on, x0, x1, z0, z1); if (tri > 9000) big.add(geo); } }
    for (const q of big) this.want.push(q); this.start = 1;
  }
  put(geo, m, b, on, x0 = -1e9, x1 = 1e9, z0 = -1e9, z1 = 1e9) { const Q = { geo, m, I: null, s: 1, on, x0: b.min.x, x1: b.max.x, y0: b.min.y, y1: b.max.y, z0: b.min.z, z1: b.max.z, k: this.L.length, t: -9 }; this.L.push(Q); for (let i = Math.floor((Math.max(b.min.x, x0) - 60) / CELL); i <= Math.floor((Math.min(b.max.x, x1) + 60) / CELL); i++) for (let j = Math.floor((Math.max(b.min.z, z0) - 60) / CELL); j <= Math.floor((Math.min(b.max.z, z1) + 60) / CELL); j++) { const k = i * 65536 + j; let L = this.grid.get(k); if (!L) this.grid.set(k, (L = [])); L.push(Q); } return Q; }
  // a piece of the rule's own that is drawn as part of something bigger: pair ([key, shape id]) at a place, while on() says so
  add(geo, matrix, on) { if (softShape(geo)) return; if (!geo.boundingBox) geo.computeBoundingBox(); _b.copy(geo.boundingBox).applyMatrix4(matrix); this.put(geo, matrix.clone(), _b, on); }
  // how big the ball has to be: the near plane's corner, and a little
  get R() { const P = this.g.player, C = this.g.camera, hw = 10 * Math.tan(Math.min(150, (this.g.settings.fov || 100) + 14) * Math.PI / 360), hh = hw / Math.max(0.6, C.aspect || 1.78); void P; return Math.hypot(10, hw, hh) + 4; }
  // the nearest of what is drawn to the head, within r: { d, x, y, z (off it, one long), Q } or null
  near(e, r) {
    let best = null, bd = r; const test = (Q, m) => {
      if (e.x < Q.x0 - bd || e.x > Q.x1 + bd || e.y < Q.y0 - bd || e.y > Q.y1 + bd || e.z < Q.z0 - bd || e.z > Q.z1 + bd || (Q.on && !Q.on()) || this.off.has(Q)) return;
      const T = Q.geo.userData.guard; if (T === undefined) { if (!this.want.includes(Q.geo)) this.want.unshift(Q.geo); return; } if (!T) return;
      if (!Q.I) { Q.I = m.clone().invert(); Q.s = m.getMaxScaleOnAxis() || 1; Q.rnd = m.elements[5] / Q.s > 0.98 && ROUND.test(nameOf(Q.geo)); } _l.copy(e).applyMatrix4(Q.I);
      if (Q.rnd) { const C = hullOf(Q.geo, _l.y); if (!C) return; const o = offHull(C, _l.x, _l.z), d = o.d * Q.s; if (d >= bd) return; const E = m.elements, x = (E[0] * o.x + E[8] * o.z) / Q.s, z = (E[2] * o.x + E[10] * o.z) / Q.s; bd = d; best = { d, x, y: 0, z, Q }; return; }
      const h = T.closestPointToPoint(_l, this.tgt, 0, bd / Q.s * 1.02); if (!h) return;
      _v.copy(h.point).applyMatrix4(m); _d.subVectors(e, _v); const d = _d.length(); if (d >= bd || d < 1e-3) return; bd = d; best = { d, x: _d.x / d, y: _d.y / d, z: _d.z / d, Q };
    };
    const L = this.grid.get(Math.floor(e.x / CELL) * 65536 + Math.floor(e.z / CELL)); if (L) for (const Q of L) test(Q, Q.m);
    for (const D of this.dyn) { const M = D.o; if (!M.visible || !M.parent) continue; const w = M.matrixWorld, E = w.elements, s = w.getMaxScaleOnAxis(), c = D.geo.boundingSphere, r2 = c.radius * s + bd; _s.copy(c.center).applyMatrix4(w); if (_s.distanceToSquared(e) > r2 * r2) continue; for (let p = M.parent; p; p = p.parent) if (!p.visible) { D.hid = true; break; } if (D.hid) { D.hid = false; continue; } void E; const Q = D.Q; Q.I = null; Q.x0 = Q.y0 = Q.z0 = -1e9; Q.x1 = Q.y1 = Q.z1 = 1e9; test(Q, w); }
    return best;
  }
  // is a place inside a shape: more of three looks out of it cross its skin an odd number of times
  inside(Q, e) { const T = Q.geo.userData.guard; if (!T || !Q.I) return false; _l.copy(e).applyMatrix4(Q.I); if (Q.rnd) { const C = hullOf(Q.geo, _l.y); return !!C && offHull(C, _l.x, _l.z).d * Q.s < -90; } let odd = 0; for (const u of UPS) { _ray.origin.copy(_l); _ray.direction.copy(u); const H = T.raycast(_ray, THREE.DoubleSide); if (H.length % 2) odd++; } return odd > 1; }
  // what the rule has put about and moves: looked over now and then
  sweep() {
    const R = this.g.descent && this.g.descent.rule, root = R && R.root; if (!root) { this.dyn.length = 0; this.dynR = null; return; } if (root !== this.dynR) { this.dynR = root; this.dyn.length = 0; }
    const seen = new Set(this.dyn.map((d) => d.o)); this.dyn = this.dyn.filter((d) => d.o.parent); root.traverse((o) => { if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || seen.has(o) || o.userData.noGuard) return; const geo = o.geometry; if (!geo.userData.shape || softShape(geo) || PRIM.GEOS.indexOf(geo) < 0) return; if (!geo.boundingSphere) geo.computeBoundingSphere(); if (geo.boundingSphere.radius < 26) return; this.dyn.push({ o, geo, Q: { geo, m: null, I: null, s: 1, on: null, t: -9 } }); });
  }
  // (NOTES 616) all of them behind the loading screen: one that was made as you first came near it held up that picture, 6 to 12 ms of a slow machine. How many, and how long it took
  async ahead() {
    const t0 = performance.now(); let n = 0, t = t0; this.sweep(); for (const L of [this.L, this.dyn]) for (const Q of [...L]) { if (Q.geo.userData.guard !== undefined) continue; treeOf(Q.geo); n++; if (performance.now() - t > 40) { await new Promise((r) => setTimeout(r, 0)); t = performance.now(); } } this.want.length = 0; return [n, Math.round(performance.now() - t0)];
  }
  // one search tree a frame, for what is within eight metres or so
  warm(P) {
    if (this.start) { this.start = 0; const t0 = performance.now(); while (this.want.length && performance.now() - t0 < 160) treeOf(this.want.pop()); return; }
    if ((this.warmT = (this.warmT || 0) - 1) <= 0) { this.warmT = 9; const cx = Math.floor(P.pos.x / CELL), cz = Math.floor(P.pos.z / CELL), y = P.pos.y; for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) { const L = this.grid.get((cx + i) * 65536 + cz + j); if (L) for (const Q of L) if (Q.geo.userData.guard === undefined && Q.y0 < y + 700 && Q.y1 > y - 300 && !this.want.includes(Q.geo)) this.want.push(Q.geo); } for (const D of this.dyn) if (D.geo.userData.guard === undefined && !this.want.includes(D.geo)) this.want.push(D.geo); }
    if (this.want.length) treeOf(this.want.shift());
  }
  // after this machine's own player has moved: from is where the eye was
  step(P, dt) {
    const g = this.g, D = g.descent; if ((this.dynT -= dt) <= 0) { this.dynT = 1; this.sweep(); } this.warm(P); this.dip += (0 - this.dip) * Math.min(1, dt * 10);
    const ex = P.pos.x, ey = P.pos.y + P.eyeZ, ez = P.pos.z, o = this.old; if (P.dead || P.chop || (g.carrying && g.carrying()) || !this.has || Math.abs(o.x - ex) + Math.abs(o.z - ez) + Math.abs(o.y - ey) > 260) { this.has = !P.dead; o.set(ex, ey, ez); this.held = 0; if (!P.dead) this.leave(_e.set(ex, ey, ez)); return; } void D;
    if (this.free > 0) { this.free -= dt; o.set(ex, ey, ez); return; }
    const r = this.R, sx = ex - o.x, sy = ey - o.y, sz = ez - o.z, n = Math.min(20, Math.max(1, Math.ceil(Math.hypot(sx, sy, sz) / 12))); _e.copy(o); let touch = false, low = false; this.off.forEach((Q) => { if (!this.close(Q, _e, r + 26)) this.off.delete(Q); });
    for (let i = 0; i < n; i++) {
      _e.x += sx / n; _e.y += sy / n; _e.z += sz / n;
      for (let k = 0; k < 4; k++) { const h = this.near(_e, r); if (!h) break; const Q = h.Q, now = g.time || 0; if (now - Q.t > 0.4 && this.inside(Q, _e)) { this.off.add(Q); continue; } Q.t = now;
        const hz = Math.hypot(h.x, h.z), need = r - h.d + 0.2; touch = true;
        if (h.y < -0.55 && hz < 0.7) { low = true; if (!P.grounded) { _e.y -= need; if (P.vel.y > 0) P.vel.y = 0; } else { this.dip = Math.min(34, Math.max(this.dip, need)); break; } continue; }   // under something: down, or the eye alone stoops
        if (hz < 0.16) break; const m = Math.min(need / hz, 30), nx = h.x / hz, nz = h.z / hz; _e.x += nx * m; _e.z += nz * m; }
    }
    if (touch) {
      // what the thing took of your step is given back along its side: you go round it as fast as you were going. (Straight into it you stop)
      { const L = Math.hypot(sx, sz), ax = _e.x - o.x, az = _e.z - o.z, l = Math.hypot(ax, az); if (L > 0.5 && l > 0.05 && l < L && (ax * sx + az * sz) / (l * L) > 0.3) { const k = Math.min(L / l, 2.2) - 1; _t.set(_e.x + ax * k, _e.y, _e.z + az * k); const h = this.near(_t, r * 0.9); if (!h || this.off.has(h.Q)) _e.copy(_t); else { const hz = Math.hypot(h.x, h.z); if (hz > 0.5) { const m = Math.min((r * 0.9 - h.d) / hz, 12); _e.set(_t.x + h.x / hz * m, _e.y, _t.z + h.z / hz * m); } } } }
      const mx = _e.x - ex, mz = _e.z - ez; if (mx * mx + mz * mz > 1e-4) { const k = 1 / Math.max(dt, 1e-3); _d.set(mx * k, 0, mz * k); g.phys.moveCapsule(P.pos, _d, dt, 38, 90, {}); } if (_e.y < ey - 0.01 && !P.grounded) P.pos.y += Math.max(-30, _e.y - ey); }
    // held fast for a good while though you are trying to go: let you through
    { const mv = Math.hypot(P.pos.x - o.x, P.pos.z - o.z), go = Math.abs(P.inFwd || 0) + Math.abs(P.inRight || 0) > 0.2; if (touch && !low && go && mv < 40 * dt) { this.held += dt; if (this.held > 4) { this.held = 0; this.free = 1.2; } } else if (mv > 120 * dt) this.held = 0; }
    o.set(P.pos.x, P.pos.y + P.eyeZ, P.pos.z);
  }
  close(Q, e, r) { const T = Q.geo.userData.guard; if (!T || !Q.I) return false; _l.copy(e).applyMatrix4(Q.I); if (Q.rnd) { const C = hullOf(Q.geo, _l.y); return !!C && offHull(C, _l.x, _l.z).d * Q.s < r; } return !!T.closestPointToPoint(_l, this.tgt, 0, r / Q.s) || this.inside(Q, e); }
  // ---- creatures. Their heads, bodies and arms reach further than the round each walks as: each keeps the room its own shape needs from your
  // eyes (faceR, which separatePairs holds it to), and a boss, or one that cannot budge, moves you. Only this machine's own player
  bodies(dt) {
    const g = this.g, P = g.player; if (P.dead || P.chop || !g.enemies) return; const ex = P.pos.x, ey = P.pos.y + P.eyeZ, ez = P.pos.z, near = this._nr || (this._nr = []); near.length = 0; this.fr = (this.fr || 0) + 1;
    for (const E of g.enemies) { if (E.dead || E.remove || E.burrowed || E.raidHeart || E.airUp || E.emerge > 0.25 || !E.puppet) continue; const dx = ex - E.pos.x, dz = ez - E.pos.z, far = (E.isBoss ? 420 : 150) * Math.max(1, E.bodyScale || 1), d = dx * dx + dz * dz; if (d > far * far) { E.faceR = 0; continue; } E._fd = d; near.push(E); }
    if (!near.length) return; near.sort((a, b) => a._fd - b._fd); let px = 0, pz = 0, far = 0;
    for (let i = 0; i < near.length && i < 7; i++) {
      const E = near[i], B = E.puppet, fast = E.isBoss || E.anchored || E.rootT > g.time, dc = Math.sqrt(E._fd) || 1; if (!B.hitReady || !B.hitReady()) continue; const hb = B._hb; if (hb && dc > hb.r + 60) continue;
      if (!fast && (this.fr + (E.id | 0)) % 3 && E.faceR) { if (E.remote) this.off1(E, dc, ex, ez); continue; }
      const nx = (ex - E.pos.x) / dc, nz = (ez - E.pos.z) / dc; let need = 0, bx = 0, bz = 0;
      for (const h of B.hitPose()) {
        const arm = ARMS.test(h.role || ''); if (arm && fast) continue; const r = arm ? 19 : 23, m = r / h.sc; _l.set(ex, ey, ez).applyMatrix4(h.I);
        for (const c of h.K.slices) { if (h.low !== undefined && c.low !== h.low) continue; const a = c.min, z = c.max; if (_l.x < a.x - m || _l.x > z.x + m || _l.y < a.y - m || _l.y > z.y + m || _l.z < a.z - m || _l.z > z.z + m) continue;
          _s.set(Math.max(a.x, Math.min(z.x, _l.x)), Math.max(a.y, Math.min(z.y, _l.y)), Math.max(a.z, Math.min(z.z, _l.z))); _v.copy(_s).applyMatrix4(h.M); let x = ex - _v.x, y = ey - _v.y, w = ez - _v.z, d = Math.sqrt(x * x + y * y + w * w);
          if (d < 0.5) { d = -Math.max(z.x - a.x, z.z - a.z) * h.sc * 0.3; x = nx; w = nz; } else { const q = Math.hypot(x, w); if (q < 4) { x = nx; w = nz; } else { x /= q; w /= q; } }
          let n = r - d; if (!fast) n /= Math.max(0.5, x * nx + w * nz); if (n > need) { need = n; bx = x; bz = w; } }
      }
      if (fast) { if (need > 0.2 && need > far) { far = need; px = bx; pz = bz; } continue; }
      const base = 38 + E.radius, top = Math.min(base + 120, Math.max(base, (E.def && E.def.range < 600 && E.def.range > 0 ? E.def.range : 400) + 25)); E.faceR = Math.min(top, need > 0.2 ? Math.max(E.faceR || 0, dc + need) : Math.max(base, (E.faceR || base) - 60 * dt)); if (E.remote) this.off1(E, dc, ex, ez);
    }
    if (far <= 0) return; const k = Math.min(far, 1900 * dt) / Math.max(dt, 1e-3); _d.set(px * k, 0, pz * k); g.phys.moveCapsule(P.pos, _d, dt, 38, 90, {}); const into = P.vel.x * px + P.vel.z * pz; if (into < 0) { P.vel.x -= px * into; P.vel.z -= pz * into; }
  }
  // a guest's picture of a creature is only drawn off you: where it is, is the host's say
  off1(E, dc, ex, ez) { const q = (E.faceR || 0) - dc; if (q <= 0 || Math.abs(E.pos.y - this.g.player.pos.y) > 90 + E.half) return; E.pos.x -= (ex - E.pos.x) / dc * q; E.pos.z -= (ez - E.pos.z) / dc * q; }
  // set down somewhere: whatever you are in, or right against, is left alone till you are clear of it
  leave(e) { this.off.clear(); for (let k = 0; k < 8; k++) { const h = this.near(e, this.R); if (!h) return; this.off.add(h.Q); } }
}
if (typeof window !== 'undefined') window.__BVH = MeshBVH;   // (for tests/review/loose.py)
