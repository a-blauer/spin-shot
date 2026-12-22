// The Hive Mind (NOTES 379): a brain of folded fungus the size of a barn, hung over the middle of the Root Web by five cords, one to a
// node on each island.
//   - Break a node and its cord snaps: the brain drops a little and one of its arms of light goes out. Break all five and it falls
//     onto the middle island, open.
//   - Its arms of light turn over the islands, one for every cord it has left: jump them. It smashes tendrils down along the
//     bridges, drives spikes up through an island, and shakes its own slime over you.
//   - Under a third of its life it tears loose and throws itself at you, island to island; each time it lands it is stuck a while.
// beh.js has what the four Behemoths share.
import * as THREE from 'three';
import { loadRig, Rigged } from './rigged.js';
import { DATA } from './data.js';
import { wob } from './propkit.js';
import { toonMaterial } from './render.js';
import { geoMesh as mesh } from './raid.js';
import { Fight, Sac, Feeler, glowMat, V3, TAU, clamp, rnd, ss, eout, ein, seg, lerp, YEL } from './beh.js';

// the layout, in the arena's own frame (x east, y north, z up). Pod 0 is the north one, where the causeway comes in.
export const WEB = { R0: 1500, podAt: 3500, podR: 950, bridge: 300, ring: 250, cause: 450, hang: 1750, low: 430 };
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

const PH = { rise: 0, fight: 1, fall: 2, down: 3, up: 4, loose: 5, dead: 6 }, DOWN = 13, GAP = [2.4, 1.8, 1.7];
const SPIKEG = (() => { const g = new THREE.ConeGeometry(1, 1, 7); g.translate(0, 0.5, 0); g.userData.keep = true; return g; })();
export class Hive extends Fight {
  constructor(g, D) { super(g, D); this.dieT = 5; this.cut = [0, 0, 0, 0, 0]; this.at = V3(0, WEB.hang + 3000, 0); this.want = V3(0, WEB.hang + 3000, 0); this.hz = 0.5; this.spin = 0; this.stuck = 0; this.rainAs = { name: 'Slime', col: [0.95, 0.5, 0.85], hex: 0xd07ab0 }; this.build(); }
  bossIdx() { return DATA.bosses.findIndex((b) => b.name === 'The Hive Mind'); }
  bossE() { const g = this.g, is = (B) => B && B.boss && B.boss.name === 'The Hive Mind'; if (is(g.boss)) return g.boss; const B = g.enemies.find((E) => is(E) && !E.dead); if (B) g.boss = B; return B || null; }   // (NOTES 322)
  open() { return this.ph === PH.down || (this.ph === PH.loose && this.stuck > 0); }
  live() { return this.cut.filter((c) => !c).length; }

  build() {
    const S = this.root;
    const B = (this.brain = new THREE.Group()); S.add(B); this.body = new THREE.Group(); B.add(this.body); this.body.add(brainMesh());
    this.eyes = [[-470, 60, 1], [0, 190, 1.25], [470, 60, 1]].map(([x, z, s]) => { const y = Math.sqrt(Math.max(0.05, 1 - (x / 1250) ** 2 - (z / 760) ** 2)) * 1050, m = new THREE.Group(), ball = new THREE.Mesh(new THREE.SphereGeometry(112 * s, 24, 16), toonMaterial({ rim: true })); ball.material.uniforms.uColor.value.setHex(0xf6efd8); const cap = (r, a, mt) => { const g = new THREE.SphereGeometry(112 * s * r, 24, 8, 0, TAU, 0, a); g.rotateX(Math.PI / 2); return new THREE.Mesh(g, mt); }; const iris = cap(1.02, 0.66, new THREE.MeshBasicMaterial({ color: 0x9ae048 })); m.add(ball, iris, cap(1.035, 0.33, new THREE.MeshBasicMaterial({ color: 0x14060c })), new THREE.Mesh(new THREE.SphereGeometry(14 * s, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff }))); m.children[3].position.set(-34 * s, 40 * s, 102 * s); m.iris = iris; m.position.set(x, z, y + 30); this.body.add(m); return m; });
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
    // the nodes: a living one and a stump at each island, its gold heart (what you shoot), and the cord from it to the brain
    const nm = nodeMesh().geometry, sm = stumpMesh().geometry, mat = nodeMesh().material;
    this.pods = PODS.map(([x, y], k) => { const G = new THREE.Group(); G.position.copy(this.w(x, y, 0)); S.add(G); const live = new THREE.Mesh(nm, mat), stump = new THREE.Mesh(sm, mat); G.add(live, stump);
      const cord = new Feeler(S, { r0: 46, r1: 60, skin: 0x8a4a68, belly: 0xb86a8c, dark: 0x4a2238, tip: 0x8a4a68, club: 40 }); cord.club.visible = false;
      return { G, live, stump, cord, k, grow: 1, snap: 9 }; });
    this.sacs = PODS.map(([x, y], k) => new Sac(this, k, { at: () => this.w(x, y, 445), r: 235, hp: 5.6, skin: 0x6a2a4a }));
    // its arms of light: one a cord, turning over the islands at the height of a knee
    this.arms = PODS.map(() => { const G = new THREE.Group(); G.position.copy(this.w(0, 0, 46)); const a = new THREE.Mesh(new THREE.CylinderGeometry(24, 24, 1, 10, 1, true), glowMat([1, 0.85, 0.3], 1)), b = new THREE.Mesh(new THREE.CylinderGeometry(70, 70, 1, 12, 1, true), glowMat([1, 0.7, 0.1], 0.3)), h = new THREE.Mesh(new THREE.CylinderGeometry(20, 20, 1, 8, 1, true), glowMat([1, 0.85, 0.3], 0.55)); for (const m of [a, b]) { m.rotation.z = Math.PI / 2; m.position.x = 2300; m.scale.y = 4200; G.add(m); } h.userData.h = 1; S.add(h); G.visible = h.visible = false; S.add(G); return { G, a, b, h }; });
    this.limbs = [0, 1, 2].map(() => new Feeler(S, { r0: 190, r1: 62, skin: 0x8a4a68, belly: 0xc48aa4, dark: 0x5a2a44, tip: 0xe6d6c8, club: 130 }));
    // the dark between the islands: a slow mist of spores turning over it
    const cv = document.createElement('canvas'); cv.width = cv.height = 256; const q = cv.getContext('2d');
    for (let i = 0; i < 70; i++) { const a = Math.random() * TAU, r = 20 + Math.random() * 108, x = 128 + Math.cos(a) * r, y = 128 + Math.sin(a) * r, g2 = q.createRadialGradient(x, y, 0, x, y, 8 + Math.random() * 24); g2.addColorStop(0, 'rgba(190,110,230,0.2)'); g2.addColorStop(1, 'rgba(190,110,230,0)'); q.fillStyle = g2; q.fillRect(0, 0, 256, 256); }
    const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.NoColorSpace;
    this.mist = new THREE.Mesh(new THREE.PlaneGeometry(14000, 14000), new THREE.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); this.mist.rotation.x = -Math.PI / 2; this.mist.position.copy(this.w(0, 0, -40)); S.add(this.mist);
    this.pose(0.016, 0);
  }
  // the bones: the body, then each tendril's root (the group the fight already swings) and two more joints down it that
  // follow a beat behind, so a swing travels down the tendril like a whip
  rigPose(time) {
    const Rg = this.rig; if (!Rg) return; this.brain.updateMatrixWorld(true);
    const L = this._rm || (this._rm = Array.from({ length: 25 }, () => new THREE.Matrix4())), T = this._rt || (this._rt = new THREE.Matrix4()), Q = this._rq || (this._rq = new THREE.Matrix4()), E = this._re || (this._re = new THREE.Euler());
    const down = this.ph === PH.down || this.ph === PH.fall, amp = down ? 0.42 : 0.2;
    L[0].copy(this.body.matrixWorld);
    this.tendrils.forEach((G, k) => { const len = this.tenL[k] / 3, o = 1 + k * 3; G.updateMatrix(); L[o].multiplyMatrices(this.body.matrixWorld, G.matrix);   /* the tendrils ride the body (its turn, its breathing, its fall), so their roots do not tear */
      for (let j = 1; j < 3; j++) { const t = time - j * 0.32; E.set(Math.sin(t * 1.1 + k * 0.9) * amp, 0, Math.cos(t * 0.9 + k * 1.3) * amp); T.makeTranslation(0, -len, 0); Q.makeRotationFromEuler(E); L[o + j].copy(L[o + j - 1]).multiply(T).multiply(Q); } });
    Rg.pose(L);
  }
  brainWorld() { return this.w(this.at.x, this.at.z, this.at.y); }
  // It is as heavy as a house on a rope: it swings toward where it means to be, tilts into the swing, and the whole of it wobbles after a knock.
  pose(dt, time) {
    const px = this.at.x, pz = this.at.z, W = this.want, hz = this.hz; this.at.set(this.sp('bx', W.x, hz, dt, 0.6), this.sp('by', W.y, hz, dt, this.damp || 0.6), this.sp('bz', W.z, hz, dt, 0.6)); const vx = (this.at.x - px) / Math.max(dt, 1e-3), vz = (this.at.z - pz) / Math.max(dt, 1e-3), down = this.ph === PH.down || this.stuck > 0, bob = down ? 0 : Math.sin(time * 0.9) * 34;
    this.brain.position.copy(this.w(this.at.x, this.at.z, this.at.y + bob)); const open = this.open(), jig = this.sp('jig', 0, 2.6, dt, 0.14), p = 1 + Math.sin(time * (open ? 7 : 2.1)) * (open ? 0.03 : 0.016) + jig;
    // which way it hangs: down toward the side whose cords are gone
    let tx = 0, tz = 0; if (this.ph === PH.fight) PODS.forEach(([x, y], k) => { if (this.cut[k]) { tx -= x / 3500 * 0.09; tz -= y / 3500 * 0.09; } });
    const lk = this.look || this.g.player.pos, wy = Math.atan2(lk.x - this.brain.position.x, lk.z - this.brain.position.z), cy = this.spr.yaw ? this.spr.yaw.x : 0, dy = Math.atan2(Math.sin(wy - cy), Math.cos(wy - cy)); const yaw = this.sp('yaw', cy + dy, 0.35, dt, 1);
    this.body.scale.set(2 - p, p, 2 - p); this.body.rotation.set(0, yaw, 0); this.brain.rotation.set(this.sp('tz', clamp(vz / 5200, -0.5, 0.5) - tz + (this.ph === PH.dead ? 0.35 : 0) + Math.sin(time * 0.5) * 0.03, 0.8, dt, 0.5), 0, this.sp('tx', clamp(-vx / 5200, -0.5, 0.5) + tx + Math.sin(time * 0.37) * 0.03, 0.8, dt, 0.5));
    const hot = this.sp('hot', this.mv.length || this.ph === PH.loose ? 1 : 0, 1.5, dt, 1); for (let i = 0; i < 3; i++) { const m = this.eyes[i], s = open ? 1.22 + Math.sin(time * 9 + i) * 0.08 : 1 + hot * 0.1; m.scale.set(s, s * (Math.sin(time * 0.8 + i * 0.1) > 0.985 ? 0.08 : 1), s); const q = m.worldToLocal((this.look || this.g.player.pos).clone()).multiply(m.scale); q.applyQuaternion(m.quaternion); m.rotation.set(clamp(Math.atan2(-q.y, Math.hypot(q.x, q.z)), -0.5, 0.5), clamp(Math.atan2(q.x, q.z), -0.6, 0.6), 0, 'YXZ'); if (open) m.iris.material.color.setRGB(1, 0.72, 0.1); else m.iris.material.color.setRGB(0.6 + hot * 0.4, 0.88 - hot * 0.72, 0.28 - hot * 0.22); }
    this.glowIn.material.color.setRGB(open ? 1 : 0.5, open ? 0.75 : 0.9, open ? 0.2 : 0.3); this.glowIn.material.opacity = open ? 0.06 + Math.sin(time * 7) * 0.02 : 0.012;
    this.tendrils.forEach((G, k) => { G.rotation.set(Math.sin(time * 1.1 + k * 0.9) * (down ? 0.5 : 0.16) + (down ? 0.9 : 0), 0, Math.cos(time * 0.9 + k * 1.3) * (down ? 0.4 : 0.16)); G.rotation.y = this.tenRy ? this.tenRy[k] : (k / 8) * TAU; });
    this.rigPose(time);
    const taut = this.ph === PH.fight || this.ph === PH.rise || this.ph === PH.up, bw = this.brain.position;
    for (const T of this.tendons) { T.m.visible = taut; if (!taut) continue; const a = V3(bw.x + T.x, bw.y + 760, bw.z + T.y), b = V3(this.c[0] + T.x * 2.2, bw.y + 6000, this.c[1] + T.y * 2.2), d = b.clone().sub(a); T.m.position.copy(a).addScaledVector(d, 0.5); T.m.scale.set(1, d.length(), 1); T.m.quaternion.setFromUnitVectors(V3(0, 1, 0), d.normalize()); }
  }
  animate(dt, time) {
    this.stuck = Math.max(0, this.stuck - dt); const n = this.live(), W = this.want;
    if (this.ph === PH.rise) { W.set(0, WEB.hang + 3000 * (1 - eout(seg(this.t, 0.4, 4.4), 2.4)), 0); this.hz = 1.2; }
    else if (this.ph === PH.fight) { W.set(0, WEB.hang - (5 - n) * 150, 0); this.hz = 0.55; this.damp = 0.35; }
    else if (this.ph === PH.fall) { const u = ein(seg(this.t, 0.55, 1.35), 2.2); W.set(0, lerp(WEB.hang - 750, WEB.low, u) + (this.t < 0.55 ? 160 : 0), 0); this.hz = this.t < 0.55 ? 0.8 : 6; this.damp = 1; }
    else if (this.ph === PH.down) { W.set(0, WEB.low, 0); this.hz = 3; this.damp = 1; }
    else if (this.ph === PH.up) { W.set(0, WEB.low + (WEB.hang - WEB.low) * ss(seg(this.t, 0.3, 2.4)), 0); this.hz = 1.2; this.damp = 0.7; }
    else if (this.ph === PH.dead) { W.set(this.at.x, 240 - ein(seg(this.t, 2.6, 5.4), 2) * 1500, this.at.z); this.hz = 1.4; this.damp = 1; if (Math.random() < dt * 10 && this.t < 4) { const p = this.brain.position.clone().add(V3(rnd(-900, 900), rnd(-300, 700), rnd(-900, 900))); this.g.fx.explosion(p, rnd(250, 420), [1, 0.6, 0.85]); this.g.audio.playAt('S_Explosion', p, 0.5, rnd(0.8, 1.2)); } }
    if (!this.mv.length) this.look = null;
    this.pose(dt, time); const bw = this.brain.position;
    for (const N of this.pods) { const alive = !this.cut[N.k] && this.ph !== PH.loose && this.ph !== PH.dead && this.ph !== PH.rise, S = this.sacs[N.k]; N.grow += ((alive ? 1 : 0) - N.grow) * Math.min(1, dt * (alive ? 2.2 : 9)); S.open = true;
      N.live.visible = N.grow > 0.04; N.live.scale.setScalar(Math.max(0.05, N.grow) * (1 + Math.sin(time * 3 + N.k) * 0.02)); N.stump.visible = N.grow < 0.6; N.snap = alive ? 0 : N.snap + dt;
      const a = N.G.position.clone().add(V3(0, 760, 0)), dir = V3(PODS[N.k][0], 0, PODS[N.k][1]).normalize(), b = bw.clone().addScaledVector(dir, 760).add(V3(0, -260, 0)); N.cord.m.visible = (alive && N.grow > 0.5) || (N.snap < 0.9 && this.ph !== PH.rise);
      if (N.cord.m.visible) { if (alive) { const sag = 160 + Math.sin(time * 1.3 + N.k) * 40, m1 = a.clone().lerp(b, 0.33).add(V3(0, -sag, 0)), m2 = a.clone().lerp(b, 0.66).add(V3(0, -sag, 0)); N.cord.set(a, m1, m2, b); if (Math.random() < dt * 7) { const u = Math.random(); this.g.fx.add({ pos: a.clone().lerp(b, u).add(V3(0, -sag * 3 * u * (1 - u), 0)), vel: b.clone().sub(a).normalize().multiplyScalar(900), life: 0.5, size0: 60, size1: 14, c0: [1, 0.78, 0.25, 1], c1: [1, 0.5, 0.1, 0], fadeOut: 0.4, tex: 'FX_Spark', kind: 'add', glow: 2 }); } }
        else { const u = eout(N.snap / 0.9, 2), w = Math.sin(N.snap * 22) * 260 * (1 - u), e = a.clone().lerp(b, u * 0.85).add(V3(w, -200 * u, w)); N.cord.set(b, b.clone().lerp(e, 0.4).add(V3(-w, -300 * u, w)), b.clone().lerp(e, 0.7).add(V3(w, -500 * u, 0)), e); } } }
    if (!this.has('m_arms')) for (const A of this.arms) A.G.visible = A.h.visible = false; if (!this.has('m_lash')) for (const L of this.limbs) L.show(false);
    this.mist.rotation.z += dt * 0.02;
    const me = this.g.player; if (Math.random() < dt * 30) { const a = Math.random() * TAU, r = 300 + Math.random() * 2400; this.g.fx.add({ pos: me.pos.clone().add(V3(Math.cos(a) * r, 200 + Math.random() * 1200, Math.sin(a) * r)), vel: V3(20 - Math.random() * 40, 30 + Math.random() * 40, 20), life: 5, size0: 7, size1: 5, c0: [0.8, 0.6, 1, 0.7], c1: [0.6, 0.4, 0.9, 0], fadeOut: 0.5, tex: 'FX_Spark', kind: 'add', glow: 1 }); }
  }

  // ---------------------------------------------------------------- its moves
  // arms of light from under it, out over the islands, turning. p: where they start, which way and how fast, how long
  m_arms0(M) { const [a0] = M.p, L = this.cut.map((c, i) => (c ? -1 : i)).filter((i) => i >= 0); M.d.L = L; M.d.mk = L.map((i) => { const a = a0 + i * TAU / 5; return this.lane(Math.cos(a) * 250, Math.sin(a) * 250, Math.cos(a) * 4450, Math.sin(a) * 4450, 60, 1.5, { col: YEL }); }); this.hint('jump', 'YELLOW  -  JUMP IT', 3.5, 2); this.g.audio.play('S_Phase', 0.7, 0.7); }
  m_arms(M, dt) {
    const [a0, om, dur] = M.p, t = M.t, s = t - 1.5; if (s < 0) return; const k = Math.min(1, s / 0.4) * clamp((dur - s) / 0.4, 0, 1), sp = om * (s < 1.2 ? s * s / 2.4 : s - 0.6), Q = this.my(), r = Math.hypot(Q.x, Q.y), pa = Math.atan2(Q.y, Q.x), bw = this.brain.position; if (this.on(M, 1.5)) this.g.audio.play('S_Flame', 0.9, 1.3);
    this.arms.forEach((A, i) => { const on = M.d.L.includes(i) && !this.cut[i] && k > 0.01; A.G.visible = A.h.visible = on; if (!on) return; const a = a0 + i * TAU / 5 + sp, w = k * (1 + Math.sin(t * 37 + i) * 0.12); A.G.rotation.y = -a; A.a.scale.set(w, 4200 * k, w); A.b.scale.set(w, 4200 * k, w); A.a.position.x = A.b.position.x = 220 + 2100 * k; const f = this.w(Math.cos(a) * 240, Math.sin(a) * 240, 46), b = bw.clone().add(V3(Math.cos(a) * 200, -420, Math.sin(a) * 200)), d = f.clone().sub(b); A.h.position.copy(b).addScaledVector(d, 0.5); A.h.scale.set(w, d.length(), w); A.h.quaternion.setFromUnitVectors(V3(0, 1, 0), d.normalize());
      if (r > 260 && r < 4450) { const df = Math.atan2(Math.sin(a - pa), Math.cos(a - pa)), q = -df * Math.sign(om); if (q > 0 && q < 1) this.bar = Math.min(this.bar, q / Math.abs(om)); const was = M.d['w' + i]; M.d['w' + i] = df; if (k > 0.8 && was !== undefined && Math.abs(df) < 0.5 && (Math.sign(was) !== Math.sign(df) || Math.abs(df) * r < 48) && Q.feet < 78 && Q.feet > -150 && t > (M.d.next || 0)) { M.d.next = t + 0.8; this.hurt(0.55, 'An arm of light', Q.x - Math.cos(pa + Math.PI / 2) * om * 200, Q.y - Math.sin(pa + Math.PI / 2) * om * 200, 420); } }
      if (Math.random() < dt * 24) { const rr = rnd(300, 4300); if (walkable(Math.cos(a) * rr, Math.sin(a) * rr)) this.g.fx.add({ pos: this.w(Math.cos(a) * rr, Math.sin(a) * rr, 30), vel: V3(rnd(-80, 80), rnd(120, 420), rnd(-80, 80)), life: 0.5, size0: 34, size1: 6, c0: [1, 0.9, 0.5, 1], c1: [1, 0.5, 0.1, 0], fadeOut: 0.3, tex: 'FX_Spark', kind: 'add', glow: 2 }); } });
    if (s > dur) M.done = true;
  }
  // a tendril thrown up high and brought down the length of a line. p: x, y (where its club lands), which limb
  m_lash0(M) { const [x, y] = M.p, [ox, oy] = this.root0(), d = Math.hypot(x - ox, y - oy) || 1; M.d.o = [ox, oy]; M.d.u = [(x - ox) / d, (y - oy) / d]; M.d.mk = this.lane(ox + M.d.u[0] * 420, oy + M.d.u[1] * 420, x + M.d.u[0] * 160, y + M.d.u[1] * 160, 215, 1.15); this.g.audio.play('S_SwingBig', 0.8, 0.5); }
  root0() { return [Math.round(this.at.x), Math.round(this.at.z)]; }
  m_lash(M) {
    const [x, y, i] = M.p, t = M.t, F = this.limbs[i], [ux, uy] = M.d.u, b = this.brain.position.clone().add(V3(ux * 620, -260, uy * 620)), end = this.w(x, y, 60), [ox, oy] = M.d.o, mid = this.w(lerp(ox, x, 0.45), lerp(oy, y, 0.45), 40); F.show(true); this.look = end; const H = Math.max(b.y, 900);
    // wound up: a high question mark over the brain; struck: flat along the floor
    const up1 = b.clone().add(V3(ux * 500, H * 0.7, uy * 500)), up2 = b.clone().add(V3(-ux * 300, H * 1.5, -uy * 300)), up3 = b.clone().add(V3(-ux * 900, H * 0.9 + Math.sin(t * 9) * 40, -uy * 900)), dn1 = this.w(lerp(ox, x, 0.2), lerp(oy, y, 0.2), 520), hang = [b.clone().add(V3(ux * 150, -300, uy * 150)), b.clone().add(V3(ux * 200, -560, uy * 200)), b.clone().add(V3(ux * 260, -760, uy * 260))];
    const mix = (A, B, u) => A.map((p, k) => p.clone().lerp(B[k], u)); let P; const U = [up1, up2, up3], D2 = [dn1, mid, end];
    if (t < 0.75) P = mix(hang, U, eout(t / 0.75, 2.5)); else if (t < 0.97) P = U.map((p) => p.clone().add(V3(-ux * 160 * (t - 0.75) / 0.22, 60, -uy * 160 * (t - 0.75) / 0.22)));
    else if (t < 1.15) { const u = (t - 0.97) / 0.18; P = [U[0].clone().lerp(D2[0], ein(u, 1.4)), U[1].clone().lerp(D2[1], ein(u, 2)), U[2].clone().lerp(D2[2], ein(u, 3)).add(V3(0, (1 - u) * u * 1500, 0))]; } else if (t < 1.9) { const w = Math.sin((t - 1.15) * 30) * 40 * Math.exp(-(t - 1.15) * 5); P = D2.map((p) => p.clone().add(V3(0, Math.abs(w), 0))); } else P = mix(D2, hang, ss((t - 1.9) / 0.7));
    F.set(b, ...P);
    if (this.on(M, 1.15)) { const L = Math.hypot(x - ox, y - oy); for (let s = 600; s < L; s += 520) this.g.fx.dust(this.w(ox + ux * s, oy + uy * s, 10), [0.5, 0.35, 0.5], 190); this.thud(x, y, 330, [0.5, 0.36, 0.5], 0.8); this.hitLane(ox + ux * 420, oy + uy * 420, x, y, 215, 1.05, 'The Hive’s tendril', 800); if (this.act > 1) this.wave(x, y, 0.4, 1100, 1100, 'The Hive’s tendril'); }
    if (t > 2.6) { F.show(false); M.done = true; }
  }
  // spikes up through the whole of an island. p: which one
  m_spike0(M) { const [x, y] = PODS[M.p[0]]; M.d.mk = this.disc(x, y, WEB.podR - 30, 1.9); this.loud('S_Groan1', x, y, 1.2, 0.35); this.look = this.w(x, y); }
  m_spike(M) {
    const [x, y] = PODS[M.p[0]], t = M.t; if (t < 1.9) { if (Math.random() < 0.4) { const a = Math.random() * TAU, r = Math.random() * 850; this.g.fx.dust(this.w(x + Math.cos(a) * r, y + Math.sin(a) * r, 8), [0.5, 0.36, 0.5], 60); } return; }
    if (!M.d.G) { const G = (M.d.G = new THREE.Group()), mt = toonMaterial({ rim: true }); mt.uniforms.uColor.value.setHex(0xe6d6c8); G.position.copy(this.w(x, y, 0)); for (let k = 0; k < 46; k++) { const r = 880 * Math.sqrt((k + 0.5) / 46), a = k * 2.399, m = new THREE.Mesh(SPIKEG, mt); m.position.set(Math.cos(a) * r, 0, Math.sin(a) * r); m.rotation.set(rnd(-0.25, 0.25), 0, rnd(-0.25, 0.25)); m.scale.set(rnd(34, 56), rnd(260, 520), rnd(34, 56)); m.userData.h = m.scale.y; G.add(m); } this.bit(1.5, G, (b) => { const k = b.t < 0.09 ? b.t / 0.09 : b.t < 0.9 ? 1 : 1 - ein((b.t - 0.9) / 0.6, 2); for (const m of G.children) m.scale.y = Math.max(1, m.userData.h * k); }); this.thud(x, y, 760, [0.5, 0.36, 0.5], 1); this.hitDisc(x, y, WEB.podR - 30, 1.15, 'The Hive’s spikes', 500, 330); if (this.g.player.grounded === false) { /* over them already */ } }
    if (t > 2.1) M.done = true;
  }
  rainFrom() { return this.brain.position.clone().add(V3(rnd(-900, 900), 500, rnd(-900, 900))); }
  m_rain(M) { if (Math.sin(M.t * 22) > 0.9 && this.spr.jig) this.spr.jig.v += 0.12; super.m_rain(M); }
  m_scream0() { this.roar(1.2, 0.6); this.g.audio.play('S_Phase', 1); this.g.hitstop = Math.max(this.g.hitstop || 0, 0.12); if (this.spr.jig) this.spr.jig.v += 1.2; }
  m_scream(M) { const m = this.brain.position; if (this.on(M, 0.2) || this.on(M, 0.8) || this.on(M, 1.4)) { this.g.fx.add({ pos: m.clone(), life: 0.7, size0: 500, size1: 7000, c0: [1, 0.5, 0.85, 0.5], c1: [0.6, 0.3, 0.9, 0], fadeOut: 0.6, tex: 'FX_Ring', kind: 'add', glow: 1.5 }); this.g.shakeAt(this.g.player.pos, 400); if (this.spr.jig) this.spr.jig.v += 0.9; } if (M.t > 2.2) M.done = true; }
  // torn loose: up over you, a breath, and down with all its weight. p: x, y
  m_crash0(M) { const [x, y] = M.p; M.d.mk = this.disc(x, y, 1120, 1.75); this.roar(0.7, 0.9); this.stuck = 0; }
  m_crash(M) {
    const [x, y] = M.p, t = M.t, W = this.want; this.look = this.w(x, y); this.damp = 0.75;
    if (t < 1.45) { W.set(x, 1500 + 260 * seg(t, 1, 1.45), y); this.hz = 0.85; } else if (t < 1.75) { W.set(x, 380, y); this.hz = 3.4; this.damp = 1; } else { W.set(x, 380, y); this.hz = 4; this.damp = 1; }
    if (this.on(M, 1.75)) { this.at.y = 380; if (this.spr.by) { this.spr.by.x = 380; this.spr.by.v = 0; } if (this.spr.jig) this.spr.jig.v += -3.2; this.thud(x, y, 1100, [0.5, 0.36, 0.5], 1.8); this.hitDisc(x, y, 1120, 1.4, 'The Hive Mind', 1200); this.wave(x, y, 0.55, 1300, 3000, 'The Hive Mind'); this.stuck = M.p[2]; this.hint('loose', 'IT IS STUCK  -  SHOOT IT', 3, 3); }
    if (t > 1.75 + M.p[2]) M.done = true;
  }

  // ---------------------------------------------------------------- the fight
  begin() { const E = this.bossOf('hive', () => this.brainWorld(), 15, { r: 1050, h: 1350, emerge: 4.4 }); if (!E) return; this.go(PH.rise); this.roar(1, 0.5); this.g.audio.play('S_Phase', 0.9); this.g.hitstop = Math.max(this.g.hitstop || 0, 0.3); }
  phase(ph) { const g = this.g;
    if (ph === PH.fall) { this.stop(); this.roar(1.2, 0.8); this.disc(0, 0, 1350, 1.35); g.hitstop = Math.max(g.hitstop || 0, 0.12); }
    if (ph === PH.down) { this.thud(0, 0, 1350, [0.5, 0.36, 0.5], 2.2); this.hitDisc(0, 0, 1350, 0.9, 'The Hive Mind', 1300); if (this.spr.jig) this.spr.jig.v += -4; this.shout('IT IS DOWN  -  SHOOT IT', [1, 0.8, 0.3]); }
    if (ph === PH.up) this.roar(1, 0.9);
    if (ph === PH.loose) { this.stop(); this.cut = [1, 1, 1, 1, 1]; this.shout('IT TEARS LOOSE', [1, 0.4, 0.3]); this.roar(1.3, 0.45); }
    if (ph === PH.dead) { this.stop(); this.roar(1.2, 0.4); } }
  told(k, a) { const g = this.g; if (k === 'ph') { if (!this.host) { this.ph = a | 0; this.t = 0; this.phase(this.ph); } }
    else if (k === 'pop') { const S = this.sacs[a | 0]; if (S) S.burst(); this.cut[a | 0] = 1; if (this.spr.jig) this.spr.jig.v += 1.4; this.roar(0.6, 1.2); g.hitstop = Math.max(g.hitstop || 0, 0.08); }
    else if (k === 'heal') this.cut = [0, 0, 0, 0, 0]; else if (k === 'act') this.act = a | 0; }
  extra() { return this.cut.join('') + ',' + Math.round(this.stuck * 10); }
  extraSync(s) { const [c, k] = String(s || '').split(','); if (c && c.length === 5) this.cut = c.split('').map(Number); const v = (+k || 0) / 10; if (Math.abs(v - this.stuck) > 0.8) this.stuck = v; }
  tick(dt) { super.tick(dt); const g = this.g;
    // (NOTES 298) the edge of the web holds you, like a rail: you slide along it instead of being thrown back onto an island
    const P = g.player; let [px, py] = this.loc(P.pos);
    if (!P.dead && !P.chop && !walkable(px, py, 5) && P.pos.y > -100) {
      const q = nearestWalk(px, py, 15), nx = px - q[0], ny = py - q[1], nl = Math.hypot(nx, ny) || 1;
      P.pos.x = this.c[0] + q[0]; P.pos.z = this.c[1] + q[1]; px = q[0]; py = q[1];
      const vo = (P.vel.x * nx + P.vel.z * ny) / nl; if (vo > 0) { P.vel.x -= (nx / nl) * vo; P.vel.z -= (ny / nl) * vo; }   // what was heading off the edge stops; along it keeps going
      if (this.t - (this.edgeT ?? -9) > 0.5 || this.t < this.edgeT) { this.edgeT = this.t; g.fx.ring(P.feet ? P.feet() : P.pos.clone(), 120, [0.75, 0.55, 1], 0.25); }
    }
    if (!P.dead && (this.ph === PH.down || this.ph === PH.loose || (this.ph === PH.fall && this.t > 1.2) || this.ph === PH.dead)) this.shoulder(P, dt);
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

  run(dt) {
    const g = this.g, E = this.bossE();
    if (!E) { if (this.ph !== PH.dead && this.ph !== PH.rise) this.go(PH.dead); return; }
    if (E.dead) { if (this.ph !== PH.dead) { for (const S of this.sacs) S.drop(); this.clearAdds(); this.go(PH.dead); } return; }
    this.hp = E.health / E.maxHealth;
    for (const Z of g.enemies) { if (Z.dead || Z.raidHeart) continue; const [x, y] = this.loc(Z.pos); if (!walkable(x, y, -60)) { const [px, py] = PODS[Math.floor(Math.random() * 5)], a = Math.random() * TAU, r = Math.random() * (WEB.podR - 250); Z.pos.copy(this.w(px + Math.cos(a) * r, py + Math.sin(a) * r, Z.half + 20)); Z.vel.set(0, 0, 0); } }
    if (this.ph === PH.rise) { if (this.t > 4.8) { this.go(PH.fight); for (const S of this.sacs) S.grow(); this.cd = 0.6; this.hint('node', 'SHOOT THE GOLD NODES ON THE ISLANDS', 6, 2); } return; }
    this.adds(dt, this.ph === PH.down ? 4.5 : [3.4, 3, 2.8][this.act - 1], [20, 26, 28][this.act - 1], () => this.podSpot(), 4);
    if (this.hp < 0.33 && this.ph !== PH.loose && this.ph !== PH.fall) { for (const S of this.sacs) S.drop(); this.tell('act', 3); this.go(PH.loose); this.cd = 1.6; return; }
    if (this.ph === PH.fight) {
      if (this.hp < 0.66 && this.act < 2) { this.tell('act', 2); }
      const n0 = this.sacs.filter((S) => S.alive).length; this.watchSacs(); if (this.sacs.filter((S) => S.alive).length < n0) E.takeHit(E.maxHealth * 0.02 / 0.3, E.pos, V3(0, 1, 0), false);
      if (!this.sacs.some((S) => S.alive)) return this.go(PH.fall);
      this.cd -= dt; if (this.cd <= 0) this.next(); return; }
    if (this.ph === PH.fall) { if (this.t > 1.35) { this.go(PH.down); this.openLeft = DOWN; this.waveT = 0.05; this.wn = 0; } return; }
    if (this.ph === PH.down) { this.openLeft = Math.max(0, DOWN - this.t); this.waveT -= dt; if (this.waveT <= 0) { this.waveT = 4.2; this.wave(0, 0, this.wn++ ? 0.45 : 0.6, 1200, 5000, 'The Hive’s pulse'); if (this.spr.jig) this.spr.jig.v += 1; } if (this.openLeft <= 0) this.go(PH.up); return; }
    if (this.ph === PH.up) { if (this.t > 2.4) { this.tell('heal'); for (const S of this.sacs) S.grow(); this.go(PH.fight); this.cast('m_scream'); this.cd = 1.8; } return; }
    if (this.ph === PH.loose) { this.openLeft = this.stuck; this.cd -= dt; if (this.cd <= 0) { const P = this.pick(); if (!P) return; this.n++; const [x, y] = this.lead(P, 0.6), q = nearestWalk(x, y, 60), L = 3.1; this.cast('m_crash', [Math.round(q[0]), Math.round(q[1]), L]); this.cd = 1.75 + L + 0.5; if (this.n % 2) this.later(1.75 + 0.9, () => { if (this.ph !== PH.loose) return; const p = this.rainAt(9, (u, v) => walkable(u, v)); if (p.length) this.cast('m_rain', p); }); else this.later(1.75 + 0.7, () => this.lashAt(1)); } }
  }
  lashAt(i) { const P = this.pick(); if (!P || this.ph === PH.dead) return; const [ox, oy] = this.root0(), [x, y] = this.lead(P, 0.45), d = Math.hypot(x - ox, y - oy) || 1, L = clamp(d + 350, 1300, 4300); this.cast('m_lash', [Math.round(ox + (x - ox) / d * L), Math.round(oy + (y - oy) / d * L), i]); }
  podOf(P) { const [x, y] = this.loc(P.pos); let k = 0, bd = 1e9; PODS.forEach((q, i) => { const d = Math.hypot(x - q[0], y - q[1]); if (d < bd) { bd = d; k = i; } }); return [k, bd]; }
  next() {
    const P = this.pick(); if (!P) { this.cd = 1; return; } const act = this.act; this.n++; const [k, d] = this.podOf(P), L = ['lash', 'lash']; if (!this.has('m_arms')) L.push('arms', 'arms'); if (d < WEB.podR && !this.has('m_spike')) L.push('spike', 'spike'); if (this.n > 2) L.push('rain'); if (act > 1) L.push('rain', 'lash');
    let m = L[Math.floor(Math.random() * L.length)]; if (m === this.last && m !== 'lash') m = 'lash'; if (this.n === 1) m = 'arms'; this.last = m; this.cd = GAP[act - 1];
    if (m === 'lash') { const free = [0, 1, 2].filter((i) => !this.mv.some((M) => M.k === 'm_lash' && M.p[2] === i)); if (!free.length) { this.cd = 0.6; return; } this.lashAt(free[0]); if (act > 1 && free[1] !== undefined) this.later(0.7, () => this.ph === PH.fight && this.lashAt(free[1])); this.cd += 0.3; }
    else if (m === 'arms') { const [x, y] = this.loc(P.pos), dir = Math.random() < 0.5 ? 1 : -1, om = [0.4, 0.52, 0.52][act - 1]; let a = Math.atan2(y, x) - dir * 0.62; this.cast('m_arms', [Math.round(a * 100) / 100, dir * om, act > 1 ? 9 : 8]); this.cd += 1.6; }
    else if (m === 'spike') { this.cast('m_spike', [k]); this.cd += 0.4; }
    else { const p = this.rainAt(7 + act * 2, (u, v) => walkable(u, v)); if (p.length) this.cast('m_rain', p); this.cd += 0.5; }
  }
  podSpot() { const [x, y] = PODS[Math.floor(Math.random() * 5)], a = Math.random() * TAU, r = 300 + Math.random() * 450; return this.w(x + Math.cos(a) * r, y + Math.sin(a) * r, 90); }
}
