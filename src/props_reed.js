// (NOTES 457) Reedwick: a village of fisher gnomes in the wet end of the Wildwood, which the Blight has put under water. They live in what
// the water gives them: snail shells with a door in the mouth, boats turned over on a ring of stone, huts of reed on legs. Everything that
// was under when the water was high is stained to that line (wl: how far above its own foot the line is).
//   Shapes stand on z 0, their door to +x.
import { shape, wob } from './propkit.js';
import * as ME from './props_mere.js';   // (NOTES 523) all of it cut anew with flat faces; what each is and where it goes is still told here

const TAU = Math.PI * 2, wv = (n) => { const s = Math.sin(n * 127.1 + 7.7) * 43758.5453; return s - Math.floor(s); };
const mixc = (a, b, k) => { const f = (s) => Math.round(((a >> s) & 255) * (1 - k) + ((b >> s) & 255) * k); return (f(16) << 16) | (f(8) << 8) | f(0); };
export const RC = { wood: 0x8a6a48, woodL: 0xae8c60, woodD: 0x5c4530, plank: 0x9c7c54, plankL: 0xb89868, plankD: 0x74583a, stone: 0x8a8a7e, stoneL: 0xa6a494, stoneD: 0x64645c, reed: 0xb89a54, reedL: 0xd2b66c, reedD: 0x8c7038, green: 0x6e8c3c, greenL: 0x96b04c, greenD: 0x4a6a30, rope: 0xc8b484, slime: 0x46553a, scum: 0x9aa482, bone: 0xe8dcc0, boneD: 0xb8a684, pink: 0xe88aa0, cream: 0xfaeeda, glow: 0xc27a2c, iron: 0x4a4a4c, teal: 0x2f7d74, red: 0xc0503a, root: 0x3a2c2c, rootL: 0x5c4640, sac: 0xd8a03c };
// wet to the line, with the scum it left along it
const wet = (wl, z, c) => (z > wl + 7 ? c : z > wl - 7 ? RC.scum : mixc(c, RC.slime, 0.5 + 0.12 * Math.min(1, (wl - z) / 160)));

// a snail's shell somebody has moved into; a boat turned over on a ring of stone, L long along y; a hut of reed on legs, its floor h up. The door of each looks to +x; with each what of it is alight
export const shellHouse = (r, seed = 1, wl = -999, bell = 0) => ['rshell|' + [r, seed, wl, bell].join('|'), shape((G) => ME.shell(G, r, seed, wl, bell))];
export const shellGlow = (r, seed = 1) => ['rshellg|' + [r, seed].join('|'), shape((G) => ME.shellLit(G, r))];
export const boatHouse = (L, seed = 1, wl = -999) => ['rboath|' + [L, seed, wl].join('|'), shape((G) => ME.hullHouse(G, L, seed, wl))];
export const boatGlow = (L) => ['rboathg|' + L, shape((G) => ME.hullLit(G, L))];
export const stiltHut = (h, seed = 1, wl = -999) => ['rstilt|' + [h, seed, wl].join('|'), shape((G) => ME.hut(G, h, seed, wl))];
export const stiltGlow = (h) => ['rstiltg|' + h, shape((G) => ME.hutLit(G, h))];

// ---------------------------------------------------------------- on the water and beside it
export const rowBoat = (L = 330, seed = 1) => ['rboat|' + [L, seed].join('|'), shape((G) => ME.rowboat(G, L, seed))];
export const coracle = (r = 110, seed = 1) => ['rcora|' + [r, seed].join('|'), shape((G) => ME.hideboat(G, r, seed))];
// a length of staging along x, its boards at z 0; deep: how far down its posts go
export const jetty = (L, w = 150, deep = 260, seed = 1, wl = -20) => ['rjetty|' + [L, w, deep, seed, wl].join('|'), shape((G) => ME.staging(G, L, w, deep, seed, wl))];
// a post with a jar of light hung from it
export const jarPost = (seed = 1, wl = -999) => ['rjar|' + seed + '|' + wl, shape((G) => ME.jarpost(G, seed, wl))];
export const jarGlow = () => ['rjarg', shape((G) => ME.jarLit(G))];
export const lily = (r = 200, seed = 1) => ['rlily|' + [r, seed].join('|'), shape((G) => ME.pad(G, r, seed))];
export const lotus = (r = 80, seed = 1) => ['rlotus|' + [r, seed].join('|'), shape((G) => ME.lotus(G, r, [[RC.pink, 0xf8c0c8], [RC.cream, 0xffffff], [0xf0b060, 0xfadc9a]][seed % 3], seed * 2.7))];
export const lotusGlow = (r = 80) => ['rlotusg|' + r, shape((G) => { G.blob(0, 0, r * 0.34, r * 0.2, r * 0.2, r * 0.16, 0xffe08a, { nu: 9, nv: 6 }); })];
export const cattail = (h = 620, seed = 1) => ['rcat|' + [h, seed].join('|'), shape((G) => ME.mace(G, h, seed * 1.7))];
export const sedge = (h = 300, seed = 1) => ['rsedge|' + [h, seed].join('|'), shape((G) => ME.sedge(G, h, seed * 1.3))];
export const eelTrap = (seed = 1) => ['reel|' + seed, shape((G) => ME.trap(G, seed + 0.5))];
export const netRack = (L = 420, seed = 1) => ['rnet|' + [L, seed].join('|'), shape((G) => ME.nets(G, L, seed * 1.9))];
export const fishRack = (seed = 1) => ['rfish|' + seed, shape((G) => ME.drying(G, seed * 2.3))];
export const pot = (seed = 1) => ['rpot|' + seed, shape((G) => ME.crock(G, seed))];
export const buoy = (seed = 1) => ['rbuoy|' + seed, shape((G) => ME.buoyed(G, seed))];
export const weed = (w = 200, seed = 1) => ['rweed|' + [w, seed].join('|'), shape((G) => ME.hangWeed(G, w, seed * 1.3))];

// ---------------------------------------------------------------- the village gate: the jaws of a pike older than the one that is left
export const jawArch = (w = 560, h = 900) => ['rjaw|' + [w, h].join('|'), shape((G) => ME.jaws(G, w, h))];

// ---------------------------------------------------------------- what holds the water back: roots thrown across the valley and packed with mud. w along x, h up
export const damWall = (w, h, seed = 1) => ['rdam|' + [w, h, seed].join('|'), shape((G) => ME.dam(G, w, h, seed))];
export const damGlow = (w, h, seed = 1) => ['rdamg|' + [w, h, seed].join('|'), shape((G) => ME.damLit(G, w, h, seed))];
// a drowned tree: bare, with what is left of its boughs
export const drowned = (h = 1300, seed = 1) => ['rdrown|' + [h, seed].join('|'), shape((G) => { const r = h * 0.075, lx = (wv(seed) - 0.5) * h * 0.24, C = (t, a) => (t < 0.3 && Math.sin(a * 2 + t * 20) > 0.1 ? RC.greenD : Math.sin(a * 5 + t * 5) > 0.45 ? 0x9a9484 : 0x7a7466); G.tube([[0, 0, -160], [lx * 0.2, 0, h * 0.3], [lx * 0.7, 20, h * 0.66], [lx, 0, h]], (t) => r * (1.3 - 1.05 * t) * (1 + 0.7 * Math.exp(-t * 12)), C, { S: 11, M: 16 }); for (let i = 0; i < 6; i++) { const t = 0.42 + i * 0.09, a = i * 2.2 + seed, L = h * (0.34 - 0.035 * i) * (0.7 + 0.5 * wv(i + seed)), x = lx * t, z = h * t; G.tube([[x, 0, z - 20], [x + Math.cos(a) * L * 0.5, Math.sin(a) * L * 0.5, z + L * 0.2], [x + Math.cos(a + 0.3) * L, Math.sin(a + 0.3) * L, z + L * 0.62]], (q) => r * 0.4 * (1 - 0.86 * q) * (1.2 - t * 0.6), C, { S: 6, M: 7 }); } for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + seed; G.tube([[Math.cos(a) * r * 0.7, Math.sin(a) * r * 0.7, 40], [Math.cos(a) * r * 1.9, Math.sin(a) * r * 1.9, -30], [Math.cos(a) * r * 3, Math.sin(a) * r * 3, -170]], (t) => r * 0.42 * (1 - 0.6 * t), C, { S: 6, M: 6 }); } })];
void mixc;
// ---- Grandfather Toad's own (boss_toad.js), in his centimetres: x to its side, y ahead, z up. An eye of gold with a bar across it; the lid,
// half a shell that comes down over it; and, in the game's units, the lily pad he wears
const EYE = 16.5, cup = (G, r, sx, sz, col, n = 22, m = 4) => G.surf((u, v) => { const a = u * TAU, x = Math.cos(a) * sx * v, z = Math.sin(a) * sz * v; return [x * r, Math.sqrt(Math.max(0, 1 - x * x - z * z)) * r, z * r]; }, 1, 0, n, 0, 1, m, col);
export const toadEye = () => ['toadeye', shape((G) => { G.blob(0, 0, 0, EYE, EYE, EYE, 0x3a3018, { nu: 20, nv: 14 }); cup(G, EYE * 1.03, 0.62, 0.27, 0x120c08, 24, 3); })];
export const toadIris = () => ['toadiris', shape((G) => { cup(G, EYE * 1.012, 0.86, 0.84, (u, v) => (v > 0.86 ? 0x8a4a14 : (Math.floor(u * 22) % 3 === 0) !== v > 0.5 ? 0xf0b834 : 0xe09a24), 22, 5); })];
export const toadEyeGlow = () => ['toadeyeg', shape((G) => { G.blob(-5, EYE * 0.93, 6.4, 2.6, 1, 2.3, 0xfff4dc, { nu: 8, nv: 5 }); G.blob(5.6, EYE * 0.95, -4.6, 1.3, 0.7, 1.2, 0xfff4dc, { nu: 7, nv: 4 }); })];
export const toadLid = () => ['toadlid', shape((G) => { G.surf((u, v) => { const a = u * Math.PI, b = v * Math.PI, r = EYE * 1.12; return [Math.cos(a) * r * Math.sin(b), Math.sin(a) * Math.sin(b) * r, Math.cos(b) * r]; }, 0, 1, 18, -0.42, 0.5, 11, (u, v) => (v > 0.44 ? 0x4a5226 : Math.sin(v * 34 + 2 * Math.sin(u * 9)) > 0.55 ? 0x66702e : 0x7f8a3a)); })];
export const toadHat = () => ['toadhat', shape((G) => { const R0 = 138, gap = 0.3, g0 = -2.2, top = (u, v) => { const a = g0 + gap / 2 + u * (TAU - gap), r = R0 * v * (1 + 0.035 * Math.sin(a * 5) + 0.02 * Math.sin(a * 9 + 1)); return [Math.cos(a) * r, Math.sin(a) * r, 22 - 46 * v * v + 9 * Math.sin(a * 3 + 0.6) * v * v + (v > 0.9 ? 7 : 0)]; };
  G.surf(top, 0, 1, 40, 0.03, 1, 7, (u, v) => (v > 0.88 ? 0xa05a4e : Math.abs(Math.sin(u * 40 * Math.PI / 2)) < 0.26 ? 0xa4bc52 : v < 0.3 ? 0x8caa48 : (Math.floor(u * 40) % 5 === 1 && v > 0.55) ? 0x5e7c34 : 0x74923e)); G.surf((u, v) => { const q = top(u, v); return [q[0] * 0.985, q[1] * 0.985, q[2] - 9]; }, 1, 0, 40, 0.03, 1, 7, (u, v) => (v > 0.8 ? 0x9a5648 : Math.abs(Math.sin(u * 40 * Math.PI / 2)) < 0.26 ? 0xa8804c : 0x8a5c42));
  G.surf((u, v) => { const q = top(u, 1); return [q[0] * (1 - 0.015 * v), q[1] * (1 - 0.015 * v), q[2] - 9 * v]; }, 1, 0, 40, 0, 1, 1, 0x8a4c46); })];
// ---- what he sits on: a shelf of bracket as broad as a barn door, grown out of the dam's face. Its top is at 0; y ahead is out from the dam
export const toadSeat = () => ['toadseat', shape((G) => ME.seat(G))];
export const damLog = (L, seed = 1) => ['rdaml|' + [L, seed].join('|'), shape((G) => ME.damLog(G, L, seed * 2.1))];
export const farLamp = (k = 0) => ['rfarlamp|' + k, shape((G) => { const r = 34 + 13 * k; G.blob(0, 0, 0, r, r, r * 1.2, [0xffb050, 0xffc870, 0xff9c3c][k], { nu: 9, nv: 7 }); })];
