// (NOTES 511) Chapter 5, the third map: inside her ribs. Its shape is in ribshape.js, its pieces in props_ribs.js; the hide between the ribs, the mould that burns and the three
// walls of it are ribsworks.js; the hatchling is hatchling.js, and what happens is rules_ribs.js.
//
// Local frame: x across (+x is on your left), y the way you go. In by the tear in her belly (y -10,900), past the nest, past the tower she once swallowed, to the door of her heart.
import * as THREE from 'three';
import { V, R } from './mapkit.js';
import { Terrain, hills, nz } from './terrain.js';
import { terraKit } from './terrakit.js';
import * as P from './props_pit.js';
import * as D from './props_dragon.js';
import * as G from './props_hoard.js';
import * as Q from './props_wing.js';
import * as Y from './props_plot.js';
import * as C from './props_castle.js';
import * as B from './props_ribs.js';
import * as BB from './props_bough.js';
import { bombCart } from './props_bombs.js';
import { letterBox, wateringCan, gardenBench } from './village_bits.js';
import { START, NR, RY, END, DOOR, DG, half, top, wall, land, GATE, NEST, TOWER, CART, FIELDS, fluff, lerp, sst, clamp, wv } from './ribshape.js';

const { pick } = P;
export const OUT = [980, 10250], CAMP = [3560, -1150], BROKE = [7, 1, 0.40, 0.76];   // the portal; the camp of those who came for her; the rib that broke: which, how much of it stands, where it goes on above
function height(x, y) {
  const a = Math.abs(x), w = y > END ? lerp(wall(END), 2300, sst(END, END + 1500, y)) : wall(y); let z = 26 * hills(x, y, 2100, 7) + 9 * nz(x, y, 520, 4) + 34 * sst(0.55, 1, a / w);
  // each of her belly plates rises to its edge, and there the next one begins lower down
  { const q = (y + 620 * (x / 5700) ** 2 + 12600) / 1180, f = q - Math.floor(q); z += 34 * f * f * (1 - sst(w - 500, w - 100, a)) * (y < DOOR ? 1 : 0); }
  // the bank along her side: earth, old mould and moss, up to where the hide begins
  z += sst(w - 60, w + 620, a) * (300 + 130 * hills(x, y, 900, 3));
  // outside: hills of gold, and the rim of the crater
  z += sst(w + 900, w + 3600, a) * (520 + 900 * hills(x, y, 2900, 9)); z += sst(START - 700, START - 3000, y) * (420 + 500 * hills(x, y, 2300, 2)); z += sst(DOOR + 900, DOOR + 3200, y) * 900; return z;
}
const JADE = [0x879586, 0x7c8d7e, 0x909b8c, 0x748679];
function paint(q) {
  const g = q.g, css = (h, a) => `rgba(${(h >> 16) & 255},${(h >> 8) & 255},${h & 255},${a})`; q.all(0xd9a040);
  // outside: gold as far as one can see
  q.blots(700, 120, 520, [0xe4ae48, 0xcf9238, 0xf0bf5c, 0xc4862e], 0.5); q.blots(900, 20, 70, [0xf6cf74, 0xb87a2a], 0.5);
  // her belly from inside: broad plates across it, each a little over the next, bowed the way you go
  const arc = (k) => { const y0 = -12600 + k * 1180, L = []; for (let i = 0; i <= 40; i++) { const u = i / 20 - 1; L.push([u * 5700, y0 - 620 * u * u + 26 * Math.sin(u * 9 + k * 2) + 14 * Math.sin(u * 23 + k)]); } return L; }, line = (L, w, c, a, dy = 0, rag = 0) => { g.strokeStyle = css(c, a); g.lineWidth = w; g.beginPath(); L.forEach(([x, y], i) => { const o = dy + rag * Math.sin(i * 1.7 + w); i ? g.lineTo(x, y + o) : g.moveTo(x, y + o); }); g.stroke(); };
  g.save(); g.beginPath(); for (const e of [-1, 1]) for (let i = 0; i <= 60; i++) { const y = lerp(START - 700, DOOR + 900, e < 0 ? i / 60 : 1 - i / 60), x = e * (half(clamp(y, START, END)) + 260); i || e > 0 ? g.lineTo(x, y) : g.moveTo(x, y); } g.closePath(); g.clip();
  for (let k = 0; k < 22; k++) { const A = arc(k), Z = arc(k + 1); q.poly([...A, ...Z.slice().reverse()], pick(JADE, k * 3 + 1), 1); for (let j = 1; j <= 5; j++) line(Z, 70, 0xf2f4e4, 0.05, -j * 60); for (let j = 1; j <= 6; j++) line(A, 70, 0x3c5a5a, 0.075, j * 44); }
  q.blots(900, 60, 340, [0x959e8f, 0x758679, 0x869282, 0x6b7e73], 0.24); q.blots(420, 30, 120, [0xa1a899, 0x64776a], 0.24);
  // where a plate is split, and what has blown in: earth, leaves, moss in every joint
  for (let k = 0; k < 22; k++) { const A = arc(k), Z = arc(k + 1); for (let m = 0; m < 5; m++) { const i = 3 + Math.floor(q.r() * 34), a = A[i], z = Z[Math.min(40, i + Math.floor(q.r() * 3) - 1)]; g.strokeStyle = css(0x4a5a50, 0.62); g.lineWidth = q.rr(14, 28); g.beginPath(); g.moveTo(a[0], a[1]); const n = 6, sp = q.r() < 0.45 ? 1 : q.rr(0.3, 0.7); for (let s = 1; s <= n; s++) { const t = s / n * sp; g.lineTo(lerp(a[0], z[0], t) + q.rr(-60, 60), lerp(a[1], z[1], t)); } g.stroke(); } }
  for (let k = 0; k < 23; k++) { const A = arc(k); line(A, 120, 0x5c7048, 0.34, 26, 16); line(A, 58, 0x2c3c38, 0.88, 8, 7); line(A, 40, 0xd1d0bd, 0.80, -42, 3); line(A, 40, 0x7c9a4a, 0.45, 44, 14); }
  q.blots(200, 120, 420, [0x7f8f60, 0x74865a, 0x8a9868], 0.20); q.blots(420, 24, 90, [0x7f8c48, 0x6c7a3c, 0x93a056], 0.5);
  // gold washed in by the tear, and thinning out
  for (let i = 0; i < 420; i++) { const t = q.r(), y = START + 200 + 3600 * t * t, x = q.rr(-1, 1) * (700 + 2300 * t); q.blot(x, y, q.rr(14, 60), pick([0xf0bc50, 0xe0a43c, 0xffd878], i), 0.75, 0.6, q.rr(0, 3)); }
  // under the mould the plates have gone grey blue
  for (const [x, y, a, b, r] of FIELDS) { q.blot(x, y, Math.max(a, b) * 1.10, 0x6f86a0, 0.40, Math.min(a, b) / Math.max(a, b), r + (b > a ? Math.PI / 2 : 0), 0.14); q.blot(x, y, Math.max(a, b) * 0.95, 0x5a7090, 0.55, Math.min(a, b) / Math.max(a, b), r + (b > a ? Math.PI / 2 : 0), 0.14); }
  // the nest's ash; and toward the heart, a dark red that comes through from below
  q.blot(NEST[0], NEST[1], 1080, 0x7a6846, 0.55, 1, 0, 0.12); q.blot(NEST[0], NEST[1], 720, 0x54483a, 0.6, 1, 1, 0.16); q.wash(5200, 11600, 0x5a2420, 0.55); for (let i = 0; i < 26; i++) { const a = i / 26 * 3.1416 + 0.04, L = q.rr(1700, 4300); g.strokeStyle = css(0x4a1c1c, 0.34); g.lineWidth = q.rr(20, 60); g.beginPath(); g.moveTo(0, DOOR); let x = 0, y = DOOR; for (let s = 0; s < 9; s++) { x += Math.cos(a) * L / 9 + q.rr(-90, 90); y -= Math.sin(a) * L / 9; g.lineTo(x, y); } g.stroke(); }
  // along the banks: earth and moss
  for (const e of [-1, 1]) for (let i = 0; i < 90; i++) { const y = q.rr(START, DOOR), x = e * (wall(clamp(y, START, END)) + q.rr(-240, 380)); q.blot(x, y, q.rr(120, 300), pick([0x6e6a44, 0x7c8048, 0x5e5a3e, 0x54627a], i), 0.6, 0.6, 1.5); }
  g.restore(); void sst;
}
export function buildRibs(M, O) {
  const { GM, cx, cy, hx, hy } = O, T = new Terrain({ cx, cy, hx, hy, out: 5000, height, paint, rock: 0xc08a3c, rock2: 0x9a6a2c, px: 9, pads: [[NEST[0], NEST[1], 1500, 1500, 0, 0, 700], [TOWER[0], TOWER[1], 1200, 1200, 0, 0, 500], [...CAMP, 1100, 1700, 0, null, 300], [CART[0], CART[1], 640, 560, 0, null, 300], [OUT[0], OUT[1], 1400, 1000, 0, 0, 500]] }); GM.zones[O.zone].terrain = T; T.build(O.world, O.chunk);
  const K = terraKit(M, T, O, 83), { S, put, h, round, body, light, open } = K;
  for (let y = -hy + 50; y < hy; y += 100) for (let x = -hx + 50; x < hx; x += 100) { const [ix, iy] = GM.cellOf(cx + x, cy + y), [wx, wz] = GM.cellCenter(ix, iy); if (!land(wx - cx, wz - cy)) GM.navBlock[iy * GM.navW + ix] = 1; }
  // ---- her sides, as something solid: a wall that follows them; the end behind you, and the door
  for (let y = START - 200; y < DOOR + 200; y += 400) for (const e of [-1, 1]) { const W = (q) => (q > END ? lerp(wall(END), 2300, sst(END, END + 1500, q)) : wall(clamp(q, START, END))), a = Math.atan2(W(y + 400) - W(y), 400) * DG; M.Solid(V(e * (W(y + 200) + 96), y + 200, 1900), V(190, 460, 4400), false, -e * a); }
  M.Solid(V(0, START - 60, 1600), V(2 * hx, 200, 4400), false); M.Solid(V(0, DOOR - 290, 1600), V(5400, 240, 4400), false);
  // ---- the ribs, and the spine they hang from
  for (let i = 0; i < NR; i++) for (const e of [-1, 1]) { if (i === BROKE[0] && e === BROKE[1]) { put(B.ribPiece(i, e, 0, BROKE[2]), 0, 0, 0); put(B.ribPiece(i, e, BROKE[3]), 0, 0, 0); } else put(B.ribPiece(i, e), 0, 0, 0); }
  { const st = 1260; for (let k = 0; k < 20; k++) { const y = -11200 + k * st, z = top(clamp(y, START, END)) * lerp(1, 0.70, clamp((y - END) / 2200, 0, 1.2) ** 2); put(B.spine(k), 0, y, z + 170, 0); } }
  { const [x, y, a] = [3150, RY(7) + 330, 64]; S(B.ribFallen(), x, y, a, 1, -40); for (const u of [-1150, -575, 0, 575, 1150]) body(x + Math.cos(a / DG) * u, y + Math.sin(a / DG) * u, 640, 420, 420, a); }
  // ---- the way in: the tear in her belly, and what the hoard sent in after you
  put(D.skinDoor(), 0, START - 130, h(0, START) - 60, 180, 1.35); light(0, START + 250, 520, 0xffd88a, 1700, 0.42, 5200);
  for (const [i, [x, y, s]] of [[-380, -10600, 1], [420, -10500, 0.9], [-900, -10250, 0.9], [980, -10150, 0.8], [150, -10050, 0.7], [-520, -9850, 0.6], [1500, -10300, 0.7], [-1500, -10480, 0.8], [700, -9650, 0.5]].entries()) S(G.scatterCoins(i), x, y, i * 97, s, 2); S(G.gems(2), -640, -10480, 30, 0.7, 2); S(G.gems(4), 1130, -10420, 130, 0.6, 2);
  // ---- the nest: a ring in four quarters, and the shells of those that came to nothing
  { const [nx, ny] = NEST; B.ARCS.forEach((a, k) => { const x = nx + Math.sin(a / DG) * B.NW, y = ny - Math.cos(a / DG) * B.NW; put(B.nestArc(k), x, y, h(x, y) - 4, a); for (const q of [-0.33, 0, 0.33]) { const b = a / DG + q; body(nx + Math.sin(b) * (B.NW - 10), ny - Math.cos(b) * (B.NW - 10), 420, 330, 250, b * DG); } }); put(B.nestBed(), nx, ny, h(nx, ny), 0);
    for (const [k, [x, y, a, s]] of [[-640, -7420, 20, 0.8], [560, -8120, 110, 0.72], [660, -7300, 200, 0.62], [-520, -8180, 290, 0.66]].entries()) { S(D.eggShell(k), x, y, a, s, -26); round(x, y, 130 * s, 260 * s); } light(nx, ny, 260, 0xff9a3c, 1100, 0.42, 5000); }
  // ---- the watchtower. It went down whole, and it stands as it came to rest
  { const [x, y, r] = TOWER; put(C.ctower(400, 2150, 7, 'teal', 2.5, 1, 40, 260), x, y, h(x, y) - 60, 0, 1, R(6, 24, -7)); put(B.towerHome(), x, y, h(x, y) - 60, 0, 1, R(6, 24, -7)); M.Shape(...B.homeGlow(), V(x, y, h(x, y) - 60), R(6, 24, -7), 0xffffff, 1, true); round(x, y, r, 2000); light(x + 230, y - 620, 380, 0xffc070, 1100, 0.42, 5600);
    { const [a, b] = [x + 191, y - 430]; S(BB.trough(0), a - 250, b + 40, 24); S(BB.trough(2), a + 250, b + 150, 24); body(a - 250, b + 40, 190, 60, 90, 24); body(a + 250, b + 150, 190, 60, 90, 24); S(letterBox(0xc8392e), a + 200, b - 250, 100); S(wateringCan(0x3f7f86), a - 330, b - 60, 200); S(gardenBench(190), a - 430, b + 190, 14); body(a - 430, b + 190, 190, 60, 80, 14); S(BB.washing(560, 3), x + 700, y - 380, 62); for (const e of [-1, 1]) round(x + 700 + e * 280 * Math.cos(62 / DG), y - 380 + e * 280 * Math.sin(62 / DG), 16, 250); } S(C.spill(900, 520, 150, 3), x + 760, y + 420, 30); round(x + 780, y + 430, 210, 170); S(C.chunk(260, 170, 190, 4), x - 780, y + 560, 24, 1, 60); body(x - 780, y + 560, 260, 190, 170, 24); S(C.shingles('teal'), x - 640, y - 620, 60); S(C.looseHat(150, 2.2, 'red', 1, 0), x + 1080, y - 260, 40, 1, -10); round(x + 1080, y - 260, 170, 260); }
  // ---- the camp of the knights who came to kill her and had themselves swallowed for it
  { const [x, y] = CAMP; S(C.pavilion(230, C.CC.red, C.CC.cream, 2), x, y - 380, 40); round(x, y - 380, 250, 420); S(C.pavilion(190, C.CC.teal, C.CC.cream, 5), x + 220, y + 420, -30); round(x + 220, y + 420, 210, 380); S(C.pennant(620, 250, C.CC.red, 3), x - 420, y + 60, 90); round(x - 420, y + 60, 30, 600); S(C.spears(2), x - 330, y - 760, 20); S(C.spears(4), x - 260, y + 640, 70); S(G.shieldBig(0), x - 360, y + 330, 60, 0.42, -10); S(G.shieldBig(2), x - 300, y - 120, 100, 0.40, -10); S(C.shotPile(), x + 60, y + 20, 0, 0.8); round(x + 60, y + 20, 130, 170); }
  { const [x, y] = [-3280, -3920]; put(Q.house(1), x, y, h(x, y) - 90, 0, 1, R(9, 118, -13)); body(x, y, 620, 560, 620, 118); S(C.spill(520, 380, 90, 5), x + 420, y - 330, 40); } S(C.spears(1), -3080, -3850, 10); S(C.spears(3), 3650, 3900, 50);
  // ---- their bombardier got as far as the last of her: his cart, and the satchels hang before it (satchel.js)
  { const [x, y, a] = CART, c = Math.cos(a / DG), q = Math.sin(a / DG); put(bombCart(), x, y, h(x, y), a); body(x, y, 206, 116, 176, a); body(x - q * -150, y - c * 150, 210, 20, 210, a); body(x + c * 290, y + q * 290, 110, 74, 60, a); round(x - c * 176 - q * 92, y - q * 176 + c * 92, 12, 420); }
  // ---- scales she shed inward, and what grows on everything: blue mould in rounds and in pins
  for (const [i, [x, y, s]] of [[-1500, -9600, 1], [1400, -9250, 0.8], [3300, -8000, 1.2], [-3650, -7500, 1.2], [3500, -5150, 1.1], [-1300, -3700, 0.9], [1100, -2300, 0.8], [-3700, -1200, 1.2], [600, 900, 0.9], [-1900, 2700, 1], [3950, 3000, 1.2], [800, 3900, 0.8], [-3900, 5900, 1.2], [1200, 5400, 0.9], [-800, 7600, 1], [1500, 8900, 1.1], [-2000, 9000, 1.1]].entries()) { S(Q.shed(i), x, y, i * 137, s); round(x, y, 118 * s, 270 * s); }
  for (let i = 0; i < 26; i++) { const e = i % 2 ? 1 : -1, y = -10100 + (i >> 1) * 1560 + 380 * (wv(i) - 0.5), r = 170 + 130 * wv(i * 3), x = e * (wall(clamp(y, START, END)) - 60 - 120 * wv(i * 5)); if (y > END - 200) continue; S(i % 3 === 1 ? Y.pins(i, r * 0.9) : Y.bloom(i, r), x, y, i * 61, 1.2, -16); round(x, y, r * 0.86, r * 2.2); }
  // ---- roots out of the heart, over the last of the floor
  for (const [i, [x, a, L]] of [[-1500, -28, 2600], [-700, -10, 2100], [150, 4, 1700], [900, 16, 2300], [1650, 34, 2700]].entries()) put(B.heartRoot(L, i), x, DOOR - 260, h(x, DOOR - 500) - 20, a);
  // ---- small bones, leaves, pebbles of gold
  K.scatter(34, [-4300, START + 700, 4300, END - 500], 640, (x, y) => open(x, y, 200) && land(x, y) && Math.hypot(x - NEST[0], y - NEST[1]) > 1500 && fluff(x, y) < 0.1, (x, y, i) => { if (i % 2) S(G.scatterCoins(i, 8), x, y, i * 83, 0.7, 2); else S(D.eggShell(i), x, y, i * 71, 0.28, -14); });
  // ---- a long way off, over the gold: the rim of the crater
  for (const [i, [x, y, a, s]] of [[-13200, -9000, -90, 1.1], [-14400, -2200, -84, 1.3], [-13400, 5200, -96, 1.1], [-14800, 11500, -100, 1.3], [13200, -8600, 90, 1.1], [14600, -1500, 86, 1.35], [13600, 6000, 94, 1.15], [14400, 12600, 104, 1.2], [-5200, -18200, 4, 1.2], [5400, -18600, -4, 1.3]].entries()) put(Q.peak(i), x, y, 300, a, s);
  const spots = { spawn: [0, -10380], yaw: Math.PI, exit: OUT, textYaw: -90, box: [-1750, 8750], bench: [1750, 8750], benchYaw: 180, chest: [-1750, 8750], chestYaw: 180, ammo: [1150, -9880], ammoYaw: 200, ammoMore: [[-1700, -4150, 20], [700, 2350, 0]], ammo2: [-750, 8300, 0], press: [-1100, 10300], pressYaw: 90 };
  void GATE; return { terrain: T, spots, noSector: true, keep: [[0, -10380, 900], [NEST[0], NEST[1], 700], [0, 10300, 900]], turf: false };
}
// dust in the last of the light, and seeds of the mould, that go up instead of down
export function ribsAir(g, dt, A) {
  const c = g.camera.position, st = (ribsAir.st ||= { d: 0 }), rnd = (a, b) => a + Math.random() * (b - a); st.d += dt * 22; while (st.d > 1) { st.d -= 1; const a = rnd(0, 6.283), r = 2100 * Math.sqrt(Math.random()), s = rnd(3, 7), b = Math.random() < 0.5; g.fx.add({ pos: new THREE.Vector3(c.x + Math.cos(a) * r, c.y + rnd(-120, 700), c.z + Math.sin(a) * r), vel: new THREE.Vector3(rnd(-40, 40), b ? rnd(14, 46) : rnd(-26, 10), rnd(-40, 40)), drag: 0.01, life: rnd(4, 8), size0: s, size1: s, c0: b ? [0.60, 0.78, 1, 0.8] : [1, 0.86, 0.56, 0.75], c1: b ? [0.60, 0.78, 1, 0] : [1, 0.86, 0.56, 0], fadeIn: 1, fadeOut: 1.4, tex: 'FX_Disc', kind: 'fx', glow: 0.7 }); } void A;
}
