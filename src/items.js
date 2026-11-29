// The room chest's run items (NOTES 99). A chest stands in every cleared room of the Descent; it shows three items and
// you take one. An item has two stages: the first time you take it, it is on; taking it again from a later chest brings
// it to full power, after which it no longer shows up. Every item is something you can see happen: drones, saws,
// lightning, fire, ice, things thrown and things that fall. None of them heal, none go off on kills, none use right
// click. What they do is in itemrun.js; this file is what they are called, how rare they are, and their icons.
import { RARITY_HEX } from './data.js';

export const ITEM_RARITY = ['Common', 'Uncommon', 'Rare', 'Epic', 'Legendary'];
export const itemHex = (it) => RARITY_HEX[ITEM_RARITY[it.rar]];

// key, name, rarity (0 common .. 4 legendary), what the first stage does, what full power does, and its symbol
// (a 24x24 drawing in one ink, set on a round medallion in the rarity's colour)
const S = (d) => `<g fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${d}</g>`;
export const ITEMS = [
  // ---------------------------------------------------------------- common
  { key: 'arc', name: 'Arc Coil', rar: 0, s1: 'Every 6th hit sends lightning to 2 nearby enemies and shocks them.', s2: 'Every 4th hit, lightning to 3 enemies, and each jump forks again.',
    sym: S('<path d="M5 4h6M5 8h6M5 12h6M5 16h6M8 4v16"/>') + '<path d="M16.5 2l-3.5 9h4l-3 11 7-13h-4.2l2.7-7z"/>' },
  { key: 'shards', name: 'Bone Shards', rar: 0, s1: 'Critical hits blow a cone of shards out of the back of the target.', s2: 'A wider cone that hits harder, and the shards make enemies bleed.',
    sym: '<circle cx="5.5" cy="12" r="3.5"/><path d="M10 11l12-6-8 7.2zM10 12.4l12 1.8-11.5 1zM9.8 13.6l9.7 7.4-10.6-5.2z"/>' },
  { key: 'thorns', name: 'Thorn Burst', rar: 0, s1: 'When you are hit, vines lash everything near you.', s2: 'The vines reach farther, hit harder, and hold what they hit for a second.',
    sym: S('<path d="M3 21c4-2 5-6 9-9s7-3 9-9"/>') + '<path d="M7.4 16.8l-2.6-3.6 4.4.9zM12 12l-1-4.4 3.6 2.4zM16 8.6l3.8 2.6-4.4.2zM10.6 16.2l3.9 1.6-4.4 1.2z"/>' },
  { key: 'nova', name: 'Frost Nova', rar: 0, s1: 'Starting a reload blasts frost around you, chilling and hurting enemies.', s2: 'A bigger blast that freezes enemies solid: they take 50% more from your shots.',
    sym: S('<path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9"/><path d="M9.8 4.6L12 6.8l2.2-2.2M9.8 19.4L12 17.2l2.2 2.2"/>') + '<circle cx="12" cy="12" r="2.4"/>' },
  { key: 'firedash', name: 'Fire Dash', rar: 0, s1: 'Your dash leaves a burning streak behind you.', s2: 'A longer, hotter streak, with pillars of flame bursting along it.',
    sym: '<path d="M15 2c.4 3.6 5 5.2 5 10.6a5.6 5.6 0 0 1-11.2 0c0-2.2.9-3.7 2.3-5.1.2 1.9.9 2.8 1.9 3.3-.5-3.8.5-6.6 2-8.8z"/>' + S('<path d="M2 9h5M1.5 13h5M3 17h4"/>') },
  { key: 'knives', name: 'Knife Fan', rar: 0, s1: 'Quick melee also throws a fan of 3 knives.', s2: '6 knives, and each one goes through 3 enemies.',
    sym: '<path d="M12 1.5l1.6 9h-3.2z"/><rect x="10.8" y="10.4" width="2.4" height="6" rx=".6"/><path d="M4.2 4l4.8 7.8-2.9 1.3z"/><path d="M19.8 4l-1.9 9.1-2.9-1.3z"/>' + S('<path d="M5 20.5h14"/>') },
  { key: 'hotmag', name: 'Hot Mag', rar: 0, s1: 'Reloading tosses your old magazine. It blows up where it lands.', s2: 'The magazine splits into 3 charges.',
    sym: '<path d="M5 8h7l2 13H7z"/>' + S('<path d="M16 3l1.4 3M20.5 5l-2.6 2M21.5 10h-3"/>') },
  { key: 'rockets', name: 'Pocket Rockets', rar: 0, s1: 'Every 8th shot also fires a small homing rocket.', s2: 'Every 6th shot fires 2 rockets.',
    sym: '<path d="M14.5 3c3.4 0 6.5 3.1 6.5 6.5L11 19.5 4.5 13z"/><path d="M6 15.5l-3.6 1.2L3.8 21l4.1-1.4z" opacity=".7"/>' },
  { key: 'top', name: 'Spinning Top', rar: 0, s1: 'Every 6 seconds a brass top spins into the nearest enemy and bounces on to 2 more.', s2: 'Every 4 seconds, bouncing through 6 enemies and knocking them down.',
    sym: '<path d="M12 22l-8-9.5h16z"/><rect x="11" y="3" width="2" height="7" rx=".6"/><ellipse cx="12" cy="11" rx="9" ry="2.6"/>' },
  { key: 'flare', name: 'Signal Flare', rar: 0, s1: 'Every 10 seconds a flare shoots to where you aim and burns everything near it.', s2: 'Every 6 seconds, and it bursts into 3 flares.',
    sym: '<circle cx="15" cy="9" r="4"/>' + S('<path d="M15 1.8v1.6M21.2 9h-1.6M19.4 4.6l-1.1 1.1M3 21l8.5-8.5"/>') },
  { key: 'slidekick', name: 'Slide Kick', rar: 0, s1: 'Sliding into enemies knocks them down and hurts them.', s2: 'A shockwave rolls out ahead of your slide, knocking down a wide path.',
    sym: '<path d="M4 6h5l1.6 7.4L20 15.5V19H4z"/>' + S('<path d="M1.5 9.5h1.8M1.5 13h1.8"/>') },
  { key: 'seeds', name: 'Seed Rounds', rar: 0, s1: 'Every 5th hit plants a seed. A second later, brambles burst out of the ground there.', s2: 'Every 4th hit, with bigger brambles that slow enemies.',
    sym: '<ellipse cx="12" cy="17.5" rx="4" ry="3"/>' + S('<path d="M12 14.5V8M12 10c-2-3-5-3-6.5-2M12 8c1.4-3 4.2-4 6.5-3"/><path d="M3 21.5h18"/>') },
  { key: 'wisps', name: 'Wisp Lantern', rar: 0, s1: 'Two wisps circle you. They dart at enemies that come close and set them alight.', s2: 'Four wisps, and they burst into flame when they hit.',
    sym: '<path d="M8 6h8l1 2v9l-1 2H8l-1-2V8z" opacity=".35"/>' + S('<path d="M8 6h8M8 19h8M12 3v3M7 8v9M17 8v9"/>') + '<path d="M12 9c.3 1.8 2.3 2.4 2.3 4.6a2.3 2.3 0 0 1-4.6 0c0-1.3.9-2.3 2.3-4.6z"/>' },
  { key: 'sticky', name: 'Sticky Grenades', rar: 0, s1: 'Your grenades stick to what they hit, and their blast is 30% bigger.', s2: 'They go off twice.',
    sym: '<circle cx="12" cy="12" r="6.5"/><rect x="10.5" y="3" width="3" height="3.4" rx=".6"/><path d="M8 18.5v2.4a1.1 1.1 0 0 0 2.2 0v-1.8M14.2 18.8v1.4a1 1 0 0 0 2 0v-2.7"/>' },
  // ---------------------------------------------------------------- uncommon
  { key: 'drone', name: 'Hornet Drone', rar: 1, s1: 'A brass drone on your shoulder fires a homing dart whenever you fire.', s2: 'Three drones, and their darts burst on impact.',
    sym: '<ellipse cx="12" cy="13" rx="5" ry="3.6"/><circle cx="12" cy="13" r="1.4" fill="var(--c,#fff)"/>' + S('<path d="M3 7h7M14 7h7M6.5 7v3.5M17.5 7v3.5M12 16.6V20"/>') },
  { key: 'saws', name: 'Saw Ring', rar: 1, s1: 'Two saw blades orbit you and cut anything that gets close.', s2: 'Five blades on a wider orbit that knock enemies back.',
    sym: '<path d="M12 2l1.8 2.6 3-1 .3 3.1 3 .9-1.4 2.8 2.1 2.3-2.8 1.4.6 3.1-3.1-.1-1.2 2.9-2.3-2-2.5 1.9-1.1-2.9-3.1.3.5-3.1-2.8-1.3 2-2.4-1.5-2.7 3-1 .2-3.1 3.1.9z"/><circle cx="12" cy="12" r="2.4" fill="var(--c,#fff)"/>' },
  { key: 'rungun', name: 'Run and Gun', rar: 1, s1: 'While sliding or wall running you fire 25% faster and your shots go through 1 enemy.', s2: '50% faster, through 3 enemies, and shots fired from a wall explode.',
    sym: S('<path d="M3 6l5 6-5 6M9 6l5 6-5 6"/>') + '<path d="M15 10h5.5a1.5 2 0 0 1 0 4H15z"/>' },
  { key: 'cluster', name: 'Cluster Grenades', rar: 1, s1: 'Your grenades split into 3 bomblets when they go off.', s2: 'Five bigger bomblets, and each one splits again.',
    sym: '<circle cx="9" cy="13" r="6"/><rect x="7.6" y="4.6" width="2.8" height="3" rx=".6"/><circle cx="18.5" cy="6.5" r="2.4"/><circle cx="19.5" cy="13.5" r="2"/><circle cx="16.5" cy="19.5" r="2.2"/>' },
  { key: 'hammer', name: 'Hammer Rounds', rar: 1, s1: 'Your hits shove enemies back.', s2: 'A harder shove, and enemies knocked into others hurt both.',
    sym: '<rect x="3" y="4" width="12" height="7" rx="1.2"/><rect x="8" y="10" width="2.6" height="11" rx=".8"/>' + S('<path d="M18 5.5l3-1.5M18.5 8.5h3M18 11.5l3 1.5"/>') },
  { key: 'cloud', name: 'Storm Cloud', rar: 1, s1: 'A thundercloud follows you and strikes an enemy near you every 2.5 seconds.', s2: 'It strikes every 1.2 seconds, and each bolt jumps to 2 more.',
    sym: '<path d="M6.5 13a4 4 0 0 1-.4-8 5.4 5.4 0 0 1 10.3 1.3 3.4 3.4 0 0 1 .9 6.7z"/><path d="M12.6 12.5l-2.6 5h2.6l-1.6 4.8 4.6-6.4h-2.6l1.8-3.4z"/>' },
  { key: 'betty', name: 'Bouncing Betty', rar: 1, s1: 'In a fight you drop a mine every 5 seconds. It leaps up and blows when enemies come near.', s2: 'Two mines at a time, with bigger blasts.',
    sym: '<path d="M4 17a8 6 0 0 1 16 0z"/><rect x="3" y="17" width="18" height="3" rx="1"/><circle cx="12" cy="9.2" r="1.6" fill="var(--c,#fff)"/>' + S('<path d="M12 3.5v2M6.8 6.5l1.2 1.4M17.2 6.5L16 7.9"/>') },
  { key: 'marks', name: 'Death Marks', rar: 1, s1: 'For 5 seconds after your class ability, everything you hit is marked. Then every mark bursts.', s2: 'Marks burst twice as hard and hit what is next to them.',
    sym: S('<circle cx="12" cy="12" r="8.5"/><path d="M12 1.5v4M12 18.5v4M1.5 12h4M18.5 12h4"/>') + '<path d="M8.8 8.8l6.4 6.4M15.2 8.8l-6.4 6.4" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>' },
  { key: 'spores', name: 'Spore Cloak', rar: 1, s1: 'When you are hit, a cloud of spores bursts from you and chokes enemies inside it.', s2: 'A bigger cloud that also slows them.',
    sym: '<circle cx="8" cy="10" r="4"/><circle cx="15" cy="8" r="4.6"/><circle cx="14.5" cy="15.5" r="3.8"/><circle cx="7.5" cy="17" r="2.6"/><circle cx="20" cy="15" r="1.6"/><circle cx="4" cy="4.5" r="1.4"/>' },
  { key: 'lance', name: 'Frost Lance', rar: 1, s1: 'Every 4 seconds a lance of ice flies at the nearest enemy, going through every enemy in line and chilling them.', s2: 'Every 3 seconds, two lances.',
    sym: '<path d="M21.5 2.5l-5.2 9.7-4.5-4.5z"/><path d="M12.2 9.2l2.6 2.6L4 22.5 1.5 20z"/>' + S('<path d="M16 4.6l3.4 3.4"/>') },
  { key: 'boomerang', name: 'Boomerang', rar: 1, s1: 'Every 3 seconds a boomerang flies out to where you aim and back, cutting everything in its path.', s2: 'Two bigger, faster boomerangs every 2 seconds.',
    sym: '<path d="M3 5.5c4.6-1.2 8.4-.2 11.2 2.6s3.8 6.6 2.6 11.2l3.6.6c1.4-6.2 0-11.2-3.6-14.8S7.6 0 2.4 1.9z"/>' },
  { key: 'pinwheel', name: 'Pinwheel', rar: 1, s1: 'Every 8 seconds you toss a pinwheel. It spins for 4 seconds, shooting sparks at enemies around it.', s2: 'Every 5 seconds, it spins for 6, and its sparks jump to a second enemy.',
    sym: '<path d="M12 11L6 3.5h6zM13 12l7.5-6v6zM12 13l6 7.5h-6zM11 12l-7.5 6v-6z"/><rect x="11.2" y="12" width="1.6" height="10.5" rx=".6"/>' },
  { key: 'hook', name: 'Chain Hook', rar: 1, s1: 'Every 6 seconds a chain hook yanks an enemy into the air and slams it down on the ones around it.', s2: 'Every 4 seconds, two hooks at a time.',
    sym: S('<path d="M14 3v10a4.5 4.5 0 0 1-9 0v-2"/><path d="M3 9.5l2 2 2-2"/>') + '<rect x="12.6" y="1.2" width="2.8" height="3.4" rx="1.2"/><circle cx="19" cy="18" r="2.2"/><circle cx="14.5" cy="21" r="1.6"/>' },
  // ---------------------------------------------------------------- rare
  { key: 'phantom', name: 'Phantom Gun', rar: 2, s1: 'A ghost copy of your gun floats beside you and fires with you for 25% damage.', s2: 'A second ghost gun, and both hit for 40%.',
    sym: '<path d="M2.5 8h14l1.5-2h3.5v4H17l-1.5 2H11l-1.6 6.5H5L6.5 12h-4z" opacity=".45"/>' + S('<path d="M2.5 8h14l1.5-2h3.5v4H17l-1.5 2H11l-1.6 6.5H5L6.5 12h-4z" stroke-dasharray="2.2 2.2" stroke-width="1.8"/>') },
  { key: 'mortar', name: 'Mortar Pack', rar: 2, s1: 'While you keep firing, a shell arcs from your back every 4 seconds onto what you last hit.', s2: 'Three shells every 3 seconds, with bigger blasts.',
    sym: '<path d="M4 21l4.2-10 4 1.8L9.6 22z"/>' + S('<path d="M9 9c2.6-6 9-7.2 12-2" stroke-dasharray="2.4 2.4"/>') + '<circle cx="20.5" cy="10.5" r="2.2"/>' },
  { key: 'overcharge', name: 'Overcharge', rar: 2, s1: 'Your class ability charges your gun for 5 seconds: shots go through enemies and knock them down.', s2: '8 seconds, and every shot explodes.',
    sym: S('<circle cx="12" cy="12" r="9.5"/>') + '<path d="M13.4 3.8l-6 9.4h4.4l-1.6 7 6.2-9.6h-4.4z"/>' },
  { key: 'bladewave', name: 'Blade Wave', rar: 2, s1: 'Swinging your drawn blade sends a wave that cuts through every enemy in its path.', s2: 'Waves twice as wide, and quick melee sends one too.',
    sym: '<path d="M4 3c9 1.8 15 7.6 17 17.5-5.6-7.6-10.4-11-17-12.2z"/>' + S('<path d="M3 13c4.4.8 7.4 2.8 9.6 6" opacity=".7"/>') },
  { key: 'blackhole', name: 'Black Hole Grenade', rar: 2, s1: 'Your grenades open a vortex that pulls enemies in for 1.5 seconds before the blast.', s2: 'A stronger pull for 2.5 seconds, and a blast twice as strong.',
    sym: S('<path d="M12 12a2 2 0 1 1 2-2c0 3-3.4 4.6-6 4-3.6-.8-4.6-5-3-8 2-3.8 7.4-4.8 11-2.2 4.4 3.2 4.6 10 .6 13.6-4.2 3.8-11 3.4-14.2-1"/>') },
  { key: 'orb', name: 'Frozen Orb', rar: 2, s1: 'Every 8 seconds an orb of ice drifts toward where you aim, firing shards at enemies around it, then bursts.', s2: 'Every 5 seconds, and the burst freezes enemies solid.',
    sym: '<circle cx="12" cy="12" r="5.5"/>' + S('<path d="M12 1.5v4M12 18.5v4M1.5 12h4M18.5 12h4M4.6 4.6l2.8 2.8M16.6 16.6l2.8 2.8M4.6 19.4l2.8-2.8M16.6 7.4l2.8-2.8"/>') },
  { key: 'inferno', name: 'Inferno Ring', rar: 2, s1: 'Every 10 seconds a ring of fire rolls out from you, burning everything it passes.', s2: 'Two rings that reach farther and leave the ground burning.',
    sym: S('<ellipse cx="12" cy="16" rx="10" ry="4.5"/>') + '<path d="M12 3c.3 2.6 3.2 3.6 3.2 7a3.2 3.2 0 0 1-6.4 0c0-1.5.6-2.6 1.6-3.6.1 1.3.6 1.9 1.2 2.2-.3-2.6.3-4.2.4-5.6z"/><path d="M4.5 9c.2 1.4 1.8 2 1.8 3.9a1.8 1.8 0 0 1-3.6 0c0-.9.6-1.7 1.8-3.9zM19.5 9c.2 1.4 1.8 2 1.8 3.9a1.8 1.8 0 0 1-3.6 0c0-.9.6-1.7 1.8-3.9z"/>' },
  { key: 'owl', name: 'Clockwork Owl', rar: 2, s1: 'A brass owl circles above you and dives at an enemy every 3 seconds, slashing it and those around it.', s2: 'Two owls, and their dives knock enemies down.',
    sym: '<path d="M4 3l3.4 3.4h9.2L20 3v10a8 8 0 0 1-16 0z"/><circle cx="8.6" cy="11" r="2.6" fill="var(--c,#fff)"/><circle cx="15.4" cy="11" r="2.6" fill="var(--c,#fff)"/><path d="M12 13.5l-1.5 2.5h3z" fill="var(--c,#fff)"/>' },
  { key: 'swapburst', name: 'Swap Burst', rar: 2, s1: 'Swapping guns makes the new one fire a free fan of 5 shots.', s2: 'Nine shots, and each one bounces to a second enemy.',
    sym: S('<path d="M3 8h13l-3-3M21 16H8l3 3"/>') + '<circle cx="19" cy="5" r="1.4"/><circle cx="21" cy="9" r="1.2"/><circle cx="5" cy="19" r="1.4"/><circle cx="3" cy="15" r="1.2"/>' },
  { key: 'chains', name: 'Wraith Chains', rar: 2, s1: 'Every 6 seconds, chains burst from the ground near where you aim and hold enemies for 1.5 seconds.', s2: 'Every 4 seconds, a wider grab, held for 2.5 seconds.',
    sym: S('<rect x="3" y="3.5" width="7" height="10" rx="3.5" transform="rotate(-35 6.5 8.5)"/><rect x="13.5" y="10.5" width="7" height="10" rx="3.5" transform="rotate(-35 17 15.5)"/><path d="M9 12l5 2.6"/>') },
  { key: 'ram', name: 'Clockwork Ram', rar: 2, s1: 'Every 10 seconds a brass ram charges out in front of you, throwing enemies aside.', s2: 'Every 6 seconds, two rams side by side that throw enemies much farther.',
    sym: '<path d="M8 9h8l2 5-2 7H8l-2-7z"/>' + S('<path d="M8 9.5c-4.5-1-6-5-3.2-6.6 2.2-1.2 4 .8 3.2 3M16 9.5c4.5-1 6-5 3.2-6.6-2.2-1.2-4 .8-3.2 3"/>') + '<circle cx="10" cy="14" r="1.2" fill="var(--c,#fff)"/><circle cx="14" cy="14" r="1.2" fill="var(--c,#fff)"/>' },
  // ---------------------------------------------------------------- epic
  { key: 'orbital', name: 'Orbital Lance', rar: 3, s1: 'Every 12 seconds a beam of light comes down where you aim and follows your aim for 2 seconds.', s2: 'Every 8 seconds, twice as wide, for 3.5 seconds.',
    sym: '<path d="M9.5 1.5h5L13.6 17h-3.2z"/><ellipse cx="12" cy="19.5" rx="9" ry="2.8"/>' + S('<path d="M3.5 13l2.6 2M20.5 13l-2.6 2"/>') },
  { key: 'comet', name: 'Comet Round', rar: 3, s1: 'Every 15th shot is a comet that goes through everything in a line and leaves fire behind.', s2: 'Every 10th shot, and it explodes where it stops.',
    sym: '<circle cx="17" cy="7" r="4.5"/><path d="M13.6 9.6L3 20.5l.2-3.6 8.6-8.8zM14.4 10.4L5.5 21.5l4-.4 6.6-8.4z" opacity=".75"/>' },
  { key: 'tesla', name: 'Tesla Drop', rar: 3, s1: 'Every 15 seconds a tesla coil drops beside you and zaps 3 enemies a second for 8 seconds.', s2: 'Every 10 seconds, zapping 5 enemies a second for 12 seconds.',
    sym: '<circle cx="12" cy="4.5" r="3"/><path d="M9.5 8h5v10h-5z"/><path d="M6 18h12l1 3.5H5z"/>' + S('<path d="M8.5 10.5h7M8.5 13.5h7M3 3.5l2 1.5-1.5 1.5L5.5 8M21 3.5l-2 1.5 1.5 1.5L18.5 8"/>') },
  { key: 'wildfire', name: 'Wildfire', rar: 3, s1: 'Fire spreads: every second, each burning enemy sets one more enemy near it alight.', s2: 'It spreads to three, and burns twice as hot.',
    sym: '<path d="M7 5c.3 2.4 3 3.3 3 6.5a3 3 0 0 1-6 0c0-1.4.6-2.4 1.5-3.4.1 1.2.6 1.8 1.1 2.1-.3-2.4.2-3.8.4-5.2zM17 3c.4 3 3.8 4.2 3.8 8.2a3.8 3.8 0 0 1-7.6 0c0-1.8.7-3 1.9-4.2.2 1.5.7 2.2 1.4 2.6-.4-3 .3-4.8.5-6.6zM12 12c.3 2.2 2.7 3 2.7 5.8a2.7 2.7 0 0 1-5.4 0c0-1.3.5-2.2 1.3-3 .1 1.1.5 1.6 1 1.9-.3-2.2.2-3.4.4-4.7z"/>' },
  { key: 'blizzard', name: 'Blizzard', rar: 3, s1: 'Every 15 seconds a blizzard swirls around you for 5 seconds, slowing enemies and pelting them with hail.', s2: 'Every 10 seconds, and the hail freezes enemies solid.',
    sym: S('<path d="M3 7c4-3 9-3 13 0M2 12c5-3 12-3 18 0M4 17c4-2.6 9-2.6 13 0"/>') + '<circle cx="19" cy="6" r="1.5"/><circle cx="21.5" cy="15.5" r="1.5"/><circle cx="8" cy="21" r="1.5"/>' },
  { key: 'bell', name: 'Great Bell', rar: 3, s1: 'Every 10 seconds a bell rings above you. The shockwave hurts and stuns everything near you.', s2: 'It rings twice, and the second wave reaches almost twice as far.',
    sym: '<path d="M12 2.5a6 6 0 0 1 6 6V14l2.5 3.5h-17L6 14V8.5a6 6 0 0 1 6-6z"/><circle cx="12" cy="20" r="2"/>' + S('<path d="M1.5 9.5c-.6 2.4 0 4.6 1.5 6.5M22.5 9.5c.6 2.4 0 4.6-1.5 6.5"/>') },
  { key: 'spikes', name: 'Spike Line', rar: 3, s1: 'Every 12 seconds a line of iron spikes bursts out of the ground toward where you aim, throwing enemies up.', s2: 'Every 8 seconds, in three lines.',
    sym: '<path d="M1.5 21L4 12l2.5 9zM7 21l3-14 3 14zM13.5 21l3-11 3 11zM19 21l2-7 1.5 7z"/><rect x="1" y="20.5" width="22" height="2" rx=".6"/>' },
  { key: 'tornado', name: 'Tornado', rar: 3, s1: 'Every 12 seconds a tornado heads toward where you aim, sweeping enemies up and flinging them out.', s2: 'Every 8 seconds, bigger and lasting longer.',
    sym: S('<path d="M2.5 4h19M4.5 8.5h15M7 13h10M9 17.5h6M11 21.5h2.4"/>') },
  // ---------------------------------------------------------------- legendary
  { key: 'dragon', name: 'Brass Dragon', rar: 4, s1: 'A clockwork dragon circles you and breathes fire on enemies every 4 seconds.', s2: 'It breathes every 2 seconds in long sweeps, and the ground stays burning.',
    sym: '<path d="M3 15c2.4-1 4-3.4 5-6.6L12 6l3 3.6 6.5-.6-4 3.2 2 4.6-5-2.6-4 4.8-1.4-4.4z"/><path d="M8 8.4L5 3l5.6 3.4z"/><circle cx="14.6" cy="9.6" r="1" fill="var(--c,#fff)"/>' },
  { key: 'airship', name: 'Airship Raid', rar: 4, s1: 'A gnome airship circles above you, dropping a bomb on an enemy near you every 2 seconds.', s2: 'Two airships, each dropping a line of three bombs every 3 seconds.',
    sym: '<ellipse cx="11" cy="8" rx="9" ry="4.6"/><path d="M19 8l3.5-3v6z"/><rect x="8" y="13.2" width="6" height="3" rx="1"/>' + S('<path d="M9 12.4l-.6.8M13 12.4l.6.8M11 18.5v1.5"/>') + '<circle cx="11" cy="21.6" r="1.4"/>' },
  { key: 'meteors', name: 'Meteor Shower', rar: 4, s1: 'Every 15 seconds, meteors rain down around where you aim for 3 seconds.', s2: 'Every 10 seconds, with bigger meteors that leave the ground burning.',
    sym: '<circle cx="16" cy="16" r="5"/><path d="M12.4 12.4L3 3l.4 3.6L10.6 14zM13.4 11.6L7 2.5l3.6.6 4.6 7z" opacity=".75"/><circle cx="6.5" cy="17.5" r="2.4"/>' },
  { key: 'frenzy', name: 'Frenzy', rar: 4, s1: 'Fighting builds a frenzy. Every 25 seconds you get 4 seconds of no ammo use, 60% faster fire, and shots that go through enemies.', s2: 'Every 18 seconds, for 6 seconds, and every shot explodes.',
    sym: '<path d="M12 1.5l2.4 6.3 6.6-1.6-4.2 5.4 4.2 5.4-6.6-1.6L12 21.7l-2.4-6.3L3 17l4.2-5.4L3 6.2l6.6 1.6z"/><circle cx="12" cy="11.6" r="3" fill="var(--c,#fff)"/>' },
];
export const ITEM = Object.fromEntries(ITEMS.map((it, i) => [it.key, Object.assign(it, { i })]));

// the round medallion's drawing: the symbol in dark ink
export const itemSvg = (it, ink = '#17120f') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" style="color:${ink};--c:${itemHex(it)}">${it.sym}</svg>`;

// how likely each rarity is on a card, by the room the chest stands in (1..5): rarer ones show up a little more later on
export const ITEM_ODDS = [[62, 30, 8, 0, 0], [50, 32, 14, 4, 0], [40, 32, 18, 8, 2], [32, 31, 21, 11, 5], [25, 30, 23, 14, 8]];

// Three cards for a chest. When you have an item at its first stage, one card is always the chance to bring one of them
// to full power; the others are items you don't have yet, each of a rarity rolled from the room's odds (if none of that
// rarity is left, the nearest rarity that has some). An item at full power never shows up again.
export function chestOffers(have, room, rnd = Math.random) {
  const odds = ITEM_ODDS[Math.max(0, Math.min(ITEM_ODDS.length - 1, (room | 0) - 1))];
  const out = [];
  const up = ITEMS.filter((it) => have[it.key] === 1);
  if (up.length) out.push({ key: up[Math.floor(rnd() * up.length)].key, up: true });
  const fresh = (r) => ITEMS.filter((it) => it.rar === r && !have[it.key] && !out.some((o) => o.key === it.key));
  for (let tries = 0; out.length < 3 && tries < 40; tries++) {
    let r = 0, x = rnd() * odds.reduce((a, b) => a + b, 0);
    for (r = 0; r < odds.length - 1; r++) { x -= odds[r]; if (x < 0) break; }
    let L = fresh(r);
    for (let d = 1; !L.length && d < 5; d++) L = fresh(r - d).length ? fresh(r - d) : fresh(r + d);
    if (!L.length) break;
    out.push({ key: L[Math.floor(rnd() * L.length)].key, up: false });
  }
  return out;
}
