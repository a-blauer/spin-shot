// The Rootgate, in The Rot: the head of the valley, where the Root comes up out of its pit. Long ago the first wardens
// walled the pit in: the Rootwall, an arc of dark stone across the valley head from cliff to cliff, towers along it with
// their fires, and in its middle the Rootgate (two roofed drum towers and the great doors between them, barred and chained
// from this side). The Wardens of the Gate kept the fire-line: fires on the towers, fire pits and stakes before the wall,
// the fire engines in their shed, the beacon on its tower. When the Rot rose they burned all they could; it came through
// the wall at the breach and back through the ashes as the Char. You come up the old road from the south through the
// gate in the outer palisade (left open), past the burned wardens' village (west) and the supply depot (east), the burn
// pits where they burned what it had taken, the beacon, the engine shed, the barracks and the warden's hall (burnt
// shells), the wardens' last stand (sandbags, barrels and crates across the road, given up), the fire-line, to the parade
// ground before the gate. Over the wall the Root's glow and the Char's great caps. The way on: through the Rootgate, down
// to the Root.
//
// Local frame (dest.js): +Y north, +X east, z up; the ground flat at z = 0. Playable: x in [-5400, 5400], y in
// [-5800, 5800]; the valley's cliffs close it east and west, the wall north.
import * as THREE from 'three';
import { V, R } from './mapkit.js';
import { destKit } from './dest_kit.js';
import { blightMass } from './dest_props.js';
import { lanternPost } from './village_shapes.js';
import { crate, sack, cart } from './village_props.js';
import { barrel } from './dest_props_works.js';
import { ruinWall, wallBodies, charBeam, rubble, deadTree, deadTrunk, deadTuft } from './dest_props_abbey.js';
import { giantCap, capStalk, puffballs, pumpCart, warnBoard, burntSnag, snagR, bareHill, farPine } from './dest_props_rot.js';
import { flagFloor } from './dest_props_wood.js';
import { RG, WALL, rootWall, drumTower, GATE, gateBlock, firePit, cheval, burnPit, palisade, outerGate, OGATE, fireEngine, leanTo, sandbags, wallHeap, heapH, rockfall, rockfallEdge } from './dest_props_root.js';
import { shapeB as shape, facet } from './propkit.js';

export const RT = { spawn: [0, -5200], exit: [0, 3700], floor: [0, 3150], floorR: 850, palY: -4400 };
const WC = [0, 13000], WR = 8800, GA = (Math.asin(990 / WR) * 180) / Math.PI;   // the wall's arc: its centre (far north), the radius of its middle line
const WA = [-45, -35, -25, -15, -GA, GA, 15, 25, 35, 45];   // its corners, in degrees round the arc from due south of the centre
const wpt = (deg, dr = 0) => { const a = (deg * Math.PI) / 180, r = WR + dr; return [WC[0] + r * Math.sin(a), WC[1] - r * Math.cos(a)]; };
const tw = (i) => (i === 4 || i === 5 ? 380 : i >= 1 && i <= 8 ? 320 : 0);   // the tower at each corner (the gatehouse's two the bigger)
const BREACH = 2;   // the length torn open (from corner 2 to 3)

export function buildRoot(M, O) {
  const { hx, hy } = O;
  const K = destKit(M, 79, O, { exactNav: true }), { S, body, round, trunk, patch, settRoad, rnd, rr, Box, Lamp, Glow } = K;
  const pick = (L) => L[Math.floor(rnd() * L.length)];
  const D2R = Math.PI / 180, EMBER = { r: 1, g: 0.45, b: 0.16 }, FIRE = { r: 1, g: 0.56, b: 0.24 }, LAMP = { r: 1, g: 0.76, b: 0.46 }, CHAR_GLOW = 0xff5a22;
  // The four lines from SOL's on are the scans' helpers: what they make is put down to the line that called them
  const SOL = (x, y, w, d, h, yaw = 0, nav = true) => body(x, y, w, d, h, yaw, 0, nav);
  const both = (P, x, y, z, yaw) => { S(P.main, x, y, z, yaw); M.Shape(P.glow[0], P.glow[1], V(x, y, z), R(0, yaw, 0), 0xffffff, 1, true); }, at = (x, y, yaw, u, v) => [x + u * Math.cos(yaw * D2R) - v * Math.sin(yaw * D2R), y + u * Math.sin(yaw * D2R) + v * Math.cos(yaw * D2R)];
  const lit = (x, y, z, c = LAMP, r = 800) => Lamp(V(x, y, z), c, 2.2, r, false);
  // The lines from rgwall's on are helpers too (each one line): a length of the Rootwall and its bodies (the breach's
  // notch left open over its foot); a tower (a fire on it, or the gatehouse's roof); the gate between the gatehouse's
  // towers and its bodies (the doors shut); the breach's spill of stone and the Char's heart grown out of it
  const rgwall = (x0, y0, len, yaw, k, br) => (S(rootWall(len, k + 1, br), x0, y0, 0, yaw), (br ? [[0, len, 0, br[3]], [-(len / 4 + br[2] / 4), len / 2 - br[2] / 2, br[3], 1640], [len / 4 + br[2] / 4, len / 2 - br[2] / 2, br[3], 1640]] : [[0, len, 0, 1640]]).forEach(([s, L, z0, z1]) => body(...at(x0, y0, yaw, s, 0), L, WALL.T, z1 - z0, yaw, z0)), body(...at(x0, y0, yaw, 0, -WALL.T / 2 - 33), len, 66, 300, yaw));
  const rgtower = (x, y, i) => (i === 4 || i === 5 ? S(drumTower(tw(i), 1700, i, 'roof').main, x, y, 0, 0) : both(drumTower(tw(i), 1650, i, 'fire'), x, y, 0, 0), round(x, y, tw(i) + 66, 300), round(x, y, tw(i) + 10, 1990), i === 4 || i === 5 ? 0 : lit(x, y, 1650 + 300, FIRE, 2000));
  const rggate = (x0, y0) => (S(gateBlock(1300, 1800), x0, y0, 0, 0), [-1, 1].forEach((e) => body(x0 + e * 550, y0, 200, GATE.D, 1800)), body(x0, y0, GATE.A, GATE.D, 1800 - GATE.Z1 - GATE.A / 2, 0, GATE.Z1 + GATE.A / 2), body(x0, y0 - GATE.D / 2 + GATE.door - 11, GATE.A, 86, GATE.Z1 + GATE.A / 2));
  const rgheap = (x0, y0, yaw) => (S(wallHeap(600, 1), ...at(x0, y0, yaw, 0, -330), 0, yaw), round(...at(x0, y0, yaw, 0, -330), 300, heapH(600) * 0.9), round(...at(x0, y0, yaw, 0, -330), 500, 110), S(blightMass(420, 2, 'char'), ...at(x0, y0, yaw, -120, -760), 0, yaw + 20), trunk(...at(x0, y0, yaw, -120, -760), 420 * 0.62, 420 * 0.55));
  const rafwall = (x0, y0, yaw, zt, d, sd, th = Math.atan2(zt, d), c = Math.cos(th), sn = Math.sin(th), L = (d + 70) / c) => (S(charBeam(L, 40, sd, Math.round((th * 180) / Math.PI)), x0, y0, 0, yaw), [0, 1, 2, 3, 4].forEach((i) => { const P = [i / 5, (i + 1) / 5].flatMap((f) => [[f * d, f * d * Math.tan(th)], [f * d - 36 * sn, f * d * Math.tan(th) + 36 * c]]), u0 = Math.max(0, Math.min(...P.map((p) => p[0]))), u1 = Math.max(...P.map((p) => p[0])), z0 = Math.max(0, Math.min(...P.map((p) => p[1]))), z1 = Math.max(...P.map((p) => p[1])); body(...at(x0, y0, yaw, (u0 + u1) / 2, 0), u1 - u0, 40, z1 - z0, yaw, z0); }));   // a roof timber fallen in against a wall, and its bodies
  const cliffwall = (x0, c0, B) => (x0.forEach(([k, P]) => M.Shape(k, P, c0, R(0, 0, 0))), B.forEach((b) => body(...b)));   // lengths of cliff (or the rockfall) and their bodies
  // one length of the wall (k from 0): from its corner tower to the next (into the cliffs at the ends), and the tower at its east end
  const segwall = (x0, p = wpt(WA[x0]), q = wpt(WA[x0 + 1]), L = Math.hypot(q[0] - p[0], q[1] - p[1]), yaw = (Math.atan2(q[1] - p[1], q[0] - p[0]) * 180) / Math.PI, a = tw(x0) ? tw(x0) - 70 : -400, b = tw(x0 + 1) ? tw(x0 + 1) - 70 : -400, m = at(p[0], p[1], yaw, a + (L - a - b) / 2, 0)) => (x0 === 4 ? rggate(m[0], m[1]) : rgwall(m[0], m[1], L - a - b, yaw, x0, x0 === BREACH ? [0, 450, 1000, 400] : null), tw(x0 + 1) && rgtower(q[0], q[1], x0 + 1), x0 === BREACH && rgheap(m[0], m[1], yaw));

  // ---- the ground: ash and cinders, burnt patches, the old road up the middle in setts, the parade ground's flags
  Box(V(0, 0, -60), V(hx * 2 + 30000, hy * 2 + 30000, 120), 0x4e4944, true, false);
  for (let i = 0; i < 70; i++) { const x = rr(-hx, hx), y = rr(-hy, 3600); if (Math.abs(x) < 400) continue; patch(x, y, rr(300, 900), pick([0x3e3a36, 0x5a554e, 0x2e2a28, 0x625c54])); }
  const ROAD = [[0, -5520], [0, -4400], [0, -2600], [120, -1000], [0, 600], [0, 2300]];
  settRoad(ROAD, 330, 2.6, { kerbW: 0, cols: [0x6e6a62, 0x625e58, 0x787268, 0x5a5650], grit: 0x3a3632 });
  S(flagFloor(RT.floorR, 3, 0x2e2a26, false, [0x7a746a, 0x6e6860, 0x84807a, 0x66605a]), RT.floor[0], RT.floor[1], 0.4, 0);

  // ---- the Rootwall from cliff to cliff: its lengths, its towers, the gatehouse and the gate, the breach
  for (let k = 0; k < WA.length - 1; k++) segwall(k);
  { const [gx, gy] = wpt(GA); M.Sign(V(0, gy - GATE.D / 2 - 92, GATE.Z1 + GATE.A / 2 + 370), -90, 'THE ROOTGATE', { r: 0.9, g: 0.82, b: 0.66 }, 56); lit(0, gy - GATE.D / 2 - 300, 700, FIRE, 1400); void gx; }
  const BR = (() => { const p = wpt(WA[BREACH]), q = wpt(WA[BREACH + 1]), yaw = (Math.atan2(q[1] - p[1], q[0] - p[0]) * 180) / Math.PI; return { x: (p[0] + q[0]) / 2, y: (p[1] + q[1]) / 2, yaw, heart: at((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, yaw, -120, -760) }; })();
  { const [fx, fy] = BR.heart; Lamp(V(fx, fy, 220), EMBER, 2.2, 1600, false); Glow(V(fx, fy, 160), V(22, 22, 26), CHAR_GLOW, 2); }
  // where the air's embers and smoke come from: the towers' fires, the beacon's, the fire pits, the burn pits; the heart
  RT.heart = BR.heart; RT.fires = [1, 2, 3, 6, 7, 8].map((i) => [...wpt(WA[i]), 1870, 0, 6]).concat([[1850, -1950, 2520, 0, 7]], [-25, -15, -8, 8, 15, 25].map((d) => [...wpt(d, 850), 70, 1, 4]), [[-2200, -1700, 40, 2, 2], [-3500, -800, 40, 2, 2]]);

  // ---- the valley's sides: cliffs from the pass in the south (where the road came in: a rockfall across it now) north
  // past the wall's ends, scree at their foot. Each side a strip along its toe (the scree's foot), smoothed and cut into
  // rows 140 apart: the scree, then the face leaning back with its ledges and strata, then its brow. In lengths of 15
  // rows, each with the bodies along its toe wherever that is inside the playable edge
  const hsh = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };
  const TOE = [[960, -7000], [990, -6500], [1070, -6150], [1240, -5880], [1520, -5720], [1900, -5660], [2600, -5630], [3300, -5570], [3950, -5440], [4550, -5200], [4980, -4820], [5200, -4250], [5260, -3400], [5220, -2300], [5270, -1100], [5230, 200], [5270, 1500], [5230, 2800], [5260, 4000], [5420, 5000], [5470, 5800], [5450, 6600], [5300, 7600], [5280, 9400]];
  const CL = [-1, 1].map((e) => { const P = TOE.map(([x, y]) => [e * x, y]), dense = [];
    for (let k = 0; k < P.length - 1; k++) { const p0 = P[Math.max(0, k - 1)], p1 = P[k], p2 = P[k + 1], p3 = P[Math.min(P.length - 1, k + 2)];
      for (let j = 0; j < 12; j++) { const t = j / 12, t2 = t * t, t3 = t2 * t; dense.push([0, 1].map((c) => 0.5 * (2 * p1[c] + (p2[c] - p0[c]) * t + (2 * p0[c] - 5 * p1[c] + 4 * p2[c] - p3[c]) * t2 + (3 * p1[c] - p0[c] - 3 * p2[c] + p3[c]) * t3))); } }
    dense.push(P[P.length - 1]); const R0 = [dense[0]]; let carry = 0;
    for (let k = 1; k < dense.length; k++) { const [x0, y0] = dense[k - 1], [x1, y1] = dense[k], L = Math.hypot(x1 - x0, y1 - y0); let d = 140 - carry; while (d <= L) { R0.push([x0 + ((x1 - x0) * d) / L, y0 + ((y1 - y0) * d) / L]); d += 140; } carry = L - (d - 140); }
    return R0.map((p, i) => { const a = R0[Math.max(0, i - 1)], b = R0[Math.min(R0.length - 1, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]), tx = (b[0] - a[0]) / L, ty = (b[1] - a[1]) / L, n = [e * ty, -e * tx], s = i * 140, cl01 = (v) => Math.min(1, Math.max(0, v));
      const jt = 22 + 16 * Math.sin(i * 0.7 + e) + 8 * Math.sin(i * 1.9), Tm = 2300 + 900 * cl01((p[1] + 3000) / 9000) + 240 * Math.sin(s * 0.0011 + e) + 150 * Math.sin(s * 0.0037 + 2 * e), T = 1350 + 120 * Math.sin(s * 0.003 + e) + (Tm - 1350) * cl01((s - 1800) / 4200);
      return { p, n, jt, T, sc: 0.55 + 0.45 * cl01((s - 600) / 2400), toe: [p[0] + n[0] * jt, p[1] + n[1] * jt] }; }); });
  const toeX = (e, y) => { const rows = CL[e > 0 ? 1 : 0]; for (let i = 0; i < rows.length - 1; i++) { const [ax, ay] = rows[i].toe, [bx, by] = rows[i + 1].toe; if (Math.abs(rows[i].n[0]) > 0.6 && (ay - y) * (by - y) <= 0) return ax + ((bx - ax) * (y - ay)) / (by - ay || 1); } return e * hx; };
  const cliffProf = (r, i) => { const { jt, T, sc } = r, o0 = jt + 300 + 30 * Math.sin(i * 0.43), P = [[jt, -14], [jt + 60, 24], [jt + 140, 84], [jt + 225, 150], [o0, 205]];
    // gullies (where the face falls back) and buttresses (where it stands out) along its length; ledges at a few heights;
    // a little roughness on every point, so no two facets catch the light alike
    const gl = sc * (90 * (1 + Math.sin(i * 0.19 + 1.3)) + 60 * (1 + Math.sin(i * 0.071 + 1.7)));
    for (let k = 1; k <= 14; k++) { const f = k / 14, z = 205 + (T - 205) * f + (k < 14 ? 80 * (hsh(i + 3, k + 40) - 0.5) : 0), ledge = 46 * Math.max(0, Math.sin(f * 11 + i * 0.04));
      P.push([o0 + 12 + gl * Math.min(1, f * 2.5) + 0.15 * sc * (z - 205) + ledge + 34 * hsh(i + 7, k), z]); }
    const [ol, zl] = P[P.length - 1]; P.push([ol + 280 * sc, zl + 50]); return P; };
  const ROCK = RG.rock, cliffCol = (e, i, j, z) => (j < 5 ? (hsh(i + e * 31, j) < 0.15 ? 0x48443e : RG.scree[Math.floor(hsh(i * 3 + e, j * 7) * 4)]) : hsh(i + e * 17, j * 3) > 0.95 ? RG.rockL : hsh(i + e * 17, j * 3) < 0.04 ? RG.rockD : ROCK[(((Math.floor(z / 420 + 0.7 * Math.sin(i * 0.06 + e)) % 4) + 4) % 4)]);
  const cliffBuild = (e, rows, i0, i1, j0, j1) => () => { const pos = [], cl = [], idx = [], C = new THREE.Color(); let nv = 0;
    for (let i = i0; i <= i1; i++) { const r = rows[i], P = cliffProf(r, i), tx = -e * r.n[1], ty = e * r.n[0], NP = P.length; nv = Math.min(NP - 1, j1) - j0 + 1; P.forEach(([o, z], j) => { if (j < j0 || j > j1) return; const u = j >= 5 && j < NP - 1 ? 100 * (hsh(i + 11, j) - 0.5) : 0; pos.push(r.p[0] + r.n[0] * o + tx * u, r.p[1] + r.n[1] * o + ty * u, z); C.setHex(cliffCol(e, i, j, z), THREE.NoColorSpace); cl.push(C.r, C.g, C.b); }); }
    for (let i = 0; i < i1 - i0; i++) for (let j = 0; j < nv - 1; j++) { const a = i * nv + j, b = a + 1, c = a + nv, d = c + 1; idx.push(a, c, d, a, d, b); }
    return facet({ pos, col: cl, idx }); };
  const cliffBodies = (rows, i0, i1) => { const B = []; for (let i = i0; i < i1; i++) { const a = rows[i], b = rows[i + 1], [ax, ay] = a.toe, [bx, by] = b.toe;
      if (Math.min(ay, by) < -hy - 50 || Math.max(ay, by) > 5650 || Math.min(Math.abs(ax), Math.abs(bx)) > hx + 60) continue;
      const nx = (a.n[0] + b.n[0]) / 2, ny = (a.n[1] + b.n[1]) / 2; B.push([(ax + bx) / 2 + nx * 310, (ay + by) / 2 + ny * 310, Math.hypot(bx - ax, by - ay) + 24, 600, 700, (Math.atan2(by - ay, bx - ax) * 180) / Math.PI]); } return B; };
  // the rockfall across the pass, over the road's end; its bodies over the part inside the playable edge (it is built with
  // the cliffs, from the same line: it is one fall of rock with their screes)
  const RFY = -6180, RFB = [];
  { const edge = rockfallEdge(3000, 1400, 1), O2 = []; for (let k = 0; k <= 360; k++) O2.push(edge((k / 360) * Math.PI));
    for (let x = -1620; x < 1620; x += 260) { const ys = O2.filter(([ox]) => ox > x - 30 && ox < x + 290).map(([, oy]) => oy); if (!ys.length) continue; const yN = RFY + Math.max(...ys) + 8; if (yN > -hy + 10) RFB.push([x + 130, (yN - hy) / 2, 264, yN + hy, 640, 0]); } }
  // the pieces: the rockfall's two halves; each side's scree in lengths of 8 rows with the bodies along its toe, its face in
  // lengths of 16 (the scree's head is the face's foot: they meet without a seam)
  const PIECES = [[[rockfall(3000, 1400, 600, 1, 1), rockfall(3000, 1400, 600, 1, -1)], V(0, RFY, 0), RFB]];
  CL.forEach((rows, si) => { const e = si ? 1 : -1;
    for (let i0 = 0; i0 < rows.length - 1; i0 += 8) { const i1 = Math.min(rows.length - 1, i0 + 8); PIECES.push([[['rtgscree|' + e + '|' + i0, cliffBuild(e, rows, i0, i1, 0, 4)]], V(0, 0, 0), cliffBodies(rows, i0, i1)]); }
    for (let i0 = 0; i0 < rows.length - 1; i0 += 16) { const i1 = Math.min(rows.length - 1, i0 + 16); PIECES.push([[['rtgcliff|' + e + '|' + i0, cliffBuild(e, rows, i0, i1, 4, 99)]], V(0, 0, 0), []]); } });
  for (const Pc of PIECES) cliffwall(...Pc);


  // ---- the fire-line before the wall: fire pits in front of the towers and either side of the parade ground, stakes
  // (cheval de frise) along the arc between them; none before the breach (they were smashed there)
  const arc = (deg, dr) => wpt(deg, dr), SPOT = [], blightAt = [[...BR.heart, 420]];
  const keepOff = (x, y, m = 0) => SPOT.some(([sx, sy, r]) => Math.hypot(x - sx, y - sy) < r + m);
  for (const [deg, r, sd] of [[-25, 180, 1], [-15, 170, 2], [-8, 160, 3], [8, 160, 4], [15, 170, 5], [25, 180, 6]]) { const [x, y] = arc(deg, 850); both(firePit(r, sd), x, y, 0, 0); round(x, y, r + 30, 48); lit(x, y, 120, FIRE, 1200); SPOT.push([x, y, r + 140]); }
  // (the long runs in two sections end to end, as they were carried out)
  for (const [deg, len, sd] of [[-11.5, 600, 1], [11.5, 600, 2], [20, 700, 3], [30, 800, 4], [-30, 800, 5]]) { const [x, y] = arc(deg, 800), n = len > 700 ? 2 : 1, L = (len - (n - 1) * 30) / n;
    for (let k = 0; k < n; k++) { const [px, py] = at(x, y, deg, (k - (n - 1) / 2) * (L + 30), 0); S(cheval(L, sd + k), px, py, 0, deg); body(px, py, L, 260, 150, deg); } SPOT.push([x, y, len / 2 + 100]); }
  SPOT.push([RT.floor[0], RT.floor[1], RT.floorR + 150]);

  // ---- the outer palisade across the valley, its gate (left open, its leaves swung back); outside it the warning
  // boards on the road, a cart left, dead trees
  { const gy = RT.palY; S(outerGate(1020), 0, gy, 0, 0); for (const e of [-1, 1]) { round(e * 554, gy, 44, 590); body(e * (506 + OGATE.leaf / 2), gy + OGATE.off - 3, OGATE.leaf, 30, 380); }
    for (const e of [-1, 1]) { const xe = Math.abs(toeX(e, gy)) - 4, L = Math.floor((xe - 600) / 4 / 20) * 20, lens = [L, L, L, Math.round((xe - 600 - 3 * L) / 20) * 20]; let x0 = 600;
      lens.forEach((len, i) => { const x = e * (x0 + len / 2); S(palisade(len, i + (e > 0 ? 4 : 0)), x, gy, 0, 0); body(x, gy + 5, len, 70, 460); x0 += len; }); } }
  for (const [x, y, sd] of [[-850, -5000, 1], [850, -4900, 2]]) { S(warnBoard(240), x, y, 0, 90); body(x, y, 270, 20, 300); }
  { S(cart(1, 3), 1700, -5250, 0, 70); body(1700, -5250, 200, 340, 150, 70); }

  // ---- the burned village, west of the road inside the palisade: three cottages gone to shells, their roofs' timbers
  // fallen in; a dead tree by each
  const PALR = { stone: RG.stone, stoneD: RG.stoneD, soot: RG.soot, lichen: RG.charL };
  let shellN = 0;
  const shell = (cx, cy, W, D, H, peak, doors, wins, sd, rafts = []) => { const t = 110, R2 = (d) => Math.round(d), OS = [];
    const walls = [[cx, cy - D / 2, W + t, 0, doors], [cx, cy + D / 2, W + t, 0, []], [cx - W / 2, cy, D - t, 90, wins], [cx + W / 2, cy, D - t, 90, []]];
    walls.forEach(([x, y, len, yaw, holes], i) => { const o = { len: R2(len), h: H, t, co: 50, bl: 120, seed: sd * 7 + i + shellN, ruin: 0.38, peak: yaw ? peak : 0, holes, pal: PALR }; OS.push(o); S(ruinWall(o), x, y, 0, yaw); for (const [s0, s1, z0, z1] of wallBodies(o).runs) { const [px, py] = at(x, y, yaw, (s0 + s1) / 2, 0); body(px, py, s1 - s0, t, z1 - z0, yaw, z0); } });
    // the roof's timbers fallen in, each against a wall: on the highest stone under its width, at the angle that makes (in
    // whole degrees) and with its foot as far out as that puts it
    for (const [i, sa, dw, rs] of rafts) { const [x, y, , yaw] = walls[i], runs = wallBodies(OS[i]).runs, colTop = (u) => Math.max(0, ...runs.filter(([a, b]) => a <= u && u <= b).map((r) => r[3])), zt = Math.max(colTop(sa - 25), colTop(sa), colTop(sa + 25)); if (Math.min(colTop(sa - 25), colTop(sa), colTop(sa + 25)) < 160) continue;
      const th = (Math.round((Math.atan2(zt, dw) * 180) / Math.PI) * Math.PI) / 180, d = zt / Math.tan(th), [wx, wy] = at(x, y, yaw, sa, 0), [nx, ny] = [[0, 1], [0, -1], [1, 0], [-1, 0]][i], f = t / 2 + d;
      rafwall(wx + nx * f, wy + ny * f, [-90, 90, 180, 0][i], zt, d, rs); }
    shellN++; SPOT.push([cx, cy, Math.hypot(W, D) / 2 + 80]); };
  shell(-3800, -3300, 760, 560, 420, 240, [{ s: -120, w: 220, z0: 0, z1: 240, k: 'r' }], [{ s: 0, w: 140, z0: 180, z1: 320, k: 'q' }], 1, [[1, 200, 380, 31]]);
  shell(-2350, -3650, 700, 520, 400, 220, [{ s: 100, w: 220, z0: 0, z1: 240, k: 'r' }], [{ s: -60, w: 140, z0: 180, z1: 320, k: 'q' }], 2);
  shell(-4300, -1900, 680, 540, 400, 230, [{ s: 0, w: 220, z0: 0, z1: 240, k: 'r' }], [], 3);
  for (const [x, y, L, sd, yaw] of [[-3820, -3260, 520, 1, 20], [-2330, -3600, 480, 2, -30], [-4280, -1880, 460, 3, 60]]) S(charBeam(L, 40, sd, 0), x, y, 0, yaw);

  // ---- the supply depot east of the road inside the palisade: a lean-to of stores, crates and barrels and sacks stacked
  // before it, a cart; what the wardens had to hold out with
  { S(leanTo(1200, 600, 420, 0, 2), 4200, -3300, 0, -90); body(4500 - 6, -3300, 12, 1200, 320); for (const y of [-3880, -3300, -2720]) round(3920, y, 14, 420, 0, false);
    for (const [dx, dy, k] of [[0, 0, 1], [76, 4, 2], [10, 78, 3], [80, 80, 4]]) S(crate(70, k), 4240 + dx, -3720 + dy, 0, k * 9); body(4280, -3680, 230, 230, 72);
    for (const [dx, dy] of [[0, 0], [60, 10], [20, 60], [70, 70]]) S(sack(26, 0x8a7a5a), 4260 + dx, -3020 + dy, -3, dx); body(4295, -2985, 160, 160, 56);
    for (const [dx, dy, k] of [[0, 0, 1], [74, 0, 2], [37, 64, 3]]) S(barrel(k + 3), 3350 + dx, -3900 + dy, 0, 0); body(3387, -3868, 190, 180, 92);
    for (const [dx, dy, k] of [[0, 0, 5], [76, 6, 6], [36, 72, 7]]) S(crate(70, k), 2950 + dx, -3300 + dy, 0, k * 11); body(2988, -3264, 220, 220, 72);
    S(cart(2, 1), 3100, -2600, 0, 110); body(3100, -2600, 200, 340, 150, 110); SPOT.push([3800, -3300, 900]); }

  // ---- the burn pits, west: where the wardens burned what the Rot had taken
  for (const [x, y, r, sd] of [[-2200, -1700, 420, 1], [-3500, -800, 360, 2]]) { both(burnPit(r, sd), x, y, 0, sd * 40); round(x, y, r + 30, 50); lit(x, y, 80, EMBER, 900); SPOT.push([x, y, r + 120]); }

  // ---- the beacon on its tower, east of the road, its fire still in; the engine shed east of it, its roof half burnt,
  // the steam engine and the pump cart in it
  { const [bx, by] = [1850, -1950]; both(drumTower(240, 2300, 9, 'fire'), bx, by, 0, 0); round(bx, by, 306, 300); round(bx, by, 250, 2640); lit(bx, by, 2600, FIRE, 3200); SPOT.push([bx, by, 420]); }
  { S(leanTo(1600, 700, 480, 1, 3), 3300, -700, 0, 0); body(3300, -356, 1600, 12, 360); for (let i = 0; i <= 3; i++) round(2500 + 20 + (i * 1560) / 3, -1030, 14, 480, 0, false);
    S(fireEngine(1), 2850, -720, 0, -90); body(2850, -820, 260, 560, 280); S(pumpCart(), 3700, -760, 0, -90); body(3700, -820, 240, 460, 210); SPOT.push([3300, -700, 950]); }

  // ---- the barracks (west) and the warden's hall (east): shells, their roofs burnt off, the timbers fallen in
  shell(-3300, 1300, 2400, 760, 560, 300, [{ s: -600, w: 260, z0: 0, z1: 260, k: 'r' }, { s: 600, w: 260, z0: 0, z1: 260, k: 'r' }], [{ s: -120, w: 160, z0: 200, z1: 380, k: 'q' }, { s: 160, w: 160, z0: 200, z1: 380, k: 'q' }], 4, [[1, -700, 520, 32], [1, 650, 520, 33]]);
  shell(3300, 1500, 1400, 1000, 620, 420, [{ s: 0, w: 300, z0: 0, z1: 300, k: 'r' }], [{ s: -200, w: 180, z0: 240, z1: 440, k: 'q' }, { s: 200, w: 180, z0: 240, z1: 440, k: 'q' }], 5, [[1, -350, 600, 34], [3, 250, 560, 35]]);
  for (const [x, y, L, sd, yaw] of [[-3900, 1250, 700, 4, 5], [-3000, 1380, 640, 5, -12], [-2500, 1200, 560, 6, 30], [3150, 1450, 820, 7, 15], [3500, 1650, 600, 8, -40]]) S(charBeam(L, 38, sd, 0), x, y, 0, yaw);

  // ---- the wardens' last stand across the road: sandbags, barrels, crates, gaps between them; lanterns up the road
  { S(sandbags(700, 3, 1), -1500, 1900, 0, 0); body(-1500, 1900, 700, 70, 90);
    for (const [dx, dy, k] of [[0, 0, 4], [74, 0, 5], [37, 64, 6]]) S(barrel(k), -480 + dx, 1920 + dy, 0, 0); body(-443, 1952, 190, 180, 92);
    for (const [dx, dy, k] of [[0, 0, 8], [76, 6, 9], [38, 0, 10]]) S(crate(70, k), 420 + dx, 1880 + dy, k === 10 ? 60 : 0, k * 7); body(458, 1883, 220, 150, 120);
    S(sandbags(700, 3, 2), 1500, 1900, 0, 0); body(1500, 1900, 700, 70, 90); }
  for (const [x, y, sd] of [[260, -3700, 1], [-260, -2600, 2], [380, -1500, 3], [-260, -300, 4], [260, 900, 5], [-260, 2400, 6]]) { const yaw = x > 0 ? 180 : 0; S(lanternPost(300, sd), x, y, 0, yaw); round(x, y, 12, 300, 0, false); lit(x + (x > 0 ? -62 : 62), y, 242, LAMP, 800); }

  // ---- the Char through the place: its masses (besides the heart at the breach: the barracks, the hall, the village,
  // the burn pits, the depot, the fire-line), giant caps by them, its threads out from the heart, puffballs along them
  for (const [x, y, r, sd] of [[-3300, 1350, 240, 3], [3350, 1450, 220, 4], [-3200, -2700, 200, 5], [-2900, -1200, 200, 6], [3700, -2200, 180, 7], [-4300, 3500, 220, 8], [4300, 3700, 200, 9]]) {
    if (!K.clear(x, y, r * 0.5)) continue; S(blightMass(r, sd, 'char'), x, y, 0, rr(0, 360)); trunk(x, y, r * 0.62, r * 0.55); blightAt.push([x, y, r]); lit(x, y, r * 0.5 + 40, EMBER, 800); Glow(V(x, y, r * 0.4), V(22, 22, 26), CHAR_GLOW, 2); }
  for (const [x, y, h, w, sd] of [[-2500, 3000, 900, 440, 1], [-4500, 2500, 760, 380, 2], [-1500, -2500, 640, 320, 3], [2200, 2700, 700, 340, 4], [-4600, -400, 620, 300, 5], [4600, 300, 680, 320, 6], [1200, -3300, 560, 280, 7]]) {
    if (keepOff(x, y, capStalk(w) * 1.7 + 60) || !K.clear(x, y, 140)) continue; S(giantCap(h, w, sd), x, y, 0, rr(0, 360)); round(x, y, capStalk(w) * 1.7, h * 0.4); body(x, y, capStalk(w) * 2, capStalk(w) * 2, h * 0.6, 0, h * 0.4, false); SPOT.push([x, y, capStalk(w) * 2 + 40]); }
  { const veins = [], [hx0, hy0] = BR.heart;
    for (const P of [[[hx0, hy0], [-2700, 3200], [-2100, 2500], [-1500, 1900], [-800, 1300], [-200, 700]], [[hx0, hy0], [-3500, 3300], [-3600, 2400], [-3400, 1800]], [[hx0, hy0], [-4200, 3600], [-4600, 2600], [-4600, 1000], [-3800, -300], [-3000, -1100]],
      [[-200, 700], [-800, -400], [-1700, -1300], [-2300, -1900], [-2800, -2600], [-3200, -3100]], [[-200, 700], [900, 1100], [2000, 1300], [2900, 1450]], [[-200, 700], [700, -300], [1500, -1300], [2600, -2000], [3600, -2300]]]) {
      const pts = []; for (let k = 0; k < P.length - 1; k++) { const [x0, y0] = P[k], [x1, y1] = P[k + 1], n = Math.max(2, Math.round(Math.hypot(x1 - x0, y1 - y0) / 160)); for (let i = 0; i < n; i++) { const t = i / n; pts.push([x0 + (x1 - x0) * t, y0 + (y1 - y0) * t]); } } pts.push(P[P.length - 1]); veins.push(pts); }
    M.Shape('rtgveins', () => { const pos = [], col = [], idx = []; for (const pts of veins) { const n = pts.length, b0 = pos.length / 3;
      for (let j = 0; j < n; j++) { const [x, y] = pts[j], [xa, ya] = pts[Math.max(0, j - 1)], [xb, yb] = pts[Math.min(n - 1, j + 1)], L = Math.hypot(xb - xa, yb - ya) || 1, nx2 = -(yb - ya) / L, ny2 = (xb - xa) / L, wv = j && j < n - 1 ? Math.sin(x * 0.011 + j) * 34 : 0, w = 12 * (1 - (j / n) * 0.7);
        for (const e of [-1, 1]) { pos.push(x + nx2 * (wv + w * e), y + ny2 * (wv + w * e), 2.9); col.push(0.7, 0.26, 0.1); } }
      for (let j = 0; j < n - 1; j++) { const a = b0 + j * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } } return { pos, col, idx }; }, V(0, 0, 0), R(0, 0, 0));
    for (const pts of veins) for (let j = 4; j < pts.length; j += 4) { const [vx, vy] = pts[j]; if (keepOff(vx, vy, 120) || !K.clear(vx, vy, 140) || blightAt.some(([bx, by, br]) => Math.hypot(vx - bx, vy - by) < br + 150) || Math.abs(vx) < 260) continue;
      const r = pick([40, 50, 60]); S(puffballs(r, j), vx, vy, 0, rr(0, 360)); round(vx, vy, r * 0.9, r * 1.2); SPOT.push([vx, vy, r + 40]); } }

  // ---- dead trees and burnt snags through the grounds and outside the palisade; dead tufts on the ash
  for (let i = 0, n = 0; i < 400 && n < 26; i++) { const x = rr(-hx + 700, hx - 700), y = rr(-hy + 500, 3000); if (Math.abs(x) < 600 || keepOff(x, y, 260) || !K.clear(x, y, 260) || Math.abs(y - RT.palY) < 300) continue;
    if (n % 2) { const h = pick([800, 950, 1100]), sd = n; S(deadTree(h, sd), x, y, 0, rr(0, 360)); trunk(x, y, deadTrunk(h), h * 0.5); } else { const h = pick([340, 420, 520]), sd = n; S(burntSnag(h, sd), x, y, 0, rr(0, 360)); trunk(x, y, snagR(sd), h); }
    SPOT.push([x, y, 160]); n++; }
  for (let i = 0, n = 0; i < 1500 && n < 120; i++) { const x = rr(-hx + 100, hx - 100), y = rr(-hy + 100, 3600); if (Math.abs(x) < 300 || keepOff(x, y, 40) || !K.clear(x, y, 40)) continue; S(deadTuft(pick([0.8, 1, 1.2]), pick([1, 2, 3, 4])), x, y, 0, rr(0, 360)); n++; }

  // ---- beyond the wall (out of reach): the pit the Root comes up from, its glow, the Char's great caps over the wall;
  // the valley's cliffs east and west, closing in to the wall; south the valley falling away, dead woods, the road
  M.Shape('rtgabyss', shape((G) => { G.lathe([[0, 0.6], [3200, 0.6]], 0x120c0a, 48); }), V(0, 8600, 0), R(0, 0, 0));
  M.Shape('rtgabyss|glow', shape((G) => { G.lathe([[2900, 0.8], [3200, 0.8], [3200, 1.0], [2900, 1.0], [2900, 0.8]], 0xc2441a, 48, [0, 0, 0], [1, 1], true); G.lathe([[0, 0.7], [900, 0.7]], 0xff6a22, 24); }), V(0, 8600, 0), R(0, 0, 0), 0xffffff, 1, true);
  Lamp(V(0, 8200, 900), EMBER, 2.4, 7000, false);
  for (const [x, y, h, w, sd, sc] of [[-1700, 7900, 1200, 700, 1, 3.0], [1000, 9000, 1300, 760, 2, 3.4], [2800, 7700, 1100, 620, 3, 2.6], [-3600, 8700, 1200, 680, 4, 3.0], [300, 7200, 900, 520, 5, 2.4], [-400, 10200, 1300, 800, 6, 3.8]]) S(giantCap(h, w, sd), x, y, 0, sd * 50, sc);

  // ---- the walking grid: shut any open cells walled in where nothing can get to them (behind the wall, in the shells
  // that have no way in, between the cliffs' feet and the edge)
  { const G = O.GM, [i0, j0] = G.cellOf(O.cx - hx + 30, O.cy - hy + 30), [i1, j1] = G.cellOf(O.cx + hx - 30, O.cy + hy - 30), [si, sj] = G.cellOf(O.cx + RT.spawn[0], O.cy + RT.spawn[1]), key = (i, j) => i * 100000 + j, seen = new Set([key(si, sj)]), Q = [[si, sj]];
    while (Q.length) { const [i, j] = Q.pop(); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const ni = i + a, nj = j + b; if (ni < i0 || ni > i1 || nj < j0 || nj > j1 || seen.has(key(ni, nj)) || !G.navFree(ni, nj)) continue; seen.add(key(ni, nj)); Q.push([ni, nj]); } }
    for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) if (G.navFree(i, j) && !seen.has(key(i, j))) { const [wx, wy] = G.cellCenter(i, j), lx = wx - O.cx, ly = wy - O.cy; G.NavBlockBox({ min: V(lx - 20, ly - 20, 0), max: V(lx + 20, ly + 20, 100) }, 1); } }

  // where the Char's beds come up: the grounds either side of the road, the village, the depot, before the wall
  const openAt = (x, y, m) => { const [ix, iy] = O.GM.cellOf(O.cx + x, O.cy + y); return O.GM.navFree(ix, iy) && K.clear(x, y, m); };
  const settle = ([x, y]) => { for (let r = 0; r <= 1600; r += 100) { const n = Math.max(1, Math.round(r / 50)); for (let k = 0; k < n; k++) { const a = (k / n) * Math.PI * 2, px = x + Math.cos(a) * r, py = y + Math.sin(a) * r;
    if (Math.abs(px) < hx - 400 && py > RT.palY + 400 && py < 3300 && openAt(px, py, 350) && Math.hypot(px - RT.floor[0], py - RT.floor[1]) > RT.floorR + 500) return [Math.round(px), Math.round(py)]; } } return [x, y]; };
  const beds = [[-1600, -500], [1400, 400], [-1800, 2900], [2500, 3100], [-1200, -3200], [2200, -3600]].map(settle);
  return {
    spots: { spawn: RT.spawn, yaw: Math.PI, exit: RT.exit, textYaw: -90, ammo: [650, -5250], ammoYaw: 90,
      bench: [-660, 3380], benchYaw: 0, box: [660, 3150], chest: [660, 3150], chestYaw: 180, press: [-660, 2880], pressYaw: 0 },
    keep: [[RT.floor[0], RT.floor[1], 950], [BR.heart[0], BR.heart[1], 600]], hangs: null, beds, bossAt: null,
  };
}

// The air: ash coming down everywhere; embers going up off every fire near you (the towers', the beacon's, the fire pits')
// and smoke off the burn pits; the Char's motes up from its heart at the breach; over the wall the Root's smoke, lit from
// under, going up all the while, and its sparks
export function rootAir(g, dt, A) {
  const c = g.camera.position, [cx, cy] = A.c; if (Math.abs(c.x - cx) > A.hx + 600 || Math.abs(c.z - cy) > A.hy + 600 || !RT.fires) return;
  const st = (rootAir.st ||= { a: 0, f: RT.fires.map(() => Math.random()), h: 0, p: 0, s: 0 }), R = Math.random, V3 = (x, y, z) => new THREE.Vector3(x, y, z);
  st.a += dt * 30; while (st.a > 1) { st.a -= 1; const a = R() * 6.28, r = 260 + Math.pow(R(), 1.6) * 2300, sz = 6 + R() * 5, w = 0.7 + R() * 0.25;
    g.fx.add({ pos: V3(c.x + Math.cos(a) * r, 120 + R() * 1100, c.z + Math.sin(a) * r), vel: V3((R() - 0.5) * 40, -26 - R() * 22, (R() - 0.5) * 40), life: 10, size0: sz, size1: sz, rot: R() * 360, rotVel: (R() - 0.5) * 90, c0: [0.74 * w, 0.7 * w, 0.66 * w, 0.85], fadeIn: 0.12, fadeOut: 0.15, tex: 'FX_Disc', kind: 'fx' }); }
  RT.fires.forEach(([x, y, z, k, n], i) => { const fx = cx + x, fz = cy + y; if (Math.hypot(c.x - fx, c.z - fz) > (k ? 3000 : 4600)) return; st.f[i] += dt * n; while (st.f[i] > 1) { st.f[i] -= 1; const a = R() * 6.28, r = R() * (k === 1 ? 110 : k === 2 ? 260 : 150);
    if (k === 2) g.fx.add({ pos: V3(fx + Math.cos(a) * r, z + R() * 30, fz + Math.sin(a) * r), vel: V3((R() - 0.5) * 30, 40 + R() * 30, (R() - 0.5) * 30), drag: 0.2, life: 5, size0: 50, size1: 170, rot: R() * 360, rotVel: (R() - 0.5) * 20, c0: [0.36, 0.32, 0.3, 0.5], c1: [0.42, 0.38, 0.36, 0], fadeIn: 0.15, fadeOut: 0.6, tex: 'FX_Smoke', kind: 'fx' });
    else g.fx.add({ pos: V3(fx + Math.cos(a) * r, z + R() * 40, fz + Math.sin(a) * r), vel: V3((R() - 0.5) * 60, 90 + R() * 120, (R() - 0.5) * 60), life: 2.4 + R(), size0: 6, size1: 2, c0: [1, 0.62, 0.24, 1], c1: [1, 0.3, 0.08, 0], fadeIn: 0.05, fadeOut: 0.5, tex: 'FX_Disc', kind: 'fx', glow: 1 }); } });
  const [hx0, hz0] = [cx + RT.heart[0], cy + RT.heart[1]]; if (Math.hypot(c.x - hx0, c.z - hz0) < 4200) { st.h += dt * 12; while (st.h > 1) { st.h -= 1; const a = R() * 6.28, r = 150 + R() * 600;
    g.fx.add({ pos: V3(hx0 + Math.cos(a) * r, 10 + R() * 80, hz0 + Math.sin(a) * r), vel: V3((R() - 0.5) * 30, 60 + R() * 100, (R() - 0.5) * 30), life: 3.2, size0: 7, size1: 3, c0: [1, 0.48, 0.16, 1], c1: [1, 0.28, 0.08, 0], fadeIn: 0.06, fadeOut: 0.3, tex: 'FX_Disc', kind: 'fx', glow: 1 }); } }
  const [px, pz] = [cx, cy + 6900]; st.p += dt * 2.5; while (st.p > 1) { st.p -= 1; const x = (R() - 0.5) * 3000, z = (R() - 0.5) * 1800;
    g.fx.add({ pos: V3(px + x, 1300 + R() * 600, pz + z), vel: V3((R() - 0.5) * 60, 220 + R() * 110, (R() - 0.5) * 40 - 15), drag: 0.04, life: 18, size0: 420, size1: 1700, rot: R() * 360, rotVel: (R() - 0.5) * 8, c0: [0.26, 0.15, 0.1, 0.7], c1: [0.24, 0.19, 0.17, 0], fadeIn: 0.1, fadeOut: 0.5, tex: 'FX_Smoke', kind: 'fx' });
    if (R() < 0.4) g.fx.add({ pos: V3(px + x * 0.8, 1300 + R() * 300, pz + z * 0.6), vel: V3(0, 20, 0), life: 6, size0: 700, size1: 900, c0: [1, 0.42, 0.14, 0.22], c1: [1, 0.3, 0.1, 0], fadeIn: 0.3, fadeOut: 0.5, tex: 'FX_Glow', kind: 'add', glow: 1 }); }
  st.s += dt * 6; while (st.s > 1) { st.s -= 1;
    g.fx.add({ pos: V3(px + (R() - 0.5) * 3000, 1200 + R() * 500, pz + (R() - 0.5) * 1800), vel: V3((R() - 0.5) * 90, 300 + R() * 300, (R() - 0.5) * 90), life: 7, size0: 26, size1: 8, c0: [1, 0.58, 0.22, 1], c1: [1, 0.3, 0.1, 0], fadeIn: 0.05, fadeOut: 0.4, tex: 'FX_Disc', kind: 'fx', glow: 1 }); }
}
