// Sculpted pieces for the destinations (the Vale's farms first). Same rules as village_shapes.js: UE frame (X the
// front, Y right, Z up, cm), each returns [key, build] for world.Shape(), keys carry every number the shape depends
// on, and things stand on z = 0. Every piece is whole: no part hangs in the air or stops short of what holds it.
import * as YA from './props_home.js';
import * as VA from './props_vale.js';
import { shapeB as shape, wob } from './propkit.js';
import { dark, mix, VC } from './village_shapes.js';

const q = (v, s = 10) => Math.round(v / s) * s;
const hx = (c) => (c >>> 0).toString(16);
const rng = (seed) => { let s = (seed | 0) % 2147483647; if (s <= 0) s += 2147483646; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; };
export const FC = {   // the farm's own colours
  stone: [0x9a9486, 0x8c8678, 0xa8a090, 0x807b6e, 0xb2aa96, 0x948c7a], mortar: 0x4e4a42, lichen: 0xb4ae6a, lichen2: 0x8a9a58, moss: 0x5e7e34,
  oak: 0x8a6440, oakD: 0x5e4228, oakL: 0xa8804e, weath: 0x9a9080, weathD: 0x6e665a, iron: 0x3a3a40, rust: 0x7a4a2a,
  red: 0x9a3428, redD: 0x6e2219, whitewash: 0xe8e0cc, slate: 0x56606a, slateD: 0x3e464e, thatch: 0xc89a52, straw: 0xd8b062, strawD: 0xa8823e,
};

// ---- a run of drystone wall along X, len long: footing stones half sunk, courses of rough stones battered in towards
// the top, a row of coping stones stood on edge along the crown, lichen on some faces and moss along the foot. A dark
// core runs through it so a chink between stones never shows daylight.
export function stoneWall(len = 1000, h = 120, seed = 1) {
  seed = Math.abs(Math.round(seed)) || 0;   // a negative or fractional seed would pick no colour (black)
  len = q(len, 20); h = q(h);
  return ['dwall|' + [len, h, seed % 6].join('|'), shape((G) => { YA.drywall(G, len, h, seed % 6); G.lod = [[2000, 7], [4200, 15]]; })];
}

// ---- a gatepost: a squared oak post, pegged, with a weathered cap
export function gatePost(h = 170) {
  h = q(h);
  return ['dgpost|' + h, shape((G) => {
    G.blob(0, 0, h / 2, 14, 14, h / 2, FC.oakD, { e: 8, nu: 8, nv: 4 });
    G.blob(0, 0, h + 4, 17, 17, 6, FC.weathD, { e: 6, nu: 8, nv: 3 });
    for (const z of [h * 0.3, h * 0.62]) for (const s of [-1, 1]) G.blob(s * 14.5, 0, z, 1.5, 3.4, 3.4, FC.oakL, { nu: 6, nv: 4 });
  })];
}
// ---- a five-bar gate leaf, hung on the left (y = 0 at the hinge stile), w long along +Y: two stiles, five rails, the
// brace from the foot of the hinge to the top of the latch, iron straps at the hinges and a latch bar
export function gateLeaf(w = 250, h = 130) {
  w = q(w); h = q(h);
  return ['dgate|' + [w, h].join('|'), shape((G) => {
    const wd = FC.weath, wdD = FC.weathD;
    for (const y of [5, w - 5]) G.blob(0, y, h / 2 + 4, 4.5, 5, h / 2, wdD, { e: 8, nu: 6, nv: 3 });
    for (let k = 0; k < 5; k++) { const z = 16 + k * ((h - 22) / 4); G.blob(0, w / 2, z, 3.2, w / 2 - 4, 5.5, wd, { e: 8, nu: 6, nv: 3 }); }
    { const a = Math.atan2(h - 30, w - 20); G.tube([[0, 10, 14], [0, w - 10, h - 10]], 3.2, wd, { S: 6 }); void a; }
    for (const z of [26, h - 14]) { G.blob(-4, 18, z, 1.2, 18, 3, FC.iron, { e: 8, nu: 6, nv: 3 }); G.blob(-2, 4, z, 3, 3, 4, FC.iron, { nu: 6, nv: 4 }); }
    G.blob(0, w - 2, h * 0.7, 2, 14, 2.4, FC.iron, { e: 8, nu: 6, nv: 3 });
  })];
}

// ---- a farmhouse, two storeys, its front (+X) on the yard. Lime-washed walls over a stone plinth with stone quoins
// at the corners; a timber-framed upper floor jettied out over the front; a deep thatched roof gabled at the ends
// (+Y and -Y), ridge along Y; a stone chimney stack built against the +Y gable; on the front a plank door under a
// little hood on brackets, shuttered windows with flower boxes below, three small windows above. w along Y, d along X.
// FH gives the heights the map needs (the eaves, the ridge, where the door lantern hangs).
export const FH = { g: 340, up: 600, jet: 18, ridge: 930, over: 64 };
export function farmhouse(w = 1100, d = 760, seed = 1) {
  seed = Math.abs(Math.round(seed)) || 0;   // a negative or fractional seed would pick no colour (black)
  w = q(w, 20); d = q(d, 20);
  return ['dfarmhouse|' + [w, d, seed % 4].join('|'), shape((G) => { YA.farmhouse(G, w, d, seed % 4, FH); G.lod = [[4600, 9]]; })];
}

// ---- the great barn, open door to door along Y. Board-and-batten walls in weathered barn red over a stone footing,
// white trim at the corners, round the doors and along the eaves; a gambrel roof of dark shingles with a cupola and a
// weathervane on the ridge. Big sliding doors at both gables (+Y and -Y) pushed open along their rail; a hay door
// above each with a hoist beam; windows down both long sides. Inside: two rows of posts with tie beams, plates and
// knee braces, and the underside of the roof boarded on rafters. BN holds the sizes the map's bodies follow.
export const BN = { W: 1700, L: 2700, eave: 720, kneeX: 530, knee: 1060, ridge: 1330, over: 50, doorW: 720, doorH: 600, posts: [-1000, -340, 340, 1000], postX: 560 };
export function barn(seed = 1) {
  seed = Math.abs(Math.round(seed)) || 0;   // a negative or fractional seed would pick no colour (black)
  return ['dbarn|' + (seed % 3), shape((G) => { YA.barn(G, seed % 3, BN); G.lod = [[5200, 12]]; })];
}

// ---- a stave silo: a stone footing, oak staves bound with iron hoops, a verdigris dome with a vent cap, an iron
// ladder up its side on brackets, a hatch at its foot. Ladder side is +X.
export function silo(h = 1500, r = 270) {
  h = q(h); r = q(r);
  return ['dsilo|' + [h, r].join('|'), shape((G) => {
    const n = Math.round((Math.PI * 2 * r) / 34), st = [0x7a5a3c, 0x6e5034, 0x86643f, 0x735638];
    G.lathe([[r + 6, 0], [r + 6, 118]], 0x4e4a42, 24); G.lathe([[r + 20, 112], [r + 20, 118], [r + 2, 124]], 0x7a746a, 24);
    { const sc = [0x8a8478, 0x7e786c, 0x968e80, 0x847c70], n0 = Math.round((Math.PI * 2 * (r + 13)) / 58); for (let c = 0; c < 3; c++) for (let i = 0; i < n0; i++) { const a = ((i + (c % 2) * 0.5) / n0) * Math.PI * 2, b = G.n; G.box(r + 13, 0, 0, 8, (Math.PI * (r + 13)) / n0 - 1.6, 17.5, sc[(i * 3 + c) % 4]); G.place(b, { z: 19 + c * 37, yaw: (a * 180) / Math.PI }); } }
    G.lathe([[r - 6, 116], [r - 6, h - 4]], 0x2a2018, 32);
    for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, b = G.n; G.blob(r, 0, 0, 7, (Math.PI * r) / n + 0.6, (h - 120) / 2, st[i % 4], { e: 8, nu: 4, nv: 3 }); G.place(b, { z: 120 + (h - 120) / 2, yaw: (a * 180) / Math.PI }); }
    for (let z = 260; z < h - 40; z += 170) G.lathe([[r + 6, z - 7], [r + 9, z - 5], [r + 9, z + 5], [r + 6, z + 7]], FC.iron, 32);
    // the dome
    G.lathe([[r + 26, h - 6], [r + 26, h + 6], [r * 0.92, h + r * 0.35], [r * 0.7, h + r * 0.6], [r * 0.38, h + r * 0.8], [r * 0.14, h + r * 0.86]], (k) => (k < 1 ? 0x4e7a6a : k % 2 ? 0x5e9a84 : 0x6aa892), 24);
    G.lathe([[r * 0.16, h + r * 0.84], [r * 0.16, h + r * 0.96], [r * 0.3, h + r * 1.0], [r * 0.26, h + r * 1.08], [0, h + r * 1.12]], (k) => (k < 2 ? 0x4e7a6a : 0x3e6a5a), 12);
    for (let i = 0; i < 6; i++) { const a = i * 1.04 + 0.4; G.tube([[Math.cos(a) * r * 0.9, Math.sin(a) * r * 0.9, h + r * 0.36], [Math.cos(a) * r * 0.75, Math.sin(a) * r * 0.75, h + r * 0.15], [Math.cos(a) * (r + 2), Math.sin(a) * (r + 2), h - 60]], 4, 0x4a7466, { S: 5 }); }
    // the ladder: two rails standing off the staves on brackets, rungs every forty
    for (const s of [-1, 1]) { G.tube([[r + 26, s * 22, 116], [r + 26, s * 22, h + 40]], 2.6, FC.iron, { S: 6 }); for (let z = 300; z < h; z += 300) G.tube([[r + 26, s * 22, z], [r + 2, s * 22, z]], 2.2, FC.iron, { S: 5 }); }
    for (let z = 160; z < h + 20; z += 40) G.tube([[r + 26, -22, z], [r + 26, 22, z]], 1.8, FC.iron, { S: 5 });
    G.tube([[r + 26, -22, h + 40], [r + 30, -22, h + 60], [r + 18, -22, h + 80]], 2.6, FC.iron, { S: 6 }); G.tube([[r + 26, 22, h + 40], [r + 30, 22, h + 60], [r + 18, 22, h + 80]], 2.6, FC.iron, { S: 6 });
    // the hatch at the foot, round the back
    G.blob(-r - 4, 0, 200, 6, 70, 70, 0x5e4430, { e: 8, nu: 6, nv: 4 }); for (const z of [160, 240]) G.blob(-r - 10, 0, z, 2, 72, 3, FC.iron, { e: 8, nu: 6, nv: 3 });
  })];
}

// ---- a cast-iron hand pump on a stone block: fluted barrel, a spout over the trough side (+X), a long handle
export function handPump() {
  return ['dpump', shape((G) => {
    G.blob(0, 0, 30, 34, 34, 30, 0x9a9282, { e: 6, nu: 8, nv: 4 });
    G.lathe([[13, 60], [15, 66], [12, 76], [12, 150], [15, 156], [15, 168], [10, 176], [11, 184], [4, 192]], (k) => (k === 2 || k === 4 ? 0x2a2a30 : 0x34343a), 12);
    G.tube([[10, 0, 140], [40, 0, 136], [52, 0, 118], [54, 0, 106]], 5, 0x34343a, { S: 8 });
    G.tube([[-4, 0, 176], [-30, 0, 190], [-70, 0, 214], [-104, 0, 228]], 3.4, 0x34343a, { S: 6 }); G.blob(-108, 0, 230, 8, 5, 5, 0x34343a, { nu: 8, nv: 5 });
    G.tube([[2, 0, 176], [2, 0, 196]], 3, 0x34343a, { S: 6 }); G.blob(2, 0, 196, 6, 6, 4, 0x34343a, { nu: 8, nv: 4 });
  })];
}

// ---- a milk churn: a tinned steel body, shoulders, a lidded neck and two grab handles
export function churn(h = 84) {
  h = q(h, 2);
  return ['dchurn|' + h, shape((G) => {
    const k = h / 84, m = 0xb6bcc2, md = 0x8a9096;
    G.lathe([[18 * k, 0], [20 * k, 3], [20 * k, 8], [18 * k, 10], [19 * k, 50 * k], [12 * k, 64 * k], [9 * k, 70 * k], [10 * k, 74 * k], [11.5 * k, 78 * k], [9 * k, 82 * k], [3 * k, 84 * k]], (i) => (i === 1 || i === 2 || i === 7 ? md : m), 14);
    for (const s of [-1, 1]) G.tube([[0, s * 13 * k, 58 * k], [0, s * 20 * k, 62 * k], [0, s * 19 * k, 70 * k], [0, s * 12 * k, 68 * k]], 1.6 * k, md, { S: 5 });
  })];
}
// ---- a churn stand by the lane: a waist-high deck of planks on four posts with steps, churns along it
export function churnStand(w = 200) {
  w = q(w);
  return ['dchst|' + w, shape((G) => {
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) G.blob(sx * (w / 2 - 10), sy * 36, 46, 7, 7, 46, FC.weathD, { e: 8, nu: 6, nv: 3 });
    for (let i = 0; i < 5; i++) G.blob(0, -36 + i * 18, 96, w / 2, 8.4, 4, i % 2 ? FC.weath : mix(FC.weath, 0x7a7060, 0.4), { e: 8, nu: 6, nv: 3 });
    for (const sx of [-1, 1]) G.tube([[sx * (w / 2 - 10), -32, 12], [sx * (w / 2 - 10), 32, 80]], 3, FC.weathD, { S: 5 });
  })];
}

// ---- a chicken coop: a whitewashed hut on four legs, a pent roof of green-painted boards, a ramp down from the
// pop-hole on the front (+X), a nest box on the +Y side with its own lid
export function coop(seed = 1) {
  seed = Math.abs(Math.round(seed)) || 0;   // a negative or fractional seed would pick no colour (black)
  return ['dcoop|' + (seed % 3), shape((G) => {
    // a hen house on legs: whitewashed boards on a frame, a red shingled gable roof, the pop-hole and its ramp at the
    // front (+X), a nest box with a lifting lid on the +Y side, a wired window at the back. Footprint 2*CP.hx by
    // 2*CP.hy; the nest box stands out CP.nest past +Y.
    const R = rng(seed * 31 + 5), { hx: X, hy: Y, z0, eave, ridge } = CP, ww = [0xe8e0cc, 0xdcd2bc, 0xe2d8c2], frame = 0x6e5a44, iron = FC.iron;
    // the frame: corner posts that run down to be the legs, sills, plates
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) G.box(sx * (X - 5), sy * (Y - 5), (eave + 2) / 2, 6, 6, (eave + 2) / 2, frame);
    for (const sx of [-1, 1]) { G.box(sx * (X - 5), 0, z0 + 3, 5, Y - 2, 5, frame); G.box(sx * (X - 5), 0, eave - 3, 5, Y - 2, 4, frame); }
    for (const sy of [-1, 1]) { G.box(0, sy * (Y - 5), z0 + 3, X - 2, 5, 5, frame); G.box(0, sy * (Y - 5), eave - 3, X - 2, 5, 4, frame); }
    G.box(0, 0, z0 + 2, X - 6, Y - 6, 3, 0x5a4a3a);
    // a dark core, so a crack between boards never shows the sky
    G.box(0, 0, (z0 + 8 + eave) / 2, X - 9, Y - 9, (eave - z0 - 8) / 2, 0x2a2018);
    // board walls: upright boards on all four sides, gaps for the pop-hole and the window
    const board = (x, y, z0b, z1b, along, k) => G.box(x, y, (z0b + z1b) / 2, along === 'y' ? 2 : 8.6, along === 'y' ? 8.6 : 2, (z1b - z0b) / 2, ww[k % 3]);
    let k = 0;
    for (let y = -Y + 13; y < Y - 8; y += 18, k++) { const hole = Math.abs(y) < 28; board(X - 1, y, z0 + 6, hole ? z0 + 6 : eave - 6, 'y', k); if (hole) board(X - 1, y, z0 + 62, eave - 6, 'y', k); }
    k = 0; for (let y = -Y + 13; y < Y - 8; y += 18, k++) { const win = Math.abs(y) < 40; board(-X + 1, y, z0 + 6, win ? z0 + 46 : eave - 6, 'y', k + 1); if (win) board(-X + 1, y, eave - 22, eave - 6, 'y', k + 1); }
    const roofZ = (x) => eave + (ridge - eave) * (1 - Math.abs(x) / (X + 22));
    for (const sy of [-1, 1]) { k = 0; for (let x = -X + 13; x < X - 8; x += 18, k++) board(x, sy * (Y - 1), z0 + 6, roofZ(Math.abs(x) + 9) - 2, 'x', k + 2); G.box(0, sy * (Y + 1), ridge - 34, 13, 1, 9, 0x2a2018); }
    // the pop-hole: dark, a slide door run up in its guides above it, a sill
    G.box(X - 2, 0, z0 + 34, 1, 26, 28, 0x1e1812); for (const s of [-1, 1]) G.box(X + 2, s * 30, z0 + 70, 2, 3, 40, frame);
    G.box(X + 3, 0, z0 + 86, 1.5, 27, 20, 0xc8bca4); G.box(X + 3, 0, z0 + 6, 3, 30, 2, frame);
    // the ramp from the pop-hole to the ground, cleats across it
    { const b = G.n, L = Math.hypot(z0 + 6, 150); G.box(L / 2, 0, 0, L / 2, 22, 2.5, 0xa89a80); for (let i = 1; i < 7; i++) G.box((L * i) / 7, 0, 4, 2, 20, 2, frame); G.place(b, { x: X, z: z0 + 6, pitch: (Math.atan2(z0 + 6, 150) * 180) / Math.PI }); }
    // the window at the back: a dark opening behind wire, a frame round it
    G.box(-X - 1, 0, z0 + 70, 1, 38, 22, 0x1e1812); for (let i = -3; i <= 3; i++) G.box(-X - 2.5, i * 10, z0 + 70, 0.6, 0.6, 22, 0x9a9a9a); for (let j = -2; j <= 2; j++) G.box(-X - 2.5, 0, z0 + 70 + j * 9, 0.6, 38, 0.6, 0x9a9a9a);
    for (const s of [-1, 1]) { G.box(-X - 3, s * 42, z0 + 70, 2, 4, 26, frame); G.box(-X - 3, 0, z0 + 70 + s * 26, 2, 46, 4, frame); }
    // the nest box on the +Y side: three hatches under a lid that lifts on hinges, a latch
    { const ny = Y + CP.nest / 2, nz0 = z0 + 18, nz1 = z0 + 74; G.box(0, ny, (nz0 + nz1) / 2, 62, CP.nest / 2, (nz1 - nz0) / 2, ww[1]); G.box(0, ny, nz0 - 3, 64, CP.nest / 2 + 2, 3, frame);
      for (const x of [-42, 0, 42]) G.box(x, ny + CP.nest / 2 + 0.5, nz0 + 24, 16, 1, 16, 0x8a7a64);
      { const b = G.n; G.box(0, 0, 0, 68, CP.nest / 2 + 8, 2.5, 0x8a3a2c); G.place(b, { y: ny + 2, z: nz1 + 8, roll: -16 }); }
      for (const x of [-40, 40]) G.box(x, Y + 3, nz1 + 6, 6, 2, 2, iron); G.box(0, ny + CP.nest / 2 + 2, nz1 - 4, 2, 1, 6, iron);
      for (const x of [-56, 56]) G.box(x, ny + CP.nest / 2 - 6, nz0 / 2 - 2, 4, 4, nz0 / 2, frame); }
    // the roof: red shingles in courses on two slopes over a board deck, a ridge board; overhangs all round
    const ov = 22, pitch = Math.atan2(ridge - eave, X + ov), rows = 6;
    for (const sx of [-1, 1]) {
      const nx = sx * Math.sin(pitch), nz = Math.cos(pitch);
      G.surf((u, v) => { const x = sx * (X + ov) * (1 - v), z = eave - 4 + (ridge - eave + 4) * v, lift = ((v * rows) % 1) * 3; return [x + nx * lift, -Y - ov + u * (Y + ov) * 2, z + nz * lift + 3]; }, 0, 1, 10, 0, 1, rows * 2, (u, v) => [0x8a3a2c, 0x7a3226, 0x96402e][(Math.floor(v * rows) + Math.floor(u * 14) * 5 + seed) % 3]);
      G.surf((u, v) => { const x = sx * (X + ov) * (1 - v), z = eave - 4 + (ridge - eave + 4) * v; return [x - nx * 3, -Y - ov + u * (Y + ov) * 2, z - nz * 3]; }, 0, 1, 2, 0, 1, 2, 0x4e3a2a);
    }
    G.box(0, 0, ridge + 4, 7, Y + ov + 2, 5, 0x6a2a20);
    void R;
  })];
}
export const CP = { hx: 92, hy: 112, z0: 52, eave: 168, ridge: 236, nest: 56 };

// ---- a scarecrow on a pole: a sack head with button eyes and a stitched grin under a floppy gnome's hat gone pale,
// a patched coat on the cross-arm, straw out of the cuffs and the collar. Faces +X.
export function scarecrow(seed = 1) {
  seed = Math.abs(Math.round(seed)) || 0;
  return ['dscare|' + (seed % 6), shape((G) => { VA.scarecrow(G, seed % 6); G.lod = [[1800, 4]]; })];
}

// ---- a haystack: a round stack built up in courses and drawn in to a thatched peak, sun-bleached on top, a twisted
// rope band round its waist, a skirt of pulled straw at its foot lying flat on the ground
export function haystack(r = 180, h = 320, seed = 1) {
  seed = Math.abs(Math.round(seed)) || 0;   // a negative or fractional seed would pick no colour (black)
  r = q(r); h = q(h);
  return ['dstack2|' + [r, h, seed % 4].join('|'), shape((G) => VA.stack(G, r, h, seed % 4))];
}

// ---- straw skeps on a two-legged bench: coiled straw domes, each with a dark entrance at the foot (+X)
export function hiveBench(n = 3) {
  return ['dhives|' + n, shape((G) => {
    const len = n * 96 + 30;
    for (const s of [-1, 1]) G.blob(0, s * (len / 2 - 22), 30, 10, 8, 30, FC.weathD, { e: 8, nu: 6, nv: 3 });
    G.blob(0, 0, 64, 34, len / 2, 5, FC.weath, { e: 8, nu: 8, nv: 3 });
    for (let i = 0; i < n; i++) {
      const y = -len / 2 + 63 + i * 96, prof = [];
      for (let k = 0; k <= 10; k++) { const t = k / 10, r = 36 * Math.sqrt(1 - t * t * 0.96) + (k % 2 ? 2 : 0); prof.push([r, 69 + t * 60]); }
      prof.push([0, 132]);
      G.lathe(prof, (k) => (k % 2 ? FC.strawD : FC.straw), 16, [0, y, 0]);
      G.blob(34, y, 76, 3, 9, 5, 0x1e1810, { e: 6, nu: 6, nv: 3 });
    }
  })];
}

// ---- a wheelbarrow: a plank tray on two shafts, an iron-tyred wheel at the front (+X), two legs at the back
export function wheelbarrow(load = 0) {
  return ['dbarrow|' + load, shape((G) => {
    const wd = FC.oak, wdD = FC.oakD;
    for (const s of [-1, 1]) { G.tube([[-90, s * 26, 52], [-30, s * 24, 42], [40, s * 20, 30], [62, s * 8, 26]], 3.4, wdD, { S: 6 }); G.blob(-50, s * 25, 22, 3, 3, 22, wdD, { e: 8, nu: 6, nv: 3 }); }
    G.blob(10, 0, 44, 46, 34, 4, wd, { e: 8, nu: 8, nv: 3 });
    for (const s of [-1, 1]) { const b = G.n; G.blob(0, 0, 0, 46, 3, 18, wd, { e: 8, nu: 6, nv: 3 }); G.place(b, { x: 10, y: s * 38, z: 60, roll: s * 16 }); }
    { const b = G.n; G.blob(0, 0, 0, 3, 36, 18, wd, { e: 8, nu: 6, nv: 3 }); G.place(b, { x: 58, z: 60, pitch: -24 }); }
    G.blob(-37, 0, 60, 3, 34, 18, wd, { e: 8, nu: 6, nv: 3 });
    { const b = G.n; G.lathe([[24, -4], [26, -3], [26, 3], [24, 4], [18, 4], [18, -4]], (k) => (k < 4 ? FC.iron : wdD), 20); G.place(b, { x: 66, z: 26, roll: 90 }); }
    G.blob(66, 0, 26, 5, 7, 5, FC.iron, { nu: 8, nv: 5 });
    if (load === 1) G.blob(12, 0, 62, 40, 30, 16, 0x5a4430, { nu: 12, nv: 6 });
    if (load === 2) for (let i = 0; i < 4; i++) G.blob(-10 + i * 16, (i % 2 ? 1 : -1) * 10, 60, 12, 12, 12, 0xe8862a, { nu: 10, nv: 6 });
  })];
}

// ---- a wooden ladder leaning back against something: its feet at the origin, its top `reach` out along -X at h
export function ladder(h = 300, reach = 90) {
  h = q(h); reach = q(reach);
  return ['dladder|' + [h, reach].join('|'), shape((G) => {
    for (const s of [-1, 1]) G.tube([[0, s * 22, 0], [-reach, s * 22, h]], 3.2, FC.oak, { S: 6 });
    for (let z = 30; z < h - 10; z += 34) { const x = (-reach * z) / h; G.tube([[x, -22, z], [x, 22, z]], 2.2, FC.oakL, { S: 5 }); }
  })];
}

// ---- a wicker basket heaped with apples
export function basket(r = 30, fruit = 0xc8342a) {
  r = q(r, 2);
  return ['dbasket|' + [r, hx(fruit)].join('|'), shape((G) => {
    const p = []; for (let k = 0; k <= 6; k++) p.push([r * (0.78 + k * 0.04) + (k % 2) * 1.2, k * r * 0.12]);
    G.lathe(p, (k) => (k % 2 ? 0xa07a44 : 0xb88c50), 14);
    G.blob(0, 0, r * 0.7, r * 0.98, r * 0.98, 3, 0x8a6a3a, { nu: 12, nv: 4 });
    for (let i = 0; i < 9; i++) { const a = i * 2.4, d = i ? r * 0.55 * Math.sqrt(i / 9) : 0; G.blob(Math.cos(a) * d, Math.sin(a) * d, r * 0.78 + (i ? 2 : 6), r * 0.24, r * 0.24, r * 0.22, i % 3 ? fruit : mix(fruit, 0xe0b040, 0.4), { nu: 10, nv: 6 }); }
  })];
}

// ---- an apple tree: a short gnarled trunk, three boughs, a round crown of soft lumps; apples hang on the lumps' undersides
export function appleTree(h = 520, seed = 1) {
  seed = Math.abs(Math.round(seed)) || 0;   // a negative or fractional seed would pick no colour (black)
  h = q(h, 20);
  return ['dapple|' + [h, seed % 6].join('|'), shape((G) => {
    const R = rng(seed * 211 + h), bark = 0x5e4a3a, tr = h * 0.05, leaf = [0x5a8a3a, 0x4e7e32, 0x6a983e];
    G.tube([[0, 0, -16], [h * 0.02, h * 0.01, h * 0.2], [-h * 0.02, h * 0.02, h * 0.42]], (t) => tr * (1.4 - 0.5 * t) * (t < 0.12 ? 1.25 : 1), bark, { S: 8, M: 8, hew: { tw: 1.3, un: 0.17, k: seed } });
    for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI * 2 + R(); G.tube([[0, 0, h * 0.06], [Math.cos(a) * tr * 2, Math.sin(a) * tr * 2, 8], [Math.cos(a) * tr * 3, Math.sin(a) * tr * 3, -6]], (t) => tr * 0.5 * (1 - t * 0.6), bark, { S: 5, M: 5, caps: false, hew: { tw: 0.7, un: 0.14, k: seed + i } }); }
    const lumps = [];
    for (let i = 0; i < 3; i++) { const a = (i / 3) * Math.PI * 2 + R() * 0.6, L = h * (0.26 + R() * 0.06), tip = [Math.cos(a) * L, Math.sin(a) * L, h * (0.62 + R() * 0.08)]; G.tube([[0, 0, h * 0.38], [tip[0] * 0.5, tip[1] * 0.5, h * 0.52], tip], (t) => tr * 0.66 * (1 - t * 0.6), bark, { S: 6, M: 7, caps: false, hew: { tw: 0.9, un: 0.15, k: seed + i * 3 } }); lumps.push([tip[0] * 0.9, tip[1] * 0.9, tip[2] + h * 0.06, h * 0.2]); }
    lumps.push([0, 0, h * 0.78, h * 0.26]); for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI * 2 + 0.7; lumps.push([Math.cos(a) * h * 0.2, Math.sin(a) * h * 0.2, h * 0.66 + R() * h * 0.08, h * 0.17]); }
    const ww = (i, nx, ny, nz) => 1 + wob(nx * 3 + i, ny * 3 + nz * 2) * 0.12;   // how far each lump's skin is pushed out, by direction
    lumps.forEach(([x, y, z, r], i) => G.blob(x, y, z, r * 1.1, r * 1.1, r * 0.82, leaf[i % 3], { nu: 14, nv: 9, warp: (px, py, pz, nx, ny, nz) => { const w = ww(i, nx, ny, nz); return [px * w, py * w, pz * w]; } }));
    // apples on the lumps' undersides, half sunk in the skin at one of its corners (between corners the faces can sit
    // a little inside the curve, and an apple there would hang off nothing); one inside a neighbouring lump is not hung
    const inside = (px, py, pz, j) => lumps.some(([x2, y2, z2, r2], k) => { if (k === j) return false; const u = (px - x2) / (r2 * 1.1), v = (py - y2) / (r2 * 1.1), t = (pz - z2) / (r2 * 0.82), L = Math.hypot(u, v, t) || 1; return L < ww(k, u / L, v / L, t / L) + 0.45; });
    lumps.forEach(([x, y, z, r], i) => { const hung = new Set(); for (let k = 0; k < 7; k++) { const ia = Math.floor(R() * 14), ie = 2 + Math.floor(R() * 3), a = (ia / 14) * Math.PI * 2, el = -Math.PI / 2 + (ie * Math.PI) / 9, ce = Math.cos(el), nx = ce * Math.cos(a), ny = ce * Math.sin(a), nz = Math.sin(el), w = ww(i, nx, ny, nz) * 0.95, px = x + nx * r * 1.1 * w, py = y + ny * r * 1.1 * w, pz = z + nz * r * 0.82 * w; if (hung.has(ia * 9 + ie) || inside(px, py, pz, i)) continue; hung.add(ia * 9 + ie); G.blob(px, py, pz, 6.5, 6.5, 7, k % 4 ? 0xc8342a : 0xd8a040, { nu: 8, nv: 5 }); } });
  })];
}

// ---- a split-rail fence run along X: rough posts every `bay`, three split rails between them, a little crooked
export function railFence(len = 880, h = 100, seed = 1) {
  seed = Math.abs(Math.round(seed)) || 0;   // a negative or fractional seed would pick no colour (black)
  len = q(len, 20); h = q(h);
  return ['drail|' + [len, h, seed % 4].join('|'), shape((G) => {
    const R = rng(seed * 37 + len), n = Math.max(1, Math.round(len / 220)), bay = len / n;
    for (let i = 0; i <= n; i++) { const x = -len / 2 + i * bay; G.blob(x, 0, h / 2 + 4, 6.5, 6.5, h / 2 + 6, FC.weathD, { e: 6, nu: 6, nv: 3 }); G.blob(x, 0, h + 10, 7, 7, 3, mix(FC.weathD, 0x4a4238, 0.5), { e: 4, nu: 6, nv: 3 }); }
    for (let i = 0; i < n; i++) for (const zk of [0.32, 0.62, 0.9]) { const x0 = -len / 2 + i * bay + 4, x1 = x0 + bay - 8, z = h * zk + (R() - 0.5) * 6; G.tube([[x0, (R() - 0.5) * 3, z], [(x0 + x1) / 2, (R() - 0.5) * 4, z + (R() - 0.5) * 4], [x1, (R() - 0.5) * 3, z + (R() - 0.5) * 3]], 3.4, i % 2 ? FC.weath : mix(FC.weath, 0x8a8070, 0.5), { S: 6, flat: () => [1, 0.7] }); }
  })];
}

// ---- a raised bed: a timber frame round dark tilled earth, the crops set in by the map
export function raisedBed(w = 360, d = 140) {
  w = q(w); d = q(d);
  return ['dbed|' + [w, d].join('|'), shape((G) => {
    for (const s of [-1, 1]) { G.blob(0, s * (d / 2 - 5), 20, w / 2, 5, 20, FC.oak, { e: 8, nu: 8, nv: 3 }); G.blob(s * (w / 2 - 5), 0, 20, 5, d / 2, 20, FC.oakD, { e: 8, nu: 6, nv: 3 }); }
    G.blob(0, 0, 34, w / 2 - 8, d / 2 - 8, 4, 0x3e2c1e, { e: 4, nu: 12, nv: 4 });
    for (let x = -w / 2 + 30; x < w / 2 - 20; x += 40) G.blob(x, 0, 37, 10, d / 2 - 14, 2, 0x4a3424, { e: 3, nu: 6, nv: 3 });
  })];
}

// ---- a farm sign: a post, a board on two chains under an arm (the map writes the name on it)
export function farmSign(w = 220) {
  w = q(w);
  return ['dsign|' + w, shape((G) => {
    G.blob(0, 0, 150, 9, 9, 150, FC.oakD, { e: 8, nu: 6, nv: 3 }); G.blob(0, 0, 304, 11, 11, 5, FC.weathD, { e: 6, nu: 6, nv: 3 });
    G.blob(0, w / 2 + 10, 272, 6, w / 2 + 14, 6, FC.oakD, { e: 8, nu: 6, nv: 3 });
    G.tube([[0, 4, 230], [0, 22, 266]], 3, FC.oakD, { S: 5 });
    for (const s of [-1, 1]) G.tube([[0, w / 2 + 10 + s * (w / 2 - 20), 270], [0, w / 2 + 10 + s * (w / 2 - 20), 218]], 1.4, FC.iron, { S: 4, caps: false });
    G.blob(0, w / 2 + 10, 196, 4, w / 2, 32, 0x7a5a3a, { e: 8, nu: 6, nv: 3 });
  })];
}


// ---- an open-fronted cart shed: three posts on stone pads along the front (+X), planked back and ends, a shingled
// pent roof falling to the back, tools hung on the back wall
export function cartShed(w = 900, d = 420) {
  w = q(w); d = q(d);
  return ['dshed|' + [w, d].join('|'), shape((G) => {
    const hf = 360, hb = 280, hd = d / 2, hw = w / 2, wd = FC.weath, wdD = FC.weathD;
    for (const y of [-hw + 20, 0, hw - 20]) { G.blob(hd - 16, y, 10, 22, 22, 10, 0x8a8478, { e: 6, nu: 6, nv: 3 }); G.blob(hd - 16, y, hf / 2 + 10, 13, 13, hf / 2, wdD, { e: 8, nu: 6, nv: 3 }); }
    G.blob(hd - 16, 0, hf + 6, 16, hw, 12, wdD, { e: 8, nu: 6, nv: 3 });
    const under = (x) => (hf + hb) / 2 + 14 + x * ((hf - hb) / (d + 80)) + 4;   // just up inside the roof slab, so no plank top shows
    for (let y = -hw + 16; y < hw - 10; y += 30) G.blob(-hd + 6, y, under(-hd + 6) / 2, 5, 14, under(-hd + 6) / 2, Math.round(y / 30) % 2 ? wd : mix(wd, 0x7a7060, 0.4), { e: 12, nu: 4, nv: 3 });
    for (const s of [-1, 1]) for (let x = -hd + 16; x < hd - 30; x += 30) { const top = under(x); G.blob(x, s * (hw - 6), top / 2, 14, 5, top / 2, Math.round(x / 30) % 2 ? wd : mix(wd, 0x7a7060, 0.4), { e: 12, nu: 4, nv: 3 }); }
    { const L = Math.hypot(d + 80, hf - hb), a = (Math.atan2(hf - hb, d + 80) * 180) / Math.PI, b = G.n; G.blob(0, 0, 0, L / 2, hw + 40, 6, 0x4a3e3a, { e: 8, nu: 10, nv: 3 }); G.place(b, { x: 0, z: (hf + hb) / 2 + 14, pitch: -a }); }
    // on the back wall: a rake, a scythe, a coil of rope on pegs
    for (const y of [-160, 40, 220]) G.blob(-hd + 14, y, 200, 5, 4, 4, wdD, { e: 6, nu: 6, nv: 3 });
    G.tube([[-hd + 18, -170, 40], [-hd + 18, -160, 214]], 2.4, FC.oakL, { S: 5 }); G.tube([[-hd + 18, -190, 214], [-hd + 18, -150, 214]], 2.6, FC.oakL, { S: 5 }); for (let i = 0; i < 6; i++) G.tube([[-hd + 18, -186 + i * 6, 214], [-hd + 24, -186 + i * 6, 228]], 1, FC.iron, { S: 4 });
    // the scythe hung on its peg by the snath, the blade curving away over the next peg's head; a coil of rope over the third
    G.tube([[-hd + 18, 40, 34], [-hd + 18, 40, 222]], 2.4, FC.oakL, { S: 5 }); G.tube([[-hd + 19, 40, 214], [-hd + 21, 0, 222], [-hd + 23, -40, 206]], 1.6, 0x8a9096, { S: 4, flat: () => [1, 0.3] });
    for (const k of [0, 1]) { const pts = []; for (let i = 0; i <= 16; i++) { const a = (i / 16) * Math.PI * 2; pts.push([-hd + 18 + k * 3, 220 + Math.sin(a) * (20 - k * 3), 180 + k * 2 + Math.cos(a) * (20 - k * 3)]); } G.tube(pts, 2.6, k ? 0xa8885a : 0xb89a68, { S: 5, caps: false }); }
  })];
}

// ---- an old wooden plough left in the furrows: beam, handles, the iron share and coulter
export function plough() {
  return ['dplough', shape((G) => {
    G.tube([[90, 0, 50], [0, 0, 40], [-60, 0, 24]], 5, FC.oakD, { S: 6 });
    for (const s of [-1, 1]) G.tube([[-40, 0, 26], [-90, s * 26, 70], [-120, s * 30, 92]], 3.4, FC.oak, { S: 6 });
    G.tube([[-110, -30, 82], [-110, 30, 82]], 2.4, FC.oak, { S: 5 });
    G.tube([[10, 0, 40], [0, 0, 4]], 3, FC.iron, { S: 5 }); G.tube([[-56, 0, 26], [-20, 0, 6], [30, 0, 2]], 4, FC.rust, { S: 5, flat: () => [1.4, 0.5] });
  })];
}

// ---- a ploughed field: long low ridges of turned earth along X, a lighter top on each, a grassy headland round it
export function furrows(w = 1600, d = 1000, rows = 14) {
  w = q(w); d = q(d);
  return ['dfurrow|' + [w, d, rows].join('|'), shape((G) => {
    const pitch = d / rows;
    for (let i = 0; i < rows; i++) { const y = -d / 2 + pitch * (i + 0.5); G.blob(0, y, 2, w / 2 - 30, pitch * 0.42, 9, (x, yy, z) => (z > 0.45 ? 0x6a5438 : 0x4e3c28), { e: 4, nu: 16, nv: 6 }); }
    G.blob(0, 0, -2, w / 2 + 40, d / 2 + 40, 3, 0x6a7a3a, { e: 10, nu: 10, nv: 3 });
  })];
}

// ---- the Blight where it broke the ground: a low heaving mat of fungal growth, rust-dark and mottled with pale flesh,
// split by black seams; the Vale's red-capped toadstools crowd up out of it (one great one, a ring of big ones, many
// small), pale puffballs swell between them. Glowing pores are left to the map (the strain's lime).
// strain: 'toad' (the Vale's) or 'mire' (the Wildwood's: a sodden olive mat, the caps a deep green, the flesh grey-pale)
const MASS = {
  toad: { flesh: 0xe2d8c0, rust: 0x7a3e2c, rustD: 0x4e2a20, pink: 0xb8907a, seam: 0x2a1a16, cap: 0xa4432a, capD: 0x7a2a1a, gill: 0xd8c8a4, puff: [0xf2ece0, 0xa89a80] },
  mire: { flesh: 0xcfd3b4, rust: 0x3e4a32, rustD: 0x262e22, pink: 0x6a765a, seam: 0x121812, cap: 0x3e6c4c, capD: 0x2a4a36, gill: 0xc4c8a8, puff: [0xdfe6cc, 0x8e9a7e] },
  rust: { flesh: 0xdac9a6, rust: 0x8a4a22, rustD: 0x5a2e16, pink: 0xb08a6a, seam: 0x2a160e, cap: 0xc4782c, capD: 0x8a5018, gill: 0xd8c09a, puff: [0xf2e2c0, 0xa88a60] },
  shade: { flesh: 0xd0c4da, rust: 0x4a3450, rustD: 0x2e2034, pink: 0x8a6a96, seam: 0x1a1020, cap: 0x56367c, capD: 0x3a2256, gill: 0xd8cce4, puff: [0xeae2f2, 0x9a86aa] },
  char: { flesh: 0x8e7e76, rust: 0x3a2e2a, rustD: 0x221a18, pink: 0x6a5650, seam: 0x120c0a, cap: 0x2a2326, capD: 0x1a1416, gill: 0x9a8a80, puff: [0xd8ccc4, 0x6a5e58] },
};
export function blightMass(r = 260, seed = 1, strain = 'toad') {
  seed = Math.abs(Math.round(seed)) || 0;   // a negative or fractional seed would pick no colour (black)
  r = q(r);
  return ['dblight2|' + [r, seed % 5].join('|') + (strain === 'toad' ? '' : '|' + strain), shape((G) => {
    const P = MASS[strain] || MASS.toad, R = rng(seed * 97 + r), { flesh, rust, rustD, pink, seam, cap, capD, gill } = P;
    const mott = (nx, ny, nz, i) => { const w = wob(nx * 5 + i, ny * 5 + nz * 4); return nz < -0.2 ? rustD : w > 0.68 ? seam : w > 0.25 ? rust : w < -0.45 ? flesh : pink; };
    for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2 + R(), d = i ? r * (0.3 + R() * 0.45) : 0, rr2 = r * (i ? 0.34 + R() * 0.18 : 0.6); G.blob(Math.cos(a) * d, Math.sin(a) * d, rr2 * 0.12, rr2, rr2 * (0.8 + R() * 0.3), rr2 * 0.34, (nx, ny, nz) => mott(nx, ny, nz, i), { nu: 12, nv: 7, warp: (x, y, z, nx, ny, nz) => { const w = 1 + wob(nx * 3 + i, ny * 3 + nz) * 0.16; return [x * w, y * w, Math.max(z * w, -rr2 * 0.12 - 3)]; } }); }   // its flat underside just under the ground (it sat a hair above it)
    const toad = (x, y, z, h, w, lean) => { const b = G.n; G.lathe([[w * 0.24, -10 - z], [w * 0.24, -4], [w * 0.2, h * 0.18], [w * 0.15, h * 0.55], [w * 0.13, h * 0.92], [w * 0.5, h * 0.94], [w * 0.53, h], [w * 0.42, h + w * 0.22], [0, h + w * 0.3]], (k) => (k < 4 ? flesh : k < 5 ? gill : k < 6 ? capD : cap), 10); for (let q2 = 0; q2 < 5; q2++) { const a = R() * 6.28, rr2 = w * (0.06 + R() * 0.3), skin = h + w * 0.3 - (w * 0.08) * (rr2 / (w * 0.42)); G.blob(Math.cos(a) * rr2, Math.sin(a) * rr2, skin, w * 0.05, w * 0.05, w * 0.03, flesh, { nu: 6, nv: 4 }); } G.place(b, { x, y, z, pitch: lean, yaw: R() * 360 }); };   // warts on the cap's skin
    toad(r * 0.05, 0, r * 0.12, r * 1.15, r * 0.8, 5);
    for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI * 2 + R(), d = r * (0.42 + R() * 0.15); toad(Math.cos(a) * d, Math.sin(a) * d, r * 0.06, r * (0.5 + R() * 0.15), r * (0.38 + R() * 0.1), (R() - 0.5) * 24); }
    for (let i = 0; i < 12; i++) { const a = R() * Math.PI * 2, d = r * (0.25 + R() * 0.75); toad(Math.cos(a) * d, Math.sin(a) * d, d > r * 0.7 ? 2 : r * 0.04, r * (0.14 + R() * 0.14), r * (0.12 + R() * 0.08), (R() - 0.5) * (d > r * 0.7 ? 14 : 36)); }   // out past the mat they stand in the earth
    for (let i = 0; i < 4; i++) { const a = R() * Math.PI * 2, d = r * (0.3 + R() * 0.5), pr = r * (0.1 + R() * 0.07); G.blob(Math.cos(a) * d, Math.sin(a) * d, r * 0.08 + pr * 0.7, pr, pr, pr * 0.85, (nx, ny, nz) => (nz > 0.6 ? P.puff[0] : nz < -0.3 ? P.puff[1] : flesh), { nu: 12, nv: 8 }); }
  })];
}

// ---- a field of standing wheat (out of reach, past the walls): a soft-edged slab of ears, lighter on top, rows in it
export function wheatField(w = 4000, d = 3000, c = 0xd8b45e, seed = 1) {
  seed = Math.abs(Math.round(seed)) || 0;   // a negative or fractional seed would pick no colour (black)
  w = q(w, 100); d = q(d, 100);
  return ['dwheat|' + [w, d, hx(c), seed % 4].join('|'), shape((G) => {
    G.blob(0, 0, 0, w / 2, d / 2, 70, (nx, ny, nz) => (nz < 0.3 ? dark(c, 0.7) : wob(nx * 30 + seed, ny * 3) > 0.55 ? dark(c, 0.88) : wob(ny * 40, nx * 2 + seed) < -0.5 ? mix(c, 0xf2dc96, 0.4) : c), { e: 5, nu: 40, nv: 10, warp: (x, y, z, nx, ny, nz) => [x, y, nz > 0.2 ? z + wob(x * 0.004 + seed, y * 0.004) * 10 : z] });
  })];
}

// ---- a duck house on a raft at the pond's edge: a little pitched hut, a ramp to the water
export function duckHouse() {
  return ['dduck', shape((G) => {
    G.blob(0, 0, 4, 90, 70, 4, FC.weathD, { e: 8, nu: 8, nv: 3 });
    G.blob(0, 0, 50, 56, 48, 42, 0xe8e0cc, { e: 10, nu: 8, nv: 4 }); G.blob(57, 0, 30, 2, 18, 20, 0x2a221c, { e: 8, nu: 4, nv: 3 });
    for (const s of [-1, 1]) { const b = G.n; G.blob(0, 0, 0, 66, 36, 3, 0x5a7a52, { e: 8, nu: 6, nv: 3 }); G.place(b, { y: s * 26, z: 104, roll: -s * 32 }); }
    { const b = G.n; G.blob(0, 0, 0, 40, 16, 2, FC.weath, { e: 8, nu: 6, nv: 3 }); G.place(b, { x: 116, z: 4, pitch: -6 }); }
  })];
}


// ---- a tree for the distance (the woods past the walls, the giants on the skyline): a trunk and a crown of a few soft
// lumps, or a fir of stacked skirts; a tenth of a near tree's faces
export function farTree(h = 1800, kind = 0, leaf = 0x355e2c, seed = 1) {
  seed = Math.abs(Math.round(seed)) || 0;   // a negative or fractional seed would pick no colour (black)
  h = q(h, 200);
  return ['dfartree|' + [h, kind, hx(leaf), seed % 3].join('|'), shape((G) => {
    if (kind === 1) { VA.fir(G, h, leaf, (seed % 3) * 3.7 + 1); G.lod = [[1700, 22], [3600, 60], [7000, 130]]; return; }
    const R = rng(seed * 59 + h), bark = 0x5a4434, tr = h * 0.04; G.tube([[0, 0, -20], [tr * 0.3, 0, h * 0.3], [0, 0, h * 0.62]], (t) => tr * (1.45 - 0.75 * t) * (t < 0.1 ? 1.3 : 1), bark, { S: 7, M: 6, caps: false, hew: { tw: 0.7, un: 0.13, k: seed } }); for (let i = 0; i < 3; i++) { const a = i * 2.1 + seed; G.tube([[0, 0, h * 0.42], [Math.cos(a) * h * 0.08, Math.sin(a) * h * 0.08, h * 0.52], [Math.cos(a) * h * 0.16, Math.sin(a) * h * 0.16, h * 0.62]], (t) => tr * 0.5 * (1 - 0.5 * t), bark, { S: 5, M: 3, caps: false, hew: { tw: 0.4, un: 0.12, k: i } }); }
    for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI * 2 + R(), d = i ? h * 0.16 : 0, r = h * (i ? 0.2 : 0.27); G.blob(Math.cos(a) * d, Math.sin(a) * d, h * (i ? 0.64 : 0.74), r * 1.1, r * 1.1, r * 0.8, i % 2 ? dark(leaf, 0.9) : leaf, { nu: 10, nv: 6 }); }
  })];
}

// ---- a lump of hedge (hawthorn, field maple): four soft masses of leaf, lighter on top, a scatter of may blossom if
// asked; half the faces of a garden bush, made to be set shoulder to shoulder along a line
export function hedgeLump(r = 200, leaf = 0x4e7a30, bloom = 0, seed = 1) {
  seed = Math.abs(Math.round(seed)) || 0;   // a negative or fractional seed would pick no colour (black)
  r = q(r, 20);
  return ['dhedge2|' + [r, hx(leaf), hx(bloom), seed % 3].join('|'), shape((G) => {
    const R = rng(seed * 23 + r), lumps = [];
    for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI * 2 + R() * 0.8, d = i ? r * 0.42 : 0, s = r * (i ? 0.66 : 0.82); lumps.push([Math.cos(a) * d, Math.sin(a) * d, s * 0.72, s]); }
    const ww = (x, nx, ny, nz) => 1 + wob(nx * 3 + x * 0.01, ny * 3 + nz * 2) * 0.1;   // how far a lump's skin is pushed out, by direction
    const spans = []; for (const [x, y, z, s] of lumps) { const b0 = G.n; G.blob(x, y, z, s, s, s * 0.82, (nx, ny, nz) => (nz > 0.55 ? mix(leaf, 0x8aba54, 0.3) : nz < -0.3 ? dark(leaf, 0.72) : leaf), { nu: 11, nv: 7, warp: (px, py, pz, nx, ny, nz) => { const w = ww(x, nx, ny, nz); return [px * w, py * w, pz * w]; } }); spans.push([b0, G.n]); }
    // may blossom on the lumps' skins (at the skin's own corners, so each sits half in the leaves), never inside a
    // neighbouring lump (where it would not show)
    if (bloom) for (let i = 0; i < 16; i++) { const j = Math.floor(R() * lumps.length), [b0, b1] = spans[j], k = b0 + Math.floor(R() * (b1 - b0)), px = G.pos[k * 3], py = G.pos[k * 3 + 1], pz = G.pos[k * 3 + 2], [x, y, z] = lumps[j];
      if (pz < z + 4) continue;
      if (lumps.some(([x2, y2, z2, s2], m) => { if (m === j) return false; const u = (px - x2) / s2, v = (py - y2) / s2, t = (pz - z2) / (s2 * 0.82), L = Math.hypot(u, v, t) || 1; return L < ww(x2, u / L, v / L, t / L) + 0.35; })) continue;
      G.blob(px, py, pz, 7, 7, 4, bloom, { nu: 6, nv: 4 }); void x; void y; }
  })];
}
export { q, hx, rng };
