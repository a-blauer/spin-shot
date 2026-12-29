// Every weapon is its own model. Guns are drawn as side profiles (x = forward, z = up, in view-model units,
// bore line near z = 7, pistol grip at the origin) and extruded to a width with chamfered edges, then dressed
// with turned parts (barrels, cylinders, drums, scopes). Flat colours, no textures: dark blued steel, worn
// walnut, brass, plus one accent per gun.
import * as THREE from 'three';
import { hex } from './render.js';
import { URot } from './mapkit.js';
import { STYLE } from './reload_moves.js';
import { skinOf, ROLE } from './gunskins.js';

const V = (x, y, z) => ({ X: x, Y: y, Z: z });
const R = (p, y, r) => new URot(p, y, r);
// Every colour on a gun is pulled into the game's own palette: the families the world is painted in (oxblood, rust,
// brass, gold, mold green, verdigris, gunmetal), never past their saturation, nothing whiter than old bone. A gun keeps
// its own colours, just in the town's version of them: a toy-box blue becomes gunmetal, a pink becomes oxblood.
const FAM = [[352, 0.62], [18, 0.62], [36, 0.66], [47, 0.72], [86, 0.5], [168, 0.34], [212, 0.26]];
const fitHex = (h) => {
  const c = new THREE.Color().setHex(h, THREE.NoColorSpace), o = {}; c.getHSL(o, THREE.NoColorSpace);
  if (o.s < 0.08 || o.l < 0.06) return h;   // greys, blacks and near-blacks stay as they are
  let H = o.h * 360; if (H >= 250 && H < 345) H = H < 300 ? 335 : 352;   // violet and pink have no place here: plum and oxblood
  let best = FAM[0], bd = 1e9; for (const f of FAM) { const d = Math.abs(((H - f[0] + 540) % 360) - 180); if (d < bd) { bd = d; best = f; } }
  const dh = ((best[0] - H + 540) % 360) - 180; H = (H + dh * 0.75 + 360) % 360;
  const cool = best[0] > 150 && best[0] < 260, S = Math.min(o.s, best[1] + (H > 300 && H < 340 ? -0.2 : 0) - (cool ? 0.08 : 0)), L = Math.min(o.l, cool ? 0.5 : o.s > 0.25 ? 0.62 : 0.8);   // cool colours sit back as gunmetal and verdigris, never as sky
  return c.setHSL(H / 360, S, best[0] === 352 ? Math.min(L, 0.46) : L, THREE.NoColorSpace).getHex(THREE.NoColorSpace);   // a light red is a pink: reds stay deep
};
const C = (h) => hex(fitHex(h));
const d2r = (d) => d * Math.PI / 180;

// How each gun handles. Class defaults, then per-gun overrides.
//   view model   pos / rise / side: kick back, muzzle climb, sideways jitter.  k, d: the recovery spring.  shake: camera shake.
//                weight: how heavy it feels (sway lag, bob, how fast it aims and draws).  hip: where it sits [fwd, right, up, pitch, yaw, roll].
//   action       what cycles after a shot: slide / recip (a handle that runs with the bolt) / revolver / pump / lever / bolt / pulse / none.
//                cycle: seconds it takes.  shell: the case it throws ('pistol', 'rifle', 'shot') and shellAt, the point in the cycle it leaves.
//   reload       mag / twin / revolver / break / shell / box / drumtop / muzzle / cell / charge / deck, with rp: the pose [pitch, yaw, roll] it is
//                held in, charge: what finishes it (slide, handle, bolt, slap), magDir: which way the magazine comes out.
//   camera       cam { up: degrees the aim climbs per shot, snap: the punch that springs back, side, pat: rand / zig / left / right / S,
//                taper: how fast the climb settles in a burst, fov: zoom punch }.
//   flash        muzzle flash size (0 = none) and flashTint.
const FEEL_CLASS = {
  Pistol: { pos: 1, rise: 1.3, side: 1, k: 330, d: 25, shake: 0, weight: 0.6, hip: [3, -1.5, 2, 0, -1, -4], action: 'slide', cycle: 0.09, lock: true, shell: 'pistol', reload: 'mag', rp: [16, -10, 34], charge: 'slide', cam: { up: 0.9, snap: 1, side: 0.25 }, flash: 0.9 },
  SMG: { pos: 0.65, rise: 0.55, side: 1.7, k: 400, d: 27, shake: 0, weight: 0.8, hip: [1, -0.5, 0.5, 0, -1, -5], action: 'recip', cycle: 0.07, shell: 'pistol', reload: 'mag', rp: [14, -8, 30], charge: 'handle', cam: { up: 0.3, snap: 0.4, side: 0.3, taper: 0.05 }, flash: 0.9 },
  Rifle: { pos: 0.9, rise: 0.8, side: 1, k: 300, d: 23, shake: 0.03, weight: 1, hip: [0, 0, 0, 0, -1.5, -6], action: 'recip', cycle: 0.08, shell: 'rifle', reload: 'mag', rp: [14, -8, 30], charge: 'handle', cam: { up: 0.4, snap: 0.45, side: 0.2, taper: 0.05 }, flash: 1 },
  Shotgun: { pos: 1.9, rise: 1.15, side: 0.8, k: 170, d: 16, shake: 0.28, weight: 1.15, hip: [0, 0, 0, 0, -1.5, -6], action: 'none', shell: 'shot', reload: 'shell', rp: [12, -12, 26], shells: 3, cam: { up: 1.8, snap: 2.1, side: 0.4, fov: 3 }, flash: 1.5 },
  LMG: { pos: 0.8, rise: 0.5, side: 1.9, k: 260, d: 20, shake: 0.06, weight: 1.7, hip: [-2, 0.5, -1.5, 0, -2, -7], action: 'recip', cycle: 0.07, shell: 'rifle', reload: 'box', rp: [4, -18, 34], charge: 'handle', cam: { up: 0.45, snap: 0.6, side: 0.3, taper: 0.12 }, flash: 1.2, draw: 'heavy' },
  Sniper: { pos: 2.6, rise: 0.85, side: 0.5, k: 120, d: 13, shake: 0.4, weight: 1.4, hip: [-1, 0, -0.5, 0, -1.5, -6], action: 'none', shell: 'rifle', reload: 'mag', rp: [14, -8, 30], charge: 'bolt', cam: { up: 2.4, snap: 2.9, side: 0.2, fov: 4 }, flash: 1.5 },
  Launcher: { pos: 2.5, rise: 1, side: 0.6, k: 110, d: 12, shake: 0.45, weight: 1.6, hip: [-2, 0, -2, 0, -2, -6], action: 'load', cycle: 0.55, shell: null, reload: 'muzzle', rp: [20, -38, 10], cam: { up: 1.5, snap: 1.8, side: 0.3, fov: 3.5 }, flash: 1.6, draw: 'heavy' },
  Energy: { pos: 0.3, rise: 0.22, side: 0.8, k: 300, d: 24, shake: 0, weight: 1, hip: [0, 0, 0, 0, -1.5, -6], action: 'pulse', shell: null, reload: 'cell', rp: [8, -16, 36], cam: { up: 0.35, snap: 0.5, side: 0.2 }, flash: 1 },
  Wonder: { pos: 1, rise: 1, side: 1, k: 220, d: 18, shake: 0.15, weight: 1.1, hip: [0, 0, 0, 0, -1.5, -6], action: 'none', shell: null, reload: 'cell', rp: [8, -16, 36], cam: { up: 0.5, snap: 0.5, side: 0.2 }, flash: 1 },
  Oddity: { pos: 1, rise: 0.8, side: 0.8, k: 220, d: 18, shake: 0.1, weight: 1.1, hip: [0, 0, 0, 0, -1.5, -6], action: 'none', shell: null, reload: 'cell', rp: [8, -16, 36], cam: { up: 0.5, snap: 0.6, side: 0.2 }, flash: 0 },
  Crossbow: { pos: 1, rise: 0.8, side: 0.8, k: 220, d: 18, shake: 0.1, weight: 1.1, hip: [0, 0, 0, 0, -1.5, -6], action: 'none', shell: null, reload: 'cell', rp: [8, -16, 36], cam: { up: 0.5, snap: 0.6, side: 0.2 }, flash: 0 },   // William Tell (NOTES 168): feels as it did as an oddity
};
const FEEL_GUN = {
  // --- pistols
  'Tin Star': { action: 'revolver', cycle: 0.17, reload: 'revolver', rp: [24, -22, 62], shell: null, rise: 1.6, k: 380, d: 24, cam: { up: 0.7, snap: 1.4, side: 0.15 }, flash: 1 },
  'Saloon Six': { action: 'revolver', cycle: 0.3, reload: 'revolver', rp: [26, -24, 66], shell: null, weight: 0.85, pos: 1.7, rise: 2.4, k: 190, d: 16, shake: 0.22, cam: { up: 1.7, snap: 2.8, side: 0.3, fov: 3 }, flash: 1.6 },
  'Copperhead': { pos: 0.55, rise: 0.5, side: 2.2, k: 420, cycle: 0.05, weight: 0.7, cam: { up: 0.2, snap: 0.35, side: 0.36, pat: 'zig', taper: 0.04 }, flash: 0.7 },
  'Sidewinders': { twin: true, hold2: [[0, 0.4, 0.3, 0.5, -2.5, 7], [-1.6, -0.6, -1.1, 2, 3.5, -10]], reload: 'twin', side: 1.5, rise: 1.1, cycle: 0.08, cam: { up: 0.4, snap: 0.7, side: 0.42, pat: 'zig' }, flash: 0.8 },
  // --- SMGs
  'Back-Alley': { cant: [-58, 5, -9.5], side: 2.1, pos: 0.8, magDir: [0, -30, -8], rp: [6, -6, -34], cam: { up: 0.3, snap: 0.45, side: 0.46, pat: 'rand', taper: 0.03 }, rattle: 1 },
  "Hornet's Nest": { pos: 0.45, rise: 0.3, side: 2.4, k: 440, d: 28, cycle: 0.045, charge: 'slap', cam: { up: 0.13, snap: 0.2, side: 0.24, pat: 'rand', taper: 0.02 }, flash: 0.7, flashTint: [1, 0.9, 0.4] },
  'Rustler': { pos: 0.45, rise: 0.35, side: 0.7, cam: { up: 0.22, snap: 0.25, side: 0.09, pat: 'right', taper: 0.08 }, flash: 0.3 },
  // --- rifles
  'Quarter Horse': { action: 'lever', cycle: 0.17, shellAt: 0.42, reload: 'shell', rp: [12, -12, 30], gate: [4.4, -2.1, 7.2], shells: 3, charge: 'lever', pos: 1.3, rise: 1.5, k: 240, cam: { up: 0.75, snap: 1.4, side: 0.15, fov: 1.6 }, flash: 1.1 },
  'Lawman AR': { pos: 0.85, rise: 0.75, cam: { up: 0.4, snap: 0.45, side: 0.2, pat: 'S', taper: 0.07 } },
  'Long Rider': { pos: 1.5, rise: 1.4, k: 220, d: 18, shake: 0.12, weight: 1.25, cycle: 0.1, cam: { up: 0.75, snap: 1.2, side: 0.12, pat: 'rand', taper: 0.1, fov: 1.6 }, flash: 1.3 },
  'Lawman': { pos: 0.7, rise: 0.6, side: 0.8, k: 340, cam: { up: 0.3, snap: 0.4, side: 0.12, pat: 'left', taper: 0.08 } },
  // --- shotguns
  Sawbuck: { reload: 'break', rp: [8, -16, 26], pos: 2.6, rise: 1.6, k: 140, d: 14, shake: 0.45, action: 'hammers', shell: null, weight: 1, cam: { up: 2.6, snap: 3.6, side: 0.5, pat: 'zig', fov: 4.5 }, flash: 2 },
  "Homesteader": { port: [8.6, 0, 3.6], action: 'pump', cycle: 0.42, shellAt: 0.5, supOn: 'pump', charge: 'pump', cam: { up: 1.9, snap: 2.4, side: 0.35, fov: 3 } },
  'Stampede': { pos: 1.2, rise: 1, k: 240, d: 20, shake: 0.14, reload: 'mag', rp: [10, -10, 32], action: 'recip', cycle: 0.12, charge: 'slap', cam: { up: 1, snap: 1.4, side: 0.4, pat: 'zig', taper: 0.06, fov: 1.6 }, flash: 1.2 },
  "Dragon's Breath": { action: 'pump', cycle: 0.36, shellAt: 0.5, supOn: 'pump', charge: 'pump', gate: [6, -2.9, 6.8], shells: 4, lick: true, pos: 2.1, shake: 0.35, cam: { up: 1.7, snap: 2.3, side: 0.4, fov: 3.4 }, flash: 2.2, flashTint: [1, 0.55, 0.15] },
  // --- the second rack (NOTES 431)
  'Triple Crown': { pos: 0.75, rise: 0.6, side: 0.7, k: 360, d: 25, cycle: 0.045, reload: 'taped', cam: { up: 0.34, snap: 0.42, side: 0.1, pat: 'zig', taper: 0.06 }, flash: 0.95 },
  Surveyor: { pos: 1.6, rise: 1.7, side: 0.5, k: 230, d: 19, shake: 0.12, weight: 1.15, action: 'slide', lock: true, cycle: 0.1, reload: 'clip', rp: [10, -14, 28], charge: null, cam: { up: 0.95, snap: 1.5, side: 0.12, fov: 1.8 }, flash: 1.15 },
  Mammoth: { reload: 'break', big: true, rp: [8, -16, 26], pos: 4.2, rise: 2.6, k: 95, d: 11.5, shake: 0.7, action: 'hammers', shell: null, weight: 1.75, cam: { up: 3.2, snap: 4.8, side: 0.5, pat: 'zig', fov: 6.5 }, flash: 2.3 },
  Chatterbox: { pos: 0.6, rise: 0.45, side: 1.5, k: 380, d: 26, weight: 1.05, cycle: 0.075, cam: { up: 0.26, snap: 0.4, side: 0.22, pat: 'S', taper: 0.07 }, flash: 1 },
  Blunderbuss: { reload: 'ram', rp: [8, -16, 26], action: 'flint', shell: null, pos: 3.8, rise: 2.8, k: 105, d: 12, shake: 0.6, weight: 1.2, cam: { up: 3, snap: 4.4, side: 0.5, fov: 6 }, flash: 2.6, flashTint: [1, 0.85, 0.6] },
  Doorknocker: { action: 'lever', cycle: 0.3, shellAt: 0.42, reload: 'shell', rp: [12, -12, 30], gate: [2.6, -3, 9.6], shells: 3, charge: 'lever', pos: 2.4, rise: 2, k: 150, d: 15, shake: 0.35, weight: 1.25, cam: { up: 1.9, snap: 2.8, side: 0.2, fov: 3.6 }, flash: 1.7 },
  Carpenter: { pos: 0.5, rise: 0.4, side: 1, k: 420, d: 28, weight: 0.95, action: 'none', shell: null, reload: 'mag', magDir: [-20, -4, -20], charge: 'slap', hiss: true, grab: [-10.5, -1.6, -8.4], hip: [4, 0.6, -2.2, 0, -1.5, -6], cam: { up: 0.2, snap: 0.32, side: 0.24, pat: 'rand', taper: 0.04 }, flash: 0.25, flashTint: [0.85, 0.92, 1] },
  Windfall: { action: 'drum', cycle: 0.26, hip: [-2, 1, -3, 0, -2, -6], reload: 'sixer', shell: null, pos: 1.9, rise: 1.6, k: 150, d: 14, shake: 0.3, weight: 1.5, cam: { up: 1.4, snap: 1.9, side: 0.3, fov: 2.8 }, flash: 1.1 },
  Thumper: { action: 'recip', reload: 'topbox', shell: 'shot', pos: 2.1, rise: 1, side: 0.9, k: 190, d: 16, shake: 0.22, cycle: 0.14, weight: 1.75, cam: { up: 0.7, snap: 1.3, side: 0.25, pat: 'zig', taper: 0.1, fov: 1.8 }, flash: 1.6 },
  // --- LMGs
  'Iron Mule': { pos: 0.9, rise: 0.6, side: 1.7, shake: 0.08, cycle: 0.09, cam: { up: 0.6, snap: 0.75, side: 0.3, pat: 'S', taper: 0.3 }, flash: 1.3 },
  'Thresher': { cant: [-62, 6, -11.5], pos: 0.35, rise: 0.15, side: 2.6, k: 300, shake: 0.07, weight: 2, action: 'crank', reload: 'drumtop', rp: [2, -20, 30], shell: 'rifle', spool: true, cam: { up: 0.05, snap: 0.2, side: 0.3, pat: 'rand' }, flash: 1.1 },
  // --- snipers
  Widowmaker: { action: 'bolt', cycle: 0.72, shellAt: 0.42, cam: { up: 2.3, snap: 3.2, side: 0.2, fov: 4 } },
  'Railroad Spike': { pos: 3.4, rise: 0.6, k: 85, d: 11, shake: 0.6, weight: 1.7, action: 'pulse', shell: null, reload: 'cell', rp: [10, -16, 36], chargeUp: 0.28, cam: { up: 0.8, snap: 4.6, side: 0.1, fov: 6 }, flash: 1.8, flashTint: [0.55, 0.85, 1] },
  // --- launchers
  'Dynamite Dan': { cycle: 0.42, hip: [-3, 1.5, -4.5, 0, -2, -6], pos: 1.6, rise: 1.2, k: 150, cam: { up: 1.6, snap: 2.1, side: 0.3, fov: 3 }, flash: 1.2 },
  Boomtown: { cycle: 0.7, hip: [-2, 2, -4.5, 0, -2, -6], pos: 2.2, rise: 0.8, k: 100, d: 11, weight: 1.9, cam: { up: 0.6, snap: 3, side: 0.2, fov: 4.5 }, flash: 2 },
  'Fireworks Finale': { cycle: 0.6, hip: [-2, 2, -4, 0, -2, -6], pos: 2.8, rise: 1.1, shake: 0.5, beats: 4, cam: { up: 1.2, snap: 2.2, side: 0.8, fov: 4 }, flash: 1.8, flashTint: [1, 0.7, 0.85] },
  // --- energy
  'Tesla Coil': { side: 2.2, pos: 0.4, cam: { up: 0.1, snap: 0.3, side: 0.5, pat: 'rand' }, flash: 0.9 },
  "Will-o'-Wisp": { reload: 'lamp', pos: 0.6, rise: 0.5, k: 200, d: 15, cam: { up: 0.25, snap: 0.6, side: 0.1 }, flash: 0.5 },
  'Frostbite Beam': { cant: [-60, 6, -11.5], pos: 0.12, rise: 0.08, side: 0.5, cam: { up: 0.01, snap: 0.02, side: 0.04, pat: 'S' }, flash: 0.6 },
  'Hellfire Hose': { reload: 'tank', pos: 0.2, rise: 0.1, side: 1.4, weight: 1.4, cam: { up: 0.03, snap: 0.04, side: 0.06, pat: 'rand' }, flash: 0 },
  // --- wonder weapons
  Buzzsaw: { cant: [-60, 9.5, -12.5], action: 'saw', cycle: 0.3, pos: 4, rise: 2, side: 3, shake: 0.12, reload: 'saw', rp: [10, -12, 34], charge: 'rev', weight: 1.3, cam: { up: 0.4, snap: 0.9, side: 0.5, pat: 'zig' }, flash: 0 },
  'Thunderhead': { pos: 4, rise: 3.4, shake: 0.25, reload: 'charge', rp: [6, -22, 30], action: 'reels', cam: { up: 0.9, snap: 1.3, side: 0.25, fov: 2 }, flash: 1.4, flashTint: [1, 0.9, 0.45] },
  "Fan of Knives": { pos: 3, rise: 3.2, side: 1.6, reload: 'deck', rp: [16, -12, 24], cam: { up: 0.8, snap: 1.1, side: 0.3, pat: 'zig' }, flash: 0 },
  'Intervention': { adsNoHand: true, action: 'bolt', cycle: 0.66, shellAt: 0.42, shell: 'rifle', reload: 'mag', rp: [14, -8, 30], charge: 'bolt', weight: 1.3, pos: 4.6, rise: 3, k: 150, d: 15, shake: 0.3, cam: { up: 1.4, snap: 2, side: 0.12, fov: 3 }, flash: 0.25 },
  // --- oddities
  'Come-Back Kid': { odd: true, carry: false, twin: true, thrown: true, hold2: [[1, 0.6, -0.6, 4, -3, 12], [0, -0.8, -1.4, 6, 4, -15]], reload: 'none', pos: 0, rise: 0, side: 0.6, k: 200, weight: 0.7, flash: 0, cam: { up: 0.25, snap: 0.7, side: 0.5 } },
  Whaler: { odd: true, reload: 'none', winch: true, pos: 3.4, rise: 1.2, k: 110, d: 12, shake: 0.4, weight: 1.6, cam: { up: 1.6, snap: 2.4, side: 0.2, fov: 3.5 } },
  'Bear Trap': { odd: true, atk: 'throw', pos: 2.2, rise: 1.2, k: 130, shake: 0.3, weight: 1.5, cam: { up: 1.4, snap: 1.8, side: 0.3, fov: 2.5 } },
  'Jack-in-the-Box': { odd: true, pos: 2, rise: 1.4, k: 140, shake: 0.25, weight: 1.3, cam: { up: 1.2, snap: 1.6, side: 0.4, fov: 2 } },
  'William Tell': { odd: true, reload: 'bow', rp: [10, -16, 22], pos: 2.2, rise: 0.6, k: 150, d: 14, shake: 0.2, weight: 1.2, cam: { up: 1, snap: 2, side: 0.15, fov: 3 } },
  'Wrecking Ball': { odd: true, pos: 0.3, rise: 0.15, side: 1.6, weight: 2, cam: { up: 0.03, snap: 0.08, side: 0.1 } },
  'Hall of Mirrors': { odd: true, pos: 1.2, rise: 0.5, k: 200, cam: { up: 0.5, snap: 1.1, side: 0.1, fov: 2 }, flash: 1.2, flashTint: [1, 0.5, 0.9] },
  Calliope: { odd: true, pos: 2.4, rise: 1, k: 150, shake: 0.3, weight: 1.6, cam: { up: 1, snap: 1.6, side: 0.3, fov: 3 }, flash: 0.8, flashTint: [1, 0.9, 0.5] },
  Lariat: { odd: true, atk: 'throw', pos: 1.6, rise: 1.2, weight: 0.8, cam: { up: 0.5, snap: 0.9, side: 0.3 } },
  'Loaded Dice': { odd: true, reload: 'dice', atk: 'throw', pos: 2, rise: 1.6, k: 150, shake: 0.2, cam: { up: 1.2, snap: 1.6, side: 0.4, fov: 2 } },
  'House Edge': { odd: true, action: 'none', shell: null, reload: 'chips', rp: [8, -16, 36], pos: 0.5, rise: 0.4, side: 1.4, cam: { up: 0.22, snap: 0.3, side: 0.2, pat: 'rand', taper: 0.04 }, flash: 0.5, flashTint: [0.5, 1, 0.6] },
  Sawbones: { odd: true, action: 'none', shell: null, reload: 'cell', rp: [8, -16, 36], lock: false, pos: 1.2, rise: 1.2, cam: { up: 0.8, snap: 1.1, side: 0.2 }, flash: 0.3 },
  Tilt: { odd: true, pos: 2.2, rise: 1, k: 170, shake: 0.2, cam: { up: 0.8, snap: 1.4, side: 0.3, fov: 2 } },
  Poltergeist: { odd: true, pos: 1.4, rise: 0.6, k: 180, shake: 0.15, cam: { up: 0.4, snap: 1, side: 0.3, fov: 2 }, flash: 0.9, flashTint: [0.6, 1, 0.85] },
  Bullwhip: { odd: true, atk: 'lash', pos: 3.4, rise: 2.6, side: 2, k: 190, weight: 0.6, hip: [3, -1.5, 2, 0, -1, -4], cam: { up: 0.5, snap: 1.6, side: 0.6 } },
  'Live Wire': { odd: true, reload: 'muzzle', rp: [20, -38, 10], pos: 2, rise: 0.9, k: 150, shake: 0.2, weight: 1.3, cam: { up: 1, snap: 1.5, side: 0.2, fov: 2 }, flash: 0.8, flashTint: [0.6, 0.9, 1] },
  Tumbleweed: { odd: true, pos: 2.2, rise: 1.0, k: 150, shake: 0.22, weight: 1.5, reload: 'muzzle', rp: [20, -38, 10], cam: { up: 0.9, snap: 1.2, side: 0.25, fov: 2 } },
  Gusher: { odd: true, reload: 'tank', pumps: 2, pos: 0.2, rise: 0.1, side: 1.4, weight: 1.5, cam: { up: 0.03, snap: 0.04, side: 0.06 } },
  'Hocus Pocus': { odd: true, atk: 'flick', pos: 1.6, rise: 2, k: 190, weight: 0.7, hip: [3, -1.5, 2, 0, -1, -4], cam: { up: 0.6, snap: 1.2, side: 0.3, fov: 2 }, flash: 1, flashTint: [1, 0.6, 0.9] },
  "Dead Man's Hand": { odd: true, atk: 'throw', pos: 1.6, rise: 1.6, side: 1.4, k: 220, weight: 0.7, hip: [3, -1.5, 2, 0, -1, -4], cam: { up: 0.5, snap: 0.9, side: 0.3 } },
  'Barn Door': { odd: true, action: 'none', reload: 'mag', rp: [10, -10, 32], shell: null, pos: 2.2, weight: 1.9, cam: { up: 2, snap: 2.6, side: 0.4, fov: 3.2 }, flash: 1.6 },
  'Old Faithful': { odd: true, reload: 'none', kettle: true, hip: [5, 2.2, -3.4, 0, -1, -4], pos: 0.3, rise: 0.12, side: 1, weight: 1.6, cam: { up: 0.03, snap: 0.05, side: 0.06 } },
  'Homing Pigeon': { odd: true, atk: 'throw', pos: 1.8, rise: 1.2, k: 150, weight: 1.4, cam: { up: 0.9, snap: 1.3, side: 0.3, fov: 2 } },
  'High Striker': { odd: true, atk: 'smash', pos: 5, rise: 4, side: 1, k: 120, d: 12, shake: 0.5, weight: 1.8, cam: { up: 1.6, snap: 3.4, side: 0.4, fov: 4 } },
  'One-Armed Bandit': { odd: true, action: 'reels', shell: null, pos: 0.8, rise: 0.6, cam: { up: 0.36, snap: 0.42, side: 0.18, pat: 'S', taper: 0.07 }, flashTint: [1, 0.85, 0.4] },
};
export const gunFeel = (W) => {
  const f = Object.assign({ action: 'none', weight: 1, flash: 1 }, FEEL_CLASS[W.feelCls || W.cls] || FEEL_CLASS.Rifle, FEEL_GUN[W.legendOf || W.name] || {});
  f.cam = Object.assign({ up: 0.4, snap: 0.5, side: 0.2, pat: 'rand', taper: 0, fov: 0 }, (FEEL_CLASS[W.feelCls || W.cls] || FEEL_CLASS.Rifle).cam, (FEEL_GUN[W.legendOf || W.name] || {}).cam);
  if (f.cycle === undefined) f.cycle = 0.08;
  if (f.shellAt === undefined) f.shellAt = 0;
  f.sty = STYLE[W.legendOf || W.name] || {};
  return f;
};

// How shiny each finish is (0 matte .. 1 polished): drives the glint and rim in the view-model shader.
const METAL = { steel: 0.75, steelD: 0.6, steelL: 0.95, brass: 1, wood: 0.12, woodD: 0.12, woodL: 0.12, bone: 0.3, black: 0.35, red: 0.25, rubber: 0.05 };
const tagPal = (P) => { for (const k in P) { P[k].metal = METAL[k] === undefined ? 0.3 : METAL[k]; P[k].grain = k.startsWith('wood'); } return P; };
export const PAL = tagPal({
  steel: C(0x4a4e5a), steelD: C(0x2c2e36), steelL: C(0x8f939e), wood: C(0x7a4528), woodD: C(0x55301c), woodL: C(0xa0643a),
  brass: C(0xc9963e), bone: C(0xe2d6bc), black: C(0x1d1c22), red: C(0x9a2a28), rubber: C(0x2a2a30),
});

const rect = (x0, z0, x1, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
const arc = (cx, cz, r, a0, a1, n = 6, rz = r) => { const o = []; for (let i = 0; i <= n; i++) { const a = d2r(a0 + (a1 - a0) * i / n); o.push([cx + Math.cos(a) * r, cz + Math.sin(a) * rz]); } return o; };
const star = (cx, cz, r, n = 5, k = 0.45) => { const o = []; for (let i = 0; i < n * 2; i++) { const a = Math.PI / 2 + i * Math.PI / n, rr = i % 2 ? r * k : r; o.push([cx + Math.cos(a) * rr, cz + Math.sin(a) * rr]); } return o; };

// Vault tiers re-finish the whole gun: I gilded trim, II black lacquer and gold with energised parts,
// III obsidian and glowing gold. buildGun also bolts on tier hardware (brake, bayonet, crown, wings).
const TIER_PAL = [
  null,
  { steelL: 0xE2B23A, brass: 0xF2C43A, steel: 0x343848, wood: 0x6a3a22 },
  { steelL: 0xF2C43A, brass: 0xFFD24A, steel: 0x2a2436, steelD: 0x1a1622, wood: 0x241a20, woodD: 0x16101a, woodL: 0x3a2a30 },
  { steelL: 0xFFD860, brass: 0xFFE27A, steel: 0x15121c, steelD: 0x0c0a12, wood: 0x5a0f1c, woodD: 0x3a0a14, woodL: 0x7a1a28, black: 0x08070c, bone: 0xfff4d8 },
  // IV, fully evolved: white-gold and pearl over a deep teal, everything that glows burns cold and bright
  { steelL: 0xFFF2C0, brass: 0xFFF0A8, steel: 0x10303a, steelD: 0x0a1c24, wood: 0xE8E2D6, woodD: 0xC8BFB0, woodL: 0xF6F2EA, black: 0x061418, bone: 0xFFFFFF },
  // (NOTES 283) V, legendary: black-violet enamel inlaid with bright gold, ivory furniture, ruby accents, over the gun's
  // top-tier hardware (all three of its vault upgrades), with legendary orange glowing in it
  { steelL: 0xFFD45A, brass: 0xFFE9A0, steel: 0x1c1430, steelD: 0x0e0a1a, wood: 0xF3EADB, woodD: 0xD8C9AE, woodL: 0xFFF7EA, black: 0x110a1e, bone: 0xFFFDF4, red: 0xC0123E },
];
const TIER_GLOW = [0, 0xF2C43A, 0xFF9A3A, 0xFF6A2A, 0xB8F06A, 0xFF9A2A];   // gold, lantern amber, ember, and the Blight's own green when it has fully turned

export function buildGun(vm, W, tier, finish = '') {   // finish: a gun skin's id (gunskins.js), '' for the gun as it comes
  const N = W.legendOf || W.name;
  const BASE = PAL;
  // eslint-disable-next-line no-shadow
  const PAL_T = Object.assign({}, BASE);
  const noon = finish === 'noon', SK = finish && finish !== 'gold' && !noon ? skinOf(finish) : null;
  if (finish === 'gold' && tier === 0) { PAL_T.steelL = C(0xE2B23A); PAL_T.brass = C(0xF2C43A); PAL_T.steelD = C(0x8a6a1e); }   // level 5 mastery: gold finish
  if (TIER_PAL[tier]) for (const k in TIER_PAL[tier]) PAL_T[k] = C(TIER_PAL[tier][k]);
  if (noon) Object.assign(PAL_T, { steel: C(0xBE821E), steelD: C(0x85551A), steelL: C(0xE6AE3C), brass: C(0xF6D88A), black: C(0x24140A), wood: C(0xDCCDB0), woodD: C(0xD2C2A2), woodL: C(0xEDE2CC), bone: C(0xEFE6D2), red: C(0xA8142E) });   // (NOTES 551) the Gunslinger's own revolver: gold all over, engraved, with ivory on the grip
  tagPal(PAL_T);
  if (noon) { for (const k of ['steel', 'steelL', 'steelD', 'brass']) PAL_T[k].grain = 5; for (const k of ['wood', 'woodD', 'woodL', 'bone']) PAL_T[k].grain = 0; }
  if (tier >= 5) { for (const k of ['steel', 'steelD', 'black']) PAL_T[k].grain = 2; for (const k of ['wood', 'woodD', 'woodL', 'bone']) PAL_T[k].grain = 3; for (const k of ['steelL', 'brass']) PAL_T[k].grain = 4; }   // (NOTES 283) legendary: engraved enamel, inlaid ivory, glinting gold
  if (SK) { for (const k in SK.pal) PAL_T[k] = hex(SK.pal[k]); tagPal(PAL_T); for (const k in ROLE) PAL_T[k].grain = SK.n * 10 + ROLE[k]; }   // (NOTES 432) a skin repaints the lot
  return buildGunWith(vm, W, tier, PAL_T, SK);
}

// ---- sculpted parts: a section swept along a part's own axis, for the things a hand holds or a cheek rests on --------
const sculptCache = new Map();
// A body swept down a centre line in the gun's side plane: c(t) -> [x, z]; sec(t, a) -> [half width across the gun, half
// extent in the side plane] for the section angle a (0 across to the right, PI/2 toward the left of the line's direction).
// n: how square the section is (2 an oval, higher squarer). Ends are closed flat. Positions are gun coordinates (x, y, z).
export function sweepSide(c, sec, n = 2.4, M = 32, S = 22, t0 = 0, t1 = 1) {
  const pos = [], idx = [], ring = (t) => { const [x, z] = c(t), [x2, z2] = c(Math.min(1, t + 0.005)), [x1, z1] = c(Math.max(0, t - 0.005)); let tx = x2 - x1, tz = z2 - z1; const L = Math.hypot(tx, tz) || 1; tx /= L; tz /= L; return [x, z, -tz, tx]; };
  const sp = (v) => Math.sign(v) * Math.pow(Math.abs(v), 2 / n);
  for (let i = 0; i <= M; i++) { const t = t0 + ((t1 - t0) * i) / M, [x, z, nx, nz] = ring(t); for (let j = 0; j < S; j++) { const a = (j / S) * Math.PI * 2, [hy, hp] = sec(t, a), ca = sp(Math.cos(a)), sa = sp(Math.sin(a)); pos.push(x + nx * hp * sa, hy * ca, z + nz * hp * sa); } }
  for (let i = 0; i < M; i++) for (let j = 0; j < S; j++) { const a = i * S + j, b = i * S + ((j + 1) % S); idx.push(a, b, a + S, b, b + S, a + S); }
  for (const [i, t] of [[0, t0], [M, t1]]) { const [x, z] = c(t), k = pos.length / 3; pos.push(x, 0, z); for (let j = 0; j < S; j++) { const a = i * S + j, b = i * S + ((j + 1) % S); if (i === 0) idx.push(k, b, a); else idx.push(k, a, b); } }   // flat ends
  return { pos, idx, check: () => { const m = Math.floor(M / 2) * S + 3, [cx, cz] = c(t0 + ((t1 - t0) * Math.floor(M / 2)) / M); return [m, [pos[m * 3] - cx, pos[m * 3 + 1], pos[m * 3 + 2] - cz]]; } };
}
// A round tube along a 3D path (a hose, a cable, a rope): r(t) its radius, ends closed round.
export function sweepPath(pts, r, S = 14, M = 0, flat = null) {   // flat(t) -> [scale across the first axis, scale across the second]: a flattened section
  const curve = new THREE.CatmullRomCurve3(pts.map((q) => new THREE.Vector3(q[0], q[1], q[2])), false, 'centripetal'), L = curve.getLength(); M = M || Math.max(8, Math.round(L / 0.8));
  const pos = [], idx = []; let N = null;
  for (let i = 0; i <= M; i++) {
    const t = i / M, P = curve.getPointAt(t), T = curve.getTangentAt(t);
    if (!N) { N = flat ? new THREE.Vector3(0, 0, 1) : Math.abs(T.y) < 0.9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0); } N = N.clone().addScaledVector(T, -N.dot(T)).normalize(); const B = new THREE.Vector3().crossVectors(T, N);
    const cap = Math.min(0.5, (r(t) * 1) / L), e = t < cap ? Math.sqrt(Math.max(0, 1 - ((cap - t) / cap) ** 2)) : t > 1 - cap ? Math.sqrt(Math.max(0, 1 - ((t - 1 + cap) / cap) ** 2)) : 1, rr = Math.max(0.02, r(t) * e);
    const [fa, fb] = flat ? flat(t) : [1, 1]; for (let j = 0; j < S; j++) { const a = (j / S) * Math.PI * 2, ca = Math.cos(a) * rr * fa, sa = Math.sin(a) * rr * fb; pos.push(P.x + N.x * ca + B.x * sa, P.y + N.y * ca + B.y * sa, P.z + N.z * ca + B.z * sa); }
  }
  for (let i = 0; i < M; i++) for (let j = 0; j < S; j++) { const a = i * S + j, b = i * S + ((j + 1) % S); idx.push(a, b, a + S, b, b + S, a + S); }
  const mid = curve.getPointAt(Math.floor(M / 2) / M);
  return { pos, idx, check: () => { const m = Math.floor(M / 2) * S; return [m, [pos[m * 3] - mid.x, pos[m * 3 + 1] - mid.y, pos[m * 3 + 2] - mid.z]]; } };
}
// a smooth curve through [[t, value], ...] (cubic, no flat steps at the knots)
function cprofG(P, t) {
  if (!(t === t)) return P[0][1];
  if (t <= P[0][0]) return P[0][1]; if (t >= P[P.length - 1][0]) return P[P.length - 1][1];
  let i = 1; while (t > P[i][0]) i++;
  const t0 = P[i - 1][0], h = P[i][0] - t0, f = (t - t0) / h, m = (k) => (k <= 0 ? (P[1][1] - P[0][1]) / (P[1][0] - P[0][0]) : k >= P.length - 1 ? (P[k][1] - P[k - 1][1]) / (P[k][0] - P[k - 1][0]) : (P[k + 1][1] - P[k - 1][1]) / (P[k + 1][0] - P[k - 1][0]));
  const f2 = f * f, f3 = f2 * f; return (2 * f3 - 3 * f2 + 1) * P[i - 1][1] + (f3 - 2 * f2 + f) * h * m(i - 1) + (-2 * f3 + 3 * f2) * P[i][1] + (f3 - f2) * h * m(i);
}
// gun coordinates (x fwd, y right, z up) to the viewmodel's (right, up, back), wound to face out, normals smoothed
export function sculptGeo(key, build) {
  let g = sculptCache.get(key); if (g) return g;
  const { pos, idx, check, shade, nor, done } = build(), v = new Float32Array(pos.length);
  for (let i = 0; i < pos.length; i += 3) { v[i] = pos[i + 1]; v[i + 1] = pos[i + 2]; v[i + 2] = -pos[i]; }
  g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(v, 3)); g.setIndex(idx); g.computeVertexNormals();
  // face out: a vertex's smoothed normal at the middle should point away from the centre line
  const [mi, o] = check(), ov = [o[1], o[2], -o[0]], nrm = g.attributes.normal;
  const d = nrm.getX(mi) * ov[0] + nrm.getY(mi) * ov[1] + nrm.getZ(mi) * ov[2];
  if (d < 0) { for (let k = 0; k < idx.length; k += 3) { const t = idx[k + 1]; idx[k + 1] = idx[k + 2]; idx[k + 2] = t; } g.setIndex(idx); g.computeVertexNormals(); }
  if (nor) { const a = g.attributes.normal.array; for (let i = 0; i < a.length; i += 3) { a[i] = nor[i + 1]; a[i + 1] = nor[i + 2]; a[i + 2] = -nor[i]; } }   // its maker knows the surface better than its faces do
  if (shade) g.setAttribute('aAO', new THREE.BufferAttribute(shade(g.attributes.normal.array, v.length / 3), 1));
  if (done) done(g);
  if (/^g(rip|cap)/.test(key)) g.setAttribute('aEdge', new THREE.BufferAttribute(new Float32Array(v.length / 3).fill(2), 1));   // a grip's grain runs down it, not along the gun
  g.userData.sculpt = key; sculptCache.set(key, g); return g;
}
function buildGunWith(vm, W, tier, PAL, SK = null) {
  const N = W.legendOf || W.name;
  const Accent = tier >= 5 ? C(W.color).lerp(new THREE.Color(0xC0123E), 0.55) : tier >= 4 ? C(W.color).lerp(new THREE.Color(0x2a7480), 0.3) :   /* (NOTES 283) legendary: the gun's colour gone to ruby */ tier >= 3 ? C(W.color).lerp(new THREE.Color(1, 1, 1), 0.1) : C(W.color);
  Accent.metal = ['Energy', 'Wonder'].includes(W.cls) ? 0.5 : 0.4;
  if (SK) { Accent.copy(hex(SK.accent)); Accent.grain = SK.n * 10 + 4; } else if (tier >= 5) Accent.grain = 2;   // (NOTES 283) a legendary's coloured panels are engraved too
  const Trim = SK ? PAL.steelL : tier > 0 ? Object.assign(C(0xF2C43A), { metal: 1 }) : PAL.steelL;
  const TG = tier > 0 ? 0.6 + 0.25 * tier : 0;
  let cur = vm.gun, oy = 0, ox = 0, oz = 0, sfx = ''; vm.adsHide = null;
  // --- kit: every helper takes gun coordinates (x forward, y right, z up); ox/oy/oz move them into the current group ---
  const own = (col) => (SK && col && col.isColor && !(col.grain > 9) ? PAL.steel : col);   // (NOTES 432) a panel painted a colour of its own takes the skin's
  const E = (pts, w, col0, o = {}) => { const col = o.glow ? col0 : own(col0), m = vm.Ext(pts, w, col, Object.assign({ parent: cur }, o, { y: (o.y || 0) + oy })); m.position.y -= oz; m.position.z += ox; return m; };
  const Pt = (kind, x, y, z, sx, sy, sz, col, rot = null, glow = 0) => vm.Part(cur, kind, V(x - ox, y + oy, z - oz), V(sx, sy, sz), !glow && ((kind === 0 && sx * sy * sz > 60) || ([1, 7, 9].includes(kind) && sx * sy * sz > 260)) ? own(col) : col, rot, glow);
  const B = (x, y, z, sx, sy, sz, col, rot = null, glow = 0) => Pt(0, x, y, z, sx, sy, sz, col, rot, glow);
  const T = (x0, x1, d, z, col, y = 0, glow = 0, sides = 1) => Pt(sides, (x0 + x1) / 2, y, z, d, d, Math.abs(x1 - x0), col, R(90, 0, 0), glow);
  const Hol = (x0, x1, d, z, col, y = 0) => T(x0, x1, d, z, col, y, 0, 9);                        // a ring or tube you can see through
  const O = (x0, x1, d, z, col, y = 0) => T(x0, x1, d, z, col, y, 0, 7);                           // octagonal barrel
  const Ty = (x, z, d, w, col, y = 0, glow = 0) => Pt(1, x, y, z, d, d, w, col, R(0, 0, 90), glow);   // axle across the gun
  const Tz = (x, z0, z1, d, col, y = 0, glow = 0) => Pt(1, x, y, (z0 + z1) / 2, d, d, Math.abs(z1 - z0), col, null, glow);   // vertical post
  const Ball = (x, y, z, d, col, glow = 0) => Pt(2, x, y, z, d, d, d, col, null, glow);
  const Cone = (x, z, d, len, col, fwd = true, y = 0, glow = 0) => Pt(3, x, y, z, d, d, len, col, R(fwd ? -90 : 90, 0, 0), glow);
  const Ring = (x, z, d, t, col, glow = 0, y = 0) => Pt(8, x, y, z, t / 0.12, d, d, col, null, glow);  // hoop around the bore
  const mkGroup = (x, y, z) => { const g = new THREE.Group(); g.position.set(y + oy, z - oz, -(x - ox)); g.userData.rest = g.position.clone(); g.userData.piv = [x, y, z]; cur.add(g); vm.parts.push(g); return g; };
  const group = (x, y, z) => mkGroup(x, y, z);
  // Anything built in here is hidden while aiming: lens glass, and whatever would sit in the way of the sight picture.
  const hideAds = (fn) => { if (!vm.adsHide) { const pc = cur, y0 = oy, x0 = ox, z0 = oz; cur = vm.gun; ox = oy = oz = 0; vm.adsHide = mkGroup(0, 0, 0); cur = pc; oy = y0; ox = x0; oz = z0; } into(vm.adsHide, fn); };
  const into = (g, fn) => { const pc = cur, py = oy, px = ox, pz = oz; cur = g; oy = 0; ox = 0; oz = 0; fn(); cur = pc; oy = py; ox = px; oz = pz; };
  // A named moving part, pivoting at (px, py, pz). Inside fn the helpers still take gun coordinates.
  const part = (name, px, py, pz, fn) => { const g = mkGroup(px, py, pz); g.userData.piv = [px, py, pz]; vm.A[name + sfx] = g; const pc = cur, y0 = oy, x0 = ox, z0 = oz; cur = g; ox = px; oy = -py; oz = pz; fn(); cur = pc; oy = y0; ox = x0; oz = z0; return g; };
  // Add to a moving part after it has been built (gun coordinates, as everywhere).
  const on = (name, fn) => { const g = vm.A[name + sfx] || (name === 'pump' ? vm.PumpRoot : null); if (!g || !g.userData.piv) return; const pc = cur, y0 = oy, x0 = ox, z0 = oz; cur = g; ox = g.userData.piv[0]; oy = -g.userData.piv[1]; oz = g.userData.piv[2]; fn(); cur = pc; oy = y0; ox = x0; oz = z0; };
  // --- small parts: the screws, pins, vents, plates and bands that stop a gun looking like three boxes ----------------
  const dk = (c, k = 0.66) => { const d = c.clone().multiplyScalar(k); d.metal = c.metal; d.grain = c.grain; return d; };
  const lt = (c, k = 1.28) => { const d = c.clone().multiplyScalar(k); d.metal = c.metal; d.grain = c.grain; return d; };
  const both = (fn) => { fn(-1); fn(1); };
  const screw = (x, z, w, d = 1.1, col = PAL.steelL) => both((s) => { Ty(x, z, d, 0.3, col, s * (w / 2)); B(x, s * (w / 2 + 0.16), z, d * 0.75, 0.06, 0.16, PAL.black); });   // slotted head on each side
  const pinT = (x, z, w, d = 0.9, col = PAL.steelL) => Ty(x, z, d, w + 0.24, col);                                       // cross pin, showing both sides
  const slotsS = (x0, x1, z, w, n, h = 1.6, len = 0.8, col = PAL.black) => both((s) => { for (let i = 0; i < n; i++) B(x0 + (x1 - x0) * (i + 0.5) / n, s * (w / 2), z, len, 0.14, h, col); });   // vents cut in the sides
  const groove = (x0, x1, z, w, col = PAL.black, h = 0.3) => both((s) => B((x0 + x1) / 2, s * (w / 2), z, x1 - x0, 0.14, h, col));   // a line engraved along the side
  const plate = (pts, w, col, lift = 0.3, o = {}) => E(pts, w + lift * 2, col, Object.assign({ bevel: 0.14 }, o));        // raised panel on both sides
  const rail = (x0, x1, z, w = 2.4, col = PAL.steelD) => { E(rect(x0, z, x1, z + 0.6), w, col, { bevel: 0.1 }); const n = Math.max(1, Math.floor((x1 - x0) / 1.7)); for (let i = 0; i < n; i++) B(x0 + (x1 - x0) * (i + 0.5) / n, 0, z + 0.85, 0.85, w + 0.3, 0.5, col); };   // slotted accessory rail
  const crown = (x, z, d, col = PAL.steelL) => { T(x - 0.5, x + 0.1, d * 1.18, z, col); T(x, x + 0.25, d * 0.55, z, PAL.black); };   // muzzle crown and bore
  const swivel = (x, z, col = PAL.steelL) => { Tz(x, z - 0.5, z + 0.3, 1.1, col); Ring(x, z - 1.35, 1.9, 0.34, col); };            // sling stud and loop
  const rivets = (x0, x1, z, w, n, d = 0.8, col = PAL.steelL) => both((s) => { for (let i = 0; i < n; i++) Ball(x0 + (x1 - x0) * (i + 0.5) / Math.max(1, n), s * (w / 2), z, d, col); });
  // sculpted: a piece of the gun made as one smooth swept body (see sweepSide / sweepPath)
  const sculpt = (key, build, col, glow = 0) => vm.Mesh(cur, sculptGeo(key, build), col, glow > 0 ? Math.min(1.3, glow * 0.45) : 0, new THREE.Vector3(oy, -oz, ox));
  const hose = (pts, d, col) => sculpt('hose' + JSON.stringify([pts, d]), () => sweepPath(pts, () => d / 2), col);   // a pipe, cable or rope through the given points, in one smooth run
  // --- shared furniture ---------------------------------------------------------------------------------------
  // A pistol grip, sculpted: an oval down its rake that swells into the palm at the back, has three finger grooves down
  // the front, flares a little at the bottom and ends in a darker cap.
  const grip = (x, z, col, len = 12, rake = 16, th = 5.6, w = 4.2) => {
    if (cur === vm.gun && !ox && !oy && !oz) (vm.gripSpecs = vm.gripSpecs || []).push({ x, z, len, rake, th, w });   // the hand fits itself to the grip it holds
    const dx = Math.tan(d2r(rake)) * len, X0 = x, Z0 = z + 0.8, X1 = x - dx, Z1 = z - len, K = [x, z, len, rake, th, w].join('/');
    const c = (t) => [X0 + (X1 - X0) * t, Z0 + (Z1 - Z0) * t];
    const sec = (t, a) => {
      const g = t > 0.26 && t < 0.92 ? 0.5 - 0.5 * Math.cos(((t - 0.26) / 0.66) * Math.PI * 2 * 3) : 0, swell = Math.sin(Math.PI * Math.min(1, t * 1.05)), flare = t > 0.88 ? 1 + (0.07 * (t - 0.88)) / 0.12 : 1;
      const tuck = 1 - 0.2 * Math.max(0, 1 - (z - (Z0 + (Z1 - Z0) * t)) / 1.2) * (t < 0.2 ? 1 : 0);   // where it goes up into the frame it tucks in, so it never shows beside a narrow frame
      return [(w / 2) * flare * tuck, (th / 2) * (Math.sin(a) > 0 ? 1 - 0.1 * g : 1 + 0.12 * swell) * flare];   // the sides stay flat at the old width (grip panels and screws sit on them)
    };
    sculpt('grip' + K, () => sweepSide(c, sec, 3, 40, 26), col);
    const L = Math.hypot(X1 - X0, Z1 - Z0), ux = (X1 - X0) / L, uz = (Z1 - Z0) / L;
    sculpt('gcap' + K, () => sweepSide((t) => [X1 + ux * (t * 0.9 - 0.15), Z1 + uz * (t * 0.9 - 0.15)], (t, a) => { const [hy, hp] = sec(1, a); return [hy * 1.04, hp * 1.04]; }, 3, 2, 26), dk(col, 0.7));   // butt cap
  };
  const guard = (x, z, col = PAL.steelD, len = 7.5, h = 5) => {
    if (cur === vm.gun && !ox && !oy && !oz) (vm.trigSpecs = vm.trigSpecs || []).push({ x: x + 3.9, z: z - 1.7, len, h });   // the front of the trigger blade, where the finger rests
    const o = [[x, z], [x + len, z], [x + len, z - h + 1.6], [x + len - 1.6, z - h], [x + 1.2, z - h], [x, z - h + 1.2]];
    const i = [[x + 0.9, z + 0.2], [x + len - 0.9, z + 0.2], [x + len - 0.9, z - h + 1.9], [x + len - 1.9, z - h + 0.9], [x + 1.5, z - h + 0.9], [x + 0.9, z - h + 1.5]];
    E(o, 1.3, col, { holes: [i], bevel: 0.15 });
    E([[x + 2.6, z], [x + 3.8, z], [x + 3.4, z - 3.2], [x + 2.5, z - 2.9]], 0.9, PAL.steelL, { bevel: 0.1 });
  };
  // A shoulder stock, sculpted: narrow and round at the wrist behind the receiver, sweeping back and down into a deep,
  // flat-sided butt with rounded edges; a rubber pad and spacer on the end, a sling swivel underneath.
  let lastStock = null;
  const stock = (x, zTop, col, len = 22, drop = 4, butt = 9.5, w = 4.6, wrist = 5.4) => {
    if (cur === vm.gun && !ox && !oy && !oz) (vm.stockSpecs = vm.stockSpecs || []).push({ x, zTop, len, drop, w, wrist });   // a gun with no pistol grip is held by the stock's wrist
    const K = [x, zTop, len, drop, butt, w, wrist].join('/');
    const top = (u) => cprofG([[0, zTop], [0.38, zTop - 0.8], [1, zTop - drop]], u), bot = (u) => cprofG([[0, zTop - wrist], [0.42, zTop - wrist - 1 - drop * 0.6], [1, zTop - drop - butt]], u);
    const c0 = (u) => [x - len * u, (top(u) + bot(u)) / 2];
    const [ex, ez] = c0(1), [px, pz] = c0(0.97), el = Math.hypot(ex - px, ez - pz), tx = (ex - px) / el, tz = (ez - pz) / el;
    const c = (u) => (u <= 1 ? c0(u) : [ex + tx * (u - 1) * len, ez + tz * (u - 1) * len]);   // carries straight on past the butt for the pad
    const sec = (u, k = 1) => { const uu = Math.min(1, Math.max(0, u)), [x2, z2] = c(Math.min(1.2, uu + 0.01)), [x1, z1] = c(Math.max(0, uu - 0.01)), sl = (z2 - z1) / (x2 - x1 || -1);
      return [(w / 2) * (uu < 0.12 ? 0.88 + uu : 1) * k, ((top(uu) - bot(uu)) / 2 / Math.sqrt(1 + sl * sl)) * k]; };   // flat sides at full width (inlays lie on them), easing in only at the wrist
    sculpt('stk' + K, () => sweepSide(c, (u) => sec(u), 3.4, 40, 28, -0.04, 1), col);
    sculpt('stks' + K, () => sweepSide(c, (u) => sec(1, 1.03), 3.4, 1, 28, 1, 1 + 0.4 / len), PAL.steelD);   // spacer
    sculpt('stkp' + K, () => sweepSide(c, (u) => sec(1, 1.04), 3.4, 2, 28, 1 + 0.4 / len, 1 + 1.9 / len), PAL.rubber);   // recoil pad
    // a plate on the very end, cut to the butt's own outline (a brass butt plate, say)
    lastStock = { plate: (pc, th = 0.8) => sculpt('stkb' + K + th, () => sweepSide(c, (u) => sec(1, 1.05), 3.4, 1, 28, 1 + 1.9 / len, 1 + (1.9 + th) / len), pc) };
    const [bx, bz] = c(1 + 1.9 / len);
    for (const f of [-0.3, 0.3]) { const s = f * (top(1) - bot(1)), sx = bx - tz * s, sz = bz + tx * s; Pt(1, sx - tx * 0.1, 0, sz - tz * 0.1, 0.9, 0.9, 0.3, PAL.steelL, R(90 - Math.atan2(-tz, -tx) / d2r(1), 0, 0)); }   // pad screws, square on the slanted end
    swivel(x - len * 0.72, bot(0.72) + 0.3);
    E([[x + 0.3, zTop + 0.1], [x + 0.3, zTop - wrist - 0.1], [x - 0.7, zTop - wrist - 0.1], [x - 0.7, zTop + 0.1]], w + 0.5, PAL.steelD, { bevel: 0.15 });   // steel collar where it meets the receiver
  };
  const wireStock = (x, z, col = PAL.steelD, len = 18, h = 8) => {
    E([[x, z + 1], [x, z - 1], [x - len, z - 1], [x - len, z - h], [x - len - 1.8, z - h], [x - len - 1.8, z + 2.4], [x - len, z + 2.4], [x - len, z + 1]], 1.6, col, { bevel: 0.3 });
  };
  const post = (x, z, h = 2, col = Trim) => E([[x - 0.7, z], [x + 0.7, z], [x + 0.35, z + h], [x - 0.35, z + h]], 0.9, col, { bevel: 0.1, glow: TG });
  const notch = (x, z, w = 3.6, col = PAL.steelD) => { B(x, -w / 2 + 0.5, z + 0.45, 1, 0.8, 0.9, col); B(x, w / 2 - 0.5, z + 0.45, 1, 0.8, 0.9, col); };
  // A telescopic sight. The eyepiece is an open ring: aiming puts the eye behind it, and the rest of the tube (and its
  // glass) drops out of the picture so you look straight through.
  const scope = (x0, x1, z, d, col = PAL.steelD, lens = C(0x6ad0ff), zoom = 0.6) => {
    Hol(x0 - 1.5, x0 + 2.5, d * 1.3, z, col); Ring(x0 + 0.4, z, d * 1.34, 0.3, PAL.steelL); Ring(x0 - 1.45, z, d * 1.09, 0.2, PAL.steelL);   // eyepiece, with a bright rim round the opening
    hideAds(() => {
      T(x0 + 2.5, x1, d, z, col); T(x1 - 4, x1 + 1, d * 1.42, z, col);
      T(x0 - 1.2, x0 - 0.9, d * 1.03, z, C(0x1c2a38)); T(x1 + 0.9, x1 + 1.2, d * 1.15, z, lens, 0, 0.6);
      const m = (x0 + x1) / 2; Tz(m, z + d * 0.4, z + d * 0.95, d * 0.5, PAL.steelL); Ty(m + 0.5, z, d * 0.5, d * 1.5, PAL.steelL);
      Tz(m, z + d * 0.95, z + d * 1.08, d * 0.62, PAL.steelD); Ring(x1 - 1.4, z, d * 1.46, 0.3, PAL.steelL); Ring(m - d, z, d * 1.06, 0.3, PAL.steelL); Ring(m + d + 0.5, z, d * 1.06, 0.3, PAL.steelL);   // turret cap, bell and tube rings
      for (const x of [x0 + (x1 - x0) * 0.28, x0 + (x1 - x0) * 0.72]) both((s) => Ty(x, z - d * 0.5 - 1.6, 0.7, 0.3, PAL.steelL, s * 1.25));   // ring screws
      for (const x of [x0 + (x1 - x0) * 0.28, x0 + (x1 - x0) * 0.72]) E([[x - 1.2, z - d * 0.2], [x + 1.2, z - d * 0.2], [x + 1.5, z - d * 0.5 - 2.6], [x - 1.5, z - d * 0.5 - 2.6]], 2.4, PAL.steelD, { bevel: 0.2 });
    });
    Optic = { x: x0 - 1.5, y: 0, z, r: d * 0.65 * 0.8, ret: 'cross', col: lens.getHex(), zoom };
  };
  // (NOTES 565) what a magazine shows at its top when it is in the hand: two rounds between its lips, the upper one a little to one side. x: their middle, z: the top of the box
  const feed = (x, z, L = 4.6, w = 2.6, d = 1.25) => { for (const [y, dz] of [[0.32, 0.5], [-0.32, -0.35]]) { T(x - L / 2, x + L * 0.2, d, z + dz, PAL.brass, y); T(x - L / 2 - 0.12, x - L / 2 + 0.16, d * 1.08, z + dz, dk(PAL.brass, 0.7), y); Cone(x + L * 0.2 + L * 0.15, z + dz, d * 0.92, L * 0.3, C(0xB8703A), true, y); } for (const s of [-1, 1]) B(x - L * 0.12, s * w * 0.46, z + 0.2, L * 0.74, 0.32, 0.95, PAL.steel); };
  const banana = (x, z, len, w, col = PAL.steelD, curve = 14, th = 4.6) => {
    const n = 5, f = [], b = [];
    for (let i = 0; i <= n; i++) { const t = i / n, a = d2r(-90 + curve * t - 6); const px = x + Math.cos(a) * len * t + t * t * curve * 0.12, pz = z + Math.sin(a) * len * t; f.push([px + th / 2, pz]); b.unshift([px - th / 2, pz]); }
    E(f.concat(b), w, col, { bevel: 0.35 });
    for (const t of [0.3, 0.55, 0.8]) { const a = d2r(-90 + curve * t - 6), px = x + Math.cos(a) * len * t + t * t * curve * 0.12, pz = z + Math.sin(a) * len * t; both((s) => B(px, s * (w / 2), pz, th * 0.8, 0.14, 0.4, dk(col, 0.6))); }   // stamped ribs
  };
  const flutes = (x0, x1, z, d, n, col) => { for (let i = 0; i < n; i++) { const a = d2r(i * 360 / n + 30); T(x0, x1, d * 0.3, z + Math.sin(a) * d * 0.43, col, Math.cos(a) * d * 0.43); } };
  const fins = (x0, x1, z, d, n, col) => { for (let i = 0; i < n; i++) { const x = x0 + (x1 - x0) * (i + 0.5) / n; T(x - 0.5, x + 0.5, d, z, col); } };

  let Sight = 10, Muzzle = V(30, 0, 7), Eject = V(4, 3, 7), Support = V(16, 0, 1), Optic = null;
  let twoHandPistol = false;

  // --- revolver / pistol bodies (reused for twin pistols and distinct per gun through their parameters) ---------------
  const revolver = (o) => {
    const { bl, bd, cd, gripCol, frame, oct } = o;
    E([[-6, 3.2], [-6.5, 8.6], [-3, 9.6], [9, 9.6], [9, 4.6], [6.5, 2.6], [1, 2.4]], 3.2, frame, { bevel: 0.5, holes: [rect(0.6, 4.2 - cd * 0.08, 7.4, 9.0)] });
    E([[-0.4, 3.6], [0.5, 3.6], [0.5, 8.9], [-0.4, 8.9]], Math.min(cd * 0.8, 5.8), frame, { bevel: 0.6 });   // recoil shield behind the cylinder
    vm.CylPart = part('cyl', 4, 0, 6.6, () => {
      T(0.7, 7.3, cd, 6.6, PAL.steelL); T(0.5, 0.75, cd * 0.92, 6.6, PAL.steel);
      for (let i = 0; i < 6; i++) { const a = d2r(i * 60), c = Math.cos(a) * cd, s = Math.sin(a) * cd;
        T(2.4, 7.4, cd * 0.2, 6.6 + s * 0.44, PAL.steel, c * 0.44);                                  // flutes
        T(0.42, 0.6, cd * 0.2, 6.6 + Math.sin(a + 0.52) * cd * 0.31, PAL.black, Math.cos(a + 0.52) * cd * 0.31);    // empty chambers
      }
      part('rims', 4, 0, 6.6, () => { for (let i = 0; i < 6; i++) { const a = d2r(i * 60) + 0.52; T(0.3, 0.66, cd * 0.24, 6.6 + Math.sin(a) * cd * 0.31, PAL.brass, Math.cos(a) * cd * 0.31); } });   // cartridge rims, seen from behind
    });
    vm.SpinPart = null;
    (oct ? O : T)(9, 9 + bl, bd, 7.4, frame);
    T(9 + bl - 0.3, 9 + bl + 0.25, bd * 0.6, 7.4, PAL.black);                                   // bore
    E(rect(9, 8.6, 9 + bl - 1, 9.5), 1.2, PAL.steelD, { bevel: 0.15 });                         // top rib
    T(9, 9 + bl * 0.6, 1.3, 4.9, PAL.steelL);                                                  // ejector rod
    E([[9, 4.4], [9, 6], [12, 6], [13, 4.4]], 1.6, frame, { bevel: 0.2 });
    post(9 + bl - 1.6, 9.5, 1.8, PAL.brass);
    part('hammer', -5.4, 0, 8.2, () => { E([[-5.8, 7.8], [-7.6, 9.8], [-7.4, 10.8], [-6.4, 10.7], [-4.6, 9.2]], 0.9, PAL.steelD, { bevel: 0.2 }); B(-7.3, 0, 10.6, 1, 1.7, 0.4, PAL.steel); });   // spur hammer
    notch(-3.4, 9.4, 3.2);
    grip(-2.6, 3.4, gripCol, 12.5, o.rake || 22, 6, 4.4);
    for (const s of [-1, 1]) Ty(-4.4, -2.2, 1.5, 0.3, PAL.brass, s * 2.3);                      // grip screws
    guard(1.2, 2.8, o.guardCol || PAL.steelD, 7, 4.6);
    vm.MagRoot = part('mag', 4, 0, 6.6, () => {   // speedloader: a knob and a disc holding six rounds
      T(-1.4, 0.2, cd * 0.62, 6.6, PAL.steelD); T(-2.2, -1.4, cd * 0.3, 6.6, PAL.steelL);
      part('loaderRounds', 4, 0, 6.6, () => { for (let i = 0; i < 6; i++) { const a = d2r(i * 60) + 0.52; const y = Math.cos(a) * cd * 0.31, z = 6.6 + Math.sin(a) * cd * 0.31; T(0.2, 3.1, cd * 0.2, z, PAL.brass, y); T(3.1, 3.5, cd * 0.175, z, C(0x9A5A30), y); Cone(4.1, z, cd * 0.175, 1.3, C(0xB8703A), true, y); } });
    });
    // -- detail: side plate and screws, bolt notches, backstrap, butt cap and lanyard ring, ejector housing, sight ramp
    plate([[-4.4, 4.2], [-4.6, 8], [-1.6, 8.7], [0, 8.7], [0, 4.4], [-1.2, 3.4]], 3.2, dk(frame, 0.84), 0.22);
    screw(-3.3, 5.2, 3.7, 0.95); screw(-1.1, 7.7, 3.7, 0.8); screw(7.8, 3.7, 3.3, 0.8);
    on('cyl', () => { for (let i = 0; i < 6; i++) { const a = d2r(i * 60 + 30); B(1.7, Math.cos(a) * cd * 0.49, 6.6 + Math.sin(a) * cd * 0.49, 1, 0.5, 0.5, PAL.steelD, R(0, 0, i * 60 + 30 - 90)); } Ring(7.1, 6.6, cd * 1.01, 0.25, PAL.steelD); });
    E([[-5.9, 3.4], [-5.2, 3.4], [-5.2 - Math.tan(d2r(o.rake || 22)) * 11.2, -7.8], [-5.9 - Math.tan(d2r(o.rake || 22)) * 11.2, -7.8]], 2.2, frame, { bevel: 0.12 });   // backstrap
    Ty(-2.6 - Math.tan(d2r(o.rake || 22)) * 12.5, -10.2, 1.7, 0.45, PAL.steelL);                                                  // lanyard ring
    E([[9, 3.9], [9 + bl * 0.62, 3.9], [9 + bl * 0.62 + 0.8, 4.9], [9 + bl * 0.62, 5.9], [9, 5.9]], 2, frame, { bevel: 0.3 }); Ball(9 + bl * 0.62 + 0.6, 0, 4.9, 1.5, PAL.steelL);   // ejector housing and rod head
    E([[9 + bl - 4.4, 9.4], [9 + bl - 0.6, 9.4], [9 + bl - 0.9, 10], [9 + bl - 3.2, 10]], 1.3, PAL.steelD, { bevel: 0.1 });       // sight ramp
    groove(10.5, 9 + bl - 5, 7.4, bd + 0.02, PAL.steelD, 0.22);                                                                // maker's line down the barrel
    crown(9 + bl + 0.1, 7.4, bd * 0.92, frame);
    E([[-0.2, 9.5], [8.4, 9.5], [8, 10], [0.2, 10]], 1.5, dk(frame, 0.8), { bevel: 0.1 });                                        // sighting groove along the top strap
    Muzzle = V(9 + bl + 0.5, 0, 7.4); Sight = 11; Eject = V(4, 3, 7);
  };
  const autoPistol = (o) => {
    const { len, slide, frame, gripCol } = o;
    T(1, len + 0.9, 2.2, 7.6, PAL.steelL); T(len + 0.7, len + 1, 1.3, 7.6, PAL.black);                    // barrel: bright where the slide uncovers it
    part('slide', 0, 0, 7.4, () => {
      E([[-5, 5.4], [-5, 9.2], [-3.6, 9.8], [len - 1, 9.8], [len, 9], [len, 5.4]], 3.6, slide, { bevel: 0.55, holes: [rect(2, 8.3, 7, 9.5)] });
      for (let i = 0; i < 5; i++) B(-3.8 + i * 0.9, 0, 7.6, 0.35, 3.8, 3, PAL.steelD);                     // serrations
      B(4.5, 1.75, 8, 5, 0.25, 1.8, PAL.black);                                                           // ejection port
      post(len - 1.6, 9.8, 1.5); notch(-3.8, 9.7, 3.4);
      for (const s of [-1, 1]) Ball(-3.8, s * 1.2, 10.3, 0.7, C(0xfff2c0), 1.6);                            // night-sight dots
    });
    part('hammer', -4.6, 0, 8, () => E([[-4.8, 7.4], [-6.6, 8.8], [-6.2, 9.8], [-4.6, 9]], 1, PAL.steelD, { bevel: 0.2 }));
    E([[-4.6, 3], [-4.6, 5.4], [len - 0.6, 5.4], [len - 0.6, 3.8], [8, 3.2], [7, 2]], 3.2, frame, { bevel: 0.4 });
    B(3, 1.75, 4.6, 3.2, 0.3, 0.7, PAL.steelL); Ball(0.4, 1.8, 3.6, 1, PAL.steelL);                         // slide stop, mag release
    grip(-1.4, 3.2, gripCol, 12, 14, 5.8, 4);
    guard(1.6, 3, frame, 6.6, 4.4);
    // -- detail: front serrations, a lightening cut, extractor, safety, takedown lever, beavertail, rail, grip screws
    on('slide', () => {
      for (let i = 0; i < 3; i++) B(len - 4.4 + i * 0.9, 0, 7.6, 0.35, 3.8, 2.6, PAL.steelD);
      groove(-2.6, len - 5.4, 6.1, 3.62, dk(slide, 0.6), 0.26);
      B(2.2, 1.82, 9.1, 2.2, 0.14, 0.4, PAL.steelL);
      E([[len - 3.4, 9.8], [len - 0.6, 9.8], [len - 0.9, 10.2], [len - 2.6, 10.2]], 1.2, PAL.steelD, { bevel: 0.08 });
    });
    both((s) => { B(-3.5, s * 1.72, 5.3, 2.4, 0.3, 0.8, PAL.steelL); Ball(-2.5, s * 1.9, 5.3, 0.8, PAL.steelL); });           // ambi safety
    Ty(6.2, 4.7, 1, 3.5, PAL.steelL); B(7.4, 1.7, 4.7, 1.6, 0.22, 0.5, PAL.steelL);                                              // takedown pin and lever
    E([[-4.6, 5.4], [-6.6, 5.9], [-6.8, 5.1], [-4.6, 3.6]], 2.6, frame, { bevel: 0.3 });                                         // beavertail
    for (let i = 0; i < 3; i++) B(len - 3.6 + i * 1.1, 0, 3.6, 0.6, 3.3, 0.5, dk(frame, 0.7));                                  // light rail
    screw(-2.2, 0.4, 4.1, 0.8); screw(-3.9, -5.6, 4.1, 0.8);
    plate([[-0.2, 2.2], [-3.8, 2.2], [-6.2, -7], [-2.8, -7]], 4, dk(gripCol, 0.84), 0.16);                                       // grip panel
    Muzzle = V(len + 1, 0, 7.6); Sight = 11; Eject = V(4, 3, 8.5);
  };
  const pistolMag = (len = 4, col = PAL.steelD) => { vm.MagRoot = part('mag', -2.4, 0, -6.4, () => { E([[-0.8, -5.4], [-5, -5.4], [-5.8, -6.4 - len + 1.5], [-1.4, -6.4 - len + 1.5]], 3, col, { bevel: 0.3 }); E([[-0.4, 1.6], [-3.4, 1.6], [-4.6, -5.4], [-1, -5.4]], 2.6, col, { bevel: 0.2 }); feed(-1.8, 1.6, 2.8, 2.5, 1.1); }); };

  switch (N) {
    // ============================================================ PISTOLS
    case 'Tin Star': {
      revolver({ bl: 13, bd: 3, cd: 7, gripCol: PAL.wood, frame: PAL.steelL, oct: true });
      for (const s of [-1, 1]) E(star(-5.6, -3.2, 1.9), 0.4, PAL.brass, { y: s * 2.3, bevel: 0.05 });
      Support = V(-1, -4.5, -4); twoHandPistol = true;
      break;
    }
    case 'Saloon Six': {
      revolver({ bl: 22, bd: 3.6, cd: 8.6, gripCol: PAL.woodD, frame: PAL.steel, guardCol: PAL.brass, rake: 30 });
      E(rect(9, 3.6, 24, 5.6), 2.2, PAL.steel, { bevel: 0.4 });                                 // heavy under-lug
      B(18, 0, 9.8, 12, 1.6, 0.5, Accent);
      for (let i = 0; i < 3; i++) B(12 + i * 3.4, 0, 9.9, 1.8, 1, 0.5, PAL.black);                    // vented rib
      Support = V(-1, -4.5, -4); twoHandPistol = true;
      break;
    }
    case 'Copperhead': {
      autoPistol({ len: 15, slide: PAL.steelD, frame: Accent, gripCol: PAL.black });
      T(15, 21, 3.4, 7.6, PAL.steelD); for (let i = 0; i < 3; i++) for (const a of [0, 90, 180, 270]) Ball(16.4 + i * 1.7, Math.cos(d2r(a)) * 1.6, 7.6 + Math.sin(d2r(a)) * 1.6, 0.9, PAL.black);
      E([[9, 3.2], [12, 3.2], [11.4, -3.6], [9.4, -3.6]], 2.6, PAL.black, { bevel: 0.6, round: true, soft: 1.2 });         // fore grip
      E([[-5, 8.4], [-5, 6.6], [-9.6, 6.6], [-9.6, 1.2], [-11.2, 1.2], [-11.2, 8.4]], 1.6, PAL.steelD, { bevel: 0.3 });   // the wire stock, pushed in: it is fired from the hands, and an open stock stopped in front of the face (NOTES 177)
      vm.MagRoot = part('mag', -2.4, 0, -6.4, () => { E([[-0.4, 1.6], [-3.4, 1.6], [-7.6, -17.4], [-3.2, -17.4]], 3, PAL.steelD, { bevel: 0.3 }); for (let i = 0; i < 4; i++) B(-4.6 - i * 0.55, 1.55, -8 - i * 2.4, 1.6, 0.2, 1.2, C(0xC8743A), null, 0.4); E([[-7.9, -17.2], [-3.1, -17.2], [-3.4, -18.3], [-8.1, -18.3]], 3.5, PAL.black, { bevel: 0.25 }); feed(-1.7, 1.5, 3.1, 2.9, 1.15); });   // long stick, copper rounds showing through the witness holes
      Muzzle = V(21.5, 0, 7.6); Support = V(10.4, 0, -1);
      break;
    }
    case 'Sidewinders': {
      const one = () => {
        autoPistol({ len: 16, slide: PAL.steelL, frame: PAL.steel, gripCol: Accent });
        for (const s of [-1, 1]) { Ball(-2.6, s * 2.1, 0, 0.9, PAL.bone); Ball(-4.2, s * 2.1, -5.4, 0.9, PAL.bone); }
      };
      one(); pistolMag(4); const m1 = vm.MagRoot;
      const g2 = group(2, -15, 0); sfx = '2'; into(g2, () => { one(); pistolMag(4); }); sfx = ''; vm.MagRoot = m1;
      vm.A.twin = g2;
      Support = V(1, -15, -4);
      break;
    }
    // ============================================================ SMGs
    case 'Back-Alley': {
      T(-8, 22, 5.4, 7, PAL.steel);                                                             // tube receiver
      T(22, 33, 4.4, 7, PAL.steelD); for (let i = 0; i < 4; i++) for (const a of [45, 135, 225, 315]) Ball(24 + i * 2.4, Math.cos(d2r(a)) * 2.1, 7 + Math.sin(d2r(a)) * 2.1, 1.1, PAL.black);
      T(33, 36, 2.4, 7, PAL.steelD);
      B(6, -2.6, 7.6, 9, 0.5, 1.6, PAL.black); part('charge', 9, -3.2, 7.6, () => { Ball(9, -3.9, 7.6, 2, PAL.steelL); B(9, -3, 7.6, 1, 1.4, 1, PAL.steelL); });   // bolt slot + handle (open bolt: it runs with every shot)
      for (let i = 0; i < 3; i++) Ring(-5 + i * 3, 7, 5.9, 0.5, PAL.steelD);                       // weld seams on the tube
      E([[-3, 1.6], [-3, 4.6], [8, 4.6], [8, 3], [5, 1.6]], 3, PAL.steel, { bevel: 0.4 });
      grip(-0.6, 2, Accent, 11, 12, 5, 3.6); guard(1.4, 2, PAL.steelD, 6, 4);
      wireStock(-8, 7, PAL.steelD, 16, 9);
      vm.MagRoot = group(14, -2.4, 7); into(vm.MagRoot, () => { B(0, -7, 0, 4, 13, 2.4, PAL.steelD); B(0, -1.6, 0, 5, 3, 3.4, PAL.steel); });   // side magazine
      post(31, 9.2, 2); notch(-6, 9.4, 3);
      Muzzle = V(36.5, 0, 7); Support = V(15, -6, 5); Sight = 11.6;
      break;
    }
    case "Hornet's Nest": {
      E([[-7, 3.4], [-7, 10], [16, 10], [16, 3.4]], 4.6, PAL.steel, { bevel: 0.6 });               // receiver
      T(16, 30, 3, 7.2, PAL.steelD); fins(17, 26, 7.2, 4.8, 7, PAL.steel);
      T(30, 34, 4.4, 7.2, PAL.steelD); B(32, 0, 9.6, 3, 0.8, 0.8, PAL.black);                      // compensator
      for (let i = 0; i < 4; i++) B(-4 + i * 5, 0, 10.2, 2.4, 4.8, 0.5, i % 2 ? PAL.black : Accent, null, i % 2 ? 0 : 0.25);   // hornet stripes
      part('charge', 4, -2.6, 8.6, () => { Ball(4, -3.4, 8.6, 2, PAL.steelL); B(4, -2.6, 8.6, 1, 1.4, 1, PAL.steelL); }); B(4, -2.35, 8.6, 8, 0.3, 1.4, PAL.black);
      stock(-7, 9.4, PAL.wood, 20, 5, 9, 4.2);
      grip(-2, 3.6, PAL.wood, 11, 16, 5.4, 4); guard(0.6, 3.4, PAL.steelD, 6.6, 4.4);
      E([[20, 4.6], [24, 4.6], [23.4, -4], [20.6, -4]], 3.4, PAL.wood, { bevel: 0.9, round: true, soft: 1.2 });            // vertical fore grip
      vm.MagRoot = group(11, 0, 3); into(vm.MagRoot, () => { Ty(0, -5.4, 13, 4.2, PAL.steelD); Ty(0, -5.4, 5, 4.6, Accent, 0, 0.3); Ty(0, -5.4, 14, 1, PAL.steel); });   // drum
      post(29, 8.8, 2.2); notch(-5, 10, 3.6);
      Muzzle = V(34.5, 0, 7.2); Support = V(22, 0, -1); Sight = 12.2;
      break;
    }
    case 'Rustler': {
      E([[-6, 3.6], [-6, 9.4], [-3, 10.4], [14, 10.4], [18, 8.6], [18, 3.6]], 4.2, Accent, { bevel: 0.6 });
      E(rect(-4, 10.4, 12, 11.2), 2, PAL.steelD, { bevel: 0.2 });
      part('charge', 10, -2.2, 8.8, () => { B(10, -2.5, 8.8, 2.6, 1, 1.1, PAL.steelL); }); B(10, -2.15, 8.8, 7, 0.25, 1.3, PAL.black);   // the cocking handle runs in a slot up front, over the handguard
      T(18, 20, 3, 7, PAL.steelD); T(20, 36, 4.6, 7, PAL.black); T(35.6, 36.2, 3, 7, PAL.steelD);   // suppressor
      for (const s of [-1, 1]) { E([[2.6, 5.4], [7.4, 7.6], [5.8, 5.4], [7.4, 3.4]], 0.3, PAL.bone, { y: s * 2.2, bevel: 0.04, glow: 0.3 }); }
      E([[18, 3.2], [18, 5.4], [8, 5.4], [8, 3.2]], 4.8, PAL.black, { bevel: 0.8 });                // handguard
      grip(-1.6, 3.8, PAL.black, 11, 14, 5.2, 3.8); guard(1, 3.6, PAL.steelD, 6, 4.2);
      wireStock(-6, 8, PAL.steelD, 15, 8);
      vm.MagRoot = group(8.4, 0, 3.4); into(vm.MagRoot, () => { banana(0, 0, 13, 2.8, PAL.steelD, 22, 4); feed(0, 0.2, 3.6, 2.7, 1.15); });
      Ring(13, 11.6, 3.4, 0.5, PAL.steelD); post(13, 10.4, 1.6, Trim); notch(-4, 11.2, 3.4);
      Muzzle = V(36.6, 0, 7); Support = V(14, 0, 1); Sight = 12.6;
      break;
    }
    // ============================================================ RIFLES
    case 'Quarter Horse': {
      E([[-7, 4], [-7, 9.6], [-4, 10.2], [10, 10.2], [10, 4]], 3.8, PAL.steel, { bevel: 0.5 });      // receiver
      stock(-7, 9.6, PAL.wood, 24, 5, 10, 4.4, 5.6);
      E([[10, 3.8], [10, 6.2], [28, 6.2], [28, 4.4]], 4.4, PAL.wood, { bevel: 1 });                  // forend
      O(10, 48, 2.8, 8, PAL.steelD); T(10, 44, 2.2, 5.2, PAL.steel); Ring(28.5, 6.8, 5.6, 0.9, PAL.brass); Ring(43, 6.8, 5.4, 0.8, PAL.steelD);
      part('lever', 5, 0, 3.6, () => E([[-3, 4], [5, 4], [5, 3], [1, 2.8], [-1, -1.4], [-6.4, -3.6], [-9.4, -1], [-6, 2.6], [-4, 2.6]], 1.6, PAL.steelL, { bevel: 0.25, holes: [[[-5.6, 1.6], [-2, 1.6], [-2.4, -1], [-6.2, -2.4], [-8, -0.9]]] }));   // lever loop
      part('hammer', -6.6, 0, 9.6, () => E([[-7.2, 9.6], [-8.8, 11.2], [-8.3, 11.9], [-7.3, 11.6], [-5.8, 10.3]], 1, PAL.steelD, { bevel: 0.2 }));
      for (const s of [-1, 1]) { Ty(-1, 7, 1.6, 0.3, PAL.brass, s * 1.95); Ty(6, 6, 1.2, 0.3, PAL.brass, s * 1.95); }   // receiver screws
      E(rect(13, 4.1, 26, 4.5), 4.7, PAL.woodD, { bevel: 0.1 });
      B(2, 2.1, 8.4, 5, 0.3, 1.8, PAL.black);
      post(46.4, 9.4, 2); notch(8, 10, 3.2);
      vm.MagRoot = group(3, 0, 7.4); into(vm.MagRoot, () => { T(-3.2, 2.2, 2.3, 0, PAL.brass); T(-3.7, -3.2, 2.7, 0, PAL.brass); T(-3.0, -2.7, 2.36, 0, dk(PAL.brass, 0.6)); Cone(3.7, 0, 2, 3, C(0xB8703A)); });   // (NOTES 540: it was as thin as a pencil and could not be seen in the hand)
      Muzzle = V(48.6, 0, 8); Support = V(22, 0, 2); Sight = 12;
      break;
    }
    case 'Lawman AR': {
      E([[-7, 4], [-7, 10], [14, 10], [14, 5], [10, 4]], 4.2, PAL.steel, { bevel: 0.5 });            // stamped receiver
      E([[-4, 10], [12, 10], [11, 11], [-3, 11]], 3, PAL.steelD, { bevel: 0.3 });                    // top cover
      stock(-7, 9.4, Accent, 21, 4, 9.6, 4.2);
      E([[14, 4.6], [14, 9.4], [30, 9], [30, 5]], 4.6, Accent, { bevel: 0.9 });                      // handguard
      for (let i = 0; i < 4; i++) B(17 + i * 3.4, 0, 7.2, 1.6, 4.9, 1, PAL.steelD);
      T(30, 46, 2.4, 7.4, PAL.steelD); T(30, 40, 1.8, 9.6, PAL.steelD); E([[39, 7.6], [41, 7.6], [40.6, 12.4], [39.4, 12.4]], 1.4, PAL.steelD, { bevel: 0.2 });  // gas tube + front sight tower
      T(46, 49, 3.2, 7.4, PAL.steelD);
      grip(-2, 4.2, Accent, 11.4, 16, 5.2, 3.8); guard(0.6, 4, PAL.steelD, 6.6, 4.4);
      E(rect(3.4, 11, 8.6, 12.3), 3.2, PAL.steelD, { bevel: 0.3 });                                                  // holo sight: base,
      both((s) => B(7, s * 1.9, 13.7, 1, 0.36, 2.8, PAL.steelD)); B(7, 0, 15.25, 1, 4.16, 0.36, PAL.steelD);           // and an open window to aim through
      hideAds(() => { B(7, 0, 13.7, 0.16, 3.5, 2.8, C(0x24384a)); B(6.86, 0, 13.7, 0.1, 0.5, 0.5, C(0xFF3A2A), null, 2.4); });   // glass and dot
      Optic = { x: 6.5, y: 0, z: 13.7, r: 1.38, ang: 0.135, ret: 'dot', col: 0xFF3A2A };
      B(4, -2.3, 8.6, 9, 0.3, 1.6, PAL.black); part('charge', 8, -2.4, 8.6, () => { Ball(8, -3.2, 8.6, 1.8, PAL.steelL); B(8, -2.6, 8.6, 1, 1.2, 0.9, PAL.steelL); });
      B(-2, 2.2, 6.4, 1.6, 0.4, 0.8, PAL.red); for (let i = 0; i < 2; i++) Ty(-4 + i * 14, 5.4, 1.1, 4.5, PAL.steelL);   // selector, takedown pins
      vm.MagRoot = group(10, 0, 4.4); into(vm.MagRoot, () => banana(0, 0, 14, 3, PAL.steelD, 30, 5));
      Muzzle = V(49.5, 0, 7.4); Support = V(22, 0, 3); Sight = 12.6;
      break;
    }
    case 'Long Rider': {
      E([[-7, 4.4], [-7, 10], [16, 10], [16, 4.4]], 4.2, PAL.steelD, { bevel: 0.5 });
      E(rect(-6, 10, 15, 10.8), 3, PAL.steel, { bevel: 0.2 });
      stock(-7, 9.6, Accent, 23, 3, 9.4, 4.2, 6);
      E([[16, 5], [16, 9.6], [33, 9.2], [33, 5.4]], 4.4, Accent, { bevel: 1.2 });
      for (let i = 0; i < 5; i++) Ty(19 + i * 3, 7.3, 1.5, 4.6, PAL.black);
      T(33, 54, 2.6, 7.4, PAL.steelD); T(54, 59, 3.8, 7.4, PAL.steel); for (let i = 0; i < 3; i++) B(55.2 + i * 1.4, 0, 7.4, 0.6, 4, 1.2, PAL.black);  // muzzle brake
      E([[42, 7.6], [44, 7.6], [43.6, 10.2], [42.4, 10.2]], 1.4, PAL.steelD, { bevel: 0.2 });
      T(37, 40.4, 3.4, 7.4, PAL.steelD); B(38.7, 0, 5.4, 2.8, 4.4, 2, PAL.steelD); both((s) => Ty(38.7, 5.4, 1.2, 0.4, PAL.steelL, s * 2.3));   // bipod clamp and hinge
      E([[38, 5], [39.4, 5], [36, -3], [35, -3]], 1, PAL.steelD, { y: 1.6, bevel: 0.2 }); E([[38, 5], [39.4, 5], [36, -3], [35, -3]], 1, PAL.steelD, { y: -1.6, bevel: 0.2 });  // folded bipod
      grip(-2, 4.6, PAL.black, 11.4, 14, 5.2, 3.8); guard(0.6, 4.4, PAL.steelD, 6.6, 4.4);
      scope(-1, 13, 13.2, 3);
      part('charge', 6, -2.3, 8.4, () => { Ball(6, -3.2, 8.4, 1.8, PAL.steelL); B(6, -2.5, 8.4, 1, 1.2, 0.9, PAL.steelL); }); B(4, -2.2, 8.4, 9, 0.3, 1.4, PAL.black);
      vm.MagRoot = group(10, 0, 4.6); into(vm.MagRoot, () => { E([[2.6, 0.4], [-2.6, 0.4], [-3.4, -11], [1.8, -11]], 3.2, PAL.steel, { bevel: 0.35 }); E([[2.1, -10.7], [-3.7, -10.7], [-3.8, -11.8], [2, -11.8]], 3.6, PAL.black, { bevel: 0.25 }); feed(0, 0.5, 4.9, 3, 1.3); });
      Muzzle = V(59.5, 0, 7.4); Support = V(24, 0, 3); Sight = 13.4;
      break;
    }
    case 'Lawman': {
      const gold = PAL.steel, goldD = PAL.steelD;   // a plain working rifle now (NOTES 168): blued steel and walnut
      E([[-7, 4.4], [-7, 9.6], [14, 9.6], [14, 4.4]], 4.2, gold, { bevel: 0.5 });
      E([[-5, 9.6], [-5, 12.6], [9, 12.6], [11, 9.6]], 1.6, goldD, { bevel: 0.3, holes: [[[-3.6, 10.2], [-3.6, 11.6], [8, 11.6], [9, 10.2]]] });   // carry handle
      E([[-7, 9.4], [-7, 5], [-24, 2.4], [-26, 2.6], [-26, 10], [-24, 10.2]], 4, PAL.wood, { bevel: 0.9, round: true, soft: 1.2 });   // walnut stock
      T(14, 32, 5.4, 7.2, PAL.wood); for (let i = 0; i < 6; i++) Ring(16.4 + i * 2.6, 7.2, 5.9, 0.5, goldD);
      T(32, 46, 2.4, 7.2, gold); E([[36, 7.6], [38, 7.6], [37.6, 12.6], [36.4, 12.6]], 1.4, goldD, { bevel: 0.2 }); T(46, 50, 3.4, 7.2, goldD);
      grip(-2, 4.6, PAL.woodD, 11.4, 16, 5.2, 3.8); guard(0.6, 4.4, goldD, 6.6, 4.4);
      for (const s of [-1, 1]) { Ty(4, 7, 3.6, 0.3, PAL.brass, s * 2.2); E(star(4, 7, 2), 0.2, PAL.steelD, { y: s * 2.4, bevel: 0.03 }); }   // lawman's star on a brass disc
      part('charge', 8, -2.3, 8.4, () => { Ball(8, -3.2, 8.4, 1.8, PAL.steelL); B(8, -2.5, 8.4, 1, 1.2, 0.9, goldD); }); B(5, -2.2, 8.4, 8, 0.3, 1.4, PAL.black);
      vm.MagRoot = group(9, 0, 4.4); into(vm.MagRoot, () => { banana(0, 0, 12, 3, goldD, 16, 5); feed(0, 0.2, 4.6, 2.9, 1.25); });
      Muzzle = V(50.5, 0, 7.2); Support = V(22, 0, 3.4); Sight = 12.6;
      break;
    }
    // ============================================================ SHOTGUNS
    case 'Sawbuck': {
      E([[-6, 4], [-6, 10], [-2, 10.8], [8, 10.8], [8, 4]], 5.6, PAL.steel, { bevel: 0.7 });
      E(rect(7.6, 5.4, 8.2, 10.6), 5.2, PAL.steelL, { bevel: 0.1 });                                 // standing breech face
      part('barrels', 8.6, 0, 4.6, () => {
        for (const s of [-1, 1]) { T(8.2, 36, 3.9, 8.4, PAL.steelD, s * 2); T(8.1, 8.5, 3, 8.4, PAL.black, s * 2); T(35.6, 36.2, 3.1, 8.4, PAL.black, s * 2); }
        E(rect(8.4, 9.9, 35, 10.5), 1.2, PAL.steel, { bevel: 0.15 });
        E([[8.4, 4], [8.4, 6.6], [24, 6.6], [26, 5.4], [24, 4]], 6, PAL.wood, { bevel: 1.2 });
        for (let i = 0; i < 4; i++) B(12 + i * 3, 0, 4, 1.2, 6.1, 0.5, PAL.woodD);                    // chequering on the forend
        Ball(35, 0, 11, 1.2, PAL.brass);
        Ty(8.6, 4.6, 2.2, 6.2, PAL.steelL);                                                           // hinge pin
      });
      part('hammer', -5.6, 0, 9.8, () => { for (const s of [-1, 1]) E([[-6, 9.6], [-7.6, 11.1], [-7.1, 11.8], [-6.2, 11.5], [-4.8, 10.5]], 0.9, PAL.steelL, { y: s * 1.8, bevel: 0.2 }); });   // twin hammers
      stock(-6, 9.4, PAL.wood, 20, 5.5, 10, 4.8, 6);
      E([[-5, 4], [2, 4], [1, 2.2], [-1, 0.2], [-5.4, -0.8], [-6.4, 1.6]], 1.4, PAL.steelD, { bevel: 0.2, holes: [[[-4.6, 3.2], [0.4, 3.2], [-1.2, 1], [-5, 0.2]]] });
      for (const x of [-2.6, -1]) E([[x, 3.6], [x + 0.9, 3.6], [x + 0.5, 1.2], [x - 0.2, 1.4]], 0.8, PAL.steelL, { bevel: 0.1 });   // two triggers
      vm.handFit = { trig: { x: -1.95, z: 2.5 } };                                                       // the finger on the rear one
      E([[1, 10.8], [3, 10.8], [-1, 13], [-2, 12.4]], 1, PAL.steelL, { bevel: 0.15 });               // top lever
      for (const s of [-1, 1]) Ty(2, 7.4, 3, 0.3, PAL.steelL, s * 2.85);                              // side lock plates
      vm.MagRoot = part('mag', 8.4, 0, 8.4, () => { for (const s of [-1, 1]) { T(8.6, 13.4, 3.2, 8.4, PAL.red, s * 2); T(7.9, 8.6, 3.5, 8.4, PAL.brass, s * 2); } });
      Muzzle = V(36.6, 0, 8.4); Support = V(18, 0, 2.4); Sight = 11.6;
      break;
    }
    case "Homesteader": {
      E([[-6, 4], [-6, 10], [-3, 10.8], [14, 10.8], [14, 4]], 4.6, PAL.steel, { bevel: 0.6 });
      T(14, 50, 3.6, 8.6, PAL.steelD); T(14, 44, 3.2, 5, PAL.steel); T(44, 45.4, 3.8, 5, PAL.steelL); Ring(40, 6.8, 5.2, 0.9, PAL.steelD);
      vm.PumpRoot = group(26, 0, 5); into(vm.PumpRoot, () => { T(-7, 7, 6, 0, PAL.wood); for (let i = 0; i < 5; i++) Ring(-5 + i * 2.5, 0, 6.4, 0.5, PAL.woodD); B(-10, 2.2, 1, 8, 0.5, 1, PAL.steelD); });
      stock(-6, 9.6, PAL.wood, 21, 5, 10, 4.6, 5.8);
      guard(-4.4, 4, PAL.steelD, 7, 4.4);
      B(6, 2.5, 8.6, 7, 0.3, 2.2, PAL.black); Ball(49, 0, 10.9, 1.2, PAL.brass);
      E(rect(-2, 10.8, 12, 11.4), 1.6, PAL.steelD, { bevel: 0.15 }); for (let i = 0; i < 6; i++) B(-1 + i * 2.2, 0, 11.5, 1, 1.7, 0.3, PAL.black);   // matted top rib
      B(8.8, 0, 3.86, 10.4, 3.9, 0.4, PAL.steelL); B(8.8, 0, 3.7, 9, 3, 0.3, PAL.black); E([[5.4, 3.5], [13, 3.5], [13, 3.9], [5.4, 3.9]], 2.3, Accent, { bevel: 0.1 });   // (NOTES 540) the port in its belly the shells go up into: a steel frame, the dark behind it, and the lifter
      vm.MagRoot = group(8.6, 0, 7); into(vm.MagRoot, () => { T(-3, 3, 3.2, 0, PAL.red); T(2.6, 3.2, 2.8, 0, dk(PAL.red, 0.7)); T(-3.9, -2.8, 3.5, 0, PAL.brass); });
      Muzzle = V(50.6, 0, 8.6); Support = V(26, 0, 1.6); Sight = 11.8;
      break;
    }
    case 'Stampede': {
      E([[-8, 3.6], [-8, 11], [20, 11], [20, 3.6]], 5.6, Accent, { bevel: 0.9 });
      E(rect(-6, 11, 18, 12), 3, PAL.steelD, { bevel: 0.3 }); for (let i = 0; i < 7; i++) B(-4.6 + i * 3.4, 0, 12.1, 1.6, 3.2, 0.5, PAL.black);
      E([[-8, 10.6], [-8, 4], [-22, 3], [-24, 3.6], [-24, 10.2], [-22, 10.6]], 5, Accent, { bevel: 1, round: true, soft: 1.2 }); E(rect(-25.4, 3.4, -23.6, 10.4), 5.2, PAL.rubber, { bevel: 0.3 });
      T(20, 40, 4.2, 7.6, PAL.steelD); T(20, 30, 6.4, 7.6, PAL.black); for (let i = 0; i < 4; i++) for (const a of [0, 90, 180, 270]) Ball(22 + i * 2.2, Math.cos(d2r(a)) * 3.1, 7.6 + Math.sin(d2r(a)) * 3.1, 1.1, PAL.steelD);
      grip(-3, 3.8, PAL.black, 11, 14, 5.4, 4); guard(-0.4, 3.6, PAL.steelD, 6.6, 4.4);
      part('charge', 8, -3, 8.6, () => { Ball(8, -3.9, 8.6, 2.2, PAL.steelL); B(8, -3.1, 8.6, 1.2, 1.4, 1, PAL.steelL); }); B(8, -2.85, 8.6, 12, 0.3, 1.8, PAL.black);
      E([[14, 3.6], [18, 3.6], [17.4, -3.6], [14.6, -3.6]], 3.4, PAL.black, { bevel: 0.9 });
      vm.MagRoot = group(7, 0, 3.4); into(vm.MagRoot, () => { Ty(0, -7, 15, 6, PAL.steelD); Ty(0, -7, 6, 6.6, PAL.steelL); B(0, 0, -0.6, 5, 4, 2.6, PAL.steelD); for (let i = 0; i < 6; i++) Ball(Math.cos(i) * 5, 3.1, -7 + Math.sin(i) * 5, 1.4, PAL.red); });
      post(38.4, 9.6, 2.2); notch(-6, 12, 3.4);
      Muzzle = V(40.6, 0, 7.6); Support = V(16, 0, -1); Sight = 13.6;
      break;
    }
    case "Dragon's Breath": {
      const ember = C(0xFF7A1A);
      E([[-6, 4], [-6, 10], [-3, 10.8], [12, 10.8], [12, 4]], 4.8, PAL.steelD, { bevel: 0.6 });
      T(12, 36, 4, 8.4, PAL.steelD); T(12, 32, 3.2, 4.8, PAL.steel);
      E([[13, 10], [35, 10], [34, 11.4], [14, 11.4]], 4.6, PAL.steel, { bevel: 0.5 }); for (let i = 0; i < 6; i++) B(16 + i * 3.2, 0, 11.5, 1.6, 4.8, 0.5, ember, null, 1.6);   // glowing heat shield vents
      Cone(38.5, 8.4, 8.4, 6, Accent, false, 0, 0.5); T(40.6, 41.4, 7.4, 8.4, ember, 0, 2);                         // flared dragon muzzle
      for (const s of [-1, 1]) for (let i = 0; i < 3; i++) Cone(41 + i * 0.2, 8.4 + (i - 1) * 2.6, 1.6, 3, PAL.bone, true, s * 3.2);   // teeth
      vm.PumpRoot = group(22, 0, 4.8); into(vm.PumpRoot, () => { T(-6, 6, 6, 0, PAL.black); for (let i = 0; i < 4; i++) Ring(-4.4 + i * 3, 0, 6.4, 0.6, ember, 0.8); });
      grip(-2, 4.2, PAL.woodD, 12, 20, 6, 4.4); guard(0.6, 4, PAL.steelD, 6.6, 4.4);                                 // pistol grip, no stock
      E([[-6, 10], [-6, 5], [-9, 5.4], [-9, 9.6]], 4.4, PAL.steel, { bevel: 0.6 });
      B(5.6, -2.5, 7, 8.6, 0.3, 3.8, PAL.black); E([[1, 5], [10.2, 5], [10.2, 4.3], [1, 4.3]], 0.9, PAL.brass, { y: -2.6, bevel: 0.1 }); E([[1, 9.4], [10.2, 9.4], [10.2, 8.8], [1, 8.8]], 0.7, PAL.brass, { y: -2.6, bevel: 0.1 });   // (NOTES 431, 540) the port its shells go in by, on the side you can see (its grip would hide one in the belly)
      vm.MagRoot = group(5.6, 0, 7.4); into(vm.MagRoot, () => { T(-3, 3, 3.2, 0, ember, 0, 1.2); T(-3.9, -2.8, 3.5, 0, PAL.brass); });
      Muzzle = V(42, 0, 8.4); Support = V(22, 0, 1.4); Sight = 12.6;
      break;
    }
    // ============================================================ LMGs
    case 'Iron Mule': {
      E([[-8, 3.6], [-8, 12], [22, 12], [22, 3.6]], 7, Accent, { bevel: 0.9 });
      part('cover', 20, 0, 12.2, () => {
        E([[-6, 12], [20, 12], [18, 13.4], [-4, 13.4]], 6, PAL.steelD, { bevel: 0.4 });                               // feed cover, hinged at the front
        for (let i = 0; i < 5; i++) B(-2 + i * 4, 0, 13.5, 2, 5, 0.4, PAL.steel);
        E([[-6.6, 11.6], [-5.4, 11.6], [-5.4, 13.2], [-6.6, 13.2]], 2.4, PAL.steelD, { bevel: 0.2 });                 // latch (dark and low: it stood grey across the sights, NOTES 178)
        E([[-5, 13.4], [-3.4, 13.4], [-3.4, 13.9], [-5, 13.9]], 4.2, PAL.black, { bevel: 0.1 });                      // rear sight: a leaf on the cover with two ears
        for (const sd of [-1, 1]) E([[-5, 13.9], [-3.6, 13.9], [-3.8, 14.9], [-4.8, 14.9]], 1, PAL.black, { y: sd * 1.5, bevel: 0.1 });
      });
      E([[24, 9.6], [26, 9.6], [30, 14], [38, 14], [38, 12.6], [31, 12.6], [28, 9.6]], 1.6, PAL.steelD, { bevel: 0.3 }); // carry handle on the barrel
      part('charge', 0, -3.7, 9.6, () => { Ball(0, -4.7, 9.6, 2.4, PAL.steelL); B(0, -3.9, 9.6, 1.2, 1.6, 1, PAL.steelL); }); B(-2, -3.55, 9.6, 10, 0.3, 1.6, PAL.black);
      stock(-8, 11, PAL.wood, 20, 4, 10, 5, 6.4);
      T(22, 54, 3.6, 8, PAL.steelD); fins(23, 40, 8, 5.8, 9, PAL.steel); T(54, 58, 4.8, 8, PAL.steel);
      E([[44, 8], [46, 8], [45.5, 14.7], [44.5, 14.7]], 1, PAL.steelD, { bevel: 0.2 }); for (const sd of [-1, 1]) E([[43.8, 8], [46.2, 8], [45.8, 13.6], [44.2, 13.6]], 0.6, PAL.steelD, { y: sd * 1.5, bevel: 0.1 });   // front post, tall enough to meet the rear leaf, between two guard wings
      for (const s of [-1, 1]) E([[48, 6], [49.6, 6], [38, -1], [37, -0.2]], 1, PAL.steelD, { y: s * 2.6, bevel: 0.2 });   // bipod
      grip(-2, 3.8, PAL.black, 11.4, 14, 5.4, 4); guard(0.6, 3.6, PAL.steelD, 6.6, 4.4);
      vm.MagRoot = group(8, -5, 3.6); into(vm.MagRoot, () => {
        E(rect(-6.5, -10, 6.5, 0), 7, C(0x5A6040), { y: -3, bevel: 0.7 }); E(rect(-7, -1, 7, 0.6), 7.6, C(0x444a30), { y: -3, bevel: 0.3 });
        // The belt (NOTES 191, the user: the rounds hung in the air beside the gun and did not run into the box). It comes up
        // out of a slot in the box's lid, rises, and curves over into the feed tray in the receiver's left side: rounds lying
        // fore and aft, nose forward, side by side along the curve, a dark link between each pair.
        E(rect(-2.6, 0.3, 2.6, 0.9), 2.2, PAL.black, { y: -3.2, bevel: 0.1 });                               // the slot it leaves by
        { const path = [[-3.2, 0.2], [-3.6, 2.4], [-3.4, 4.4], [-2.6, 6.0], [-1.4, 7.0], [0.2, 7.4], [2.2, 7.3]], at = (d) => { for (let i = 1; i < path.length; i++) { const L = Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]); if (d <= L || i === path.length - 1) { const t = Math.min(1, d / L); return [path[i - 1][0] + (path[i][0] - path[i - 1][0]) * t, path[i - 1][1] + (path[i][1] - path[i - 1][1]) * t]; } d -= L; } return path[0]; };
          for (let i = 0; i < 9; i++) { const [y, z] = at(0.5 + i * 1.3), [y2, z2] = at(0.5 + i * 1.3 + 0.65);
            T(-1.9, 1.3, 0.6, z, PAL.brass, y); T(1.3, 1.9, 0.5, z, PAL.brass, y); T(1.9, 2.9, 0.4, z, C(0xB8703A), y);   // case, neck, bullet
            if (i < 8) B(-0.2, y2, z2, 1.5, 0.5, 0.5, PAL.steelD); } }
      });
      Muzzle = V(58.6, 0, 8); Support = V(26, 0, 2); Sight = 14.4;
      break;
    }
    case 'Thresher': {
      E([[-8, 2.6], [-8, 12], [14, 12], [14, 2.6]], 8, Accent, { bevel: 1.2 });                                        // brass breech
      for (const x of [-6, 12]) for (const s of [-1, 1]) Ball(x, s * 4.1, 10, 1.3, PAL.steelD);
      B(2, 0, 11.6, 5.4, 3.6, 2.6, PAL.steelD); both((s) => E([[-0.8, 11.6], [4.8, 11.6], [4, 14.2], [0, 14.2]], 0.7, PAL.brass, { y: s * 3.1, bevel: 0.15 }));                     // the cradle the drum stands in
      vm.SpinPart = group(34, 0, 7); vm.spinAxis = 'z';
      into(vm.SpinPart, () => {
        for (let i = 0; i < 6; i++) { const a = d2r(i * 60); T(-20, 22, 2.3, Math.sin(a) * 3.3, PAL.steelD, Math.cos(a) * 3.3); }
        T(-20, -17, 9.6, 0, PAL.steel); T(0, 2, 9.6, 0, PAL.steel); T(19, 21, 9.6, 0, PAL.steel); T(-20, 20, 2.4, 0, PAL.steelL);
      });
      part('crank', 10, 0, 5.4, () => { Ty(10, 5.4, 2, 6, PAL.steelD, -6.6); E([[8.9, 6.4], [11.1, 6.4], [11.1, 0.2], [8.9, 0.2]], 1.2, PAL.steelL, { y: -9.4, bevel: 0.2 }); Ty(10, 1, 2.4, 7.2, PAL.wood, -13.2); });   // crank, turned by the off hand (the handle is a fist and a bit long)
      E([[-8, 10], [-8, 4], [-13, 4], [-13, 10]], 5, PAL.steelD, { bevel: 0.6 });
      for (const s of [-1, 1]) E([[-12, 9], [-12, 5], [-20, 5.6], [-20, 8.4]], 1.8, PAL.wood, { y: s * 3.2, bevel: 0.7 });   // spade grips
      grip(-2, 3, PAL.wood, 11, 12, 5.4, 4);
      vm.MagRoot = group(2, 0, 15); into(vm.MagRoot, () => part('wheel', 0, 0, 0, () => { Ty(0, 0, 9, 5, PAL.steelD); Ty(0, 0, 9.6, 1, PAL.steel); Ty(0, 0, 6, 5.4, PAL.brass); for (let i = 0; i < 10; i++) { const a = d2r(i * 36); Ty(Math.cos(a) * 3.75, Math.sin(a) * 3.75, 1.1, 5.3, PAL.brass); } }));   // (NOTES 540) the whole drum comes off, not only its hub
      Muzzle = V(56.5, 0, 7); Support = V(10, -13.4, 1.0); Sight = 16.5;
      break;
    }
    // ============================================================ SNIPERS
    case 'Widowmaker': {
      E([[-10, 3.4], [-34, -0.6], [-36, 0], [-36, 8.4], [-34, 9], [-18, 9.6], [-8, 8], [0, 6.4], [30, 6.4], [32, 5], [30, 3.6], [8, 3.4], [2, 2.6], [-2, 0], [-7, -1.6]], 4.6, PAL.black, { bevel: 1.2, round: true, soft: 1.2 });   // one-piece stock
      E(rect(-37.4, 0.2, -35.6, 8.6), 4.8, PAL.rubber, { bevel: 0.3 });
      E(rect(-30, 9.4, -20, 11), 3.4, PAL.steelD, { bevel: 0.6 });                                                     // cheek rest
      T(-6, 14, 4.4, 8.2, PAL.steel); T(14, 66, 2.8, 8.2, PAL.steelD); T(66, 70, 4, 8.2, PAL.steel);
      part('bolt', -4, 0, 8.2, () => { T(-9.6, 2, 3.2, 8.2, PAL.steelL); T(-10.2, -9.6, 3.8, 8.2, PAL.steelD); Pt(1, -4, 3.2, 7.2, 1.4, 1.4, 5, PAL.steelL, R(0, 0, 55)); Ball(-4, 5.6, 5.6, 2.8, PAL.steelL); });   // bolt + knob
      B(2, 2.3, 8.4, 9, 0.3, 2, PAL.black);                                                                        // ejection port
      guard(-2, 2.8, PAL.steelD, 7, 4.2);
      grip(-4.1, 2.6, PAL.black, 10.6, 20, 5.6, 4.2);                                                    // a full grip under the stock's stub, for the hand
      scope(-2, 20, 12.8, 3.4);
      vm.MagRoot = group(6, 0, 3.4); into(vm.MagRoot, () => { E([[3, 0.4], [-3, 0.4], [-3, -4], [3, -4]], 3.2, PAL.steelD, { bevel: 0.4 }); feed(-0.1, 0.5, 5.6, 3, 1.5); });
      Muzzle = V(70.5, 0, 8.2); Support = V(22, 0, 2.6); Sight = 13.6;
      break;
    }
    case 'Railroad Spike': {
      E([[-8, 3.6], [-8, 11], [18, 11], [18, 3.6]], 5.6, PAL.steel, { bevel: 0.8 });
      for (const z of [10.4, 4.6]) E(rect(18, z - 1, 66, z + 1), 3.4, PAL.steelD, { bevel: 0.4 });                    // twin rails
      for (let i = 0; i < 6; i++) { E(rect(22 + i * 7.4, 3.2, 25 + i * 7.4, 11.8), 4.6, PAL.steel, { bevel: 0.5 }); Ty(23.5 + i * 7.4, 7.5, 3.4, 5.2, Accent, 0, 1.6); }   // coil clamps
      part('emit', 41, 0, 7.5, () => T(18, 64, 1.6, 7.5, Accent, 0, 2.2));
      E([[-8, 10.4], [-8, 4.4], [-26, 3], [-28, 3.6], [-28, 9.6], [-26, 10.4]], 4.6, PAL.steelD, { bevel: 0.9, holes: [[[-12, 8.6], [-12, 5.6], [-22, 5], [-22, 8.6]]] });
      B(4, 3, 7.4, 12, 0.4, 4, Accent, null, 1.2); for (let i = 0; i < 3; i++) Ty(-3 + i * 6, 12, 3, 4, PAL.brass);   // capacitors
      grip(-2, 3.8, PAL.black, 11.4, 14, 5.4, 4); guard(0.6, 3.6, PAL.steelD, 6.6, 4.4);
      scope(0, 18, 15.6, 3.2, PAL.steelD, Accent);
      vm.MagRoot = group(8, 0, 3.6); into(vm.MagRoot, () => { E(rect(-3, -7, 3, 0.4), 4, PAL.steelD, { bevel: 0.5 }); B(0, 2.1, -3.4, 4, 0.3, 4.6, Accent, null, 1.6); });
      Muzzle = V(66.5, 0, 7.5); Support = V(24, 0, 2); Sight = 16.4;
      break;
    }
    // ============================================================ LAUNCHERS
    case 'Dynamite Dan': {
      O(6, 34, 10.5, 9, PAL.steelD); T(33, 36, 11.6, 9, PAL.brass); T(4, 7, 11.6, 9, PAL.brass); Ring(20, 9, 11.4, 0.8, PAL.steel);
      E([[4, 12], [4, 4.6], [-6, 3.6], [-26, 0.4], [-28, 1], [-28, 8.6], [-26, 9.2], [-8, 9.6]], 5, PAL.wood, { bevel: 1.2, round: true, soft: 1.2 });
      E(rect(-29.4, 1.2, -27.6, 8.8), 5.2, PAL.rubber, { bevel: 0.3 });
      E([[-4, 4.4], [8, 4.4], [8, 3.4], [2, 3], [0, -1], [-6, -1.6], [-7, 1.6]], 1.6, PAL.steelD, { bevel: 0.25, holes: [[[-4.4, 3.4], [0.6, 3.4], [-0.6, 0], [-5, -0.4]]] });
      E([[-3.8, 3.6], [-2.8, 3.6], [-3.2, 1.2], [-4, 1.5]], 0.8, PAL.steelL, { bevel: 0.1 });                      // trigger
      (vm.stockSpecs = vm.stockSpecs || []).push({ x: -6, zTop: 9.6, len: 22, drop: 0.5, w: 5, wrist: 6 }); vm.handFit = { trig: { x: -2.85, z: 2.4 } };   // held by the stock's wrist
      E([[16, 4], [20, 4], [19.4, -3.4], [16.6, -3.4]], 3.4, PAL.wood, { bevel: 0.9 });
      E([[10, 14], [12, 14], [14, 18], [12, 18]], 1, PAL.steelD, { bevel: 0.15 });                                      // ladder sight
      vm.MagRoot = group(36, 0, 9);
      into(vm.MagRoot, () => { for (const [y, z] of [[-2.4, -1.4], [2.4, -1.4], [0, 2.6]]) { T(-4, 8, 4.4, z, Accent, y); T(-4.2, -3.6, 4.6, z, C(0xe8d8b0), y); T(8, 8.6, 4.6, z, C(0xe8d8b0), y); } Ring(2, 0.2, 10.4, 1, PAL.black); Pt(1, 10, 0, 3.6, 0.7, 0.7, 4, C(0xe8d8b0), R(60, 0, 0)); Ball(11.4, 0, 5.4, 1.6, C(0xFFB040), 2.5); });
      Muzzle = V(44, 0, 9); Support = V(18, 0, -1); Sight = 16;
      break;
    }
    case 'Boomtown': {
      T(-16, 34, 7.4, 9.6, C(0x4A5A3A)); Cone(-22, 9.6, 13, 12, C(0x3a4630), true); T(-17, -15, 8.6, 9.6, PAL.steelD);  // tube + rear blast cone
      T(-6, 12, 8.8, 9.6, PAL.wood); Ring(-6, 9.6, 9.4, 0.8, PAL.steelD); Ring(12, 9.6, 9.4, 0.8, PAL.steelD);        // wooden heat shield
      T(33, 36, 8.6, 9.6, PAL.steelD);
      E([[8, 12.6], [9.6, 12.6], [9.6, 15.2], [8, 15.2]], 1.2, PAL.steelD, { y: -3.6, bevel: 0.2 }); Hol(7.6, 10, 4, 17, PAL.steelD, -3.6);   // ring sight on a stalk
      hideAds(() => { T(8.7, 8.9, 3.2, 17, C(0x24384a), -3.6); B(8.6, -3.6, 17, 0.1, 0.5, 0.5, C(0xFFB03A), null, 2.4); });
      Optic = { x: 7.6, y: -3.6, z: 17, r: 1.6, ret: 'dot', col: 0xFFB03A };
      grip(0, 6, PAL.wood, 11.6, 12, 5.4, 4); guard(2.6, 5.8, PAL.steelD, 6.4, 4.2);
      E([[16, 6], [20, 6], [19.4, -3], [16.6, -3]], 3.6, PAL.wood, { bevel: 0.9 });
      vm.MagRoot = group(36, 0, 9.6);
      into(vm.MagRoot, () => { T(0, 6, 5, 0, PAL.steel); T(6, 16, 10.4, 0, Accent); Cone(20, 0, 10.4, 8, Accent, true); Cone(3.6, 0, 10.4, 5, Accent, false); T(23.4, 25.4, 1.6, 0, PAL.steelL); Ring(11, 0, 10.9, 0.7, PAL.brass); });
      Muzzle = V(62, 0, 9.6); Support = V(18, 0, -0.6); Sight = 17;
      break;
    }
    case 'Fireworks Finale': {
      E([[-8, 4], [-8, 13.8], [26, 13.8], [26, 4]], 9.6, Accent, { bevel: 1.2 });                                      // four-tube pod
      const tips = [C(0xFFD23A), C(0x4AD0FF), C(0x7CFF6A), C(0xFF5A4A)];
      vm.MagRoot = group(26, 0, 8.9);
      let k = 0;
      for (const y of [-2.3, 2.3]) for (const z of [11.2, 6.6]) {
        T(25.6, 27, 4.2, z, PAL.black, y); T(-8.8, -7.6, 4.2, z, PAL.black, y);
        const c = tips[k++]; into(vm.MagRoot, () => { Cone(3.2, z - 8.9, 3.4, 4.4, c, true, y, 0.5); T(0, 1.2, 3.4, z - 8.9, PAL.bone, y); });
      }
      for (const s of [-1, 1]) { E(star(4, 9, 2.8), 0.3, C(0xFFE27A), { y: s * 4.9, bevel: 0.04, glow: 0.6 }); E(star(16, 10.6, 1.8), 0.3, PAL.bone, { y: s * 4.9, bevel: 0.04 }); E(star(-3, 6.4, 1.5), 0.3, PAL.bone, { y: s * 4.9, bevel: 0.04 }); }
      E(rect(-9.6, 3.4, 27.6, 4.6), 10.2, PAL.steelD, { bevel: 0.4 }); E(rect(-9.6, 13.2, 27.6, 14.4), 10.2, PAL.steelD, { bevel: 0.4 });
      for (let i = 0; i < 4; i++) Tz(-4 + i * 2, 14.4, 15.6 + (i % 2) * 0.8, 0.5, PAL.bone);                             // fuses poking out the back
      grip(0, 3.6, PAL.black, 11.4, 12, 5.4, 4); guard(2.6, 3.4, PAL.steelD, 6.4, 4.2);
      E([[16, 3.6], [20, 3.6], [19.4, -4], [16.6, -4]], 3.6, PAL.black, { bevel: 0.9 });
      E([[4, 14.4], [6, 14.4], [6, 18], [4, 18]], 1.2, PAL.steelD, { y: -3.4, bevel: 0.2 });
      Muzzle = V(31, 0, 8.9); Support = V(18, 0, -1.4); Sight = 17;
      break;
    }
    // ============================================================ ENERGY
    case 'Tesla Coil': {
      E([[-8, 3.6], [-8, 10.4], [12, 10.4], [12, 3.6]], 5.6, PAL.wood, { bevel: 0.9 });                                 // mahogany box
      E(rect(-9, 9.6, 13, 11), 6.2, PAL.brass, { bevel: 0.4 }); E(rect(-9, 3, 13, 4.4), 6.2, PAL.brass, { bevel: 0.4 });
      stock(-8, 9.6, PAL.woodD, 19, 4, 9.6, 4.4);
      T(12, 20, 6, 7, PAL.brass); T(20, 38, 3.2, 7, PAL.bone); for (let i = 0; i < 9; i++) Ring(21.2 + i * 1.9, 7, 5.2, 0.9, C(0xC06A30));   // copper windings
      Ring(40, 7, 9.4, 1.5, PAL.brass); part('emit', 40, 0, 7, () => Ball(40, 0, 7, 4.6, Accent, 2.6)); T(38, 40, 2, 7, PAL.steelD);                // toroid + spark ball
      for (let i = 0; i < 2; i++) { Tz(-2 + i * 7, 11, 14.6, 3.4, C(0x8fb6d0), 0, 0.15); Tz(-2 + i * 7, 12, 13.6, 1, Accent, 0, 2.4); Tz(-2 + i * 7, 14.6, 15.4, 3.8, PAL.brass); }   // vacuum tubes
      grip(-2, 3.8, PAL.woodD, 11.4, 14, 5.4, 4); guard(0.6, 3.6, PAL.brass, 6.6, 4.4);
      vm.MagRoot = group(6, 0, 3.6); into(vm.MagRoot, () => { Tz(0, -8, 0, 5.6, PAL.steelD); Tz(0, -6.6, -1.4, 5.9, Accent, 0, 1.6); Tz(0, -8.8, -8, 4, PAL.brass); });
      Muzzle = V(43, 0, 7); Support = V(16, 0, 2.4); Sight = 13;
      break;
    }
    case "Will-o'-Wisp": {
      E([[-8, 3.6], [-8, 9.6], [8, 9.6], [8, 3.6]], 4.6, PAL.steelD, { bevel: 0.7 });
      stock(-8, 9.2, PAL.woodD, 18, 4.5, 9.4, 4.2);
      // ghost lantern: a caged glass jar with the wisp inside
      T(8, 11, 9.6, 8, PAL.brass); T(27, 30, 9.6, 8, PAL.brass);
      // (NOTES 540) the jar with the wisp in it is what runs out: it lifts out of the cage by a door in the cage's left side
      vm.MagRoot = group(19, 0, 8); into(vm.MagRoot, () => { T(-7.4, 7.4, 8, 0, C(0xbff7ea), 0, 0.35); T(-8, -7, 8.3, 0, PAL.brass); T(7, 8, 8.3, 0, PAL.brass); Ball(-8.2, 0, 0, 2.4, PAL.brass); part('emit', 0, 0, 0, () => { Ball(0, 0, 0, 5.6, Accent, 2.8); Ball(2.4, 0, 1.2, 2.6, C(0xeafff8), 3); }); });
      for (const i of [0, 1, 4, 5]) { const a = d2r(i * 60 + 30); T(10, 28, 0.9, 8 + Math.sin(a) * 4.5, PAL.brass, Math.cos(a) * 4.5); }
      { const ar = (x) => hose([128, 150, 172, 194, 216, 232].map((q) => [x, Math.cos(d2r(q)) * 4.6, 8 + Math.sin(d2r(q)) * 4.6]), 0.75, PAL.brass);
        part('door', 19, -2.85, 4.4, () => { for (const q of [150, 210]) T(10.6, 27.4, 0.9, 8 + Math.sin(d2r(q)) * 4.6, PAL.brass, Math.cos(d2r(q)) * 4.6); ar(11.4); ar(26.6); Ball(19, -4.3, 10.9, 1.5, PAL.steelL); T(17.6, 20.4, 0.8, 10.9, PAL.steelL, -3.6); }); for (const x of [13, 25]) T(x - 1.2, x + 1.2, 1.3, 4.4, PAL.steelD, -2.9); }   // two bars and the hoops that carry them, on a hinge along the bottom, with a catch at the top
      Cone(34, 8, 10.6, 8, PAL.brass, false); T(37.4, 38.2, 9.4, 8, Accent, 0, 1.8);                                    // bell muzzle
      E([[14, 12.6], [24, 12.6], [22, 16.6], [16, 16.6]], 1.2, PAL.brass, { bevel: 0.2, holes: [[[16, 13.4], [22, 13.4], [21, 15.6], [17, 15.6]]] });   // carry ring
      grip(-2, 3.8, PAL.woodD, 11.4, 14, 5.4, 4); guard(0.6, 3.6, PAL.brass, 6.6, 4.4);
      Muzzle = V(39, 0, 8); Support = V(19, 0, 2.6); Sight = 14;
      break;
    }
    case 'Frostbite Beam': {
      const ice = C(0xDFF6FF);
      E([[-8, 3.6], [-8, 10.4], [14, 10.4], [16, 8.4], [16, 3.6]], 5.4, C(0xE9EEF2), { bevel: 1.2 });                   // enamel body
      E(rect(-6, 10.4, 12, 11.2), 2.4, PAL.steelL, { bevel: 0.2 });
      E([[-8, 9.6], [-8, 4.6], [-24, 3.4], [-26, 4], [-26, 9.2], [-24, 9.8]], 4.6, C(0xE9EEF2), { bevel: 1, round: true, soft: 1.2, holes: [[[-12, 8.2], [-12, 5.8], [-21, 5.2], [-21, 8.2]]] });
      T(16, 40, 2.4, 7, PAL.steelL); for (let i = 0; i < 6; i++) Ring(19 + i * 3.4, 7, 6.4, 0.9, Accent, 1.2);          // cooling coil
      part('emit', 41, 0, 7, () => Cone(43.6, 7, 4.6, 8, ice, true, 0, 2.2)); T(39, 41, 4.4, 7, PAL.steelL);                                          // crystal emitter
      Ty(4, 12.6, 4.6, 4.4, PAL.steelL); Ty(4, 12.6, 3.2, 4.8, Accent, 0, 1.2);       // coolant canister on top
      for (const s of [-1, 1]) { Ty(6, 7, 3.4, 0.3, PAL.steelD, s * 2.8); B(6, s * 3, 7.6, 0.4, 0.2, 2, PAL.red); }     // gauge
      grip(-2, 3.8, C(0x5a6a78), 11.4, 14, 5.4, 4); guard(0.6, 3.6, PAL.steelL, 6.6, 4.4);
      vm.MagRoot = group(8, 0, 3.6); into(vm.MagRoot, () => { Tz(0, -8, 0, 5.4, Accent, 0, 1.4); Tz(0, -8.8, -8, 5.8, PAL.steelL); Tz(0, -0.6, 0.4, 5.8, PAL.steelL); });
      Muzzle = V(48, 0, 7); Support = V(22, 0, 2); Sight = 15;
      break;
    }
    case 'Hellfire Hose': {
      const flameB = C(0x5AB0FF);
      E([[-8, 4], [-8, 10], [14, 10], [14, 4]], 5, C(0x8A2A1A), { bevel: 0.8 });
      { const can = () => { T(-11, 11, 4.2, 0, C(0xC8302A)); Ball(11, 0, 0, 4.2, C(0xC8302A)); Ball(-11, 0, 0, 4.2, C(0xC8302A)); T(-13.8, -12.6, 2.4, 0, PAL.brass); T(-4.2, 0.6, 4.34, 0, C(0xE8D8B0)); };   // twin fuel tanks along the sides, clear of the hand on the grip
        into(group(-1, 4.8, 6.8), can); Ring(-7, 6.8, 4.7, 0.6, PAL.steelD, 0, 4.8); Ring(5, 6.8, 4.7, 0.6, PAL.steelD, 0, 4.8);
        // (NOTES 540) the left one is what you change: it snaps into two open clips. (It was a little brass can under the receiver, with these two full tanks beside it)
        vm.MagRoot = group(-1, -4.8, 6.8); into(vm.MagRoot, can); for (const x of [-7, 5]) hose([125, 95, 60, 30, 0, -30, -60, -95, -125].map((q) => [x, -4.8 + Math.cos(d2r(q)) * 2.45, 6.8 + Math.sin(d2r(q)) * 2.45]), 0.75, PAL.steelD); T(12.7, 14, 2.2, 6.8, PAL.brass, -4.8); T(12.7, 14, 2.2, 6.8, PAL.brass, 4.8); }
      T(14, 44, 3.2, 7, PAL.steelD); T(14, 30, 5.2, 7, PAL.steel); for (let i = 0; i < 5; i++) for (const a of [45, 135, 225, 315]) Ball(16.6 + i * 2.8, Math.cos(d2r(a)) * 2.5, 7 + Math.sin(d2r(a)) * 2.5, 1.2, PAL.black);
      Cone(46.5, 7, 7, 6, PAL.steelD, false); T(48.8, 49.6, 6, 7, Accent, 0, 1.8);                                      // nozzle
      T(40, 48, 1, 3.6, PAL.brass); part('emit', 48.6, 0, 3.6, () => Ball(48.6, 0, 3.6, 1.8, flameB, 3));                                                 // pilot light
      E([[-8, 9.4], [-8, 4.6], [-20, 5], [-20, 9]], 4, PAL.steelD, { bevel: 0.8 });
      grip(-2, 4.2, PAL.black, 11, 14, 5.4, 4); guard(0.6, 4, PAL.steelD, 6.6, 4.4);
      E([[22, 4.4], [26, 4.4], [25.4, -3], [22.6, -3]], 3.4, PAL.black, { bevel: 0.9 });
      Ty(4, 10.6, 3, 2, PAL.brass); Tz(4, 10, 12, 1.2, PAL.steelL);                                                     // valve
      Muzzle = V(50, 0, 7); Support = V(24, 0, -0.4); Sight = 12.4;
      break;
    }
    // ============================================================ WONDER WEAPONS
    case 'Buzzsaw': {
      E([[-8, 3.6], [-8, 11], [14, 11], [14, 3.6]], 6.4, C(0xC8A020), { bevel: 0.9 });                                  // motor housing
      for (let i = 0; i < 5; i++) B(-5 + i * 3.6, 0, 11.2, 1.6, 6.6, 0.6, PAL.black);
      Ty(-2, 13.4, 5, 4, PAL.steelD); Ty(-2, 13.4, 2, 6, PAL.red);                                                      // fuel cap
      E([[14, 4.6], [14, 9.6], [24, 9], [24, 5.2]], 4, PAL.steelD, { bevel: 0.6 });
      // (NOTES 540) a pack of four blades on the arbor, held by a red knob: the outer one is thrown and the rest move up, and a reload slides a fresh pack on
      vm.MagRoot = group(34, 0, 7.4); vm.spinAxis = 'x';
      into(vm.MagRoot, () => { vm.SpinPart = group(0, 0, 0); into(vm.SpinPart, () => {
        for (let k = 0; k < 4; k++) part('bl' + k, 0, -1.9 + k * 1.2, 0, () => { const teeth = [], o = k * 0.09; for (let i = 0; i < 28; i++) { const a = i * Math.PI / 14 + o, r = i % 2 ? 11.6 : 9.4; teeth.push([Math.cos(a) * r, Math.sin(a) * r]); } E(teeth, 0.75, k % 2 ? PAL.steel : PAL.steelL, { y: -1.9 + k * 1.2, bevel: 0.16, holes: [arc(0, 0, 2.4, 0, 330, 8)] }); Ty(0, 0, 5.4, 0.95, PAL.steelD, -1.9 + k * 1.2); });
        part('knob', 0, -3.2, 0, () => { Ty(0, 0, 4.4, 1.2, PAL.steelD, -3); Ty(0, 0, 3.4, 2.6, PAL.red, -4.4); for (let i = 0; i < 6; i++) { const a = d2r(i * 60); Ty(Math.cos(a) * 1.7, Math.sin(a) * 1.7, 0.9, 2.4, PAL.red, -4.4); } });
      }); });
      Ty(34, 7.4, 1.9, 7.4, PAL.steelL, 0.4); E([[17, 5.6], [17, 9.2], [33.4, 9.8], [36.6, 8.4], [36.6, 6.2], [33.4, 5]], 1.1, PAL.steelD, { y: 3.7, bevel: 0.25 }); Ty(34, 7.4, 4.2, 1.8, PAL.steelL, 4);       // the arm on the right that carries the arbor (it stood on nothing)
      E(arc(34, 7.4, 13.4, 20, 200, 10).concat(arc(34, 7.4, 11.6, 200, 20, 10)), 5.6, C(0xC8A020), { bevel: 0.4 });       // blade guard
      E([[-8, 10.4], [-8, 4.4], [-22, 4], [-24, 4.6], [-24, 9.8], [-22, 10.4]], 5, PAL.black, { bevel: 1, round: true, soft: 1.2, holes: [[[-11, 8.6], [-11, 6], [-20, 5.6], [-20, 8.6]]] });
      grip(-2, 3.8, PAL.black, 11.4, 14, 5.4, 4); guard(0.6, 3.6, PAL.steelD, 6.6, 4.4);
      E([[12, 11], [14, 11], [20, 17], [10, 17], [8, 15.4], [16, 15.4]], 2, PAL.black, { bevel: 0.5 });                  // top handle
      Muzzle = V(46, 0, 7.4); Support = V(16, 0, 2.4); Sight = 19;
      break;
    }
    case 'Thunderhead': {
      const gold = C(0xC8782E), goldD = C(0x8A4E1C); gold.metal = 1; goldD.metal = 0.9;                                   // copper fittings
      const housing = C(0x2E3A52); housing.metal = 0.6;
      E([[-8, 3.6], [-8, 12.6], [-4, 14.4], [16, 14.4], [18, 12.6], [18, 3.6]], 6.2, housing, { bevel: 1.2 });               // storm-engine housing
      E(rect(-9, 3, 19, 4.6), 6.8, gold, { bevel: 0.4, glow: 0.3 }); E([[-5, 14.4], [15, 14.4], [12, 16.4], [-2, 16.4]], 5, gold, { bevel: 0.6, glow: 0.3 });
      const reels = [C(0x7FD8FF), C(0xBFEFFF), C(0x4FA8FF)];                                                              // three rotors behind glass
      for (const s of [-1, 1]) E(rect(-4, 6.8, 14, 12), 0.4, C(0x10161f), { y: s * 3.2, bevel: 0.05 });
      for (let i = 0; i < 3; i++) part('reel' + i, -1 + i * 6, 0, 9.4, () => { for (const s of [-1, 1]) { Ty(-1 + i * 6, 9.4, 4.4, 0.3, PAL.black, s * 3.45); Ball(-1 + i * 6, s * 3.5, 10.6, 2, reels[i], 1.4); Ball(-1 + i * 6, s * 3.5, 8.3, 1.5, reels[(i + 1) % 3], 1.2); } });
      for (let i = 0; i < 5; i++) { Tz(-2 + i * 3.6, 16.2, 17.2, 1.4, PAL.bone); Ball(-2 + i * 3.6, 0, 17.5, 1.1, C(0xBFEFFF), 2.6); }   // insulators along the top
      part('lever', 11, -4.4, 6.4, () => { Tz(11, 6, 11.6, 1.2, PAL.steelL, -4.4); Ball(11, -4.4, 12.4, 2.8, PAL.black); }); Ty(11, 6.4, 2.4, 1.4, gold, -4);   // pull lever, forward on the near flank where the off hand already is
      T(18, 30, 5, 9, gold, 0, 0.3); Ring(22, 9, 7.4, 1, goldD); Ring(27, 9, 7.4, 1, goldD);
      for (let i = 0; i < 3; i++) { const a = d2r(i * 120 + 90); E([[30, -0.8], [40, -0.3], [44, 0], [40, 0.3], [30, 0.8]], 1, gold, { bevel: 0.2, glow: 1.4 }).position.add(new THREE.Vector3(Math.cos(a) * 3, 9 + Math.sin(a) * 3, 0)); }   // lightning prongs
      Ball(38, 0, 9, 3.4, C(0xBFEFFF), 3);
      stock(-8, 12, PAL.woodD, 18, 6, 9.6, 4.6);
      grip(-2, 3.8, C(0x55301c), 11.4, 14, 5.4, 4); guard(0.6, 3.6, gold, 6.6, 4.4);
      vm.MagRoot = group(8, 0, 3.6); into(vm.MagRoot, () => { Tz(0, -7.8, 0.4, 2.2, PAL.steelD); for (let i = 0; i < 5; i++) Tz(0, -1.6 - i * 1.5, -0.4 - i * 1.5, 6, i % 2 ? gold : C(0x4FA8FF), 0, 0.4); });   // capacitor stack, threaded on a core (the plates hung apart)
      Muzzle = V(44.5, 0, 9); Support = V(22, 0, 4); Sight = 18.4;
      break;
    }
    case "Fan of Knives": {
      E([[-8, 3.6], [-8, 11], [20, 11], [24, 8], [24, 3.6]], 5.6, PAL.black, { bevel: 0.9 });                            // blade thrower: a flat spring box with a wide mouth
      E(rect(-9, 10.4, 21, 11.6), 6, PAL.brass, { bevel: 0.3 }); E(rect(-9, 3, 25, 4.2), 6, PAL.brass, { bevel: 0.3 });
      const steelB = C(0xC9CED8); steelB.metal = 1;
      for (const s of [-1, 1]) { E(star(12, 7.4, 1.8, 4, 0.5), 0.3, steelB, { y: s * 2.9, bevel: 0.04 }); E([[-5, 5.4], [5, 7.4], [-5, 9.4], [-3.4, 7.4]], 0.3, steelB, { y: s * 2.9, bevel: 0.04 }); }   // a throwing star and a blade stamped in the side
      const card = (g, x, yaw, roll, col) => { const m = vm.Part(g, 0, V(x, 0, 0), V(8.6, 0.25, 6), col, R(0, yaw, roll), 0.35); return m; };
      vm.MagRoot = group(26, 0, 8);
      into(vm.MagRoot, () => { for (let i = 0; i < 5; i++) { const k = i - 2; const c = vm.Part(cur, 0, V(4 - Math.abs(k) * 0.7, k * 2.6, 1.2 + i * 0.3), V(11, 2.6, 0.3), steelB, R(28, k * 15, 0), 0.15); const pp = vm.Part(cur, 0, V(0.4 - Math.abs(k) * 0.7, k * 1.3, 0.4 + i * 0.3), V(3.4, 1.5, 0.7), PAL.black, R(28, k * 15, 0), 0); (vm.Cards = vm.Cards || []).push({ c, pp, cr: c.position.clone(), pr: pp.position.clone(), k }); } });
      E([[-8, 10.4], [-8, 4.4], [-22, 3.6], [-24, 4.2], [-24, 9.6], [-22, 10.2]], 4.6, C(0x3a1a20), { bevel: 1, round: true, soft: 1.2 });
      grip(-2, 3.8, PAL.bone, 11.4, 14, 5.4, 4); guard(0.6, 3.6, PAL.brass, 6.6, 4.4);
      part('deck', 10, 0, 11.6, () => { E([[6, 11.6], [14, 11.6], [14, 13.6], [6, 13.6]], 4, PAL.steelD, { bevel: 0.3 }); for (let i = 0; i < 3; i++) B(10, 0, 13.7 + i * 0.3, 8 - i, 2.6 - i * 0.4, 0.25, steelB); both((s) => Ty(10, 12.6, 1, 0.3, PAL.brass, s * 2.05)); });   // blade cassette on top
      Muzzle = V(34, 0, 8); Support = V(16, 0, 2); Sight = 15;
      break;
    }
    case 'Intervention': {   // after the CheyTac M200 as Modern Warfare 2 had it (NOTES 169): skeleton stock, long railed handguard, fluted barrel, big brake
      const eye = C(0x7CFF4A), gm = C(0x3a3d44), ink = C(0x1e1f24); gm.metal = 0.7;
      E([[-6, 3.6], [-6, 9.6], [14, 9.6], [14, 4.2], [10, 3.4]], 4.6, ink, { bevel: 0.5 });                                     // receiver
      E([[14, 4.2], [14, 8.8], [44, 8.8], [44, 4.8]], 5, gm, { bevel: 0.6, holes: [[[17, 5.4], [17, 7.6], [23, 7.6], [23, 5.4]], [[25, 5.4], [25, 7.6], [31, 7.6], [31, 5.4]], [[33, 5.4], [33, 7.6], [39, 7.6], [39, 5.4]]] });   // long handguard, cut out along both sides
      rail(-6, 14, 9.6, 2.6, ink); rail(14, 44, 8.8, 2.6, ink);                                                              // rails along the top, a step down onto the handguard
      T(14, 70, 2.8, 6.8, PAL.steelD); flutes(46, 68, 6.8, 2.8, 6, ink);                                                           // the fluted barrel, free of the handguard
      E(rect(69, 4.2, 77, 9.4), 4.4, ink, { bevel: 0.2 }); E(rect(69.6, 9.4, 76.4, 9.8), 3.4, PAL.steelD, { bevel: 0.1 }); for (let i = 0; i < 3; i++) both((s) => B(71 + i * 2.2, s * 2.12, 6.8, 1.1, 0.2, 3.4, PAL.black));   // the boxy muzzle brake and its ports
      part('bolt', -4, 0, 8.2, () => { T(-9.6, 2, 3.2, 8.2, PAL.steelD); Pt(1, -4, 3.2, 7.2, 1.4, 1.4, 5, PAL.steelD, R(0, 0, 55)); Ball(-4, 5.6, 5.6, 2.6, ink); });   // bolt and its knob
      guard(-2, 2.8, ink, 7, 4.2);
      grip(-4.1, 2.6, ink, 10.6, 20, 5.6, 4.2);
      E([[-6, 9.6], [-33, 9.6], [-36, 10.4], [-37.4, 8], [-37.4, -1.2], [-34, -1.8], [-30, -0.6], [-12, 2.2], [-6, 3.8]], 4, ink, { bevel: 0.6, holes: [[[-11, 4.6], [-30, 1.2], [-30, 7.8], [-11, 7.8]]] });   // skeleton stock
      E(rect(-29, 9.6, -13, 11.4), 3.6, gm, { bevel: 0.6 });                                                                   // cheek riser
      E(rect(-39.2, -1.6, -37.2, 10.6), 4.6, PAL.black, { bevel: 0.5 });                                                     // recoil pad
      Tz(-26, -5.4, -0.4, 1.2, PAL.steelD); E(rect(-28, -6.4, -24, -5.4), 2.6, ink, { bevel: 0.3 });                        // the rear monopod
      scope(-2, 27, 12.8, 3.6, PAL.black, eye, 0.55);   // a long scope; the eyepiece (and so the aimed view) is where the Black Cat's was
      both((s) => E([[24, 3.6], [40, 4.2], [40, 4.8], [24, 4.2]], 0.8, PAL.steelD, { y: s * 1.6, bevel: 0.15 })); Ty(41, 4.6, 1.6, 4.4, PAL.steelD);   // bipod folded under the handguard
      vm.MagRoot = group(6, 0, 3.4); into(vm.MagRoot, () => { E([[3, 0.4], [-3, 0.4], [-3, -4.6], [3, -4.6]], 3.4, ink, { bevel: 0.4 }); E([[3.2, -4.2], [-3.2, -4.2], [-3.2, -5.1], [3.2, -5.1]], 3.8, PAL.steelD, { bevel: 0.2 }); feed(-0.1, 0.5, 5.4, 3.2, 1.5); });
      Muzzle = V(77.5, 0, 6.8); Support = V(22, 0, 2.6); Sight = 13.6;
      break;
    }
    // ============================================================ ODDITIES: weapons that are not guns
    case 'Come-Back Kid': {   // (NOTES 541) two boomerangs, one in each fist: the lower arm is what you hold, the upper one points the way. (It was one, on a crossbow's stock with a spring)
      const wd = C(0xB8743A), dw = C(0x8A5028), paint = C(0xC23A28), cream = C(0xEFE0BC), lea = C(0x4A2C1C), teal = C(0x2F7F74); wd.grain = dw.grain = PAL.wood.grain;
      const bz = (t) => { const u = 1 - t, a = u * u * u, b = 3 * t * u * u, c = 3 * t * t * u, d = t * t * t; return [-5.4 * a - 1.2 * b + 1.4 * c + 24.5 * d, -10.8 * a + 3 * b + 9.8 * c + 10.6 * d]; };
      const wide = (t) => (t < 0.06 ? 3 + 1.6 * Math.sin(t / 0.06 * 1.5708) : t < 0.5 ? 4.6 + 1.5 * sst((t - 0.3) / 0.2) : 6.1 - 2.3 * sst((t - 0.55) / 0.4)) * (t > 0.94 ? Math.sqrt(Math.max(0.03, 1 - ((t - 0.94) / 0.063) ** 2)) : 1), sst = (x) => { const q = Math.max(0, Math.min(1, x)); return q * q * (3 - 2 * q); };
      // a stretch of it from t0 to t1: k as wide as it is, o0..o1 across it (-1 the inner edge, 1 the outer)
      const seg = (t0, t1, k = 1, n = 12, o0 = -1, o1 = 1) => { const A = [], Z = []; for (let i = 0; i <= n; i++) { const t = t0 + (t1 - t0) * i / n, p = bz(t), q = bz(Math.min(1, t + 0.004)), r = bz(Math.max(0, t - 0.004)), dx = q[0] - r[0], dz = q[1] - r[1], l = Math.hypot(dx, dz) || 1, nx = -dz / l, nz = dx / l, w = wide(t) / 2 * k; A.push([p[0] + nx * w * o1, p[1] + nz * w * o1]); Z.unshift([p[0] + nx * w * o0, p[1] + nz * w * o0]); } return A.concat(Z); };
      const one = () => part('boom', 0, 0, 0, () => {
        E(seg(0, 1, 1, 30), 1.9, wd, { bevel: 0.62 });                                                                    // one piece of wood, its edges planed off
        E(seg(0.4, 0.985, 1.13, 22, 0.5, 1), 0.7, PAL.steelL, { bevel: 0.24 });                                           // a steel edge let into the outside of the wing
        E(seg(0.43, 0.67, 0.62, 12), 2.08, dw, { bevel: 0.12 }); E(seg(0.455, 0.645, 0.36, 12), 2.2, teal, { bevel: 0.08 });   // a sunk panel at the bend, painted
        E(seg(0.70, 0.745, 1.03, 4), 2.06, cream, { bevel: 0.62 }); E(seg(0.745, 0.815, 1.03, 5), 2.06, paint, { bevel: 0.62 }); E(seg(0.815, 0.86, 1.03, 4), 2.06, cream, { bevel: 0.62 });   // painted bands
        E(seg(0.925, 1, 1.12, 7), 2.3, PAL.brass, { bevel: 0.5 }); E(seg(0, 0.05, 1.12, 5), 2.5, PAL.brass, { bevel: 0.5 });   // brass on both ends
        for (let i = 0; i < 9; i++) E(seg(0.07 + i * 0.034, 0.099 + i * 0.034, 1.07, 3), 2.5, i % 2 ? lea : dk(lea, 1.35), { bevel: 0.4 });   // leather wound round the grip
        const e = bz(0.53); Ty(e[0], e[1], 2.7, 2.7, PAL.brass); Ty(e[0], e[1], 1.7, 3.0, paint); both((sd) => { for (let i = 0; i < 5; i++) { const a = d2r(i * 72 + 90); Ball(e[0] + Math.cos(a) * 2.0, sd * 1.08, e[1] + Math.sin(a) * 2.0, 0.55, PAL.brass); } });   // a boss at the bend
        both((sd) => { for (const t of [0.885, 0.9]) { const q = bz(t); Ball(q[0], sd * 1.0, q[1], 0.7, PAL.brass); } });
      });
      one(); const g2 = group(2, -15, 0); sfx = '2'; into(g2, one); sfx = ''; vm.A.twin = g2; vm.MagRoot = vm.A.boom;
      (vm.gripSpecs = vm.gripSpecs || []).push({ x: 0.2, z: 1.6, len: 11.6, rake: 22, th: 4.7, w: 2.5 }); vm.handFit = { trigger: false };
      Muzzle = V(16, 0, 9); Support = V(1, -15, -4); Sight = 13;
      break;
    }
    case 'Whaler': {   // (NOTES 541) a brass deck gun cut down to be carried, a winch on its side with the line on it, one good harpoon
      const rope = C(0xCDA869), ropeD = C(0x8F6B3A), br = C(0xC08A3A), brD = C(0x8E5F24); br.metal = 0.95; brD.metal = 0.9;
      E([[-8, 3.6], [-8, 10], [-4, 10.8], [13, 10.8], [17, 9.6], [17, 3.6]], 5.2, PAL.steelD, { bevel: 0.9 }); plate([[-6, 4.8], [-6, 9.4], [1.6, 9.8], [1.6, 4.8]], 5.2, PAL.steel, 0.24);
      stock(-8, 9.8, PAL.wood, 20, 4.8, 9.8, 4.6, 5.6);
      T(17, 37.4, 6.6, 7.8, br); T(16.4, 19.4, 7.6, 7.8, brD); T(26.8, 28.6, 7.4, 7.8, brD); T(36.6, 38.2, 7.4, 7.8, brD); Cone(40, 7.8, 9.2, 4.6, br, false); T(41.6, 42.4, 9.4, 7.8, brD); T(42.2, 42.6, 6.4, 7.8, PAL.black);   // a short fat barrel with a bell to it
      for (const x of [17.9, 27.7]) for (let i = 0; i < 8; i++) { const a = d2r(i * 45 + 22); Ball(x, Math.cos(a) * 3.85, 7.8 + Math.sin(a) * 3.85, 0.85, PAL.steelL); }
      E([[17, 2.4], [34, 3.4], [35, 4.4], [34, 5.6], [17, 5.6]], 5, PAL.wood, { bevel: 1.1 }); for (let i = 0; i < 4; i++) both((sd) => B(21 + i * 3, sd * 2.54, 4, 0.7, 0.16, 2, PAL.woodD));
      // the winch: a drum on its left side between two brass cheeks, a crank on the outside, a ratchet wheel within
      T(4.6, 11.4, 2.6, 7.6, PAL.steelD, -3.4); part('winch', 8, -6, 7.6, () => {
        Ty(8, 7.6, 10.6, 0.7, br, -3.9); Ty(8, 7.6, 10.6, 0.7, br, -8.1); for (const y of [-3.9, -8.1]) for (let i = 0; i < 6; i++) { const a = d2r(i * 60); Ty(8 + Math.cos(a) * 3.7, 7.6 + Math.sin(a) * 3.7, 1.9, 0.78, PAL.black, y); }
        Ty(8, 7.6, 3, 5.4, PAL.steelL, -6); for (let i = 0; i < 12; i++) { const a = d2r(i * 30); B(8 + Math.cos(a) * 5.2, -3.4, 7.6 + Math.sin(a) * 5.2, 0.9, 0.5, 0.9, PAL.steelL, R(-i * 30, 0, 0)); }
        E([[7.2, 7.6], [8.8, 7.6], [8.5, 13.6], [7.5, 13.6]], 0.8, PAL.steelL, { y: -8.9, bevel: 0.2 }); Ty(8, 13.2, 1.8, 3.4, PAL.wood, -10.8); Ty(8, 7.6, 2.6, 1.2, brD, -8.9);
        part('coil', 8, -6, 7.6, () => { for (let i = 0; i < 6; i++) Ty(8, 7.6, 7.9 + (i % 2) * 0.3, 0.62, i % 2 ? rope : ropeD, -4.55 - i * 0.58); });
      });
      E([[2.2, 11.6], [5, 10.8], [5.4, 12], [3, 12.8]], 0.8, brD, { y: -3.4, bevel: 0.2 });   // the pawl that lets it turn one way
      Ty(39.4, 11.4, 2.6, 0.9, brD, -3.2); Ty(39.4, 11.4, 1.2, 1.3, PAL.steelL, -3.2); part('line', 0, 0, 0, () => hose([[8, -6, 11.5], [22, -4.8, 11.9], [39.4, -3.2, 12.6], [44.2, -2, 11.4], [43.4, -0.5, 9.1]], 0.95, rope));   // the line, over a roller at the mouth
      vm.MagRoot = group(42, 0, 7.8);
      into(vm.MagRoot, () => { T(-24, 3, 2.2, 0, PAL.wood); T(3, 9.4, 1.7, 0, PAL.steelL); T(1.8, 4.4, 2.9, 0, brD); for (let i = 0; i < 4; i++) T(-1.6 + i * 0.8, -0.9 + i * 0.8, 2.8, 0, i % 2 ? rope : ropeD);
        E([[8.6, 0], [10.4, 3.5], [12, 2.7], [20.6, 0], [12, -2.7], [10.4, -3.5]], 1.1, PAL.steelL, { bevel: 0.32 }); both((sd) => B(11.6, sd * 1.7, 0, 5.4, 0.55, 1.5, PAL.steelL, R(0, sd * 26, 0))); });
      grip(-2, 3.8, PAL.woodD, 11.4, 14, 5.4, 4); guard(0.6, 3.6, br, 6.6, 4.4);
      post(37.4, 11.4, 1.8); notch(-4, 10.8);
      Muzzle = V(60, 0, 7.8); Support = V(27, 0, 2.2); Sight = 13.2;
      break;
    }
    case 'Bear Trap': {
      const rust = C(0x6A3A26), jaw = (s) => { const o = []; for (let i = 0; i <= 8; i++) o.push([30 + i * 2, 7.4 + s * (i % 2 ? 5.4 + i * 0.25 : 2.6 + i * 0.3)]); o.push([46, 7.4 + s * 1.2], [30, 7.4 + s * 0.4]); return o; };
      E([[-8, 3.6], [-8, 10.4], [14, 10.4], [14, 3.6]], 5.4, PAL.steelD, { bevel: 0.8 });
      stock(-8, 10, PAL.woodD, 18, 4.5, 9.6, 4.4);
      T(14, 30, 9.6, 7.4, rust); Ring(16, 7.4, 10.2, 1, PAL.steelD); Ring(28.4, 7.4, 10.2, 1, PAL.steelD); rivets(18, 27, 7.4, 9.6, 3, 1, PAL.steelL);
      E(jaw(1), 7.4, PAL.steelL, { bevel: 0.2 }); E(jaw(-1), 7.4, PAL.steelL, { bevel: 0.2 });                               // sprung jaws, open
      Ty(30.4, 7.4, 3.4, 9, PAL.steelD); Ty(38, 7.4, 4.6, 3.6, Accent, 0, 0.8);                                             // hinge and pan
      for (let i = 0; i < 4; i++) Ring(31.4, 7.4, 4.2, 0.5, C(0x9a9aa2), 0, -3.4 + i * 0.5);
      grip(-2, 3.8, PAL.woodD, 11.4, 14, 5.4, 4); guard(0.6, 3.6, PAL.steelD, 6.6, 4.4);
      vm.MagRoot = group(6, 0, 3.6); into(vm.MagRoot, () => { for (let i = 0; i < 3; i++) { Ty(0, -0.8 - i * 1.9, 8.6, 1.1, PAL.steelL); Ty(0, -0.8 - i * 1.9, 3, 1.3, rust); } });
      hideAds(() => E([[4, 10.4], [12, 10.4], [18, 15.4], [8, 15.4]], 1.6, PAL.steelD, { bevel: 0.4, holes: [[[7, 11.4], [12, 11.4], [16, 14.4], [9.4, 14.4]]] }));   // carry loop
      Muzzle = V(47, 0, 7.4); Support = V(20, 0, 2); Sight = 17;
      break;
    }
    case 'Jack-in-the-Box': {
      const blue = C(0x2F4FA0), gold = C(0xE8C24A), red2 = C(0xA02A3A), face = C(0xF4EEE4);
      E(rect(-6, 3.6, 16, 14), 8, blue, { bevel: 0.8 });                                                                    // the painted tin box
      E(rect(-6.6, 13.2, 16.6, 14.6), 8.6, gold, { bevel: 0.3 }); E(rect(-6.6, 3, 16.6, 4.4), 8.6, gold, { bevel: 0.3 });
      both((s) => { E(star(5, 8.8, 3.3), 0.3, gold, { y: s * 4.08, bevel: 0.05 }); E(rect(-4.6, 5.6, 14.6, 12), 0.2, C(0xD8402A), { y: s * 4.02, bevel: 0.05, holes: [rect(-3.8, 6.4, 13.8, 11.2)] }); });
      Ty(-1, 9, 1.6, 3.4, PAL.steelL, 5.2); B(-1, 6.9, 7.2, 1, 0.9, 4.4, PAL.steelL); Ball(-1, 7.6, 5.2, 2.6, PAL.red);       // the crank
      Hol(16, 27, 9.4, 9, Accent); Ring(27, 9, 10.4, 1.1, gold); Ring(17, 9, 10, 0.8, gold);
      for (let i = 0; i < 5; i++) Ring(18.5 + i * 2.2, 9, 5.2, 0.7, PAL.steelL);                                             // the spring
      part('emit', 32, 0, 9, () => { Ball(32, 0, 9, 7.6, face); Ball(35.6, 0, 8.6, 2.4, PAL.red, 0.7); both((s) => { Ball(34.8, s * 1.9, 10.6, 1.2, PAL.black); Ball(30.6, s * 3.7, 10.6, 3.6, C(0xF07A2A)); }); E([[34.2, 6.4], [35.8, 5.6], [34.8, 7]], 3, PAL.red, { bevel: 0.2 }); });
      hideAds(() => { Pt(3, 31.4, 0, 15.4, 6.4, 6.4, 7.4, Accent); Ball(31.4, 0, 19.4, 2, gold, 1.2); });
      E([[-6, 12], [-6, 6], [-18, 5], [-20, 6], [-20, 11], [-18, 12]], 5, red2, { bevel: 1, round: true, soft: 1.2 });
      grip(-2, 3.8, red2, 11.4, 14, 5.4, 4); guard(0.6, 3.6, gold, 6.6, 4.4);
      vm.MagRoot = group(6, 0, 3.6); into(vm.MagRoot, () => { E(rect(-3.6, -6.6, 3.6, 0), 5.4, blue, { bevel: 0.5 }); E(rect(-3.9, -1.2, 3.9, 0), 5.8, gold, { bevel: 0.2 }); });
      Muzzle = V(37, 0, 9); Support = V(20, 0, 3); Sight = 16.2;
      break;
    }
    case 'William Tell': {
      const str = C(0xE8E0C8);
      E([[-8, 4], [-8, 8.6], [34, 8.6], [36, 7.4], [34, 5.4], [10, 4.2]], 3.6, PAL.wood, { bevel: 0.9 });                     // the tiller
      stock(-8, 8.4, PAL.woodD, 20, 4.5, 9, 4.2);
      E(rect(-6, 8.6, 30, 9.2), 1.6, PAL.steelD, { bevel: 0.1 });
      both((s) => { B(33, s * 8, 7.6, 3, 16.4, 1.7, PAL.steelD, R(0, s * 14, 0)); B(30.2, s * 17.6, 7.6, 2.4, 6, 1.4, PAL.steelL, R(0, s * 30, 0)); Ball(28.8, s * 20.2, 7.6, 1.4, PAL.brass); });   // the prod; its string is two runs the view model draws to wherever the string is (NOTES 177)
      vm.bow = { tips: [V(28.8, -20.2, 7.6), V(28.8, 20.2, 7.6)], nut: V(4, 0, 9.5), rest: V(28.8, 0, 7.6), col: str };
      part('quarrel', 20, 0, 10, () => { T(4, 35, 0.9, 10, C(0x8a5a32)); Cone(37, 10, 1.9, 4.4, PAL.steelL); both((s) => B(7, s * 0.6, 10.5, 5, 0.3, 1.5, PAL.red)); B(7, 0, 11, 5, 0.3, 1.2, PAL.red); });   // the bolt: gone when it is loosed, laid in the groove again on the reload
      E(rect(36, 3.6, 41.4, 11.4), 0.9, PAL.steelD, { bevel: 0.2, holes: [rect(37.2, 4.8, 40.2, 10.2)] });                  // stirrup
      Ty(4, 9.5, 2.6, 2.6, PAL.brass); E([[2, 4.2], [15, 3.2], [15, 2.6], [2, 3.4]], 1.2, PAL.steelL, { bevel: 0.2 });       // nut and tickler
      grip(-2, 4.2, PAL.woodD, 10.4, 14, 5, 3.8); guard(0.6, 4, PAL.steelD, 6.4, 4.2);
      vm.MagRoot = group(18, 0, 4.6); into(vm.MagRoot, () => { E([[-5, 0.2], [-5, -3.2], [5.4, -2.6], [6.4, -1.4], [6.4, 0.2]], 4, C(0x5a3a22), { bevel: 0.6 }); both((sd) => E(rect(-4.4, -3, -3.4, 0.4), 0.3, PAL.brass, { y: sd * 2.05 })); for (let i = 0; i < 3; i++) { T(-11, -4.6, 0.7, -1.5, C(0x8a5a32), (i - 1) * 1.15); B(-9.8, (i - 1) * 1.15, -1.5, 2.6, 0.25, 1.5, PAL.red); } });   // a leather quiver slung under the tiller, three spare bolts tail-out toward the hand (it was a plain box, NOTES 178)
      post(34.4, 8.6, 2.6); notch(-5, 8.8);
      Muzzle = V(41, 0, 10); Support = V(20, 0, 4); Sight = 11.9;
      break;
    }
    case 'Wrecking Ball': {
      const site = C(0xD8A020), iron = C(0x3A3C44);
      E([[-8, 3.6], [-8, 11], [14, 11], [14, 3.6]], 6, site, { bevel: 0.9 });                                               // winch housing
      for (let i = 0; i < 5; i++) both((s) => B(-5 + i * 4, s * 3.02, 7.2, 1.6, 0.1, 7, PAL.black, R(24, 0, 0)));              // hazard stripes
      hideAds(() => { Ty(3, 14.2, 8.4, 4.6, PAL.steelD); both((s) => Ty(3, 14.2, 10.4, 0.6, PAL.steelL, s * 2.6)); Ty(3, 14.2, 2.4, 7, PAL.red); for (let i = 0; i < 4; i++) Ty(3, 14.2, 8.9, 0.5, PAL.steelL, -1.5 + i); hose([[6, 0, 17.6], [24, 0, 15], [40, 0, 13.2]], 1, PAL.steelL); });   // chain drum
      E([[14, 4.6], [14, 9.6], [40, 12], [40, 9.8]], 3, site, { bevel: 0.5, holes: [[[17, 6.4], [17, 8.8], [25, 9.4]], [[27, 8.2], [27, 10], [36, 10.6]]] });   // the boom
      Ty(40, 11, 4.4, 3.6, PAL.steelD); Ty(40, 11, 1.4, 4.4, PAL.steelL);
      hose([[40, 0, 13.2], [42.2, 0, 11], [42.2, 0, 6.4]], 1, PAL.steelL);
      part('emit', 42.2, 0, 1, () => { Ball(42.2, 0, 0.4, 11, iron); Tz(42.2, 5.2, 6.8, 2.4, PAL.steelD); Ball(40.4, -2.4, 3, 2.6, C(0x6a6e7a)); });
      E([[-8, 10.4], [-8, 4.4], [-22, 4], [-24, 4.6], [-24, 9.8], [-22, 10.4]], 5, PAL.black, { bevel: 1, round: true, soft: 1.2, holes: [[[-11, 8.6], [-11, 6], [-20, 5.6], [-20, 8.6]]] });
      grip(-2, 3.8, PAL.black, 11.4, 14, 5.4, 4); guard(0.6, 3.6, PAL.steelD, 6.6, 4.4);
      vm.MagRoot = group(5, 0, 3.6); into(vm.MagRoot, () => { E(rect(-4, -6, 4, 0), 5, PAL.steelD, { bevel: 0.5 }); E(rect(-4.3, -3.6, 4.3, -2.2), 5.3, site, { bevel: 0.1 }); });
      Muzzle = V(44, 0, 6); Support = V(22, 0, 5); Sight = 15.5;
      break;
    }
    case 'Hall of Mirrors': {
      const lac = C(0x3A2A4A), mir = C(0xDDEBFF), prism = C(0xFFD0F4); mir.metal = 1;
      E([[-8, 3.6], [-8, 10.6], [12, 10.6], [16, 8.4], [16, 3.6]], 5.2, lac, { bevel: 1 });
      E(rect(-9, 10, 13, 11.2), 5.8, PAL.brass, { bevel: 0.3 }); E(rect(-9, 3, 17, 4.2), 5.8, PAL.brass, { bevel: 0.3 });
      both((s) => { E(star(2, 7.2, 2.6, 4, 0.4), 0.3, mir, { y: s * 2.66, bevel: 0.04 }); for (let i = 0; i < 3; i++) B(-5 + i * 1.4, s * 2.66, 7.2, 0.5, 0.1, 4.6 - i, Accent, null, 0.8); });
      T(16, 34, 4.6, 7.4, PAL.brass); for (let i = 0; i < 3; i++) Ring(20 + i * 6, 7.4, 6.4, 0.8, Accent, 1.2);              // lens tube
      hideAds(() => { B(40, 0, 11.7, 10, 6.4, 0.5, mir, R(-10, 0, 0)); B(40, 0, 12, 10.6, 7, 0.3, PAL.brass, R(-10, 0, 0)); B(35.6, 0, 12.2, 1.4, 3, 2.6, PAL.brass); });   // three mirrors round the prism
      Ring(35.4, 7.4, 11.6, 1.2, PAL.brass); T(34, 36, 6, 7.4, PAL.brass);                                                  // the yoke that holds them
      both((s) => { B(40, s * 5.2, 5.6, 10, 0.5, 6.4, mir, R(0, s * 12, 0)); B(40, s * 5.5, 5.6, 10.6, 0.3, 7, PAL.brass, R(0, s * 12, 0)); });
      part('emit', 39, 0, 7.4, () => { Cone(41, 7.4, 5, 5, prism, true, 0, 2.4); Cone(36.4, 7.4, 5, 4.4, prism, false, 0, 2.4); });
      stock(-8, 10, C(0x5A2A4A), 18, 4.5, 9.4, 4.4);
      grip(-2, 3.8, C(0x2A1A34), 11.4, 14, 5.4, 4); guard(0.6, 3.6, PAL.brass, 6.6, 4.4);
      vm.MagRoot = group(6, 0, 3.6); into(vm.MagRoot, () => { Tz(0, -7, 0, 5, Accent, 0, 1.6); Tz(0, -7.8, -7, 5.4, PAL.brass); Tz(0, -0.6, 0.4, 5.4, PAL.brass); });
      Muzzle = V(45, 0, 7.4); Support = V(20, 0, 2.6); Sight = 15;
      break;
    }
    case 'Calliope': {
      const lacq = C(0x7A1F2A), cop = C(0xB87333);
      E([[-8, 3.6], [-8, 11], [14, 11], [14, 3.6]], 6.4, lacq, { bevel: 0.9 });
      E(rect(-9, 10.4, 15, 11.6), 7, PAL.brass, { bevel: 0.3 }); E(rect(-9, 3, 15, 4.2), 7, PAL.brass, { bevel: 0.3 });
      for (let i = 0; i < 5; i++) { const y = (i - 2) * 1.5, len = 22 + (2 - Math.abs(i - 2)) * 7; Hol(14, 14 + len, 2.3, 7, PAL.brass, y * 1.3); Ring(14 + len - 0.6, 7, 2.8, 0.5, PAL.steelL, 0, y * 1.3); B(17, y * 1.3, 8.3, 2, 1.2, 0.3, PAL.black); }   // the front rank
      for (let i = 0; i < 4; i++) { const y = (i - 1.5) * 1.9, len = 15 + (1.5 - Math.abs(i - 1.5)) * 6; Hol(14, 14 + len, 1.9, 9.6, cop, y); Ring(14 + len - 0.5, 9.6, 2.4, 0.4, PAL.steelL, 0, y); }   // the back rank, shorter
      for (let i = 0; i < 8; i++) B(-5.6 + i * 2.3, 0, 11.9, 1.9, 4.6, 0.5, i % 3 === 1 ? PAL.black : PAL.bone);              // the keys
      E(rect(12.6, 0.2, 17.4, 5.6), 4.6, PAL.brass, { bevel: 0.3 }); Tz(26, 4.8, 6.2, 1.4, PAL.brass); Tz(20, 4.8, 6.2, 1.4, PAL.brass);   // the boiler hangs from the body and feeds the ranks
      T(16, 30, 5.6, 2.2, cop); Ball(16, 0, 2.2, 5.6, cop); Ball(30, 0, 2.2, 5.6, cop); Ring(23, 2.2, 6, 0.8, PAL.brass); Ty(23, 2.2, 3, 0.5, PAL.bone, 2.9);   // the boiler
      hideAds(() => { Tz(8, 11.6, 15.6, 1.6, PAL.brass); Ball(8, 0, 16.2, 2.6, PAL.brass); });                              // steam whistle
      for (let i = 0; i < 4; i++) E(rect(-20 + i * 3, 4.6 + (i % 2) * 0.5, -17.6 + i * 3, 10.2 - (i % 2) * 0.5), 5.4 - (i % 2) * 0.9, C(0x5a3a22), { bevel: 0.3 });   // bellows
      E(rect(-22.4, 4.2, -20, 10.6), 5.8, lacq, { bevel: 0.4 });
      grip(-2, 3.8, C(0x3a1418), 11.4, 14, 5.4, 4); guard(0.6, 3.6, PAL.brass, 6.6, 4.4);
      vm.MagRoot = group(7, 0, 3.6); into(vm.MagRoot, () => { Tz(0, -7.4, 0, 5.4, cop); Tz(0, -8.2, -7.4, 5.8, PAL.brass); });
      Muzzle = V(50.5, 0, 7.6); Support = V(23, 0, 0); Sight = 13.6;
      break;
    }
    case 'Lariat': {
      const rope = C(0xC9A56A), lea = C(0x6A4A2A);
      E([[-8, 4], [-8, 9.6], [12, 9.6], [14, 8], [14, 4]], 4.4, PAL.wood, { bevel: 0.9 });
      E(rect(-9, 9, 13, 10), 4.8, PAL.steelD, { bevel: 0.2 });
      T(14, 30, 2.6, 7.4, PAL.steelD); Ring(16, 7.4, 3.8, 0.7, PAL.brass); Ring(29.4, 7.4, 3.8, 0.7, PAL.brass);
      hideAds(() => { T(-3, 8.6, 2.4, 13.2, PAL.woodD); { const P = []; for (let a = 0; a <= Math.PI * 2 * 7; a += 0.3) P.push([-2.4 + (a / (Math.PI * 2)) * 1.55, Math.cos(a) * 2.6, 13.2 + Math.sin(a) * 2.6]); hose(P, 1.3, rope); }   /* one rope wound round the spool */ both((s) => Ring(-3.2 + s * 0 + (s > 0 ? 11.6 : 0), 13.2, 7.4, 0.7, PAL.brass)); });   // the coil
      Ring(36, 7.4, 13.5, 1.1, rope); Ball(36, 0, 0.7, 2.2, rope); hose([[9, 0, 11.4], [20, 0, 9.4], [30, 0, 7.6], [36, 0, 1.4]], 0.9, rope);   // the loop, ready
      E([[-8, 9.2], [-8, 4.6], [-20, 3.4], [-22, 4], [-22, 8.6], [-20, 9.2]], 4.2, lea, { bevel: 1, round: true, soft: 1.2 }); for (let i = 0; i < 4; i++) both((s) => Ball(-11 - i * 2.6, s * 2.14, 6.6, 0.8, PAL.brass));
      grip(-2, 4.2, lea, 11, 14, 5.2, 4); guard(0.6, 4, PAL.brass, 6.4, 4.2);
      vm.MagRoot = group(6, 0, 4); into(vm.MagRoot, () => { for (let i = 0; i < 4; i++) Ty(0, -1.6 - i * 1.5, 6 - i * 0.3, 1.2, rope); });
      Muzzle = V(37, 0, 7.4); Support = V(18, 0, 3.4); Sight = 11.4;
      break;
    }
    case 'Loaded Dice': {
      const felt = C(0x1F5A3A), lea = C(0x6A3A22), ivory = C(0xF4F0E6);
      E([[-8, 3.6], [-8, 10.4], [12, 10.4], [12, 3.6]], 5, felt, { bevel: 0.9 });
      E(rect(-9, 9.8, 13, 11), 5.6, PAL.brass, { bevel: 0.3 }); E(rect(-9, 3, 13, 4.2), 5.6, PAL.brass, { bevel: 0.3 });
      T(12, 30, 10.6, 7.6, lea); Ring(13.6, 7.6, 11.2, 1, PAL.brass); Ring(29, 7.6, 11.4, 1.1, PAL.brass); T(29.6, 30.3, 9.2, 7.6, PAL.black);   // the cup
      for (let i = 0; i < 6; i++) { const a = d2r(i * 60 + 30); Ball(21, Math.cos(a) * 5.3, 7.6 + Math.sin(a) * 5.3, 1, PAL.brass); }
      // (NOTES 540) two dice lying in its mouth: they are what is thrown, and what you drop back in
      vm.MagRoot = group(31.4, 0, 7.6); into(vm.MagRoot, () => { const die = (n, x, y, z) => part(n, x, y, z, () => { const h = 2.3, pip = (a, b, c) => Ball(x + a, y + b, z + c, 0.95, PAL.black); B(x, y, z, 4.6, 4.6, 4.6, ivory);
        Ball(x + h, y, z, 1.6, PAL.red); for (const k of [-1, 1]) { pip(-h, k * 1.1, k * 1.1); pip(k * 1.1, h, k * 1.1); pip(k * 1.2, k * 1.2, h); pip(k * 1.2, -k * 1.2, h); pip(k * 1.2, k * 1.2, -h); pip(k * 1.1, -h, -k * 1.1); } pip(0, h, 0); pip(0, -h, 0); pip(0, 0, h); });
        die('die0', 0.4, -2.4, 1.3); die('die1', 1.2, 2.5, -1.4); });
      both((s) => { B(2, s * 2.56, 7.2, 4.4, 0.1, 4.4, ivory); for (const [dx, dz] of [[-1.2, 1.2], [1.2, -1.2], [0, 0], [-1.2, -1.2], [1.2, 1.2]]) Ball(2 + dx, s * 2.64, 7.2 + dz, 0.8, PAL.black); });   // a five on each side
      E([[-8, 10], [-8, 4.4], [-20, 4], [-22, 4.6], [-22, 9.4], [-20, 10]], 4.6, felt, { bevel: 1, round: true, soft: 1.2 });
      grip(-2, 3.8, C(0x2A1A14), 11.4, 14, 5.4, 4); guard(0.6, 3.6, PAL.brass, 6.6, 4.4);
      Muzzle = V(35, 0, 7.6); Support = V(20, 0, 2); Sight = 15;
      break;
    }
    case 'House Edge': {
      const felt = C(0x14532D), chips = [C(0xC8302A), C(0xF2F2F2), C(0x1F7A4A), C(0x1A1A1E), C(0x2A5AC8)];
      E([[-8, 3.6], [-8, 10], [20, 10], [22, 8.4], [22, 3.6]], 4.6, felt, { bevel: 0.8 });
      E(rect(-9, 9.4, 21, 10.6), 5, PAL.brass, { bevel: 0.25 }); E(rect(-9, 3, 23, 4.2), 5, PAL.brass, { bevel: 0.25 });
      T(22, 33, 2.8, 7.4, PAL.steelD); T(30, 35, 4, 7.4, PAL.brass); B(35.1, 0, 7.4, 0.4, 3.2, 0.9, PAL.black);              // the barrel ends in a coin slot
      both((s) => { Ty(12, 6.8, 6.2, 0.3, C(0x2A1A14), s * 2.36); Ty(12, 6.8, 4.6, 0.34, PAL.red, s * 2.4); Ty(12, 6.8, 1.6, 0.5, PAL.brass, s * 2.46); for (let i = 0; i < 6; i++) { const a = d2r(i * 60); Ball(12 + Math.cos(a) * 2.65, s * 2.5, 6.8 + Math.sin(a) * 2.65, 0.7, i % 2 ? PAL.bone : PAL.black); } });   // a roulette wheel on each side
      hideAds(() => { for (let k = 0; k < 4; k++) { const a = d2r(k * 90 + 45); Tz(4 + Math.cos(a) * 2.7, 10.6, 20, 0.5, PAL.brass, Math.sin(a) * 2.7); } part('mag', 4, 0, 10.9, () => { for (let i = 0; i < 8; i++) { Tz(4, 10.9 + i * 1.08, 11.84 + i * 1.08, 4.7, chips[i % 5]); for (let k = 0; k < 4; k++) { const a = d2r(k * 90 + i * 23); B(4 + Math.cos(a) * 2.18, Math.sin(a) * 2.18, 11.37 + i * 1.08, 0.5, 0.9, 0.96, chips[(i + 1) % 5], R(0, k * 90 + i * 23, 0)); } } }); part('lid', 1.2, 0, 20.1, () => { Tz(4, 20, 20.8, 5.8, PAL.brass); Tz(4, 20.8, 21.3, 3.2, PAL.brass); B(1.1, 0, 20.2, 0.9, 2.2, 0.9, PAL.steelD); }); });   // the chip tube: its stack is what the gun is loaded with (NOTES 565), and its cap is hinged at the back
      Tz(4, 10.2, 10.9, 5.8, PAL.brass);
      vm.MagRoot = vm.A.mag; E([[19, 3.6], [14, 3.6], [14.5, -2.6], [18, -2.6]], 3.4, PAL.black, { bevel: 0.8 }); E(rect(14.3, -3.4, 18.2, -2.6), 3.8, PAL.brass, { bevel: 0.2 });   // the fore grip
      wireStock(-8, 7, PAL.steelD, 16, 7);
      grip(-2, 3.8, PAL.black, 11.4, 14, 5.4, 4); guard(0.6, 3.6, PAL.brass, 6.6, 4.4);
      post(31, 9.4, 1.8); notch(-5, 10.2);
      Muzzle = V(35.6, 0, 7.4); Support = V(16.6, 0, -1); Sight = 11.4;
      break;
    }
    case 'Sawbones': {
      const glass = C(0xD8EEF2), blood = C(0xC8302A);
      E([[-6, 3.4], [-6, 6.6], [13, 6.6], [13, 3.4]], 3.6, PAL.steelL, { bevel: 0.6 });                                     // nickel frame
      T(-4, 16, 5.8, 9.4, glass, 0, 0.25); T(-3, 9, 4.7, 9.4, blood, 0, 0.9); T(9, 9.6, 4.9, 9.4, PAL.black);                // the syringe, and what is in it
      for (let i = 0; i < 6; i++) Ring(-1 + i * 2.8, 9.4, 6, 0.22, PAL.steelD);
      T(16, 18.6, 3.2, 9.4, PAL.steelL); T(18.6, 31, 0.7, 9.4, PAL.steelL); Cone(32, 9.4, 0.7, 2, PAL.steelL); Ring(16.3, 9.4, 6.2, 0.7, PAL.steelL);
      B(-4.6, 0, 9.4, 0.9, 9, 1.6, PAL.steelL); T(-11, -4, 1.4, 9.4, PAL.steelL); T(-12.4, -11, 4.4, 9.4, PAL.steelL); T(-12.7, -12.3, 4.8, 9.4, PAL.steelD);   // finger flange, plunger and its thumb press
      both((s) => { B(5, s * 1.84, 5, 3.2, 0.1, 1, blood); B(5, s * 1.84, 5, 1, 0.1, 3.2, blood); });                        // the red cross
      grip(-2, 3.6, PAL.bone, 10.4, 14, 5, 3.8); guard(0.6, 3.4, PAL.steelL, 6.4, 4.2);
      vm.MagRoot = group(-3.4, 0, -4); into(vm.MagRoot, () => { Tz(0, -2, 0, 2.6, blood, 0, 0.6); Tz(0, -2.8, -2, 3, PAL.steelL); });
      Muzzle = V(34, 0, 9.4); Support = V(-1, -4.5, -4); Sight = 13.8;
      break;
    }
    case 'Tilt': {
      const cab = C(0x2A2A6A), hot = C(0xFF4A8A), lit = C(0xFFE040);
      E([[-8, 3.6], [-8, 10.4], [22, 10.4], [26, 8], [26, 3.6]], 5.6, cab, { bevel: 0.9 });
      E(rect(-9, 3, 27, 4.2), 6.2, C(0xE8C24A), { bevel: 0.3 });
      both((s) => { E(star(2, 7.2, 2.4), 0.3, hot, { y: s * 2.86, bevel: 0.04, glow: 0.6 }); Ty(13, 7.2, 5.4, 0.6, PAL.red, s * 2.9); Ty(13, 7.2, 3.4, 0.8, PAL.bone, s * 3); Ball(13, s * 3.3, 7.2, 1.8, lit, 1.6); Ty(21, 6.6, 3.6, 0.6, C(0x2A9AD8), s * 2.9); Ball(21, s * 3.2, 6.6, 1.3, lit, 1.6); });   // bumpers
      Hol(-4, 34, 4.8, 12.8, C(0xCFE6F2)); Ball(9, 0, 12.8, 3.7, PAL.steelL); Ring(34, 12.8, 5.6, 0.9, PAL.steelL); Ring(-4, 12.8, 5.6, 0.9, PAL.steelL);   // the launch lane and a ball in it
      hideAds(() => { T(-12, -4, 1.4, 12.8, PAL.steelL); Ball(-13, 0, 12.8, 3.4, PAL.black); for (let i = 0; i < 4; i++) Ring(-10.4 + i * 1.5, 12.8, 3, 0.5, PAL.steelL); });   // the plunger
      E([[15, 3.8], [29, 1.2], [29.8, 2.6], [16, 5.4]], 2.6, PAL.red, { bevel: 0.7, round: true, soft: 1.2 }); Ty(16.4, 4.4, 2.2, 3.2, PAL.steelL);   // a flipper for a fore-grip
      stock(-8, 10, C(0x1A1A44), 14, 4, 9, 4.4);
      grip(-2, 3.8, PAL.black, 11.4, 14, 5.4, 4); guard(0.6, 3.6, PAL.steelL, 6.6, 4.4);
      vm.MagRoot = group(7, 0, 3.6); into(vm.MagRoot, () => { E(rect(-5, -4.6, 5, 0), 3.8, C(0x1A1A44), { bevel: 0.4 }); for (let i = 0; i < 3; i++) Ball(-3 + i * 3, 0, -5, 3, PAL.steelL); });
      Muzzle = V(35, 0, 12.8); Support = V(22, 0, 2.6); Sight = 17.8;
      break;
    }
    case 'Poltergeist': {
      const dusk = C(0x2A2030), ecto = C(0xBFF7EA);
      E([[-8, 3.6], [-8, 10.4], [12, 10.4], [12, 3.6]], 5.4, dusk, { bevel: 1 });
      E(rect(-9, 3, 13, 4.2), 6, PAL.brass, { bevel: 0.3 });
      E([[-6, 10.4], [9, 10.4], [14, 11.5], [9, 12.6], [-6, 12.6]], 6.8, PAL.woodL, { bevel: 0.4 }); Tz(3, 12.6, 13, 3.4, PAL.brass); Tz(3, 12.9, 13.2, 2.4, Accent, 0, 1.6);   // a planchette for a top plate
      T(12, 25, 7.8, 7.4, ecto, 0, 0.3); T(11.4, 12.6, 8.6, 7.4, PAL.brass); T(24.4, 25.6, 8.6, 7.4, PAL.brass);            // the jar
      part('emit', 18.5, 0, 7.4, () => { Ball(18.5, 0, 7.4, 5.2, Accent, 2.6); Ball(20.6, 0, 8.6, 2.2, C(0xEAFFF8), 3); both((s) => Ball(19.6, s * 1.2, 7.8, 0.9, PAL.black)); });   // and who is in it
      both((s) => E([[25.6, 6.6], [40, 6.9], [42.4, 7.4], [40, 7.9], [25.6, 8.2]], 0.9, PAL.steelL, { y: s * 2.6, bevel: 0.2, glow: 0.5 }));   // tuning-fork prongs
      for (let i = 0; i < 3; i++) Ring(27.4 + i * 2, 7.4, 7 - i * 0.6, 0.6, C(0xC06A30));
      hideAds(() => { Tz(-4, 12.6, 15.6, 1.6, PAL.bone); Ball(-4, 0, 16.5, 1.5, C(0xFFD060), 3); });                        // a candle
      stock(-8, 10, C(0x3A2A20), 18, 5, 9.4, 4.4);
      grip(-2, 3.8, PAL.bone, 11.4, 14, 5.4, 4); guard(0.6, 3.6, PAL.brass, 6.6, 4.4);
      vm.MagRoot = group(5, 0, 3.6); into(vm.MagRoot, () => { Tz(0, -7, 0, 5, ecto, 0, 0.3); Tz(0, -6, -1, 3, Accent, 0, 2.2); Tz(0, -7.8, -7, 5.4, PAL.brass); });
      Muzzle = V(43, 0, 7.4); Support = V(19, 0, 2.6); Sight = 14.4;
      break;
    }
    case 'Bullwhip': {
      const hide = C(0x6A4226), dark = C(0x3A2214), fall = C(0x9A7A4A), stockC = C(0x5A3520);
      // the stock of the whip is what the fist is round: it runs up out of the hand, and the thong hangs coiled from the top of it
      grip(-2, 4.2, stockC, 11.4, 14, 4.6, 3.8); vm.handFit = { trigger: false };   // a whip's handle: no trigger, the whole hand closes on it
      { const c = (t) => [-2 + 3.6 * t, 4 + 9.9 * t], sec = (t, k = 1) => [(1.75 - 0.25 * t) * k, (2.3 - 0.6 * t) * k];   // the handle: round, tapering up, plaited in bands
        sculpt('whiph', () => sweepSide(c, (t) => sec(t), 2.2, 24, 20), stockC);
        for (let i = 0; i < 6; i++) { const t = 0.1 + (i / 5) * 0.78; sculpt('whipb' + i, () => sweepSide(c, (u) => sec(u, 1.1), 2.2, 2, 20, t - 0.022, t + 0.022), dark); } }
      Ball(-5.4, 0, -8.6, 4.2, PAL.brass); sculpt('whipf', () => sweepSide((t) => [-2 + 3.6 * t, 4 + 9.9 * t], (t) => [(1.75 - 0.25 * t) * 1.14, (2.3 - 0.6 * t) * 1.14], 2.2, 2, 20, 0.95, 1.03), PAL.brass);   // pommel and ferrule
      const loop = [[1.9, 0, 14.4], [6, 0, 17.4], [13, 0, 17.6]]; for (let a = 80; a >= -470; a -= 30) { const k = (80 - a) / 550, r = 7.6 - k * 2; loop.push([19 + Math.cos(d2r(a)) * r, -1.4 + k * 2.8, 10 + Math.sin(d2r(a)) * r]); }
      // the thong in coils, the fall and the cracker, in their own group: the lash hides them and draws the thong unrolling
      const L = loop[loop.length - 1], fallPts = [[L[0] + 3, L[1] + 0.3, L[2] - 4.6], [L[0] + 7, L[1] + 0.5, L[2] - 3]];
      vm.WhipCoil = group(0, 0, 0); into(vm.WhipCoil, () => { hose(loop, 1.5, hide); hose([L, ...fallPts], 0.7, fall); Ball(L[0] + 7.4, L[1] + 0.5, L[2] - 2.8, 1.2, PAL.bone); });
      vm.whipPts = loop.concat(fallPts);
      hose([[-5.4, 0, -10.2], [-8.4, 0, -13.6], [-4.4, 0, -15.4], [-3, 0, -10.6]], 0.6, fall);                                // wrist loop
      vm.MagRoot = group(0, 0, 0);
      Muzzle = V(22, 0, 14); Support = V(-1, -4.5, -4); Sight = 19.4;
      break;
    }
    case 'Live Wire': {
      const cop = C(0xC8823A), jar = C(0x8FD0E8);
      E([[-8, 3.6], [-8, 10], [14, 10], [14, 3.6]], 5.2, PAL.woodD, { bevel: 0.8 });
      E(rect(-9, 9.4, 15, 10.6), 5.8, PAL.brass, { bevel: 0.3 }); E(rect(-9, 3, 15, 4.2), 5.8, PAL.brass, { bevel: 0.3 });
      stock(-8, 9.6, PAL.wood, 18, 4.5, 9.4, 4.2);
      Hol(14, 34, 4.8, 7.4, cop); for (let i = 0; i < 4; i++) Ring(17 + i * 5, 7.4, 6.2, 1.1, PAL.bone);                     // launch tube and its insulators
      vm.MagRoot = group(34, 0, 7.4); into(vm.MagRoot, () => { T(-16, 12, 1.4, 0, cop); Cone(14.6, 0, 2.6, 6, Accent, true, 0, 2); Ball(-16, 0, 0, 3.4, Accent, 2.2); for (const x of [2, 6, 10]) Ring(x, 0, 2.6, 0.5, PAL.bone); });   // the rod
      hideAds(() => { for (let i = 0; i < 2; i++) { Tz(-2 + i * 7, 10.6, 14.6, 4.4, jar, 0, 0.25); Tz(-2 + i * 7, 14.6, 15.4, 4.8, PAL.black); Tz(-2 + i * 7, 15.4, 16.4, 1, PAL.brass); Tz(-2 + i * 7, 11, 13.8, 1.2, cop, 0, 0.4); } hose([[-2, 0, 16.2], [1.5, 0, 17.6], [5, 0, 16.2]], 0.5, PAL.black); });   // battery jars
      hose([[5, 2.2, 14], [10, 2.8, 11], [15, 2.6, 8]], 0.5, PAL.black);
      grip(-2, 3.8, PAL.woodD, 11.4, 14, 5.4, 4); guard(0.6, 3.6, PAL.brass, 6.6, 4.4);
      Muzzle = V(55, 0, 7.4); Support = V(22, 0, 2.6); Sight = 12.4;
      break;
    }
    case 'Tumbleweed': {
      // A prairie bowler: a little oak cask the weed is wound through, a hand crank on its flank, a tin chute that opens
      // into a brass bell with the next tumbleweed stuffed in its mouth (loaded from the front), open sights along the top.
      const oak = C(0xA0703E), oakD = C(0x6A4626), tin = C(0xB9B2A0), dry = C(0x9C7A44), dryD = C(0x6E5530); oak.grain = 1; oakD.grain = 1;
      const weed = (x, y, z, d) => { Ball(x, y, z, d * 0.55, dryD); for (let i = 0; i < 9; i++) Pt(8, x, y, z, d * 0.06, d, d, i % 3 ? dry : (i % 2 ? Accent : dryD), R(i * 37, i * 61, i * 23)); };   // a ball of dry twigs
      T(-6, 15, 11.6, 7.6, oak); T(-6.8, -5.6, 10.4, 7.6, oakD); T(14.6, 15.8, 10.4, 7.6, oakD);                                     // the cask and its heads
      for (let i = 0; i < 12; i++) { const a = d2r(i * 30); B(4.5, Math.cos(a) * 5.82, 7.6 + Math.sin(a) * 5.82, 20.6, 0.26, 0.5, dk(oak, 0.8), R(0, 0, -i * 30)); }   // the joins between its staves (rolled round the cask; they were pitched out like spokes)
      for (const x of [-3.6, 4.5, 12.6]) { Ring(x, 7.6, 12.4, 1.3, PAL.steelD); for (let i = 0; i < 6; i++) { const a = d2r(i * 60 + 30); Ball(x, Math.cos(a) * 6.1, 7.6 + Math.sin(a) * 6.1, 0.6, PAL.steelL); } }   // iron hoops, riveted
      // the crank, on the side you see: an axle out of the cask, a forged arm and a turned wooden knob
      Ty(4.5, 7.6, 2.6, 2.4, PAL.steelD, -6.6); Ty(4.5, 7.6, 3.4, 0.8, PAL.brass, -7.6);
      part('crank', 4.5, -8.2, 7.6, () => { B(4.5, -8.2, 4.4, 1.2, 0.9, 7.4, PAL.steelD); Ty(4.5, 1.2, 1.4, 2.2, PAL.steelD, -9.2); Ty(4.5, 1.2, 2.2, 3.6, oakD, -11.6); Ball(4.5, -13.5, 1.2, 1.8, oakD); });
      // the chute and the bell it opens into, with the next weed sitting in the mouth
      Hol(15.6, 24, 8.4, 7.6, tin); Ring(16.6, 7.6, 9.4, 1, PAL.brass); Ring(23.4, 7.6, 9.4, 1, PAL.brass);
      for (const y of [-1, 1]) B(20, y * 4.3, 7.6, 6.6, 0.3, 1.2, PAL.steelL);                                                         // rivet straps
      Cone(28, 7.6, 14.6, 8.4, PAL.brass, false); Ring(32.1, 7.6, 14.8, 1.1, dk(PAL.brass, 0.8)); Hol(24, 32, 14.2, 7.6, C(0x3A2A1A));   // the bell, dark inside
      vm.MagRoot = group(27.4, 0, 7.6); into(vm.MagRoot, () => weed(0, 0, 0, 6.8));                                    // the next weed, stuffed in the bell
      // open sights along the top: a brass strap down the cask with a notch at the back, a bead on the bell's lip
      B(4.5, 0, 13.7, 16, 2.4, 0.7, PAL.brass); for (const x of [-2.4, 11.4]) Ball(x, 0, 14.1, 0.9, PAL.steelL);
      // the notch stands on a little base and the bead is short, so both tops sit just under the line you aim along (16.05)
      B(-3.4, 0, 14.45, 1.2, 3.4, 0.9, PAL.steelD); notch(-3.4, 14.9, 3.4, PAL.steelD); post(30.6, 14.6, 1.15, PAL.brass);
      // twine wound round the cask between the hoops
      for (const x of [0.4, 8.6]) Ring(x, 7.6, 12.1, 1.6, C(0x8A7A50));
      // hold: a pistol grip under the cask, a fore grip under the chute, a real stock behind
      grip(-1.2, 2.6, oakD, 11.4, 14, 5.4, 4); guard(1.4, 2.4, PAL.brass, 6.6, 4.4);
      E([[16.6, 3.8], [23, 3.8], [22.2, -3.4], [17.6, -3.4]], 3.6, oakD, { bevel: 0.9 }); for (let i = 0; i < 4; i++) B(20, 0, 2.2 - i * 1.5, 5.2, 3.8, 0.35, dk(oakD, 0.7));
      stock(-6.8, 10.8, oak, 19, 3, 9, 4.4, 5.4);
      Muzzle = V(32.4, 0, 7.6); Support = V(20, 0, 1.6); Sight = 15.6;
      break;
    }
    case 'Gusher': {
      const tank = C(0x1C1C20), body = C(0x3A3A40);
      E([[-8, 3.6], [-8, 10], [16, 10], [16, 3.6]], 5.2, body, { bevel: 0.8 });
      { const can = () => { T(-11, 11, 4.2, 0, tank); Ball(-11, 0, 0, 4.2, tank); Ball(11, 0, 0, 4.2, tank); T(-13.8, -12.6, 2.2, 0, Accent); for (const x of [-7.6, 0, 7.6]) Ring(x, 0, 4.4, 0.6, dk(tank, 1.6)); T(1.6, 6, 4.34, 0, Accent); };   // drums of crude along the sides (NOTES 540: the left one is what you change; it was a brass can underneath)
        into(group(1, 4.9, 6.6), can); Ring(-3, 6.6, 4.7, 0.7, Accent, 0, 4.9); Ring(5, 6.6, 4.7, 0.7, Accent, 0, 4.9);
        vm.MagRoot = group(1, -4.9, 6.6); into(vm.MagRoot, can); for (const x of [-4.6, 9.2]) hose([125, 95, 60, 30, 0, -30, -60, -95, -125].map((q) => [x, -4.9 + Math.cos(d2r(q)) * 2.45, 6.6 + Math.sin(d2r(q)) * 2.45]), 0.75, Accent); }
      E(rect(8, 0.2, 14, 5.4), 5.4, PAL.steelD, { bevel: 0.3 });   // a pump block under the front
      T(16, 40, 3.4, 7.4, PAL.steelD); T(16, 25, 5.2, 7.4, PAL.steel); Cone(42.2, 7.4, 5.6, 5, tank, false); Ball(44.8, 0, 5.2, 1.7, tank);   // the nozzle drips: one fat drop hanging from its lip (the second hung in the air)
      hideAds(() => { Tz(8, 10, 13.4, 1.6, PAL.steelD);
      part('lever', 8, 0, 13.4, () => { E([[-2, 13], [18, 14.4], [18, 15.6], [-2, 14.4]], 1.3, Accent, { bevel: 0.25 }); E([[18, 12.4], [20.4, 12.8], [21, 15.4], [18, 16]], 1.6, Accent, { bevel: 0.4 }); E(rect(-5, 12, -2, 15.6), 2.4, PAL.steelD, { bevel: 0.3 }); }); });   // the nodding donkey
      hideAds(() => { for (const sx of [-1, 1]) for (const sy of [-1, 1]) hose([[-2 + sx * 4.4, sy * 2.3, 10], [-2 + sx * 0.8, sy * 0.5, 21]], 0.6, PAL.steelL); for (const z of [13, 16.6]) { const k = 1 - (z - 10) / 13; hose([[-2 - 4.4 * k, -2.3 * k, z], [-2 + 4.4 * k, -2.3 * k, z], [-2 + 4.4 * k, 2.3 * k, z], [-2 - 4.4 * k, 2.3 * k, z], [-2 - 4.4 * k, -2.3 * k, z]], 0.4, PAL.steelL); } B(-2, 0, 21.4, 2.6, 2, 0.8, PAL.steelD); });   // the derrick
      E([[-8, 9.4], [-8, 4.6], [-20, 5], [-20, 9]], 4, PAL.steelD, { bevel: 0.8 });
      grip(-2, 4.2, PAL.black, 11, 14, 5.4, 4); guard(0.6, 4, PAL.steelD, 6.6, 4.4);
      Muzzle = V(45, 0, 7.4); Support = V(26, 0, 4); Sight = 12.6;
      break;
    }
    case 'Hocus Pocus': {
      const silk = C(0x7A1F5A), white = C(0xF8F8F8), fur = C(0xF4F0F0), lac = C(0x2A1A34), gold = C(0xE8C24A);
      E([[-8, 3.6], [-8, 8.6], [12, 8.6], [14, 7], [14, 3.6]], 4.6, lac, { bevel: 0.9 });                                    // a conjurer's box
      E(rect(-9, 8, 13, 9.2), 5.2, gold, { bevel: 0.3 }); E(rect(-9, 3, 15, 4.2), 5.2, gold, { bevel: 0.3 });
      both((s) => { E(star(3, 6.2, 1.9), 0.3, gold, { y: s * 2.36, bevel: 0.04, glow: 0.5 }); E(star(-3, 6.8, 1), 0.3, gold, { y: s * 2.36, bevel: 0.04 }); E(star(8.6, 5.6, 1), 0.3, gold, { y: s * 2.36, bevel: 0.04 }); });
      T(14, 41, 1.9, 6.6, PAL.black); T(14, 17, 2.1, 6.6, white); T(36.6, 41.2, 2.1, 6.6, white, 0, 1.4);                    // the wand
      part('emit', 43.4, 0, 6.6, () => { E(star(43.4, 6.6, 3.6), 0.7, C(0xFFE060), { bevel: 0.1, glow: 2.4 }); });
      hideAds(() => {   // a top hat on the lid, and who lives in it
        Tz(1, 9.2, 9.9, 13.4, PAL.black); Tz(1, 9.9, 16, 8.8, PAL.black); Tz(1, 10, 11.6, 9.1, Accent, 0, 0.8); Tz(1, 15.8, 16.1, 7.6, silk);
        Ball(1, 0, 17.2, 5.4, fur); both((s) => { E([[-0.4, 19.4], [0.8, 26], [2.2, 19.4]], 1.1, fur, { y: s * 1.5, bevel: 0.3 }); E([[0.2, 20.2], [0.8, 24.6], [1.5, 20.2]], 0.3, C(0xF2A0B8), { y: s * 1.5 - 0.6, bevel: 0.05 }); Ball(-1, s * 1.6, 18, 0.9, PAL.black); }); Ball(-1.6, 0, 16.8, 1, C(0xF2A0B8));
      });
      E([[-8, 8.4], [-8, 4.4], [-18, 4], [-20, 4.6], [-20, 7.8], [-18, 8.4]], 4, lac, { bevel: 1, round: true, soft: 1.2 });
      grip(-2, 3.8, lac, 11, 14, 5.2, 4); guard(0.6, 3.6, gold, 6.4, 4.2);
      vm.MagRoot = group(5, 0, 3.6); into(vm.MagRoot, () => { E(rect(-3, -5, 3, 0), 3, C(0xD03A6A), { bevel: 0.6 }); E(rect(-2, -7, 2, -5), 2.4, gold, { bevel: 0.5 }); });
      Muzzle = V(45, 0, 6.6); Support = V(-1, -4.5, -4); Sight = 11.6;
      break;
    }
    case "Dead Man's Hand": {
      const ox = C(0x4A1F1F), card = C(0xF8F8F4);
      E([[-8, 3.6], [-8, 9], [16, 9], [20, 6.6], [20, 3.6]], 5, PAL.black, { bevel: 0.8 });
      E(rect(-9, 3, 21, 4.2), 5.6, PAL.brass, { bevel: 0.3 }); B(20.6, 0, 7.6, 0.7, 4.8, 1.2, PAL.brass);
      E([[-6, 9], [-6, 13], [4, 13], [18, 10.4], [18, 9]], 5.6, ox, { bevel: 0.5 }); E([[-6.4, 12.4], [4.2, 12.4], [4.2, 13.4], [-6.4, 13.4]], 6, PAL.brass, { bevel: 0.2 });   // the dealing shoe
      hideAds(() => { B(-1, 0, 13.6, 9, 4.6, 0.5, card); B(-1, 0, 13.9, 7.6, 3.6, 0.1, PAL.red); });
      part('emit', 20, 0, 9.9, () => { B(21.4, 0, 9.9, 6.4, 4.4, 0.25, card, null, 0.5); B(21.4, 0, 10.05, 5, 3.4, 0.06, PAL.red); });   // the next card, half dealt
      both((s) => { for (let i = 0; i < 5; i++) { B(3 + i * 1.7, s * 2.58, 6.3, 2.5, 0.06, 3.8, card, R((i - 2) * 9, 0, 0)); Ball(3 + i * 1.7, s * 2.66, 6.5, 0.8, i === 2 ? PAL.red : PAL.black); } });   // five up, on each side
      grip(-2, 3.8, PAL.bone, 11, 16, 5.2, 4); both((s) => E(star(-4.4, -2, 1.3, 4, 0.5), 0.2, PAL.black, { y: s * 2.06, bevel: 0.03 })); guard(0.6, 3.6, PAL.brass, 6.4, 4.2);
      vm.MagRoot = group(9, 0, 3.6); into(vm.MagRoot, () => { E(rect(-3, -5.4, 3, 0), 4, card, { bevel: 0.3 }); E(rect(-3.2, -3.4, 3.2, -2.2), 4.2, PAL.red, { bevel: 0.1 }); });
      Muzzle = V(25, 0, 9.9); Support = V(-1, -4.5, -4); Sight = 15.4;
      break;
    }
    case 'Barn Door': {
      const red2 = C(0xA0362A), wh = C(0xEDE6D6);
      E([[-8, 4], [-8, 10], [14, 10], [14, 4]], 4.6, PAL.steelD, { bevel: 0.8 });
      stock(-8, 9.6, PAL.wood, 20, 4.5, 9.6, 4.4);
      T(14, 46, 3.6, 8.4, PAL.steelD); T(14, 40, 3, 5.2, PAL.steel); Ring(40, 6.8, 7.6, 0.8, PAL.steelL); crown(46.4, 8.4, 3.6);
      E([[18, 3.4], [32, 3.4], [32, 6.6], [18, 6.6]], 4.6, PAL.wood, { bevel: 0.9 }); for (let i = 0; i < 5; i++) both((s) => B(20 + i * 2.6, s * 2.3, 5, 0.5, 0.14, 2.6, PAL.woodD));
      // the door: a board door with a notch cut down from its top for the barrels. Held low on the off side at the hip; aim and
      // it swings round in front, dips under the barrels and comes up with them seated in the notch (see viewmodel: DoorRoot)
      vm.DoorRoot = group(35, 0, 0); into(vm.DoorRoot, () => {
        const nw = 4.2, nz = 5.4, top = 10.6, out = [[-15, -14], [15, -14], [15, top], [nw, top]];
        for (let i = 0; i <= 10; i++) { const a = (-i / 10) * Math.PI; out.push([nw * Math.cos(a), nz + nw * Math.sin(a)]); }
        out.push([-nw, top], [-15, top]);
        E(out, 1, red2, { bevel: 0.12 });
        for (const x of [-10, -5, 5, 10]) both((s) => B(x, s * 0.52, -1.7, 0.3, 0.1, 24.4, C(0x7A2A20)));                   // the boards
        both((s) => B(0, s * 0.52, -6.4, 0.3, 0.1, 15.2, C(0x7A2A20)));
        both((s) => {                                                                                                       // the white frame, both faces
          const y = s * 0.62;
          B(0, y, -13, 30, 0.5, 2, wh); for (const x of [-14, 14]) B(x, y, -1.7, 2, 0.5, 24.6, wh);
          for (const x of [-1, 1]) B(x * (nw + 5.4), y, top - 1, 10.8, 0.5, 2, wh);
          for (const a of [22.3, -22.3]) B(0, y, -7.3, 30.3, 0.4, 1.8, wh, R(a, 0, 0));                                   // the cross brace below the notch
        });
        for (const x of [-1, 1]) B(x * (nw + 0.4), 0, (top + nz) / 2, 0.8, 1.6, top - nz, PAL.steelD);                    // iron lining the notch
        for (let i = 1; i < 6; i++) { const a = (-i / 6) * Math.PI; B((nw + 0.4) * Math.cos(a), 0, nz + (nw + 0.4) * Math.sin(a), 2.4, 1.6, 0.8, PAL.steelD, R(((a + Math.PI / 2) * 180) / Math.PI, 0, 0)); }
        for (const z of [-8, 5]) both((s) => { B(-10.5, s * 0.75, z, 8, 0.3, 1.6, PAL.black); Ball(-13, s * 0.85, z, 1.2, PAL.steelL); Ball(-9, s * 0.85, z, 1.2, PAL.steelL); });   // strap hinges
      });
      Ty(16, 8.4, 1.3, 4.4, PAL.steelD, -3.6); Ty(30, 8.4, 1.3, 4.4, PAL.steelD, -3.6); Ty(16, 5.2, 1.3, 4.4, PAL.steelD, -3.6);
      grip(-2, 4, PAL.woodD, 11.2, 14, 5.4, 4); guard(0.6, 4, PAL.steelD, 6.6, 4.4);
      vm.MagRoot = group(8, 0, 4); into(vm.MagRoot, () => E([[3, 0.4], [-3, 0.4], [-3, -5], [3, -5]], 3.6, PAL.steelD, { bevel: 0.4 }));
      post(44, 10.2, 1.6); notch(-4, 10);
      Muzzle = V(46.8, 0, 8.4); Support = V(25, 0, 3); Sight = 11.9;
      break;
    }
    case 'Old Faithful': {   // (NOTES 541) a copper kettle with its spout for a barrel: a fire under it, a dial that looks you in the face, a lid that rattles and a whistle. (It was a pipe with a boiler and nothing on it moved)
      const cop = C(0xB8703A), cop2 = C(0x9A5528), ember = C(0xFF7A2A), steam = C(0xEAF6FF), wd = C(0x8A4E2A); cop.metal = 0.9; cop2.metal = 0.9; wd.grain = true;
      Pt(2, 10, 0, 7.2, 16.4, 15, 12.6, cop); Tz(10, 6.6, 7.5, 15.5, PAL.brass); for (let i = 0; i < 14; i++) { const a = d2r(i * 360 / 14 + 8); Ball(10 + Math.cos(a) * 8.15, Math.sin(a) * 7.55, 7.05, 0.95, cop2); }   // the belly, a band riveted round it
      Tz(10, 0.4, 2.6, 12.4, cop2); Tz(10, 0.2, 0.9, 13.2, PAL.brass);                                                      // its foot
      Tz(10, -2.6, 0.3, 10.4, PAL.black); for (let i = 0; i < 12; i++) { const a = d2r(i * 30); B(10 + Math.cos(a) * 5.1, Math.sin(a) * 5.1, -1.1, 1.5, 1.5, 1.5, ember, R(0, i * 30, 0), 2); } Tz(10, -3.5, -2.4, 11.4, PAL.steelD);   // the firebox under it, coals showing through its grate
      for (let i = 0; i < 12; i++) { const a = d2r(i * 30 + 15); Tz(10 + Math.cos(a) * 5.5, -2.7, 0.4, 0.8, PAL.steelD, Math.sin(a) * 5.5); }
      sculpt('kspout', () => sweepPath([[14, 0, 4.6], [19, 0, 4.4], [24, 0, 5.8], [29, 0, 8.0], [35, 0, 9.0], [43, 0, 9.0]], (t) => 3.7 - 1.7 * Math.min(1, t * 1.35), 18, 40), cop);   // the spout
      sculpt('kwood', () => sweepPath([[20.4, 0, 4.7], [24, 0, 5.8], [28.6, 0, 7.8]], (t) => 3.35 + 0.35 * Math.sin(Math.PI * t), 16, 14), wd); Ring(33.4, 8.8, 5.2, 0.9, PAL.brass); Ring(38.6, 9, 4.8, 0.7, PAL.brass);   // wood round it where the hand goes
      Cone(44.6, 9, 7.4, 4.6, PAL.brass, false); T(46.4, 47.2, 6.6, 9, PAL.black); part('emit', 46.4, 0, 9, () => Ball(46.4, 0, 9, 3, steam, 1.5));
      E([[-9, 9.4], [-9, 4.2], [-6, 3], [3.6, 3], [3.6, 9.8]], 5, wd, { bevel: 1, round: true, soft: 1.2 }); E(rect(-9.8, 4, -8.6, 9.6), 5.4, PAL.brass, { bevel: 0.25 }); pinT(-5.6, 6.4, 5, 1.2, PAL.brass); pinT(-0.6, 6.4, 5, 1.2, PAL.brass);   // the block that carries it all
      T(0.9, 3.2, 8.2, 12.4, PAL.brass); T(0.5, 1.2, 6.9, 12.4, C(0xE6D9BC)); /* (a colour of its own: a legendary's ivory is laced with gold, and the needle was lost in it) */ for (let i = 0; i < 9; i++) { const a = d2r(-120 + i * 30), r = 2.75; B(0.42, Math.sin(a) * r, 12.4 + Math.cos(a) * r, 0.2, i > 5 ? 0.75 : 0.4, i > 5 ? 0.75 : 0.9, i > 5 ? PAL.red : PAL.black, R(0, 0, -a * 57.2958)); }   // the dial, facing you: black marks, then red
      part('needle', 0.2, 0, 12.4, () => { B(0.1, 0, 13.5, 0.3, 0.55, 2.8, PAL.red); T(-0.2, 0.5, 1.4, 12.4, PAL.brass); });
      part('lid', 10, 0, 13, () => { Tz(10, 12.4, 13.5, 9.8, cop2); Tz(10, 13.4, 14.2, 7.2, cop); });
      hideAds(() => { part('lidtop', 10, 0, 14, () => { Tz(10, 14, 14.8, 2.2, PAL.brass); Tz(10, 14.8, 16.9, 3.2, PAL.brass); Tz(10, 16.9, 17.5, 2.2, PAL.brass); B(8.3, 0, 15.8, 0.5, 1.8, 0.8, PAL.black); Ball(10, 0, 17.9, 1.7, PAL.red); });   // the whistle on its lid
        hose([[2.6, 0, 12.6], [2.2, 0, 16.2], [5.4, 0, 19.5]], 1.1, PAL.brass); hose([[17.2, 0, 9.4], [18.5, 0, 14.6], [14.6, 0, 19.5]], 1.1, PAL.brass); sculpt('kbail', () => sweepPath([[4.6, 0, 19.2], [7.4, 0, 20.6], [12.6, 0, 20.6], [15.4, 0, 19.2]], () => 1.5, 14, 16), wd); });   // the kettle's own handle
      grip(-2, 3, wd, 10.6, 14, 5.4, 4); guard(0.6, 2.8, PAL.brass, 6.4, 4.2);
      vm.MagRoot = group(0, 0, 0);
      Muzzle = V(47.6, 0, 9); Support = V(24.6, 0, 2.6); Sight = 15.6;
      break;
    }
    case 'Homing Pigeon': {
      const bird = C(0xB8BCC8), dark = C(0x8A90A4);
      E([[-8, 3.6], [-8, 10], [13, 10], [13, 3.6]], 5, PAL.wood, { bevel: 0.9 });
      E(rect(-9, 9.4, 14, 10.6), 5.6, PAL.brass, { bevel: 0.3 }); E(rect(-9, 3, 14, 4.2), 5.6, PAL.brass, { bevel: 0.3 });
      stock(-8, 9.6, PAL.woodD, 18, 4.5, 9.4, 4.2);
      Ring(13.6, 9, 13, 1.1, PAL.brass); Ring(23.4, 9, 12.7, 0.4, PAL.brass); Ring(33, 9, 13, 1, PAL.brass);                   // the cage
      for (let k = 0; k < 8; k++) { const a = d2r(k * 45 + 22.5); T(13.6, 33, 0.36, 9 + Math.sin(a) * 6.2, PAL.brass, Math.cos(a) * 6.2); }
      T(11, 13.6, 3, 7.6, PAL.brass);
      T(15, 32, 0.8, 5.4, PAL.woodD);
      vm.MagRoot = group(23, 0, 8.2); into(vm.MagRoot, () => { Pt(2, 0, 0, 0.4, 9.4, 6, 6.2, bird); Ball(5, 0, 3.4, 3.8, dark); Cone(7.6, 3.2, 1.1, 1.8, C(0xF0B030)); both((s) => { Ball(6.2, s * 1.3, 4, 0.7, C(0xE8502A)); B(-0.6, s * 3, 0.8, 6.4, 0.5, 3.6, C(0xE0E2EA)); }); B(-5.6, 0, 0.8, 4.4, 3, 0.6, dark); T(-3, 3, 1.7, -3, PAL.red); Ball(3.4, 0, -3, 0.9, C(0xFFE080), 3); });   // the bird, and its parcel
      hideAds(() => { E([[20, 15], [26, 15], [25, 17.6], [21, 17.6]], 1.2, PAL.brass, { bevel: 0.3, holes: [[[21.4, 15.6], [24.6, 15.6], [24.2, 17], [21.8, 17]]] }); });
      grip(-2, 3.8, PAL.woodD, 11.4, 14, 5.4, 4); guard(0.6, 3.6, PAL.brass, 6.6, 4.4);
      Muzzle = V(34, 0, 9); Support = V(18, 0, 1.6); Sight = 17.2;
      break;
    }
    case 'High Striker': {
      const head = C(0x7A4528), paint = C(0xC8302A), white = C(0xF2ECE0);
      E([[-8, 3.6], [-8, 9.6], [8, 9.6], [8, 3.6]], 5, paint, { bevel: 0.8 }); E(rect(-9, 3, 9, 4.2), 5.6, PAL.brass, { bevel: 0.3 });   // the base, with the strike pad on top of it
      E(rect(-6, 9.6, 2, 10.6), 4, PAL.steelD, { bevel: 0.3 }); E(rect(-5, 10.6, 1, 11.2), 3.2, PAL.rubber, { bevel: 0.2 });
      E([[8, 4.6], [8, 9.6], [44, 9.6], [44, 5.6]], 3.6, white, { bevel: 0.4 });                                              // the tower, laid along the barrel
      for (let i = 0; i < 9; i++) both((s) => B(10 + i * 3.9, s * 1.84, 7.4, 1.9, 0.1, 4, i % 2 ? paint : white));
      for (let i = 0; i < 8; i++) B(11 + i * 4.2, 0, 9.75, 0.5, 2.2, 0.2, i < 6 ? PAL.black : C(0xFFE040));                    // the scale
      E(rect(8, 9.6, 44, 10), 1, PAL.steelD, { bevel: 0.05 }); part('bolt', 12, 0, 10.6, () => B(12, 0, 10.6, 2.4, 2.8, 1.2, PAL.steelL));   // the wire, and the puck that runs up it
      E([[42, 9.6], [46, 9.6], [46, 10.6], [43.4, 10.6]], 1.4, PAL.steelD, { bevel: 0.3 }); Ball(44.8, 0, 13, 5, PAL.brass, 0.5); Tz(44.8, 10.4, 11.2, 2.2, PAL.steelD); Ball(44.8, 0, 10.6, 1.3, PAL.steelD);   // the bell, on its bracket
      E([[-8, 9.6], [-6, 9.6], [-5, 12.4], [-7, 12.8]], 2.4, PAL.steelD, { bevel: 0.3 });                                     // hammer post
      hideAds(() => part('hammer', -6, 0, 12.2, () => { E([[-7, 11.6], [-5, 11.6], [-2.4, 19.4], [-4.6, 20]], 1.8, PAL.wood, { bevel: 0.6 }); Ty(-3.2, 20.4, 5.2, 7, head); both((s) => Ty(-3.2, 20.4, 5.6, 0.9, PAL.steelD, s * 3.1)); Ty(-6, 12.2, 1.6, 3.4, PAL.steelL); }));   // the mallet, cocked
      stock(-8, 9.2, PAL.woodD, 16, 4.5, 9.2, 4.2);
      grip(-2, 3.8, C(0x3A2214), 11.4, 14, 5.4, 4); guard(0.6, 3.6, PAL.brass, 6.6, 4.4);
      E([[20, 4.8], [28, 5], [27.4, -1.6], [21.4, -1.6]], 3.4, PAL.woodD, { bevel: 0.9, round: true, soft: 1.2 });                                     // a fore-grip under the tower
      vm.MagRoot = group(3, 0, 3.6); into(vm.MagRoot, () => { E(rect(-3.4, -6, 3.4, 0), 4, paint, { bevel: 0.5 }); E(rect(-3.7, -1.4, 3.7, 0), 4.3, PAL.brass, { bevel: 0.2 }); });
      Muzzle = V(47, 0, 7.4); Support = V(24.4, 0, -0.4); Sight = 18.6;
      break;
    }
    case 'One-Armed Bandit': {
      const gold = C(0xD8A83A), redc = C(0xB0262C); gold.metal = 1;
      E([[-8, 3.6], [-8, 12], [-5, 13.4], [13, 13.4], [16, 12], [16, 3.6]], 6, redc, { bevel: 1.1 });                           // the cabinet
      E(rect(-9, 3, 17, 4.6), 6.6, gold, { bevel: 0.4 }); E([[-5, 13.4], [13, 13.4], [11, 14.8], [-3, 14.8]], 5, gold, { bevel: 0.5, glow: 0.3 });
      both((s) => E(rect(-4, 6.8, 12, 11.6), 0.4, C(0x10161F), { y: s * 3.1, bevel: 0.05 }));
      const fruit = [C(0xE8302A), C(0xFFE040), C(0x4AC86A)];
      for (let i = 0; i < 3; i++) part('reel' + i, -1 + i * 5, 0, 9.2, () => { both((s) => { Ty(-1 + i * 5, 9.2, 4.2, 0.3, PAL.bone, s * 3.32); Ball(-1 + i * 5, s * 3.4, 10.2, 1.7, fruit[i], 1.2); Ball(-1 + i * 5, s * 3.4, 8.2, 1.3, fruit[(i + 1) % 3], 1); }); });
      hideAds(() => part('lever', -6, -4.2, 6.4, () => { Tz(-6, 6, 12.2, 1.1, PAL.steelL, -4.2); Ball(-6, -4.2, 13, 2.8, redc); })); Ty(-6, 6.4, 2.2, 1.4, gold, -3.8);
      T(16, 44, 3, 8.6, PAL.steelD); E([[16, 5.4], [34, 6], [34, 11], [16, 11.4]], 4.2, PAL.black, { bevel: 0.8 }); slotsS(19, 33, 8.6, 4.2, 5, 1.6, 1.4, gold); T(44, 48.4, 4.2, 8.6, gold);
      E([[4, 3.6], [12, 3.6], [13, 1.6], [3, 1.6]], 5.4, gold, { bevel: 0.3 });                                             // the payout tray
      stock(-8, 11.4, PAL.woodD, 18, 6, 9.6, 4.6);
      grip(-2, 3.8, C(0x55301C), 11.4, 14, 5.4, 4); guard(0.6, 3.6, gold, 6.6, 4.4);
      vm.MagRoot = group(8, 0, 1.6); into(vm.MagRoot, () => { E([[3.6, 0.4], [-3.6, 0.4], [-4.4, -8], [2.8, -8]], 3.6, PAL.steelD, { bevel: 0.4 }); Ty(-0.8, -8.4, 3, 3.8, gold); });
      post(42, 10, 4.4); notch(-4, 14.8);
      Muzzle = V(48.6, 0, 8.6); Support = V(25, 0, 5); Sight = 16;
      break;
    }
    // ============================================================ THE SECOND RACK (NOTES 431): the traditional guns
    case 'Triple Crown': {   // a burst rifle: walnut and moss green, three brass crowns, two magazines bound back to back
      const MO = C(0x55703f);
      E([[-7, 4.2], [-7, 9.6], [-5.4, 10.6], [14, 10.6], [15.8, 9.4], [15.8, 4.2]], 4.4, PAL.steel, { bevel: 0.6 });
      plate([[-5.4, 5], [-5.4, 8.6], [1.4, 8.6], [2.6, 7], [1.4, 5]], 4.4, dk(PAL.steel, 0.8), 0.22);
      E([[-5.4, 10.6], [-4.8, 13], [-1.4, 13], [0, 11.7], [12.4, 11.3], [13.4, 10.6]], 1.8, PAL.steelD, { bevel: 0.3, holes: [[[-3.8, 11.1], [-3.4, 12.2], [-2, 12.2], [-1, 11.1]]] });
      both((s) => E([[-5, 12.4], [-3.2, 12.4], [-3.5, 14], [-4.7, 14]], 0.6, PAL.steelD, { y: s * 1.3, bevel: 0.1 }));
      stock(-7, 9.4, PAL.wood, 22, 3.4, 9.6, 4.6, 5.6); lastStock.plate(PAL.brass, 0.7);
      E([[15.8, 3.8], [15.8, 9.8], [31.6, 9.2], [33.4, 7.8], [33.4, 5.4], [31.6, 4.4]], 5, MO, { bevel: 1.3 });
      for (let i = 0; i < 4; i++) both((s) => E(rect(18 + i * 3.6, 6, 20.2 + i * 3.6, 8.1), 0.3, PAL.black, { y: s * 2.5, bevel: 0.1 }));
      Ring(16.4, 6.9, 7, 0.7, PAL.brass); Ring(33, 6.7, 6, 0.7, PAL.brass);
      T(33, 45, 2.5, 7.4, PAL.steelD); T(33.4, 41, 1.6, 9.6, PAL.steelD); E([[39.6, 6.6], [42, 6.6], [42, 10.4], [40.2, 10.4]], 2.2, PAL.steel, { bevel: 0.3 });
      E([[40.2, 10.4], [41.8, 10.4], [41.4, 13.2], [40.7, 13.2]], 0.8, PAL.steelL, { bevel: 0.1 }); both((s) => E([[39.8, 10.2], [42.2, 10.2], [41.8, 13.6], [40.4, 13.6]], 0.45, PAL.steelD, { y: s * 1.35, bevel: 0.1 }));
      T(45, 52, 4, 7.4, PAL.steel); for (let i = 0; i < 3; i++) { Ring(46.3 + i * 1.9, 7.4, 4.35, 0.55, PAL.brass); both((s) => B(47.25 + i * 1.9, s * 2, 7.4, 0.9, 0.3, 1.8, PAL.black)); } crown(52, 7.4, 3.6);
      for (let i = 0; i < 3; i++) both((s) => { const x = 5.2 + i * 2.9; Ty(x, 7.3, 2.3, 0.3, PAL.steelD, s * 2.25); E([[x - 0.85, 6.7], [x - 0.95, 8.1], [x - 0.42, 7.5], [x, 8.3], [x + 0.42, 7.5], [x + 0.95, 8.1], [x + 0.85, 6.7]], 0.25, PAL.brass, { y: s * 2.42, bevel: 0.04 }); });   // three little crowns
      grip(-2, 4.4, PAL.woodD, 11.4, 16, 5.2, 3.9); guard(0.6, 4.2, PAL.steelD, 6.6, 4.4); screw(-4.2, 5.8, 4.9, 0.9); pinT(3.4, 5.2, 4.4); pinT(13.6, 9.3, 4.4);
      part('charge', 8, -2.4, 9.6, () => { Ball(8, -3.5, 9.6, 1.9, PAL.brass); B(8, -2.7, 9.6, 1, 1.4, 0.9, PAL.steelL); }); B(5, -2.25, 9.6, 9, 0.3, 1, PAL.black);
      vm.MagRoot = group(10, -1.55, 4.4);
      into(vm.MagRoot, () => {   // one up, one down, taped together: the reload turns the pair over
        E([[2.4, 6.8], [-2.4, 6.8], [-2.9, -5.2], [1.9, -5.2]].map(([x, z]) => [x, z - 6.2]), 2.7, PAL.steelD, { y: 1.55, bevel: 0.3 }); E([[2.4, -6.8], [-2.4, -6.8], [-2.9, 5.2], [1.9, 5.2]].map(([x, z]) => [x, z - 6.2]), 2.7, PAL.steelD, { y: -1.55, bevel: 0.3 });
        B(-0.4, 0, -6.2, 5.5, 6.1, 3, PAL.red); for (const z of [-7.2, -6.2, -5.2]) B(-0.4, 0, z, 5.6, 6.2, 0.18, dk(PAL.red, 0.7));
        for (const s of [-1, 1]) { T(-1.9, 1, 1.5, -6.2 + s * 7.1, PAL.brass, s * 1.55); Cone(1.7, -6.2 + s * 7.1, 1.4, 1.5, C(0xB8703A), true, s * 1.55); }
      });
      Muzzle = V(52.6, 0, 7.4); Support = V(23, 0, 3.2); Sight = 13.4;
      break;
    }
    case 'Surveyor': {   // a marksman's rifle: a long walnut stock, an open top fed by a clip, a brass spyglass off to the right
      E([[-8, 3], [-8, 8.2], [-3, 8.4], [12, 8], [29, 7.6], [31, 6.6], [30, 3.8], [12, 3], [4, 2.8], [0, 2.4], [-4, 2.2]], 4.8, PAL.wood, { bevel: 1.1, round: true, soft: 1.2 });
      stock(-8, 9, PAL.wood, 24, 4.4, 10, 4.7, 5.9); lastStock.plate(PAL.steelD, 0.7);
      E([[-7.6, 7.2], [-7.6, 9.8], [-6.4, 10.8], [-3.4, 10.8], [-3.4, 8.8], [9.2, 8.8], [9.2, 10.6], [13.4, 10.2], [13.4, 7.2]], 4.2, PAL.steel, { bevel: 0.4 });
      B(3, 0, 8.86, 11.6, 2.7, 0.5, PAL.black); both((s) => E([[-3.4, 8.6], [9.2, 8.6], [9.2, 9.7], [-3.4, 9.9]], 0.6, PAL.steelD, { y: s * 1.8, bevel: 0.15 }));   // the open well and its rails
      part('slide', -3, 0, 9.3, () => { E(rect(-6.4, 8.7, -2.6, 10.2), 2.2, PAL.steelL, { bevel: 0.3 }); B(0.4, -2.6, 9.2, 1.4, 1.8, 1.2, PAL.steelL); Ball(0.4, -3.5, 9.2, 1.5, PAL.steelL); B(5, -2.3, 8.2, 9, 0.4, 0.8, PAL.steelL); });   // the bolt and the rod that works it
      T(13, 48, 2.6, 8.6, PAL.steelD); T(14.4, 28.6, 4, 8.8, PAL.wood); Ring(14, 8.6, 4.5, 0.8, PAL.steelD); Ring(29.2, 7.4, 6, 0.9, PAL.steel); swivel(29.2, 4);
      T(33, 45.6, 2.1, 6, PAL.steel); Ring(34.4, 7.4, 4.9, 0.7, PAL.steelD); Ring(45, 7.4, 4.9, 0.9, PAL.steelD);
      T(48, 53, 3.2, 8.6, PAL.steelD); for (let i = 0; i < 3; i++) both((s) => B(49.4 + i * 1.2, s * 1.6, 8.6, 0.6, 0.3, 1.3, PAL.black)); crown(53, 8.6, 3);
      E([[44, 9.4], [46.4, 9.4], [45.6, 11.4], [44.8, 11.4]], 0.8, PAL.steelL, { bevel: 0.1 }); both((s) => E([[43.8, 9], [46.6, 9], [46.2, 12], [44.6, 12]], 0.45, PAL.steelD, { y: s * 1.3, bevel: 0.1 }));
      for (let i = 0; i < 6; i++) both((s) => B(16.6 + i * 1.9, s * 2.44, 5.2, 0.5, 0.16, 2, PAL.woodD));   // chequering
      // the spyglass: three draws of brass on a sideplate mount, the eyepiece an open ring you look through
      const sy = 4.2, sz = 13.4; E([[0, 6.4], [6.6, 6.4], [6.2, 11.6], [0.6, 11.6]], 0.7, PAL.steel, { y: 2.5, bevel: 0.2 }); for (const x of [1.4, 5.2]) { Ty(x, 8, 1, 0.3, PAL.brass, 2.95); B(x, 3.3, 11.6, 1.6, 2, 1, PAL.steelD); hideAds(() => Ring(x, sz, 4, 0.9, PAL.steelD, 0, sy)); }
      Hol(-7, -3.4, 4.2, sz, PAL.brass, sy); Ring(-6.7, sz, 4.5, 0.5, PAL.steelL, 0, sy);
      hideAds(() => { T(-3.4, 9, 3, sz, PAL.brass, sy); T(9, 14.6, 3.5, sz, PAL.brass, sy); T(14.6, 16.4, 4.4, sz, PAL.brass, sy); Ring(9, sz, 3.8, 0.6, PAL.steelD, 0, sy); T(16.3, 16.6, 3.8, sz, C(0x9ad8e8), sy, 0.5); T(-6.2, -6, 3.2, sz, C(0x1c2a38), sy); Tz(3.3, sz + 1.4, sz + 2.8, 1.5, PAL.brass, sy); });
      Optic = { x: -7, y: sy, z: sz, r: 1.72, ret: 'cross', col: 0xFFC24A, zoom: 0.5 };
      grip(-3.6, 3, PAL.woodD, 10.6, 24, 5.2, 4.2); guard(-0.6, 2.9, PAL.steelD, 6.8, 4.2); screw(11, 6.6, 4.6, 0.9); screw(-5.4, 8.4, 4.6, 0.9);
      vm.MagRoot = group(3, 0, 9.2);
      into(vm.MagRoot, () => { E([[-4, -4.4], [-4, 0.1], [-3.2, 0.7], [2, 0.7], [2, -4.4]], 2.7, PAL.steelD, { bevel: 0.2 }); for (let r = 0; r < 4; r++) for (const s of [-1, 1]) { const z = 0.35 - r * 1.15 + (s > 0 ? 0.35 : 0); T(-3.8, 2.4, 1.05, z, PAL.brass, s * 0.62); T(2.4, 3.1, 0.8, z, PAL.brass, s * 0.62); Cone(4, z, 0.8, 1.8, C(0xB8703A), true, s * 0.62); } });   // eight rounds in a sprung clip
      part('husk', 3, 0, 9.2, () => { E([[-1.6, -1.6], [-1.6, 1.8], [1.6, 1.8], [1.6, -1.6]].map(([x, z]) => [x + 3, z + 9.2]), 0.3, PAL.steelL, { y: 1.1, bevel: 0.08 }); E([[-1.6, -1.6], [-1.6, 1.8], [1.6, 1.8], [1.6, -1.6]].map(([x, z]) => [x + 3, z + 9.2]), 0.3, PAL.steelL, { y: -1.1, bevel: 0.08 }); B(3, 0, 7.7, 3.2, 2.4, 0.3, PAL.steelL); });   // the clip by itself, once it is empty
      Muzzle = V(53.6, 0, 8.6); Support = V(22, 0, 2.6); Sight = 12.4;
      break;
    }
    case 'Mammoth': {   // an elephant gun: two bores you could post a letter through, silver side plates, ivory at the nose
      E([[-7, 3.6], [-7, 10.6], [-3, 11.8], [8, 11.8], [8, 3.6]], 6.8, PAL.steel, { bevel: 0.9 });
      both((s) => { plate([[-5.6, 5], [-5.6, 9.6], [2.4, 10.4], [6.4, 8.4], [5.4, 5]], 6.8, PAL.steelL, 0.28); const k = 0.92, mp = (P) => P.map(([x, z]) => [0.2 + x * k, 0.25 + z]); E(mp([[-3.9, 5.5], [-4.4, 6.6], [-4.2, 7.9], [-3.4, 8.7], [-1.8, 9], [-0.2, 9.1], [0.6, 9.4], [1.3, 10], [2.3, 10.1], [3.1, 9.6], [3.6, 8.6], [3.9, 7.4], [4.2, 6.2], [4.9, 5.7], [4.7, 5.2], [3.8, 5.3], [3.2, 6.2], [2.9, 7.2], [2.3, 7], [2, 5.4], [0.9, 5.4], [0.7, 6.8], [-1.5, 6.6], [-1.7, 5.4], [-2.8, 5.4], [-3, 6.4], [-3.1, 5.5]]), 0.25, dk(PAL.steel, 0.7), { y: s * 3.78, bevel: 0.04 }); E(mp([[2.7, 7.6], [3.5, 6.7], [4.7, 6.3], [5.7, 6.7], [6, 7.5], [5.4, 7], [4.6, 6.9], [3.7, 7.3], [3.1, 8]]), 0.3, PAL.bone, { y: s * 3.9, bevel: 0.04 }); });   // a mammoth cut into each plate
      E(rect(7.6, 4.6, 8.3, 11.6), 6.4, PAL.steelL, { bevel: 0.1 });
      part('barrels', 8.7, 0, 4.2, () => {
        for (const s of [-1, 1]) { T(8.3, 41, 5.1, 9, PAL.steelD, s * 2.6); T(8.2, 8.6, 4, 9, PAL.black, s * 2.6); T(8.3, 14, 5.6, 9, PAL.steel, s * 2.6); T(38.6, 41.2, 5.8, 9, PAL.steel, s * 2.6); T(40.9, 41.5, 4, 9, PAL.black, s * 2.6); Ring(37, 9, 5.7, 0.7, PAL.brass, 0, s * 2.6); }
        E(rect(8.5, 11, 40, 11.9), 1.5, PAL.steel, { bevel: 0.2 }); for (let i = 0; i < 9; i++) B(11 + i * 3.1, 0, 11.95, 1.4, 1.6, 0.2, PAL.steelD);
        E([[8.5, 3.4], [8.5, 7], [25, 7], [27.6, 5.6], [25.6, 3.6]], 7.6, PAL.wood, { bevel: 1.5 }); E([[24.6, 3.6], [24.6, 6.8], [27, 6.7], [29, 5.4], [27, 3.9]], 7.4, PAL.bone, { bevel: 1.2 });   // an ivory nose on the forend
        for (let i = 0; i < 6; i++) both((s) => B(11.4 + i * 2, s * 3.86, 5, 0.6, 0.16, 2.2, PAL.woodD));
        E([[12, 11.8], [13.6, 11.8], [13.6, 13.6], [12, 13.6]], 3.6, PAL.steelD, { bevel: 0.15, holes: [] }); B(12.8, 0, 13.4, 1.8, 0.8, 0.8, PAL.black); Ball(39.4, 0, 12.6, 1.6, PAL.bone);
        Ty(8.7, 4.2, 2.8, 7.6, PAL.steelL);
      });
      part('hammer', -5.8, 0, 10.8, () => { for (const s of [-1, 1]) E([[-6.2, 10.4], [-8.2, 12.2], [-7.6, 13.2], [-6.6, 12.8], [-4.8, 11.4]], 1.1, PAL.steelL, { y: s * 2.2, bevel: 0.25 }); });
      stock(-7, 10.2, PAL.woodL, 21, 5.4, 11.4, 5.6, 6.6); lastStock.plate(PAL.steelL, 0.9); both((s) => E([[-13.4, 6.6], [-22, 3.4], [-23.6, 5.4], [-19, 7.4], [-14, 8.6]], 0.8, PAL.wood, { y: s * 2.8, bevel: 0.35 }));   // cheek pieces
      both((s) => Ty(-20.4, 2.6, 2.6, 0.3, PAL.bone, s * 2.85));
      E([[-5.4, 3.6], [2, 3.6], [1, 1.8], [-1, -0.2], [-5.6, -1.2], [-6.8, 1.2]], 1.6, PAL.steelL, { bevel: 0.2, holes: [[[-5, 2.8], [0.6, 2.8], [-1.2, 0.6], [-5.2, -0.2]]] });
      for (const x of [-2.6, -1]) E([[x, 3.2], [x + 0.9, 3.2], [x + 0.5, 0.8], [x - 0.2, 1]], 0.8, PAL.brass, { bevel: 0.1 });
      vm.handFit = { trig: { x: -1.95, z: 2.1 } };
      E([[1, 11.8], [3.2, 11.8], [-1, 14], [-2.2, 13.3]], 1.1, PAL.steelL, { bevel: 0.15 });
      vm.MagRoot = part('mag', 8.6, 0, 9, () => { for (const s of [-1, 1]) { T(8.8, 15.4, 3.7, 9, PAL.brass, s * 2.6); T(8, 8.8, 4.1, 9, PAL.brass, s * 2.6); T(15.4, 16.2, 3.1, 9, PAL.brass, s * 2.6); Cone(17.8, 9, 2.9, 3.4, C(0xB8703A), true, s * 2.6); } });   // cartridges as long as a finger
      Muzzle = V(41.8, 0, 9); Support = V(18, 0, 2); Sight = 13.4;
      break;
    }
    case 'Chatterbox': {   // a drum-fed submachine gun: finned barrel, two walnut grips, a fifty-round drum
      E([[-8, 4.4], [-8, 9.6], [-6.6, 10.6], [15, 10.6], [16, 9.6], [16, 5], [14, 4.4]], 4.2, PAL.steel, { bevel: 0.5 });
      E([[-7, 4.6], [-7, 3.4], [15, 3.4], [15, 4.6]], 3.4, PAL.steelD, { bevel: 0.25 }); plate([[-6, 5.4], [-6, 8.8], [3, 8.8], [3, 5.4]], 4.2, dk(PAL.steel, 0.82), 0.2);
      stock(-8, 8.6, PAL.wood, 21, 5.6, 10, 4.4, 5.2); lastStock.plate(PAL.brass, 0.7);
      T(16, 36, 2.4, 7.4, PAL.steelD); fins(16.4, 26, 7.4, 5, 9, PAL.steel); T(26, 27, 4, 7.4, PAL.steelD);
      T(36, 42, 3.6, 7.4, PAL.steelD); for (let i = 0; i < 4; i++) B(37.4 + i * 1.2, 0, 8.9, 0.6, 2.6, 1, PAL.black); crown(42, 7.4, 3.2);   // a brake with four slots in its top
      E([[33.4, 8.4], [35.4, 8.4], [34.8, 12.2], [34, 12.2]], 0.9, PAL.steelL, { bevel: 0.1 });
      E([[-6.4, 10.6], [-3.6, 10.6], [-3.9, 12.6], [-6, 12.6]], 3.4, PAL.steelD, { bevel: 0.2, holes: [] }); B(-5, 0, 12.4, 2.4, 0.9, 0.9, PAL.black);
      part('charge', 6, 0, 10.6, () => { E([[4.6, 10.5], [7.4, 10.5], [7, 12.4], [5, 12.4]], 2.2, PAL.brass, { bevel: 0.35 }); B(6, 0, 12, 0.9, 2.4, 0.9, PAL.steelD); }); B(6, 0, 10.62, 11, 0.9, 0.2, PAL.black);
      E([[18.4, 5.4], [23, 5.4], [22.6, 3.4], [21.6, -5.6], [18.6, -5.6], [18.8, 3]], 3.6, PAL.wood, { bevel: 1, round: true, soft: 1.1 }); for (let i = 0; i < 3; i++) B(20.25, 0, 1.2 - i * 2.2, 3.3, 3.72, 0.4, PAL.woodD);
      grip(-3, 4, PAL.wood, 11.4, 18, 5.2, 4); guard(-0.2, 3.5, PAL.steelD, 6.4, 4.2); screw(-6.4, 7.4, 4.7, 1); pinT(12, 8.6, 4.2); pinT(9, 5.4, 4.2);
      B(7.4, 2.14, 8.6, 5, 0.2, 1.7, PAL.black); both((s) => { groove(-4, 13, 9.6, 4.22, PAL.steelD, 0.25); void s; });
      vm.MagRoot = group(9.4, 0, 3.6);
      into(vm.MagRoot, () => {
        Ty(0, -6.6, 13.4, 4.6, PAL.steelD); Ty(0, -6.6, 13.9, 1.1, PAL.steel); both((s) => { Ty(0, -6.6, 12, 0.3, PAL.steel, s * 2.4); Ty(0, -6.6, 5, 0.5, PAL.brass, s * 2.55); Ty(0, -6.6, 1.6, 0.6, PAL.steelL, s * 2.8);
          for (let i = 0; i < 8; i++) { const a = d2r(i * 45); B(Math.cos(a) * 4.2, s * 2.6, -6.6 + Math.sin(a) * 4.2, 2.4, 0.22, 0.5, PAL.steelD, R(i * 45, 0, 0)); } });
        B(0, -2.9, -6.6, 3.4, 0.5, 0.8, PAL.brass); E(rect(-2.4, -1, 2.4, 0.8), 2.8, PAL.steelD, { bevel: 0.2 }); T(-1.4, 1.2, 1.1, 1.1, PAL.brass);   // the winding key and the lips
      });
      Muzzle = V(42.6, 0, 7.4); Support = V(20.2, 0, -1.4); Sight = 13;
      break;
    }
    case 'Blunderbuss': {   // a flared brass mouth, a flintlock, a fat walnut stock and a ramrod
      E([[-6, 3.2], [-6, 9.4], [-2, 10], [9, 10], [9, 4], [2, 2.8]], 5, PAL.wood, { bevel: 1.2, round: true, soft: 1.2 });
      stock(-6, 9.4, PAL.wood, 22, 6, 11, 5, 6.2); lastStock.plate(PAL.brass, 0.9);
      E([[8, 3.6], [8, 7.6], [28, 7.2], [30, 6], [28, 4.4]], 5.6, PAL.wood, { bevel: 1.5 });
      sculpt('bbuss', () => { const P = [[4, 3.1], [6, 3.3], [8, 3.1], [20, 2.55], [28, 2.5], [33, 3], [37, 4.3], [40, 6], [41.4, 7.2]], pos = [], idx = [], S = 30, M = 44, r = (t) => cprofG(P, 4 + 37.4 * t); for (let i = 0; i <= M; i++) { const t = i / M, x = 4 + 37.4 * t; for (let j = 0; j < S; j++) { const a = j / S * Math.PI * 2; pos.push(x, Math.cos(a) * r(t), 9.4 + Math.sin(a) * r(t)); } } for (let i = 0; i < M; i++) for (let j = 0; j < S; j++) { const a = i * S + j, b = i * S + (j + 1) % S; idx.push(a, b, a + S, b, b + S, a + S); }
        const b0 = pos.length / 3; for (let i = 0; i <= 14; i++) { const t = 1 - i * 0.022, x = 4 + 37.4 * t; for (let j = 0; j < S; j++) { const a = j / S * Math.PI * 2, q = Math.max(0.4, r(t) - 0.75); pos.push(x, Math.cos(a) * q, 9.4 + Math.sin(a) * q); } } for (let i = 0; i < 14; i++) for (let j = 0; j < S; j++) { const a = b0 + i * S + j, b = b0 + i * S + (j + 1) % S; idx.push(a, b, a + S, b, b + S, a + S); }   /* the inside of the bell */
        for (let j = 0; j < S; j++) { const a = M * S + j, b = M * S + (j + 1) % S, c = b0 + j, d = b0 + (j + 1) % S; idx.push(a, b, c, b, d, c); } return { pos, idx, check: () => { const m = 20 * S + 3; return [m, [0, pos[m * 3 + 1], pos[m * 3 + 2] - 9.4]]; } }; }, PAL.brass);
      T(30, 30.6, 4.2, 9.4, PAL.black); Ring(41.2, 9.4, 14.6, 0.7, PAL.steelL); Ring(8.4, 9.4, 6.9, 0.8, PAL.steelD); Ring(19, 9.4, 5.8, 0.7, PAL.steelL); Ring(27.6, 7.4, 9.6, 0.9, PAL.steelD); T(3, 4.4, 5.4, 9.4, PAL.steelD);
      for (let i = 0; i < 10; i++) { const a = d2r(i * 36); Ball(36.6, Math.cos(a) * 4.35, 9.4 + Math.sin(a) * 4.35, 0.9, PAL.steelL); }   // studs round the flare
      // the lock, on the right side: plate, pan, frizzen, and a cock that holds a flint
      both((s) => plate([[-4.6, 6], [-4.8, 8.8], [-1, 9.8], [6.6, 9.4], [7.8, 7.6], [4, 6.2]], 5, PAL.steelL, 0.25)); B(4.6, 3, 9.6, 3, 1.6, 0.8, PAL.steelL); E([[5.6, 9.8], [6.6, 9.8], [7.4, 12.6], [6.4, 12.8]], 1.6, PAL.steelL, { y: 3, bevel: 0.15 });
      part('hammer', 0, 3.1, 8.4, () => { E([[-1, 7.6], [-1.6, 9.8], [-2.4, 11.4], [-1.4, 12.6], [1.2, 12.4], [1.2, 11.2], [0, 10.6], [0.6, 8.8], [0.8, 7.6]], 1.1, PAL.steelD, { y: 3.1, bevel: 0.2 }); B(1.6, 3.1, 11.8, 1.8, 1.1, 0.8, PAL.bone); Ty(0, 8.4, 1.3, 1.5, PAL.steelL, 3.2); Ball(-0.4, 3.1, 13, 1, PAL.steelL); });
      part('rod', 20, 0, 3.6, () => { T(7, 33, 1.2, 3.4, PAL.woodD); T(33, 35, 2.2, 3.4, PAL.brass); T(6.4, 7.4, 1.5, 3.4, PAL.brass); }); for (const x of [14, 25]) Ring(x, 3.4, 2, 1.1, PAL.brass);
      E([[-4.6, 3.4], [2.6, 3.4], [1.6, 1.8], [-0.6, -0.2], [-5, -1], [-6, 1.2]], 1.5, PAL.brass, { bevel: 0.2, holes: [[[-4.2, 2.6], [1, 2.6], [-0.8, 0.6], [-4.6, 0]]] }); E([[-2.2, 3], [-1.3, 3], [-1.7, 0.7], [-2.5, 0.9]], 0.8, PAL.steelL, { bevel: 0.1 });
      vm.handFit = { trig: { x: -1.95, z: 1.9 } }; both((s) => { E(star(-17, 5.4, 1.6, 8, 0.5), 0.25, PAL.brass, { y: s * 2.55, bevel: 0.03 }); }); Ball(26.4, 0, 12.2, 1.1, PAL.brass);
      vm.MagRoot = group(33, 0, 9.4); into(vm.MagRoot, () => { Ball(0, 0, 0, 5.4, C(0xb08a5a)); T(1.6, 3.6, 2.6, 0, C(0xb08a5a)); Ring(2.2, 0, 3, 0.6, PAL.red); T(3.4, 4.4, 3.6, 0, C(0xc9a878)); });   // a cloth cartridge: powder and shot tied in a bag
      Muzzle = V(42, 0, 9.4); Support = V(20, 0, 2.4); Sight = 13.4;
      break;
    }
    case 'Doorknocker': {   // a lever-action slug gun: an octagonal barrel like a drainpipe, a brass lion with a ring in its mouth
      E([[-7, 3.6], [-7, 10], [-4, 11.2], [10, 11.2], [11, 10], [11, 3.6]], 5.6, PAL.steelD, { bevel: 0.7 });
      plate([[-5.6, 4.6], [-5.6, 9.6], [-3.8, 10.2], [9.4, 10.2], [9.4, 4.6]], 5.6, PAL.steel, 0.24);
      both((s) => { Ty(3, 7.6, 4.6, 0.6, PAL.brass, s * 3); for (let i = 0; i < 8; i++) { const a = d2r(i * 45 + 22); Ball(3 + Math.cos(a) * 2.2, s * 3.15, 7.6 + Math.sin(a) * 2.2, 1.3, dk(PAL.brass, 0.85)); } Ball(3, s * 3.3, 7.9, 2.6, PAL.brass); both((q) => Ball(3 + q * 0.6, s * 4.4, 8.4, 0.5, PAL.black)); Ball(3, s * 4.5, 7.5, 0.9, dk(PAL.brass, 0.8)); sculpt('dkring' + s, () => sweepPath(Array.from({ length: 13 }, (_, i) => { const a = Math.PI * (1.12 + 0.76 * 1 * 0) + i / 12 * Math.PI * 2 * 0.86 - 0.86 * Math.PI + Math.PI * 0.38; return [3 + Math.cos(a) * 2, s * 4.25, 5.4 + Math.sin(a) * 2]; }), () => 0.36, 10), PAL.steelL); });   // the knocker
      stock(-7, 10, PAL.woodD, 22, 5, 10.6, 5, 6.2); lastStock.plate(PAL.brass, 0.8);
      O(11, 42, 4.8, 8.8, PAL.steel); T(41.8, 42.4, 3.4, 8.8, PAL.black); O(39.4, 42, 5.5, 8.8, PAL.steelD); T(11, 38, 3, 4.9, PAL.steelD); T(38, 39.6, 3.4, 4.9, PAL.brass); Ring(36, 6.9, 7.6, 0.9, PAL.steelD); Ring(26.4, 6.9, 7.4, 0.8, PAL.brass);
      E([[11, 3.4], [11, 6.8], [25.4, 6.8], [26.4, 5.6], [25.4, 3.4]], 6, PAL.woodD, { bevel: 1.2 }); for (let i = 0; i < 5; i++) both((s) => B(13.6 + i * 2.2, s * 3.04, 5, 0.6, 0.16, 2, PAL.wood));
      part('lever', 5, 0, 3.4, () => E([[-3, 3.8], [5.4, 3.8], [5.4, 2.6], [1.4, 2.4], [-0.6, -2], [-6.8, -4.6], [-10.6, -1.4], [-6.6, 2.4], [-4, 2.4]], 1.8, PAL.steelL, { bevel: 0.3, holes: [[[-6, 1.4], [-1.8, 1.4], [-2.2, -1.4], [-6.6, -3.2], [-9, -1.2]]] }));
      part('hammer', -6.6, 0, 10.4, () => E([[-7.2, 10.4], [-9, 12.2], [-8.4, 13], [-7.3, 12.6], [-5.6, 11.2]], 1.3, PAL.steelL, { bevel: 0.2 }));
      E([[-1.6, 3.4], [-0.6, 3.4], [-1, 0.9], [-1.8, 1.2]], 0.8, PAL.brass, { bevel: 0.1 }); (vm.handFit = { trig: { x: -1.3, z: 2 } });
      B(4, 0, 11.3, 9, 3, 0.4, PAL.black); E([[38.4, 11], [40.4, 11], [39.8, 13.2], [39, 13.2]], 1, PAL.brass, { bevel: 0.1 }); notch(-3.4, 11.2, 3.6); screw(-4.8, 5.8, 6.2, 1.1, PAL.brass); screw(8.2, 5.8, 6.2, 1.1, PAL.brass);
      vm.MagRoot = group(4, 0, 9.4); into(vm.MagRoot, () => { T(-2.6, 2.4, 3.3, 0, PAL.red); T(-3.7, -2.6, 3.6, 0, PAL.brass); T(2.2, 2.6, 3.05, 0, dk(PAL.red, 0.7)); Cone(3.3, 0, 2.8, 1.6, PAL.steelL); });   // a fat slug (NOTES 565)
      Muzzle = V(42.8, 0, 8.8); Support = V(19, 0, 2.2); Sight = 13;
      break;
    }
    case 'Carpenter': {   // a nail gun: a cast oxblood body, a brass air bottle, a long strip of nails slanting back under the nose
      const OX = C(0x74301f);
      E([[-8, 5], [-8, 13], [-6, 14.4], [7, 14.4], [11, 12.8], [13, 9.8], [13, 5.6], [10, 4.4], [-6, 4.4]], 7, OX, { bevel: 1.6, round: true, soft: 1.3 });
      T(-9.6, -7.6, 6.8, 9.4, PAL.steelD); T(-10.2, -9.4, 5.6, 9.4, PAL.brass); T(-10.6, -10, 2.6, 9.4, PAL.steelD); for (let i = 0; i < 6; i++) { const a = d2r(i * 60); Ball(-9.7, Math.cos(a) * 3, 9.4 + Math.sin(a) * 3, 0.8, PAL.steelL); }   // cylinder cap and its bolts
      both((s) => { plate([[-4.6, 7], [-4.6, 11.6], [5.4, 11.6], [7.4, 9.4], [5.4, 7]], 7, dk(OX, 0.75), 0.25); E(rect(-3.8, 8.9, 2.4, 9.7), 0.2, PAL.bone, { y: s * 3.82, bevel: 0.03 }); E([[1.9, 7.6], [3.9, 7.6], [3.9, 10], [3.4, 11], [2.4, 11.2], [1.9, 10.4]], 0.24, PAL.bone, { y: s * 3.86, bevel: 0.03 }); });   // a hammer on the side
      T(12, 24, 4.4, 9, PAL.steel); for (let i = 0; i < 4; i++) Ring(14.6 + i * 2.1, 9, 4.9, 0.6, PAL.steelD); T(24, 31, 3, 9, PAL.steelL); E([[29.4, 7.2], [32.6, 7.6], [34, 9], [32.6, 10.4], [29.4, 10.8]], 3.4, PAL.steelD, { bevel: 0.5 }); for (let i = 0; i < 3; i++) both((s) => Cone(34.6, 9 + (i - 1) * 1.1, 0.7, 1.4, PAL.steelL, true, s * 1));   // the biting tip
      E([[-6.4, 14.4], [-4, 14.4], [-4, 16], [-6.4, 16]], 3.4, PAL.steelD, { bevel: 0.2 }); B(-5.2, 0, 15.8, 2.6, 0.9, 0.9, PAL.black); E([[28, 10.4], [29.4, 10.4], [29, 14.9], [28.4, 14.9]], 0.8, PAL.steelL, { bevel: 0.1 });
      // the bottle of air and its hose
      T(-14, -5, 5.4, 2.4, PAL.brass); Ball(-14, 0, 2.4, 5.4, PAL.brass); Ball(-5, 0, 2.4, 5.4, PAL.brass); Ring(-12, 2.4, 5.8, 0.6, PAL.steelD); Ring(-7, 2.4, 5.8, 0.6, PAL.steelD); T(-18.4, -16.6, 2, 2.4, PAL.steelL); hose([[-17.6, 0, 2.6], [-19.4, 0, 5], [-17.4, 0, 8.4], [-13.6, 0, 9.4], [-10, 0, 9.4]], 1, PAL.rubber);
      E([[-9, 4.8], [-7, 4.8], [-7, 1], [-9, 1]], 2, PAL.steelD, { bevel: 0.3 }); Ty(2.4, 13.2, 3, 0.8, PAL.brass, -3.6); Ty(2.4, 13.2, 2.4, 0.2, PAL.bone, -4.1);   // a gauge
      grip(-1.6, 4.6, PAL.black, 11.8, 14, 5.4, 4.2); guard(1, 4.4, PAL.steelD, 6.6, 4.4);
      E([[14, 6.8], [22, 6.8], [21.4, 4.8], [16.4, 3.4], [13.4, 4.2]], 4.4, PAL.black, { bevel: 0.8 });
      vm.MagRoot = group(24, 0, 7);
      into(vm.MagRoot, () => { const n = 15, dx = -19 / n, dz = -12.4 / n; E([[2, 0.4], [-0.6, 1], [-20.6, -12], [-19.8, -14.6], [-17.6, -14.4], [1.8, -2]], 2.4, PAL.steelD, { bevel: 0.3 }); E([[0.4, 0.8], [-19.4, -12], [-20.2, -10.8], [-0.6, 1.8]], 1.4, PAL.steel, { bevel: 0.15 });
        for (let i = 0; i < n; i++) { const x = -0.6 + i * dx, z = 0.4 + i * dz; both((s) => T(x - 3.2, x + 1.6, 0.5, z, PAL.steelL, s * 1.25)); both((s) => T(x - 3.5, x - 3.2, 1.1, z, PAL.brass, s * 1.25)); } B(-19.4, 0, -13.4, 2.6, 3, 2.6, PAL.brass); });   // paper-bound nails, heads back
      Muzzle = V(35.4, 0, 9); Support = V(17.4, 0, 3.4); Sight = 15.4;
      break;
    }
    case 'Windfall': {   // a six-shot grenade launcher: a great orchard-green drum with an apple-red grenade in every chamber
      const GR = C(0x4f6b34), AP = C(0xb43228);
      T(24, 37, 6.6, 8.2, PAL.steelD); T(35.4, 38, 7.8, 8.2, PAL.steel); T(37.8, 38.2, 5.2, 8.2, PAL.black); Ring(28, 8.2, 7.4, 0.8, PAL.brass); for (let i = 0; i < 5; i++) Ring(30 + i * 1.1, 8.2, 7, 0.4, PAL.steel);
      E([[-8, 11.4], [-8, 13.6], [25.6, 13.6], [26.6, 11.4]], 2.8, PAL.steel, { bevel: 0.4 }); E([[21.6, 11.6], [21.6, 3.4], [25.4, 3.4], [25.4, 11.6]], 7.4, PAL.steel, { bevel: 1 });   // the top strap and front frame
      E([[-8, 3], [-8, 13.4], [-1.6, 13.4], [-1.6, 3]], 6.4, PAL.steel, { bevel: 0.9 }); plate([[-7, 4.4], [-7, 11.6], [-2.6, 11.6], [-2.6, 4.4]], 6.4, GR, 0.24);
      vm.CylPart = part('cyl', 10, 0, 7.6, () => {   // the drum
        T(-1, 21, 5, 7.6, PAL.steelD);
        for (let i = 0; i < 6; i++) { const a = d2r(i * 60 + 90), y = Math.cos(a) * 5.4, z = 7.6 + Math.sin(a) * 5.4; T(-0.6, 20.6, 5.3, z, GR, y); T(20.4, 20.9, 4.4, z, PAL.black, y); Ring(19, z, 5.6, 0.7, PAL.brass, 0, y); Ring(1.4, z, 5.6, 0.7, PAL.brass, 0, y); }
        T(-1.1, -0.6, 14.6, 7.6, PAL.steelD); for (let i = 0; i < 6; i++) { const a = d2r(i * 60 + 90), y = Math.cos(a) * 5.4, z = 7.6 + Math.sin(a) * 5.4; T(-1.25, -1, 4.1, z, PAL.black, y); Ring(-1.15, z, 4.9, 0.35, PAL.steelL, 0, y); } T(9.4, 10.6, 15.4, 7.6, PAL.steelD);
        part('rims', 10, 0, 7.6, () => { for (let i = 0; i < 6; i++) { const a = d2r(i * 60 + 90), y = Math.cos(a) * 5.4, z = 7.6 + Math.sin(a) * 5.4; Ball(19.6, y, z, 4.3, AP); T(-1.7, -0.9, 4.4, z, PAL.brass, y); T(-1.9, -1.6, 1.4, z, PAL.steelL, y); } });
      });
      stock(-8, 11.4, PAL.wood, 19, 3.6, 10, 5, 6); lastStock.plate(PAL.rubber, 0.8);
      grip(-3.4, 3.6, PAL.wood, 11.4, 14, 5.4, 4.2); guard(-0.8, 3.2, PAL.steelD, 6.6, 4.2);
      E([[27, 5.2], [31.4, 5.2], [31, 3.6], [30.4, -5], [27.6, -5], [27.2, 3.4]], 3.8, PAL.wood, { bevel: 1, round: true, soft: 1.1 }); for (let i = 0; i < 3; i++) B(29.1, 0, 1.4 - i * 2.2, 3.1, 3.92, 0.4, PAL.woodD);
      E([[4, 13.6], [6, 13.6], [6, 18], [4, 18]], 1, PAL.steelD, { y: -2.8, bevel: 0.2 }); Hol(3.6, 6.4, 4.6, 19.6, PAL.steelD, -2.8); hideAds(() => { T(4.9, 5.1, 3.8, 19.6, C(0x24384a), -2.8); B(4.8, -2.8, 19.6, 0.1, 0.5, 0.5, C(0xFFB03A), null, 2.4); });
      Optic = { x: 3.6, y: -2.8, z: 19.6, r: 1.85, ret: 'dot', col: 0xFFB03A };
      both((s) => { E(star(-4.8, 8, 1.7, 5, 0.5), 0.2, PAL.brass, { y: s * 3.5, bevel: 0.03 }); }); screw(23.4, 10.2, 7.6, 1.1); screw(23.4, 5, 7.6, 1.1); pinT(-6.6, 12.6, 6.6);
      vm.MagRoot = part('mag', 10, 0, 7.6, () => { T(-1.9, -1.3, 13.6, 7.6, PAL.steelD); T(-4.4, -1.9, 3, 7.6, PAL.wood); T(-1.3, 9, 2.4, 7.6, PAL.steelL); part('loaderRounds', 10, 0, 7.6, () => { for (let i = 0; i < 6; i++) { const a = d2r(i * 60 + 90), y = Math.cos(a) * 5.4, z = 7.6 + Math.sin(a) * 5.4; T(-1.3, 3.6, 4.2, z, PAL.brass, y); T(3.6, 5.4, 4.3, z, AP, y); Ball(5.6, y, z, 4.3, AP); Tz(7.7, z - 0.2, z + 0.2, 0.7, PAL.woodD, y); } }); });   // six grenades on a ring
      Muzzle = V(38.8, 0, 8.2); Support = V(29, 0, -0.8); Sight = 19.6;
      break;
    }
    case 'Thumper': {   // a shoulder autocannon: a coil round the barrel, a muzzle brake like a barn grate, a curved box on top
      const OC = C(0x9a7434);
      E([[-9, 3], [-9, 11.4], [-7, 12.6], [17, 12.6], [19, 11], [19, 3]], 7.2, OC, { bevel: 1 }); plate([[-7.4, 4.4], [-7.4, 9.8], [6, 9.8], [8, 7.6], [6, 4.4]], 7.2, dk(OC, 0.8), 0.26);
      T(19, 26, 6.6, 7.8, PAL.steelD); T(26, 50, 3.4, 7.8, PAL.steelD); sculpt('thspring', () => sweepPath(Array.from({ length: 73 }, (_, i) => { const a = i / 72 * Math.PI * 2 * 9; return [26.4 + i / 72 * 15.4, Math.cos(a) * 2.5, 7.8 + Math.sin(a) * 2.5]; }), () => 0.42, 8, 260), PAL.steelL); T(41.8, 43.4, 6.2, 7.8, PAL.steel);
      E([[48, 5], [48, 10.6], [50, 11.6], [57, 11.6], [57, 4], [50, 4]], 6.2, PAL.steel, { bevel: 0.6 }); for (let i = 0; i < 3; i++) { B(50.6 + i * 2.1, 0, 7.8, 0.9, 6.5, 4.6, PAL.black); } T(56.9, 57.3, 3.2, 7.8, PAL.black);   // the brake
      both((s) => { E([[42, 6], [43.6, 6], [30, -0.6], [29, 0.2]], 1, PAL.steelD, { y: s * 2.8, bevel: 0.2 }); Ball(42.8, s * 2.8, 5.8, 1.4, PAL.steelL); });
      E([[-9, 11.6], [-9, 4], [-24, 3.2], [-26, 3.8], [-26, 11.6], [-24, 12.4], [-12, 12.4]], 5.4, PAL.wood, { bevel: 1.2, round: true, soft: 1.2 }); E(rect(-28, 3.2, -25.8, 12.2), 6, PAL.rubber, { bevel: 0.5 });
      grip(-3.2, 3.4, PAL.woodD, 11.4, 14, 5.6, 4.4); guard(-0.6, 3, PAL.steelD, 6.8, 4.4);
      E([[19.4, 4.6], [24.4, 4.6], [24, 3], [23.2, -4.4], [20.4, -4.4], [20, 3]], 4, PAL.wood, { bevel: 1, round: true, soft: 1.1 });
      part('charge', 2, -4, 9.8, () => { Ty(2, 9.8, 1.4, 2.4, PAL.steelL, -4.8); Ty(2, 9.8, 2.8, 3, PAL.wood, -7); }); B(2, -3.7, 9.8, 12, 0.3, 1.4, PAL.black);
      E([[10.6, 12.4], [16, 12.4], [16, 14], [10.6, 14]], 4.8, PAL.steelD, { bevel: 0.3 }); E([[42.4, 10.4], [43.8, 10.4], [43.4, 13.4], [42.8, 13.4]], 0.8, PAL.steelL, { bevel: 0.1 }); E([[-2.6, 12.2], [-1, 12.2], [-1, 16], [-2.6, 16]], 1, PAL.steelD, { y: -4.8, bevel: 0.2 }); B(-1.8, -4.2, 12.2, 2, 2.4, 0.9, PAL.steelD); Hol(-3, -0.6, 4.4, 17.8, PAL.steelD, -4.8); Ring(-2.9, 17.8, 4.6, 0.4, PAL.brass, 0, -4.8); hideAds(() => { T(-1.9, -1.7, 3.6, 17.8, C(0x24384a), -4.8); B(-2, -4.8, 17.8, 0.1, 0.5, 0.5, C(0xFFB03A), null, 2.4); });   // its sights stand to the left of the box
      Optic = { x: -3, y: -4.8, z: 17.8, r: 1.76, ret: 'dot', col: 0xFFB03A };
      rivets(-6, 16, 11.6, 7.2, 6, 0.9, PAL.brass); screw(12, 5.4, 7.8, 1.2, PAL.brass); screw(16.4, 5.4, 7.8, 1.2, PAL.brass); both((s) => { Ty(13.4, 8.4, 4.8, 0.3, PAL.brass, s * 3.62); Ty(13.4, 8.4, 3.6, 0.34, dk(OC, 0.7), s * 3.66); Ty(13.4, 8.4, 2.2, 0.38, PAL.brass, s * 3.7); Ty(13.4, 8.4, 1, 0.42, PAL.black, s * 3.74); });   // a target
      vm.MagRoot = group(13.4, 0, 13.4);
      into(vm.MagRoot, () => { E([[2.6, -1], [-2.6, -1], [-3.2, 4], [-5, 10.4], [0.4, 11.8], [2, 5]], 4.2, PAL.steelD, { bevel: 0.5 }); for (let i = 0; i < 3; i++) both((s) => E([[2.4 - i * 0.5, 1.4 + i * 3], [-2.6 - i * 0.6, 0.6 + i * 3], [-2.8 - i * 0.6, 1.3 + i * 3], [2.2 - i * 0.5, 2.1 + i * 3]], 0.2, PAL.steel, { y: s * 2.12, bevel: 0.03 })); T(-2, 2.2, 2.2, -1.2, PAL.brass); Cone(3, -1.2, 2, 1.6, PAL.red, true); E([[-5.2, 10.2], [-5.6, 11.6], [0.2, 13], [0.6, 11.6]], 4.7, PAL.brass, { bevel: 0.3 }); });
      Muzzle = V(57.8, 0, 7.8); Support = V(22, 0, -0.6); Sight = 17.8;
      break;
    }
    default: {
      autoPistol({ len: 15, slide: PAL.steel, frame: PAL.steelD, gripCol: PAL.wood }); pistolMag(4);
      Support = V(-1, -4.5, -4);
    }
  }
  if (!vm.MagRoot) pistolMag(4);
  // --- detail pass: what turns a silhouette into a made thing. Each gun gets its own, in its own character. -----------
  const S = PAL.steel, SD = PAL.steelD, SL = PAL.steelL, BR = PAL.brass, BK = PAL.black, BN = PAL.bone, WD = PAL.woodD;
  switch (N) {
    case 'Tin Star': {
      on('cyl', () => Ring(0.9, 6.6, 7.1, 0.25, BR));                                           // brass ratchet ring
      for (const s of [-1, 1]) E(star(-1.8, 6.4, 1.1), 0.2, BR, { y: s * 1.95, bevel: 0.04 });   // a small star stamped in the side plate
      B(15, 0, 9.6, 6, 0.9, 0.3, SD);
      break;
    }
    case 'Saloon Six': {
      slotsS(26.5, 30.5, 8.6, 3.62, 3, 0.9, 0.8);                                               // ports cut beside the front sight
      for (const s of [-1, 1]) for (let i = 0; i < 3; i++) B(13 + i * 3.6, s * 1.15, 4.6, 2.2, 0.14, 0.9, BK);   // lightening cuts in the under-lug
      groove(10, 23, 5.7, 2.24, SD, 0.2);
      on('hammer', () => B(-7.5, 0, 10.9, 1.2, 2.3, 0.3, BR));                                   // wide target spur
      plate([[-3.4, 2.6], [-6.6, 2.4], [-11.4, -7.4], [-8.2, -8.4]], 4.4, dk(PAL.woodD, 0.8), 0.18);
      screw(-6.4, -2.4, 4.9, 1.2, BR);
      break;
    }
    case 'Copperhead': {
      E(rect(15.4, 5.8, 20.6, 6.4), 3.5, SD, { bevel: 0.1 }); Ring(21.2, 7.6, 3.7, 0.4, SL);      // shroud collar
      screw(10.5, 2.2, 2.8, 0.8); screw(10.6, -2.4, 2.8, 0.8);
      Ty(-5.2, 7.5, 1.4, 2.2, SL); Ty(-10.4, 4, 0.9, 1.9, SL);                                  // the stock's hinge pin and the latch on its plate
      break;
    }
    case 'Sidewinders': {
      break;
    }
    // ---------------------------------------------------------------- SMGs
    case 'Back-Alley': {
      T(-9.2, -8, 5.9, 7, SD); Ring(-8.5, 7, 6, 0.35, SL); Ring(-7.4, 7, 5.7, 0.3, SL);           // knurled end cap
      both((s) => B(-5.6, s * 1.25, 10.2, 1.4, 0.3, 1.5, SD));                                    // rear sight ears
      B(14, -3.15, 7, 5.6, 1, 4.2, S); Ball(11.2, -3.5, 5.2, 1, SL); screw(14, 9.2, 0.4, 0.9);    // magazine housing and catch
      for (let i = 0; i < 3; i++) B(-0.6 - Math.tan(d2r(12)) * (3 + i * 2.6), 0, 2 - (3 + i * 2.6), 5.3, 3.9, 0.8, BN);   // tape round the grip
      pinT(2, 3.5, 3); pinT(6.4, 3.9, 3);
      Ring(22.3, 7, 5.3, 0.5, SL); Ring(32.8, 7, 4.9, 0.5, SL); crown(36.2, 7, 2.3, SD);
      B(7, 2.72, 8, 6, 0.14, 2, BK);                                                               // ejection port
      E([[20, 9.2], [22, 9.2], [22, 10.4], [21, 10.8], [20, 10.4]], 1, SD, { bevel: 0.15 });        // sling loop on the jacket
      Ty(-8.2, 4.6, 1.3, 2.4, SL);                                                                 // stock hinge
      break;
    }
    case "Hornet's Nest": {
      plate([[-5.4, 4.6], [-5.4, 8.9], [8, 8.9], [10.4, 6.8], [8, 4.6]], 4.6, dk(S, 0.82), 0.22);
      screw(-4.2, 5.6, 5.1, 0.9); screw(13.4, 9, 4.7, 0.9); screw(13.4, 4.6, 4.7, 0.9); screw(6.6, 8, 5.1, 0.8);
      both((s) => B(-5.4, s * 1.2, 11.3, 0.9, 0.35, 2.2, SD)); B(-5.4, 0, 12.2, 0.9, 2.8, 0.35, SD);   // ladder rear sight
      into(vm.MagRoot, () => {
        Ty(0, -5.4, 3.2, 5, SL); B(0, -2.6, -5.4, 5.4, 0.3, 1.1, SL); B(0, -2.6, -5.4, 1.1, 0.3, 5.4, SL);   // winding key
        for (let i = 0; i < 8; i++) { const a = d2r(i * 45 + 22); both((s) => Ball(Math.cos(a) * 5.4, s * 2.15, -5.4 + Math.sin(a) * 5.4, 0.8, SL)); }
      });
      slotsS(30.6, 33.6, 7.2, 4.42, 3, 2.2, 0.5);
      both((s) => { for (let i = 0; i < 3; i++) B(21.9 - i * 0.12, s * 1.72, 2.2 - i * 1.8, 3, 0.14, 0.35, WD); });
      Ring(16.6, 7.2, 4.4, 0.6, SL); E([[26.4, 8.6], [28.2, 8.6], [27.8, 9.4], [26.8, 9.4]], 3.2, SD, { bevel: 0.1 });
      B(5, 2.34, 6, 8, 0.14, 1.6, BK);
      break;
    }
    case 'Rustler': {
      groove(-5.6, 17.6, 6.6, 4.22, dk(Accent, 0.5), 0.26);                                       // upper and lower halves
      plate([[5.4, 3.8], [5.4, 6.2], [11.6, 6.2], [11.6, 3.8]], 4.2, dk(Accent, 0.74), 0.3);       // magazine well
      pinT(-3, 5.2, 4.2); pinT(15.4, 5, 4.2); both((s) => { B(-1.8, s * 2.16, 7.6, 1.6, 0.2, 0.5, BN); Ball(-2.6, s * 2.2, 7.6, 0.7, PAL.red, 0.6); });   // pins, selector
      rail(-3.6, 11.6, 11.2, 2);
      for (const x of [21.5, 23, 33, 34.5]) Ring(x, 7, 4.9, 0.3, SD); T(36, 36.5, 4.2, 7, SD);       // suppressor bands and cap
      slotsS(9.4, 16.8, 4.5, 4.82, 4, 1, 1.1, dk(Accent, 0.45));                                  // handguard vents
      Ty(-6.4, 6.6, 1.6, 2.6, SL);                                                                 // stock hinge
      B(6, 2.14, 7.6, 5, 0.14, 1.5, BK);
      break;
    }
    // ---------------------------------------------------------------- RIFLES
    case 'Quarter Horse': {
      both((s) => { E([[0.4, 6.2], [5, 6.2], [5.6, 7.2], [5, 8.2], [0.4, 8.2]], 0.25, BR, { y: s * 1.96, bevel: 0.05 }); });   // brass loading gate
      E([[26.6, 3.6], [28.4, 3.6], [28.4, 6.4], [26.6, 6.4]], 4.7, SD, { bevel: 0.2 });               // forend cap
      T(44, 45, 2.6, 5.2, SL); crown(48.3, 8, 2.8, SD);
      E([[5, 10.2], [8.6, 10.2], [9.4, 11.6], [8.6, 11.6], [8, 10.8], [6.4, 10.8], [5.8, 11.6], [5, 11.6]], 1.6, SD, { bevel: 0.1 });   // buckhorn rear sight
      both((s) => { Ty(-5.6, 8.4, 0.5, 0.3, SL, s * 2.2); }); E([[-6.6, 6.6], [-4.8, 6.6], [-4.8, 4.8], [-6.6, 4.8]], 0.4, SL, { y: -2.5, bevel: 0.1, holes: [rect(-6.2, 5.2, -5.2, 6.2)] });   // saddle ring
      if (lastStock) lastStock.plate(BR, 0.8);                                                         // brass butt plate, cut to the butt
      both((s) => { for (let i = 0; i < 4; i++) B(-12 - i * 1.3, s * 2.24, 5.4 - i * 0.5, 0.3, 0.12, 3.4, WD, R(0, 0, 0)); });   // chequering on the wrist
      E([[-7, 9.6], [-12, 9], [-12, 9.5], [-7, 10.2]], 1.6, S, { bevel: 0.1 });                         // upper tang
      groove(12, 26, 5, 4.42, WD, 0.24);
      break;
    }
    case 'Lawman AR': {
      groove(-6.6, 13.6, 6.9, 4.22, SD, 0.28);                                                    // receiver seam
      plate([[6.6, 4], [6.6, 6.6], [13.4, 6.6], [13.4, 5], [10, 4]], 4.2, dk(S, 0.8), 0.34);        // magazine well
      B(4, 2.22, 8.6, 7.4, 0.16, 2, SL); Ball(-1.6, 2.5, 8.8, 1.4, SD);                             // dust cover, forward assist
      pinT(-4.6, 5, 4.2, 1); pinT(12.6, 6, 4.2, 1);
      both((s) => E(star(2.6, 5.4, 1.5), 0.2, BR, { y: s * 2.18, bevel: 0.04 }));                    // lawman's star on the well
      rail(-5.6, 12.6, 11, 2.2); rail(15, 28.6, 9.2, 2.2, dk(Accent, 0.6));
      slotsS(15.6, 29, 5.6, 4.62, 5, 0.7, 1.6, dk(Accent, 0.45));
      E([[36, 6.4], [38, 6.4], [38.4, 5.2], [36.4, 5.2]], 1.4, SD, { bevel: 0.15 });                   // bayonet lug
      slotsS(46.4, 48.8, 7.4, 3.22, 3, 1.6, 0.4); Ring(46.1, 7.4, 3.5, 0.3, SL); Ring(30.3, 7.4, 3.4, 0.6, SL); Ring(40, 7.4, 3, 0.5, SL);
      both((s) => B(-17, s * 2.12, 7.4, 8, 0.14, 0.3, dk(Accent, 0.55)));
      E(rect(6.3, 15.43, 7.7, 15.7), 4.4, S, { bevel: 0.1 }); both((s) => Ty(7, 12.9, 1.1, 0.3, SL, s * 2.2)); both((s) => B(5, s * 1.62, 11.6, 2.4, 0.16, 0.5, SL));   // optic hood, windage knobs, clamp
      break;
    }
    case 'Long Rider': {
      flutes(35, 52, 7.4, 2.7, 6, SD); crown(59.2, 7.4, 3.6, SD);
      groove(-6.6, 15.6, 7, 4.22, S, 0.28);
      plate([[6.6, 4.4], [6.6, 6.8], [13.6, 6.8], [13.6, 4.4]], 4.2, S, 0.3);
      pinT(-4.6, 5.4, 4.2, 1); pinT(14.4, 6.4, 4.2, 1); both((s) => { B(-1.8, s * 2.16, 7.8, 1.6, 0.2, 0.5, SL); });
      E([[-12, 8.6], [-24, 7.8], [-24, 9.6], [-13, 10.4]], 3.4, dk(Accent, 0.7), { bevel: 0.6, round: true, soft: 0.6 }); both((s) => Ty(-18, 8.6, 1, 0.3, SL, s * 1.75));   // adjustable cheek piece
      rail(16.6, 32, 9.4, 2.2, dk(Accent, 0.6));
      into(vm.MagRoot, () => { for (const z of [-3, -6, -9]) both((s) => B(-0.6 + z * 0.07, s * 1.62, z, 4.4, 0.14, 0.4, SD)); });
      Ring(33.4, 7.4, 3.6, 0.6, SL); Ring(53.6, 7.4, 4, 0.4, SL);
      both((s) => B(5, s * 2.14, 5.4, 5, 0.14, 0.3, S));
      break;
    }
    case 'Lawman': {
      const gold = PAL.steelD, goldD = SD, goldL = SL;
      plate([[-5.6, 5.2], [-5.6, 8.8], [0.6, 8.8], [0.6, 5.2]], 4.2, goldD, 0.2); plate([[7.6, 5.2], [7.6, 8.8], [13, 8.8], [13, 5.2]], 4.2, goldD, 0.2);   // panels either side of the star
      both((s) => { for (let i = 0; i < 3; i++) { B(-4.4 + i * 1.8, s * 2.34, 7, 0.3, 0.1, 2.6, goldL); B(8.6 + i * 1.6, s * 2.34, 7, 0.3, 0.1, 2.6, goldL); } });   // machining lines
      pinT(-6, 5, 4.2, 1, goldL); pinT(13, 5.2, 4.2, 1, goldL);
      E(rect(-27, 2.2, -25.8, 10.2), 4.2, PAL.black, { bevel: 0.3 });   // rubber butt pad
      slotsS(46.4, 49.6, 7.2, 3.42, 3, 1.6, 0.5); Ring(32.4, 7.2, 3.4, 0.6, goldL); Ring(45.8, 7.2, 3.7, 0.4, goldL);
      
      break;
    }
    // ---------------------------------------------------------------- SHOTGUNS
    case 'Sawbuck': {
      both((s) => { for (let i = 0; i < 3; i++) B(-2.6 + i * 2.2, s * 2.82, 6 + i * 0.5, 1.6, 0.1, 0.25, SL, R(0, 0, 0)); B(4.6, s * 2.82, 5, 2.4, 0.1, 0.25, SL); });   // scroll engraving
      both((s) => { Ty(-3.4, 8.6, 1, 0.3, SL, s * 2.9); Ty(5.6, 9.6, 0.8, 0.3, SL, s * 2.9); });
      on('barrels', () => {
        E(rect(20.4, 6.2, 21.8, 10.8), 8.2, SD, { bevel: 0.25 });                                    // band holding the barrels together
        both((s) => { Ring(35.7, 8.4, 4.3, 0.5, SL, 0, s * 2); });
        E([[8.6, 3.5], [11.4, 3.5], [11, 4.1], [9, 4.1]], 2, SL, { bevel: 0.15 });                    // forend latch
        swivel(22, 4.1);
      });
      both((s) => T(8.02, 8.22, 1.1, 8.4, BK, s * 2));                                               // firing-pin holes in the breech face
      E([[-5.6, 10.1], [-3.4, 10.5], [-3.4, 11], [-5.6, 10.6]], 1.2, SL, { bevel: 0.1 });               // tang safety
      break;
    }
    case "Homesteader": {
      pinT(-1, 5.4, 4.6, 1); pinT(4.6, 5, 4.6, 1); both((s) => Ball(-3.4, s * 2.34, 6.6, 1.1, PAL.red));   // trigger-group pins, cross-bolt safety
      plate([[-4.6, 4.2], [-4.6, 6.4], [6.4, 6.4], [6.4, 4.2]], 4.6, dk(S, 0.82), 0.2);
      T(45.2, 46.2, 3.4, 5, SD); crown(50.3, 8.6, 3.5, SD); Ring(14.6, 8.6, 4.3, 0.7, SL);
      E(rect(40.6, 5.4, 41.6, 8.4), 1.6, SD, { bevel: 0.1 });                                          // barrel clamp
      on('pump', () => { both((s) => B(26, s * 3.06, 5, 9, 0.14, 0.5, WD)); T(18.6, 19.2, 6.3, 5, SD); T(32.8, 33.4, 6.3, 5, SD); });
      both((s) => { for (let i = 0; i < 4; i++) B(-13 - i * 1.3, s * 2.34, 5.6 - i * 0.5, 0.3, 0.12, 3.4, WD); });
      both((s) => { B(2.6, s * 2.36, 8, 4.4, 0.12, 2, BR); B(2.6, s * 2.42, 8, 3.4, 0.1, 0.3, SD); });                          // brass maker's plate
      break;
    }
    case 'Stampede': {
      groove(-7.6, 19.6, 7, 5.62, dk(Accent, 0.5), 0.3);
      plate([[3, 3.8], [3, 6.4], [11, 6.4], [11, 3.8]], 5.6, dk(Accent, 0.72), 0.3);
      pinT(-5.6, 5, 5.6, 1.1); pinT(18, 5, 5.6, 1.1); both((s) => { B(-2.4, s * 2.86, 8, 1.8, 0.2, 0.5, BN); });
      both((s) => { for (let i = 0; i < 4; i++) B(-5.6 + i * 1.5, s * 2.84, 9.4, 0.4, 0.12, 2.4, BN); B(-3.4, s * 2.86, 9.4, 7, 0.12, 0.4, BN, R(-24, 0, 0)); });   // a tally of five scratched in the receiver
      slotsS(31.4, 39, 7.6, 4.22, 4, 1.2, 1); crown(40.3, 7.6, 4, SD); Ring(20.4, 7.6, 6.9, 0.6, SL); Ring(29.8, 7.6, 6.9, 0.5, SL);
      both((s) => B(-16, s * 2.52, 7.2, 9, 0.14, 0.4, dk(Accent, 0.5))); hideAds(() => E([[-10, 10.8], [-20, 10.6], [-20, 11.6], [-11, 11.8]], 4, BK, { bevel: 0.5, round: true, soft: 0.6 }));   // cheek pad (under the cheek when aimed, not across the sights)
      both((s) => { for (let i = 0; i < 3; i++) B(15.9 - i * 0.1, s * 1.72, 1.6 - i * 1.6, 3, 0.14, 0.35, SD); });
      break;
    }
    case "Dragon's Breath": {
      const ember = C(0xFF7A1A), scale = dk(Accent, 0.7);
      both((s) => { for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) E([[-4.4 + i * 2.6 + (r % 2) * 1.3, 5 + r * 1.8], [-3.1 + i * 2.6 + (r % 2) * 1.3, 6.2 + r * 1.8], [-1.8 + i * 2.6 + (r % 2) * 1.3, 5 + r * 1.8]], 0.2, r % 2 ? scale : Accent, { y: s * 2.44, bevel: 0.04 }); });   // scales
      both((s) => Ball(9.6, s * 2.5, 9, 1.5, ember, 2.2));                                           // eyes
      rivets(13.6, 34.6, 10.7, 4.7, 6, 0.7, SL);
      for (let i = 0; i < 4; i++) E([[-8.6 + i * 0.2, 9.6 - i * 1.2], [-11.4, 8.9 - i * 1.2], [-8.6 + i * 0.2, 8.4 - i * 1.2]], 1.2, BN, { bevel: 0.15 });   // spines down the back
      for (let i = 0; i < 3; i++) B(-2 - Math.tan(d2r(20)) * (3 + i * 2.8), 0, 4.2 - (3 + i * 2.8), 6.3, 4.7, 0.8, C(0x3a1a14));   // leather wrap
      Ring(12.4, 8.4, 4.6, 0.7, SL); Ring(33, 4.8, 3.6, 0.5, SL);
      on('pump', () => { T(15.4, 16, 6.6, 4.8, SD); T(28, 28.6, 6.6, 4.8, SD); });
      pinT(-1, 5.4, 4.8, 1); pinT(6, 5, 4.8, 1);
      break;
    }
    // ---------------------------------------------------------------- LMGs
    case 'Iron Mule': {
      rivets(-6.6, 20.6, 4.6, 7.04, 7, 0.9, SL); rivets(-6.6, 20.6, 11, 7.04, 7, 0.9, SL);
      plate([[-4, 5.6], [-4, 10], [8, 10], [8, 5.6]], 7, dk(Accent, 0.78), 0.2);
      B(10, 3.56, 8, 8, 0.14, 2.6, BK);                                                               // ejection port on the right
      E([[-2, 10.6], [14, 10.6], [14, 11.6], [-2, 11.6]], 7.6, dk(Accent, 0.6), { bevel: 0.2 });        // feed tray lip under the cover
      T(22, 44, 1.8, 5.2, S); Ring(44.4, 6.6, 6.4, 0.9, SD); Ring(22.6, 8, 4.6, 0.8, SL); crown(58.3, 8, 4.4, SD);   // gas tube and block
      slotsS(54.6, 57.6, 8, 4.82, 3, 2.2, 0.5);
      E([[-28.4, 2], [-27, 2], [-27, 0.4], [-30.6, -0.6], [-30.6, 0.4], [-28.4, 0.8]], 5, SD, { bevel: 0.2 });   // shoulder rest
      into(vm.MagRoot, () => {
        E(rect(-6.6, -6.4, 6.6, -4.4), 7.2, C(0xD8C24A), { y: -3, bevel: 0.1 });                     // stencil stripe
        both((s) => B(0, -3 + s * 3.6, -1.4, 3, 0.3, 1.6, SL)); E([[-3, 0.6], [3, 0.6], [2.4, 2], [-2.4, 2]], 1, SD, { y: -3, bevel: 0.2, holes: [rect(-1.8, 0.9, 1.8, 1.5)] });   // latches and carry handle
      });
      pinT(-4.6, 6, 7, 1.2); pinT(16, 5, 7, 1.2);
      break;
    }
    case 'Thresher': {
      for (const x of [-6.6, 3, 12.6]) E(rect(x - 0.7, 2.4, x + 0.7, 12.2), 8.5, BR, { bevel: 0.2 });   // brass straps round the breech
      rivets(-6.6, 12.6, 4, 8.52, 5, 0.9, SL); rivets(-6.6, 12.6, 10.8, 8.52, 5, 0.9, SL);
      both((s) => { B(-1.8, s * 4.06, 7.4, 6.4, 0.14, 3.4, BK); B(-1.8, s * 4.12, 7.4, 5.6, 0.14, 2.6, BR); });   // maker's plate
      into(vm.SpinPart, () => { T(21.6, 22.4, 10.2, 0, SD); for (let i = 0; i < 6; i++) { const a = d2r(i * 60); T(22.3, 22.6, 1.5, Math.sin(a) * 3.3, BK, Math.cos(a) * 3.3); } T(-10, -9, 9.8, 0, PAL.steel); T(9.6, 10.6, 9.8, 0, PAL.steel); });   // muzzle plate with six bores, extra clamps
      into(vm.MagRoot, () => on('wheel', () => { for (let i = 0; i < 6; i++) { const a = d2r(i * 60); both((s) => B(Math.cos(a) * 2.2, s * 2.74, Math.sin(a) * 2.2, 0.4, 0.14, 1.8, PAL.steelD, R(0, 0, 0))); } Ty(0, 0, 1.6, 5.9, SL); }));
      E([[14, 3.4], [18, 3.4], [18, 5], [14, 6]], 5, SD, { bevel: 0.4 });                              // yoke under the barrels
      on('crank', () => Ball(10, -14.4, 1, 2.4, PAL.wood));
      break;
    }
    // ---------------------------------------------------------------- SNIPERS
    case 'Widowmaker': {
      flutes(16, 60, 8.2, 2.9, 6, BK); crown(70.2, 8.2, 3.8, SD); Ring(14.4, 8.2, 4.6, 0.6, SL); Ring(65.6, 8.2, 4.2, 0.4, SL);
      both((s) => { for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) Ball(-9.6 + i * 1.3 - j * 0.5, s * 2.32, 5 - j * 1.4, 0.6, C(0x34343c)); });   // stippled grip
      both((s) => { for (let i = 0; i < 4; i++) B(14 + i * 4, s * 2.32, 5, 2.4, 0.14, 0.7, C(0x34343c)); });      // forend vents
      screw(-1, 4.2, 4.7, 1, SL); screw(12, 4.4, 4.7, 1, SL); swivel(26, 3.5); swivel(-28, 0.6);
      both((s) => Ty(-33, 4.4, 1.2, 0.3, SL, s * 2.32));                                             // butt-pad adjuster
      on('bolt', () => { T(-10.8, -10.2, 2.6, 8.2, SL); for (let i = 0; i < 3; i++) Ring(-8.6 + i * 1.2, 8.2, 3.3, 0.3, SD); });   // cocking piece, grooved shroud
      into(vm.MagRoot, () => E(rect(-3.4, -4.6, 3.4, -3.9), 3.6, SL, { bevel: 0.1 }));
      E(rect(-30, 11, -20, 11.4), 3.6, BK, { bevel: 0.1 });
      break;
    }
    case 'Railroad Spike': {
      hose([[-2, -2.9, 9], [8, -3.1, 11.6], [20, -2.6, 12]], 1, C(0x1c1c22)); hose([[-4, 2.9, 5], [10, 3.1, 3.6], [22, 2.4, 3.4]], 0.9, C(0x1c1c22));   // power cables
      for (let i = 0; i < 6; i++) both((s) => { Ball(22.6 + i * 7.4, s * 2.34, 11.2, 0.8, SL); Ball(22.6 + i * 7.4, s * 2.34, 3.8, 0.8, SL); Ball(24.4 + i * 7.4, s * 2.34, 11.2, 0.8, SL); Ball(24.4 + i * 7.4, s * 2.34, 3.8, 0.8, SL); });   // clamp bolts
      both((s) => { for (let i = 0; i < 5; i++) B(-6 + i * 2.2, s * 2.84, 4.4, 1.3, 0.12, 0.9, i % 2 ? BK : C(0xE8C020)); });   // hazard stripe
      for (let i = 0; i < 6; i++) B(-6 + i * 1.6, 0, 11.4, 0.5, 4.6, 0.9, SD);                         // heat-sink fins
      both((s) => { Ty(12, 7.4, 3.2, 0.3, BK, s * 2.86); Ty(12, 7.4, 2.4, 0.3, BN, s * 2.92); B(12.5, s * 3, 7.9, 0.3, 0.1, 1.6, PAL.red, R(0, 0, 0)); });   // charge gauge
      T(64.6, 66.4, 6, 7.5, SD); both((s) => B(66.2, 0, 7.5 + s * 2.6, 2.4, 2.4, 0.8, S));                // rail tips
      E([[-28.4, 3.4], [-27, 3.4], [-27, 9.8], [-28.4, 9.8]], 4.8, PAL.rubber, { bevel: 0.3 });
      pinT(-5, 5, 5.6, 1.1); pinT(15, 5, 5.6, 1.1);
      break;
    }
    // ---------------------------------------------------------------- LAUNCHERS
    case 'Dynamite Dan': {
      for (const x of [9, 14.5, 26, 31]) Ring(x, 9, 11, 0.5, PAL.steel); rivets(6, 34, 9, 10.6, 6, 1, BR);
      E([[2.6, 12.4], [5.4, 12.4], [5.4, 14.2], [2.6, 14.2]], 3, BR, { bevel: 0.3 }); Ty(4, 14.2, 1.4, 3.6, SL);   // top hinge
      E([[4, 3.2], [7, 3.2], [7, 4.6], [4, 4.6]], 2.4, BR, { bevel: 0.3 }); Ball(5.5, 0, 2.9, 1.3, SL);          // latch
      E([[10, 13.6], [12.4, 13.6], [12.4, 14.4], [10, 14.4]], 2.2, SD, { bevel: 0.1 }); both((s) => { for (let i = 0; i < 3; i++) B(12.9, s * 0.6, 15 + i * 1, 0.2, 0.5, 0.2, BN); });
      Ty(-18, 10, 3.4, 5.4, C(0xe8d8b0)); Ty(-18, 10, 4.2, 0.6, SD, -2.8); Ty(-18, 10, 4.2, 0.6, SD, 2.8); hose([[-18, 0, 11.6], [-8, 0.6, 12.6], [3, 0, 13.6]], 0.5, C(0xe8d8b0));   // fuse-cord reel on the stock, fed forward
      both((s) => { for (let i = 0; i < 3; i++) B(17.8 - i * 0.1, s * 1.72, 1.4 - i * 1.6, 3.2, 0.14, 0.35, WD); });
      E(rect(-29.8, 0.8, -29.2, 9), 5.4, BR, { bevel: 0.1 });
      both((s) => E(star(-14, 5.6, 2), 0.2, Accent, { y: s * 2.54, bevel: 0.04 }));
      break;
    }
    case 'Boomtown': {
      for (const x of [-12, 20, 28]) Ring(x, 9.6, 7.9, 0.7, SD); for (const x of [16, 24]) T(x, x + 1.4, 7.6, 9.6, C(0xD8C24A));   // bands and yellow warning rings
      for (let i = 0; i < 6; i++) { const a = d2r(i * 60); T(-5.4, 11.4, 0.5, 9.6 + Math.sin(a) * 4.5, WD, Math.cos(a) * 4.5); }   // slats in the wooden heat shield
      E([[-12, 5.6], [-8, 5.6], [-8.6, 3.2], [-13.4, 2.6]], 4, PAL.rubber, { bevel: 0.8 });           // shoulder rest
      E([[1.6, 4.4], [11, 4.4], [11, 6.2], [1.6, 6.2]], 4.4, SD, { bevel: 0.3 }); pinT(3, 5.2, 4.4, 1); pinT(9.6, 5.2, 4.4, 1);   // trigger housing
      swivel(-14, 6.2); swivel(30, 6.2);
      both((s) => { for (let i = 0; i < 3; i++) B(17.9 - i * 0.1, s * 1.82, 2.4 - i * 1.6, 3.4, 0.14, 0.35, WD); });
      Ring(8.8, 17, 4.3, 0.3, SL, 0, -3.6); Ty(8.8, 13.6, 1.2, 1.6, SL, -3.6);
      break;
    }
    case 'Fireworks Finale': {
      const hot = [C(0xFFE27A), C(0x4AD0FF), C(0x7CFF6A), C(0xFF5A4A)]; let k = 0;
      for (const y of [-2.3, 2.3]) for (const z of [11.2, 6.6]) { T(26.8, 27.3, 4.7, z, hot[k++ % 4], y, 0.5); }   // bright ring round each mouth
      for (const x of [-2, 9, 20]) { E(rect(x, 4, x + 1.4, 13.8), 9.9, BN, { bevel: 0.1 }); E(rect(x + 1.4, 4, x + 2.4, 13.8), 9.9, C(0x4AD0FF), { bevel: 0.1 }); }   // candy bands round the pod
      for (const x of [-8.6, 26.4]) for (const z of [4, 14]) both((s) => Ball(x, s * 5.1, z, 1.2, SL));
      hose([[-3, 3.6, 14.8], [-8, 4.4, 15.2], [-11, 3.6, 12.4], [-9.4, 3, 9]], 0.5, BN);                      // master fuse trailing off the back
      E([[8, 14.4], [18, 14.4], [18, 16.4], [16.6, 16.4], [16.6, 15.4], [9.4, 15.4], [9.4, 16.4], [8, 16.4]], 1.4, SD, { bevel: 0.2 });   // carry handle
      both((s) => { for (let i = 0; i < 3; i++) B(17.9 - i * 0.1, s * 1.82, 1.4 - i * 1.6, 3.4, 0.14, 0.35, SD); });
      break;
    }
    // ---------------------------------------------------------------- ENERGY
    case 'Tesla Coil': {
      for (const x of [-8.4, 11.6]) for (const z of [3.8, 10.2]) { both((s) => { B(x, s * 2.86, z, 2.4, 0.16, 2.4, BR); Ball(x, s * 2.96, z, 0.8, SD); }); }   // brass corner brackets
      both((s) => { Ty(2, 7, 3.4, 0.3, BK, s * 2.86); Ty(2, 7, 2.6, 0.3, BN, s * 2.94); B(2.4, s * 3.04, 7.5, 0.3, 0.1, 1.5, PAL.red); });   // voltmeter
      slotsS(-6, -1, 7, 5.62, 4, 3, 0.4, WD);
      hose([[-2, 0, 15], [3, 1.4, 16.4], [9, 1.2, 13], [13, 0.6, 10]], 0.5, C(0xC06A30)); hose([[5, 0, 15], [8, -1.4, 16], [12, -1.2, 12.4], [14, -0.6, 9.6]], 0.5, C(0xC06A30));   // copper leads from the valves
      T(19.4, 20.4, 5.6, 7, BN); T(37.6, 38.4, 5.6, 7, BN);                                           // porcelain insulators
      E([[-6, 11], [-2.6, 11], [-2.6, 11.6], [-6, 11.6]], 2.4, SD, { bevel: 0.1 }); E([[-5.6, 11.6], [-4.8, 11.6], [-3, 14.2], [-3.8, 14.2]], 0.6, BR, { bevel: 0.1 }); Ball(-3.2, 0, 14.4, 1.3, BK);   // knife switch
      for (let i = 0; i < 4; i++) { const a = d2r(i * 90 + 45); Ball(40, Math.cos(a) * 4.7, 7 + Math.sin(a) * 4.7, 1.1, SD); }
      break;
    }
    case "Will-o'-Wisp": {
      for (const x of [8.4, 29.6]) for (let i = 0; i < 6; i++) { const a = d2r(i * 60); Ball(x, Math.cos(a) * 4.9, 8 + Math.sin(a) * 4.9, 1, PAL.steelL); }   // rivets round the lantern caps
      into(vm.MagRoot, () => { Ring(-4, 0, 8.3, 0.5, BR); Ring(4, 0, 8.3, 0.5, BR); });
      for (let i = 0; i < 3; i++) Ty(19 + (i - 1) * 0.2, 17.6 + i * 1.5, 1.7, 0.4, BR);                    // chain links above the carry ring
      both((s) => { E([[-6, 5], [-4, 7.6], [-6, 8.6], [-3, 8.2], [-1, 5.6], [-3.4, 6.2]], 0.2, Accent, { y: s * 2.34, bevel: 0.04, glow: 1.2 }); E([[2, 5], [4.4, 5], [5.6, 8.6], [3.6, 6.4], [1.6, 8.6]], 0.2, Accent, { y: s * 2.34, bevel: 0.04, glow: 1.2 }); });   // glowing runes
      slotsS(31, 33.4, 8, 9.2, 2, 2.6, 0.5, BK);
      both((s) => { Tz(-14, 5.4, 8.6, 1.6, C(0xbff7ea), s * 2.5, 0.3); Tz(-14, 8.6, 9.2, 1, BR, s * 2.5); });      // vials on the stock
      pinT(-5, 5, 4.6, 1, BR); pinT(5.6, 5, 4.6, 1, BR);
      break;
    }
    case 'Frostbite Beam': {
      const hoseC = C(0x7fb6d8);
      hose([[4, -2.4, 12.6], [10, -3.2, 12], [16, -3, 9], [20, -1.6, 7.6]], 0.9, hoseC); hose([[4, 2.4, 12.6], [12, 3.2, 10.6], [18, 2.2, 8]], 0.9, hoseC);   // coolant lines
      groove(-7.6, 15.6, 6.4, 5.42, C(0x9aa8b6), 0.3); plate([[8, 3.6], [8, 6], [15.6, 6], [15.6, 3.6]], 5.4, C(0xD2DAE2), 0.24);
      both((s) => { for (let i = 0; i < 3; i++) E([[-5 + i * 2.6, 7.6], [-3.8 + i * 2.6, 9.6], [-2.6 + i * 2.6, 7.6], [-3.4 + i * 2.6, 7.6], [-3.8 + i * 2.6, 8.4], [-4.2 + i * 2.6, 7.6]], 0.2, Accent, { y: s * 2.74, bevel: 0.04, glow: 0.8 }); });   // chevrons
      slotsS(-7, -3, 5, 5.42, 3, 1.4, 0.5, C(0x9aa8b6));
      for (const x of [17.4, 38.4]) T(x, x + 0.8, 5.4, 7, PAL.steel);
      for (let i = 0; i < 4; i++) { const a = d2r(i * 90 + 45); E([[38.6, 0], [42.4, 0], [40, 2.6]], 0.4, C(0xDFF6FF), { bevel: 0.08, glow: 0.8 }).position.add(new THREE.Vector3(Math.cos(a) * 1.8, 7 + Math.sin(a) * 1.8, 0)); }   // frost fins round the emitter
      pinT(-5, 5, 5.4, 1); pinT(13, 5, 5.4, 1); Ty(4, 12.6, 1.6, 5.4, PAL.steelD);
      break;
    }
    case 'Hellfire Hose': {
      both((s) => hose([[11.6, s * 4.8, 6.8], [14.6, s * 4.2, 6.9], [16.4, s * 2.7, 7]], 1.2, BK));   // fuel lines from the tanks into the barrel's root
      both((s) => { for (let i = 0; i < 4; i++) B(-6 + i * 2, s * 2.52, 5.2, 1.2, 0.12, 1, i % 2 ? BK : C(0xE8C020)); });   // hazard stripe
      plate([[-6, 6.6], [-6, 9.4], [8, 9.4], [8, 6.6]], 5, C(0x6E2014), 0.22); rivets(-5, 7, 8, 5.5, 5, 0.8, SL);
      hose([[44, 0.6, 3.6], [36, 1.8, 3], [28, 1.6, 4.4]], 0.6, BR); Ring(30.4, 7, 5.6, 0.5, SL); Ring(14.4, 7, 5.6, 0.6, SL);
      part('valve', 4, 0, 12.3, () => { for (let i = 0; i < 12; i++) { const a = d2r(i * 30), b = d2r(i * 30 + 30); hose([[4 + Math.cos(a) * 2.2, Math.sin(a) * 2.2, 12.4], [4 + Math.cos(b) * 2.2, Math.sin(b) * 2.2, 12.4]], 0.9, PAL.red); } for (let i = 0; i < 4; i++) { const a = d2r(i * 90 + 20); B(4 + Math.cos(a) * 1.1, Math.sin(a) * 1.1, 12.3, 2.2, 0.55, 0.45, PAL.red, R(0, i * 90 + 20, 0)); } Tz(4, 11.9, 12.8, 1.5, PAL.steelL); });   // red valve wheel, with spokes: it turns
      both((s) => { for (let i = 0; i < 3; i++) B(23.9 - i * 0.1, s * 1.72, 2.4 - i * 1.6, 3.2, 0.14, 0.35, SD); });
      break;
    }
    // ---------------------------------------------------------------- WONDER
    case 'Buzzsaw': {
      const yel = C(0xC8A020), yd = dk(yel, 0.7);
      for (let i = 0; i < 5; i++) { const a = d2r(40 + i * 35); Ball(34 + Math.cos(a) * 12.5, -2.9, 7.4 + Math.sin(a) * 12.5, 1.2, SL); Ball(34 + Math.cos(a) * 12.5, 2.9, 7.4 + Math.sin(a) * 12.5, 1.2, SL); }   // bolts round the guard
      both((s) => { for (let i = 0; i < 4; i++) E([[2 + i * 2.6, 5], [3.4 + i * 2.6, 5], [4.6 + i * 2.6, 7.4], [3.2 + i * 2.6, 7.4]], 0.2, BK, { y: s * 3.24, bevel: 0.04 }); });   // hazard chevrons
      plate([[-6.4, 4.6], [-6.4, 9.8], [0.6, 9.8], [0.6, 4.6]], 6.4, yd, 0.24); rivets(-5.4, -0.4, 5.2, 6.9, 3, 0.8, SL); rivets(-5.4, -0.4, 9.2, 6.9, 3, 0.8, SL);
      T(-6, -5, 1.6, 12.6, SL, 3.4); hose([[-5.4, 3.4, 12.6], [-2, 3.8, 14.6], [2, 3.4, 13.6]], 0.5, BK); E([[1.4, 12.6], [3.6, 12.6], [3.6, 14.6], [1.4, 14.6]], 1.6, PAL.red, { y: 3.4, bevel: 0.4 });   // pull-start cord and handle
      T(6, 11, 2.2, 4.2, SD, 3.6); T(11, 11.6, 2.8, 4.2, SL, 3.6);                                        // exhaust stub
      E([[14, 6], [24, 6.2], [24, 8], [14, 8.2]], 4.4, SL, { bevel: 0.2 });                                 // bare steel arm to the arbor
      pinT(18, 7.1, 4.4, 1.2, SD); pinT(21.6, 7.1, 4.4, 1.2, SD);
      both((s) => { for (let i = 0; i < 3; i++) B(-14 - i * 2.4, s * 2.52, 7.2, 1.2, 0.14, 2.6, C(0x2a2a30)); });
      break;
    }
    case 'Thunderhead': {
      const gold = C(0xC8782E), goldD = C(0x8A4E1C); gold.metal = 1; goldD.metal = 0.9;
      for (let i = 0; i < 6; i++) B(-5 + i * 1.7, 0, 14.6, 0.5, 4.6, 0.9, PAL.steelD);                                    // cooling fins
      both((s) => { Ty(15.4, 5.2, 2.6, 0.3, PAL.black, s * 3.14); Ty(15.4, 5.2, 1.9, 0.3, PAL.bone, s * 3.2); B(15.8, s * 3.3, 5.6, 0.3, 0.1, 1.2, PAL.red); });   // charge gauge
      for (const x of [-7.6, 17.6]) for (const z of [5.2, 13]) both((s) => { E([[x - 1.2, z - 1.2], [x + 1.2, z - 1.2], [x + 1.2, z + 1.2], [x - 1.2, z + 1.2]], 0.3, gold, { y: s * 3.14, bevel: 0.05, glow: 0.2 }); Ball(x, s * 3.3, z, 0.9, goldD); });   // copper corner brackets
      both((s) => E([[-6.6, 12.6], [16.6, 12.6], [16.6, 13.4], [-6.6, 13.4]], 0.2, gold, { y: s * 3.14, bevel: 0.04, glow: 0.3 }));
      rivets(19, 29, 9, 5.1, 4, 0.9, goldD); crown(30.2, 9, 5.2, goldD);
      both((s) => { for (let i = 0; i < 3; i++) B(-14 - i * 2.2, s * 2.32, 5.6 - i * 1.4, 0.3, 0.12, 3.2, BK); });
      break;
    }
    case "Fan of Knives": {
      for (const x of [-8.4, 20.4]) for (const z of [3.6, 11]) both((s) => { B(x, s * 2.86, z, 2.6, 0.16, 2.2, BR); Ball(x, s * 2.98, z, 0.8, SD); });   // brass corners
      Ty(23.4, 5, 2.2, 5.8, BR); Ty(23.4, 5, 1.4, 6.2, SD);                                              // roller at the mouth
      both((s) => { for (let i = 0; i < 3; i++) B(-13 - i * 2.2, s * 2.32, 6.4, 0.3, 0.12, 3, BR); });
      E(rect(-25.2, 4, -23.8, 9.8), 4.8, BR, { bevel: 0.2 });
      pinT(-5, 5, 5.6, 1, BR);
      break;
    }
    case 'Intervention': {
      groove(-5.6, 13.6, 6.9, 4.62, PAL.black, 0.28); pinT(-4.4, 5, 4.6, 1); pinT(12.6, 6, 4.6, 1);                         // receiver seam and pins
      screw(-20, 9.2, 4, 1, PAL.steelD); screw(-34.6, 4, 4, 1, PAL.steelD); swivel(-20, 1.2, PAL.steelD); swivel(40, 4.2);   // stock screws, sling studs
      Ring(14.6, 6.8, 3.2, 0.5, PAL.steelL); crown(77.2, 6.8, 2.8, PAL.steelD);                                               // barrel nut, crown
      on('bolt', () => { for (let i = 0; i < 3; i++) Ring(-8.6 + i * 1.2, 8.2, 3.3, 0.3, C(0x3a3a46)); });
      break;
    }
    default: break;
  }
  // --- vault tier hardware: every gun has its own three upgrades (I, II, III), built on top of the re-finish ----
  if (tier > 0 && tier < 5) {   // (NOTES 283) not on a legendary: its finish is the show, not bolt-ons
    const gold = C(0xF2C43A), g = C(TIER_GLOW[tier]), M = Muzzle, mx = Muzzle.X, mz = Muzzle.Z;
    const Spike = (x, y, z, h, col, glow = 0, d = 1.3) => vm.Part(cur, 3, V(x, y + oy, z + h / 2), V(d, d, h), col, null, glow);
    const both = (fn) => { fn(-1); fn(1); };
    const t2 = tier >= 2, t3 = tier >= 3;
    switch (N) {
      case 'Tin Star':
        both((s) => E(star(mx - 3, mz, 3), 0.4, gold, { y: s * 1.9, bevel: 0.05, glow: 0.6 }));                        // I star muzzle plates
        if (t2) { T(9, 19, 4.6, 7.4, PAL.steel); Ring(19, 7.4, 5.6, 0.8, g, 2.2); }                                     // II bull barrel sleeve
        if (t3) { Ring(4, 6.6, 10.4, 0.9, g, 2.6); E(star(-8.6, 9.4, 2.1, 8, 0.6), 0.5, gold, { bevel: 0.1, glow: 1 }); }   // III glowing cylinder, spur hammer (kept under the sights)
        break;
      case 'Saloon Six':
        scope(1, 13, 12.4, 2.4, PAL.steelD, g, 0.7);                                                                        // I pistol scope
        if (t2) E(rect(24, 3, 31.4, 5.6), 3, gold, { bevel: 0.5, glow: 0.4 });                                          // II barrel weight
        if (t3) for (let i = 0; i < 4; i++) Spike(14 + i * 4, 0, 9.6, 2.6, g, 2.6, 1);                                  // III vent flames along the rib
        break;
      case 'Copperhead':
        B(-5, 0, -19, 4, 2.8, 7, gold, R(-12, 0, 0), 0.4);                                                             // I extended magazine
        if (t2) { Ty(5, 7.6, 7.4, 1.6, gold, 3, 0.5); Ty(5, 7.6, 3, 2, PAL.black, 3); }                                 // II side drum
        if (t3) { T(15, 23, 2.2, 10.2, gold, 0, 0.8); Ring(22, 8.8, 7, 0.7, g, 2.4); }                                  // III second barrel
        break;
      case 'Sidewinders':
        both((s) => Cone(mx + 1.6, mz + s * 1.3, 1.1, 3.4, PAL.bone, true));                                           // I fangs
        if (t2) for (let i = 0; i < 4; i++) Ring(3 + i * 3.2, 7.6, 5.6, 0.9, C(0x4ad06a), 1.2);                         // II coiled snake
        if (t3) both((s) => Ball(13, s * 2, 9.4, 1.5, C(0xff3030), 3));                                                 // III red eyes
        break;
      case 'Back-Alley':
        T(15, 24, 3, 3.2, PAL.black); T(24, 24.6, 3.2, 3.2, C(0xfff0a0), 0, 3);                                         // I taped-on torch
        if (t2) for (let i = 0; i < 5; i++) Spike(23 + i * 2.4, 0, 9, 2.6, PAL.steelL);                                 // II nails through the jacket
        if (t3) { for (let i = 0; i < 6; i++) Ring(-6 + i * 4.6, 7, 6.8, 0.5, g, 2.2); }                                // III live wire wrap
        break;
      case "Hornet's Nest":
        Cone(mx + 2.6, mz, 2.2, 6, gold, true, 0, 0.6);                                                                // I stinger muzzle
        if (t2) both((s) => E([[2, 9], [12, 11], [20, 16], [8, 14], [-4, 12]], 0.3, C(0xdff6ff), { y: s * 3.4, bevel: 0.05, glow: 0.8 }));   // II wings
        if (t3) { Ty(11, -2.4, 16, 3.4, C(0xFFD23A), 0, 1.4); for (let i = 0; i < 3; i++) Ty(11, -2.4, 16.6, 0.5, PAL.black, -1.2 + i * 1.2); }   // III honeycomb drum
        break;
      case 'Rustler':
        both((s) => E(star(12, 7.6, 2, 4, 0.5), 0.3, gold, { y: s * 2.2, bevel: 0.04, glow: 0.8 }));                    // I gold throwing stars
        if (t2) for (let i = 0; i < 4; i++) B(22 + i * 3.4, 0, 9.6, 2.4, 0.3, 3.4, PAL.steelL, R(0, 0, (i - 1.5) * 16), 0.2);   // II fins on the suppressor
        if (t3) { Ring(36, 7, 7.4, 0.8, g, 2.6); B(2, 0, 12.4, 5, 3.4, 0.3, PAL.brass, null, 0.4); }   // III brass plate on top, glowing muzzle
        break;
      case 'Quarter Horse':
        E([[30, 6.2], [38, 6.2], [36, 2], [33, 2]], 2, PAL.brass, { bevel: 0.4 });                                      // I saddle ring / barrel band
        if (t2) { scope(0, 16, 12.6, 2.6, PAL.brass, g, 0.62); }                                                              // II brass scope
        if (t3) { both((s) => E([[-24, 6], [-14, 8], [-18, 3]], 0.4, gold, { y: s * 2.5, bevel: 0.08, glow: 1 })); O(40, 49, 4, 8, gold); }   // III horseshoe inlay, gold barrel end
        break;
      case 'Lawman AR':
        E(star(-16, 6, 3.2), 5, gold, { bevel: 0.2, glow: 0.6 });                                                       // I badge in the stock
        if (t2) { E([[mx - 10, mz - 2], [mx + 6, mz - 2.4], [mx + 11, mz - 3.2], [mx + 5, mz - 4.6], [mx - 10, mz - 4]], 0.7, C(0xd8dce6), { bevel: 0.2 }); }   // II bayonet
        if (t3) { both((s) => B(22, s * 2.6, 7.2, 14, 0.3, 1, C(0x4a8cff), null, 2.4)); B(7, 0, 16.2, 2, 2, 1, PAL.red, null, 2.6); }   // III police lights
        break;
      case 'Long Rider':
        T(mx, mx + 8, 4.4, mz, PAL.black);                                                                             // I long brake
        if (t2) both((s) => E([[38.2, 5.6], [39.8, 5.6], [34, -6], [33, -5]], 1, gold, { y: s * 2.3, bevel: 0.2 }));      // II deployed bipod, from the clamp
        if (t3) { hideAds(() => { T(12, 16.4, 5, 13.2, PAL.steelD); T(16, 16.6, 4.4, 13.2, g, 0, 2.6); }); for (let i = 0; i < 5; i++) Ring(36 + i * 3.6, mz, 4.6, 0.5, g, 2.2); }   // III big objective lens, rifled glow
        break;
      case 'Lawman':
        for (let i = 0; i < 3; i++) Ring(16.4 + i * 5.2, 7.2, 5.8, 0.5, PAL.brass);                                       // I brass bands on the handguard
        if (t2) { E([[mx - 8, mz - 2], [mx + 6, mz - 2.4], [mx + 10, mz - 3.2], [mx + 5, mz - 4.4], [mx - 8, mz - 4]], 0.7, C(0xd8dce6), { bevel: 0.2 }); }   // II bayonet
        if (t3) { E(star(-16, 6, 3.2), 5, gold, { bevel: 0.2, glow: 0.6 }); Cone(mx + 2.4, mz, 3.8, 4, PAL.steelD, false, 0, 0.6); }   // III badge in the stock, a muzzle brake
        break;
      case 'Sawbuck':
        on('barrels', () => both((s) => T(36, 44, 3.9, 8.4, PAL.steelD, s * 2)));                                       // I longer barrels (on the barrels, so they open with them)
        if (t2) for (let i = 0; i < 4; i++) T(-16 + i * 3, -13 + i * 3, 2.6, 2.6, PAL.red, 2.6);                        // II shell loops on the stock
        if (t3) on('barrels', () => { both((s) => { T(44, 45, 4.6, 8.4, g, s * 2, 2.6); }); B(22, 0, 10.8, 26, 1.4, 0.6, gold, null, 1); });  // III glowing bores, gold rib along the barrels
        break;
      case "Homesteader":
        T(50, 56, 3.2, 5, PAL.steel); T(44, 56, 3.2, 5, PAL.steel);                                                     // I magazine extension
        if (t2) { for (let i = 0; i < 5; i++) T(0 + i * 2.8, 2.6 + i * 2.8, 2.6, 11.6, i % 2 ? PAL.red : C(0x2a6ad0), 0); B(6.4, 0, 10.6, 15, 3, 0.5, PAL.black); }   // II shell saddle
        if (t3) { Cone(mx + 3, mz, 6.4, 5, gold, false, 0, 1); for (let i = 0; i < 4; i++) { const a = d2r(i * 90 + 45); Spike(mx + 1, Math.cos(a) * 3, mz + Math.sin(a) * 3 - 1.5, 3, PAL.bone, 0, 1); } }   // III breacher muzzle
        break;
      case 'Stampede':
        E(rect(20, 2.4, 38, 4.4), 3, PAL.steelD, { bevel: 0.3 });                                                       // I under rail
        if (t2) into(vm.MagRoot, () => { Ty(0, -7, 15, 3.4, PAL.steelD, 4.6); Ty(0, -7, 6, 3.8, gold, 4.8, 0.5); Ty(0, -7, 2.4, 13, PAL.steelL); });   // II second drum, side by side on one axle
        if (t3) { for (let i = 0; i < 5; i++) B(-4 + i * 5, 0, 12.6, 3.4, 4, 0.3, PAL.brass, R(18, 0, 0), 0.3); Ring(mx - 2, mz, 7.6, 0.9, g, 2.6); }   // III brass heat plates on the rail
        break;
      case "Dragon's Breath":
        both((s) => E([[36, 10], [42, 15], [38, 10]], 0.6, PAL.bone, { y: s * 3, bevel: 0.1 }));                        // I horns
        if (t2) { T(29, 37.2, 0.9, 3.7, PAL.brass); Ring(31, 8.4, 4.3, 0.5, PAL.brass); Ring(35.4, 8.4, 4.3, 0.5, PAL.brass); T(37.2, 38.2, 1.25, 3.7, PAL.steelD); Ball(38.9, 0, 3.7, 0.85, C(0x7ac4ff), 3); }   // II pilot light: a brass feed under the barrel, clamped on, burning blue behind the muzzle
        if (t3) { both((s) => Ball(34, s * 2.6, 10.4, 1.6, C(0xFFE060), 3)); for (let i = 0; i < 5; i++) Spike(-4 + i * 4, 0, 10.8, 2.4 - Math.abs(i - 2) * 0.4, C(0xFF7A1A), 2); }   // III eyes and a spine of fire
        break;
      case 'Iron Mule':
        B(8, -8, -3, 14, 8, 12, C(0x4a5034));                                                                           // I bigger ammo box
        if (t2) hideAds(() => { both((s) => E([[24.4, 4.4], [25.6, 4.4], [25.6, 19.4], [24.4, 19.4]], 4.8, PAL.steelD, { y: s * 4.4, bevel: 0.3 })); E([[24.4, 19.2], [25.6, 19.2], [25.6, 21.2], [24.4, 21.2]], 13.6, PAL.steelD, { bevel: 0.3 }); both((s) => { for (const z of [6.4, 12, 17.4]) Ball(25.7, s * 5.6, z, 0.6, SL); }); });   // II gun shield: two plates with a sighting slot between them, which step aside when you aim
        if (t3) { fins(40, 54, 8, 6.4, 6, g); both((s) => B(4, s * 3.7, 8, 20, 0.3, 1.2, g, null, 2.4)); }              // III red-hot barrel
        break;
      case 'Thresher':
        on('wheel', () => { Ty(0, 0, 10.4, 6, gold, 0, 0.4); for (let i = 0; i < 10; i++) { const a = d2r(i * 36); Ty(Math.cos(a) * 4.3, Math.sin(a) * 4.3, 1.2, 6.3, PAL.steelL); } });                             // I larger gold drum
        if (t2) { T(8, 14, 13.4, 7, PAL.brass); Ring(14, 7, 14.6, 1, gold, 0.6); }                                      // II barrel shroud
        if (t3) { for (let i = 0; i < 8; i++) { const a = d2r(i * 45); Ball(56.5, Math.cos(a) * 6, 7 + Math.sin(a) * 6, 1.3, C(0xFFB040), 2.6); } }   // III lanterns round the muzzle
        break;
      case 'Widowmaker':
        T(mx, mx + 10, 5, mz, PAL.black);                                                                               // I suppressor
        if (t2) { both((s) => E([[30, 5], [31.6, 5], [26, -5], [25, -4]], 1, PAL.steelD, { y: s * 2.4, bevel: 0.2 })); }   // II bipod
        if (t3) { for (let i = 0; i < 8; i++) both((s) => E([[-20 + i * 1.5, 2 + i * 0.4], [-19 + i * 1.5, 2 + i * 0.4], [-19 + i * 1.5, 7], [-20 + i * 1.5, 7]], 0.3, PAL.bone, { y: s * 2.4, bevel: 0.04 })); hideAds(() => T(20.4, 21, 3.6, 12.8, PAL.red, 0, 2.6)); }   // III kill tallies, red lens
        break;
      case 'Railroad Spike':
        for (let i = 0; i < 6; i++) Ty(23.5 + i * 7.4, 13.4, 2.4, 3, PAL.brass);                                        // I capacitor row
        if (t2) both((s) => { for (let i = 0; i < 3; i++) B(28 + i * 12, s * 3, 7.5, 8, 0.3, 0.8, g, null, 2.6); });     // II arc strips
        if (t3) { Ring(66, 7.5, 12, 1.1, g, 2.8); Ring(60, 7.5, 9, 0.8, C(0xdff6ff), 2.8); Ball(64.6, 0, 7.5, 2.6, C(0xdff6ff), 3); }   // III muzzle accelerator rings
        break;
      case 'Dynamite Dan':
        for (const z of [15.4, 17]) T(8, 20, 2.6, z, Accent, 0);                                                        // I spare sticks strapped on top
        if (t2) { Ring(14, 15.6, 5.4, 0.9, PAL.black); Tz(-2, 9.6, 13, 3.4, PAL.brass); Ball(-2, 0, 14, 2.4, PAL.red, 1.6); }   // II plunger detonator
        if (t3) { T(33, 40, 13.4, 9, PAL.steelD); for (let i = 0; i < 6; i++) { const a = d2r(i * 60); Spike(39, Math.cos(a) * 6, 9 + Math.sin(a) * 6 - 1.5, 3, gold, 1, 1.2); } }   // III mortar muzzle
        break;
      case 'Boomtown':
        E([[8.6, 12.2], [14, 12.2], [14, 14.9], [8.6, 14.9]], 3.4, PAL.steelD, { y: -3.6, bevel: 0.4 }); B(8.5, -3.6, 14.2, 0.2, 1.8, 0.36, g, null, 2); B(14.1, -3.6, 13.6, 0.3, 2.2, 1.5, g, null, 2.4);   // I targeting computer under the sight
        if (t2) for (const y of [-6.6, 6.6]) { T(-4, 14, 3.4, 9.6, C(0x4A5A3A), y); Cone(16.4, 9.6, 3.4, 4, Accent, true, y); }   // II side rockets
        if (t3) { both((s) => E([[-22, 9.6], [-12, 9.6], [-22, 18]], 0.6, PAL.red, { y: s * 5, bevel: 0.1 })); Ring(-16, 9.6, 11, 1, g, 2.6); }   // III tail fins and afterburner ring
        break;
      case 'Fireworks Finale':
        E(rect(7, 14.4, 27, 15.8), 3.4, PAL.steelD, { bevel: 0.3 }); for (let i = 0; i < 6; i++) { Tz(8.4 + i * 3.6, 15.8, 17.4, 0.6, PAL.bone); Spike(8.4 + i * 3.6, 0, 17.2, 3, [C(0xFFD23A), C(0x4AD0FF), C(0x7CFF6A), C(0xFF5A4A)][i % 4], 1.6, 1.6); }   // I sparkler rack
        if (t2) both((s) => { T(-8, 26, 4.4, 18.4, Accent, s * 3.2); Cone(28.4, 18.4, 4.2, 5, C(0xFFD23A), true, s * 3.2, 0.6); });   // II two more tubes
        if (t3) { B(28, 0, 15, 1, 11.4, 1, PAL.steelD); B(28, 0, 2.8, 1, 11.4, 1, PAL.steelD); both((s) => B(28, s * 5.2, 8.9, 1, 1, 13.2, PAL.steelD)); for (let i = 0; i < 4; i++) { Ball(28.6, -3.9 + i * 2.6, 15.6, 1.4, i % 2 ? C(0xFF6FAE) : C(0xFFF0A0), 2.8); Ball(28.6, -3.9 + i * 2.6, 2.2, 1.4, i % 2 ? C(0xFFF0A0) : C(0xFF6FAE), 2.8); } }   // III fairy lights on a frame round the mouth
        break;
      case 'Tesla Coil':
        Tz(16, 10, 16, 1.4, PAL.brass); Ball(16, 0, 16.6, 2.4, Accent, 2.6);                                            // I second spark post
        if (t2) { Ring(40, 7, 13.4, 1.4, PAL.brass); Ring(40, 7, 16, 0.6, g, 2.6); }                                    // II double toroid
        if (t3) { for (let i = 0; i < 4; i++) { const a = d2r(i * 90 + 45); T(40, 48, 0.9, 7 + Math.sin(a) * 4, C(0xdff6ff), Math.cos(a) * 4, 3); } Ring(48, 7, 9, 0.6, PAL.brass); B(48, 0, 7, 0.6, 8.6, 0.6, PAL.brass); B(48, 0, 7, 0.6, 0.6, 8.6, PAL.brass); Ball(48, 0, 7, 3, C(0xdff6ff), 3); }   // III arc cage, the spark held where its bars cross
        break;
      case "Will-o'-Wisp":
        into(vm.MagRoot, () => Ball(-4, 0, -1.4, 3, Accent, 2.8));                                                                               // I a second wisp in the jar
        if (t2) { for (let i = 0; i < 3; i++) { const x = -5 + i * 3.8; B(x, -2.7, 6.8, 1.2, 1, 1.8, PAL.brass); Tz(x, 4.6, 8.8, 2.2, C(0xbff7ea), -3.5, 0.35); Ball(x, -3.5, 6.6, 1.5, Accent, 2.6); Tz(x, 8.8, 9.6, 2.5, PAL.brass, -3.5); Tz(x, 4, 4.6, 2.5, PAL.brass, -3.5); } }   // II spare wisps in vials, clipped to the side
        if (t3) { Ring(34, 8, 13.6, 0.8, C(0xeafff8), 2.8); for (let i = 0; i < 6; i++) { const a = d2r(i * 60); Spike(38, Math.cos(a) * 5.4, 8 + Math.sin(a) * 5.4 - 1.5, 3, PAL.brass, 0.6, 1); } }   // III crowned bell
        break;
      case 'Frostbite Beam':
        for (let i = 0; i < 4; i++) Spike(18 + i * 5, 0, 9.4, 3.4 - i * 0.4, C(0xDFF6FF), 1.6, 1.6);                    // I icicles on the barrel
        if (t2) { Ty(-2, 12.6, 4.6, 4.4, PAL.steelL); Ty(-2, 12.6, 3.2, 4.8, Accent, 0, 1.2); }                         // II second coolant canister
        if (t3) { for (let i = 0; i < 6; i++) { const a = d2r(i * 60); vm.Part(cur, 3, V(45, Math.cos(a) * 3.4 + oy, 7 + Math.sin(a) * 3.4), V(1.6, 1.6, 7), C(0xDFF6FF), R(-90 + Math.sin(a) * 30, -Math.cos(a) * 30, 0), 2.4); } }   // III crystal cluster emitter
        break;
      case 'Hellfire Hose':
        Tz(-4, 8.6, 10.4, 1.2, PAL.brass, 4.8); Ty(-4, 11, 3, 1.0, PAL.steelL, 4.8);                               // I pressure gauge on the right tank
        if (t2) { T(10, 19, 4.6, 0.6, C(0xC8302A)); Ball(10, 0, 0.6, 4.6, C(0xC8302A)); Ball(19, 0, 0.6, 4.6, C(0xC8302A)); }   // II third tank, under the barrel ahead of the guard
        if (t3) { for (let i = 0; i < 6; i++) { const a = d2r(i * 60); Spike(49, Math.cos(a) * 3.6, 7 + Math.sin(a) * 3.6 - 2, 4, C(0xFF7A1A), 2.6, 1.6); } Ball(48.6, 0, 3.6, 2.6, C(0x5AB0FF), 3); }   // III burner crown
        break;
      case 'Buzzsaw':
        both((s) => E(arc(34, 7.4, 13.6, 200, 330, 8).concat(arc(34, 7.4, 12, 330, 200, 8)), 0.8, PAL.steelD, { y: s * 2.7, bevel: 0.2 }));   // I lower guard
        if (t2) on('knob', () => { const tt = []; for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, r = i % 2 ? 7.6 : 5.6; tt.push([Math.cos(a) * r, Math.sin(a) * r]); } E(tt, 0.9, gold, { y: -3.1, bevel: 0.2, glow: 0.6, holes: [arc(0, 0, 2.4, 0, 330, 8)] }); });   // II second blade
        if (t3) { for (let i = 0; i < 5; i++) Spike(-6 + i * 4, 0, 11.4, 2.6, g, 2.4, 1.2); Ty(34, 7.4, 3, 4, g, 0, 2.8); }   // III hot exhaust stacks, glowing hub
        break;
      case 'Thunderhead':
        for (let i = 0; i < 7; i++) Ball(-4 + i * 3.4, 0, 3, 1.2, C(0xBFEFFF), 2.6);                                    // I arc lamps underneath
        if (t2) { both((s) => E(star(10, 16.8, 3.4), 0.4, gold, { y: s * 2.2, bevel: 0.05, glow: 1.2 })); }             // II copper stars
        if (t3) { Ring(34, 9, 12, 1, gold, 1.4); for (let i = 0; i < 3; i++) Ty(-1 + i * 6, 9.4, 4.4, 7.4, C(0xBFEFFF), 0, 2.6); }   // III rotors white-hot, halo
        break;
      case "Fan of Knives":
        both((s) => E(star(-14, 7, 2.4, 4, 0.5), 0.3, PAL.bone, { y: s * 2.5, bevel: 0.04, glow: 0.6 }));               // I throwing-star inlay
        if (t2) { for (let i = 0; i < 4; i++) B(-2 + i * 5, 0, 12.2, 4.4, 1.6, 0.25, C(0xC9CED8), R(14, 0, 0), 0.2); }   // II spare blades racked on top
        if (t3) { Ball(26, 0, 8, 3, g, 3); for (let i = 0; i < 2; i++) Ring(24 - i * 4, 8, 12 - i * 2, 0.6, g, 2.6); E([[-6.2, 11.4], [-1.8, 11.4], [-1.6, 14.6], [-2.6, 16.4], [-5.4, 16.4], [-6.4, 14.6]], 3, PAL.bone, { bevel: 0.6 }); both((s) => Ball(-4, s * 0.7, 14.4, 1.1, g, 2.6)); E(rect(-5, 12, -3, 12.4), 3.1, PAL.black, { bevel: 0.05 }); }   // III a death's head standing on the receiver, eyes lit
        break;
      case 'Intervention':
        E(rect(-28.6, 11.4, -13.4, 12.2), 3, C(0x8a7a5a), { bevel: 0.3 });                                                   // I a tan cheek pad
        if (t2) { both((s) => E([[40, 4.6], [42, 4.6], [37, -5.6], [35.6, -5.6]], 0.9, PAL.steelD, { y: s * 2.6, bevel: 0.2 })); }   // II the bipod let down
        if (t3) { hideAds(() => Hol(28.2, 32, 5.1, 12.8, PAL.black)); for (let i = 0; i < 3; i++) Ring(50 + i * 7, 6.8, 3.4, 0.4, C(0x7CFF4A), 2.4); }   // III a sunshade on the scope, lit bands on the barrel
        break;
      // ---- the oddities: three looks each, every piece set on the body it belongs to
      case 'Come-Back Kid':
        for (const q of ['', '2']) { sfx = q; on('boom', () => {
          both((sd) => { E([[14.6, 9.0], [19.6, 9.9], [19.6, 10.5], [14.6, 9.6]], 0.3, gold, { y: sd * 1.02, bevel: 0.05 }); });       // I a gold line down the wing
          if (t2) E([[7.6, 11.9], [21.4, 13.0], [23.4, 11.9], [21.4, 12.2], [8.4, 11.0]], 0.8, gold, { bevel: 0.2 });                    // II a second edge, gold, on the outside
          if (t3) both((sd) => { for (const x of [11.4, 13.2]) Ball(x, sd * 1.16, 8.7 + (x - 11.4) * 0.16, 0.9, g, 2.6); E(star(3.3, 5.2, 0.9, 5, 0.5), 0.3, g, { y: sd * 1.5, bevel: 0.04, glow: 1.8 }); });   // III lit studs and a star
        }); } sfx = '';
        break;
      case 'Whaler':
        both((sd) => { B(9.6, sd * 2.75, 7.4, 13, 0.25, 0.7, gold); B(9.6, sd * 2.75, 9.6, 13, 0.25, 0.4, gold); });                    // I gold lines along the lock
        if (t2) { Ring(23, 7.8, 7.5, 0.9, gold); Ring(32, 7.8, 7.5, 0.9, gold); on('winch', () => Ty(8, 7.6, 11.4, 0.4, gold, -8.5)); }     // II gold rings on barrel and winch
        if (t3) into(vm.MagRoot, () => { Ring(7.4, 0, 2.6, 0.6, g, 2.4); both((sd) => E([[11, 0.9], [16.6, 0], [11, -0.9]], 0.25, g, { y: sd * 0.62, bevel: 0.04, glow: 1.8 })); });             // III a rune lit in the harpoon's head
        break;
      case 'Bear Trap':
        for (let i = 0; i < 4; i++) Spike(18 + i * 3, 0, 11.9, 1.8, PAL.steelL, 0, 1.2);                              // I teeth along the top of the drum
        if (t2) Ring(22.2, 7.4, 10.2, 0.8, gold);                                                                      // II a brass band
        if (t3) both((s) => { Ty(4, 7, 2.4, 0.4, g, s * 2.9, 2.4); Ty(4, 7, 3, 0.2, PAL.black, s * 2.75); });            // III lamps either side, like eyes
        break;
      case 'Jack-in-the-Box':
        Ty(4, 9, 1.2, 1.6, gold, -4.8); B(4, -5.9, 7, 1, 0.6, 5.2, gold); Ty(4, 5, 1.6, 1.6, PAL.red, -6.9);           // I the winding handle
        if (t2) both((s) => E(star(10, 11, 1.6), 0.2, gold, { y: s * 4.1, bevel: 0.04 }));                              // II gold stars
        if (t3) for (let i = 0; i < 5; i++) Ball(-4 + i * 4.4, 0, 15.1, 1.2, i % 2 ? C(0xFFE060) : g, 2.6);              // III a row of marquee bulbs
        break;
      case 'William Tell': {
        const lea = C(0x6A3A22);
        for (const x of [12, 24]) B(x, 0, 6.6, 1, 3.9, 4, gold);                                                       // I brass bands on the tiller
        if (t2) { B(16, 2.5, 3.6, 8, 1.4, 4, lea); for (let i = 0; i < 3; i++) { Tz(14 + i * 2, 5.6, 9, 0.5, PAL.wood, 2.5); Cone(14 + i * 2, 9.6, 1, 1.4, PAL.bone, true, 2.5); } }   // II a quiver at the side
        if (t3) Ball(38.7, 0, 12.1, 1.6, g, 2.8);                                                                      // III a lit bead on the stirrup
        break; }
      case 'Wrecking Ball':
        both((s) => { B(3, s * 3.1, 7.3, 8, 0.2, 5, gold); for (let i = 0; i < 3; i++) B(0 + i * 3, s * 3.22, 7.3, 1, 0.1, 5, PAL.black); });   // I hazard plates
        if (t2) { Ty(4, 12.6, 3.2, 4, PAL.steelD); both((s) => Ty(4, 12.6, 4, 0.4, gold, s * 2.1)); }                    // II a second cable drum
        if (t3) { Tz(-4, 11, 12.4, 1.6, PAL.steelD); Ball(-4, 0, 13.2, 2, g, 2.6); }                                    // III a warning beacon
        break;
      case 'Hall of Mirrors':
        both((s) => B(3, s * 2.75, 7.3, 8, 0.2, 4, C(0xDCEBF2), null, 0.6));                                            // I mirror plates
        if (t2) { T(33, 35, 5.4, 7.4, gold); Ring(34, 7.4, 6, 0.9, gold); }                                            // II a gold lens cap
        if (t3) E([[0, 11.2], [6, 11.2], [3, 15]], 1.6, C(0xBFEFFF), { bevel: 0.2, glow: 1.6 });                         // III a prism on top
        break;
      case 'Calliope':
        Tz(2, 11.6, 14, 1.4, gold); Ball(2, 0, 14.4, 1.6, gold);                                                     // I a brass whistle
        if (t2) for (let i = 0; i < 6; i++) B(-5 + i * 2, -3.3, 8, 1.6, 0.3, 2.2, i % 2 ? PAL.black : PAL.bone);          // II a keyboard on the side
        if (t3) both((s) => Ty(23, 2.2, 2, 0.4, g, s * 2.9, 2.4));                                                     // III lamps on the boiler
        break;
      case 'Lariat': {
        const rope = C(0xC9A46A);
        both((s) => Ty(-14, 6.6, 2.4, 0.3, gold, s * 2.25));                                                         // I conchos on the stock
        if (t2) Ty(4, 6.8, 5, 1.6, rope, 3);                                                                          // II a spare coil hung on the side
        if (t3) Ring(30, 7.4, 3.2, 0.7, g, 2.4);                                                                       // III a lit ring at the muzzle
        break; }
      case 'Loaded Dice': {
        const iv = C(0xF2EEE4);
        Ring(21, 7.6, 11.2, 0.9, gold);                                                                                // I a brass band round the cup
        if (t2) both((s) => { for (let i = 0; i < 3; i++) Ty(2 + i * 3, 7, 0.9, 0.2, iv, s * 2.6); });                 // II pips along the sides
        if (t3) { B(2, 0, 12.6, 3.2, 3.2, 3.2, gold, null, 0.4); for (const [y, z] of [[-0.8, 13.4], [0, 12.6], [0.8, 11.8]]) Ball(3.62, y, z, 0.6, g, 2.6); }   // III a gold die on top, its pips lit
        break; }
      case 'House Edge':
        both((s) => B(7, s * 2.4, 6.8, 24, 0.25, 0.8, gold));                                                          // I brass rails
        if (t2) both((s) => E(star(14, 7, 1.4, 4, 0.5), 0.2, C(0xC8302A), { y: s * 2.38, bevel: 0.04 }));              // II diamonds on the felt
        if (t3) B(7, 0, 10.75, 26, 4.2, 0.3, C(0x3AE07A), null, 1.4);                                                  // III the felt lit from inside
        break;
      case 'Sawbones':
        for (const x of [0, 10]) B(x, 0, 6.9, 1.2, 4, 1.2, PAL.steelD);                                                // I clamps hold the syringe down
        if (t2) { T(0, 10, 2.4, 5, C(0xD8EEF2), 2.8, 0.25); T(1, 8, 1.9, 5, C(0x5AE07A), 2.8, 0.9); for (const x of [-0.6, 10.6]) T(x - 0.5, x + 0.5, 2.6, 5, PAL.steelL, 2.8); }   // II a second vial clipped on
        if (t3) T(18.6, 30, 1.1, 9.4, g, 0, 2.4);                                                                      // III the needle glows
        break;
      case 'Tilt':
        both((s) => Ty(14, 7, 2.6, 0.6, C(0xFF4A8A), s * 3.1, 1));                                                      // I bumpers
        if (t2) both((s) => { for (let i = 0; i < 5; i++) Ball(-5 + i * 3, s * 2.9, 9, 1, i % 2 ? C(0xFFE040) : C(0xFF4A8A), 1.6); });   // II score lights
        if (t3) for (const x of [10, 22]) Ring(x, 12.8, 5.2, 0.7, g, 2.4);                                              // III lit rings round the lane
        break;
      case 'Poltergeist':
        Ring(18.5, 7.4, 8.4, 0.6, gold);                                                                               // I a band round the jar
        if (t2) { Tz(7, 12.6, 15, 1.4, PAL.bone); Ball(7, 0, 15.8, 1.2, C(0xFFD060), 3); }                             // II a second candle
        if (t3) both((s) => E(star(2, 7, 2, 5, 0.4), 0.2, g, { y: s * 2.75, bevel: 0.04, glow: 1.6 }));                 // III sigils on the sides
        break;
      case 'Bullwhip':
        Ball(1.6, 0, 14.2, 2.6, gold);                                                                                 // I a brass pommel
        if (t2) both((s) => E([[-2.6, 6], [-1.2, 6], [0.4, 10], [-1, 10]], 0.2, C(0x2A1A10), { y: s * 1.75, bevel: 0.03 }));   // II a binding wrap
        if (t3) B(1.6, 0, 13.4, 3.2, 3.6, 0.6, g, null, 2.2);                                                          // III a lit collar
        break;
      case 'Live Wire': {
        const cop = C(0xB87333);
        for (let i = 0; i < 4; i++) Ring(15.6 + i * 5, 7.4, 5.3, 0.5, cop);                                            // I a copper coil, all of it on the tube
        if (t2) both((s) => { B(3, s * 2.7, 7, 8, 0.2, 4, C(0xE8C81E)); for (let i = 0; i < 3; i++) B(0.4 + i * 2.6, s * 2.82, 7, 0.8, 0.1, 4, PAL.black); });   // II warning plates
        if (t3) for (let i = 0; i < 2; i++) Tz(-2 + i * 7, 11, 14.2, 2, g, 0, 2.4);                                    // III the jars' cores burn
        break; }
      case 'Tumbleweed':
        T(-7.1, -6.6, 8, 7.6, gold); T(15.6, 16.1, 8, 7.6, gold);                                                      // I brass on the cask heads
        if (t2) Ring(32.3, 7.6, 15.6, 1.4, gold);                                                                      // II a gold lip on the bell
        if (t3) { Ring(31.9, 7.6, 14.2, 0.6, C(0xFF7A2A), 2.4); Ring(4.5, 7.6, 12.7, 0.6, g, 2.2); }                     // III an ember-lit lip on the bell, a lit hoop
        break;
      case 'Gusher':
        into(vm.MagRoot, () => { Ty(-3.8, 0, 2.6, 0.6, PAL.bone, -2.3); B(-3.6, -2.66, 0.4, 1.0, 0.1, 0.3, PAL.red); });                                // I a pressure gauge on the left tank
        if (t2) Ring(39.4, 7.4, 4.2, 0.8, gold);                                                                       // II a brass collar on the line
        if (t3) Ring(42.6, 7.4, 6, 0.7, g, 2.4);                                                                       // III a ring of fire at the nozzle
        break;
      case 'Hocus Pocus':
        both((s) => E(star(4, 6, 1.4), 0.2, gold, { y: s * 2.35, bevel: 0.04 }));                                      // I gold stars
        if (t2) for (const x of [22, 28, 34]) Ring(x, 6.6, 2.3, 0.5, PAL.steelL);                                      // II silver rings on the wand
        if (t3) T(17, 36.6, 2.1, 6.6, g, 0, 1.6);                                                                      // III the wand alight
        break;
      case "Dead Man's Hand": {
        const chips = [C(0xC8302A), C(0x1A1A1A), C(0x2A6AD0), C(0xF2EEE4)];
        both((s) => { for (let i = 0; i < 4; i++) Ty(-4 + i * 5, 6, 1.4, 0.2, gold, s * 2.6); });                       // I brass studs
        if (t2) for (let k = 0; k < 4; k++) Ty(12, 6.4, 3.4, 0.4, chips[k], -(2.7 + k * 0.42));                          // II a stack of chips on the side
        if (t3) both((s) => { B(6, s * 2.9, 11, 5, 0.2, 3, C(0xF2EEE4), null, 0.4); B(6, s * 3.02, 11, 1.4, 0.1, 1.4, g, null, 2.4); });   // III a lit ace on the shoe
        break; }
      case 'Barn Door': if (vm.DoorRoot) into(vm.DoorRoot, () => both((s) => {
        for (const z of [-8, 5]) B(-3, s * 0.95, z, 8, 0.4, 1.4, PAL.steelD);                                          // I the hinge straps run on across the door
        if (t2) B(0, s * 0.95, -1.4, 26, 0.4, 1.8, C(0x8A2A1A));                                                       // II a rail across the middle
        if (t3) { Ty(0, -8.2, 7, 0.4, gold, s * 1.05); E(star(0, -8.2, 3, 8, 0.45), 0.3, g, { y: s * 1.3, bevel: 0.04, glow: 1.6 }); }   // III a hex sign, lit
      })); break;
      case 'Old Faithful':
        Tz(10, 10, 10.9, 13.3, gold);                                                                                    // I a gold band round its shoulder
        if (t2) { Ty(10, 8.9, 5, 1, PAL.brass, -7.1); Ty(10, 8.9, 4, 0.3, PAL.bone, -7.65); B(10.4, -7.9, 9.4, 0.4, 0.2, 1.6, PAL.red, R(-30, 0, 0)); }   // II a second gauge on its side
        if (t3) { Ring(36, 9, 5.4, 0.9, g, 2.4); Tz(10, 6.7, 7.4, 15.7, g, 0, 1.6); }                                     // III lit bands
        break;
      case 'Homing Pigeon':
        T(-4, 4, 1.8, 7, PAL.brass, -3.4); T(-4.4, -3.8, 2.1, 7, PAL.steelD, -3.4); T(3.8, 4.4, 2.1, 7, PAL.steelD, -3.4);   // I a message tube
        if (t2) both((s) => E([[-20, 6], [-12, 8], [-13, 6.6]], 0.2, C(0xE8E4F0), { y: s * 2.15, bevel: 0.03 }));        // II feathers inlaid in the stock
        if (t3) into(vm.MagRoot, () => both((s) => Ball(6.2, s * 1.4, 4, 0.9, g, 2.6)));                                // III the bird's eyes lit
        break;
      case 'High Striker':
        both((s) => { for (let i = 0; i < 4; i++) B(14 + i * 8, s * 1.85, 7.6, 1.4, 0.15, 3.4, gold); });              // I gold bands on the tower
        if (t2) both((s) => { for (let i = 0; i < 5; i++) Ball(14 + i * 6, s * 1.3, 10.1, 1, C(0xFFE060), 1.4); });     // II bulbs up the tower
        if (t3) Ball(44.8, 0, 13, 5.4, g, 1.4);                                                                        // III the bell lit
        break;
      case 'One-Armed Bandit':
        B(2, 0, 15, 4, 2, 0.4, PAL.black); B(2, 0, 15.25, 3, 0.4, 0.1, gold);                                         // I a coin slot plate
        if (t2) both((s) => E([[0, 10], [4, 10], [2, 6], [1, 6], [2.8, 9.2], [0, 9.2]], 0.2, C(0xC8302A), { y: s * 3.05, bevel: 0.03 }));   // II sevens on the cabinet
        if (t3) both((s) => { for (let i = 0; i < 6; i++) Ball(-4 + i * 3, s * 2.4, 15.1, 1, i % 2 ? C(0xFFE060) : g, 2.4); });   // III marquee lights
        break;
      default: break;
    }
    void M; void g;
  }
  return { Sight, Muzzle, Eject, Support, twoHandPistol, Optic, SightExact: !!FEEL_GUN[N] && FEEL_GUN[N].odd === true };
}

// ---------------------------------------------------------------------------------------------- fitted parts
// What the Descent's workbench bolts on shows on the gun. Nothing here is placed by a number that assumes a shape:
// every piece is put where the gun really is. The model is probed with rays (what is the top of it here, the side of
// it there, where does the barrel end), each piece is sized to the section it sits on and set into the surface it
// found, and it is hung on the same moving part (a slide, a pump, a magazine, a spinning barrel) so it goes where that
// part goes. A piece that has nothing to sit on for a particular weapon becomes a small stud on its top instead.
export function dressGun(vm, W, spec, cores, DATA) {
  if (!cores || !cores.length) return;
  const n = {}; for (const u of cores) { const k = DATA.upgrades[u].look; if (k) n[k] = (n[k] || 0) + 1; }
  const M = spec.Muzzle, mx = M.X, my = M.Y || 0, mz = M.Z, steel = C(0x2a2d33), steelL = C(0x8a909a), q = (k, most = 4) => Math.min(most, n[k] || 0);
  const gun = vm.gun; gun.updateWorldMatrix(true, true);
  const magKind = ['mag', 'box', 'cell', 'twin'].includes((vm.feel && vm.feel.reload) || 'mag'), under = (o, g) => { for (let p = o; p; p = p.parent) if (p === g) return true; return false; };
  const shown = (o) => { for (let p = o; p && p !== gun.parent; p = p.parent) if (!p.visible) return false; return true; };
  const targets = []; gun.traverse((o) => { if (o.isMesh && shown(o) && !(vm.MagRoot && !magKind && under(o, vm.MagRoot))) targets.push(o); });
  if (!targets.length) return;
  const RC = new THREE.Raycaster(), toW = (x, y, z) => gun.localToWorld(new THREE.Vector3(y, z, -x)), toD = (x, y, z) => new THREE.Vector3(y, z, -x).transformDirection(gun.matrixWorld);
  const cast = (o, d, list = targets) => { RC.set(toW(o[0], o[1], o[2]), toD(d[0], d[1], d[2])); RC.far = 400; const h = RC.intersectObjects(list, false)[0]; if (!h) return null; const l = gun.worldToLocal(h.point.clone()); return { X: -l.z, Y: l.x, Z: l.y, obj: h.object }; };
  const top = (x, y) => cast([x, y, 150], [0, 0, -1]), bot = (x, y) => cast([x, y, -150], [0, 0, 1]), side = (x, z, sg) => cast([x, sg * 150, z], [0, -sg, 0]), front = (y, z) => cast([150, y, z], [-1, 0, 0]);
  // the whole gun, to know where its middle is
  const bb = new THREE.Box3(); for (const o of targets) { if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); bb.union(o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld).applyMatrix4(gun.matrixWorld.clone().invert())); }
  const X0 = -bb.max.z, X1 = -bb.min.z, YC = (bb.min.x + bb.max.x) / 2, ZC = (bb.min.y + bb.max.y) / 2, XC = (X0 + X1) / 2;
  // pieces: made in the gun's own space, then handed to whatever they sit on
  const made = []; let tag = '';
  const give = (m, par) => { if (par && par !== gun) par.attach(m); made.push([m, tag]); return m; };
  const hideIfSighted = (m) => { if (!spec.SightExact) return m; if (!vm.adsHide) { vm.adsHide = new THREE.Group(); gun.add(vm.adsHide); } vm.adsHide.attach(m); return m; };   // on a weapon aimed along a fixed line, what stands on top steps aside when you aim
  const B = (x, y, z, sx, sy, szz, col, glow, par) => give(vm.Part(null, 0, V(x, y, z), V(sx, sy, szz), col, null, glow || 0), par);
  const tube = (x0, x1, y, z, r, col, par) => { const k = vm.parts.length; vm.Cap(null, V(x0, y, z), V(x1, y, z), r, col); for (const m of vm.parts.slice(k)) give(m, par); };
  const grpOf = (h) => (h && h.obj ? h.obj.parent : gun);
  // the section of the gun round the bore line at x: how wide, how tall, and its middle
  const ring = (x, zr = mz) => {
    const a = side(x, zr, -1), b = side(x, zr, 1); if (!a || !b || b.Y - a.Y < 0.3) return null;
    const hw = (b.Y - a.Y) / 2, cy = (a.Y + b.Y) / 2; let hz = hw, cz = zr;
    const t = top(x, cy + hw * 0.5) || top(x, cy), u = bot(x, cy + hw * 0.5) || bot(x, cy);
    if (t && u) { const mh = (t.Z - u.Z) / 2; if (mh <= hw * 2.2 && mh >= hw * 0.4 && t.Z >= zr && u.Z <= zr) { hz = Math.min(mh * 1.12, Math.max(mh, hw * 1.6)); cz = (t.Z + u.Z) / 2; } }
    return { x, hw, hz, cy, cz, par: grpOf(b) };
  };
  // the foremost solid section: the barrel on a gun, whatever leads on a weapon that has none
  let R0 = null; for (let k = 0; k < 14 && !R0; k++) R0 = ring(mx - 1.2 - k * 1.2);
  const barrel = !!R0 && R0.hw < 7 && Math.abs(R0.cy - my) < 3;
  let studs = 0;
  const stud = (col, glow = 1.2) => {   // nothing to hang it on: a lit stud set into the top
    for (let k = 0; k < 16; k++) { const x = XC - 3 + studs * 1.7 + k * 1.3, t = top(x, YC) || top(x, 0); if (t) { studs++; return hideIfSighted(B(t.X, t.Y, t.Z + 0.12, 1.1, 1.1, 0.7, C(col), glow, grpOf(t))); } }
    return null;
  };
  // a band round the section at x. Round a wide nose (a dish, a drum, a cage) it is a thin hoop, not a slab
  const collar = (x, len, col, glow, grow = 0.9) => { const r = ring(x); if (!r || r.hw > 9) return null; const wide = r.hw > 3; r.len = wide ? Math.min(len, 0.5) : len; return B(x, r.cy, r.cz, r.len, r.hw * 2 + (wide ? Math.min(grow, 0.5) : grow), r.hz * 2 + (wide ? Math.min(grow, 0.5) : grow), col, glow, r.par) && r; };

  tag = 'brake';
  // Heavy Rounds: a muzzle brake sized to the barrel, with lit ports
  if (n.brake) { const k = q('brake'), r = barrel ? collar(R0.x, 3 + k * 0.3, steel, 0, 0.9 + k * 0.3) : null; if (r) { const np = Math.max(1, Math.min(3, k, Math.floor(r.len / 0.9))); for (let i = 0; i < np; i++) B(r.x + (np - 1) * 0.45 - i * 0.9, r.cy, r.cz, Math.min(0.35, r.len * 0.6), r.hw * 2 + (r.hw > 3 ? 0.65 : 1.05 + k * 0.3), Math.min(0.9, r.hz), C(0xffb057), 1.6, r.par); } else stud(0xffb057); }
  tag = 'chrome';
  // Ricochet: a bright ring just behind the muzzle
  if (n.chrome) { if (!(barrel && collar(R0.x - (n.brake ? 2.4 : 0.2), 0.7, C(0xdfe6ee), 0, 1.3 + q('chrome') * 0.2))) stud(0xdfe6ee, 0.4); }
  tag = 'element';
  // the elements: lit bands round the barrel, one per copy, each sized to where it sits
  { let band = 0; for (const [k, col] of [['fire', 0xff7a1a], ['frost', 0x7fd8ff], ['blood', 0xd0252a], ['shock', 0x9a8cff], ['blast', 0xff5a3a]]) for (let i = 0; i < q(k, 3); i++) { if (!(barrel && collar(R0.x - 2.6 - (n.brake ? 1.2 : 0) - band * 1.5, 0.6, C(col), 2.0, 0.7))) stud(col, 2); band++; } }
  tag = 'fins';
  // Rapid Bolt: cooling fins standing on the top of the barrel
  for (let i = 0; i < q('fins', 6); i++) { const x = (barrel ? R0.x : mx) - 4.2 - i * 1.3, a = top(x, my - 0.45), b = top(x, my + 0.45), t = a && b ? (a.Z < b.Z ? a : b) : null; if (barrel && t && t.Z < mz + 9) hideIfSighted(B(x, my, t.Z + 0.5, 0.45, Math.min(2.3, R0.hw * 2 + 0.5), 1.5, C(0x6fd6ff), 0.9, grpOf(t))); else stud(0x6fd6ff, 0.9); }
  tag = 'barrel';
  // Split Barrel: more barrels, each lying against the first and clamped to it
  if (n.barrel) {
    if (barrel) {
      let L = 3; while (L < 11) { const r = ring(R0.x - L - 0.5); if (!r || r.hw > R0.hw * 2.4 || r.hw < R0.hw * 0.5) break; L += 1; }
      const f = front(R0.cy, R0.cz), xf = f && Math.abs(f.X - mx) < 4 ? f.X : mx, rr = Math.max(0.4, Math.min(0.8, R0.hw * 0.62)), dy = R0.hw + rr - 0.18, dz = R0.hz + rr - 0.18;
      const at = [[dy, 0], [-dy, 0], [0, -dz], [dy * 0.74, -dz * 0.74], [-dy * 0.74, -dz * 0.74], [0, dz]];
      for (let i = 0; i < q('barrel', 6); i++) { tube(xf - L, xf + 0.2, R0.cy + at[i][0], R0.cz + at[i][1], rr, steelL, R0.par); for (const cx of [xf - L + 0.9, xf - 1.6]) B(cx, R0.cy + at[i][0] * 0.5, R0.cz + at[i][1] * 0.5, 1.1, Math.abs(at[i][0]) + rr * 2, Math.abs(at[i][1]) + rr * 2, steel, 0, R0.par); }
    } else for (let i = 0; i < q('barrel', 6); i++) stud(0x8a909a, 0);
  }
  tag = 'tip';
  // Hollow Tip and Piercing Tip: what shows in the mouth of the barrel
  if (n.tip || n.needle) {
    const f = barrel ? front(R0.cy, R0.cz) : null, solid = !!f && Math.abs(f.X - R0.x) < 4, xf = solid ? f.X : barrel ? R0.x : null;   // a bore the ray goes down has no face: the piece plugs it instead
    if (xf === null) { if (n.tip) stud(0xff4d8a, 2.4); if (n.needle) stud(0xe8eef5, 0.8); }
    else { const d = solid ? Math.max(0.5, Math.min(1.5, R0.hw * 1.5)) : R0.hw * 2 + 0.12;
      if (n.tip) B(xf + 0.12, R0.cy, R0.cz, 0.45, d, solid ? d : R0.hz * 2 + 0.12, C(0xff4d8a), 2.2 + q('tip') * 0.3, R0.par);
      if (n.needle) { const k = q('needle'), len = 2.4 + k, t = Math.min(0.36, R0.hw * 0.7); if (!solid) B(xf - 0.3, R0.cy, R0.cz, 0.4, d, R0.hz * 2 + 0.12, steelL, 0, R0.par); B(xf + len / 2 - 0.4, R0.cy, R0.cz, len, t, t, C(0xe8eef5), 0.8, R0.par); } }
  }
  tag = 'mag';
  // Extended Mag and Quick Hands: on the magazine itself when the weapon has one hanging under it, in the magazine's own
  // frame so they go with it through a reload; otherwise a pouch and a strap on the underside
  {
    let mag = null;
    if (magKind && vm.MagRoot) {
      const MR = vm.MagRoot, ms = targets.filter((o) => under(o, MR));
      if (ms.length) {
        const inv = MR.matrixWorld.clone().invert(), lb = new THREE.Box3(); for (const o of ms) lb.union(o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld).applyMatrix4(inv));
        // its foot: where rays from below (in its own frame) meet it lowest
        const dn = new THREE.Vector3(0, 1, 0).transformDirection(MR.matrixWorld), hits = [];
        for (let k = 0; k <= 8; k++) { const z = lb.min.z + ((lb.max.z - lb.min.z) * (k + 0.5)) / 9, o = MR.localToWorld(new THREE.Vector3((lb.min.x + lb.max.x) / 2, lb.min.y - 60, z)); RC.set(o, dn); RC.far = 200; const h = RC.intersectObjects(ms, false)[0]; if (h) { const l = MR.worldToLocal(h.point.clone()); hits.push([z, l.y]); } }
        if (hits.length) {
          const low = Math.min(...hits.map((h) => h[1])), foot = hits.filter((h) => h[1] < low + 0.7), z0 = foot[0][0], z1 = foot[foot.length - 1][0], step = (lb.max.z - lb.min.z) / 9;
          // is that foot the underside of the gun, or buried in it
          const fw = MR.localToWorld(new THREE.Vector3((lb.min.x + lb.max.x) / 2, low, (z0 + z1) / 2)), fl = gun.worldToLocal(fw.clone()), below = cast([-fl.z, fl.x, -150], [0, 0, 1]);
          if (below && under(below.obj, MR)) mag = { MR, lb, low, zc: (z0 + z1) / 2, len: Math.max(z1 - z0 + step, (lb.max.z - lb.min.z) * 0.5), w: lb.max.x - lb.min.x, xc: (lb.min.x + lb.max.x) / 2 };
        }
      }
    }
    const inMag = (col, glow, x, y, z, sx, sy, sz) => { const m = vm.Part(mag.MR, 0, V(0, 0, 0), V(1, 1, 1), col, null, glow || 0); m.position.set(x, y, z); m.scale.set(sx, sy, sz); made.push([m, tag]); return m; };
    if (n.mag) {
      const k = q('mag', 6);
      if (mag) { const h = 1.2 + k * 1.5; inMag(steel, 0, mag.xc, mag.low - h / 2 + 0.35, mag.zc, mag.w * 0.96, h, mag.len * 0.96); inMag(steelL, 0, mag.xc, mag.low - h + 0.2, mag.zc, mag.w * 1.1, 0.6, mag.len * 1.08); }
      else { let b = null; for (const dx of [0, -2, 2, -4, 4, -6, 6]) { b = bot(XC + dx, YC) || bot(XC + dx, 0); if (b) break; } if (b) { const h = 1.6 + k * 1.1; B(b.X, b.Y, b.Z - h / 2 + 0.35, 3.2, 2.0, h, steel, 0, grpOf(b)); B(b.X, b.Y, b.Z - h + 0.3, 3.5, 2.2, 0.6, steelL, 0, grpOf(b)); B(b.X, b.Y, b.Z - h * 0.45, 3.4, 2.15, 0.5, C(0xd9a441), 0, grpOf(b)); } }
    }
    for (let i = 0; i < q('tape', 3); i++) {
      if (mag) { const span = mag.lb.max.y - mag.low, y = mag.low + Math.min(span * 0.8, 0.9 + i * 1.3); if (y < mag.lb.max.y - 0.2) inMag(C(0xffe36a), 0.5, mag.xc, y, mag.zc, mag.w + 0.34, 0.5, mag.len + 0.34); }
      else { let b = null; for (const dx of [0, -2, 2, -4, 4, -6, 6]) { b = bot(XC + dx + 2.4 + i * 1.1, YC) || bot(XC + dx + 2.4 + i * 1.1, 0); if (b) break; } if (b) B(b.X, b.Y, b.Z - 0.08, 0.5, 2.0, 0.5, C(0xffe36a), 0.5, grpOf(b)); }   // no magazine to tape: tabs on the underside
    }
  }
  tag = 'sight';
  // Keen Sight and Marksman Scope: a sight stands on legs that reach down to whatever is under each of them
  let dotTop = -1e9;
  const mount = (xs) => { for (const off of [0, -1.5, 1.5, -3, 3, 4.5, 6, 8, -5]) { const h = xs.map((x) => top(x + off, 0)); if (h.every((t) => t && t.Z > ZC - 2)) return { off, h, zt: Math.max(...h.map((t) => t.Z)) }; } return null; };
  if (n.dot) {
    const k = q('dot'), m = mount([2.2, 4.8]);
    if (m) { const p = grpOf(m.h[0]), x0 = 3.5 + m.off; for (let i = 0; i < 2; i++) { const d = m.zt - m.h[i].Z; if (d > 0.04) hideIfSighted(B(m.h[i].X, 0, m.h[i].Z + d / 2, 1.0, 1.3, d + 0.2, steel, 0, p)); }
      hideIfSighted(B(x0, 0, m.zt + 0.4, 3.4, 1.5, 1.0, steel, 0, p)); hideIfSighted(B(x0 + 1.1, 0, m.zt + 1.5, 0.4, 1.5, 1.6, steel, 0, p)); hideIfSighted(B(x0 + 1.15, 0, m.zt + 1.5, 0.2, 0.5 + k * 0.12, 0.5 + k * 0.12, C(0xff3a3a), 2.6, p)); dotTop = m.zt + 2.3; }
    else stud(0xff3a3a, 2.6);
  }
  if (n.scope) {
    const k = q('scope'), r = 0.95 + k * 0.1, m = mount([6, 11]);
    if (m) { const p = grpOf(m.h[0]), z = Math.max(m.zt + r + 0.35, n.dot && m.off < 2 ? dotTop + r + 0.15 : -1e9), k0 = vm.parts.length;
      tube(4 + m.off, 13 + k + m.off, 0, z, r, steel, p); for (let i = 0; i < 2; i++) { const zb = m.h[i].Z, hgt = z - r - zb + 0.5; B(m.h[i].X, 0, zb + hgt / 2 - 0.15, 0.8, 0.9, hgt, steel, 0, p); } B(13.2 + k + m.off, 0, z, 0.25, r * 1.5, r * 1.5, C(0x9ad0ff), 2.2, p);
      for (const o of vm.parts.slice(k0)) hideIfSighted(o); }
    else stud(0x9ad0ff, 2.2);
  }
  tag = 'gold';
  // Whetstone: gold plates let into the top
  for (let i = 0; i < q('gold', 4); i++) { const x = -1 + i * 2.6, t = top(x, 0); if (t && t.Z > ZC - 2) hideIfSighted(B(x, 0, t.Z + 0.1, 1.8, 2.0, 0.5, C(0xffd23a), 0.7, grpOf(t))); else stud(0xffd23a, 0.7); }
  tag = 'flank';
  // Feed Loop: rounds clipped along the right side; Leech Rounds: vials along the left. Each one against the side at its own place.
  // a place on the flank is somewhere the side is solid over the height of the piece, not a wire or an edge it would hang off
  const flank = (x, sg) => { for (const z of [mz - 2.2, mz - 1, mz, mz - 3.6, ZC, ZC + 1.5, ZC - 1.5]) { const h = side(x, z, sg), a = side(x, z + 0.7, sg), b = side(x, z - 0.7, sg); if (h && a && b && Math.abs(a.Y - h.Y) < 0.5 && Math.abs(b.Y - h.Y) < 0.5) return { h, z }; } return null; };
  for (let i = 0; i < Math.min(6, (n.belt || 0) * 2); i++) { const f = flank(1 + i * 1.5, 1); if (f) B(1 + i * 1.5, f.h.Y + 0.28, f.z, 0.9, 0.9, 2.0, i % 2 ? C(0xd9a441) : C(0x8fe08a), i % 2 ? 0 : 0.5, grpOf(f.h)); else stud(0x8fe08a, 0.5); }
  for (let i = 0; i < q('vial', 3); i++) { const x = 0.5 + i * 2.2, f = flank(x, -1); if (f) { B(x, f.h.Y - 0.3, f.z - 0.2, 1.3, 0.9, 2.6, C(0xc8306a), 1.4, grpOf(f.h)); B(x, f.h.Y - 0.3, f.z + 1.3, 1.5, 1.1, 0.5, steelL, 0, grpOf(f.h)); } else stud(0xc8306a, 1.4); }
  // test builds: is every piece touching the gun, or another piece that is
  if (typeof window !== 'undefined' && window.__dressCheck) {
    gun.updateWorldMatrix(true, true); const sc = new THREE.Vector3().setFromMatrixColumn(gun.matrixWorld, 0).length(), all = targets.concat(made.map((q) => q[0])), ax = new THREE.Vector3(), c = new THREE.Vector3();
    for (const [m, tg] of made) {
      const others = all.filter((o) => o !== m); let ok = false; m.getWorldPosition(c); if (!m.geometry.boundingBox) m.geometry.computeBoundingBox(); const hb = m.geometry.boundingBox.max;
      const A3 = [0, 1, 2].map((a) => new THREE.Vector3().setFromMatrixColumn(m.matrixWorld, a).multiplyScalar([hb.x, hb.y, hb.z][a])), lng = A3.reduce((p, v) => (v.length() > p.length() ? v : p));
      for (const off of [0, 0.8, -0.8]) for (let a = 0; a < 3 && !ok; a++) { ax.copy(A3[a]); const half = ax.length(); ax.normalize(); const c2 = c.clone().addScaledVector(lng, off);
        for (const sg of [1, -1]) { RC.set(c2.clone().addScaledVector(ax, sg * (half + 30 * sc)), ax.clone().multiplyScalar(-sg)); RC.far = 30 * sc + 2 * half + 0.25 * sc; const h = RC.intersectObjects(others, false); if (h.some((q) => q.distance >= 30 * sc - 0.25 * sc)) { ok = true; break; } } }
      if (!ok) window.__dressCheck.push(W.name + ':' + tg);
    }
  }
}
