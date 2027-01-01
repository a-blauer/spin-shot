// Runtime map builder (port of ADMHMapBuilder): instanced toon geometry, collision (BVH), nav blocking,
// zones, doors, wall buys, casino stations, signs and Sulfur-style sprite dressing.
import { Terrain } from './terrain.js';
import * as THREE from 'three';
import { Lights } from './lights.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { MeshBVH } from 'three-mesh-bvh';
import { V, V2, R, UVec, UVec2, URot, RotFromXY, cross, Pal, FMath, randInit, frand } from './mapkit.js';
import { toonMaterial, hex, sprite, SpriteBatch } from './render.js';
import { textMesh } from './text.js';
import * as Z from './mapzones.js';
import { Interactable } from './interact.js';
import { lodGeo, lodPick } from './lod.js';
import { stone, stoneMat } from './stone.js';

const GRAVITY = 980 * 1.6;
const lin = (c) => new THREE.Color(c.r, c.g, c.b).convertLinearToSRGB();

// Extra low-poly primitives (unit size, centred like the others; UE axes in comments):
//  4 arch: half cylinder lying along UE Y with its flat face down (canvas covers, fenders, mounds, arched tops)
//  5 wedge: triangular prism, ridge along UE Y (pediments, gables, roofs)
//  6 pyramid: square-based, faces aligned with the axes (spires, obelisk tips)
//  7 octagon: 8-sided prism (columns, basins, chunky low-poly pillars)
//  8 ring: torus around UE Y (wagon wheels, hoops)
function archGeo() {
  const g = new THREE.CylinderGeometry(0.5, 0.5, 1, 14, 1, false, 0, Math.PI);
  g.rotateX(Math.PI / 2); g.rotateZ(Math.PI / 2); g.scale(1, 2, 1); g.translate(0, -0.5, 0);
  return g;
}
function prismGeo(poly) {
  // poly: [[x,y],...] CCW in the x/y plane, extruded along z in [-0.5, 0.5]; flat-shaded
  const P = [];
  const tri = (a, b, c) => P.push(...a, ...b, ...c);
  const n = poly.length;
  for (let i = 1; i < n - 1; i++) {
    tri([...poly[0], 0.5], [...poly[i], 0.5], [...poly[i + 1], 0.5]);
    tri([...poly[0], -0.5], [...poly[i + 1], -0.5], [...poly[i], -0.5]);
  }
  for (let i = 0; i < n; i++) {
    const a = poly[i], b = poly[(i + 1) % n];
    tri([...a, -0.5], [...b, -0.5], [...b, 0.5]);
    tri([...a, -0.5], [...b, 0.5], [...a, 0.5]);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.computeVertexNormals();
  return g;
}
function pyramidGeo() { const g = new THREE.ConeGeometry(Math.SQRT1_2, 1, 4, 1); g.rotateY(Math.PI / 4); return g; }
function octGeo() { const g = new THREE.CylinderGeometry(0.5, 0.5, 1, 8); g.rotateY(Math.PI / 8); return g; }
function ringGeo(tube = 0.06) { return new THREE.TorusGeometry(0.5 - tube, tube, 6, 22); }
// A tube you can look through from either end: outer wall and the two end rims, no inner wall.
function hollowGeo(k = 0.8) {
  const parts = [new THREE.CylinderGeometry(0.5, 0.5, 1, 16, 1, true), new THREE.RingGeometry(0.5 * k, 0.5, 16).rotateX(-Math.PI / 2).translate(0, 0.5, 0), new THREE.RingGeometry(0.5 * k, 0.5, 16).rotateX(Math.PI / 2).translate(0, -0.5, 0)].map((g) => g.toNonIndexed());
  const cat = (name, n) => { const a = new Float32Array(parts.reduce((t, g) => t + g.attributes[name].array.length, 0)); let o = 0; for (const g of parts) { a.set(g.attributes[name].array, o); o += g.attributes[name].array.length; } return new THREE.BufferAttribute(a, n); };
  const g = new THREE.BufferGeometry(); g.setAttribute('position', cat('position', 3)); g.setAttribute('normal', cat('normal', 3)); g.setAttribute('uv', cat('uv', 2)); return g;
}
const GEOS = [
  new THREE.BoxGeometry(1, 1, 1),
  new THREE.CylinderGeometry(0.5, 0.5, 1, 16),
  new THREE.SphereGeometry(0.5, 16, 10),
  new THREE.ConeGeometry(0.5, 1, 16),
  archGeo(),
  prismGeo([[-0.5, -0.5], [0.5, -0.5], [0, 0.5]]),
  pyramidGeo(),
  octGeo(),
  ringGeo(),
  hollowGeo(),
];
const COLGEOS = [
  new THREE.BoxGeometry(1, 1, 1),
  new THREE.CylinderGeometry(0.5, 0.5, 1, 10),
  new THREE.SphereGeometry(0.5, 8, 6),
  new THREE.ConeGeometry(0.5, 1, 10),
  archGeo(),
  prismGeo([[-0.5, -0.5], [0.5, -0.5], [0, 0.5]]),
  pyramidGeo(),
  octGeo(),
  ringGeo(0.1),
];
export const PRIM = { GEOS };
// test builds can ask for every drawn piece and every collision body to be recorded (?scan=1), to find things you walk through
const SCAN = typeof location !== 'undefined' && /[?&]scan=1/.test(location.search);
const SCAN_STACK = SCAN && /[?&]stack=1/.test(location.search);   // test-only: where each piece was laid, to find the code behind a stray one
// Sculpted shapes (draped cloth, trees, cushions, barrels): built once in UE coordinates by build() -> { pos, col, idx }
// (col: linear-free sRGB floats per vertex, the way every other colour here is authored), cached by key, and drawn like
// any other primitive: one instanced batch per shape. They never collide; a prop that has a body adds its own.
const SHAPES = new Map();
const WATERY = /^(dbrook\||fndyke[ab]|dpond|glake|wgcanal|wgpool|wgfount|hpool|hchannel|inpond|lklake|mbpond|mbrace|mpool|rgvlake|abpond|vstream|gpool|twater)/;
const ROCKY = /^(tcliff|tcrag|vrock|vstone2|dmenhir|drock|drock2)\|/, BARKY = /^(wtrunk|btrunk|rdrown|wlog|wbough|blimb|boak|boaklimb|owall|owroot|doak|wstump|groot|rroot|crootw|courtroot|wknot|varch|vgiant3|vlog2|cbough|crim|gbough|knfeet|knrun|thlog|tendr|drootw)\|/;   // (NOTES 521) what is drawn as broken rock (render.js LX_ROCK)
const WALLY = /^(?:(?:cwall|cwbody|cwtop|carch|cbridge|cchunk|khwall|wterr)\||(?:wchapel|gwall\d|ghead|gchunk\d)$)/, TOWERY = /^(?:(?:ctower|cbtop)\||(?:gstorey\d|gbreak\d|gstump|gboot|gcuff\d+)$)/;   // (NOTES 522) squared stone in courses: flat walls, round towers (LX_WALL 1, 2)
const BRICKY = /^(?:bsw|bgable|bpass|bload|csw|csouth|cnorth|sfar|sendw)/, TRUNKY = /^(rwood|ggrip|gchim|vwelcome2|rnest)\|/;   // (NOTES 524) walls of brick (LX_BRICKS); trunks among other things (LX_ONLY)
const THIN = /^(?:[a-z]*(?:fern|bells|fiddle|flower|clump|bush|tuft|wheat|reeds|sedge|bracken|daisy|lily|lotus)\d*|rcat|dbeans|abherb|vtcl|hdmush)(?:\||$)/, THICK = /^clily/;   // (NOTES 525) what one runs through (guard.js SOFT)
// what a shape is drawn with, by its name: options for toonMaterial
export const lookOf = (name) => ({ ...(ROCKY.test(name) ? { rock: 1 } : /^ckeeprk/.test(name) ? { rock: 0.22 } : {}), ...(BARKY.test(name) ? { bark: /^owall/.test(name) ? 0.3 : /^vlog2/.test(name) ? 3 : 1, ...(/^(cbough|crim|btrunk|gbough)\|.*wither/.test(name) ? { dry: 1 } : {}) } : {}), ...(WALLY.test(name) ? { wall: 1 } : TOWERY.test(name) ? { wall: 2 } : /^ckeepfar/.test(name) ? { wall: 3 } : {}), ...(BRICKY.test(name) ? { brick: 1 } : {}), ...(TRUNKY.test(name) ? { bark: /^vwel/.test(name) ? 1 : 0.35, only: 1 } : {}), ...(THIN.test(name) && !THICK.test(name) ? { thin: 1 } : {}) });
// (NOTES 525) what the stone of a shape is, by its name, corner by corner (render.js LX_HEWN): 1 rock as it broke, 2 dressed with a chisel, 3 limewashed, 4 old bone; and by its colour which of its corners are stone at all
const mxn = (r, g, b) => { const m = Math.max(r, g, b), n = Math.min(r, g, b); return [m, (m - n) / Math.max(m, 0.01)]; };
const cGrey = (r, g, b) => { const [m, s] = mxn(r, g, b); return m > 0.07 && s < 0.46 && !(s > 0.24 && g > r * 1.1 && g > b * 0.98) && !(m < 0.33 && b >= r); };   // neither wood nor brass nor glazed tiles nor iron
const cRock = (r, g, b) => { const [m, s] = mxn(r, g, b); return m > 0.05 && s < 0.5 && !(g > r * 1.1 && g > b * 1.12) && !(s > 0.2 && b > g * 1.12 && r > g * 1.12) && !(m > 0.55 && s > 0.3); };                                      // not the ore in it, nor the moss on it
const cBrick = (r, g, b) => cGrey(r, g, b) || (r > g * 1.5 && g > b * 1.1 && r < 0.8 && r > 0.2);
const cLime = (r, g, b) => { const [m, s] = mxn(r, g, b); return m > 0.40 && s < 0.40 && !(g > r * 1.08); };
const cWash = (r, g, b) => { const [m, s] = mxn(r, g, b); return m > 0.735 && s < 0.40 && !(g > r * 1.08); };
const cStraw = (r, g, b) => { const [m, s] = mxn(r, g, b); return m > 0.35 && m < 0.93 && s > 0.36 && s < 0.78 && r > g && g > b * 1.3 && g > r * 0.68; };
const cBone = (r, g, b) => { const [m, s] = mxn(r, g, b); return m > 0.34 && s < 0.48 && r >= g * 0.98 && g >= b * 0.98; };
const cBrass = (r, g, b) => r > g * 1.12 && r < g * 1.62 && g > b * 1.98 && r > 0.3;   // no wood is as yellow
const cRust = (r, g, b) => r > g * 1.7 && g > b * 1.4 && r < 0.64 && r > 0.3;
const cLoose = (r, g, b) => { const [m, s] = mxn(r, g, b); return m > 0.05 && r >= g * 0.98 && r < 0.66 && s < 0.62; };
const cBr = (r, g, b) => r > g * 1.24 && g < b * 1.48 && g > b * 1.04 && r > 0.2;   // (NOTES 530) burnt clay and rusty plate: redder than any wood
const HEWN = [
  [/^(?:sscreen|smforge|bcop)(?:\||$)/, 2, cBr], [/^patank(?:\||$)/, 9, cRust], [/^ttrunk(?:\||$)/, 22, (r, g, b) => r < 0.5 && r > g * 1.7],
  [/^(?:sfar|sendw|csw|csouth|cnorth|bloft|bsw|bgable|bpass|bload|rdroof|rdpur|rdwheels|rdrib|smbars|smsled|smchain|ccup|cladle|cboxh|pajar)(?:\||$)/, 22, cBr],
  [/^(?:dewall|droof|dbould|dspike|swell|sbore|sdome|saroof|proof|gcwall|groof|gboul|gbeyond|gbore|gway|gkeep|gchim|dwreck|pgrav)(?:\||$)/, 1, cRock],
  [/^(?:pwall|pring|pface|pfaceb|pbayin|salong)(?:\||$)/, 2, cRock], [/^(?:skerb|spump|swbed|rdbay|rdkerb|rdsig|rdwater)(?:\||$)/, 2, cGrey],
  [/^(?:knich|kwall3|kapse|kbay2|kgate|kpass|kend|krib|kledge\d?|kfl12|kbelow|kvault|kdome|kinl|kjamb|ktomb|kflag|ksail|tbay|tupb|tdome|tpit|tpil|tpf|tstep|tacross|tpart|trail|tplain|tpassw|tapse|trpost|tdais|tdoorw|twtop|twend|tcap|tsill|tgrave|tfloor|cshaft|cpier|cpierb|ciarch|cstair|csluice|cslabs|cstump|cpend|cdrum|crub|chole|clily|gholdg|gagate|gleaf)(?:\||$)/, 2, cGrey],
  [/^(?:cvault|ciwall)(?:\||$)/, 2, cBrick],
  [/^(?:whouse|dfarmhouse|sbook|bhw|bbw|bhous|glodge)(?:\||$)/, 3, cLime],
  [/^(?:rrib|rribf|rspine|dskull|dvert|djaw|jlow|jback|jfang|jneckr|jnape|jhyo)(?:\||$)/, 4, cBone],
  [/^(?:pheap|thill|prub)(?:\||$)/, 5, cLoose],
  [/^(?:cgate|cstair)(?:\||$)/, 9, cRust],
  [/^rnet(?:\||$)/, 12, () => true],
  [/^(?:gboul|gpool)(?:\||$)/, 21, (r, g, b) => g > r * 1.06 && g > b * 1.08], [/^gpool(?:\||$)/, 1, cRock],
  [/^wstump(?:\||$)/, 3, cLime], [/^(?:wstump|wdry)(?:\||$)/, 2, cGrey],
  [/^(?:vshroomhouse3|vthatch|vinn|vburrow2)(?:\||$)/, 15, cWash], [/^vthatch(?:\||$)/, 13, cStraw],   // (NOTES 528) the town: walls limed every spring, thatch, and everything there that is stone or brick
  [/^(?:vshroomhouse3|vinn|vburrow2|vwell2|vlowwall2|vfirering|vbridge3|vtrough|vplanter2)(?:\||$)/, 2, cGrey], [/^(?:vthatch|vhearth3|mboven2)(?:\||$)/, 2, cBrick],
  [/^(?:k|t|c|h|j)[a-z0-9]+(?:\||$)/, 9, cBrass],
];
export const hewnOf = (key) => { const L = HEWN.filter((q) => q[0].test(key)); return L.length ? L : null; };   // more than one may fit: a corner goes by the first whose colours it has
// everything a shape is drawn with, by its name and by what its corners say (hewn 2: for what moves)
export const geoLook = (g, moves = false) => { const U = g.userData; return { ...(U.gold ? { gold: true } : {}), ...lookOf(U.shape || ''), ...(U.grain ? { grain: 1 } : {}), ...(U.cut ? { cut: 1 } : {}), ...(U.hewn ? { hewn: moves ? 2 : 1 } : {}), ...(U.camp ? { camp: 1 } : {}) }; };
function fill(g, key, build) {
  const { pos, col, idx, kind, lod, grn, cut, mat, noShade } = build(), v = new Float32Array(pos.length);
  for (let i = 0; i < pos.length; i += 3) { v[i] = pos[i]; v[i + 1] = pos[i + 2]; v[i + 2] = pos[i + 1]; }
  g.setAttribute('position', new THREE.BufferAttribute(v, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx); g.computeVertexNormals(); g.computeBoundingSphere(); g.userData.shape = key; if (noShade) g.userData.noShade = true;
  // (NOTES 364) what each corner is, for the world shader: 1 leaves (propkit.js marks them), 2 open water (the level's streams,
  // ponds and pools by name: corners that face up and are blue or green-black, so the mud and stone round them stay dry)
  let K = kind && kind.some(Boolean) ? Float32Array.from(kind) : null; g.userData.leaf = !!K && kind.some((q) => q >= 1 && q < 1.5); if (K && kind.some((q) => q > 2.5)) g.userData.gold = true;   /* (NOTES 507) 3 gold, 4 a cut stone: props_hoard.js marks them */
  if (WATERY.test(key)) { const N = g.attributes.normal, n = pos.length / 3; K = K || new Float32Array(n); let any = 0;
    for (let i = 0; i < n; i++) { const r = col[i * 3], gg = col[i * 3 + 1], b = col[i * 3 + 2]; if (Math.abs(N.getY(i)) > 0.9 && (gg + b) * 0.5 > r * 1.12 && b > r * 1.02) { K[i] = 2; any++; } }
    g.userData.water = any > 0; }
  if (!K && lookOf(key).wall) K = new Float32Array(pos.length / 3); if (K) g.setAttribute('aKind', new THREE.BufferAttribute(K, 1)); if (lod) lodGeo(g, lod);   /* (NOTES 491) a shape may bring its own steps: coarser the farther its nearest bunch is */
  if (cut) { const L = lookOf(key); if ((!L.bark || L.only) && !L.rock && !L.wall && !g.userData.water) { g.setAttribute('aCut', new THREE.BufferAttribute(cut, 4)); g.userData.cut = true; } }
  { const Hs = hewnOf(key), n = pos.length / 3; if (Hs || mat) { const A = new Uint8Array(n * 4); let any = false; for (let i = 0; i < n; i++) { const H = Hs && !(mat && mat[i]) && !(kind && kind[i] > 0.3) ? Hs.find((q) => q[2](col[i * 3], col[i * 3 + 1], col[i * 3 + 2])) : null, m = mat && mat[i] ? mat[i] : H ? H[1] : 0; if (m) { A[i * 4] = m; any = true; if (m > 22.5 && m < 25.5) g.userData.camp = true; } } if (any) { g.setAttribute('aMat', new THREE.BufferAttribute(A, 4)); g.userData.hewn = true; } } }
  if (grn && lookOf(key).bark) { g.setAttribute('aGrn', new THREE.BufferAttribute(grn, 3)); g.userData.grain = true; }
  return g;
}
export function shapeId(key, build, level = false) {   // level: it is part of a level as it is built, and may sleep (below). Never for what the rules make while one plays: how that is made holds on to the whole rule, creatures and all
  let id = SHAPES.get(key); if (id !== undefined) return id;      // (if somebody else made it first, it stays awake: it might have been made in another way)
  const g = fill(new THREE.BufferGeometry(), key, build); if (level) g.userData.again = () => fill(g, key, build); id = GEOS.push(g) - 1; SHAPES.set(key, id); return id;
}
// (NOTES 610) The shapes of a level stayed in memory for good once one had been there, some fifty megabytes a level. Now they go to sleep when it is left behind: corners and triangles are thrown away, the name and how it is made stay.
// Whoever asks for them (three.js as it draws, a thrown pumpkin that looks like the one in the village) wakes the shape: it is made again, the same to the last corner
const ASLEEP = new WeakSet(), PARTS2 = ['attributes', 'index'];
export function wakeShape(g) {
  if (!ASLEEP.has(g)) return false; ASLEEP.delete(g); for (const k of PARTS2) Object.defineProperty(g, k, { value: k === 'index' ? null : {}, writable: true, configurable: true, enumerable: true });
  const U = g.userData; delete U.lod; g.setDrawRange(0, Infinity); U.again(); return true;
}
export function sleepShape(g) {
  const U = g.userData; if (!U.again || ASLEEP.has(g)) return false; g.dispose(); ASLEEP.add(g); if (U.coarse) U.coarse.dispose(); delete U.coarse; delete U.guard; delete U.hulls;   /* what was worked out from its corners: shadow.js, guard.js */
  for (const k of PARTS2) Object.defineProperty(g, k, { configurable: true, enumerable: true, get() { wakeShape(g); return g[k]; }, set(v) { wakeShape(g); g[k] = v; } }); return true;
}

export class World {
  static PRIM_GEOS = GEOS;
  constructor(scene, game) {
    this.scene = scene;
    this.game = game;
    this.inst = new Map();          // key mesh|glow -> [{matrix, color}]
    this.colSolid = [];             // geometries (visible collision, blocks bullets)
    this.colBlock = [];             // invisible blockers (movement only)
    this.doors = [];
    this.interactables = [];
    this.signs = new THREE.Group();
    scene.add(this.signs);
    this.statics = {
      sprite: new SpriteBatch(scene, 'sprite', 'fx', 6000, 1),
      fx: new SpriteBatch(scene, 'fx', 'fx', 3000, 2),
      add: new SpriteBatch(scene, 'add', 'fx', 2000, 3),
    };
    for (const b of Object.values(this.statics)) b.begin();
    this.decalSerial = 0;
    this.jumpPads = [];
  }

  // ------------------------------------------------------------------ primitives (UE coordinates)
  // A block of a map can be built somewhere other than where it was drawn: moved, raised or sunk, turned by quarter
  // turns (about `about`, before it is moved). Everything laid down inside `fn` goes through the same transform:
  // geometry, collision, the nav grid, lamps, signs, zones, spawn pits and anything you can use.
  at(o, fn) {
    if (this.xf) throw new Error('nested at()');
    const a = (((o.rot || 0) % 360) + 360) % 360, c = Math.round(Math.cos(a * Math.PI / 180)), s = Math.round(Math.sin(a * Math.PI / 180)), [px, py] = o.about || [0, 0];
    this.xf = { c, s, yaw: a, dx: (o.x || 0) + px, dy: (o.y || 0) + py, dz: o.z || 0, px, py };
    try { fn(); } finally { this.xf = null; }
  }
  T(v) { const f = this.xf; if (!f) return v; const x = v.X - f.px, y = v.Y - f.py, X = x * f.c - y * f.s + f.dx, Y = x * f.s + y * f.c + f.dy; return v instanceof UVec2 ? new UVec2(X, Y) : new UVec(X, Y, v.Z + f.dz); }
  Tdir(v) { const f = this.xf; return f ? new UVec(v.X * f.c - v.Y * f.s, v.X * f.s + v.Y * f.c, v.Z || 0) : v; }
  Tbox(b) { const A = this.T(b.min), B = this.T(b.max); return { min: V(Math.min(A.X, B.X), Math.min(A.Y, B.Y), Math.min(A.Z, B.Z)), max: V(Math.max(A.X, B.X), Math.max(A.Y, B.Y), Math.max(A.Z, B.Z)) }; }
  _matrix(center, size, rot) {
    const f = this.xf;
    if (f) { center = this.T(center); if (f.yaw) rot = new URot(0, 0, 0, (rot || R(0, 0, 0)).rows.map((r) => this.Tdir(r))); }
    const q = rot ? rot.quat3() : new THREE.Quaternion();
    return new THREE.Matrix4().compose(center.to3(), q, new THREE.Vector3(size.X, size.Z, size.Y));
  }
  // is this world-space box (x, z) in any carved wall? walls are rectangles {x, z, hw, hd, c, s} (c, s: their turn)
  carved(minX, minZ, maxX, maxZ, pad = 8) {
    if (!this.carve) return false;
    for (const W of this.carve) {
      // separating axes: the box's two and the wall's two
      const bx = (minX + maxX) / 2, bz = (minZ + maxZ) / 2, ex = (maxX - minX) / 2, ez = (maxZ - minZ) / 2, dx = bx - W.x, dz = bz - W.z;
      const rx = W.hw * Math.abs(W.c) + W.hd * Math.abs(W.s), rz = W.hw * Math.abs(W.s) + W.hd * Math.abs(W.c);
      if (Math.abs(dx) >= ex + rx - pad || Math.abs(dz) >= ez + rz - pad) continue;
      const pu = Math.abs(dx * W.c + dz * W.s), pv = Math.abs(-dx * W.s + dz * W.c);
      if (pu >= W.hw + ex * Math.abs(W.c) + ez * Math.abs(W.s) - pad || pv >= W.hd + ex * Math.abs(W.s) + ez * Math.abs(W.c) - pad) continue;
      return true;
    }
    return false;
  }
  // One thing made of many pieces (a container and its ribs, a rack and its arms) is kept or cut away whole: when a room's
  // walls carve its furniture, a piece left standing on its own after the rest was cut would float.
  group(fn, name = '') {
    if (!this.carve || this.grp) return fn();
    const G = this.grp = { hit: false, inst: [], nav: [], n: [this.colSolid.length, (this.scanAll || []).length, (this.scanDraw || []).length, (this.scanCol || []).length] };
    try { return fn(); } finally {
      this.grp = null; this.lastCut = G.hit;
      if (G.hit) {
        for (const [arr, e] of G.inst) { const i = arr.lastIndexOf(e); if (i >= 0) arr.splice(i, 1); }
        this.colSolid.length = G.n[0]; if (this.scanAll) this.scanAll.length = G.n[1]; if (this.scanDraw) this.scanDraw.length = G.n[2]; if (this.scanCol) this.scanCol.length = G.n[3];
        for (const b of G.nav) this.game.navBlockBox3(b, -1);
        if (SCAN) (this.grpDrops || (this.grpDrops = [])).push([name, G.inst.length]);
      }
    }
  }
  AddInstance(meshId, center, size, rot, color, collide, glow, nav) {
    const m = this._matrix(center, size, rot);
    if (this.carve) { const gg = GEOS[meshId]; if (!gg.boundingBox) gg.computeBoundingBox(); const b = gg.boundingBox.clone().applyMatrix4(m); if (this.carved(b.min.x, b.min.z, b.max.x, b.max.z)) { if (this.grp) this.grp.hit = true; return; } }
    const key = meshId + '|' + (glow ? 1 : 0) + '|' + (this.chunk === undefined || this.chunk === null ? -1 : this.chunk);   // a map can build in chunks, and show one at a time
    if (!this.inst.has(key)) this.inst.set(key, []);
    const E = { m, c: hex(color) }; this.inst.get(key).push(E); const G = this.grp; if (G) G.inst.push([this.inst.get(key), E]);
    if (glow) { const gg = GEOS[meshId]; if (!gg.boundingBox) gg.computeBoundingBox(); const b = gg.boundingBox.clone().applyMatrix4(m), sz = b.getSize(new THREE.Vector3()); Lights.record(this, b.getCenter(new THREE.Vector3()), Math.max(sz.x, sz.y, sz.z), E.c, this.chunk === undefined || this.chunk === null ? -1 : this.chunk); }   // what glows lights what is near it (NOTES 198)
    if (SCAN) { const gg = GEOS[meshId]; if (!gg.boundingBox) gg.computeBoundingBox(); (this.scanAll || (this.scanAll = [])).push([meshId, glow ? 1 : 0, this.chunk, gg.boundingBox.clone().applyMatrix4(m), m.elements.slice(), SCAN_STACK ? new Error().stack.split('\n').slice(2, 6).join('|') : 0, hex(color)]); }
    if ((SCAN || this.recordProps) && !glow) { const gg = GEOS[meshId]; if (!gg.boundingBox) gg.computeBoundingBox(); (this.scanDraw || (this.scanDraw = [])).push({ id: meshId, ch: this.chunk, b: gg.boundingBox.clone().applyMatrix4(m), fill: (() => { const u = gg.boundingBox, uv = (u.max.x - u.min.x) * (u.max.y - u.min.y) * (u.max.z - u.min.z), w = gg.boundingBox.clone().applyMatrix4(m), wv = (w.max.x - w.min.x) * (w.max.y - w.min.y) * (w.max.z - w.min.z); return wv > 0 ? (Math.abs(m.determinant()) * uv) / wv : 0; })(), collide: !!collide, shape: gg.userData.shape || '' }); }
    if (collide) {
      const g = this.within(COLGEOS[meshId].clone().applyMatrix4(m));
      this.colSolid.push(g);
      if (SCAN || this.recordProps) { g.computeBoundingBox(); (this.scanCol || (this.scanCol = [])).push({ ch: this.chunk, b: g.boundingBox.clone(), st: SCAN_STACK ? new Error().stack.split('\n').slice(2, 6).join('|') : 0 }); }
      if (nav) {
        const b = new THREE.Box3().setFromBufferAttribute(g.attributes.position);
        this.game.navBlockBox3(b, 1); if (G) G.nav.push(b);
      }
    }
  }
  // a hanger: a rod (or chain) of width w from `top` straight up to the underside of whatever is over it. Where that
  // is gets settled once the whole map is built (the roof may not exist yet when the lamp is placed); nothing over it
  // within `reach` and nothing is added (the scan then reports the lamp as floating)
  Hang(top, w, color, reach = 1600) {
    const m = this._matrix(top, V(1, 1, 1), null), p = new THREE.Vector3().setFromMatrixPosition(m);
    (this.hangs || (this.hangs = [])).push({ p, w, c: hex(color), ch: this.chunk === undefined || this.chunk === null ? -1 : this.chunk, reach });
  }
  _hangAll() {
    const H = this.hangs; this.hangs = null; if (!H || !H.length) return;
    const boxes = [], chs = new Set(H.map((h) => h.ch));
    for (const [key, list] of this.inst) { const [id, glow, ch] = key.split('|').map(Number); if (glow || !chs.has(ch)) continue; const gg = GEOS[id]; if (!gg.boundingBox) gg.computeBoundingBox(); for (const it of list) boxes.push([ch, gg.boundingBox.clone().applyMatrix4(it.m)]); }
    let miss = 0;
    for (const h of H) {
      const { p } = h, r = h.w * 0.5; let best = Infinity;
      for (const [ch, b] of boxes) {
        if (ch !== h.ch || p.x < b.min.x - r || p.x > b.max.x + r || p.z < b.min.z - r || p.z > b.max.z + r) continue;
        if (b.max.y <= p.y + 0.5) continue;                       // ends at or below the top: the lamp itself, or the floor
        const y = b.min.y <= p.y + 0.5 ? p.y : b.min.y;          // already touching: no rod needed
        if (y - p.y <= h.reach && y < best) best = y;
      }
      const put = (x0, y0, z0, x1, y1, z1, w) => {   // an axis-aligned bar between two points
        const m = new THREE.Matrix4().compose(new THREE.Vector3((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), new THREE.Quaternion(), new THREE.Vector3(Math.max(w, Math.abs(x1 - x0)), Math.max(w, Math.abs(y1 - y0)), Math.max(w, Math.abs(z1 - z0))));
        const key = '0|0|' + h.ch; if (!this.inst.has(key)) this.inst.set(key, []); this.inst.get(key).push({ m, c: h.c });
        if (SCAN) { const gg = GEOS[0]; (this.scanAll || (this.scanAll = [])).push([0, 0, h.ch < 0 ? null : h.ch, gg.boundingBox.clone().applyMatrix4(m), m.elements.slice(), 'hang', h.c]); }
      };
      if (isFinite(best)) { if (best - p.y > 0.5) put(p.x, p.y - 1, p.z, p.x, best + 1, p.z, h.w); continue; }
      // nothing over it: a bracket out of the nearest wall at that height, or failing that a post of its own beside it
      let wall = null, wd = 170;
      for (const [ch, b] of boxes) {
        if (ch !== h.ch || b.min.y > p.y - 4 || b.max.y < p.y + 4 || (b.max.x - b.min.x) * (b.max.z - b.min.z) < 400) continue;
        const qx = Math.max(b.min.x, Math.min(p.x, b.max.x)), qz = Math.max(b.min.z, Math.min(p.z, b.max.z)), d = Math.hypot(qx - p.x, qz - p.z);
        if (d > 0.5 && d < wd) { wd = d; wall = [qx, qz]; }
      }
      if (wall) { const [qx, qz] = wall; put(p.x, p.y - 1, p.z, p.x, p.y + 10, p.z, h.w); const ex = qx + Math.sign(qx - p.x), ez = qz + Math.sign(qz - p.z); if (Math.abs(qx - p.x) > 0.5) put(p.x, p.y + 10, p.z, ex, p.y + 10, p.z, h.w); if (Math.abs(qz - p.z) > 0.5) put(Math.abs(qx - p.x) > 0.5 ? ex : p.x, p.y + 10, p.z, Math.abs(qx - p.x) > 0.5 ? ex : p.x, p.y + 10, ez, h.w); continue; }   // out along one axis, then the other, to the wall
      let ground = -Infinity, px = p.x, pz = p.z;
      for (const [ox, oz] of [[34, 0], [-34, 0], [0, 34], [0, -34]]) {
        let gy = -Infinity; const qx = p.x + ox, qz = p.z + oz;
        for (const [ch, b] of boxes) if (ch === h.ch && qx >= b.min.x && qx <= b.max.x && qz >= b.min.z && qz <= b.max.z && b.max.y <= p.y - 20 && b.max.y > gy) gy = b.max.y;
        if (gy > ground) { ground = gy; px = qx; pz = qz; }
      }
      if (!isFinite(ground)) { if (p.y < 40) { miss++; continue; } ground = 0; px = p.x + 34; pz = p.z; }   // over open water or bare ground: a post down to the waterline
      put(px, ground - 1, pz, px, p.y + 12, pz, Math.max(h.w, 6)); put(p.x, p.y + 10, p.z, px, p.y + 10, pz, h.w); put(p.x, p.y - 1, p.z, p.x, p.y + 10, p.z, h.w);
    }
    if (SCAN && miss) console.warn('hang: ' + miss + ' with nothing over them');
  }
  Box(center, size, color, collide = true, nav = true, yaw = 0) { this.AddInstance(0, center, size, R(0, yaw, 0), color, collide, false, nav); }
  BoxRot(center, size, color, rot, collide = true) { this.AddInstance(0, center, size, rot, color, collide, false, false); }
  Glow(center, size, color, meshId = 0, rot = null) { this.AddInstance(meshId, center, size, rot || R(0, 0, 0), color, false, true, false); }
  Cyl(center, d, h, color, collide = true, nav = true, rot = null) { this.AddInstance(1, center, V(d, d, h), rot || R(0, 0, 0), color, collide, false, nav); }
  Ball(center, size, color, collide = false) { this.AddInstance(2, center, size, R(0, 0, 0), color, collide, false, false); }
  ConeShape(center, size, color, collide = false, rot = null) { this.AddInstance(3, center, size, rot || R(0, 0, 0), color, collide, false, false); }
  Arch(center, size, color, rot = null, collide = false) { this.AddInstance(4, center, size, rot || R(0, 0, 0), color, collide, false, false); }
  Wedge(center, size, color, rot = null, collide = false) { this.AddInstance(5, center, size, rot || R(0, 0, 0), color, collide, false, false); }
  Pyramid(center, size, color, rot = null, collide = false) { this.AddInstance(6, center, size, rot || R(0, 0, 0), color, collide, false, false); }
  Oct(center, size, color, collide = true, nav = true, rot = null) { this.AddInstance(7, center, size, rot || R(0, 0, 0), color, collide, false, nav); }
  Ring(center, size, color, rot = null) { this.AddInstance(8, center, size, rot || R(0, 0, 0), color, false, false, false); }
  // a sculpted shape (see shapeId) at `center`, turned by rot, scaled by s (a number or a UVec), tinted by color
  Shape(key, build, center, rot = null, color = 0xffffff, s = 1, glow = false) { this.AddInstance(shapeId(key, build, true), center, typeof s === 'number' ? V(s, s, s) : s, rot || R(0, 0, 0), color, false, glow, false); }
  // local-frame helper: position from an object's base, yaw and a local offset
  L(base, yaw, x, y, z) { return base.add(R(0, yaw, 0).RotateVector(V(x, y, z))); }
  // (NOTES 457) a level's ground runs on a long way past its edges, for the eye. What can be stood on stops a little past them (this.edge, set
  // while a level is built): it used to run on under the level next door, an unseen floor at 0 over any ground there that was lower than that
  within(g) { const E = this.edge; if (!E) return g; g.computeBoundingBox(); const b = g.boundingBox; if (b.max.x - b.min.x < 9000 && b.max.z - b.min.z < 9000) return g; const p = g.attributes.position; for (let i = 0; i < p.count; i++) { p.setX(i, Math.max(E[0], Math.min(E[1], p.getX(i)))); p.setZ(i, Math.max(E[2], Math.min(E[3], p.getZ(i)))); } g.boundingBox = null; return g; }
  // something you cannot walk through that draws nothing itself: the body of a heap, a statue, a stack of crates
  Solid(center, size, nav = true, yaw = 0) {
    const mx = this._matrix(center, size, yaw ? R(0, yaw, 0) : null), g = this.within(COLGEOS[0].clone().applyMatrix4(mx));
    if (this.carve) { g.computeBoundingBox(); const b = g.boundingBox; if (this.carved(b.min.x, b.min.z, b.max.x, b.max.z)) { if (this.grp) this.grp.hit = true; return; } }
    this.colSolid.push(g);
    if (SCAN || this.recordProps) { g.computeBoundingBox(); (this.scanCol || (this.scanCol = [])).push({ ch: this.chunk, b: g.boundingBox.clone(), st: SCAN_STACK ? new Error().stack.split('\n').slice(2, 6).join('|') : 0, m: SCAN ? mx.elements.slice() : 0 }); }
    if (nav) { const b = new THREE.Box3().setFromBufferAttribute(g.attributes.position); this.game.navBlockBox3(b, 1); if (this.grp) this.grp.nav.push(b); }
  }
  // Anything drawn in this chunk that is chunky enough to look solid where a body walks (a column, a boulder, a lamp post,
  // a cask), and that nothing solid already fills, is made solid: you should never walk through what looks like a thing.
  // Sculpted shapes are left out (cloth hangs, webs and vines part, and the solid ones carry bodies fitted to them).
  // Needs recordProps on while the chunk was built. Returns how many bodies it added.
  solidify(ch) {
    const D = (this.scanDraw || []).filter((d) => d.ch === ch && !d.collide && !d.shape && d.id !== 8), L = (this.scanCol || []).filter((c) => c.ch === ch).map((c) => c.b);
    const inside = (x, y, z) => L.some((q) => x >= q.min.x - 4 && x <= q.max.x + 4 && z >= q.min.z - 4 && z <= q.max.z + 4 && y >= q.min.y - 4 && y <= q.max.y + 4);
    const add = [];
    for (const d of D) {
      const b = d.b, sx = b.max.x - b.min.x, sz = b.max.z - b.min.z, sy = b.max.y - b.min.y;
      if (sy < 40 || Math.min(sx, sz) < 40 || Math.max(sx, sz) > 1600 || d.fill < 0.45) continue;   // a beam or strand laid on a slant fills little of its box
      const cx = (b.min.x + b.max.x) / 2, cz = (b.min.z + b.max.z) / 2; let floor = -1e9;
      for (const q of L) if (cx >= q.min.x && cx <= q.max.x && cz >= q.min.z && cz <= q.max.z && q.max.y <= b.min.y + 12 && q.max.y > floor) floor = q.max.y;
      if (floor < -1e8) continue;
      // something hung overhead (a lantern, a cage, a beam's weight) is a thing to grapple to and bump your head on, not to walk round
      const hung = b.min.y - floor > 150; if (hung && Math.min(sx, sz, sy) < 60) continue;
      const y0 = hung ? b.min.y : Math.max(b.min.y, floor + 20), y1 = hung ? b.max.y : Math.min(b.max.y, floor + 170); if (y1 - y0 < 30) continue;
      let k = 0; const N = 5; for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) if (inside(b.min.x + (sx * (i + 0.5)) / N, (y0 + y1) / 2, b.min.z + (sz * (j + 0.5)) / N)) k++;
      if (k / (N * N) >= 0.6) continue;
      add.push(b); b.hung = hung;
    }
    for (const b of add) { const c = new THREE.Vector3(); b.getCenter(c); const pc = this.chunk; this.chunk = ch; this.Solid(V(c.x, c.z, c.y), V(b.max.x - b.min.x, b.max.z - b.min.z, b.max.y - b.min.y), !b.hung); this.chunk = pc; }
    if (!SCAN) { this.scanDraw = (this.scanDraw || []).filter((d) => d.ch !== ch); this.scanCol = (this.scanCol || []).filter((c) => c.ch !== ch); }
    (this.solidified || (this.solidified = [])).push(...add.map((b) => [ch, Math.round(b.max.x - b.min.x), Math.round(b.max.z - b.min.z), Math.round(b.max.y - b.min.y), Math.round((b.min.x + b.max.x) / 2), Math.round((b.min.z + b.max.z) / 2), Math.round(b.min.y)]));
    return add.length;
  }
  // a solid with a full turn (a roof plane, a leaning beam): blocks movement and shots, never the walking grid
  SolidRot(center, size, rot) {
    const mx = this._matrix(center, size, rot), g = COLGEOS[0].clone().applyMatrix4(mx);
    if (this.carve) { g.computeBoundingBox(); const b = g.boundingBox; if (this.carved(b.min.x, b.min.z, b.max.x, b.max.z)) { if (this.grp) this.grp.hit = true; return; } }
    this.colSolid.push(g);
    if (SCAN || this.recordProps) { g.computeBoundingBox(); (this.scanCol || (this.scanCol = [])).push({ ch: this.chunk, b: g.boundingBox.clone(), st: 0 }); }
  }
  Blocker(center, size) {
    const m = this._matrix(center, size, null);
    this.colBlock.push(COLGEOS[0].clone().applyMatrix4(m));
  }
  Ramp(bottom, top, width, color) {
    const D = top.sub(bottom);
    const len = D.Size();
    const X = D.mul(1 / len);
    const side = cross(V(0, 0, 1), X).GetSafeNormal();
    const up = cross(X, side);
    const thick = 30;
    const center = bottom.add(top).mul(0.5).sub(up.mul(thick * 0.5));
    const rot = RotFromXY(X, side);
    this.AddInstance(0, center, V(len + 20, width, thick), rot, color, true, false, false);
    this.AddInstance(0, center.add(side.mul(width * 0.5)).add(up.mul(45)), V(len, 8, 8), rot, Pal.WoodDark, false, false, false);
    this.AddInstance(0, center.sub(side.mul(width * 0.5)).add(up.mul(45)), V(len, 8, 8), rot, Pal.WoodDark, false, false, false);
  }
  Floor(min, max, z, color) {
    const c = min.add(max).mul(0.5), s = max.sub(min);
    this.AddInstance(0, V(c.X, c.Y, z), V(s.X, s.Y, 2), R(0, 0, 0), color, false, false, false);
  }
  Wall(A, B, height, thick, color, gaps, zoneWall, cap = Pal.AdobeDark, lintel = Pal.WoodDark) {
    const D = B.sub(A); const len = D.Size(); const dir = D.mul(1 / len);
    const yaw = Math.atan2(dir.Y, dir.X) * 180 / Math.PI;
    const sorted = [...gaps].sort((a, b) => a.X - b.X);
    let cursor = 0;
    const seg = (s0, s1) => {
      if (s1 - s0 < 1) return;
      const mid = A.add(dir.mul((s0 + s1) * 0.5));
      this.Box(V(mid.X, mid.Y, height * 0.5), V(s1 - s0, thick, height), color, true, true, yaw);
      this.Box(V(mid.X, mid.Y, height + 15), V(s1 - s0, thick + 30, 30), cap, true, false, yaw);
      if (zoneWall) this.ZoneCeiling(mid, s1 - s0, thick, height, dir);
    };
    for (const G of sorted) {
      seg(cursor, G.X);
      if (zoneWall) {
        const mid = A.add(dir.mul((G.X + G.Y) * 0.5));
        this.ZoneCeiling(mid, G.Y - G.X, thick, height, dir);
        this.Box(V(mid.X, mid.Y, height + 15), V(G.Y - G.X + 60, thick + 40, 40), lintel, true, false, yaw);
      }
      cursor = G.Y;
    }
    seg(cursor, len);
  }
  BoxYaw(center, size, color, yaw, collide = true) { this.AddInstance(0, center, size, R(0, yaw, 0), color, collide, false, false); }
  // Invisible wall above a zone wall. It is a switchable blocker, not baked collision: when the zones on both sides
  // are unlocked it is turned off, so you can go over the top (rooftops, grapple, wall-run) as well as through the door.
  ZoneCeiling(mid, len, thick, height, dir) {
    if (this.xf) { mid = this.T(mid); dir = this.Tdir(dir); height += this.xf.dz; }
    const alongX = Math.abs(dir.X) > 0.7, hx = (alongX ? len : thick) / 2, hy = (alongX ? thick : len) / 2;
    const box = new THREE.Box3(new THREE.Vector3(mid.X - hx, height, mid.Y - hy), new THREE.Vector3(mid.X + hx, height + 5000, mid.Y + hy));
    const zoneOf = (x, y) => this.game.zones.findIndex((Z, i) => i !== this.game.casinoZone && x >= Z.min.X && x <= Z.max.X && y >= Z.min.Y && y <= Z.max.Y);
    const nx = alongX ? 0 : 1, ny = alongX ? 1 : 0;
    const a = zoneOf(mid.X - nx * 250, mid.Y - ny * 250), b = zoneOf(mid.X + nx * 250, mid.Y + ny * 250);
    (this.game.zoneCeilings = this.game.zoneCeilings || []).push({ blk: this.game.phys.addDoor(box), a, b });
  }
  BlockerYaw(center, size, yaw) {
    const m = this._matrix(center, size, R(0, yaw, 0));
    this.colBlock.push(COLGEOS[0].clone().applyMatrix4(m));
  }

  // ------------------------------------------------------------------ sprites (three space helpers)
  spriteAt(name, center3, right3, up3, w, h, tint = [1, 1, 1, 1], kind = 'sprite') {
    const b = this.statics[kind], ch = this.chunk === undefined || this.chunk === null ? -1 : this.chunk;
    // every static sprite is kept with its chunk, so showChunk can draw only the ones of the place you are in
    (this.staticRec || (this.staticRec = [])).push([kind, sprite(name), center3.clone(), right3.clone(), up3.clone(), w, h, tint.slice(), ch]);
    if (this.shownChunk === undefined || ch < 0 || this.shownChunk < 0 || ch === this.shownChunk) b.pushBasis(sprite(name), center3, right3, up3, w, h, tint[0], tint[1], tint[2], tint[3], 0, 0, kind === 'add' ? 1 : 0);
  }
  Foliage(name, base, height, aspect = 1, tint = [1, 1, 1, 1]) {
    base = this.T(base);
    const yaw = FMath.FRandRange(0, Math.PI);
    const c = base.to3().add(new THREE.Vector3(0, height * 0.5, 0));
    const up = new THREE.Vector3(0, 1, 0);
    for (let i = 0; i < 2; i++) {
      const a = yaw + i * Math.PI / 2;
      const right = new THREE.Vector3(Math.cos(a), 0, Math.sin(a));
      this.spriteAt(name, c, right, up, height * aspect, height, tint, 'sprite');
    }
  }
  // normal in UE space
  SurfaceDecal(name, point, normal, size, spin, tint = [1, 1, 1, 1], kind = 'sprite') {
    if (this.xf) { point = this.T(point); normal = this.Tdir(normal); }
    const n = normal.GetSafeNormal().to3();
    const ref = Math.abs(n.y) > 0.9 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0);
    // wall decals: texture up = world up, right along the wall
    let up = ref.clone().addScaledVector(n, -ref.dot(n)).normalize();
    let right = new THREE.Vector3().crossVectors(up, n).normalize();
    if (spin) {
      const q = new THREE.Quaternion().setFromAxisAngle(n, spin * Math.PI / 180);
      up.applyQuaternion(q); right.applyQuaternion(q);
    }
    const c = point.to3().addScaledVector(n, 1.2 + (this.decalSerial++ % 6) * 0.25);
    this.spriteAt(name, c, right, up, size.X, size.Y, tint, kind);
  }
  GlowCross(center, color, size, strength) {
    const c = this.T(center).to3();
    const t = [color.r, color.g, color.b, strength];
    const up = new THREE.Vector3(0, 1, 0);
    this.spriteAt('FX_Glow', c, new THREE.Vector3(1, 0, 0), up, size, size, t, 'add');
    this.spriteAt('FX_Glow', c, new THREE.Vector3(0, 0, 1), up, size, size, t, 'add');
    this.spriteAt('FX_Glow', c, new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 0, 1), size, size, t, 'add');
  }
  GroundAt(XY) {
    const hit = this.game.phys.raycastDown(new THREE.Vector3(XY.X, 4000, XY.Y), 4300);
    if (!hit) return null;
    return { p: new UVec(hit.point.x, hit.point.z, hit.point.y), n: new UVec(hit.normal.x, hit.normal.z, hit.normal.y) };
  }
  Lamp(loc, color, intensity, radius, bulb) {
    if (this.carve) { const q = this.T(loc).to3(); if (this.carved(q.x - 20, q.z - 20, q.x + 20, q.z + 20)) return; }
    if (bulb) this.AddInstance(2, loc, V(30), R(0, 0, 0), Pal.Bulb, false, true, false);
    const c = lin(color);
    this.pendingLamps.push({ loc: this.T(loc), c, radius, ch: this.chunk });
  }
  _finishLamps() {
    this.xf = null;
    const pc = this.chunk;
    for (const L of this.pendingLamps) {
      this.chunk = L.ch;   // its halo and ground glow belong to the chunk the lamp was hung in
      // (NOTES 204) A lamp used to be three big flat glow cards crossed in the air: bright, and plainly flat from most
      // sides. Now it is a real light on what is near it (lights.js) and one small soft halo that always faces the eye
      // (drawn each frame by game.render from this list).
      { const p3 = L.loc.to3(), col = new THREE.Color(L.c.r, L.c.g, L.c.b), ch = L.ch === undefined || L.ch === null ? -1 : L.ch;
        (this.halos || (this.halos = [])).push({ p: p3, c: col, s: Math.min(190, Math.max(90, L.radius * 0.2)), ch });
        Lights.record(this, p3, Math.min(110, Math.max(40, L.radius * 0.1)), col, ch); }
      const g = this.GroundAt(V2(L.loc.X, L.loc.Y));
      if (g && L.loc.Z - g.p.Z < 900 && L.loc.Z > g.p.Z) {
        this.SurfaceDecal('FX_Glow', g.p, g.n, V2(L.radius * 1.1, L.radius * 1.1), 0, [L.c.r, L.c.g, L.c.b, 0.14], 'add');   // faint: the lamp's own light does this job now
      }
    }
    this.chunk = pc;
  }
  Sign(loc, yaw, text, color, size) {
    const col = `rgb(${Math.round(color.r * 255)},${Math.round(color.g * 255)},${Math.round(color.b * 255)})`;
    const m = textMesh(String(text), size, col, 0.6);
    if (this.xf) { loc = this.T(loc); yaw += this.xf.yaw; }
    const rot = R(0, yaw, 0);
    const n = rot.RotateVector(V(1, 0, 0)).to3();
    const r = rot.RotateVector(V(0, -1, 0)).to3();
    const mat = new THREE.Matrix4().makeBasis(r, new THREE.Vector3(0, 1, 0), n);
    m.quaternion.setFromRotationMatrix(mat);
    m.position.copy(loc.to3());
    m.userData.text = String(text); m.userData.chunk = this.chunk == null ? -1 : this.chunk; this.signs.add(m);
  }

  // ------------------------------------------------------------------ set pieces
  Building(Min, Max, Height, WallColor, RoofColor, TrimColor, FacadeDir, Name) {
    const C = Min.add(Max).mul(0.5), S = Max.sub(Min);
    this.Box(V(C.X, C.Y, Height * 0.5), V(S.X, S.Y, Height), WallColor);
    this.Box(V(C.X, C.Y, Height + 10), V(S.X + 20, S.Y + 20, 20), RoofColor, true, false);
    this.Box(V(C.X, Min.Y + 10, Height + 50), V(S.X + 20, 20, 60), TrimColor, true, false);
    this.Box(V(C.X, Max.Y - 10, Height + 50), V(S.X + 20, 20, 60), TrimColor, true, false);
    this.Box(V(Min.X + 10, C.Y, Height + 50), V(20, S.Y + 20, 60), TrimColor, true, false);
    this.Box(V(Max.X - 10, C.Y, Height + 50), V(20, S.Y + 20, 60), TrimColor, true, false);
    this.Box(V(C.X, C.Y, 20), V(S.X + 16, S.Y + 16, 40), TrimColor, true, false);
    this.pendingBuildings.push([Min, Max, Height, FacadeDir]);
    if (FacadeDir === 0) return;
    const bX = Math.abs(FacadeDir) === 1;
    const Sgn = FacadeDir > 0 ? 1 : -1;
    const FaceCoord = bX ? (Sgn > 0 ? Max.X : Min.X) : (Sgn > 0 ? Max.Y : Min.Y);
    const SpanMin = bX ? Min.Y : Min.X, SpanMax = bX ? Max.Y : Max.X, Span = SpanMax - SpanMin;
    const At = (along, out, z) => (bX ? V(FaceCoord + out * Sgn, along, z) : V(along, FaceCoord + out * Sgn, z));
    const Sz = (along, out, z) => (bX ? V(out, along, z) : V(along, out, z));
    const Mid = (SpanMin + SpanMax) * 0.5;
    this.Box(At(Mid, 4, 140), Sz(160, 8, 280), Pal.WoodDark, false, false);
    const Windows = Math.max(1, Math.trunc(Span / 450));
    for (let i = 0; i < Windows; i++) {
      const A = SpanMin + Span * (i + 0.5) / Windows;
      if (Math.abs(A - Mid) < 200) continue;
      this.Glow(At(A, 4, 190), Sz(150, 6, 120), 0xFFB86A);
      this.Box(At(A, 8, 190), Sz(10, 6, 120), Pal.WoodDark, false, false);
      this.Box(At(A, 8, 125), Sz(170, 12, 12), Pal.WoodDark, false, false);
      if (Height > 500) {
        this.Glow(At(A, 4, Height - 170), Sz(110, 6, 110), 0xFFC98A);
        this.Box(At(A, 8, Height - 105), Sz(130, 12, 12), Pal.WoodDark, false, false);
      }
    }
    this.Box(At(Mid, 130, 330), Sz(Span - 60, 260, 18), TrimColor, true, false);
    for (let i = 0; i < 4; i++) {
      const A = SpanMin + 60 + (Span - 120) * i / 3;
      this.Box(At(A, 250, 160), Sz(18, 18, 320), Pal.WoodDark, false, false);
    }
    this.Box(At(Mid, 0, Height + 110), Sz(Span * 0.7, 30, 160), WallColor, true, false);
    this.Box(At(Mid, 18, Height + 110), Sz(Span * 0.6, 6, 110), Pal.Cream, false, false);
    const SignYaw = bX ? (Sgn > 0 ? 0 : 180) : (Sgn > 0 ? 90 : -90);
    this.Sign(At(Mid, 24, Height + 110), SignYaw, Name, { r: 70 / 255, g: 35 / 255, b: 25 / 255 }, 70);
    this.Lamp(At(Mid, 90, 300), { r: 1, g: 0.7, b: 0.4 }, 8, 700, true);
  }
  StreetLamp(Base, Yaw) {
    this.Cyl(Base.add(V(0, 0, 200)), 16, 400, Pal.MetalDark, true, false);
    const Arm = R(0, Yaw, 0).RotateVector(V(60, 0, 0));
    this.Box(Base.add(V(0, 0, 395)).add(Arm.mul(0.5)), V(80, 10, 10), Pal.MetalDark, false, false, Yaw);
    this.ConeShape(Base.add(V(0, 0, 380)).add(Arm), V(50, 50, 30), Pal.MetalDark);
    this.Lamp(Base.add(V(0, 0, 355)).add(Arm), { r: 1, g: 0.72, b: 0.42 }, 10, 900, true);
  }
  Barrel(Base, Color) {
    this.Cyl(Base.add(V(0, 0, 55)), 70, 110, Color, true, true);
    this.Cyl(Base.add(V(0, 0, 30)), 74, 8, Pal.MetalDark, false, false);
    this.Cyl(Base.add(V(0, 0, 85)), 74, 8, Pal.MetalDark, false, false);
  }
  Crate(Base, Size) {
    const c = Base.add(V(0, 0, Size * 0.5));
    this.Box(c, V(Size), Pal.Wood);
    const t = Size * 0.09, e = Size + 4;
    // frame edges + a diagonal brace on two faces
    for (const [x, y] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) this.Box(c.add(V(x * (Size * 0.5 - t * 0.4), y * (Size * 0.5 - t * 0.4), 0)), V(t, t, e), Pal.WoodDark, false, false);
    for (const z of [1, -1]) {
      this.Box(c.add(V(0, Size * 0.5 - t * 0.4, z * (Size * 0.5 - t * 0.4))), V(e, t, t), Pal.WoodDark, false, false);
      this.Box(c.add(V(0, -Size * 0.5 + t * 0.4, z * (Size * 0.5 - t * 0.4))), V(e, t, t), Pal.WoodDark, false, false);
      this.Box(c.add(V(Size * 0.5 - t * 0.4, 0, z * (Size * 0.5 - t * 0.4))), V(t, e, t), Pal.WoodDark, false, false);
      this.Box(c.add(V(-Size * 0.5 + t * 0.4, 0, z * (Size * 0.5 - t * 0.4))), V(t, e, t), Pal.WoodDark, false, false);
    }
    this.BoxRot(c.add(V(Size * 0.5 + 1, 0, 0)), V(t * 0.6, Size * 1.25, t), Pal.WoodDark, R(0, 0, 45), false);
    this.BoxRot(c.add(V(0, Size * 0.5 + 1, 0)), V(Size * 1.25, t * 0.6, t), Pal.WoodDark, R(45, 0, 0), false);
  }
  Cactus(Base, H) {
    this.Blocker(Base.add(V(0, 0, H * 0.5)), V(60, 60, H));
    this.game.navBlockBox3(new THREE.Box3(new THREE.Vector3(Base.X - 30, 0, Base.Y - 30), new THREE.Vector3(Base.X + 30, H, Base.Y + 30)), 1);
    this.Foliage(FMath.RandBool() ? 'P_Cactus_0' : 'P_Cactus_1', Base.sub(V(0, 0, 4)), H * 1.25, 0.8);
  }
  PalmTree(Base, H) {
    const Segs = 7;
    let P = Base;
    const lean = FMath.FRandRange(0, 360);
    const ld = R(0, lean, 0).Vector();
    for (let i = 0; i < Segs; i++) {
      const bend = (i / Segs) * (i / Segs) * 90;
      const Next = P.add(ld.mul(bend * 0.6)).add(V(0, 0, H / Segs));
      const D = Next.sub(P);
      this.AddInstance(7, P.add(Next).mul(0.5), V(48 - i * 3.5, 48 - i * 3.5, D.Size() + 4), RotFromXY(cross(V(0, 0, 1), D.GetSafeNormal()).Size() > 0.01 ? cross(D.GetSafeNormal(), cross(V(0, 0, 1), D.GetSafeNormal())).GetSafeNormal() : V(1, 0, 0), cross(V(0, 0, 1), D.GetSafeNormal()).Size() > 0.01 ? cross(V(0, 0, 1), D.GetSafeNormal()).GetSafeNormal() : V(0, 1, 0)), i % 2 ? 0x8A6A4A : 0x6E5236, i < 2, false);
      P = Next;
    }
    this.Blocker(Base.add(V(0, 0, 200)), V(50, 50, 400));
    this.game.navBlockBox3(new THREE.Box3(new THREE.Vector3(Base.X - 25, 0, Base.Y - 25), new THREE.Vector3(Base.X + 25, 400, Base.Y + 25)), 1);
    // drooping fronds: three tapering segments each, bending further down toward the tip
    const leaf = [0x3E8A3A, 0x34763A, 0x4C9A44];
    for (let k = 0; k < 9; k++) {
      const yaw = k * 40 + FMath.FRandRange(-10, 10);
      let at = P.add(V(0, 0, 6));
      let pitch = k % 2 ? 18 : 6;
      const widths = [70, 56, 34];
      for (let sgi = 0; sgi < 3; sgi++) {
        const len = 115 - sgi * 10;
        const dir = R(pitch, yaw, 0).Vector();
        const c = at.add(dir.mul(len * 0.5));
        this.AddInstance(0, c, V(len + 8, widths[sgi], 6), R(pitch, yaw, 0), leaf[(k + sgi) % 3], false, false, false);
        // centre rib
        this.AddInstance(0, c.add(V(0, 0, 4)), V(len + 8, 6, 4), R(pitch, yaw, 0), 0x2E5A2A, false, false, false);
        at = at.add(dir.mul(len));
        pitch -= 24;
      }
    }
    for (let i = 0; i < 3; i++) this.Ball(P.add(R(0, i * 120, 0).RotateVector(V(26, 0, -24))), V(34), 0x5A3A1E, false);
  }
  DeadTree(Base, H) {
    this.Cyl(Base.add(V(0, 0, H * 0.25)), 46, H * 0.5, 0x3A2E2A, true, true);
    this.Foliage('P_DeadTree', Base.sub(V(0, 0, 4)), H * 1.5, 1.0, [0.9, 0.86, 0.86, 1]);
  }
  Car(Base, Yaw, Color) {
    // 1930s pickup: rounded fenders, long hood with grille, cab with glass, wooden-sided bed
    const L = (x, y, z) => this.L(Base, Yaw, x, y, z);
    const rot = R(0, Yaw, 0);
    const chrome = 0xC8CCD4, glass = 0x26323E, dark = 0x24201E;
    const body = Color;
    const trim = new THREE.Color().setHex(Color, THREE.NoColorSpace).multiplyScalar(0.72).getHex(THREE.NoColorSpace);
    this.BlockerYaw(L(0, 0, 100), V(470, 190, 200), Yaw);
    { const r = 250; this.game.NavBlockBox(this.Tbox({ min: Base.sub(V(r * 0.8, r * 0.8, 0)), max: Base.add(V(r * 0.8, r * 0.8, 200)) }), 1); }
    this.AddInstance(0, L(0, 0, 46), V(430, 150, 18), rot, dark, true, false, false);           // chassis
    for (const sy of [-1, 1]) this.AddInstance(0, L(20, sy * 88, 44), V(160, 26, 8), rot, dark, false, false, false); // running boards
    for (const [wx, wy] of [[150, 1], [150, -1], [-150, 1], [-150, -1]]) {
      this.AddInstance(1, L(wx, wy * 84, 38), V(76, 76, 26), R(0, Yaw, 90), 0x18161A, false, false, false);   // tyre
      this.AddInstance(1, L(wx, wy * 98, 38), V(36, 36, 4), R(0, Yaw, 90), chrome, false, false, false);     // hubcap
      this.AddInstance(4, L(wx, wy * 80, 44), V(108, 40, 54), rot, trim, false, false, false);             // fender
    }
    this.AddInstance(0, L(140, 0, 86), V(170, 118, 62), rot, body, true, false, false);         // hood
    this.AddInstance(4, L(140, 0, 116), V(166, 116, 18), R(0, Yaw + 90, 0), body, false, false, false); // rounded hood top
    this.AddInstance(0, L(228, 0, 88), V(10, 96, 76), rot, chrome, false, false, false);         // grille
    for (let i = 0; i < 5; i++) this.AddInstance(0, L(234, -36 + i * 18, 88), V(4, 4, 66), rot, 0x6A6E76, false, false, false);
    for (const sy of [-1, 1]) {
      this.AddInstance(2, L(214, sy * 72, 104), V(26), rot, chrome, false, false, false);
      this.AddInstance(2, L(224, sy * 72, 104), V(10, 20, 20), rot, Pal.Bulb, false, true, false);    // headlights
    }
    this.AddInstance(0, L(244, 0, 58), V(12, 196, 14), rot, chrome, false, false, false);        // bumpers
    this.AddInstance(0, L(-244, 0, 58), V(12, 196, 14), rot, chrome, false, false, false);
    // cab
    this.AddInstance(0, L(10, 0, 100), V(114, 164, 60), rot, body, true, false, false);
    this.AddInstance(0, L(10, 0, 152), V(104, 158, 46), rot, glass, false, false, false);
    for (const [px, py] of [[62, 1], [62, -1], [-42, 1], [-42, -1]]) this.AddInstance(0, L(px, py * 78, 152), V(10, 8, 46), rot, body, false, false, false);
    this.AddInstance(0, L(10, 0, 181), V(120, 166, 14), rot, body, false, false, false);
    this.AddInstance(4, L(10, 0, 188), V(166, 118, 14), R(0, Yaw + 90, 0), body, false, false, false);
    // bed with plank sides
    this.AddInstance(0, L(-150, 0, 70), V(170, 166, 12), rot, Pal.WoodDark, false, false, false);
    for (const sy of [-1, 1]) {
      this.AddInstance(0, L(-150, sy * 80, 100), V(172, 8, 50), rot, Pal.Wood, false, false, false);
      this.AddInstance(0, L(-150, sy * 82, 112), V(174, 4, 4), rot, Pal.WoodDark, false, false, false);
    }
    this.AddInstance(0, L(-234, 0, 100), V(8, 166, 50), rot, Pal.Wood, false, false, false);
    this.AddInstance(0, L(-150, 20, 96), V(60, 50, 40), R(0, Yaw + 20, 0), Pal.Wood, false, false, false);   // cargo crate
    this.AddInstance(0, L(-236, 0, 120), V(4, 120, 6), rot, trim, false, false, false);
  }
  Wagon(Base, Yaw) {
    // covered wagon: plank bed, canvas bonnet over hoops, spoked wheels, tongue and a water barrel
    const L = (x, y, z) => this.L(Base, Yaw, x, y, z);
    const rot = R(0, Yaw, 0), across = R(0, Yaw + 90, 0);
    this.BlockerYaw(L(0, 0, 150), V(420, 210, 300), Yaw);
    this.game.NavBlockBox(this.Tbox({ min: Base.sub(V(220, 220, 0)), max: Base.add(V(220, 220, 300)) }), 1);
    this.AddInstance(0, L(0, 0, 110), V(380, 160, 24), rot, Pal.WoodDark, true, false, false);
    for (const sy of [-1, 1]) {
      this.AddInstance(0, L(0, sy * 82, 140), V(384, 10, 56), rot, Pal.Wood, false, false, false);
      for (let i = 0; i < 4; i++) this.AddInstance(0, L(-150 + i * 100, sy * 88, 140), V(10, 4, 58), rot, Pal.WoodDark, false, false, false);
    }
    for (const sx of [-1, 1]) this.AddInstance(0, L(sx * 190, 0, 140), V(10, 160, 56), rot, Pal.Wood, false, false, false);
    // canvas bonnet + hoops + dark open back
    this.AddInstance(4, L(-10, 0, 168), V(184, 330, 200), across, Pal.Cream, false, false, false);
    for (let i = 0; i < 4; i++) this.AddInstance(4, L(-150 + i * 95, 0, 166), V(190, 10, 206), across, 0xC8B898, false, false, false);
    this.AddInstance(4, L(-176, 0, 170), V(150, 4, 168), across, 0x2A2420, false, false, false);
    // wheels: rim ring, hub, six spokes
    for (const [wx, wy, d] of [[130, 1, 110], [130, -1, 110], [-130, 1, 140], [-130, -1, 140]]) {
      const c = L(wx, wy * 92, d * 0.5);
      this.AddInstance(8, c, V(d, 10, d), rot, Pal.WoodDark, false, false, false);
      this.AddInstance(1, c, V(24, 24, 16), R(0, Yaw, 90), 0x3A2A20, false, false, false);
      for (let k = 0; k < 3; k++) this.AddInstance(0, c, V(d * 0.9, 5, 6), R(k * 60, Yaw, 0), Pal.Wood, false, false, false);
    }
    this.AddInstance(1, L(130, 0, 55), V(10, 10, 200), R(0, Yaw, 90), Pal.WoodDark, false, false, false);   // axles
    this.AddInstance(1, L(-130, 0, 70), V(10, 10, 200), R(0, Yaw, 90), Pal.WoodDark, false, false, false);
    this.AddInstance(0, L(290, 0, 70), V(200, 10, 10), R(-12, Yaw, 0), Pal.WoodDark, false, false, false);   // tongue
    this.AddInstance(0, L(380, 0, 52), V(10, 120, 10), rot, Pal.WoodDark, false, false, false);
    this.Barrel(L(40, 120, 0), 0x6A4A30);
  }
  Headstone(Base, Yaw, Style) {
    const L = (x, y, z) => this.L(Base, Yaw, x, y, z);
    const rot = R(0, Yaw, 0), across = R(0, Yaw + 90, 0);
    if (Style === 0) {
      // arched tablet on a plinth
      this.AddInstance(0, L(0, 0, 10), V(44, 84, 20), rot, Pal.StoneDark, true, false, true);
      this.AddInstance(0, L(0, 0, 60), V(26, 70, 80), rot, Pal.Stone, true, false, false);
      this.AddInstance(4, L(0, 0, 100), V(70, 26, 36), across, Pal.Stone, false, false, false);
      this.AddInstance(0, L(14, 0, 70), V(2, 40, 6), rot, Pal.StoneDark, false, false, false);
      this.AddInstance(0, L(14, 0, 82), V(2, 30, 4), rot, Pal.StoneDark, false, false, false);
    } else if (Style === 1) {
      // wooden cross on a cairn
      this.AddInstance(7, L(0, 0, 12), V(60, 60, 24), rot, Pal.StoneDark, true, false, true);
      this.AddInstance(0, L(0, 0, 80), V(14, 14, 140), rot, 0x6A5038, true, false, false);
      this.AddInstance(0, L(0, 0, 112), V(14, 74, 14), rot, 0x6A5038, false, false, false);
    } else {
      // obelisk
      this.AddInstance(0, L(0, 0, 12), V(66, 66, 24), rot, Pal.StoneDark, true, false, true);
      this.AddInstance(0, L(0, 0, 34), V(50, 50, 20), rot, Pal.Stone, true, false, false);
      this.AddInstance(0, L(0, 0, 100), V(30, 30, 112), rot, Pal.Stone, true, false, false);
      this.AddInstance(6, L(0, 0, 170), V(30, 30, 28), rot, Pal.Stone, false, false, false);
    }
    // grave mound
    this.AddInstance(4, L(110, 0, 2), V(90, 170, 30), across, 0x7A5A3E, false, false, false);
  }
  Boxcar(Center, Length, Color) {
    this.Box(Center.add(V(0, 0, 45)), V(220, Length - 100, 70), Pal.MetalDark);
    this.Box(Center.add(V(0, 0, 270)), V(320, Length, 360), Color, true, false);
    this.Box(Center.add(V(0, 0, 458)), V(330, Length + 10, 16), Pal.RoofDark, true, false);
    for (let i = 0; i < 4; i++) {
      const Y = (i < 2 ? -1 : 1) * (Length * 0.5 - 140) + ((i % 2) ? 60 : -60);
      this.Cyl(Center.add(V(-110, Y, 40)), 70, 20, 0x222222, false, false, R(0, 0, 90));
      this.Cyl(Center.add(V(110, Y, 40)), 70, 20, 0x222222, false, false, R(0, 0, 90));
    }
    this.Box(Center.add(V(-162, 0, 260)), V(6, 300, 280), Pal.WoodDark, false, false);
    this.Box(Center.add(V(162, 0, 260)), V(6, 300, 280), Pal.WoodDark, false, false);
    for (let i = 0; i < 6; i++) {
      const Y = -Length * 0.5 + Length * (i + 0.5) / 6;
      if (Math.abs(Y) < 200) continue;
      this.Box(Center.add(V(0, Y, 270)), V(330, 12, 360), Pal.RoofDark, false, false);
    }
    for (const sx of [-1, 1]) {
      this.Box(Center.add(V(sx * 166, 0, 412)), V(6, 340, 10), Pal.MetalDark, false, false);    // door rail
      this.Box(Center.add(V(sx * 166, 0, 108)), V(6, 340, 10), Pal.MetalDark, false, false);
      for (let r = 0; r < 7; r++) this.Box(Center.add(V(sx * 166, Length * 0.5 - 40, 120 + r * 46)), V(6, 50, 6), Pal.MetalDark, false, false); // ladder
    }
    this.Box(Center.add(V(0, 0, 470)), V(60, Length - 40, 8), Pal.WoodDark, false, false);     // roof walk
    this.game.NavBlockBox(this.Tbox({ min: Center.add(V(-160, -Length * 0.5, 0)), max: Center.add(V(160, Length * 0.5, 450)) }), 1);
  }
  Mesa(Center, Size, Height) {
    // layered butte: strata stepping in as they rise, each tier a little skewed, a darker band under each lip
    const tiers = Height > 600 ? 4 : 3;
    const cols = [Pal.RockA, Pal.RockB, Pal.RedRock, Pal.RockB];
    let z = 0;
    for (let t = 0; t < tiers; t++) {
      const h = Height / tiers;
      const shrink = t * 70;
      const sx = Size.X - shrink - FMath.FRandRange(0, 40), sy = Size.Y - shrink - FMath.FRandRange(0, 40);
      const yaw = FMath.FRandRange(-6, 6);
      const off = V(FMath.FRandRange(-20, 20), FMath.FRandRange(-20, 20), 0);
      this.Box(V(Center.X + off.X, Center.Y + off.Y, z + h * 0.5), V(sx, sy, h), cols[t % cols.length], true, t === 0, yaw);
      this.Box(V(Center.X + off.X, Center.Y + off.Y, z + h - 8), V(sx + 16, sy + 16, 16), 0x7A3A22, true, false, yaw);
      // eroded chunks clinging to the sides
      for (let k = 0; k < 2; k++) {
        const side = (k + t) % 4;
        const along = FMath.FRandRange(-0.35, 0.35);
        const p = side < 2 ? V(Center.X + (side ? 1 : -1) * sx * 0.5, Center.Y + along * sy, z + h * 0.45) : V(Center.X + along * sx, Center.Y + (side === 3 ? 1 : -1) * sy * 0.5, z + h * 0.45);
        this.Box(p, V(FMath.FRandRange(90, 170), FMath.FRandRange(90, 170), h * FMath.FRandRange(0.6, 0.9)), cols[(t + 1) % cols.length], true, false, FMath.FRandRange(0, 90));
      }
      z += h;
    }
    this.Box(V(Center.X, Center.Y, Height + 6), V(Size.X - tiers * 70 + 10, Size.Y - tiers * 70 + 10, 12), 0xC98A52, true, false);
    for (let i = 0; i < 4; i++) {
      const a = FMath.FRandRange(0, Math.PI * 2);
      const r = Math.max(Size.X, Size.Y) * 0.5 + 60;
      this.Ball(V(Center.X + Math.cos(a) * r, Center.Y + Math.sin(a) * r, 30), V(FMath.FRandRange(110, 200), FMath.FRandRange(110, 200), FMath.FRandRange(80, 130)), Pal.RockA, true);
    }
    if (Height > 500) this.Pyramid(V(Center.X + Size.X * 0.2, Center.Y - Size.Y * 0.15, Height + 90), V(120, 120, 180), Pal.RockB, R(0, 20, 0), true);
  }
  Mausoleum(Base, W, D, H, Yaw, Name) {
    // stone tomb: stepped plinth, block with a portico of octagonal columns, pediment, iron door
    const L = (x, y, z) => this.L(Base, Yaw, x, y, z);
    const rot = R(0, Yaw, 0), across = R(0, Yaw + 90, 0);
    this.AddInstance(0, L(0, 0, 15), V(D + 120, W + 120, 30), rot, Pal.StoneDark, true, false, true);
    this.AddInstance(0, L(20, 0, 40), V(D + 60, W + 60, 20), rot, Pal.Stone, true, false, false);
    this.AddInstance(0, L(-30, 0, 50 + H * 0.5), V(D - 60, W, H), rot, Pal.Stone, true, false, true);
    this.AddInstance(0, L(-30, 0, 50 + H + 14), V(D - 20, W + 40, 28), rot, Pal.StoneDark, true, false, false);
    this.AddInstance(5, L(-30, 0, 50 + H + 28 + 60), V(W + 40, D - 20, 120), across, Pal.StoneDark, false, false, false);
    // portico
    const fx = D * 0.5 - 30;
    this.AddInstance(0, L(fx, 0, 50 + H - 20), V(70, W + 20, 40), rot, Pal.StoneDark, false, false, false);
    this.AddInstance(5, L(fx + 6, 0, 50 + H + 40), V(W + 20, 70, 80), across, Pal.Stone, false, false, false);
    for (const sy of [-1, 1]) for (const k of [0, 1]) {
      const y = sy * (W * 0.5 - 30 - k * 70);
      this.AddInstance(7, L(fx, y, 50 + (H - 40) * 0.5), V(36, 36, H - 40), rot, 0xA8A8AE, true, false, false);
      this.AddInstance(0, L(fx, y, 56), V(46, 46, 12), rot, Pal.StoneDark, false, false, false);
    }
    // door: dark recess, iron frame and bars, little cross above
    const dx = D * 0.5 - 60 + 1;
    this.AddInstance(0, L(-30 + (D - 60) * 0.5 + 2, 0, 50 + 120), V(6, 130, 240), rot, 0x141216, false, false, false);
    this.AddInstance(4, L(-30 + (D - 60) * 0.5 + 2, 0, 50 + 240), V(130, 6, 56), across, 0x141216, false, false, false);
    for (let i = 0; i < 4; i++) this.AddInstance(0, L(-30 + (D - 60) * 0.5 + 6, -45 + i * 30, 50 + 120), V(4, 6, 236), rot, 0x4A4E56, false, false, false);
    this.AddInstance(0, L(-30 + (D - 60) * 0.5 + 6, 0, 50 + 200), V(4, 130, 6), rot, 0x4A4E56, false, false, false);
    this.AddInstance(0, L(fx + 40, 0, 50 + H + 70), V(6, 8, 50), rot, Pal.Gold, false, false, false);
    this.AddInstance(0, L(fx + 40, 0, 50 + H + 80), V(6, 30, 8), rot, Pal.Gold, false, false, false);
    if (Name) this.Sign(L(fx + 40, 0, 50 + H - 22), Yaw, Name, { r: 0.18, g: 0.17, b: 0.2 }, 22);
    void dx;
  }
  Fountain(F) {
    // tiered plaza fountain: octagonal basin with a lip, water, column, two bowls, gold finial and spray
    this.Oct(F.add(V(0, 0, 26)), V(720, 720, 52), Pal.Cream, true, true);
    for (let i = 0; i < 8; i++) {
      const d = R(0, i * 45, 0).Vector();
      this.AddInstance(0, F.add(d.mul(342)).add(V(0, 0, 64)), V(40, 290, 28), R(0, i * 45, 0), 0xD8C8A8, false, false, false);
    }
    this.Glow(F.add(V(0, 0, 56)), V(660, 660, 6), Pal.Water, 7);
    this.Oct(F.add(V(0, 0, 150)), V(80, 80, 200), Pal.Cream, true, false);
    this.ConeShape(F.add(V(0, 0, 230)), V(300, 300, 70), Pal.Cream, false, R(180, 0, 0));
    this.Cyl(F.add(V(0, 0, 265)), 300, 8, 0xD8C8A8, false, false);
    this.Glow(F.add(V(0, 0, 262)), V(270, 270, 4), Pal.Water, 1);
    this.Oct(F.add(V(0, 0, 320)), V(46, 46, 110), Pal.Cream, false, false);
    this.ConeShape(F.add(V(0, 0, 380)), V(150, 150, 40), Pal.Cream, false, R(180, 0, 0));
    this.Glow(F.add(V(0, 0, 398)), V(130, 130, 4), Pal.Water, 1);
    this.Ball(F.add(V(0, 0, 420)), V(36), Pal.Gold);
    // water spilling over the bowl lips: each stream arcs out from the lip and falls, with a splash where it lands
    const stream = (yaw, pts, w) => {
      const d = R(0, yaw, 0).Vector();
      const P = pts.map(([r, z]) => F.add(d.mul(r)).add(V(0, 0, z)));
      for (let k = 0; k < P.length - 1; k++) {
        const h = Math.hypot(pts[k + 1][0] - pts[k][0], pts[k + 1][1] - pts[k][1]);
        const th = Math.atan2(pts[k + 1][0] - pts[k][0], pts[k][1] - pts[k + 1][1]) * 180 / Math.PI;
        this.Glow(P[k].add(P[k + 1]).mul(0.5), V(w, w, h + w * 0.6), 0x4FB8E8, 1, R(th, yaw, 0));
      }
      this.Glow(P[P.length - 1], V(w * 3.4, w * 3.4, w * 1.2), 0xA8E8FF, 2);
    };
    for (let i = 0; i < 16; i++) {
      stream(i * 22.5 + 11, [[150, 264], [176, 244], [188, 64]], 7);
      if (i % 2 === 0) stream(i * 22.5 + 22, [[74, 398], [92, 384], [100, 266]], 6);
    }
    this.Glow(F.add(V(0, 0, 470)), V(12, 12, 90), 0xCFF6FF, 1);
    this.Ring(F.add(V(0, 0, 66)), V(300, 10, 300), 0xCFF6FF, R(0, 0, 90));
    this.Lamp(F.add(V(0, 0, 120)), { r: 0.3, g: 0.8, b: 1 }, 10, 800, false);
  }
  GasPump(Base, Yaw) {
    const L = (x, y, z) => this.L(Base, Yaw, x, y, z);
    const rot = R(0, Yaw, 0);
    this.AddInstance(0, L(0, 0, 8), V(80, 70, 16), rot, Pal.Concrete, true, false, true);
    this.AddInstance(0, L(0, 0, 90), V(56, 50, 150), rot, Pal.CasinoRed, true, false, false);
    this.AddInstance(0, L(0, 0, 168), V(62, 56, 10), rot, 0x5A0A14, false, false, false);
    this.AddInstance(0, L(29, 0, 120), V(4, 36, 40), rot, 0xFFF2CC, false, true, false);
    this.AddInstance(2, L(0, 0, 196), V(44, 44, 48), rot, 0xFFE8A8, false, true, false);
    this.AddInstance(0, L(0, 0, 176), V(20, 20, 10), rot, 0xC8CCD4, false, false, false);
    this.AddInstance(0, L(0, 30, 110), V(10, 10, 60), rot, 0x1A1A1E, false, false, false);
    this.AddInstance(0, L(16, 30, 76), V(36, 8, 8), R(-30, Yaw, 0), 0x1A1A1E, false, false, false);
    this.AddInstance(0, L(30, 30, 64), V(10, 10, 26), rot, 0xC8CCD4, false, false, false);
  }
  JumpPad() { /* jump pads removed */ }
  Billboard(Center, Length, Yaw, Text) {
    const Rt = R(0, Yaw, 0);
    this.Box(Center, V(30, Length, 360), Pal.Cream, true, false, Yaw);
    this.Box(Center.add(V(0, 0, 190)), V(40, Length + 20, 20), Pal.WoodDark, true, false, Yaw);
    this.Box(Center.sub(V(0, 0, 190)), V(40, Length + 20, 20), Pal.WoodDark, true, false, Yaw);
    const Along = Rt.RotateVector(V(0, 1, 0));
    this.Cyl(Center.sub(V(0, 0, Center.Z * 0.5 + 90)).add(Along.mul(Length * 0.35)), 26, Center.Z - 180, Pal.WoodDark, false, false);
    this.Cyl(Center.sub(V(0, 0, Center.Z * 0.5 + 90)).sub(Along.mul(Length * 0.35)), 26, Center.Z - 180, Pal.WoodDark, false, false);
    const N = Rt.RotateVector(V(1, 0, 0));
    this.Box(Center.add(N.mul(17)), V(4, Length * 0.9, 260), Pal.CasinoRed, false, false, Yaw);
    this.Box(Center.sub(N.mul(17)), V(4, Length * 0.9, 260), Pal.Felt, false, false, Yaw);
    this.Sign(Center.add(N.mul(22)).add(V(0, 0, 40)), Yaw, Text, { r: 1, g: 215 / 255, b: 120 / 255 }, 60);
    this.Sign(Center.sub(N.mul(22)).add(V(0, 0, 40)), Yaw + 180, 'FEELING LUCKY?', { r: 1, g: 240 / 255, b: 200 / 255 }, 60);
  }

  // ------------------------------------------------------------------ gameplay registration
  AddZone(name, min, max, spawns = true) {
    let z = 0;
    if (this.xf) { const a = this.T(min), b = this.T(max); min = new UVec2(Math.min(a.X, b.X), Math.min(a.Y, b.Y)); max = new UVec2(Math.max(a.X, b.X), Math.max(a.Y, b.Y)); z = this.xf.dz; }
    this.game.zones.push({ name, min, max, unlocked: false, spawns, z });
    return this.game.zones.length - 1;
  }
  Station(type, loc, yaw, cost, weapon, label, size = V(100, 100, 100)) {
    if (this.xf) { loc = this.T(loc); yaw += this.xf.yaw; }
    const I = new Interactable(this.game, type, loc, yaw, cost, weapon, label, size);
    this.scene.add(I.group);
    if (type === 'Door') {
      this.doors.push(I);
    } else if (!this.rt && type !== 'WallBuy' && type !== 'ExitBell' && type !== 'MysteryBox' && type !== 'Chest') {
      const ext = (type === 'UpgradeCounter' || type === 'StatBooth') ? V(60, 170, 120) : V(60, 70, 120);
      this.game.NavBlockBox({ min: loc.sub(ext), max: loc.add(ext) }, 1);
      I.solid = true;
    }
    this.game.registerInteractable(I);
    if (type === 'HighRoller' && !this.rt) I.makeSolid(-12, 140, -185, 185, 0, 170);   // a bench is a thing you walk round, in every mode
    return I;
  }
  WallBuy(name, loc, yaw) {
    return;   // wall guns are gone: guns come from the box

    const i = this.game.data.weapons.findIndex((w) => w.name === name);
    if (i < 0) return;
    const w = this.game.data.weapons[i];
    this.Station('WallBuy', loc, yaw, w.wallCost > 0 ? w.wallCost : 1500, i, w.name);
  }
  Door(center, yaw, cost, zoneA, zoneB) {
    const D = this.Station('Door', V(center.X, center.Y, 0), yaw, cost, -1, this.game.zones[zoneB].name, V(70, 420, 520));
    D.zoneA = zoneA; D.zoneB = zoneB;
  }
  SpawnAt(loc, zone, mark = true) {
    this.game.spawnPoints.push({ pos: this.T(loc).to3(), zone });
    if (!mark) return;   // a destination marks its own ground (or leaves it whole)
    this.Box(V(loc.X, loc.Y, 3), V(170, 120, 6), 0x4A3426, false, false, frand() * 180);
    this.Box(V(loc.X + 30, loc.Y - 20, 8), V(60, 50, 12), 0x3A281C, false, false, frand() * 180);
  }

  // ------------------------------------------------------------------ build
  build() {
    randInit(1337);
    this.pendingLamps = [];
    this.pendingBuildings = [];
    const GM = this.game;
    if (GM.mapId !== 0) return this.buildMap(GM.map);
    GM.navInit(-15200, -15200, 15200, 15200, 100);
    this.AddZone('Motel Courtyard', V2(-6000, -6000), V2(-2000, -2000));
    this.AddZone('Main Street', V2(-6000, -2000), V2(-2000, 6000));
    this.AddZone('Chapel Hill', V2(-2000, -6000), V2(2000, -2000));
    this.AddZone('Rail Yard', V2(-2000, 2000), V2(2000, 6000));
    this.AddZone('Clocktower Square', V2(-2000, -2000), V2(2000, 2000));
    this.AddZone('Boneyard Mesa', V2(2000, -6000), V2(6000, 6000));
    GM.casinoZone = this.AddZone('Clocktower Square', V2(-900, -1100), V2(900, 1100), false);
    GM.zones[GM.casinoZone].unlocked = true;
    // the outskirts: four districts wrapped around the old town, about tripling the map
    this.AddZone('Shanty Row', V2(-10600, -10600), V2(-6000, 6000));
    this.AddZone('Stockyards', V2(-6000, -10600), V2(10600, -6000));
    this.AddZone('Refinery', V2(6000, -6000), V2(10600, 10600));
    this.AddZone('Ghost Rails', V2(-10600, 6000), V2(6000, 10600));
    // the Badlands: one ring right round the outside (listed last, so every inner district is matched first)
    this.AddZone('The Badlands', V2(-15000, -15000), V2(15000, 15000));
    // Districts. The town used to be eleven walled yards; it is now six, each two or three of the old ones with the
    // walls between them taken down. A district is a set of rectangles that share a name and open together.
    const DISTRICT = [['Main Street', [0, 1]], ['Clocktower Square', [2, 3, 4, GM.casinoZone]], ['Boneyard Mesa', [5]], ['Shanty Row', [7, 10]], ['The Stockyards', [8, 9]], ['The Badlands', [11]]];
    DISTRICT.forEach(([name, list], gi) => { for (const zi of list) { GM.zones[zi].name = name; GM.zones[zi].group = gi; } });
    // bind methods for the translated zone builders
    const M = {};
    for (const k of ['Box', 'BoxRot', 'Glow', 'Cyl', 'Ball', 'ConeShape', 'Blocker', 'Ramp', 'Floor', 'Wall', 'Lamp', 'Sign', 'Building', 'StreetLamp',
      'Barrel', 'Crate', 'Cactus', 'PalmTree', 'DeadTree', 'Car', 'Wagon', 'Headstone', 'Boxcar', 'Mesa', 'JumpPad', 'Billboard', 'Station',
      'WallBuy', 'Door', 'SpawnAt', 'AddInstance', 'Foliage', 'SurfaceDecal', 'Arch', 'Wedge', 'Pyramid', 'Oct', 'Ring', 'Shape', 'Mausoleum', 'Fountain', 'GasPump', 'BoxYaw', 'Hang']) {
      const f = this[k].bind(this);
      M[k] = (...args) => { const loc = args.find((x) => x && x.X !== undefined); if (loc && !['Box', 'AddInstance', 'Cyl', 'Ball', 'Glow', 'BoxRot', 'ConeShape', 'Blocker', 'Foliage', 'SurfaceDecal', 'Floor', 'Wall', 'Ramp'].includes(k)) this.debugLog.push({ k, x: loc.X, y: loc.Y, z: loc.Z, a: args.filter((x) => typeof x === 'string' || typeof x === 'number').slice(0, 3) }); return f(...args); };
    }
    this.debugLog = [];
    M.RotFromXY = RotFromXY;
    M.AreaBlocked = (x0, y0, x1, y1) => { for (let x = x0; x <= x1; x += 100) for (let y = y0; y <= y1; y += 100) { const [cx, cy] = GM.cellOf(x, y); if (!GM.navFree(cx, cy)) return true; } return false; };
    const gmShim = {
      set PlayerSpawn(v) { GM.playerSpawn = v.to3(); },
      set CasinoBounds(b) { GM.casinoBounds = { minX: b.min.X, maxX: b.max.X, minZ: b.min.Y, maxZ: b.max.Y }; },
      set CasinoOutside(v) { GM.casinoOutside = v.to3(); },
      NavBlockBox: (b, d) => GM.NavBlockBox(b, d),
    };
    Z.BuildGroundAndBounds(M, gmShim);
    Z.BuildMotel(M, gmShim);
    Z.BuildMainStreet(M, gmShim);
    Z.BuildChapel(M, gmShim);
    Z.BuildRailYard(M, gmShim);
    Z.BuildPlaza(M, gmShim);
    Z.BuildPlazaCentre(M, gmShim);
    Z.BuildMesa(M, gmShim);
    Z.BuildOutskirts(M, gmShim);
    Z.BuildBadlands(M, gmShim);
    Z.BuildDoors(M, gmShim);
    Z.BuildVault(M, gmShim);
    this.placeLoot();
    this.finish();
  }
  // Any map but the first. The map's own file lays everything out through the same primitives; what is shared is the
  // registration (zones, districts, doors, spawn pits), the loot placement and the last room.
  buildMap(MAP) {
    const GM = this.game, M = {};
    for (const k of ['Box', 'BoxRot', 'Glow', 'Cyl', 'Ball', 'ConeShape', 'Blocker', 'Ramp', 'Floor', 'Wall', 'Lamp', 'Sign', 'Building', 'StreetLamp', 'Barrel', 'Crate', 'DeadTree', 'Wagon', 'Headstone', 'Boxcar',
      'Station', 'WallBuy', 'Door', 'SpawnAt', 'AddInstance', 'Foliage', 'SurfaceDecal', 'Arch', 'Wedge', 'Pyramid', 'Oct', 'Ring', 'Shape', 'BoxYaw', 'Solid', 'SolidRot', 'BlockerYaw', 'AddZone', 'L', 'GlowCross', 'Hang']) M[k] = this[k].bind(this);
    M.RotFromXY = RotFromXY; M.world = this; M.at = this.at.bind(this);
    // the map sees the game through a window that puts its nav boxes through the same transform as its geometry
    M.GM = new Proxy(GM, { get: (g, k) => (k === 'NavBlockBox' ? (b, d) => g.NavBlockBox(this.Tbox(b), d) : typeof g[k] === 'function' ? g[k].bind(g) : g[k]), set: (g, k, v) => { g[k] = v; return true; } });
    // nothing walks under a ramp: the ground beneath it is closed to the flow field (creatures hop up after you instead)
    M.Slope = this.Ramp.bind(this);   // a ramp creatures walk up like anyone else: part of the ground
    M.Ramp = (b, t, w, col) => { this.Ramp(b, t, w, col); b = this.T(b); t = this.T(t); const ax = Math.abs(t.X - b.X) > Math.abs(t.Y - b.Y), h = w / 2 - 30; GM.NavBlockBox({ min: V(Math.min(b.X, t.X) - (ax ? 0 : h), Math.min(b.Y, t.Y) - (ax ? h : 0), 0), max: V(Math.max(b.X, t.X) + (ax ? 0 : h), Math.max(b.Y, t.Y) + (ax ? h : 0), 150) }, 1); };
    M.Districts = (list) => list.forEach(([name, zs], gi) => { for (const zi of zs) { GM.zones[zi].name = name; GM.zones[zi].group = gi; } });
    M.Spawn = (v) => { GM.playerSpawn = this.T(v).to3(); };
    this.decor = [];
    M.Decor = (min, max, count, kinds) => { const b = this.Tbox({ min: V(min.X, min.Y, 0), max: V(max.X, max.Y, 0) }); this.decor.push([V2(b.min.X, b.min.Y), V2(b.max.X, b.max.Y), count, kinds]); };
    MAP.build(M);
    if (!MAP.mode) { Z.BuildVault(M, null, MAP.vault); this.placeLoot(MAP.loot); }
    this.finish();
  }

  // Chests and mystery-box spots. Each sits on open ground beside something solid, clear of doors and spawn pits.
  // The spread is fixed (same seed every run): cheap chests in town, better ones further out, the best on the
  // Badlands' corner towers where only the skyway reaches.
  placeLoot(CFG) {
    const GM = this.game, taken = [];
    const free = (x, y, pad) => { const [cx, cy] = GM.cellOf(x, y); for (let a = -pad; a <= pad; a++) for (let b = -pad; b <= pad; b++) if (!GM.navFree(cx + a, cy + b)) return false; return true; };
    const wallDir = (x, y) => { const [cx, cy] = GM.cellOf(x, y); let sx = 0, sy = 0, n = 0; for (let a = -3; a <= 3; a++) for (let b = -3; b <= 3; b++) if (!GM.navFree(cx + a, cy + b)) { sx += a; sy += b; n++; } return n ? [sx, sy, n] : null; };
    const clear = (x, y, d) => taken.every((t) => Math.hypot(t[0] - x, t[1] - y) > d) && GM.spawnPoints.every((S) => Math.hypot(S.pos.x - x, S.pos.z - y) > 320) && GM.interactables.every((I) => Math.hypot(I.pos.x - x, I.pos.z - y) > 520);
    const find = (zi, ringOnly, spacing) => {
      const Z = GM.zones[zi];
      for (let tries = 0; tries < 600; tries++) {
        const x = FMath.FRandRange(Z.min.X + 300, Z.max.X - 300), y = FMath.FRandRange(Z.min.Y + 300, Z.max.Y - 300);
        if (ringOnly && !CFG && Math.max(Math.abs(x), Math.abs(y)) < 11000) continue;
        if (GM.zoneAt({ x, y: 0, z: y }) !== zi) continue;
        if (CFG && CFG.avoid && CFG.avoid(x, y)) continue;                           // somewhere the map wants kept clear
        if (!free(x, y, 1)) continue;
        const wd = wallDir(x, y); if (!wd || wd[2] < 4) continue;                     // wants something at its back
        if (!clear(x, y, spacing)) continue;
        taken.push([x, y]);
        return [x, y, Math.atan2(-wd[1], -wd[0]) * 180 / Math.PI];                  // face away from the wall
      }
      return null;
    };
    const gz = (x, y) => GM.zoneZ(x, y);   // each district has its own floor level
    const chest = (zi, tier, ring) => { const s = find(zi, ring, 1100); if (!s) return null; const C = this.Station('Chest', V(s[0], s[1], gz(s[0], s[1])), s[2], 0, tier, 'Chest'); C.at = s; return C; };
    GM.spawnChestAt = (x, y, yaw, tier) => { taken.push([x, y]); return this.Station('Chest', V(x, y, gz(x, y)), yaw, 0, tier, 'Chest'); };   // co-op: a guest puts the host's chest where the host put it
    // a dozen to begin with; the rest arrive during the run (Game.dropChest)
    const PLAN = CFG ? CFG.chests : { 0: [0], 1: [0], 2: [0], 3: [1], 4: [0], 5: [1], 7: [1], 8: [1], 9: [2], 10: [1], 11: [2, 2] };
    GM.spawnChest = (zi, tier) => chest(zi, tier, zi === 11);
    if (CFG) {
      for (const zi in PLAN) for (const tier of PLAN[zi]) chest(+zi, tier, false);
      for (const [x, y, z, yaw] of CFG.relics || []) this.Station('Chest', V(x, y, z), yaw, 0, 3, 'Chest');   // reliquaries: somewhere you have to work to reach
      const [bx, by, byaw, bz] = CFG.box;
      GM.boxSpots = [{ pos: V(bx, by, gz(bx, by)).to3(), yaw: byaw, zone: bz }];
      for (const zi of CFG.boxZones) { const s = find(zi, false, 900); if (s) GM.boxSpots.push({ pos: V(s[0], s[1], gz(s[0], s[1])).to3(), yaw: s[2], zone: zi }); }
      GM.box = this.Station('MysteryBox', V(bx, by, gz(bx, by)), byaw, 950, -1, 'Mystery Box');
      return;
    }
    for (const zi in PLAN) for (const tier of PLAN[zi]) chest(+zi, tier, +zi === 11);
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) this.Station('Chest', V(sx * 12800 - sx * 180, sy * 12800 + sy * 180, 636), sx > 0 ? 180 : 0, 0, 3, 'Chest');   // reliquaries on the corner towers
    // where the mystery box can turn up: one spot per district, starting in the square
    GM.boxSpots = [{ pos: V(60, 640, 0).to3(), yaw: 90, zone: 4 }];
    for (const zi of [1, 2, 3, 5, 7, 8, 9, 10]) { const s = find(zi, false, 900); if (s) GM.boxSpots.push({ pos: V(s[0], s[1], 0).to3(), yaw: s[2], zone: zi }); }
    GM.box = this.Station('MysteryBox', V(60, 640, 0), 90, 950, -1, 'Mystery Box');
  }

  // (NOTES 522) a carved figure that stands in this level (tools/blender/castle_men.py): file: public/beh_FILE.json, piece: its name in there. It looks to +x at yaw 0. Sent for when the
  // level is first shown; each is a mesh of its own, coarser the farther off it is
  Statue(file, piece, center, yaw = 0, s = 1, tint = 0xffffff) { (this.figs || (this.figs = [])).push({ file, piece, m: this._matrix(center, V(s, s, s), R(0, yaw - 90, 0)), tint, ch: this.chunk === undefined || this.chunk === null ? -1 : this.chunk }); }
  raise(c) {
    for (const F of this.figs || []) { if (F.sent || (c >= 0 && F.ch !== c)) continue; F.sent = true; stone(F.file).then((Q) => {
      if (!Q || !Q[F.piece]) { F.sent = false; return; } const g = lodGeo(Q[F.piece], [[1500, 3], [3800, 8], [9000, 20]]), mats = this.figMats || (this.figMats = new Map()); let mat = mats.get(F.tint); if (!mat) mats.set(F.tint, (mat = stoneMat(F.tint))); g.userData.keep = true; g.userData.shape = 'figure|' + F.piece;
      const M = new THREE.Mesh(g, mat); M.matrixAutoUpdate = false; M.matrix.copy(F.m); M.onBeforeRender = lodPick; M.updateMatrixWorld(true); M.userData.chunk = F.ch; const k = F.m.getMaxScaleOnAxis(); M.userData.ball = g.boundingSphere.clone().applyMatrix4(F.m);   /* (NOTES 532) in the world. Kept on the mesh itself, three moved it by the statue's own place once more, and it vanished as soon as THAT was out of sight */ M.userData.far = 1200 + g.boundingSphere.radius * k * 230; M.visible = this.lxShown === undefined || this.lxShown < 0 || this.lxShown === F.ch; this.scene.add(M); (this.chunkMeshes = this.chunkMeshes || []).push(M); const U = this.game.guard; if (U && U.ch === F.ch) U.add(g, F.m, null); }); }
  }
  // (NOTES 609) A level may have two sides (the manor of level 38, as it is and as it was): what is on one of them alone has a chunk of its own, the level's number and a quarter (side 0) or a half (side 1)
  // (NOTES 611) Or it has parts that need not always be drawn (the inside of a church while its door is shut): each has the level's number and a fraction of its own, and parts holds those that are to be seen now (null: a level without)
  shows(k, c = this.lxShown) { return k === c || (k > c && k < c + 1 && (this.parts ? this.parts.has(k - c) : k === c + (this.side ? 0.5 : 0.25))); }
  show(L) { const was = this.parts; if (was === L || (was && L && was.size === L.length && L.every((q) => was.has(q)))) return; this.parts = L ? new Set(L) : null; this.flip(this.side); }
  flip(side) { this.side = side ? 1 : 0; const c = this.lxShown; for (const m of this.chunkMeshes || []) if (m.userData.chunk > c && m.userData.chunk < c + 1) m.visible = this.shows(m.userData.chunk); this.shownChunk = undefined; this.sprites(c); }
  // draw only one chunk of a chunked map (the room you are in); -1 shows them all
  // (NOTES 598) What stands in a level you have left stays in the computer's memory, but goes off the graphics card: each level visited had left some 80 MB there for the rest of the evening. Come back and three.js
  // sends it there again, behind the loading screen. The town stays, and the level you were in last
  offCard(c) {
    if (!(c >= 0)) return; const home = this.chunked; if (c !== home) this.lastLv = c; const keep = (q) => { const k = Math.floor(q); return k === c || k === home || k === this.lastLv; }, live = new Set();
    for (const m of this.chunkMeshes || []) if (keep(m.userData.chunk)) { live.add(m.geometry); m.userData.off = false; }
    for (const m of this.chunkMeshes || []) { if (keep(m.userData.chunk) || m.userData.off) continue; m.userData.off = true; if (m.isInstancedMesh) m.dispose(); if (!live.has(m.geometry)) { m.geometry.dispose(); (this.left || (this.left = new Set())).add(m.geometry); } }
    // (NOTES 610) what nobody in the picture has any more goes to sleep; what stands where we are going is woken now, and not when it is first seen
    const own = new Set(this.chunkMeshes || []), used = new Set(live); if (this.left && this.left.size) { this.scene.traverse((o) => { if (o.geometry && !own.has(o)) used.add(o.geometry); }); for (const g of this.left) if (!used.has(g)) sleepShape(g); this.left.clear(); }
    for (const g of live) wakeShape(g);
  }
  showChunk(c) {
    if (c >= 0 && c !== this.lxShown) { this.letGo(c); this.offCard(c); this.side = 0; this.parts = null; }
    this.lxShown = c; this.game.phys.use(c); { const T = this.terrains && this.terrains.get(c); if (T) T.show(); else Terrain.none(); }   // (NOTES 446)
    for (const m of this.chunkMeshes || []) m.visible = c < 0 || this.shows(m.userData.chunk, c); this.raise(c);
    // the signs too: a place's sign must not stand on the next place's skyline
    for (const m of (this.signs && this.signs.children) || []) m.visible = c < 0 || !(m.userData.chunk >= 0) || m.userData.chunk === c;
    // the static sprites (lamp halos, ground glows, decals) of this chunk and of none: an open place must not see
    // every other room's lamps on its horizon
    this.sprites(c);
  }
  sprites(c) {
    if (this.staticRec && this.shownChunk !== c) {
      this.shownChunk = c;
      for (const b of Object.values(this.statics)) b.begin();
      for (const [kind, spr, cc, rr, uu, w, h, t, ch] of this.staticRec) if (c < 0 || ch < 0 || this.shows(ch, c)) this.statics[kind].pushBasis(spr, cc, rr, uu, w, h, t[0], t[1], t[2], t[3], 0, 0, kind === 'add' ? 1 : 0);
      for (const b of Object.values(this.statics)) b.end();
    }
  }
  // (NOTES 375) the graphics card keeps the shapes of the last three places shown (this one, the one you came from, the village most
  // likely); the rest are let go and sent again if you go back. It used to keep every place you had been to.
  letGo(c) {
    const R = this.recent = [c, ...(this.recent || []).filter((k) => k !== c)], old = new Set(R.splice(3)); if (this.terrains) for (const [k, T] of this.terrains) if (k !== c && k !== R[1]) T.letGo(); if (!old.size) return;
    const keep = new Set(); for (const m of this.chunkMeshes || []) if (!old.has(Math.floor(m.userData.chunk))) keep.add(m.geometry);
    for (const m of this.chunkMeshes || []) if (old.has(Math.floor(m.userData.chunk))) { const g = m.geometry; if (m.dispose) m.dispose(); if (!keep.has(g)) { keep.add(g); g.dispose(); if (g.userData.coarse) g.userData.coarse.dispose(); } }
  }
  // what is too small to make out from here is not drawn (looked at a few times a second)
  tinyCull(eye, k = 1) {
    if (((this._tc = (this._tc || 0) + 1) & 7) !== 1) return; const c = this.lxShown;
    for (const m of this.chunkMeshes || []) if (c < 0 || c === undefined || this.shows(m.userData.chunk, c)) { const B = m.userData.ball || m.boundingSphere; m.visible = B.center.distanceTo(eye) - B.radius < m.userData.far / k; }
  }
  // what has been laid so far becomes meshes and collision: the town (and any old map) first, then each level when somebody goes there (ch: its chunk; map_descent.js ensureArena, NOTES 535)
  finish(ch = null) {
    this._hangAll();
    // instanced render batches
    // (NOTES 364) Kept cheap: every batch that is painted alike shares one material (it was one each, and each one's settings sent
    // again every frame); a shape scattered over a whole place is cut into near-by bunches, so what is behind the eye or out of the
    // sun map's reach is skipped; bunches are drawn nearest first, leaves after what is solid, the ground last, so little is painted twice.
    const mats = this.batchMats || (this.batchMats = new Map()), made = this.made || (this.made = new Set()), matOf = (o) => { const k = JSON.stringify(o); let m = mats.get(k); if (!m) mats.set(k, (m = toonMaterial(o))); return m; };
    const bunches = (list, tris) => {
      if (list.length < 2 || list.length * tris < 9000) return [list];
      let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const it of list) { const e = it.m.elements; x0 = Math.min(x0, e[12]); x1 = Math.max(x1, e[12]); z0 = Math.min(z0, e[14]); z1 = Math.max(z1, e[14]); }
      const ax = x1 - x0 > z1 - z0 ? 12 : 14; if (Math.max(x1 - x0, z1 - z0) < 2200) return [list];
      const L = list.slice().sort((a, b) => a.m.elements[ax] - b.m.elements[ax]), h = L.length >> 1; return [...bunches(L.slice(0, h), tris), ...bunches(L.slice(h), tris)];
    };
    const broad = (it) => { const e = it.m.elements; return Math.min(Math.hypot(e[0], e[1], e[2]), Math.hypot(e[8], e[9], e[10])) > 2500; };
    for (const [key, all] of this.inst) {
      if (made.has(key)) continue; made.add(key); const [meshId, glow, chunk] = key.split('|').map(Number), geo = GEOS[meshId], sh = !!geo.userData.shape, path = sh && /^[dv]path\|/.test(geo.userData.shape), leaf = !!(sh && !glow && geo.userData.leaf);
      const mat = matOf({ glow: glow ? 1.1 : 0, double: sh, vcol: sh, surface: !glow, leaf, water: !!(sh && !glow && geo.userData.water), ground: path, ...(sh && !glow ? geoLook(geo) : {}) }), tris = (geo.userData.lod ? geo.userData.lod[0][2] : geo.index ? geo.index.count : geo.attributes.position.count) / 3;
      const floor = sh ? [] : all.filter(broad), rest = floor.length ? all.filter((it) => !broad(it)) : all;
      for (const list of [...(rest.length ? bunches(rest, tris) : []), ...(floor.length ? [floor] : [])]) {
        const mesh = new THREE.InstancedMesh(geo, mat, list.length); mesh.renderOrder = path || list === floor ? 0.6 : leaf ? 0.3 : 0;
        list.forEach((it, i) => { mesh.setMatrixAt(i, it.m); mesh.setColorAt(i, it.c); });
        mesh.instanceMatrix.needsUpdate = true;
        if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
        mesh.computeBoundingSphere(); mesh.matrixAutoUpdate = false; if (geo.userData.lod) mesh.onBeforeRender = lodPick; if (geo.userData.noShade) mesh.userData.noShadow = true;
        { let big = 0; if (!geo.boundingSphere) geo.computeBoundingSphere(); for (const it of list) { const e = it.m.elements; big = Math.max(big, Math.hypot(e[0], e[1], e[2]), Math.hypot(e[4], e[5], e[6]), Math.hypot(e[8], e[9], e[10])); } mesh.userData.far = 1200 + big * geo.boundingSphere.radius * 230; }   // past this its biggest piece is a few dots
        mesh.userData.glows = !!glow;   /* (guard.js) */ if (chunk >= 0) { mesh.userData.chunk = chunk; (this.chunkMeshes = this.chunkMeshes || []).push(mesh); }
        this.scene.add(mesh);
      }
    }
    // collision
    const bare = (L) => mergeGeometries(L.map((g) => { const n = g.index ? g.toNonIndexed() : g.clone(); for (const k of Object.keys(n.attributes)) if (k !== 'position') n.deleteAttribute(k); return n; }), false), P = this.game.phys, was = P.on;
    if (!this.colSolid.length) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([0, -9e4, 0, 1, -9e4, 0, 0, -9e4, 1]), 3)); this.colSolid.push(g); }   // (a place with nothing hard in it but its ground)
    const solid = bare(this.colSolid), block = bare([...this.colSolid, ...this.colBlock]), key = ch === null ? (this.chunked === undefined ? 'all' : this.chunked) : ch; this.colSolid = []; this.colBlock = [];
    P.setWorld(solid, block, key); P.use(key);
    // dressing needs collision for ground traces
    this._finishLamps(); this.pendingLamps = [];
    for (const b of this.pendingBuildings) this.decorateBuilding(...b); this.pendingBuildings = [];
    if (ch === null) this.decorate(); else if (was !== undefined) P.use(was);
    for (const b of Object.values(this.statics)) b.end();
  }

  decorateBuilding(Min, Max, Height, FacadeDir) {
    const faces = [[V(1, 0, 0), Max.X, true], [V(-1, 0, 0), Min.X, true], [V(0, 1, 0), Max.Y, false], [V(0, -1, 0), Min.Y, false]];
    for (const [N, Coord, bX] of faces) {
      const SpanMin = bX ? Min.Y : Min.X, SpanMax = bX ? Max.Y : Max.X, Span = SpanMax - SpanMin;
      const Pt = (along, z) => (bX ? V(Coord, along, z) : V(along, Coord, z));
      const grime = Math.max(1, Math.trunc(Span / 380));
      for (let i = 0; i < grime; i++) {
        const A = SpanMin + Span * (i + 0.5) / grime;
        this.SurfaceDecal('D_Grime', Pt(A, 70 + FMath.FRandRange(-10, 30)), N, V2(Span / grime * 1.25, 150), FMath.FRandRange(-8, 8), [0, 0, 0, 0.32], 'fx');
      }
      const drips = Math.max(1, Math.trunc(Span / 300));
      for (let i = 0; i < drips; i++) {
        if (frand() < 0.6) {
          const A = SpanMin + Span * (i + 0.5) / drips + FMath.FRandRange(-60, 60);
          this.SurfaceDecal('D_Drip', Pt(A, Height - 70), N, V2(220, 150), 0, [0, 0, 0, 0.28], 'fx');
        }
      }
      const marks = FMath.RandRange(1, 3);
      for (let i = 0; i < marks; i++) {
        const A = FMath.FRandRange(SpanMin + 80, SpanMax - 80);
        const z = FMath.FRandRange(120, Math.max(140, Height - 120));
        const pick = FMath.RandRange(0, 2);
        if (pick === 0) this.SurfaceDecal('D_Patch', Pt(A, z), N, V2(150, 110), FMath.FRandRange(-10, 10));
        else this.SurfaceDecal(pick === 1 ? 'D_Crack_0' : 'D_Crack_1', Pt(A, z), N, V2(170, 170), FMath.FRandRange(0, 360), [1, 1, 1, 0.8], 'fx');
      }
    }
    if (FacadeDir !== 0) {
      const bX = Math.abs(FacadeDir) === 1;
      const Sgn = FacadeDir > 0 ? 1 : -1;
      const N = bX ? V(Sgn, 0, 0) : V(0, Sgn, 0);
      const Face = bX ? (Sgn > 0 ? Max.X : Min.X) : (Sgn > 0 ? Max.Y : Min.Y);
      const Mid = bX ? (Min.Y + Max.Y) * 0.5 : (Min.X + Max.X) * 0.5;
      const along = Mid + (FMath.RandBool() ? 1 : -1) * 130;
      const P = bX ? V(Face + 6 * Sgn, along, 170) : V(along, Face + 6 * Sgn, 170);
      this.SurfaceDecal(frand() < 0.6 ? 'D_Wanted' : 'D_Lucky', P, N, V2(70, 92), FMath.FRandRange(-5, 5));
    }
  }

  decorate() {
    if (this.decor) return this.decorateMap();
    const zones = [
      [V2(-5900, -5900), V2(-2100, -2100), 60, ['P_Grass_0', 'P_Grass_1', 'P_Bush', 'P_Grass_2', 'P_Grass_0', 'D_Crack']],
      [V2(-5900, -1900), V2(-2100, 5900), 70, ['P_Grass_1', 'P_Tumble', 'P_Grass_2', 'D_Crack', 'D_Grime', 'P_Grass_0']],
      [V2(-1900, -5900), V2(1900, -2100), 80, ['P_Grass_0', 'P_Grass_1', 'P_Bones', 'P_Bush', 'P_Grass_2', 'P_Grass_1']],
      [V2(-1900, 2100), V2(1900, 5900), 60, ['P_Grass_2', 'P_Bush', 'D_Grime', 'P_Grass_0', 'P_Tumble', 'D_Crack']],
      [V2(-1900, -1900), V2(1900, 1900), 26, ['D_Crack', 'D_Grime', 'P_Grass_1', 'D_Crack', 'P_Grass_0', 'D_Grime']],
      [V2(2100, -5900), V2(5900, 5900), 110, ['P_Grass_2', 'P_Bones', 'P_Cactus', 'P_Grass_0', 'P_Tumble', 'P_Grass_1']],
    ];
    for (const [mn, mx, count, kinds] of zones) {
      for (let i = 0; i < count; i++) {
        const XY = V2(FMath.FRandRange(mn.X, mx.X), FMath.FRandRange(mn.Y, mx.Y));
        if (Math.abs(XY.X) < 950 && Math.abs(XY.Y) < 1150) continue;
        const g = this.GroundAt(XY);
        if (!g || g.n.Z < 0.85 || g.p.Z > 40) continue; // only on the walkable ground, never on roofs, basins or props
        const kind = kinds[FMath.RandRange(0, 5)];
        if (kind === 'D_Crack') this.SurfaceDecal(FMath.RandBool() ? 'D_Crack_0' : 'D_Crack_1', g.p, g.n, V2(260, 260), FMath.FRandRange(0, 360), [1, 1, 1, 0.6], 'fx');
        else if (kind === 'D_Grime') this.SurfaceDecal('D_Grime', g.p, g.n, V2(320, 260), FMath.FRandRange(0, 360), [0, 0, 0, 0.22], 'fx');
        else if (kind === 'P_Cactus') this.Cactus(g.p, FMath.FRandRange(150, 260));
        else if (kind === 'P_Bush') this.Foliage(kind, g.p.sub(V(0, 0, 6)), FMath.FRandRange(80, 130), 1.3);
        else if (kind === 'P_Bones') this.SurfaceDecal('P_Bones', g.p, g.n, V2(140, 140), FMath.FRandRange(0, 360));
        else if (kind === 'P_Tumble') this.Foliage(kind, g.p.sub(V(0, 0, 4)), FMath.FRandRange(60, 90), 1);
        else this.Foliage(kind, g.p.sub(V(0, 0, 3)), FMath.FRandRange(40, 75), 1.2);
      }
    }
    for (let i = 0; i < 18; i++) {
      const XY = V2(FMath.FRandRange(-1900, 1900), FMath.FRandRange(-5800, 1900));
      if (Math.abs(XY.X) <= 950 && Math.abs(XY.Y) <= 1150) continue;
      const g = this.GroundAt(XY);
      if (g && g.n.Z > 0.85 && g.p.Z < 40) this.SurfaceDecal('FX_Blood_' + FMath.RandRange(0, 3), g.p, g.n, V2(140, 140), FMath.FRandRange(0, 360), [0.75, 0.75, 0.75, 1]);
    }
  }
  // dressing for the other maps: each asks for so many of a few kinds of thing over a rectangle of its floor
  decorateMap() {
    for (const [mn, mx, count, kinds] of this.decor) {
      for (let i = 0; i < count; i++) {
        const XY = V2(FMath.FRandRange(mn.X, mx.X), FMath.FRandRange(mn.Y, mx.Y));
        const g = this.GroundAt(XY);
        if (!g || g.n.Z < 0.85 || g.p.Z > 40 || g.p.Z < -5) continue;
        const kind = kinds[FMath.RandRange(0, kinds.length - 1)];
        if (kind === 'D_Crack') this.SurfaceDecal(FMath.RandBool() ? 'D_Crack_0' : 'D_Crack_1', g.p, g.n, V2(260, 260), FMath.FRandRange(0, 360), [1, 1, 1, 0.6], 'fx');
        else if (kind === 'D_Grime') this.SurfaceDecal('D_Grime', g.p, g.n, V2(320, 260), FMath.FRandRange(0, 360), [0, 0, 0, 0.22], 'fx');
        else if (kind === 'P_Bones') this.SurfaceDecal('P_Bones', g.p, g.n, V2(140, 140), FMath.FRandRange(0, 360));
        else if (kind === 'Blood') this.SurfaceDecal('FX_Blood_' + FMath.RandRange(0, 3), g.p, g.n, V2(140, 140), FMath.FRandRange(0, 360), [0.75, 0.75, 0.75, 1]);
        else if (kind === 'P_Bush') this.Foliage(kind, g.p.sub(V(0, 0, 6)), FMath.FRandRange(80, 130), 1.3);
        else if (kind === 'P_Tumble') this.Foliage(kind, g.p.sub(V(0, 0, 4)), FMath.FRandRange(60, 90), 1);
        else if (Array.isArray(kind)) this.Foliage(kind[0], g.p.sub(V(0, 0, 3)), FMath.FRandRange(kind[1], kind[2]), kind[3] || 1, kind[4] || [1, 1, 1, 1]);
        else this.Foliage(kind, g.p.sub(V(0, 0, 3)), FMath.FRandRange(40, 75), 1.2);
      }
    }
  }
}
