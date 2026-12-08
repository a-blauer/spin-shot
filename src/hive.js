// The Hive Mind (NOTES 230): the second Behemoth. A brain of folded fungus the size of a barn hangs over the middle of the
// Root Web, five islands in a ring joined by root bridges, tied to a Node on each island by a glowing cable.
//   - It cannot be hurt while it hangs. Kill a Node and its cable goes dark, but it grows back (12 s; 15 s alone). Have
//     all five down at once and the Brain falls onto the middle island: the damage phase, 20 seconds.
//   - Then it lifts, the Nodes grow back, and the work starts again. Under an eighth of its health it tears loose and
//     drifts from island to island: the final stand, on a clock.
//   - Its own moves: a tendril lashed out along a bridge (a line of marks going off one after another), a spike field
//     under a whole island (get off it), a pulse round itself while it is down (step back onto a bridge), and the
//     Infection: one player is marked, with a fuse; stand in a Bloom pool to be rid of it or you burst.
// Built like raid.js: the host runs it, everything dangerous is a hazard, and the rest rides in the level's state.
import * as THREE from 'three';
import { loadRig, Rigged } from './rigged.js';
import { DATA, lin } from './data.js';
import { wob } from './propkit.js';
import { geoMesh as mesh, glowMat } from './raid.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const ss = (t) => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };
const TAU = Math.PI * 2;
// the layout, in the arena's own frame (x east, y north, z up). Pod 0 is the north one, where the causeway comes in.
export const WEB = { R0: 1500, podAt: 3500, podR: 950, bridge: 300, ring: 250, cause: 450, hang: 1750, low: 430, enrage: 480, dmgT: 20, finalT: 35, finalAt: 0.125, regrow: 12, regrowSolo: 15 };
export const PODS = [0, 1, 2, 3, 4].map((k) => { const a = Math.PI / 2 + (k * TAU) / 5; return [Math.cos(a) * WEB.podAt, Math.sin(a) * WEB.podAt]; });
const segD = (x, y, ax, ay, bx, by) => { const dx = bx - ax, dy = by - ay, t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy))); return Math.hypot(x - ax - dx * t, y - ay - dy * t); };
export function walkable(x, y, pad = 0) {
  if (Math.hypot(x, y) < WEB.R0 - pad) return true;
  for (let k = 0; k < 5; k++) { const [px, py] = PODS[k], [qx, qy] = PODS[(k + 1) % 5];
    if (Math.hypot(x - px, y - py) < WEB.podR - pad) return true;
    if (segD(x, y, 0, 0, px, py) < WEB.bridge - pad) return true;
    if (segD(x, y, px, py, qx, qy) < WEB.ring - pad) return true; }
  return Math.abs(x) < WEB.cause - pad && y > PODS[0][1];
}
// (NOTES 298) the nearest point on the web to one off it, `pad` inside the edge (negative: past it): the edge holds you like
// a rail instead of the dark throwing you back
export function nearestWalk(x, y, pad = 0) {
  let best = null, bd = 1e18;
  const take = (qx, qy) => { const d = (qx - x) ** 2 + (qy - y) ** 2; if (d < bd) { bd = d; best = [qx, qy]; } };
  const disc = (cx, cy, r) => { const dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy); if (d <= r) take(x, y); else take(cx + (dx / d) * r, cy + (dy / d) * r); };
  const cap = (ax, ay, bx, by, r) => { const dx = bx - ax, dy = by - ay, t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy))); disc(ax + dx * t, ay + dy * t, r); };
  disc(0, 0, WEB.R0 - pad);
  for (let k = 0; k < 5; k++) { const [px, py] = PODS[k], [qx, qy] = PODS[(k + 1) % 5]; disc(px, py, WEB.podR - pad); cap(0, 0, px, py, WEB.bridge - pad); cap(px, py, qx, qy, WEB.ring - pad); }
  { const hw = WEB.cause - pad; take(Math.max(-hw, Math.min(hw, x)), Math.max(PODS[0][1], y)); }
  return best;
}
const G_EDGE_FX = (H, P, t) => { if (t - (H.edgeFx || -9) < 0.5) return false; H.edgeFx = t; return true; };
const LASH = [0.85, 0.35, 0.9], SPIKE = [0.55, 0.95, 0.4], PULSE = [1, 0.45, 0.75], BURST = [0.6, 1, 0.3];
const same = (a, b) => a && Math.abs(a[0] - b[0]) < 0.02 && Math.abs(a[1] - b[1]) < 0.02 && Math.abs(a[2] - b[2]) < 0.02;
const PH = { rise: 0, sever: 1, drop: 2, dmg: 3, lift: 4, final: 5, dead: 6, wipe: 7 };

// ---------------------------------------------------------------- the models
const FOLD = 0xb86a8c, FOLD2 = 0x8a4a68, DEEP = 0x2e1626, FRILL = 0xe2cfc4, FRILL2 = 0xbfa49a, ROOT = 0x3a2c22, ROOT2 = 0x55402e, GLOW = 0x9ae048, PIT = 0x0e0810;
// the Brain, its origin at its middle (x across, y forward, z up): a great cap of folds with glowing fissures between
// them, a deep cleft down the middle, three eye pits in the front, a ragged frill under it and stumps where the tendons go up
function brainMesh() {
  return mesh((G) => {
    const RX = 1250, RY = 1050, RZ = 760;
    G.blob(0, 0, 0, RX * 0.96, RY * 0.96, RZ * 0.96, (nx, ny, nz) => (Math.abs(wob(nx * 11 + nz * 5, ny * 9 - nz * 4)) < 0.16 ? GLOW : DEEP), { e: 2.1, nu: 40, nv: 22 });   // what shows in the fissures
    // the folds: fat worms laid front to back over each lobe, side by side, each wandering a little, with the lit fissures showing between them
    for (const side of [-1, 1]) for (let i = 0; i < 8; i++) {
      const pts = [], x0 = 95 + (i + 0.5) / 8 * (RX - 150), ph = i * 2.3 + (side > 0 ? 1.1 : 0), amp = 58 - i * 3;
      for (let k = 0; k <= 22; k++) { const u = k / 22, th = (-1.78 + u * 3.56), x = x0 + Math.sin(u * 13 + ph) * amp + Math.sin(u * 29 + ph * 2) * 18, kk = Math.sqrt(Math.max(0.03, 1 - (x / RX) ** 2)); pts.push([side * x, Math.sin(th) * RY * kk, Math.cos(th) * RZ * kk * (th < -1.5 || th > 1.5 ? 0.9 : 1)]); }
      G.tube(pts, (t) => (92 - i * 3.5) * (0.85 + 0.15 * Math.sin(t * 21 + ph)) * (0.6 + 0.4 * Math.sin(Math.min(1, t * 1.15) * Math.PI)), (t) => (Math.sin(t * 43 + ph) > 0.2 ? FOLD : FOLD2), { S: 9, M: 46 });
    }
    for (let i = 0; i < 9; i++) { const y = -RY * 0.85 + i * RY * 0.21, z = Math.sqrt(Math.max(0, 1 - (y / RY) ** 2)) * RZ * 0.9; G.blob(0, y, z - 30, 46, 120, 60, DEEP, { e: 2, nu: 8, nv: 6 }); }   // the cleft
    // three eye pits across the front, each in a puckered rim
    for (const [x, z, s] of [[-470, 60, 1], [0, 190, 1.25], [470, 60, 1]]) { const y = Math.sqrt(Math.max(0.05, 1 - (x / RX) ** 2 - (z / RZ) ** 2)) * RY; G.blob(x, y - 30, z, 170 * s, 90, 130 * s, PIT, { e: 2.2, nu: 16, nv: 10 });
      for (let k = 0; k < 10; k++) { const a = (k / 10) * TAU; G.blob(x + Math.cos(a) * 185 * s, y - 40 - Math.abs(Math.cos(a)) * 30, z + Math.sin(a) * 145 * s, 60, 60, 52, k % 2 ? FOLD : FOLD2, { e: 2, nu: 8, nv: 6 }); } }
    // the frill underneath: a ragged, gilled skirt
    G.surf((u, v) => { const a = u * TAU, r = 0.99 - v * 0.1 + Math.sin(a * 23) * 0.012, drop = v * (260 + wob(u * 40) * 170 + Math.abs(Math.sin(a * 11)) * 120); return [Math.cos(a) * RX * r, Math.sin(a) * RY * r, -RZ * 0.3 - drop]; }, 0, 1, 72, 0, 1, 6, (u, v) => (Math.sin(u * TAU * 36) > 0.1 ? FRILL : FRILL2), true);
    G.blob(0, 0, -RZ * 0.42, RX * 0.9, RY * 0.9, 260, (nx, ny, nz) => (Math.abs(Math.sin(Math.atan2(ny, nx) * 22)) < 0.3 ? FRILL2 : FOLD2), { e: 2.2, nu: 44, nv: 8 });
    for (let k = 0; k < 26; k++) { const a = k * 2.399, r = 200 + ((k * 131) % 620); G.tube([[Math.cos(a) * r, Math.sin(a) * r * 0.85, -RZ * 0.6], [Math.cos(a) * r * 1.04, Math.sin(a) * r * 0.9, -RZ * 0.6 - 160 - (k % 5) * 70]], (t) => 26 - t * 18, FRILL, { S: 5, M: 5 }); }   // short feelers under it
    for (const [x, y] of [[-520, -300], [520, -300], [-330, 420], [330, 420]]) { G.tube([[x, y, RZ * 0.6], [x * 1.05, y * 1.05, RZ + 260]], (t) => 150 - t * 40, (t) => (((t * 9) | 0) % 2 ? ROOT : ROOT2), { S: 10, M: 8 }); }   // where the tendons take hold
  });
}
// one hanging tendril, origin at its root, hanging down -z: thick, knotted, with a pale club at the end
function tendrilMesh(len, seed) {
  return mesh((G) => {
    const pts = []; for (let k = 0; k <= 10; k++) { const t = k / 10; pts.push([Math.sin(t * 5 + seed) * 70 * t, Math.cos(t * 4 + seed * 2) * 70 * t, -t * len]); }
    G.tube(pts, (t) => 96 - t * 58 + Math.sin(t * 26 + seed) * 9, (t) => (Math.sin(t * 40 + seed) > 0.992 ? GLOW : ((t * 13) | 0) % 2 ? FOLD2 : DEEP), { S: 9, M: 36 });
    const e = pts[10]; G.blob(e[0], e[1], e[2] - 30, 74, 74, 96, FRILL, { e: 2, nu: 12, nv: 8 });
    for (let k = 1; k < 5; k++) { const p = pts[k * 2]; G.blob(p[0], p[1], p[2], 104 - k * 12, 104 - k * 12, 50, FOLD, { e: 2, nu: 10, nv: 6 }); }
  });
}
// a Node, origin at the ground: roots gripping the island, a ribbed stalk, a sac with a lit core showing through its
// seams, a collar of petals, and a horn on top where the cable takes hold
function nodeMesh() {
  return mesh((G) => {
    for (let k = 0; k < 7; k++) { const a = (k / 7) * TAU + 0.3; G.tube([[Math.cos(a) * 330, Math.sin(a) * 330, 6], [Math.cos(a) * 200, Math.sin(a) * 200, 50], [Math.cos(a) * 90, Math.sin(a) * 90, 120], [Math.cos(a) * 60, Math.sin(a) * 60, 210]], (t) => 30 + t * 22, (t) => (((t * 7) | 0) % 2 ? ROOT : ROOT2), { S: 7, M: 12 }); }
    G.lathe([[110, 100], [86, 190], [96, 260], [150, 300]], (k) => (k % 2 ? ROOT2 : ROOT), 14);
    G.blob(0, 0, 440, 215, 215, 190, (nx, ny, nz) => (Math.abs(Math.sin(Math.atan2(ny, nx) * 5)) < 0.07 ? GLOW : nz > 0.3 ? FOLD : FOLD2), { e: 2.1, nu: 30, nv: 16 });
    for (let k = 0; k < 9; k++) { const a = (k / 9) * TAU, b = G.n; G.blob(0, 0, 0, 74, 20, 150, k % 2 ? FRILL : FRILL2, { e: 2.3, nu: 10, nv: 8 }); G.place(b, { x: Math.cos(a) * 190, y: Math.sin(a) * 190, z: 330, yaw: (a * 180) / Math.PI + 90, roll: -38 }); }
    G.lathe([[70, 610], [44, 700], [20, 790], [0, 840]], FRILL2, 10);
    for (let k = 0; k < 5; k++) { const a = (k / 5) * TAU + 0.6; G.blob(Math.cos(a) * 150, Math.sin(a) * 150, 560, 46, 46, 30, FRILL, { e: 2, nu: 8, nv: 6 }); }
  });
}
// the stump a cut Node leaves
function stumpMesh() {
  return mesh((G) => {
    for (let k = 0; k < 7; k++) { const a = (k / 7) * TAU + 0.3; G.tube([[Math.cos(a) * 330, Math.sin(a) * 330, 6], [Math.cos(a) * 200, Math.sin(a) * 200, 50], [Math.cos(a) * 90, Math.sin(a) * 90, 110]], (t) => 30 + t * 18, ROOT, { S: 7, M: 10 }); }
    G.lathe([[110, 90], [90, 170], [120, 230], [60, 250], [0, 240]], (k) => (k > 2 ? PIT : ROOT2), 14);
    for (let k = 0; k < 6; k++) { const a = (k / 6) * TAU; G.blob(Math.cos(a) * 110, Math.sin(a) * 110, 232, 34, 20, 44, FOLD2, { e: 2, nu: 8, nv: 6 }); }
  });
}

export class Hive {
  constructor(g, D) {
    this.g = g; this.D = D; const A = D.A(); this.A = A; this.c = A.c;
    this.ph = PH.rise; this.t = 0; this.enrage = WEB.enrage; this.cut = [0, 0, 0, 0, 0]; this.nodes = [null, null, null, null, null]; this.nodeIds = [0, 0, 0, 0, 0];
    this.cycle = 0; this.hp = 1; this.lashT = 5; this.spikeT = 9; this.addT = 4; this.pulseT = 4; this.infT = 18; this.inf = null; this.blooms = [1, 3]; this.drift = 0; this.driftT = 0;
    this.bpos = V3(0, WEB.hang + 2600, 0);   // the Brain, in the arena's frame as three.js has it (x, up, y)
    this.build();
  }
  w(x, y, z = 0) { return V3(this.c[0] + x, z, this.c[1] + y); }
  loc(p) { return [p.x - this.c[0], p.z - this.c[1]]; }
  get host() { return this.g.net.role !== 'client'; }
  me() { return this.g.net.me || 'me'; }
  players() { const g = this.g, L = [{ id: this.me(), pos: g.player.pos, vel: g.player.vel, dead: g.player.dead }]; for (const [k, G] of g.net.ghosts) if (G && G.pos) L.push({ id: k, pos: G.pos, dead: !!G.dead }); return L; }
  who(id) { return this.players().find((p) => p.id === id); }
  brainE() { const g = this.g, is = (B) => B && B.boss && B.boss.name === 'The Hive Mind';
    if (is(g.boss)) return g.boss;
    const B = g.enemies.find((E) => is(E) && !E.dead); if (B) g.boss = B;   // (NOTES 322) the boss slot was taken by something else: find the Brain again rather than hang in the air for good
    return B || null; }
  solo() { return this.players().length < 2; }

  // ---------------------------------------------------------------- the visuals (every machine)
  build() {
    const S = (this.root = new THREE.Group()); this.g.scene.add(S);
    const B = (this.brain = new THREE.Group()); S.add(B); this.body = new THREE.Group(); B.add(this.body); this.body.add(brainMesh());
    this.eyes = [[-470, 60, 1], [0, 190, 1.25], [470, 60, 1]].map(([x, z, s]) => { const y = Math.sqrt(Math.max(0.05, 1 - (x / 1250) ** 2 - (z / 760) ** 2)) * 1050, m = new THREE.Mesh(new THREE.SphereGeometry(96 * s, 14, 10), glowMat([0.75, 1, 0.4])); m.position.set(x, z, y + 30); this.body.add(m); return m; });
    this.glowIn = new THREE.Mesh(new THREE.SphereGeometry(1500, 18, 12), glowMat([0.5, 0.9, 0.3], 0.03)); B.add(this.glowIn);
    this.tendrils = []; for (let k = 0; k < 8; k++) { const a = (k / 8) * TAU + 0.2, G = new THREE.Group(); G.position.set(Math.cos(a) * 780, -330, Math.sin(a) * 660); G.add(tendrilMesh(900 + (k % 3) * 260, k * 1.7)); B.add(G); this.tendrils.push(G); }
    // (NOTES 239) the sculpted, boned Brain made in Blender takes over once it has loaded: one bone for the body and three
    // down each tendril, so the tendrils curl along their length instead of swinging like sticks
    loadRig('hive').then((D) => { if (!D || !this.root) return;
      try { const Rg = new Rigged(D), I = new THREE.Matrix4(), Bm = [I.clone()]; this.tenL = D.points.tendrils.map((t) => t[3]);
        D.points.tendrils.forEach((t, k) => { const ry = -((k / 8) * TAU + 0.2) - Math.PI / 2, m = new THREE.Matrix4().makeTranslation(t[0], t[1], t[2]).multiply(new THREE.Matrix4().makeRotationY(ry)); this.tendrils[k].rotation.order = 'YXZ'; this.tenRy = this.tenRy || []; this.tenRy[k] = ry;   /* each tendril is turned to face out from the middle, so a swing forward splays it outward */ for (let j = 0; j < 3; j++) Bm.push(m.clone().multiply(new THREE.Matrix4().makeTranslation(0, -j * t[3] / 3, 0))); });
        Rg.bind(Bm); this.rig = Rg; this.rigPose(0); S.add(Rg.mesh); } catch (e) { this.rig = null; console.warn('the sculpted Hive Mind could not be fitted; the built-in body is used', e); return; }
      this.body.children[0].visible = false; for (const G of this.tendrils) G.children[0].visible = false;
      D.points.eyes.forEach((e, i) => { if (this.eyes[i]) this.eyes[i].position.set(e[0], e[1], e[2] - 95); }); });   /* the eyes sit down in their pits */
    // the tendons it hangs by: four root cables up into the dark
    this.tendons = [[-520, -300], [520, -300], [-330, 420], [330, 420]].map(([x, y]) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(70, 120, 1, 10, 1, true), new THREE.MeshBasicMaterial({ color: 0x241a14 })); S.add(m); return { m, x, y }; });
    // the Nodes: a living one and a stump at each island, a cable from each to the Brain, and a ring on the ground
    const nm = nodeMesh().geometry, sm = stumpMesh().geometry, mat = nodeMesh().material;
    this.pods = PODS.map(([x, y], k) => { const G = new THREE.Group(); G.position.copy(this.w(x, y, 0)); S.add(G);
      const live = new THREE.Mesh(nm, mat), stump = new THREE.Mesh(sm, mat), core = new THREE.Mesh(new THREE.SphereGeometry(120, 14, 10), glowMat([0.75, 1, 0.4], 0.9)); core.position.y = 440; const halo = new THREE.Mesh(new THREE.SphereGeometry(330, 14, 10), glowMat([0.5, 0.9, 0.3], 0.07)); halo.position.y = 440;
      const ring = new THREE.Mesh(new THREE.RingGeometry(360, 400, 48), glowMat([0.6, 1, 0.35], 0.7)); ring.rotation.x = -Math.PI / 2; ring.position.y = 8;
      G.add(live, stump, core, halo, ring);
      const cable = new THREE.Mesh(new THREE.CylinderGeometry(34, 34, 1, 8, 1, true), glowMat([0.6, 1, 0.35], 0.85)), sheath = new THREE.Mesh(new THREE.CylinderGeometry(58, 58, 1, 8, 1, true), new THREE.MeshBasicMaterial({ color: 0x2a2018, transparent: true, opacity: 0.55, depthWrite: false })); S.add(cable, sheath);
      return { G, live, stump, core, halo, ring, cable, sheath, k, grow: 1 }; });
    // the Bloom pools: two rings of light with a soft dome over them
    this.pools = [0, 1].map(() => { const G = new THREE.Group(); S.add(G); const d = new THREE.Mesh(new THREE.CircleGeometry(330, 40), glowMat([0.4, 0.9, 1], 0.28)); d.rotation.x = -Math.PI / 2; d.position.y = 9; const r = new THREE.Mesh(new THREE.RingGeometry(310, 345, 48), glowMat([0.6, 1, 1], 0.9)); r.rotation.x = -Math.PI / 2; r.position.y = 11;
      const dome = new THREE.Mesh(new THREE.SphereGeometry(330, 18, 10, 0, TAU, 0, Math.PI / 2), glowMat([0.4, 0.9, 1], 0.1)); G.add(d, r, dome); return { G, r, dome }; });
    // the lash: one long tendril it throws along a bridge
    this.lash = new THREE.Mesh(new THREE.CylinderGeometry(30, 90, 1, 9, 1, true), new THREE.MeshBasicMaterial({ color: 0x7c3f5e })); this.lash.visible = false; S.add(this.lash);
    this.lashTip = new THREE.Mesh(new THREE.SphereGeometry(110, 12, 8), glowMat([1, 0.5, 0.95], 0.9)); this.lashTip.visible = false; S.add(this.lashTip);
    // the mark over whoever carries the Infection
    this.infOrb = new THREE.Mesh(new THREE.SphereGeometry(44, 12, 8), glowMat([0.6, 1, 0.3])); this.infOrb.add(new THREE.Mesh(new THREE.SphereGeometry(110, 12, 8), glowMat([0.5, 1, 0.2], 0.3))); this.infOrb.visible = false; S.add(this.infOrb);
    // the dark between the islands: a slow mist of spores turning over it
    const cv = document.createElement('canvas'); cv.width = cv.height = 256; const q = cv.getContext('2d');
    for (let i = 0; i < 70; i++) { const a = Math.random() * TAU, r = 20 + Math.random() * 108, x = 128 + Math.cos(a) * r, y = 128 + Math.sin(a) * r, g2 = q.createRadialGradient(x, y, 0, x, y, 8 + Math.random() * 24); g2.addColorStop(0, 'rgba(190,110,230,0.2)'); g2.addColorStop(1, 'rgba(190,110,230,0)'); q.fillStyle = g2; q.fillRect(0, 0, 256, 256); }
    const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.NoColorSpace;
    this.mist = new THREE.Mesh(new THREE.PlaneGeometry(14000, 14000), new THREE.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); this.mist.rotation.x = -Math.PI / 2; this.mist.position.copy(this.w(0, 0, -40)); S.add(this.mist);
    this.pose(0, 0);
  }
  // the bones: the body, then each tendril's root (the group the fight already swings) and two more joints down it that
  // follow a beat behind, so a swing travels down the tendril like a whip
  rigPose(time) {
    const Rg = this.rig; if (!Rg) return; this.brain.updateMatrixWorld(true);
    const L = this._rm || (this._rm = Array.from({ length: 25 }, () => new THREE.Matrix4())), T = this._rt || (this._rt = new THREE.Matrix4()), Q = this._rq || (this._rq = new THREE.Matrix4()), E = this._re || (this._re = new THREE.Euler());
    const down = this.ph === PH.dmg || this.ph === PH.drop, amp = down ? 0.42 : 0.2;
    L[0].copy(this.body.matrixWorld);
    this.tendrils.forEach((G, k) => { const len = this.tenL[k] / 3, o = 1 + k * 3; G.updateMatrix(); L[o].multiplyMatrices(this.body.matrixWorld, G.matrix);   /* the tendrils ride the body (its turn, its breathing, its fall), so their roots do not tear */
      for (let j = 1; j < 3; j++) { const t = time - j * 0.32; E.set(Math.sin(t * 1.1 + k * 0.9) * amp, 0, Math.cos(t * 0.9 + k * 1.3) * amp); T.makeTranslation(0, -len, 0); Q.makeRotationFromEuler(E); L[o + j].copy(L[o + j - 1]).multiply(T).multiply(Q); } });
    Rg.pose(L);
  }
  dispose() { if (!this.root) return; this.g.scene.remove(this.root); this.root.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) { if (o.material.map) o.material.map.dispose(); o.material.dispose(); } }); this.root = null; }
  brainWorld() { return V3(this.c[0] + this.bpos.x, this.bpos.y, this.c[1] + this.bpos.z); }
  // where the Brain should be, by phase
  wantPos() {
    if (this.ph === PH.rise) return V3(0, WEB.hang + 2600 * (1 - ss(this.t / 4.5)), 0);
    if (this.ph === PH.drop || this.ph === PH.dmg) return V3(0, WEB.low, 0);
    if (this.ph === PH.final) { const [x, y] = PODS[this.drift % 5]; return V3(x * 0.82, WEB.low + 120, y * 0.82); }
    if (this.ph === PH.dead) return V3(this.bpos.x, 200, this.bpos.z);
    return V3(0, WEB.hang, 0);
  }
  pose(dt, time) {
    const want = this.wantPos(), E = this.brainE();
    if (E && E.remote && this.ph === PH.final) want.set(E.pos.x - this.c[0], E.pos.y, E.pos.z - this.c[1]);   // a guest follows the host's brain as it drifts
    const rate = this.ph === PH.drop ? 3.2 : this.ph === PH.final ? 0.9 : this.ph === PH.dead ? 1.4 : 1.6;
    this.bpos.lerp(want, Math.min(1, dt * rate));
    const down = this.ph === PH.dmg || this.ph === PH.drop, bob = Math.sin(time * 0.9) * (down ? 10 : 34);
    this.brain.position.copy(this.w(this.bpos.x, this.bpos.z, this.bpos.y + bob));
    // it breathes: the whole of it swells and settles, faster and harder when it is open
    const open = this.ph === PH.dmg || this.ph === PH.final, p = 1 + Math.sin(time * (open ? 7 : 2.1)) * (open ? 0.035 : 0.018);
    this.body.scale.set(p, 2 - p, p); this.body.rotation.set(Math.sin(time * 0.5) * 0.04 + (this.ph === PH.dead ? Math.min(0.5, this.t * 0.15) : 0), Math.sin(time * 0.17) * 0.25, Math.sin(time * 0.37) * 0.04);
    for (let i = 0; i < 3; i++) { const m = this.eyes[i], s = open ? 1.25 + Math.sin(time * 9 + i) * 0.15 : 0.3 + Math.sin(time * 2 + i) * 0.04; m.scale.set(s, s, open ? 0.7 : 0.3); m.material.color.setRGB(this.ph === PH.final ? 1 : 0.75, this.ph === PH.final ? 0.4 : 1, this.ph === PH.final ? 0.25 : 0.4); }
    this.glowIn.material.opacity = open ? 0.055 + Math.sin(time * 7) * 0.02 : 0.012;
    this.tendrils.forEach((G, k) => { G.rotation.set(Math.sin(time * 1.1 + k * 0.9) * (down ? 0.5 : 0.16) + (down ? 0.9 : 0), 0, Math.cos(time * 0.9 + k * 1.3) * (down ? 0.4 : 0.16)); G.rotation.y = this.tenRy ? this.tenRy[k] : (k / 8) * TAU; });
    this.rigPose(time);
    // the tendons: taut up into the dark while it hangs, slack and gone when it has fallen or torn loose
    const taut = !(down || this.ph === PH.final || this.ph === PH.dead), bw = this.brain.position;
    for (const T of this.tendons) { T.m.visible = taut; if (!taut) continue; const a = V3(bw.x + T.x, bw.y + 760, bw.z + T.y), b = V3(bw.x + T.x * 2.2, bw.y + 6000, bw.z + T.y * 2.2), d = b.clone().sub(a); T.m.position.copy(a).addScaledVector(d, 0.5); T.m.scale.set(1, d.length(), 1); T.m.quaternion.setFromUnitVectors(V3(0, 1, 0), d.normalize()); }
  }
  animate(dt, time) {
    this.pose(dt, time);
    const bw = this.brain.position, hang = this.ph === PH.sever || this.ph === PH.rise || this.ph === PH.lift;
    // Nodes: alive (swollen, lit, cabled to the Brain) or cut (a stump, its cable dark), growing back as its time runs out
    for (const N of this.pods) { const alive = this.cut[N.k] <= 0 && this.ph !== PH.final && this.ph !== PH.dead, T = this.regrowT();
      const want = alive ? 1 : 0; N.grow += (want - N.grow) * Math.min(1, dt * (want ? 2.2 : 9));
      N.live.visible = N.grow > 0.04; N.live.scale.setScalar(Math.max(0.05, N.grow) * (1 + Math.sin(time * 3 + N.k) * 0.02)); N.stump.visible = N.grow < 0.6;
      const pulse = 1 + Math.sin(time * 4 + N.k * 1.3) * 0.12; N.core.visible = N.halo.visible = N.grow > 0.5; N.core.scale.setScalar(pulse); N.halo.scale.setScalar(pulse);
      // the ring on the ground is the clock: full when just cut, closing as it grows back
      const left = this.cut[N.k] > 0 ? this.cut[N.k] / T : 0; N.ring.visible = left > 0 && this.ph === PH.sever; if (N.ring.visible) { N.ring.scale.setScalar(0.35 + left * 0.9); N.ring.material.color.setRGB(1, 0.35 + left * 0.5, 0.2); }
      const on = alive && hang && N.grow > 0.6; N.cable.visible = N.sheath.visible = on;
      if (on) { const a = N.G.position.clone().add(V3(0, 830, 0)), b = V3(bw.x, bw.y - 420, bw.z).lerp(a, 0.08), d = b.clone().sub(a), L = d.length(); d.normalize(); const q = new THREE.Quaternion().setFromUnitVectors(V3(0, 1, 0), d);
        for (const m of [N.cable, N.sheath]) { m.position.copy(a).addScaledVector(d, L / 2); m.scale.set(1, L, 1); m.quaternion.copy(q); } N.cable.material.opacity = 0.6 + Math.sin(time * 6 - N.k) * 0.25;
        if (Math.random() < dt * 5) this.g.fx.add({ pos: a.clone().addScaledVector(d, Math.random() * L), vel: d.clone().multiplyScalar(900), life: 0.5, size0: 40, size1: 10, c0: [0.7, 1, 0.4, 1], c1: [0.4, 1, 0.2, 0], fadeOut: 0.4, tex: 'FX_Spark', kind: 'add', glow: 2 }); }
    }
    // nothing of a Node's own body shows: the fight draws it
    for (const Z of this.g.enemies) if (Z.hiveNode != null && Z.puppet) Z.puppet.visible = false;
    { const E = this.brainE(); if (E && E.puppet) E.puppet.visible = false; }
    // the pools
    this.pools.forEach((P, i) => { const k = this.blooms[i], on = k >= 0 && this.ph !== PH.rise && this.ph !== PH.dead; P.G.visible = on; if (!on) return; const [x, y] = this.poolAt(k); P.G.position.copy(this.w(x, y, 0)); P.r.scale.setScalar(1 + Math.sin(time * 3 + i) * 0.04); P.dome.material.opacity = 0.08 + Math.sin(time * 2 + i) * 0.03; });
    // the lash: from under the Brain to wherever along the bridge it has got to
    const L = this.track('lashes', time);
    if (L) { const a = V3(bw.x, bw.y - 500, bw.z), p = L.p.clone().add(V3(0, 60 + (1 - L.k) * 700, 0)), d = p.clone().sub(a), len = d.length(); this.lash.visible = this.lashTip.visible = true; this.lash.position.copy(a).addScaledVector(d, 0.5); this.lash.scale.set(1, len, 1); this.lash.quaternion.setFromUnitVectors(V3(0, 1, 0), d.normalize()); this.lashTip.position.copy(p); this.lashTip.scale.setScalar(0.6 + L.k * 0.6); }
    else this.lash.visible = this.lashTip.visible = false;
    // the Infection's mark
    const I = this.inf, P = I ? this.who(I.id) : null; this.infOrb.visible = !!P; if (P) { this.infOrb.position.copy(P.pos).add(V3(0, 150, 0)); this.infOrb.scale.setScalar(I.t < 5 ? 0.8 + 0.5 * Math.abs(Math.sin(time * 10)) : 1 + Math.sin(time * 4) * 0.1); }
    this.mist.rotation.z += dt * 0.02;
    const me = this.g.player; if (Math.random() < dt * 30) { const a = Math.random() * TAU, r = 300 + Math.random() * 2400; this.g.fx.add({ pos: me.pos.clone().add(V3(Math.cos(a) * r, 200 + Math.random() * 1200, Math.sin(a) * r)), vel: V3(20 - Math.random() * 40, 30 + Math.random() * 40, 20), life: 5, size0: 7, size1: 5, c0: [0.8, 0.6, 1, 0.7], c1: [0.6, 0.4, 0.9, 0], fadeOut: 0.5, tex: 'FX_Spark', kind: 'add', glow: 1 }); }
  }
  // one moving point for a run of marks going off in turn (as raid.js track): worked out from the marks, so every machine agrees
  watch() { for (const H of this.g.hazards.list) { if (H.hiveSeen || H.kind !== 'Marker') continue; H.hiveSeen = true; if (same(H.color, LASH)) (this.lashes || (this.lashes = [])).push(H); } }
  track(key, time) {
    const L = (this[key] = (this[key] || []).filter((H) => { if (H.done || H.age >= H.life) { this[key + 'Was'] = { p: H.pos.clone(), at: time }; return false; } return true; }));
    let next = null; for (const H of L) if (!next || H.life - H.age < next.life - next.age) next = H;
    const was = this[key + 'Was'], since = was ? time - was.at : 9;
    if (next) { const rem = next.life - next.age; if (was && since < 0.45 && since + rem < 0.6) return { p: was.p.clone().lerp(next.pos, since / Math.max(0.001, since + rem)), k: 1 }; if (rem < 0.6) return { p: next.pos.clone(), k: 1 - rem / 0.6 }; return null; }
    if (was && since < 0.25) return { p: was.p.clone(), k: 1 - since / 0.25 };
    return null;
  }
  regrowT() { return this.solo() ? WEB.regrowSolo : WEB.regrow; }
  poolAt(k) { const [x, y] = PODS[k]; return [x * 0.86, y * 0.86]; }   // a pool sits on its island, toward the middle

  // ---------------------------------------------------------------- the fight (host)
  begin() {
    const g = this.g, bi = DATA.bosses.findIndex((b) => b.name === 'The Hive Mind'); if (bi < 0) return;
    const more = g.net.role === 'host' ? g.net.ghosts.size : 0;
    const E = g.spawnEnemy(0, this.brainWorld(), false, bi, 1, 2.9 * 1.25 * (1 + 1.0 * more), 0, false);
    E.raidHeart = (dt) => { E.pos.copy(this.brainWorld()); E.vel.set(0, 0, 0); if (E.emerge > 0) E.emerge -= dt; };
    E.finalInv = 999; E.emerge = 4.5; E.hitR = 900; E.hitH = 1300; E.feetOffset = 650; E.radius = 900; E.half = 650;
    g.boss = E; g.bossSpawned = true; this.ph = PH.rise; this.t = 0;
    g.audio.play('S_BossRoar', 1, 0.5); g.audio.play('S_Phase', 0.9); g.hitstop = Math.max(g.hitstop || 0, 0.3);
  }
  growNode(k) {
    const g = this.g, more = g.net.role === 'host' ? g.net.ghosts.size : 0, [x, y] = PODS[k], at = this.w(x, y, 420);
    const E = g.spawnEnemy(0, at, false, -1, 1, 4.2 * (1 + 0.7 * more), 0, false); if (!E) return;
    E.hiveNode = k; E.raidHeart = () => { E.pos.copy(at); E.vel.set(0, 0, 0); if (E.emerge > 0) E.emerge = 0; }; E.emerge = 0; E.hitR = 230; E.hitH = 420; E.feetOffset = 210; E.radius = 230; E.half = 210; E.attackDamage = 0; E.noDrops = true;
    this.nodes[k] = E; this.nodeIds[k] = E.id; this.cut[k] = 0;
  }
  say(t, col = [0.85, 0.6, 1], d = 3) { this.g.banner(t, col, d); }
  tick(dt) {
    const g = this.g, time = g.time || 0; this.t += dt; if (this.ph === PH.rise && !this.brainE()) this.t = 0;   /* (NOTES 242) it does not start to rise until the fight has begun, so it rises once, not twice */
    if (this.host) this.run(dt);
    this.watch(); this.animate(dt, time);
    const E = this.brainE(); if (E) {
      E.raidImmune = !(this.ph === PH.dmg || this.ph === PH.final);
      const n = this.cut.filter((c) => c > 0).length, first = Math.min(...this.cut.filter((c) => c > 0).concat([99])), mine = this.inf && this.inf.id === this.me();
      E.raidSay = mine ? `YOU ARE INFECTED  -  STAND IN A BLOOM POOL  (${Math.ceil(this.inf.t)}s)` : this.ph === PH.rise ? 'IT WAKES' : this.ph === PH.sever ? (n ? `NODES CUT ${n} / 5  -  THE FIRST GROWS BACK IN ${Math.ceil(first)}s` : 'IMMUNE  -  CUT ALL FIVE NODES AT ONCE') : this.ph === PH.drop ? 'IT FALLS' : this.ph === PH.dmg ? 'THE BRAIN IS DOWN  -  SHOOT IT' : this.ph === PH.lift ? 'IT LIFTS  -  THE NODES GROW BACK' : this.ph === PH.final ? 'IT TEARS LOOSE  -  KILL IT' : this.ph === PH.wipe ? '' : 'IT DIES';
      E.raidClock = this.ph === PH.final ? this.finalLeft : this.ph === PH.dmg ? this.dmgLeft : this.enrage; E.raidClockCol = this.ph === PH.final ? '#ff5a3a' : this.ph === PH.dmg ? '#ffd24d' : this.enrage < 60 ? '#ff5a3a' : '#e0b8ff';
    }
    // (NOTES 298) the edge of the web holds you, like a rail: you slide along it instead of being thrown back onto an island
    const P = g.player; let [px, py] = this.loc(P.pos);
    if (!P.dead && !P.chop && !walkable(px, py, 5) && P.pos.y > -100) {
      const q = nearestWalk(px, py, 15), nx = px - q[0], ny = py - q[1], nl = Math.hypot(nx, ny) || 1;
      P.pos.x = this.c[0] + q[0]; P.pos.z = this.c[1] + q[1]; px = q[0]; py = q[1];
      const vo = (P.vel.x * nx + P.vel.z * ny) / nl; if (vo > 0) { P.vel.x -= (nx / nl) * vo; P.vel.z -= (ny / nl) * vo; }   // what was heading off the edge stops; along it keeps going
      if (G_EDGE_FX(this, P, time)) g.fx.ring(P.feet ? P.feet() : P.pos.clone(), 120, [0.75, 0.55, 1], 0.25);
    }
    // the Brain is solid: down on the middle island, or drifting in the end, it shoulders you out of its body instead of swallowing you
    if (!P.dead && this.brain && (this.ph === PH.drop || this.ph === PH.dmg || this.ph === PH.final || this.ph === PH.dead)) this.shoulder(P, dt);
    // the dark throws back whoever still ends up off the web (thrown off, or under it)
    if (!P.dead && !P.chop && !walkable(px, py, -90) && P.pos.y < 400) {
      let best = [0, 0], bd = Math.hypot(px, py); for (const [x, y] of PODS) { const d = Math.hypot(px - x, py - y); if (d < bd) { bd = d; best = [x, y]; } }
      const back = this.w(best[0] + (px - best[0]) * 0.3, best[1] + (py - best[1]) * 0.3, 140), [bx, by] = this.loc(back); if (!walkable(bx, by, 120)) back.copy(this.w(best[0], best[1], 140));
      P.pos.copy(back); P.vel.set(0, 0, 0); P.receiveDamage(P.maxHealth ? P.maxHealth * 0.25 : 40, { pos: back, who: 'The dark' }, false); g.hud.toast('The dark throws you back.', '#e0b8ff');
    }
  }
  // the Brain's body as an ellipsoid (from its own model, a little inside the frill): a player inside it is moved out to its
  // surface at their height, quickly but not in one jump
  shoulder(P, dt) {
    if (!this.bodyR) { const b = new THREE.Box3().setFromObject(this.body), sz = b.getSize(V3(0, 0, 0)); this.bodyR = [sz.x * 0.42, sz.y * 0.42, sz.z * 0.42]; this.bodyC = b.getCenter(V3(0, 0, 0)).sub(this.brain.getWorldPosition(V3(0, 0, 0))); }
    const c = this.brain.position.clone().add(this.bodyC), [rx, ry, rz] = this.bodyR;
    const dx = P.pos.x - c.x, dy = P.pos.y - c.y, dz = P.pos.z - c.z, e = (dx / rx) ** 2 + (dy / ry) ** 2 + (dz / rz) ** 2;
    if (e >= 1) return;
    const s = Math.sqrt(Math.max(0.05, 1 - (dy / ry) ** 2)), h = Math.hypot(dx / rx, dz / rz);
    let ux = dx / rx, uz = dz / rz; if (h < 1e-3) { ux = 1; uz = 0; } else { ux /= h; uz /= h; }
    const tx = c.x + ux * s * rx, tz = c.z + uz * s * rz, k = Math.min(1, dt * 14);
    P.pos.x += (tx - P.pos.x) * k; P.pos.z += (tz - P.pos.z) * k;
    const vo = P.vel.x * -ux + P.vel.z * -uz; if (vo > 0) { P.vel.x += ux * vo; P.vel.z += uz * vo; }   // no walking on into it
  }
  go(ph) { this.ph = ph; this.t = 0; const E = this.brainE(); if (E) E.finalInv = ph === PH.dmg || ph === PH.final || ph === PH.dead ? 0 : 999; }
  run(dt) {
    const g = this.g, E = this.brainE(), L = this.players(), alive = L.filter((p) => !p.dead);
    if (!E) { if (this.ph !== PH.dead && this.ph !== PH.rise) this.go(PH.dead); return; }
    if (E.dead) { if (this.ph !== PH.dead) { this.go(PH.dead); for (const N of this.nodes) if (N && !N.dead) { N.dead = true; N.remove = true; } this.inf = null; } return; }
    this.hp = E.health / E.maxHealth;
    if (this.ph !== PH.final && this.ph !== PH.wipe && this.ph !== PH.rise) { this.enrage -= dt; if (this.enrage <= 0) return this.wipe('THE HIVE TAKES YOU'); }
    const dmg = E.attackDamage;
    for (const Z of g.enemies) { if (Z.dead || Z === E || Z.hiveNode != null) continue; const [x, y] = this.loc(Z.pos); if (!walkable(x, y, -60)) { const [px, py] = PODS[Math.floor(Math.random() * 5)], a = Math.random() * TAU, r = Math.random() * (WEB.podR - 250); Z.pos.copy(this.w(px + Math.cos(a) * r, py + Math.sin(a) * r, Z.half + 20)); Z.vel.set(0, 0, 0); } }
    switch (this.ph) {
      case PH.rise: if (this.t > 4.8) { for (let k = 0; k < 5; k++) this.growNode(k); this.go(PH.sever); this.say('CUT ALL FIVE NODES AT ONCE', [0.7, 1, 0.4]); } return;
      case PH.sever: this.work(dt); this.pressure(dt, dmg, alive, 1.25); this.infection(dt, dmg, alive, 26);   // (NOTES 327) a little more pressure while you cut
        if (this.cut.every((c) => c > 0)) { this.go(PH.drop); this.say('THE BRAIN FALLS', [1, 0.85, 0.4]); g.audio.play('S_BossRoar', 1, 0.7); this.pulseT = 5; } return;
      case PH.drop: if (this.t > 1.3) { this.go(PH.dmg); g.shakeAt(this.w(0, 0), 3500); g.fx.quake(this.w(0, 0, 0), 1400); g.audio.play('S_Slam', 1, 0.6); const H = g.hazards.ring(this.w(0, 0, 0), dmg * 0.6, 900, 5200, PULSE); if (H) H.label = 'The Brain’s fall'; } return;
      case PH.dmg: this.dmgLeft = Math.max(0, WEB.dmgT - this.t); this.pressure(dt, dmg, alive, 0.7); this.infection(dt, dmg, alive, 24);   // (NOTES 327) down on the island it still lashes, raises spikes and sends adds
        this.pulseT -= dt; if (this.pulseT <= 0) { this.pulseT = 5; const H = g.hazards.marker(this.w(0, 0, 0), dmg * 1.3, 1280, 2.4, PULSE); if (H) H.label = 'The Brain’s pulse'; this.say('IT PULSES  -  STEP BACK ONTO A BRIDGE', [1, 0.5, 0.8], 2.2); }
        if (this.hp < WEB.finalAt) { this.go(PH.final); this.finalLeft = WEB.finalT; this.driftT = 2; this.say('FINAL STAND', [1, 0.3, 0.2], 3.5); g.audio.play('S_BossRoar', 1, 0.5); for (const N of this.nodes) if (N && !N.dead) { N.dead = true; N.remove = true; } return; }
        if (this.t > WEB.dmgT) { this.go(PH.lift); this.cycle++; this.say('IT LIFTS', [0.85, 0.6, 1], 2.4); this.blooms = this.pickBlooms(); } return;
      case PH.lift: this.adds(dt, 0.6); if (this.t > 3) { for (let k = 0; k < 5; k++) { if (this.nodes[k] && !this.nodes[k].dead) continue; this.growNode(k); } this.cut = [0, 0, 0, 0, 0]; this.go(PH.sever); } return;
      case PH.final: this.finalLeft = Math.max(0, WEB.finalT - this.t); this.driftT -= dt; if (this.driftT <= 0) { this.driftT = 6; this.drift = (this.drift + 2) % 5; }
        this.pressure(dt, dmg, alive, 1.8); this.infection(dt, dmg, alive, 15); if (this.finalLeft <= 0) this.wipe('IT WILL NOT DIE'); return;
      case PH.wipe: if (this.t > 4 && alive.length) this.wipe('THE HIVE TAKES YOU');   // (NOTES 322) anyone who lived through it (in the air, out of reach, or not hurt) gets it again, so it always ends
        return;
      default:
    }
  }
  // the work: a Node that dies is cut for a while, then grows back; all five cut at once is what it takes
  work(dt) {
    const g = this.g, T = this.regrowT();
    for (let k = 0; k < 5; k++) { let N = this.nodes[k];
      if (N && !N.dead && !g.enemies.includes(N)) { this.nodes[k] = N = null; }   // (NOTES 322) gone from the fight without dying
      if (!N && this.cut[k] <= 0) { this.growNode(k); continue; }   // missing and not cut: it grows back, or the fight could never go on
      if (N && N.dead && this.cut[k] <= 0) { this.cut[k] = T; this.nodes[k] = null; const n = this.cut.filter((c) => c > 0).length; g.audio.playAt('S_Explosion', this.w(...PODS[k]), 0.7, 0.8); g.fx.flash(this.w(PODS[k][0], PODS[k][1], 440), [0.7, 1, 0.4], 800, 0.4, true); if (n < 5) this.say(`A NODE IS CUT  ${n} / 5`, [0.7, 1, 0.4], 1.6); }
      else if (this.cut[k] > 0) { this.cut[k] -= dt; if (this.cut[k] <= 0 && !this.cut.every((c) => c > 0)) { this.cut[k] = 0; this.growNode(k); g.hud.toast('A node has grown back.', '#c8ff9a'); } } }
  }
  pickBlooms() { const a = Math.floor(Math.random() * 5); return [a, (a + 2 + Math.floor(Math.random() * 2)) % 5]; }
  // its moves while it hangs: a tendril lashed along the bridge to whoever it picks, spikes under a whole island, and adds
  pressure(dt, dmg, alive, k) {
    const g = this.g; if (!alive.length) return;
    this.lashT -= dt * k; this.spikeT -= dt * k; this.adds(dt, k);
    if (this.lashT <= 0) {
      this.lashT = Math.max(2.6, 5 - this.cycle * 0.7);
      const P = alive[Math.floor(Math.random() * alive.length)], [px, py] = this.loc(P.pos), from = this.ph === PH.final ? [this.bpos.x, this.bpos.z] : [0, 0], d = Math.hypot(px - from[0], py - from[1]) || 1, ux = (px - from[0]) / d, uy = (py - from[1]) / d, len = Math.min(4600, d + 900);
      for (let i = 0, s = 500; s < len; s += 300, i++) { const x = from[0] + ux * s, y = from[1] + uy * s; if (!walkable(x, y, -40)) continue; const H = g.hazards.marker(this.w(x, y, 0), dmg * 1.2, 300, 1.15 + i * 0.07, LASH); if (H) H.label = 'The Hive’s tendril'; }
      g.audio.play('S_SwingBig', 0.7, 0.6);
    }
    if (this.spikeT <= 0) {
      this.spikeT = Math.max(7, 12 - this.cycle * 1.5);
      const P = alive[Math.floor(Math.random() * alive.length)], [px, py] = this.loc(P.pos); let k2 = -1, bd = 1e9; PODS.forEach(([x, y], i) => { const dd = Math.hypot(px - x, py - y); if (dd < bd) { bd = dd; k2 = i; } });
      const at = bd < Math.hypot(px, py) ? PODS[k2] : [0, 0], r = at[0] || at[1] ? WEB.podR - 60 : 1100;
      const H = g.hazards.marker(this.w(at[0], at[1], 0), dmg * 1.5, r, 2.5, SPIKE); if (H) H.label = 'The Hive’s spikes'; this.say('SPIKES RISE  -  GET OFF THAT ISLAND', [0.7, 1, 0.4], 2);
    }
  }
  adds(dt, k) {
    const g = this.g, D = this.D; this.addT -= dt * k; if (this.addT > 0) return; this.addT = 7;
    const more = g.net.role === 'host' ? g.net.ghosts.size : 0, cap = 9 + more * 4, live = g.enemies.filter((Z) => !Z.dead && !Z.isBoss && Z.hiveNode == null).length; if (live >= cap) return;
    const R = D.roster || { f: [0], o: [] }, pool = R.f.concat(R.o);
    for (let i = 0; i < 2 + more; i++) { const [x, y] = PODS[Math.floor(Math.random() * 5)], a = Math.random() * TAU, r = 300 + Math.random() * 450, at = this.w(x + Math.cos(a) * r, y + Math.sin(a) * r, 90); const Z = g.spawnEnemy(pool[Math.floor(Math.random() * pool.length)] || 0, at, false, -1, 1, 1, 0, false); if (Z) { Z.emerge = 1.2; g.fx.dust(at, lin(0.4, 0.2, 0.45), 90); } }
  }
  // the Infection: one player carries it on a fuse. A Bloom pool takes it off; if the fuse runs out it bursts on them.
  infection(dt, dmg, alive, every) {
    const g = this.g;
    if (!this.inf) { this.infT -= dt; if (this.infT <= 0 && alive.length) { this.infT = every; const P = alive[Math.floor(Math.random() * alive.length)]; this.inf = { id: P.id, t: 15 }; this.say('THE INFECTION TAKES HOLD', [0.6, 1, 0.3], 2); g.audio.play('S_Phase', 0.6, 1.4); } return; }
    const I = this.inf, P = this.who(I.id); if (!P || P.dead) { this.inf = null; return; }
    I.t -= dt; const [px, py] = this.loc(P.pos);
    for (const k of this.blooms) { if (k < 0) continue; const [x, y] = this.poolAt(k); if (Math.hypot(px - x, py - y) < 330) { this.inf = null; g.audio.playAt('S_Revive', P.pos, 0.7, 1.2); g.fx.flash(P.pos.clone().add(V3(0, 80, 0)), [0.4, 0.9, 1], 500, 0.4, true); g.hud.toast('The bloom takes the infection.', '#9ae8ff'); return; } }
    if (I.t <= 0) { const at = P.pos.clone(); at.y = 0; const H = g.hazards.marker(at, dmg * 2.2, 520, 0.35, BURST); if (H) H.label = 'The Infection'; this.inf = null;
      const R = this.D.roster || { f: [0], o: [] }, pool = R.f.concat(R.o); for (let i = 0; i < 3; i++) { const a = (i / 3) * TAU, q = at.clone().add(V3(Math.cos(a) * 260, 90, Math.sin(a) * 260)), [qx, qy] = this.loc(q); if (!walkable(qx, qy)) continue; const Z = g.spawnEnemy(pool[Math.floor(Math.random() * pool.length)] || 0, q, false, -1, 1, 1, 0, false); if (Z) Z.emerge = 0.8; } }
  }
  wipe(text) {
    const g = this.g; this.go(PH.wipe); this.say(text, [1, 0.25, 0.2], 4);
    g.hazards.marker(this.w(0, 0, 0), 1e6, WEB.R0 + 300, 3, PULSE); for (const [x, y] of PODS) g.hazards.marker(this.w(x, y, 0), 1e6, WEB.podR + 500, 3, PULSE); for (const [x, y] of PODS) g.hazards.marker(this.w(x * 0.5, y * 0.5, 0), 1e6, 900, 3, PULSE);
    g.hazards.marker(this.w(0, PODS[0][1] + 1500, 0), 1e6, 1400, 3, PULSE);
  }
  // ---------------------------------------------------------------- what the guests need to know
  state() { return [this.ph, Math.round(this.t * 10) / 10, this.cut.map((c) => Math.round(c * 10) / 10), this.inf ? [this.inf.id, Math.round(this.inf.t * 10) / 10] : 0, this.blooms, Math.round(this.enrage), Math.round((this.dmgLeft || 0) * 10) / 10, Math.round((this.finalLeft || 0) * 10) / 10, this.nodeIds, this.drift]; }
  sync(d) {
    if (!Array.isArray(d)) return;
    const ph = d[0] | 0; if (ph !== this.ph) { this.ph = ph; this.t = +d[1] || 0; }
    if (Array.isArray(d[2])) this.cut = d[2].slice(0, 5).map((c) => +c || 0);
    this.inf = Array.isArray(d[3]) ? { id: String(d[3][0]), t: +d[3][1] || 0 } : null;
    if (Array.isArray(d[4])) this.blooms = d[4].slice(0, 2).map((k) => k | 0);
    this.enrage = +d[5] || 0; this.dmgLeft = +d[6] || 0; this.finalLeft = +d[7] || 0; this.drift = d[9] | 0;
    const ids = Array.isArray(d[8]) ? d[8] : []; for (const Z of this.g.enemies) { const k = ids.indexOf(Z.id); if (k >= 0 && !Z.dead) Z.hiveNode = k; }
  }
}
