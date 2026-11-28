// The Catacombs, Under the Hill: Underbarrow, where the hill gnomes have laid their dead since before the Hold was cut,
// in halls and galleries hewn from the soft limestone under the hill. You come down the stair from the day through the
// Gate of the Dead (its grille shut behind you, UNDERBARROW cut over it) into the entrance hall, two keepers in stone
// either side of the way on, their lamps still burning. North the Long Gallery, its walls niches in tiers, to the
// Founders' Rotunda in the middle: an octagon under its dome, the day far up its shaft through the oculus, the four
// founders laid in their tombs round it and the first king's tomb on its steps under the light, where the Nightshade has
// grown its heart. West the Ossuary (the old graves' bones stacked into its walls, skulls in their rows, skulls heaped)
// and the Gallery of the Fathers (a great barrel vault, niches the length of both its walls, the fathers' tombs down its
// middle; its north end has fallen in, earth and roots through the vault, the Nightshade come up through the fallen
// stone). North-west the Columbarium (walls of urns in their little niches). East the Family Vaults (each family's tomb
// behind its grille) and the Embalmers' Hall (groin-vaulted on four piers: the tables, the oils, the dead on their biers,
// the well). North-east the Chapel of Rest (its altar and screen, its pews). North the North Hall and the way on: the
// stair down, toward the Rot.
//
// Local frame (dest.js): +Y north, +X east, z up; the floor flat at z = 0. Under a vault everywhere.
import * as THREE from 'three';
import { V, R } from './mapkit.js';
import { destKit } from './dest_kit.js';
import { blightMass } from './dest_props.js';
import { toadstoolCluster } from './village_shapes.js';
import { crate, sack, cart } from './village_props.js';
import { ruinWall, wallBodies } from './dest_props_abbey.js';
import { brazier, BRZ, sconce, bench } from './dest_props_hold.js';
import { CT, LOC, loculi, OSS, bones, SAR, sarcophagus, COLB, urns, candles, candleStand, altar, screen, pew, lectern, VF, vaultFront, vaultSarc, wellHead, embalmTable, jarShelf, roots, cataPier,
  OCT, octWall, DOME, domeZ, dome, lightShaft, MRN, mourner, limeRubble, rubbleH, bier, basin, urnStand, ladder, skullPile, gateGrille, stairUp, stairDown, octSteps, plaque } from './dest_props_cata.js';
import { shapeB as shape, shapeF } from './propkit.js';

export const CA = { spawn: [0, -5150], exit: [0, 5420], floor: [0, 4700], floorR: 800, boss: [0, -1050], heart: [0, 0] };
const T = 200;   // the walls' thickness
// the halls: [x0, x1, y0, y1]
export const CR = { oss: [-5200, -1800, -5600, -3700], entry: [-1600, 1600, -5600, -3700], vaults: [1800, 5200, -5600, -3700],
  wgal: [-5200, -2400, -3500, 3500], egal: [2400, 5200, -3500, 3500], gals: [-650, 650, -3500, -1850], galn: [-650, 650, 1850, 3500],
  pw: [-2200, -1850, -600, 600], pe: [1850, 2200, -600, 600], col: [-5200, -1800, 3700, 5600], north: [-1600, 1600, 3700, 5600], chapel: [1800, 5200, 3700, 5600] };
// their vaults: [bays across x, bays along y, where they spring, the rise of the barrels across x, of those along y]
const VAULT = { oss: [2, 1, 1350, 600, 600], entry: [1, 1, 1350, 700, 700], vaults: [2, 1, 1350, 600, 600], wgal: [1, 7, 1350, 900, 420], egal: [2, 5, 1350, 650, 650],
  gals: [1, 0, 1350, 650, 0], galn: [1, 0, 1350, 650, 0], pw: [0, 1, 1350, 0, 600], pe: [0, 1, 1350, 0, 600], col: [2, 1, 1350, 600, 600], north: [1, 1, 1350, 700, 700], chapel: [2, 1, 1450, 750, 750] };
// the ways between the halls: [x, y, in a wall along 'x' or 'y', width, where its arch springs]
const DOORS = { gate: [0, -5700, 'x', 1100, 750], down: [0, 5700, 'x', 1100, 750], eo: [-1700, -4650, 'y', 1100, 750], ev: [1700, -4650, 'y', 1100, 750], eg: [0, -3600, 'x', 1100, 750],
  ow: [-3800, -3600, 'x', 1100, 750], ve: [3800, -3600, 'x', 1100, 750], wc: [-3800, 3600, 'x', 1100, 750], ec: [3800, 3600, 'x', 1100, 750], gn: [0, 3600, 'x', 1100, 750],
  nc: [-1700, 4650, 'y', 1100, 750], nch: [1700, 4650, 'y', 1100, 750], ww: [-2300, 0, 'y', 1100, 750], ee: [2300, 0, 'y', 1100, 750] };
const VS = [2225, 3075, 3925, 4775], VE = [-5050, -4250];   // the family vaults: in the south wall (their x), in the east wall (their y)
const EP = [[3800, -2100], [3800, -700], [3800, 700], [3800, 2100]];   // the Embalmers' Hall's piers
const FALL = { x: -3900, y: 2550, rx: 680, ry: 500, sag: 200 };   // where the Gallery of the Fathers' vault fell in

// a hall's vault: z(x, y), the higher of its two families of barrels; bayU/bayV where a point lies across its bay (-1..1)
const vaultFn = (k) => { const [x0, x1, y0, y1] = CR[k], [nx, ny, sp, rx, ry] = VAULT[k];
  const loc = (v, a, b, n) => { const w = (b - a) / n, c = Math.max(a, Math.min(b, v)), i = Math.min(n - 1, Math.floor((c - a) / w)); return 2 * ((c - a) / w - i) - 1; };
  const arc = (v, a, b, n) => (n ? Math.sqrt(Math.max(0, 1 - loc(v, a, b, n) ** 2)) : 0);
  const z = (x, y) => sp + Math.max(rx * arc(x, x0, x1, nx), ry * arc(y, y0, y1, ny));
  z.bayU = (x) => (nx ? loc(x, x0, x1, nx) : 0); z.bayV = (y) => (ny ? loc(y, y0, y1, ny) : 0); return z; };

export function buildCata(M, O) {
  const { hx, hy } = O;
  const K = destKit(M, 73, O, { exactNav: true }), { S, body, round, trunk, rnd, rr, Box, Lamp, Glow } = K;
  const pick = (L) => L[Math.floor(rnd() * L.length)];
  const D2R = Math.PI / 180, WARM = { r: 1, g: 0.72, b: 0.42 }, FIRE = { r: 1, g: 0.56, b: 0.26 }, VIO = { r: 0.75, g: 0.55, b: 1 }, DAY = { r: 0.95, g: 0.93, b: 0.84 }, EMBER = { r: 1, g: 0.36, b: 0.14 }, SHADE_GLOW = 0xc27cff;
  // The four lines from SOL's on are the scans' helpers: what they make is put down to the line that called them
  const SOL = (x, y, w, d, h, yaw = 0, nav = true) => body(x, y, w, d, h, yaw, 0, nav);
  const both = (P, x, y, z, yaw) => { S(P.main, x, y, z, yaw); M.Shape(P.glow[0], P.glow[1], V(x, y, z), R(0, yaw, 0), 0xffffff, 1, true); }, at = (x, y, yaw, u, v) => [x + u * Math.cos(yaw * D2R) - v * Math.sin(yaw * D2R), y + u * Math.sin(yaw * D2R) + v * Math.cos(yaw * D2R)];
  const stand = (x, y, z = 0, h = 170) => { both(candleStand(h), x, y, z, 0); round(x, y, 30, h + 50, z, false); Lamp(V(x, y, z + h + 60), WARM, 2.2, 650, false); }, knot = (x, y, n, sd, z = 0) => { both(candles(n, sd), x, y, z, sd * 40); round(x, y, 26, 60, z, false); };
  const lit = (x, y, z, c = WARM, r = 800) => Lamp(V(x, y, z), c, 2.2, r, false);
  const blightAt = [];

  // ---- the floor under everything: the hill's own rock (it stops at the north edge: the stair down goes on past it)
  Box(V(0, -1500, -60), V(hx * 2 + 4000, hy * 2 + 3000, 120), 0x3a342c, true, false);

  // ---- the walls: coursed limestone, small blocks to the vaults' springing (a string course there), big ones over
  // them, hidden behind the vaults; each wall's bodies follow its blocks. A wall stops at the face of the one it meets.
  const PAL = { stone: CT.stone, stoneD: CT.stoneD, soot: 0x5a5246, lichen: CT.damp }, LOW = 1400, TOP = 2300;
  let wallN = 0;
  const wall = (x0, y0, x1, y1, holes) => {
    const len = Math.round(Math.hypot(x1 - x0, y1 - y0)), yaw = (Math.atan2(y1 - y0, x1 - x0) * 180) / Math.PI, mx = (x0 + x1) / 2, my = (y0 + y1) / 2, sd = ++wallN;
    const lo = { len, h: LOW, t: T, co: 70, bl: 240, seed: sd, holes, pal: PAL, str: [1330] }; S(ruinWall(lo), mx, my, 0, yaw); const B = wallBodies(lo);
    for (const [s0, s1, z0, z1] of B.runs) { const [px, py] = at(mx, my, yaw, (s0 + s1) / 2, 0); body(px, py, s1 - s0, T, z1 - z0, yaw, z0); }
    const up = { len, h: TOP - LOW, t: T, co: 150, bl: 360, seed: sd + 50, pal: PAL }; S(ruinWall(up), mx, my, LOW, yaw); body(mx, my, len, T, up.h, yaw, LOW, false); };
  const holesAt = (L, m) => (L || []).map(({ at: a, ...H }) => ({ ...H, s: Math.round(a - m) }));
  const wallX = (y, x0, x1, holes) => wall(x0, y, x1, y, holesAt(holes, (x0 + x1) / 2));
  const wallY = (x, y0, y1, holes) => wall(x, y0, x, y1, holesAt(holes, (y0 + y1) / 2));
  const arch = (d) => { const D = DOORS[d]; return { at: D[2] === 'x' ? D[0] : D[1], w: D[3], z0: 0, z1: D[4], k: 'r' }; }, recess = (a) => ({ at: a, w: 640, z0: 0, z1: 680, k: 'q' });
  // the family vaults are cut back into the outer walls: each its front, its grille, its tomb in the dark behind it
  const vault = (x, y, yaw, sd) => { S(vaultFront(sd), x, y, 0, yaw); const [bx, by] = at(x, y, yaw, -VF.d / 2, 0), [sx, sy] = at(x, y, yaw, -400, 0); body(bx, by, VF.d, 620, 680, yaw); S(vaultSarc(sd), sx, sy, 0, yaw + 90); body(sx, sy, 388, 212, 136, yaw + 90); };
  wallX(-5700, -5400, 5400, [arch('gate'), ...VS.map(recess)]);
  VS.forEach((x, i) => vault(x, -5600, 90, i + 1));
  wallY(5300, -5600, 5600, VE.map(recess));
  VE.forEach((y, i) => vault(5200, y, 180, i + 5));
  wallX(5700, -5400, 5400, [arch('down')]);
  wallY(-5300, -5600, 5600, []);
  wallX(-3600, -5200, 5200, [arch('ow'), arch('eg'), arch('ve')]);
  wallX(3600, -5200, 5200, [arch('wc'), arch('gn'), arch('ec')]);
  wallY(-1700, -5600, -3700, [arch('eo')]);
  wallY(1700, -5600, -3700, [arch('ev')]);
  wallY(-1700, 3700, 5600, [arch('nc')]);
  wallY(1700, 3700, 5600, [arch('nch')]);
  wallY(-2300, -3500, 3500, [arch('ww')]);
  wallY(2300, -3500, 3500, [arch('ee')]);
  for (const s of [-1, 1]) { wallY(s * 750, -3500, -1850, []); wallY(s * 750, 1850, 3500, []); }
  for (const s of [-1, 1]) { wallX(s * 700, -2200, -1850, []); wallX(s * 700, 1850, 2200, []); }

  // ---- the Founders' Rotunda: its octagon of walls (an arch through each side facing the compass), a shaft in every
  // corner up to a corbel under the cornice, the dome over it all, the shaft up from its oculus to the day
  { S(octWall(2), 0, 0, 0, 0); const { a, t, h, w, z1 } = OCT, Rr = w / 2, L = (a + t) * Math.tan(Math.PI / 8), rc = a + t / 2;
    for (let s = 0; s < 8; s++) { const ph = s * 45, [cx, cy] = at(0, 0, ph, rc, 0), yw = ph + 90; if (s % 2) { body(cx, cy, 2 * L, t, h, yw); continue; } for (const e of [-1, 1]) { const [jx, jy] = at(cx, cy, yw, e * (Rr + L) / 2, 0); body(jx, jy, L - Rr, t, h, yw); } body(cx, cy, w, t, h - 1300, yw, 1300); for (const [zb, zt] of [[950, 1100], [1100, 1200], [1200, 1300]]) { const hw = Math.sqrt(Rr * Rr - (zb - z1) ** 2); for (const e of [-1, 1]) { const [px, py] = at(cx, cy, yw, e * (hw + Rr) / 2, 0); body(px, py, Rr - hw, t, zt - zb, yw, zb); } } } }
  for (let c = 0; c < 8; c++) { const [x, y] = at(0, 0, (c + 0.5) * 45, OCT.a / Math.cos(Math.PI / 8) - 34, 0); round(x, y, 30, 1320, 0, false); }
  S(dome(), 0, 0, 0, 0); both(lightShaft(900), 0, 0, 0, 0); lit(0, 0, 2500, DAY, 2700); Lamp(V(0, 0, 700), DAY, 1.4, 1500, false);

  // ---- the vaults: over each hall a heightfield (the higher of its two families of barrels at every point), coursed by
  // height, each quad split along its bay's groin; ribs over the bay lines where a hall has them. The Gallery of the
  // Fathers' has fallen in at its north end: its broken edge, the earth sagging down through the hole
  const vaultMesh = (k, ribs = [], hole = null) => { const [x0, x1, y0, y1] = CR[k], sp = VAULT[k][2], vz = vaultFn(k), st = k === 'wgal' || k === 'egal' ? 100 : 50, X0 = x0 - 100, Y0 = y0 - 100, W = x1 - x0 + 200, D = y1 - y0 + 200, nx = Math.round(W / st), ny = Math.round(D / st);
    M.Shape('hceil|ct' + k, shapeF((G) => { const X = (i) => X0 + (W * i) / nx, Y = (j) => Y0 + (D * j) / ny, gone = (i, j) => !!hole && i >= 0 && j >= 0 && i < nx && j < ny && hole(X(i + 0.5), Y(j + 0.5));
      const col = (x, y, z) => { const crs = Math.floor((z - sp) / 50), blk = Math.floor((x + y) / 160) + crs, n = Math.sin(x * 0.011 + y * 0.007) + Math.sin(x * 0.004 - y * 0.013); return n > 1.35 ? CT.damp : (crs + blk) % 5 === 0 ? CT.stone[2] : crs % 2 ? CT.stone[1] : CT.stone[3]; };
      const quad = (p, c) => { const k0 = G.n; for (const q of p) G.v(q[0], q[1], q[2], c); G.idx.push(k0, k0 + 1, k0 + 2, k0, k0 + 2, k0 + 3); };
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { if (gone(i, j)) continue; const xa = X(i), xb = X(i + 1), ya = Y(j), yb = Y(j + 1), xc = (xa + xb) / 2, yc = (ya + yb) / 2, k0 = G.n, c = col(xc, yc, vz(xc, yc));
        G.v(xa, ya, vz(xa, ya), c); G.v(xb, ya, vz(xb, ya), c); G.v(xa, yb, vz(xa, yb), c); G.v(xb, yb, vz(xb, yb), c);
        if (vz.bayU(xc) * vz.bayV(yc) > 0) G.idx.push(k0, k0 + 1, k0 + 3, k0, k0 + 3, k0 + 2); else G.idx.push(k0, k0 + 1, k0 + 2, k0 + 1, k0 + 3, k0 + 2); }
      // the ribs: a band of the paler stone under the vault along each line, its sides up into it
      for (const P of ribs) { const n = P.length, B = [], wd = 65, dz = 55;
        for (let m = 0; m < n; m++) { const [x, y] = P[m], [xa, ya] = P[Math.max(0, m - 1)], [xb, yb] = P[Math.min(n - 1, m + 1)], L = Math.hypot(xb - xa, yb - ya) || 1, ex = -(yb - ya) / L, ey = (xb - xa) / L, z = vz(x, y); B.push([x + ex * wd, y + ey * wd, x - ex * wd, y - ey * wd, z]); }
        for (let m = 0; m < n - 1; m++) { const [a1x, a1y, b1x, b1y, z1] = B[m], [a2x, a2y, b2x, b2y, z2] = B[m + 1];
          quad([[a1x, a1y, z1 - dz], [b1x, b1y, z1 - dz], [b2x, b2y, z2 - dz], [a2x, a2y, z2 - dz]], CT.stoneL); quad([[a1x, a1y, z1 + 8], [a1x, a1y, z1 - dz], [a2x, a2y, z2 - dz], [a2x, a2y, z2 + 8]], CT.stone[2]); quad([[b1x, b1y, z1 + 8], [b1x, b1y, z1 - dz], [b2x, b2y, z2 - dz], [b2x, b2y, z2 + 8]], CT.stone[2]); } }
      if (!hole) return;
      // the hole: the vault's broken edge (its thickness, 70) round every quad gone; over the gone ones the earth, sagging
      // down through it most in the middle (by how far each corner is from the edge)
      const dist = new Map(), Q = [], key = (i, j) => i * 10000 + j, isGone = (i, j) => gone(i, j);
      for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const g = [isGone(i - 1, j - 1), isGone(i, j - 1), isGone(i - 1, j), isGone(i, j)]; if (!g.some(Boolean)) continue; if (!g.every(Boolean)) { dist.set(key(i, j), 0); Q.push([i, j]); } }
      for (let q = 0; q < Q.length; q++) { const [i, j] = Q[q], d0 = dist.get(key(i, j)); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const ni = i + a, nj = j + b; if (dist.has(key(ni, nj)) || ![isGone(ni - 1, nj - 1), isGone(ni, nj - 1), isGone(ni - 1, nj), isGone(ni, nj)].every(Boolean)) continue; dist.set(key(ni, nj), d0 + 1); Q.push([ni, nj]); } }
      const cap = (i, j) => { const x = X(i), y = Y(j), d = dist.get(key(i, j)) || 0; return [x, y, vz(x, y) + 70 - FALL.sag * Math.min(1, d / 3) ** 0.7]; };
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { if (!gone(i, j)) continue; const n = Math.sin(i * 1.7 + j * 0.9) + Math.sin(i * 0.6 - j * 1.3);
        quad([cap(i, j), cap(i + 1, j), cap(i + 1, j + 1), cap(i, j + 1)], n > 1.1 ? CT.root[1] : n < -1 ? 0x2a2018 : n > 0 ? 0x3a2c20 : CT.root[2]);
        for (const [a, b, p0, p1] of [[0, -1, [i, j], [i + 1, j]], [0, 1, [i, j + 1], [i + 1, j + 1]], [-1, 0, [i, j], [i, j + 1]], [1, 0, [i + 1, j], [i + 1, j + 1]]]) { if (gone(i + a, j + b)) continue;
          const [xa, ya] = [X(p0[0]), Y(p0[1])], [xb, yb] = [X(p1[0]), Y(p1[1])], za = vz(xa, ya), zb = vz(xb, yb); quad([[xa, ya, za], [xb, yb, zb], [xb, yb, zb + 70], [xa, ya, za + 70]], (i + j) % 3 ? CT.stoneD : CT.stone[3]); } }
    }), V(0, 0, 0), R(0, 0, 0)); };
  const along = (x0, y0, x1, y1, n = 40) => { const P = []; for (let m = 0; m <= n; m++) P.push([x0 + ((x1 - x0) * m) / n, y0 + ((y1 - y0) * m) / n]); return P; };
  const inFall = (x, y, m = 0) => ((x - FALL.x) / (FALL.rx + m)) ** 2 + ((y - FALL.y) / (FALL.ry + m)) ** 2 < 1 + 0.12 * Math.sin(Math.atan2(y - FALL.y, x - FALL.x) * 5);
  vaultMesh('entry'); vaultMesh('oss'); vaultMesh('vaults'); vaultMesh('col'); vaultMesh('north'); vaultMesh('gals'); vaultMesh('galn'); vaultMesh('pw'); vaultMesh('pe');
  vaultMesh('wgal', [-2500, -1500, -500, 500, 1500, 2500].map((y) => along(-5220, y, -2380, y)), (x, y) => inFall(x, y));
  vaultMesh('egal', [along(3800, -3520, 3800, 3520, 70), ...EP.map(([, y]) => along(2380, y, 5220, y))]);
  vaultMesh('chapel', [along(1800, 3700, 3500, 5600), along(3500, 3700, 1800, 5600), along(3500, 3700, 5200, 5600), along(5200, 3700, 3500, 5600), along(3500, 3680, 3500, 5620)]);

  // ---- the floors: flags in rows, dark joints, a border of long stones along every wall; a sill of the pale stone
  // through every way between the halls; the rotunda's in rings round the king's steps
  let flagN = 0;
  const flags = ([x0, x1, y0, y1], s = 250, skip = null, z = 1.2) => { const key = 'ctflags|' + (flagN++) + '|' + [x0, x1, y0, y1, s].join(',');
    M.Shape(key, () => { const pos = [], cl = [], idx = [], C = new THREE.Color(); let sd = 11 + flagN * 137; const r = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
      const quad = (ax, ay, bx, by, zz, hex) => { const k = pos.length / 3; pos.push(ax, ay, zz, bx, ay, zz, bx, by, zz, ax, by, zz); C.setHex(hex, THREE.NoColorSpace); for (let i = 0; i < 4; i++) cl.push(C.r, C.g, C.b); idx.push(k, k + 1, k + 2, k, k + 2, k + 3); };
      const col = () => { const u = r(), c = CT.flag[Math.floor(r() * 4)]; return u < 0.07 ? CT.soot : u < 0.18 ? mixc(c, 0x2a2622, 0.3) : u < 0.28 ? mixc(c, 0x9a907c, 0.22) : c; };
      quad(x0, y0, x1, y1, z - 0.3, CT.joint);
      const B = 110, g = 5;
      for (const [ax, ay, bx, by, alongX] of [[x0, y0, x1, y0 + B, 1], [x0, y1 - B, x1, y1, 1], [x0, y0 + B, x0 + B, y1 - B, 0], [x1 - B, y0 + B, x1, y1 - B, 0]]) { const Ln = alongX ? bx - ax : by - ay, n = Math.max(1, Math.round(Ln / 420));
        for (let i = 0; i < n; i++) { const a = (Ln * i) / n, b = (Ln * (i + 1)) / n, cx = alongX ? ax + (a + b) / 2 : (ax + bx) / 2, cy = alongX ? (ay + by) / 2 : ay + (a + b) / 2; if (skip && skip(cx, cy)) continue;
          if (alongX) quad(ax + a + g, ay + g, ax + b - g, by - g, z, mixc(CT.stoneD, CT.flag[i % 4], 0.45)); else quad(ax + g, ay + a + g, bx - g, ay + b - g, z, mixc(CT.stoneD, CT.flag[i % 4], 0.45)); } }
      for (let row = 0, y = y0 + B; y < y1 - B - 1; row++) { const yb = Math.min(y1 - B, y + s);
        for (let x = x0 + B - (row % 2 ? s / 2 : 0); x < x1 - B; x += s) { const xa = Math.max(x0 + B, x), xb = Math.min(x1 - B, x + s); if (xb - xa < 30 || (skip && skip((xa + xb) / 2, (y + yb) / 2))) continue; quad(xa + g, y + g, xb - g, yb - g, z, col()); }
        y = yb; }
      return { pos, col: cl, idx }; }, V(0, 0, 0), R(0, 0, 0)); };
  for (const k of ['oss', 'entry', 'vaults', 'gals', 'galn', 'pw', 'pe', 'col', 'north']) flags(CR[k], 250);
  flags(CR.wgal, 300); flags(CR.egal, 300); flags(CR.chapel, 250, (x) => x > 4480);
  M.Shape('ctsills', shape((G) => { for (const d of Object.values(DOORS)) { const [x, y, a, w] = d; if (a === 'x') G.box(x, y, 1.6, w / 2, T / 2, 0.4, CT.stoneL); else G.box(x, y, 1.6, T / 2, w / 2, 0.4, CT.stoneL); } }), V(0, 0, 0), R(0, 0, 0));
  // the rotunda's floor: rings of flags round the steps, a band of the pale stone, a dark ring at the walls' foot
  M.Shape('ctrotfloor', shapeF((G) => { const TN = Math.tan(Math.PI / 8);
    for (let s = 0; s < 8; s++) { const ph = (s * Math.PI) / 4, c = Math.cos(ph), sn = Math.sin(ph), P = (u, r, z) => [r * c - u * sn, r * sn + u * c, z], quad = (p, col) => { const k = G.n; for (const q of p) G.v(q[0], q[1], q[2], col); G.idx.push(k, k + 1, k + 2, k, k + 2, k + 3); };
      quad([P(-OCT.a * TN, OCT.a, 0.9), P(OCT.a * TN, OCT.a, 0.9), P(0, 0, 0.9), P(0, 0, 0.9)], CT.joint);
      for (let r0 = 620, ring = 0; r0 < OCT.a - 1; ring++) { const r1 = Math.min(OCT.a, r0 + (ring === 2 ? 70 : 170)), zz = 1.2, band = ring === 2, n = band ? 1 : Math.max(2, Math.round((2 * r0 * TN) / 240));
        for (let m = 0; m < n; m++) { const v0 = -1 + (2 * m) / n, v1 = -1 + (2 * (m + 1)) / n, g = 2.5, col = band ? CT.stoneL : (ring * 7 + m * 3 + s) % 9 === 0 ? CT.soot : CT.flag[(ring + m * 3 + s) % 4];
          quad([P(v0 * (r0 + g) * TN + (m ? g : 0), r0 + g, zz), P(v1 * (r0 + g) * TN - (m < n - 1 ? g : 0), r0 + g, zz), P(v1 * (r1 - g) * TN - (m < n - 1 ? g : 0), r1 - g, zz), P(v0 * (r1 - g) * TN + (m ? g : 0), r1 - g, zz)], col); }
        r0 = r1; } } }), V(0, 0, 0), R(0, 0, 0));

  // ---- the stairs beyond the ends: up to the day behind the Gate of the Dead (its grille shut), down toward the Rot
  // behind the North Hall's far arch
  { const [x, y, , w, z1] = DOORS.gate; S(gateGrille(w, z1), x, y, 0, 90); body(x, y, w, 40, z1 + w / 2); both(stairUp(w), x, y - T / 2, 0, 180); lit(0, -7300, 1100, DAY, 1700); }
  { const [x, y, , w] = DOORS.down; both(stairDown(w), x, y + T / 2, 0, 0); lit(0, 6500, -500, EMBER, 1100); }


  // ---- the rotunda's middle: the king's tomb on its steps under the light, the Nightshade's heart grown up over the steps
  // and the tomb's foot; the four founders in their tombs along the corner walls, candles at their heads and feet
  S(octSteps([[600, 15], [520, 15], [440, 15]]), 0, 0, 0, 0); round(0, 0, 600, 15, 0, false); round(0, 0, 520, 15, 15, false); round(0, 0, 440, 15, 30, false);
  S(sarcophagus(400, 1, 7, 30), 0, -50, 45, 90); body(0, -50, 468, 212, 136, 90, 45);
  S(blightMass(380, 3, 'shade'), 0, 440, 0, 15); trunk(0, 440, 236, 209); blightAt.push([0, 440, 380]); lit(0, 440, 280, VIO, 1300); Glow(V(0, 440, 160), V(22, 22, 26), SHADE_GLOW, 2);
  for (const s of [1, 3, 5, 7]) { const yaw = s * 45 + 90, [x, y] = at(0, 0, s * 45, 1484, 0); S(sarcophagus(340, 1, s, 30), x, y, 0, yaw); body(x, y, 408, 212, 136, yaw); for (const e of [-1, 1]) { const [cx, cy] = at(x, y, yaw, e * 330, 0); stand(cx, cy); } }

  // ---- the entrance hall: the keepers in stone either side of the way on, lamps in their hands; UNDERBARROW cut over the
  // gate on its dark panel; candles at the gate; a bench for the mourners; the keeper's lectern; what an earlier party
  // left inside the gate (the hall kept clear between its arches: nothing for the dead to be caught on)
  for (const e of [-1, 1]) { const x = e * 850, y = -3960; both(mourner(560, e > 0 ? 2 : 1), x, y, 0, -90); body(x, y, MRN.w + 28, MRN.w + 28, MRN.p); body(x, y, 200, 200, 600, 0, MRN.p); lit(x, y - 95, 470, WARM, 700); }
  M.Shape('ctsignpanel', shape((G) => { G.box(0, 0, 0, 370, 4, 52, CT.stoneD); for (const dz of [-58, 58]) G.box(0, 1, dz, 384, 5, 6, CT.stoneL); }), V(0, -5596, 1540), R(0, 0, 0)); M.Sign(V(0, -5589, 1540), 90, 'UNDERBARROW', { r: 0.86, g: 0.8, b: 0.66 }, 78);
  for (const e of [-1, 1]) stand(e * 780, -5420);
  S(bench(500), 1100, -5520, 0, 0); body(1100, -5520, 500, 44, 45);
  S(lectern(), 1250, -3950, 0, -90); body(1250, -3950, 80, 80, 140);
  { for (const [dx, dy, k] of [[0, 0, 1], [80, 10, 2], [40, 74, 3]]) S(crate(70, k), -1520 + dx, -5525 + dy, 0, k * 13); body(-1480, -5490, 230, 210, 72);
    for (const [dx, dy] of [[0, 0], [60, -10], [30, 50]]) S(sack(26, 0x8a7a5a), -1300 + dx, -5550 + dy, -3, dx * 3); body(-1270, -5530, 150, 140, 56); }
  for (const e of [-1, 1]) for (const y of [-5400, -3900]) { both(sconce(), e * 1600, y, 420, e > 0 ? 180 : 0); lit(e * (1600 - 70), y, 500, WARM, 600); }

  // ---- the Long Gallery south of the rotunda and its twin north of it: niches the length of both walls, candles at their
  // foot
  for (const [y, sd] of [[-2675, 1], [2675, 3]]) { S(loculi(1640, 1340, sd), -650, y, 0, 0); body(-615, y, 70, 1640, 1340); S(loculi(1640, 1340, sd + 1), 650, y, 0, 180); body(615, y, 70, 1640, 1340); }
  for (const [x, y, sd] of [[-560, -3100, 1], [560, -2350, 2], [-560, 2300, 3], [560, 3050, 4]]) { knot(x, y, 4 + (sd % 2), sd); lit(x, y, 150, WARM, 650); }

  // ---- the Ossuary: the old graves' bones stacked into its walls to the height of a lintel, skulls in rows through them;
  // two pyramids of skulls in the middle; candles
  S(bones(3400, 700, 1), -3500, -5600, 0, 90); body(-3500, -5553, 3400, 94, 720);
  S(bones(1720, 700, 2), -5200, -4650, 0, 0); body(-5153, -4650, 94, 1720, 720);
  for (const [x, len] of [[-4810, 780], [-2490, 1380]]) { S(bones(len, 700, 3), x, -3700, 0, -90); body(x, -3747, len, 94, 720); }
  for (const y of [-5380, -3920]) { S(bones(240, 700, 4), -1800, y, 0, 180); body(-1847, y, 94, 240, 720); }
  S(skullPile(5, 1), -4400, -4600, 0, 0); body(-4400, -4600, 218, 218, 130); S(skullPile(4, 2), -2600, -4700, 0, 0); body(-2600, -4700, 184, 184, 112);
  stand(-3500, -4250); stand(-3500, -5050); knot(-4350, -4400, 5, 5); knot(-2650, -4900, 4, 6);

  // ---- the Family Vaults (their fronts are cut into the walls with them): two tombs of the lesser families in the middle,
  // candles burning on their lids, a stand between; lamps either side of the way through to the Embalmers' Hall
  for (const [x, sd] of [[2900, 1], [4100, 2]]) { S(sarcophagus(320, 0, sd), x, -4600, 0, 0); body(x, -4600, 344, 168, 106); both(candles(3, sd + 4), x + 100, -4600, 106.3, 0); lit(x + 100, -4600, 200, WARM, 700); }
  stand(3500, -4600);
  for (const e of [-1, 1]) { both(sconce(), 3800 + e * 760, -3700, 420, -90); lit(3800 + e * 760, -3770, 500, WARM, 650); }

  // ---- the Gallery of the Fathers: niches the length of both its walls; the fathers' tombs down its middle, a stand at
  // each one's head; at its north end the fallen vault: the heap of stone under the hole, the Nightshade grown up out of
  // it, smaller heaps about, the roots hanging down through the earth
  for (const [y, sd] of [[-1750, 5], [1750, 6]]) { S(loculi(3500, 1340, sd), -5200, y, 0, 0); body(-5165, y, 70, 3500, 1340); }
  for (const [y, sd] of [[-2050, 7], [2050, 8]]) { S(loculi(2880, 1340, sd), -2400, y, 0, 180); body(-2435, y, 70, 2880, 1340); }
  [-2500, -1200, 1200].forEach((y, i) => { S(sarcophagus(340, 1, i + 3, 20), -3800, y, 0, 90); body(-3800, y, 408, 212, 126, 90); stand(-3800, y - 300); });
  { const vz = vaultFn('wgal');
    S(limeRubble(640, 1), FALL.x, FALL.y, 0, 20); round(FALL.x, FALL.y, 384, 228); round(FALL.x, FALL.y, 600, 110);
    S(blightMass(360, 4, 'shade'), FALL.x + 170, FALL.y - 190, 0, 30); trunk(FALL.x + 170, FALL.y - 190, 223, 198); blightAt.push([FALL.x + 170, FALL.y - 190, 360]); lit(FALL.x + 170, FALL.y - 190, 260, VIO, 1100); Glow(V(FALL.x + 170, FALL.y - 190, 140), V(22, 22, 26), SHADE_GLOW, 2);
    for (const [x, y, r, sd] of [[-4700, 1850, 240, 2], [-3000, 2000, 200, 3]]) { S(limeRubble(r, sd), x, y, 0, sd * 70); round(x, y, r * 0.6, rubbleH(r) * 0.85); round(x, y, r * 0.92, rubbleH(r) * 0.4); }
    for (const [dx, dy, n, L, sd] of [[0, 0, 11, 950, 1], [-300, 130, 9, 760, 2], [260, -110, 8, 820, 3], [80, 260, 7, 600, 4], [-180, -230, 8, 700, 5], [330, 180, 6, 520, 6]]) { const x = FALL.x + dx, y = FALL.y + dy; S(roots(n, L, sd), x, y, vz(x, y) + 10, sd * 50); } }
  for (const [x, y, yaw] of [[-5200, -3200, 0], [-5200, 3200, 0], [-2400, -3200, 180], [-2400, 3200, 180]]) { both(sconce(), x + (yaw ? -70 : 70), y, 420, yaw); const [lx, ly] = at(x + (yaw ? -70 : 70), y, yaw, 70, 0); lit(lx, ly, 500, WARM, 650); }
  for (const [x, y, sd] of [[-5050, -2900, 1], [-5050, -500, 2], [-2550, -1200, 3], [-2550, 1400, 4], [-5050, 1000, 5]]) { knot(x, y, 4 + (sd % 3), sd + 7); lit(x, y, 150, WARM, 600); }

  // ---- the Embalmers' Hall: its four piers; in the south half the embalmers' tables and their basins, the oils and the
  // spices on shelves along the east wall; in the north half the dead waiting on their biers, the well and its trough
  EP.forEach(([x, y], i) => { S(cataPier(1350, 300, i), x, y, 0, 0); body(x, y, 380, 380, 80); body(x, y, 300, 300, 1270, 0, 80); });
  for (const y of [-2800, -1400]) { S(embalmTable(360), 3050, y, 0, 0); body(3050, y, 112, 360, 84); S(basin(300), 4450, y + 50, 0, 0); body(4450, y + 50, 324, 124, 70); }
  [-3100, -2450, -1800].forEach((y, i) => { S(jarShelf(500, 420, i + 1), 5161, y, 0, 180); body(5161, y, 78, 500, 420); });
  [1300, 2000, 2700].forEach((y, i) => { S(bier(300, i), 3050, y, 0, 90); body(3050, y, 380, 112, 100, 90); });
  S(bier(300, 3), 4500, 650, 0, 0); body(4500, 650, 380, 112, 100);
  S(wellHead(120), 4450, 2350, 0, 0); round(4450, 2350, 150, 230); S(basin(300), 4450, 1650, 0, 0); body(4450, 1650, 324, 124, 70);
  for (const [x, y] of [[3050, -2050], [4450, -2050]]) { both(brazier(1), x, y, 0, 0); round(x, y, 58, BRZ[1].h + 26); lit(x, y, 300, FIRE, 1100); }
  stand(3050, 1650); stand(3050, 2350); stand(4450, 2950);
  for (const y of [-1000, 1000]) { both(sconce(), 2400, y, 420, 0); lit(2470, y, 500, WARM, 650); }

  // ---- the Columbarium: urns in their niches along every wall; two stands of urns in the middle; ladders up to the high
  // rows; candles
  S(urns(3400, 900, 1), -3500, 5600, 0, -90); body(-3500, 5570, 3400, 60, 900);
  S(urns(1840, 900, 2), -5200, 4620, 0, 0); body(-5170, 4620, 60, 1840, 900);
  for (const [x, len, sd] of [[-4780, 720, 3], [-2490, 1380, 4]]) { S(urns(len, 900, sd), x, 3700, 0, 90); body(x, 3730, len, 60, 900); }
  for (const y of [3900, 5400]) { S(urns(280, 900, 5), -1800, y, 0, 180); body(-1830, y, 60, 280, 900); }
  for (const [x, sd] of [[-4400, 1], [-2600, 2]]) { S(urnStand(sd), x, 4700, 0, 0); body(x, 4700, 612, 612, 270); }
  for (const x of [-4700, -2300]) { S(ladder(880, 200), x, 5340, 0, 90); body(x, 5440, 70, 200, 880, 0, 0, false); }
  stand(-3500, 4250); stand(-3500, 5100);

  // ---- the Chapel of Rest: the altar on its two steps at the east end before the carved screen, candles either side; the
  // pews in rows facing it either side of the aisle; the lectern
  M.Shape('ctchdais', shapeF((G) => { G.box(4850, 4650, 8, 350, 700, 8, CT.stone[1]); G.box(4855, 4650, 16.4, 345, 695, 0.6, CT.stoneL); G.box(4925, 4650, 24, 275, 620, 8, CT.stone[2]); G.box(4930, 4650, 32.4, 270, 615, 0.6, CT.stoneL); }), V(0, 0, 0), R(0, 0, 0));
  body(4850, 4650, 700, 1400, 16, 0, 0, false); body(4925, 4650, 550, 1240, 16, 0, 16, false);
  S(screen(1400, 1100), 5140, 4650, 32, 180); body(5170, 4650, 60, 1428, 1100, 0, 32);
  both(altar(420), 5000, 4650, 32, 180); body(5000, 4650, 148, 448, 125, 0, 32); lit(4930, 4650, 400, WARM, 900);
  stand(5000, 4320, 32); stand(5000, 4980, 32);
  for (const x of [2256, 2556, 2856, 3156]) for (const y of [4220, 5080]) { S(pew(600), x, y, 0, 0); body(x - 6, y, 68, 600, 105); }
  S(lectern(), 4350, 5250, 0, 180); body(4350, 5250, 80, 80, 140);
  for (const [x, y, yaw, sd] of [[2350, 5600, -90, 1], [2850, 5600, -90, 2], [3350, 5600, -90, 3], [3850, 5600, -90, 4], [2150, 3700, 90, 5], [2850, 3700, 90, 6]]) S(plaque(160, 200, sd), x, y, 170, yaw);
  for (const [x, y, yaw] of [[2600, 3700, 90], [2600, 5600, -90], [4300, 5600, -90]]) { both(sconce(), x, y, 420, yaw); const [lx, ly] = at(x, y, yaw, 70, 0); lit(lx, ly, 500, WARM, 650); }

  // ---- the North Hall: the way on (the stair down past the far arch), braziers either side of it; what an earlier party
  // left by the walls
  for (const e of [-1, 1]) { both(brazier(1), e * 850, 5350, 0, 0); round(e * 850, 5350, 58, BRZ[1].h + 26); lit(e * 850, 5350, 320, FIRE, 1100); }
  { for (const [dx, dy, k] of [[0, 0, 4], [76, 4, 5], [10, 76, 6]]) S(crate(70, k), -1528 + dx, 3772 + dy, 0, k * 11); body(-1485, 3810, 220, 220, 72);
    for (const [dx, dy] of [[0, 0], [60, 20], [-10, 60]]) S(sack(26, 0x7a6a4a), 1494 + dx, 3754 + dy, -3, dx); body(1520, 3780, 150, 150, 56); }
  for (const e of [-1, 1]) for (const y of [3950, 5350]) { both(sconce(), e * 1600, y, 420, e > 0 ? 180 : 0); lit(e * (1600 - 70), y, 500, WARM, 600); }

  // ---- the Nightshade through the catacombs: its masses (besides the heart and the fallen vault: the ossuary, the
  // vaults, the Gallery of the Fathers' south end, the Embalmers' Hall, the columbarium), its threads out of the heart
  // through the four arches and on through the halls, toadstools along them, its light
  for (const [x, y, r, sd] of [[-4750, -4150, 200, 5], [4700, -4150, 180, 6], [-4700, -3050, 190, 10], [4900, 3050, 240, 7], [-2250, 5150, 200, 8]]) {
    S(blightMass(r, sd, 'shade'), x, y, 0, rr(0, 360)); trunk(x, y, r * 0.62, r * 0.55); blightAt.push([x, y, r]); lit(x, y, r * 0.5 + 40, VIO, 700); Glow(V(x, y, r * 0.4), V(22, 22, 26), SHADE_GLOW, 2); }
  { const veins = [];
    for (const P of [[[-640, 0], [-1700, 0], [-2600, 80], [-3200, 600], [-3500, 1600], [FALL.x + 120, FALL.y - 420]], [[640, 0], [1700, 0], [2700, -60], [3300, 500], [4200, 1500], [4900, 2800]],
      [[0, -640], [0, -1700], [0, -3500], [-700, -4100], [-1700, -4650], [-3000, -4450], [-4550, -4200]], [[0, 840], [0, 1800], [0, 3400], [-800, 4100], [-1700, 4650], [-2100, 5000]],
      [[2700, -60], [3300, -1000], [3450, -2700], [3800, -3600], [4300, -3950], [4560, -4100]], [[-3200, 600], [-3500, -800], [-3300, -2300], [-4500, -2950]]]) {
      const pts = []; for (let k = 0; k < P.length - 1; k++) { const [x0, y0] = P[k], [x1, y1] = P[k + 1], n = Math.max(2, Math.round(Math.hypot(x1 - x0, y1 - y0) / 160)); for (let i = 0; i < n; i++) { const t = i / n; pts.push([x0 + (x1 - x0) * t, y0 + (y1 - y0) * t]); } } pts.push(P[P.length - 1]); veins.push(pts); }
    M.Shape('ctveins', () => { const pos = [], col = [], idx = []; for (const pts of veins) { const n = pts.length, b0 = pos.length / 3;
      for (let j = 0; j < n; j++) { const [x, y] = pts[j], [xa, ya] = pts[Math.max(0, j - 1)], [xb, yb] = pts[Math.min(n - 1, j + 1)], L = Math.hypot(xb - xa, yb - ya) || 1, nx2 = -(yb - ya) / L, ny2 = (xb - xa) / L, wv = j && j < n - 1 ? Math.sin(x * 0.011 + j) * 34 : 0, w = 10 * (1 - (j / n) * 0.7);
        for (const e of [-1, 1]) { pos.push(x + nx2 * (wv + w * e), y + ny2 * (wv + w * e), 2.9); col.push(0.5, 0.34, 0.66); } }
      for (let j = 0; j < n - 1; j++) { const a = b0 + j * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } } return { pos, col, idx }; }, V(0, 0, 0), R(0, 0, 0));
    for (const pts of veins) for (let j = 3; j < pts.length; j += 3) { const [vx, vy] = pts[j]; if (blightAt.some(([bx, by, br]) => Math.hypot(vx - bx, vy - by) < br + 120) || !K.clear(vx, vy, 160) || Object.values(DOORS).some((d) => Math.hypot(vx - d[0], vy - d[1]) < 620) || Math.hypot(vx, vy) < 1700 || Math.hypot(vx - CA.floor[0], vy - CA.floor[1]) < CA.floorR + 200) continue;
      const ts = pick([0.8, 1, 1.2]); S(toadstoolCluster(ts, 0x56367c, pick([1, 2, 3])), vx, vy, 0, rr(0, 360)); round(vx, vy, 22 * ts, 40 * ts); } }

  // ---- the walking grid: shut any open cells walled in where nothing can get to them (the rock between the halls)
  { const G = O.GM, [i0, j0] = G.cellOf(O.cx - hx + 30, O.cy - hy + 30), [i1, j1] = G.cellOf(O.cx + hx - 30, O.cy + hy - 30), [si, sj] = G.cellOf(O.cx + CA.spawn[0], O.cy + CA.spawn[1]), key = (i, j) => i * 100000 + j, seen = new Set([key(si, sj)]), Q = [[si, sj]];
    while (Q.length) { const [i, j] = Q.pop(); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const ni = i + a, nj = j + b; if (ni < i0 || ni > i1 || nj < j0 || nj > j1 || seen.has(key(ni, nj)) || !G.navFree(ni, nj)) continue; seen.add(key(ni, nj)); Q.push([ni, nj]); } }
    for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) if (G.navFree(i, j) && !seen.has(key(i, j))) { const [wx, wy] = G.cellCenter(i, j), lx = wx - O.cx, ly = wy - O.cy; G.NavBlockBox({ min: V(lx - 20, ly - 20, 0), max: V(lx + 20, ly + 20, 100) }, 1); } }

  // where the Nightshade's beds come up: the galleries, the ossuary, the vaults, the columbarium, the chapel
  const openAt = (x, y, m) => { const [ix, iy] = O.GM.cellOf(O.cx + x, O.cy + y); return O.GM.navFree(ix, iy) && K.clear(x, y, m); };
  const settle = ([x, y]) => { for (let r = 0; r <= 1400; r += 100) { const n = Math.max(1, Math.round(r / 50)); for (let k = 0; k < n; k++) { const a = (k / n) * Math.PI * 2, px = x + Math.cos(a) * r, py = y + Math.sin(a) * r;
    if (Math.abs(px) < hx - 300 && Math.abs(py) < hy - 300 && openAt(px, py, 300) && Math.hypot(px - CA.floor[0], py - CA.floor[1]) > 1300 && Math.hypot(px - CA.spawn[0], py - CA.spawn[1]) > 1500) return [Math.round(px), Math.round(py)]; } } return [x, y]; };
  const beds = [[-3800, -400], [3100, -300], [-3500, -4650], [3500, -4300], [-3500, 4650], [3000, 4650]].map(settle);
  return {
    spots: { spawn: CA.spawn, yaw: Math.PI, exit: CA.exit, textYaw: -90, ammo: [650, -5300], ammoYaw: 90,
      bench: [-660, 4930], benchYaw: 0, box: [660, 4700], chest: [660, 4700], chestYaw: 180, press: [-660, 4430], pressYaw: 0 },
    keep: [[CA.floor[0], CA.floor[1], 900], [CA.heart[0], CA.heart[1], 700]], bossAt: CA.boss, hangs: null, beds,
  };
}
const mixc = (a, b, t) => { const f = (k) => Math.round(((a >> k) & 255) * (1 - t) + ((b >> k) & 255) * t); return (f(16) << 16) | (f(8) << 8) | f(0); };

// ---- the air in the catacombs: dust turning in the candlelight, the day's dust drifting down the shaft under the oculus,
// the Nightshade's motes up off its heart and off the fallen vault. (fx fades are shares of a life)
export function cataAir(g, dt, A) {
  const c = g.camera.position, [cx, cy] = A.c; if (Math.abs(c.x - cx) > A.hx + 600 || Math.abs(c.z - cy) > A.hy + 600) return;
  const st = (cataAir.st ||= { a: 0, d: 0, s: 0 });
  st.a += dt * 12; while (st.a > 1) { st.a -= 1; const a = Math.random() * 6.28, r = 200 + Math.pow(Math.random(), 1.5) * 1500;
    g.fx.add({ pos: new THREE.Vector3(c.x + Math.cos(a) * r, 60 + Math.random() * 900, c.z + Math.sin(a) * r), vel: new THREE.Vector3((Math.random() - 0.5) * 16, (Math.random() - 0.4) * 10, (Math.random() - 0.5) * 16), life: 7, size0: 4, size1: 4, c0: [1, 0.86, 0.66, 0.6], fadeIn: 0.2, fadeOut: 0.3, tex: 'FX_Disc', kind: 'fx' }); }
  if (Math.hypot(c.x - cx, c.z - cy) < 3400) { st.d += dt * 10; while (st.d > 1) { st.d -= 1; const a = Math.random() * 6.28, r = Math.sqrt(Math.random()) * 250;
    g.fx.add({ pos: new THREE.Vector3(cx + Math.cos(a) * r, 300 + Math.random() * 2200, cy + Math.sin(a) * r), vel: new THREE.Vector3((Math.random() - 0.5) * 8, -14 - Math.random() * 10, (Math.random() - 0.5) * 8), life: 8, size0: 5, size1: 5, c0: [1, 0.97, 0.86, 0.85], fadeIn: 0.2, fadeOut: 0.3, tex: 'FX_Disc', kind: 'fx' }); } }
  for (const [x, y, n] of [[0, 440, 5], [FALL.x + 170, FALL.y - 190, 3]]) { const hx0 = cx + x, hz0 = cy + y; if (Math.hypot(c.x - hx0, c.z - hz0) > 3200) continue; st.s += dt * n; while (st.s > 1) { st.s -= 1; const a = Math.random() * 6.28, r = Math.random() * 420;
    g.fx.add({ pos: new THREE.Vector3(hx0 + Math.cos(a) * r, 30 + Math.random() * 220, hz0 + Math.sin(a) * r), vel: new THREE.Vector3((Math.random() - 0.5) * 30, 36 + Math.random() * 46, (Math.random() - 0.5) * 30), life: 6, size0: 5, size1: 3, c0: [0.8, 0.55, 1, 0.9], fadeIn: 0.15, fadeOut: 0.35, tex: 'FX_Disc', kind: 'fx' }); } }
}
