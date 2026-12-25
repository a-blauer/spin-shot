// (NOTES 472) The country running past the goods train. The train stands still, and everything beside the line comes toward it a tile at a
// time (props_rail.js), goes by, and is put back on in front as whatever comes next: wood, a hill with a tunnel in it, a valley a long way
// down, farmland, a deep cutting, the back of a town, the yards, and the station it stops in. Further off, strips that go by slower; they
// are changed over while there is a hill or a wall in the way. want(zone): what it should be running through; it gets there by itself.
import * as THREE from 'three';
import { toonMaterial, G as U } from './render.js';
import { PRIM, shapeId } from './world.js';
import { V, R } from './mapkit.js';
import * as P from './props_rail.js';
import { TL, BL } from './props_rail.js';

const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), lerp = (a, b, t) => a + (b - a) * t, rnd = (a, b) => a + Math.random() * (b - a), V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const N = 8, BACK = -54000;   // tiles on at once, and how far behind one is let go
// what each tile is: its shapes [solid, lights], where in it the sun does not reach (from, to), and what lies further off while you are in it
const K = {
  wood0: { m: () => P.wood(0) }, wood1: { m: () => P.wood(1) }, wood2: { m: () => P.wood(2) }, in: { m: () => P.portal(1), dark: [8000, TL] }, tun0: { m: () => P.tunnel(0), g: () => P.tunnelGlow(), dark: [0, TL], far: 'via' }, tun1: { m: () => P.tunnel(1), g: () => P.tunnelGlow(), dark: [0, TL], far: 'via' }, out: { m: () => P.mouth(), dark: [0, 9800] },
  via0: { m: () => P.viaduct(0) }, via1: { m: () => P.viaduct(1) }, land: { m: () => P.landfall() }, cut: { m: () => P.cutting(0), far: 'fields' }, cut2: { m: () => P.cutting(2) }, f0: { m: () => P.fields(0) }, f1: { m: () => P.fields(1) }, f2: { m: () => P.fields(2) }, f3: { m: () => P.fields(3) }, over: { m: () => P.over(), dark: [7300, 10700], k: 0.55 },
  wal1: { m: () => P.walls(1) }, wal: { m: () => P.walls(0), far: 'works' }, wal2: { m: () => P.walls(2) }, w0: { m: () => P.works(0) }, w1: { m: () => P.works(1) }, w2: { m: () => P.works(2) },
  hin: { m: () => P.hallIn() }, h0: { m: () => P.hall(0), g: () => P.hallGlow(0), in: 1 }, h1: { m: () => P.hall(1), g: () => P.hallGlow(1), in: 1 }, h2: { m: () => P.hall(2), g: () => P.hallGlow(2), in: 1 }, hend: { m: () => P.hallEnd(), g: () => P.endGlow(), in: 1 },
};
// a zone: what it is made of, how it is come to from the one before it, what is further off, how deep the shade that goes by is
const Z = { wood: { T: ['wood0', 'wood1', 'wood2'], far: 'wood', hills: 0, sweep: [0.86, 0.02] }, via: { T: ['via0', 'via1'], by: ['in', 'tun0', 'tun1', 'out'], far: 'via', hills: 1, sweep: [0, 0] }, fields: { T: ['f0', 'f1', 'f2', 'f3', 'over'], by: ['land', 'cut', 'cut2'], far: 'fields', hills: 2, sweep: [0.5, -0.5] }, works: { T: ['w0', 'w1', 'w2'], by: ['over', 'wal1', 'wal', 'wal2'], far: 'works', hills: 3, sweep: [0.6, -0.36] }, station: { T: ['hend'], by: ['hin', 'h0', 'h1', 'h2'], far: 'works', hills: 3, sweep: [0.4, 0.3] } };
const FAR = { wood: [() => P.farWood(), 0.34], via: [() => P.farGorge(), 0.3], fields: [() => P.farFields(), 0.3], works: [() => P.farWorks(), 0.26] };
export const SPEED = 5200;

export class Railside {
  // R: the rule. rail: how high the rails are in the level. zone: what it starts in
  constructor(Ru, rail, zone = 'wood') {
    this.R = Ru; const g = (this.G = new THREE.Group()); g.position.copy(Ru.abs(0, 0, rail)); Ru.root.add(g); this.v = this.v0 = SPEED; this.s = 0; this.dark = 0; this.inside = 0; this.sw = [0.8, 0]; this.lean = this.leanTo = 0; this.stopAt = -1;
    const near = (this.mat = toonMaterial({ vcol: true, surface: true, leaf: true, own: true, bend: true, double: true })), lit = (this.lit = toonMaterial({ vcol: true, glow: 1, bend: true, double: true })), hill = toonMaterial({ vcol: true, double: true }); U.bend.value.set(5.6e-6, 15000, 0, 0);
    const geo = (this.geo = {}); for (const k in K) { const q = K[k], a = q.m(); geo[k] = [PRIM.GEOS[shapeId(a[0], a[1])], q.g ? PRIM.GEOS[shapeId(...q.g())] : null]; }
    const mesh = (m) => { const q = new THREE.Mesh(geo.wood0[0], m); q.frustumCulled = false; q.userData.noShadow = true; return q; };
    this.zone = this.last = zone; this.q = []; this.n = 0; this.T = Array.from({ length: N }, (_, i) => { const H = new THREE.Group(), a = mesh(near), b = mesh(lit); H.add(a, b); g.add(H); return { H, a, b, y: BACK + i * TL, k: '' }; }); for (const t of this.T) this.put(t, this.next());
    // further off: three of each strip, one kind at a time
    this.F = {}; for (const f in FAR) { const p = FAR[f][0](), G2 = PRIM.GEOS[shapeId(p[0], p[1])], H = new THREE.Group(); H.visible = false; g.add(H); this.F[f] = { H, k: FAR[f][1], L: [0, 1, 2].map((i) => { const m = new THREE.Mesh(G2, near); m.frustumCulled = false; m.userData.noShadow = true; H.add(m); return { m, y: -BL * 1.25 + i * BL }; }) }; }
    this.hl = [0, 1, 2, 3].map((i) => { const p = P.farHills(i), H = new THREE.Group(); H.visible = false; { const m = new THREE.Mesh(PRIM.GEOS[shapeId(p[0], p[1])], hill); m.frustumCulled = false; m.userData.noShadow = true; H.add(m); } g.add(H); return H; }); this.far(Z[zone].far, Z[zone].hills); this.smk = 0; this.pf = 0; }
  far(f, h) { if (this.fk === f) return; this.fk = f; for (const k in this.F) this.F[k].H.visible = k === f; if (h === undefined) for (const k in Z) if (Z[k].far === f && k !== 'station') h = Z[k].hills; this.hl.forEach((H, i) => (H.visible = i === h)); }
  put(t, k) { t.k = k; const [a, b] = this.geo[k]; t.a.geometry = a; t.b.visible = !!b; if (b) t.b.geometry = b; t.H.position.z = t.y; }
  want(zone) { this.zone = zone; }
  next() {
    if (this.q.length) return this.q.shift(); const z = Z[this.last]; if (this.last !== this.zone) { const order = ['wood', 'via', 'fields', 'works', 'station'], a = order.indexOf(this.last), b = order.indexOf(this.zone), to = b < a ? this.zone : order[Math.min(a + 1, b)]; this.last = to; this.q.push(...(b < a ? ['wal1', 'wal2', 'over'] : Z[to].by)); return this.q.shift(); }
    if (this.last === 'station') return this.did ? 'none' : ((this.did = true), 'hend'); this.n++; if (this.last === 'fields') return this.n % 5 === 4 ? 'over' : z.T[this.n % 4]; return z.T[this.n % z.T.length]; }
  // the tile a place along the train is in: [its kind, how far into it]
  at(y) { for (const t of this.T) if (y >= t.y && y < t.y + TL) return [t.k, y - t.y]; return ['', 0]; }
  darkAt(y) { let d = 0; for (const t of this.T) { const q = K[t.k]; if (!q || !q.dark) continue; const u = y - t.y; d = Math.max(d, clamp(Math.min(u - q.dark[0] + 900, q.dark[1] + 900 - u) / 1800, 0, 1) * (q.k || 1)); } return d; }
  // stop with the end of the line where it belongs: rest is where the last tile lies then. From however far off it is, at an even brake
  stop(rest) { const t = this.T.find((q) => q.k === 'hend'); if (!t) return false; const d = t.y - rest; if (d < 2000) return false; this.brake = this.v * this.v / (2 * d); this.rest = rest; return true; }
  tick(dt, eyeY) {
    if (this.brake) { const t = this.T.find((q) => q.k === 'hend'), d = t ? Math.max(0, t.y - this.rest) : 0; this.v = Math.sqrt(2 * this.brake * d); if (d < 14) { this.v = 0; this.brake = 0; this.still = true; } }
    const d = this.v * dt; this.s += d; for (const t of this.T) { t.y -= d; }
    // what has gone by goes on again in front
    for (const t of this.T) if (t.y + TL < BACK) { let hi = -1e9; for (const q of this.T) hi = Math.max(hi, q.y); const k = this.next(); if (k === 'none') { t.a.visible = t.b.visible = false; t.y = hi + TL; t.k = ''; continue; } t.y = hi + TL; t.a.visible = true; this.put(t, k); }
    for (const t of this.T) t.H.position.z = t.y; const F = this.F[this.fk]; for (const q of F.L) { q.y -= d * F.k; if (q.y < -BL * 1.75) q.y += BL * 3; q.m.position.z = q.y; }
    const [k] = this.at(eyeY), q = K[k]; if (q && q.far) this.far(q.far); this.dark += (this.darkAt(eyeY) - this.dark) * Math.min(1, dt * 14); this.inside += ((q && q.in ? 1 : 0) - this.inside) * Math.min(1, dt * 1.6);
    const zn = Object.keys(Z).find((n) => Z[n].T.includes(k)) || (q && q.far ? this.last : null); if (zn) this.zn = zn; const S = Z[this.zn || 'wood'].sweep; this.sw[0] = lerp(this.sw[0], S[0], Math.min(1, dt * 1.2)); this.sw[1] = lerp(this.sw[1], S[1], Math.min(1, dt * 1.2)); const W = U.sweep.value; W.x = Math.max(this.sw[0], this.dark); W.y = this.s % 1e6; W.z = lerp(this.sw[1], 2, this.dark);
    // leaning into a bend: the country tips, and what is loose rolls (rules_train.js)
    this.lean += (this.leanTo - this.lean) * Math.min(1, dt * 1.5); this.G.rotation.z = this.lean * 0.075; this.G.position.x = this.R.A.c[0]; }
  off() { U.sweep.value.set(0, 0, 0, 0); U.bend.value.set(0, 15000, 0, 0); }
}
export { K as TILES, Z as ZONES }; void V; void R; void rnd; void V3;
