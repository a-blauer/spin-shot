// Destinations: the places the Descent goes. Each is an open map of its own (a farm, a wood, a depot, a mine), far
// bigger than the old rooms, with real edges (walls, hedges, cliffs, water) instead of four walls and a roof.
//
// A destination's builder lays out the whole place in its local frame: +Y north, +X east, z up, the playable ground
// flat at z = 0 (so anything can walk anywhere that is open, and the strain's growth can lie on it). Everything that
// looks like a thing is solid; nothing floats; nothing solid stands where a station goes. It returns where the
// stations stand (spots) and where nothing may come up out of the ground (keep).
//
// The framework puts it on the Descent's map (south of the old rooms, one cell of a five-wide grid each), gives it
// its zone and its air, scatters spawn marks over its open ground, and fences the playable edge (movement and the
// walking grid) so nothing walks off it even where its own edge is a hedge or a ditch.
import * as THREE from 'three';
import { V, V2 } from './mapkit.js';
import { weed } from './terrakit.js';
import { buildRoad } from './ch1_road.js';
import { buildWood } from './ch2_wood.js';
import { buildReed } from './ch2_reed.js';
import { buildTrain } from './ch3_train.js';
import { buildCopper } from './ch4_mine.js';
import { buildWing, wingAir } from './ch5_wing.js';
import { buildGate } from './ch1_gate.js';
import { buildHalt } from './ch3_halt.js';
import { buildGlimmer } from './ch4_glim.js';
import { buildHoard, hoardAir } from './ch5_hoard.js';
import { buildWards } from './ch1_wards.js';
import { buildBough, boughAir } from './ch2_bough.js';
import { buildBrew } from './ch3_brew.js';
import { buildHold } from './ch4_hold.js';
import { buildRibs, ribsAir } from './ch5_ribs.js';
import { buildKeep } from './ch1_keep.js';
import { buildOak, oakAir } from './ch2_oak.js';
import { buildCrown, crownAir } from './ch2_crown.js';
import { buildCinder } from './ch3_cinder.js';
import { buildRound, roundAir } from './ch3_round.js';
import { buildTomb } from './ch4_tomb.js';
import { buildJaws, jawsAir } from './ch5_jaws.js';
import { buildCourt } from './ch1_court.js';
import { buildCistern, cisternAir } from './ch4_cistern.js';
import { buildHeart, heartAir } from './ch5_heart.js';
import { buildRed, redAir } from './ch6_red.js';
import { buildFling, flingAir } from './ch6_fling.js';
import { buildBowl, bowlAir } from './ch6_bowl.js';
import { buildGranny, grannyAir } from './ch6_granny.js';
import { buildThrone, throneAir } from './ch6_throne.js';
import { buildWrecks, wrecksAir } from './ch7_wrecks.js';
import { buildHollow, hollowAir } from './ch8_hollow.js';
import { buildClock, clockAir } from './ch8_clock.js'; import { buildMirror, mirrorAir } from './ch8_mirror.js'; import { buildCandle, candleAir } from './ch8_candle.js';
import { buildBarrow, barrowAir } from './ch8_barrow.js';
import { buildHarbor, harborAir } from './ch7_harbor.js';
 import { buildFleet, fleetAir } from './ch7_fleet.js';
import { buildReef, reefAir } from './ch7_reef.js';
 import { buildStage, stageAir } from './ch7_stage.js';  

const APART = 2800;   // (NOTES 462) how much room is kept between one destination and the next
const C = (h) => new THREE.Color(h);

// region: index into REGIONS (descent.js). hx, hy: the playable half-size. H: how high a flyer may go. air: the
// palette (env.js) while you are there. flip 1: the way in is at the south end and the way on at the north.
export const DEST_DEFS = [
  // (NOTES 446) Chapter 1: the Siege of Thistlekeep
  { key: 'kingsroad', region: 0, name: 'The King’s Road', hx: 5200, hy: 10700, H: 4200, flip: 1, bed: 'S_AmbWind', build: buildRoad,
    air: { sky: 0x5c8ccc, fog: 0xe8c890, fogStart: 3600, fogDensity: 0.000032, fogMax: 0.62, sun: [-0.62, -0.42, 0.44], lit: [1.12, 0.98, 0.8, 1.04], shadow: [0.46, 0.46, 0.66, 0.84], sprite: [1.04, 0.98, 0.9] } },
  // (NOTES 456) Chapter 2: the Wildwood
  { key: 'wood', horde: 1.25, region: 1, name: 'The Sleeping Wood', hx: 4900, hy: 11900, H: 4600, flip: 1, bed: 'S_AmbWind', build: buildWood,
    air: { own: true, sky: 0x88b8c0, fog: 0x9cb878, fogStart: 1900, fogDensity: 0.00006, fogMax: 0.72, sun: [-0.6, 0.25, 0.5], lit: [1.16, 1.04, 0.78, 1.04], shadow: [0.36, 0.48, 0.46, 0.84], sprite: [1, 1, 0.9] } },
  // (NOTES 472) Chapter 3: the Works. The Big Folk's old railway, and what the gnomes made of it
  { key: 'depot', horde: 1.25, region: 2, name: 'The Goods Train', hx: 5200, hy: 15600, H: 5600, flip: 1, bed: 'S_AmbTrain', build: buildTrain,
    air: { own: true, sky: 0x5a9ac8, fog: 0xf0d8a8, fogStart: 9000, fogDensity: 0.000014, fogMax: 0.8, sun: [-0.72, -0.34, 0.5], lit: [1.16, 1.03, 0.84, 1.05], shadow: [0.46, 0.48, 0.62, 0.86], sprite: [1.04, 0.98, 0.9] } },
  // (NOTES 490) Chapter 4: Under the Hill. The gnomes' copper mine: lamplight in the upper gallery, the day coming down the great shaft, and the old deep under it (rules_mine.js)
  { key: 'mine', horde: 1.25, region: 3, name: 'Copperdeep Mine', hx: 5700, hy: 14500, H: 3600, flip: 1, bed: 'S_AmbMine', build: buildCopper,
    air: { own: true, sky: 0x120e12, fog: 0x4a362e, fogStart: 3600, fogDensity: 0.000042, fogMax: 0.68, sun: [-0.34, -0.42, 0.84], lit: [1.12, 0.97, 0.8, 1.03], shadow: [0.58, 0.48, 0.5, 0.88], sprite: [1.02, 0.94, 0.86], shade: [0.34, 0.2, 0.27, 0.32, 1.24] } },
  { key: 'gate', horde: 1.25, region: 0, name: 'The Broken Gate', hx: 5200, hy: 9000, H: 4600, flip: 1, bed: 'S_AmbWind', build: buildGate, boss: 'The Gatekeeper',
    air: { sky: 0x6a8ab4, fog: 0xd8b48c, fogStart: 3000, fogDensity: 0.000045, fogMax: 0.66, sun: [-0.5, -0.5, 0.5], lit: [1.12, 0.95, 0.78, 1.04], shadow: [0.46, 0.45, 0.62, 0.84], sprite: [1.04, 0.96, 0.88] } },
  { key: 'reed', horde: 1.25, region: 1, name: 'Drowned Reedwick', hx: 5100, hy: 9200, H: 4200, flip: 1, bed: 'S_AmbWater', build: buildReed, boss: 'Grandfather Toad',
    air: { own: true, dusk: 1, sky: 0x5a5488, fog: 0xf0a068, fogStart: 2300, fogDensity: 0.000055, fogMax: 0.76, sun: [-0.8, 0.52, 0.26], lit: [1.22, 0.96, 0.7, 1.04], shadow: [0.34, 0.4, 0.56, 0.86], sprite: [1.04, 0.96, 0.88] } },
  // (NOTES 509) Chapter 5, the dead dragon: a valley of windmills under her wing. Grey morning outside, green and amber beneath it (rules_wing.js env.mood), clear day when it gets up
  { key: 'sporefall', horde: 1, region: 4, strain: 5, name: 'Under the Wing', hx: 5400, hy: 12200, H: 3600, flip: 1, bed: 'S_AmbWing', build: buildWing, ambient: wingAir,
    air: { own: true, creep: 0.10, sky: 0x8fc0de, fog: 0xd2dfdc, fogStart: 4200, fogDensity: 0.00004, fogMax: 0.62, sun: [-0.52, 0.34, 0.78], lit: [1.10, 1.06, 0.94, 1.03], shadow: [0.50, 0.58, 0.68, 0.88], sprite: [1.0, 1.0, 0.98], shade: [0.20, 0.28, 0.30, 0.3, 1.2] } },
  // (NOTES 473) the gnomes' town in the Big Folk's station: late sun through a glass roof, dusk in the booking hall (rules_halt.js)
  { key: 'market', horde: 1.25, region: 2, name: 'Hatbox Halt', hx: 5200, hy: 11600, H: 4600, flip: 1, bed: 'S_AmbHalt', build: buildHalt, boss: 'The Lamplighter',
    air: { own: true, sky: 0xd8a868, fog: 0xe0b484, fogStart: 5200, fogDensity: 0.000022, fogMax: 0.62, sun: [-0.62, -0.32, 0.56], lit: [1.08, 0.95, 0.8, 1.03], shadow: [0.48, 0.43, 0.54, 0.86], sprite: [1.04, 0.97, 0.89] } },
  // (NOTES 492) the way of the light: blue where the day comes down, rose where the crystal grows, deep blue in the geode (rules_glim.js)
  { key: 'caves', horde: 1.25, region: 3, boss: 'The Great Rootworm', name: 'Glimmer Caves', hx: 4900, hy: 14300, H: 3600, flip: 1, bed: 'S_AmbGlim', build: buildGlimmer,
    air: { own: true, sky: 0x9fd0e8, fog: 0x3a5c74, fogStart: 3600, fogDensity: 0.00004, fogMax: 0.68, sun: [-0.4, -0.42, 0.82], lit: [1.08, 1.08, 1.0, 1.04], shadow: [0.44, 0.54, 0.68, 0.88], sprite: [0.96, 1.0, 1.04], shade: [0.16, 0.26, 0.4, 0.3, 1.26] } },
  // (NOTES 507) hills of coins in the evening sun, and a dead dragon lying round them (rules_hoard.js)
  { key: 'abbey', horde: 1, region: 4, strain: 5, name: 'The Dragon’s Hoard', hx: 5600, hy: 11300, H: 11000, flip: 1, bed: 'S_AmbHoard', build: buildHoard, ambient: hoardAir, boss: 'The Gilded King',
    air: { own: true, creep: 0, sky: 0x4f94c4, fog: 0xf3d3a0, fogStart: 5200, fogDensity: 0.000034, fogMax: 0.62, sun: [0.60, -0.56, 0.56], lit: [1.24, 1.06, 0.80, 1.04], shadow: [0.44, 0.42, 0.60, 0.88], sprite: [1.06, 0.98, 0.86], shade: [0.20, 0.24, 0.36, 0.3, 1.2] } },
  { key: 'wards', horde: 1.25, region: 0, name: 'The Lower Wards', hx: 4600, hy: 9900, H: 4800, flip: 1, bed: 'S_AmbWind', build: buildWards,
    air: { sky: 0x9a6a72, fog: 0xf0a468, fogStart: 3000, fogDensity: 0.00005, fogMax: 0.7, sun: [-0.8, -0.3, 0.26], lit: [1.14, 0.86, 0.66, 1.04], shadow: [0.4, 0.38, 0.6, 0.86], sprite: [1.02, 0.88, 0.84] } },
  // the house is dark until its lights are lit: `own`, its air as it stands, without the region's colour over it (rules_ch1.js brings the light)
  { key: 'bough', horde: 1.25, region: 1, name: 'Highbough', hx: 5200, hy: 15000, H: 5200, flip: 1, bed: 'S_AmbWind', build: buildBough, ambient: boughAir,
    air: { own: true, sky: 0x0e1a3a, fog: 0x3c5a80, fogStart: 2600, fogDensity: 0.00006, fogMax: 0.84, sun: [0.7, 0.44, 0.56], lit: [0.88, 0.96, 1.16, 1.02], shadow: [0.32, 0.4, 0.62, 0.86], sprite: [0.92, 0.96, 1.06] } },
  // (NOTES 474) the brewery by the station, at night, still running: moonlight in the malt loft, copper and firelight in the brewhouse, lamps in the hall (rules_brew.js)
  { key: 'brew', horde: 1.25, region: 2, name: 'Barleymow', hx: 6500, hy: 11950, H: 4300, flip: 1, bed: 'S_AmbBrew', build: buildBrew,
    air: { own: true, sky: 0x16233f, fog: 0x4a4458, fogStart: 4200, fogDensity: 0.00003, fogMax: 0.6, sun: [-0.52, -0.56, 0.62], lit: [1.02, 0.97, 0.92, 1.03], shadow: [0.45, 0.53, 0.63, 0.88], sprite: [1.02, 0.97, 0.92] } },
  // (NOTES 501) three halls of squared stone, ivory and green and brass, by firelight, and one ray of the day that goes on through each door you open (rules_hold.js)
  { key: 'hold', horde: 1.25, region: 3, name: 'The Old Hold', hx: 6200, hy: 17000, H: 5200, flip: 1, bed: 'S_AmbHold', build: buildHold,
    air: { own: true, sky: 0x0c0a08, fog: 0x54452f, fogStart: 4200, fogDensity: 0.000032, fogMax: 0.6, sun: [-0.42, -0.44, 0.8], lit: [1.1, 0.99, 0.82, 1.03], shadow: [0.55, 0.47, 0.46, 0.88], sprite: [1.03, 0.97, 0.9], shade: [0.3, 0.22, 0.16, 0.3, 1.24] } },
  // (NOTES 511) inside the dragon: ribs as high as a church, the evening sun through what is left of her hide, and something red beating at the far end (rules_ribs.js)
  { key: 'garden', horde: 1, region: 4, strain: 5, name: 'The Ribs', castTop: 6200, hx: 5400, hy: 12200, H: 5600, flip: 1, bed: 'S_AmbRibs', build: buildRibs, ambient: ribsAir,
    air: { own: true, creep: 0, sky: 0x7f93b8, fog: 0xe9b27a, fogStart: 4200, fogDensity: 0.00004, fogMax: 0.6, sun: [-0.80, -0.20, 0.52], lit: [1.20, 1.06, 0.88, 1.04], shadow: [0.42, 0.48, 0.64, 0.88], sprite: [1.04, 0.98, 0.92], shade: [0.20, 0.26, 0.36, 0.3, 1.2] } },
  { key: 'keep', horde: 1.25, region: 0, name: 'The Keep', hx: 4950, hy: 11500, H: 5000, flip: 1, bed: 'S_AmbCave', build: buildKeep, boss: 'The Hollow King',
    air: { own: true, sky: 0x1a2450, fog: 0x1e2444, fogStart: 1500, fogDensity: 0.00011, fogMax: 0.8, sun: [-0.42, 0.34, 0.62], lit: [0.7, 0.76, 1.06, 1.0], shadow: [0.36, 0.38, 0.64, 0.86], sprite: [0.86, 0.9, 1.06] } },
  // (NOTES 459) inside the great oak: honey light on old wood, and a round of night sky a long way up
  { key: 'oak', horde: 1.25, region: 1, name: 'The Humming Oak', hx: 5500, hy: 5500, H: 5000, flip: 1, bed: 'S_AmbHive', build: buildOak, ambient: oakAir, boss: 'The Grafted Stag',
    air: { own: true, sky: 0x101c3c, fog: 0x6e4e3a, fogStart: 2400, fogDensity: 0.00006, fogMax: 0.62, sun: [0.26, -0.3, 0.9], lit: [1.12, 1.0, 0.84, 1.04], shadow: [0.38, 0.35, 0.46, 0.85], sprite: [1.02, 0.96, 0.88] } },
// (NOTES 475) the shed where the engines were made: one great hall, and round it (rules_cinder.js)
  { key: 'iron', horde: 1.25, region: 2, name: 'The Cinderworks', hx: 7000, hy: 9000, H: 6400, flip: 1, bed: 'S_AmbIron', build: buildCinder, boss: 'The Gaffer',
    air: { own: true, sky: 0x10141f, fog: 0x3a2a28, fogStart: 5200, fogDensity: 0.000024, fogMax: 0.6, sun: [-0.5, -0.5, 0.66], lit: [1.06, 0.92, 0.8, 1.03], shadow: [0.47, 0.44, 0.52, 0.88], sprite: [1.02, 0.95, 0.88] } },
  // (NOTES 503) one round shaft with a stone king standing in it, and the way down round him: blue-grey stone, candles, cold light from the water below (rules_tomb.js)
  { key: 'cata', horde: 1.25, region: 3, name: 'The Catacombs', hx: 9200, hy: 9200, H: 5400, flip: 1, bed: 'S_AmbTomb', build: buildTomb, boss: 'Old Mouldwarp',
    air: { own: true, sky: 0x0a1216, fog: 0x2c4148, fogStart: 5200, fogDensity: 0.00003, fogMax: 0.62, sun: [0.32, 0.5, 0.8], lit: [0.98, 1.0, 1.02, 1.03], shadow: [0.42, 0.5, 0.6, 0.88], sprite: [0.96, 1.0, 1.02], shade: [0.2, 0.26, 0.32, 0.3, 1.24] } },
  // (NOTES 519) the Last Stand: in the open mouth of the skull, on the gold that has run into it, at night (rules_jaws.js)
  { key: 'root', stand: true, region: 4, strain: 5, name: 'The Skull', hx: 5300, hy: 6900, H: 6000, castTop: 7600, flip: 1, bed: 'S_AmbJaws', build: buildJaws, ambient: jawsAir,
    air: { own: true, creep: 0, sky: 0x101a3e, fog: 0x3c486c, fogStart: 5200, fogDensity: 0.00004, fogMax: 0.72, sun: [0.34, 0.86, 0.42], lit: [0.87, 0.88, 0.96, 1.02], shadow: [0.55, 0.51, 0.53, 0.90], sprite: [1.0, 1.0, 1.02], shade: [0.27, 0.23, 0.24, 0.3, 1.24] } },
  // (NOTES 228) Behemoth levels: one fight each, in an arena of its own. `after` is the boss level it follows (old numbering, meta.js BEH_AFTER).
  { key: 'court', behemoth: 'keep', foe: 'The Keepbreaker', after: 4, region: 0, name: 'The King’s Court', hx: 4500, hy: 4500, H: 7000, flip: 1, bed: 'S_AmbWind', build: buildCourt,
    air: { own: true, sky: 0x4a62a8, fog: 0xffa868, fogStart: 3600, fogDensity: 0.00008, fogMax: 0.9, sun: [0.84, 0.2, 0.18], lit: [1.2, 0.96, 0.74, 1.04], shadow: [0.44, 0.36, 0.56, 0.86], sprite: [1.04, 0.98, 0.9] } },
  // (NOTES 518) her heart from inside, and the mold that has grown into somebody there and sits on the last of its fire: blue and dim while she does, amber when she gets up (mothermold.js)
  { key: 'pit', behemoth: 'mold', foe: 'The Mother Mold', after: 19, region: 4, strain: 5, name: 'The Dragon’s Heart', hx: 5200, hy: 7000, H: 3600, flip: 1, bed: 'S_AmbHeart', build: buildHeart, ambient: heartAir,
    air: { own: true, creep: 0, sky: 0x0b1022, fog: 0x1c2648, fogStart: 4200, fogDensity: 0.00006, fogMax: 0.6, sun: [0.34, -0.40, 0.85], lit: [0.84, 0.94, 1.14, 1.04], shadow: [0.36, 0.38, 0.58, 0.88], sprite: [0.98, 0.98, 1.04], shade: [0.22, 0.20, 0.34, 0.3, 1.24] } },
  // (NOTES 482) the roundhouse, at sunrise: the sun comes in low over the wall from the east
  { key: 'web', behemoth: 'hive', foe: 'The Hive Mind', after: 12, region: 2, name: 'The Roundhouse', hx: 5400, hy: 5400, H: 7000, flip: 1, bed: 'S_AmbYard', build: buildRound, ambient: roundAir,
    air: { own: true, sky: 0xc79cc4, fog: 0xffc298, fogStart: 5200, fogDensity: 0.000045, fogMax: 0.86, sun: [0.76, 0.2, 0.58], lit: [1.24, 0.98, 0.77, 1.04], shadow: [0.47, 0.42, 0.62, 0.87], sprite: [1.04, 0.98, 0.92] } },
  { key: 'crown', behemoth: 'sisters', foe: 'The Graft Sisters', after: 8, region: 1, name: 'The Moonlit Crown', hx: 4600, hy: 4600, H: 7000, flip: 1, bed: 'S_AmbWind', build: buildCrown, ambient: crownAir,
    air: { own: true, sky: 0x101e42, fog: 0x3e6088, fogStart: 4200, fogDensity: 0.00006, fogMax: 0.8, sun: [0.44, 0.6, 0.67], lit: [1.06, 1.02, 1.04, 1.06], shadow: [0.46, 0.42, 0.52, 0.88], sprite: [0.96, 0.97, 1.04] } },
  // (NOTES 505) the hall under the Well of the First King: dark, wet, and lit by what lives on the vault
  { key: 'cistern', behemoth: 'levi', foe: 'The Leviathan', after: 16, region: 3, name: 'The Drowned Cistern', hx: 6100, hy: 7700, H: 4600, flip: 1, bed: 'S_AmbCist', build: buildCistern, ambient: cisternAir,
    air: { own: true, creep: 0.3, sky: 0x07141a, fog: 0x123a40, fogStart: 5200, fogDensity: 0.00005, fogMax: 0.74, sun: [0.30, 0.86, 0.42], lit: [0.90, 1.04, 1.08, 1.05], shadow: [0.31, 0.43, 0.53, 0.88], sprite: [0.9, 1.0, 1.0] } },
  // (NOTES 569) Chapter 6: the goblins. The dwarves' road through the red hills, in the morning (rules_red.js). cast: who lives here (descent.js rollRoster): small, ordinary, heavy, and who carries the sack
  { key: 'redroad', horde: 0.96, region: 5, name: 'The Red Road', hx: 5200, hy: 11700, H: 4200, flip: 1, bed: 'S_AmbWind', build: buildRed, ambient: redAir, cast: { s: ['Nipper', 'Nipper', 'Nipper', 'Slinger', 'Slinger'], m: ['Basher', 'Basher', 'Basher', 'Lancer'], h: ['Lump'], gold: ['Swiper'], hv: 0.09, cap: { Lump: 8, Slinger: 18 } }, folk: ['gob1'],
    air: { own: true, creep: 0, sky: 0x4fa0c8, fog: 0xf0c49c, fogStart: 6000, fogDensity: 0.000026, fogMax: 0.58, sun: [-0.66, -0.34, 0.48], lit: [1.20, 1.04, 0.84, 1.04], shadow: [0.50, 0.42, 0.56, 0.87], sprite: [1.04, 0.98, 0.90], shade: [0.34, 0.20, 0.30, 0.3, 1.2] } },
  // (NOTES 577) Their town, on three hills, at dusk (rules_fling.js); its chief on his wolf (boss_skarn.js). pw: its power, if not the next one
  { key: 'fling', horde: 0.86, pw: 23, region: 5, name: 'Flingtown', hx: 5200, hy: 11700, H: 4200, flip: 1, bed: 'S_AmbWind', build: buildFling, ambient: flingAir, boss: 'Skarn and Grimtooth', cast: { s: ['Nipper', 'Nipper', 'Slinger', 'Slicer'], m: ['Basher', 'Basher', 'Slicer', 'Doorman'], h: ['Lump'], f: ['Flapper'], few: 1, gold: ['Swiper'], hv: 0.08, cap: { Lump: 6, Slinger: 14, Doorman: 9, Flapper: 3, Slicer: 22 } }, folk: ['gob1', 'gob2', 'gobwolf'],
    air: { own: true, dusk: 0.85, creep: 0, sky: 0x47427c, fog: 0xd08a70, fogStart: 4600, fogDensity: 0.000036, fogMax: 0.72, sun: [-0.78, 0.30, 0.30], lit: [1.24, 0.86, 0.66, 1.02], shadow: [0.44, 0.37, 0.62, 0.86], sprite: [1.02, 0.90, 0.88], shade: [0.26, 0.18, 0.38, 0.32, 1.2] } },
  // (NOTES 578) The goblins' fighting pit at night, with a crowd (stands.js) and a troll (tiny_ai.js) in it (rules_bowl.js)
  { key: 'bowl', horde: 0.92, pw: 25, region: 5, name: 'The Bowl', hx: 5200, hy: 9200, H: 4200, flip: 1, bed: 'S_AmbBowl', build: buildBowl, ambient: bowlAir, cast: { s: ['Nipper', 'Nipper', 'Slinger', 'Boomer'], m: ['Basher', 'Basher', 'Slicer', 'TallFella', 'Drummer'], h: ['Lump'], f: ['Flapper'], few: 1, gold: ['Swiper'], hv: 0.07, cap: { Lump: 5, Slinger: 13, Drummer: 4, TallFella: 9, Boomer: 9, Flapper: 2, Slicer: 18 } }, folk: ['gob1', 'gob2', 'gob3', 'gobtiny'],
    air: { own: true, dusk: 1, creep: 0, sky: 0x1b1d4c, fog: 0x5c3e62, fogStart: 5600, fogDensity: 0.000034, fogMax: 0.66, sun: [-0.36, 0.44, 0.74], lit: [1.08, 0.92, 0.84, 1.03], shadow: [0.44, 0.37, 0.60, 0.88], sprite: [1.0, 0.92, 0.92], shade: [0.31, 0.24, 0.45, 0.30, 1.18] } },
  // (NOTES 579) The goblins' witch and her garden: vegetables as big as huts, a brew that makes a giant of you (giant.js), a house on a hen's legs (hut.js); boss_granny_ai.js, rules_granny.js
  { key: 'granny', horde: 0.9, pw: 27, region: 5, name: 'Granny\u2019s Garden', hx: 5200, hy: 8600, H: 4200, flip: 1, bed: 'S_AmbGarden', build: buildGranny, ambient: grannyAir, boss: 'Granny Gulp', cast: { s: ['Nipper', 'Nipper', 'Slinger'], m: ['Basher', 'Basher', 'Slicer', 'Digger', 'Hexer'], h: ['Lump'], f: ['Flapper'], few: 1, gold: ['Swiper'], hv: 0.06, cap: { Lump: 5, Slinger: 13, Hexer: 6, Digger: 12, Flapper: 2, Slicer: 18 } }, folk: ['gob1', 'gob2', 'gob3', 'gobgran'],
    air: { own: true, creep: 0, sky: 0x86bfe0, fog: 0xf4dcb0, fogStart: 6000, fogDensity: 0.000028, fogMax: 0.56, sun: [-0.72, 0.30, 0.46], lit: [1.18, 1.08, 0.88, 1.04], shadow: [0.46, 0.52, 0.66, 0.88], sprite: [1.04, 1.0, 0.92], shade: [0.22, 0.27, 0.36, 0.3, 1.2] } },
  // (NOTES 580) The dwarves' hall over the sea, with the smallest king there is in it, who is as big as a house (pipsqueak.js). after: the level it comes behind, by its key; pw: how hard
  { key: 'bigthrone', behemoth: 'pip', foe: 'King Pipsqueak', after: 'granny', pw: 29, region: 5, name: 'The Big Throne', hx: 4600, hy: 5200, H: 5200, flip: 1, bed: 'S_AmbThrone', build: buildThrone, ambient: throneAir, folk: ['gobking'],
    air: { own: true, creep: 0, sky: 0x58a8d8, fog: 0xeadcc0, fogStart: 7000, fogDensity: 0.000022, fogMax: 0.5, sun: [-0.42, -0.32, 0.85], lit: [1.18, 1.06, 0.89, 1.04], shadow: [0.47, 0.46, 0.62, 0.88], sprite: [1.04, 1.0, 0.94], shade: [0.30, 0.24, 0.36, 0.3, 1.2] } },
  // (NOTES 584) Chapter 7: the seafolk. The gnomes' harbor on a stormy morning, with guns that are yours to use (rules_harbor.js)
  { key: 'harbor', horde: 0.76, pw: 35, region: 6, name: 'Gull Harbor', hx: 5200, hy: 11700, H: 4200, flip: 1, bed: 'S_AmbSea', build: buildHarbor, ambient: harborAir, cast: { s: ['Finling', 'Finling', 'Finling', 'Puffer'], m: ['Finling', 'Pincher', 'Eel'], h: ['Angler'], f: ['Jelly'], gold: ['Hoarder'], hv: 0.075, cap: { Angler: 3, Eel: 7, Pincher: 7, Puffer: 10, Jelly: 6 } }, folk: ['sea1', 'sea2'],
    air: { own: true, storm: 1, creep: 0, sky: 0x5f8496, fog: 0xd2cfb8, fogStart: 5200, fogDensity: 0.000034, fogMax: 0.62, sun: [-0.86, 0.30, 0.33], lit: [1.22, 1.04, 0.82, 1.04], shadow: [0.42, 0.50, 0.64, 0.88], sprite: [1.02, 1.0, 0.94], shade: [0.20, 0.28, 0.38, 0.3, 1.2] } },
   // (NOTES 594) The Big Folk's old warships, tied together, toward sunset (rules_fleet.js); their captain (boss_captain.js)
  { key: 'fleet', horde: 0.8, pw: 36, region: 6, name: 'The Drowned Fleet', hx: 5200, hy: 11700, H: 4200, flip: 1, bed: 'S_AmbSea', build: buildFleet, ambient: fleetAir, boss: 'Captain Eightfinger', cast: { s: ['Finling', 'Finling', 'Finling', 'Puffer'], m: ['Finling', 'Harpooner', 'Pincher', 'Sharkman'], h: ['Angler'], f: ['Jelly'], gold: ['Hoarder'], hv: 0.07, cap: { Angler: 4, Harpooner: 5, Pincher: 7, Sharkman: 6, Puffer: 10, Jelly: 6 } }, folk: ['sea1', 'sea2', 'seacap'],
    air: { own: true, dusk: 0.8, creep: 0, sky: 0x4a6a92, fog: 0xf4a86e, fogStart: 6500, fogDensity: 0.000026, fogMax: 0.62, sun: [-0.80, -0.24, 0.44], lit: [1.28, 0.98, 0.72, 1.04], shadow: [0.50, 0.44, 0.56, 0.87], sprite: [1.04, 0.94, 0.86], shade: [0.34, 0.25, 0.32, 0.3, 1.2] } },
 // (NOTES 596) The seafolk's own city, on the bottom of the sea (rules_reef.js)
  { key: 'reef', horde: 0.8, pw: 38, region: 6, name: 'The Sunken City', hx: 5200, hy: 11700, H: 6000, flip: 1, bed: 'S_AmbReef', build: buildReef, ambient: reefAir, cast: { s: ['Finling', 'Finling', 'Finling', 'Puffer'], m: ['Finling', 'Eel', 'Pincher', 'Sharkman', 'Harpooner'], h: ['Angler'], f: ['Jelly'], gold: ['Hoarder'], hv: 0.07, cap: { Angler: 4, Eel: 8, Pincher: 6, Sharkman: 10, Harpooner: 5, Puffer: 10, Jelly: 9 } }, folk: ['sea1', 'sea2'],
    air: { own: true, dusk: 1, creep: 0, sky: 0x2a93a6, fog: 0x1b6d8a, fogStart: 900, fogDensity: 0.00017, fogMax: 0.95, sun: [0.30, -0.36, 0.88], lit: [1.12, 1.04, 0.90, 1.0], shadow: [0.40, 0.50, 0.66, 0.88], sprite: [0.94, 1.0, 1.0], shade: [0.12, 0.27, 0.44, 0.34, 1.32] } },
  // (NOTES 599) The seafolk's opera house, in a cave whose roof has come down (rules_stage.js); the Siren (boss_siren.js)
  { key: 'stage', horde: 0.8, pw: 40, region: 6, name: 'The Shell Theater', hx: 5200, hy: 10600, H: 5200, flip: 1, bed: 'S_AmbStage', build: buildStage, ambient: stageAir, boss: 'The Siren', cast: { s: ['Finling', 'Finling', 'Finling', 'Puffer'], m: ['Finling', 'Eel', 'Pincher', 'Sharkman', 'Harpooner', 'Brinewitch'], h: ['Angler'], f: ['Jelly'], gold: ['Hoarder'], hv: 0.07, cap: { Angler: 4, Eel: 7, Pincher: 7, Sharkman: 8, Harpooner: 5, Puffer: 10, Jelly: 6, Brinewitch: 3 } }, folk: ['sea1', 'sea2', 'seasir'],
    air: { own: true, dusk: 1, creep: 0, sky: 0x131b3c, fog: 0x2a3150, fogStart: 3600, fogDensity: 0.00005, fogMax: 0.80, sun: [0.46, -0.50, 0.73], lit: [0.86, 0.86, 0.96, 1.0], shadow: [0.35, 0.35, 0.55, 0.89], sprite: [0.96, 0.96, 1.02], shade: [0.12, 0.18, 0.34, 0.32, 1.22] } },
  // (NOTES 602) Low tide at sunrise. A hermit crab as wide as a house front lives in one of the wrecks (oldclatter.js). after: the level it comes behind
  { key: 'wrecks', behemoth: 'clatter', foe: 'Old Clatter', after: 'stage', pw: 42, region: 6, name: 'The Beach of Wrecks', hx: 5200, hy: 5400, H: 5200, flip: 1, bed: 'S_AmbWrecks', build: buildWrecks, ambient: wrecksAir, folk: ['gobking', 'seaclat'],
    air: { own: true, dusk: 0.8, creep: 0, sky: 0x46549c, fog: 0xe4a4a2, fogStart: 6500, fogDensity: 0.000024, fogMax: 0.56, sun: [0.80, 0.34, 0.40], lit: [0.98, 0.84, 0.89, 1.02], shadow: [0.40, 0.40, 0.66, 0.88], sprite: [1.02, 0.98, 0.96], shade: [0.27, 0.27, 0.40, 0.3, 1.2] } },
  // (NOTES 605) Chapter 8: the dead. The last village with lights in it, at dusk, its churchyard, the hill with the crypts (rules_hollow.js)
  { key: 'hollow', horde: 0.8, pw: 43, region: 7, name: 'Lantern Hollow', hx: 5200, hy: 11700, H: 4800, flip: 1, bed: 'S_AmbHollow', build: buildHollow, ambient: hollowAir, cast: { s: ['Rattler', 'Rattler', 'BoneHound'], m: ['Rattler', 'Candlehead', 'Headpitcher', 'GraveGuard'], h: ['Pallbearer'], f: ['Mourner'], gold: ['Moneybones'], hv: 0.085, cap: { Pallbearer: 4, GraveGuard: 6, Headpitcher: 9, BoneHound: 14, Candlehead: 12, Mourner: 3 } }, folk: ['bon1', 'cul1'],
    air: { own: true, dusk: 0.9, creep: 0, sky: 0x54407e, fog: 0xe89058, fogStart: 4600, fogDensity: 0.00004, fogMax: 0.66, sun: [0.62, -0.42, 0.40], lit: [1.28, 0.93, 0.64, 1.04], shadow: [0.46, 0.39, 0.62, 0.87], sprite: [1.03, 0.92, 0.86], shade: [0.30, 0.22, 0.36, 0.3, 1.2] } },
  // (NOTES 607) the town of the clockmakers, in the middle of the night (rules_clock.js)
  { key: 'clock', horde: 0.8, pw: 44, region: 7, name: "Thirteen O'Clock", hx: 5200, hy: 11500, H: 5200, flip: 1, bed: 'S_AmbClock', build: buildClock, ambient: clockAir, boss: 'The Headless Knight', cast: { s: ['Rattler', 'Rattler', 'BoneHound'], m: ['Rattler', 'Candlehead', 'CenserMonk', 'GraveGuard', 'Chanter'], h: ['Pallbearer'], f: ['Mourner'], gold: ['Moneybones'], hv: 0.09, cap: { Pallbearer: 4, GraveGuard: 6, CenserMonk: 5, Chanter: 2, BoneHound: 14, Candlehead: 12, Mourner: 3 } }, folk: ['bon1', 'cul1', 'bon2'],
    air: { own: true, dusk: 0.0, creep: 0, sky: 0x1d2c5c, fog: 0x5f7cae, fogStart: 5200, fogDensity: 0.000034, fogMax: 0.62, sun: [-0.42, 0.62, 0.50], lit: [0.90, 1.00, 1.22, 1.02], shadow: [0.36, 0.42, 0.68, 0.87], sprite: [0.86, 0.94, 1.06], shade: [0.20, 0.24, 0.44, 0.3, 1.2] } },
  // (NOTES 609) a manor on the moor and the night of its last ball: two sides of one place (rules_mirror.js)
  { key: 'mirror', horde: 0.8, pw: 45, region: 7, name: 'The Other Side', hx: 5200, hy: 11500, H: 5200, flip: 1, bed: 'S_AmbMoor', build: buildMirror, ambient: mirrorAir, castTop: 1100, cast: { s: ['Rattler', 'Rattler', 'BoneHound', 'BoneHound'], m: ['Rattler', 'Headpitcher', 'GraveGuard', 'Candlehead', 'CenserMonk'], h: ['Pallbearer'], f: [], gold: ['Moneybones'], hv: 0.09, cap: { Pallbearer: 5, GraveGuard: 6, CenserMonk: 5, BoneHound: 20, Headpitcher: 13, Candlehead: 12 } }, folk: ['bon1', 'cul1', 'gho1'],
    air: { own: true, dusk: 0.2, creep: 0, sky: 0x0e1a28, fog: 0x3d5a62, fogStart: 3600, fogDensity: 0.00005, fogMax: 0.70, sun: [-0.48, -0.58, 0.66], lit: [0.80, 1.00, 1.10, 1.0], shadow: [0.30, 0.40, 0.56, 0.87], sprite: [0.86, 0.98, 1.02], shade: [0.14, 0.22, 0.34, 0.3, 1.2] } },
  // (NOTES 611) a church of candles on its hill, and its floor is an organ (rules_candle.js)
  { key: 'candle', horde: 0.8, pw: 46, region: 7, name: 'The Candle Cathedral', hx: 5200, hy: 11700, H: 5200, flip: 1, bed: 'S_AmbHill', build: buildCandle, ambient: candleAir, castTop: 1250, boss: 'Father Tallow', cast: { s: ['Waxling', 'Waxling', 'Rattler', 'BoneHound'], m: ['Waxling', 'Chorister', 'Candlehead', 'CenserMonk'], h: ['Gargoyle', 'Gargoyle', 'Pallbearer'], f: [], gold: ['Moneybones'], hv: 0.09, cap: { Gargoyle: 5, Pallbearer: 2, CenserMonk: 4, Chorister: 8, BoneHound: 9, Candlehead: 10 } }, folk: ['bon1', 'cul1', 'wax1', 'wax2'],
    air: { own: true, dusk: 0.0, creep: 0, sky: 0x141a3c, fog: 0x4a5488, fogStart: 4600, fogDensity: 0.00004, fogMax: 0.64, sun: [-0.62, -0.20, 0.76], lit: [0.84, 0.94, 1.18, 1.02], shadow: [0.32, 0.36, 0.62, 0.87], sprite: [0.90, 0.96, 1.06], shade: [0.16, 0.20, 0.42, 0.3, 1.2] } },
  // (NOTES 612) the end of chapter 8: a giant asleep under a hill, and the field is his chest (lordmarrow.js)
  { key: 'barrow', behemoth: 'marrow', foe: 'Lord Marrow', after: 'candle', pw: 47, region: 7, name: "The Giant's Grave", hx: 5200, hy: 5400, H: 5200, flip: 1, bed: 'S_AmbMoor', build: buildBarrow, ambient: barrowAir, folk: ['gobking', 'cul1', 'bonmar'],
    air: { own: true, dusk: 0.25, creep: 0, sky: 0x1c1330, fog: 0x6e3444, fogStart: 6200, fogDensity: 0.000030, fogMax: 0.60, sun: [-0.48, -0.52, 0.70], lit: [1.01, 0.92, 0.94, 1.03], shadow: [0.42, 0.40, 0.64, 0.88], sprite: [1.02, 0.94, 0.95], shade: [0.24, 0.20, 0.38, 0.3, 1.2] } },
];
// (NOTES 462) five to a row, each row as deep as its deepest map and each column as wide as its widest (they were squares of 20,000 before)
const COLX = [], ROWY = []; { const wide = (c) => Math.max(...DEST_DEFS.filter((_, i) => i % 5 === c).map((D) => D.hx)), deep = (r) => Math.max(...DEST_DEFS.filter((_, i) => Math.floor(i / 5) === r).map((D) => D.hy)); let x = 0, y = -10800; for (let c = 0; c < 5; c++) { if (c) x += wide(c - 1) + APART + wide(c); COLX.push(x); } for (let r = 0; r * 5 < DEST_DEFS.length; r++) { y -= deep(r); ROWY.push(y); y -= deep(r) + APART; } }
// (NOTES 475) the bosses that are in the game: nobody else's body is sent for
export const LIVE_BOSSES = new Set(DEST_DEFS.map((D) => D.boss).filter(Boolean));
export const destOrigin = (i) => [COLX[i % 5], ROWY[Math.floor(i / 5)]];
// the walking grid has to reach every destination: the box they all sit in, with room for their edges
export function destBounds() {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  DEST_DEFS.forEach((D, i) => { const [x, y] = destOrigin(i); x0 = Math.min(x0, x - D.hx - 1000); x1 = Math.max(x1, x + D.hx + 1000); y0 = Math.min(y0, y - D.hy - 1000); y1 = Math.max(y1, y + D.hy + 1000); });
  return [x0, y0, x1, y1];
}
// (NOTES 378) each region's own air, laid half over a level's: the Vale honey gold, the Wildwood mint, the Works apricot,
// Under the Hill indigo with amber lamps, the Rot mauve. [sky, how far; far air, how far; light; how far]
const HUES = [[0x5a94dc, 0.35, 0xf0d089, 0.4, [1.1, 0.99, 0.82], 0.5], [0x6cb4d2, 0.4, 0x9cd6b4, 0.5, [1.0, 1.05, 0.84], 0.6], [0x74a4d8, 0.35, 0xf0ae7c, 0.5, [1.12, 0.96, 0.8], 0.6], [0x0c0c22, 0.6, 0x2c2a6a, 0.7, [1.14, 0.96, 0.84], 0.7], [0x8a70a4, 0.6, 0xa884ac, 0.6, [1.12, 0.95, 0.92], 0.7]];
// (NOTES 490) and the colour its shade leans to, if it has one of its own: [r, g, b, how far, how strong colours are] (game.js)
// creep: how far the Blight's stain has got into its stone, 0 to 0.6, if not as far as the level is deep
// strain: which of the Blight's strains it is (blight.js), if not its region's
export const AIR = { shade: null, creep: null, strain: null };
// the air of a destination, for maps.js's palette
export function destAir(P, key, sun) {
  const D = DEST_DEFS.find((d) => d.key === key); if (!D) { AIR.shade = AIR.creep = AIR.strain = null; return false; } const A = D.air; AIR.shade = A.shade || null; AIR.creep = A.creep ?? null; AIR.strain = D.strain ?? null;
  P.sky = C(A.sky); P.fog = C(A.fog); P.fogStart = A.fogStart; P.fogDensity = A.fogDensity; P.fogMax = A.fogMax; P.sun = sun(...A.sun);
  P.lit.set(...A.lit); P.shadow.set(...A.shadow); P.sprite.setRGB(...A.sprite); P.dusk = A.dusk || 0; P.storm = A.storm || 0;
  const H = D.behemoth || A.own ? null : HUES[D.region]; if (H) { P.sky.lerp(C(H[0]), H[1]); P.fog.lerp(C(H[2]), H[3]); P.lit.x += (H[4][0] - P.lit.x) * H[5]; P.lit.y += (H[4][1] - P.lit.y) * H[5]; P.lit.z += (H[4][2] - P.lit.z) * H[5]; }
  return true;
}

// what is known of a place without building it
const destInfo = (D) => ({ key: D.key, horde: D.horde || 1, region: D.region, name: D.name, flip: D.flip, bed: D.bed, ambient: D.ambient || null, castTop: D.castTop || 0, behemoth: D.behemoth || null, after: D.after || 0, foe: D.foe || '', boss: D.boss || '', cast: D.cast || null, folk: D.folk || null, stand: !!D.stand, pw: D.pw || 0 });
export function destStub(d) { const D = DEST_DEFS[d], [cx, cy] = destOrigin(d); return { later: true, c: [cx, cy], hx: D.hx, hy: D.hy, H: D.H, zone: -1, theme: 0, boss: false, plinths: [], masses: [], dest: destInfo(D), title: D.name, spawns: 0 }; }
// Build destination d as arena `ai` (its chunk) at its cell. M: the map kit; GM: the game (zones, walking grid).
export function buildDest(M, GM, d, ai) {
  const D = DEST_DEFS[d], [cx, cy] = destOrigin(d), { hx, hy } = D;
  M.world.chunk = ai; M.world.recordProps = true;
  const zone = M.AddZone(D.name, V2(cx - hx, cy - hy), V2(cx + hx, cy + hy), true); GM.zones[zone].group = 'dest:' + D.key;
  let out = null;
  M.world.edge = [cx - hx - 900, cx + hx + 900, cy - hy - 900, cy + hy + 900];
  const O = { hx, hy, H: D.H, GM, cx, cy, zone, chunk: ai, world: M.world }; M.at({ x: cx, y: cy, z: 0, rot: 0 }, () => { out = D.build(M, O); }); weed(O);
  M.world.edge = null; const T = out.terrain || null, gz = (x, y) => (T ? (T.decks ? T.H(cx + x, cy + y) : T.h(x, y)) : 0);   // (NOTES 446)
  if (T) T.shut(GM);
  // the playable edge: an invisible fence (movement only) a little inside it, and the walking grid closed beyond it
  const t = 60;
  for (const s of [-1, 1]) {
    M.Blocker(V(cx, cy + s * (hy + t / 2), 1200), V(hx * 2 + t * 2, t, T ? 9000 : 2400));
    M.Blocker(V(cx + s * (hx + t / 2), cy, 1200), V(t, hy * 2 + t * 2, T ? 9000 : 2400));
    GM._navBlock(cx - hx - 400, s < 0 ? cy - hy - 400 : cy + hy, -1e6, cx + hx + 400, s < 0 ? cy - hy : cy + hy + 400, 1e6, 1);
    GM._navBlock(s < 0 ? cx - hx - 400 : cx + hx, cy - hy, -1e6, s < 0 ? cx - hx : cx + hx + 400, cy + hy, 1e6, 1);
  }
  // the builder says where things stand in its own frame; the run wants them on the map
  const L = out.spots, W = (p) => (p ? [p[0] + cx, p[1] + cy] : p), spots = { ...L };
  for (const k of ['spawn', 'exit', 'box', 'bench', 'chest', 'ammo', 'press']) spots[k] = W(L[k]);
  if (L.ammo2) spots.ammo2 = [...W(L.ammo2), L.ammo2[2] || 0]; if (L.ammoMore) spots.ammoMore = L.ammoMore.map((q) => [...W(q), q[2] || 0]);   // (NOTES 458) these were left in the builder's own frame, so the crates stood twenty thousand paces off
  spots.guns = (L.guns || [[-hx + 8, 0, 0], [hx - 8, 0, 180]]).map(([x, y, a]) => [x + cx, y + cy, a]);
  const A = { c: [cx, cy], hx, hy, H: D.H, zone, theme: 0, boss: false, plinths: [], masses: [], dest: destInfo(D), spots, bossAt: out.bossAt || null, beds: out.beds || null, hangs: out.hangs || null, title: D.name };
  // where they come up: open ground all over the place, never inside anything, and not right by the way in or the
  // stations (out.keep: [x, y, r] in the local frame)
  const keep = (out.keep || []).concat([[L.spawn[0], L.spawn[1], 1500], [L.exit[0], L.exit[1], 900], [L.bench[0], L.bench[1], 500], [L.box[0], L.box[1], 500]]);
  const free = (x, y) => { const [ix, iy] = GM.cellOf(cx + x, cy + y); for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) if (!GM.navFree(ix + a, iy + b)) return false; return !keep.some(([kx, ky, r]) => Math.hypot(x - kx, y - ky) < r); };
  let made = 0;
  M.at({ x: cx, y: cy, z: 0, rot: 0 }, () => {
    const gap = T ? 640 : 900; for (let x = -hx + 500; x <= hx - 500; x += gap) for (let y = -hy + 500; y <= hy - 500; y += gap) {
      const jx = x + ((Math.abs(y) / gap) % 2 ? gap / 2 : 0);   // staggered rows: no lines of them
      if (Math.abs(jx) > hx - 450) continue;
      if (free(jx, y)) { M.SpawnAt(V(jx, y, gz(jx, y)), zone, false); made++; }
    }
  });
  A.spawns = made;
  if (T) { A.terrain = T; A.noSector = !!out.noSector; A.turf = out.turf === false ? false : out.turf || null; T.litter(GM, (M.world.scanCol || []).filter((c) => c.ch === ai).map((c) => c.b)); }
  A.solidified = T ? 0 : M.world.solidify(ai); if (T) { M.world.scanDraw = (M.world.scanDraw || []).filter((d) => d.ch !== ai); M.world.scanCol = (M.world.scanCol || []).filter((c) => c.ch !== ai); }   // what looks solid is solid (anything chunky the builder drew without a body)
  M.world.chunk = null;
  return A;
}
