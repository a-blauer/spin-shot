// The Descent's spells (NOTES 100). A chest stands in every cleared room; it shows three spells and you take one. You
// hold four, on keys 1 to 4. An active spell goes off when you press its key; a passive one goes off by itself when it
// is ready (on a timer, or when something happens: you are hit, your health drops, you reload, a grenade goes off).
// Either way it then waits out its cooldown. Taking a spell you already have brings it to full power: stronger, with a
// shorter cooldown, after which it no longer shows up. Thirty spells are for everyone; each class has four of its own
// that only that class can find. What they do is in spellrun.js; this file is their names, cooldowns, words and icons.
import { RARITY_HEX } from './data.js';
import { COOL } from './cooldowns.js';

export const SPELL_RARITY = ['Common', 'Uncommon', 'Rare', 'Epic', 'Legendary'];
export const spellHex = (sp) => RARITY_HEX[SPELL_RARITY[sp.rar]];
export const CLASS_HEX = { mage: '#b98cff', gunner: '#ffcd5a', gunslinger: '#ffcd5a', brawler: '#ff6a4d', engineer: '#6ec8ff', sniper: '#8fe08f', bomber: '#ffa23a' };
export const CLASS_NAME = { mage: 'Mage', gunner: 'Gunner', gunslinger: 'Gunslinger', brawler: 'Brawler', engineer: 'Engineer', sniper: 'Sniper', bomber: 'Bomber' };

// a 24x24 drawing in one ink, set on a round medallion in the rarity's colour; var(--c) is the medallion's own colour
const S = (d) => `<g fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${d}</g>`;
const C = (d, w = 1.6) => `<g fill="none" stroke="var(--c,#fff)" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round">${d}</g>`;
const HEART = 'M12 21s-8.5-5.2-8.5-11.2A4.6 4.6 0 0 1 12 7a4.6 4.6 0 0 1 8.5 2.8C20.5 15.8 12 21 12 21z';

// key, name, rarity (0 common .. 4 legendary), class (null: anyone), active or passive, cooldown in seconds at the first
// stage and at full power, what the first stage does, what full power does, and the symbol. A passive's `on` is when it
// goes: 'timer' (whenever it is ready and there is something to hit), 'hurt', 'low' (health below a line), 'reload',
// 'grenade'.
export const SPELLS = [
  // ================================================================ for everyone
  // ---------------------------------------------------------------- common
  { key: 'fireball', name: 'Fireball', rar: 0, kind: 'active', cd: [6, 4], s1: 'Throw a fireball that bursts where it lands and sets enemies on fire.', s2: 'A bigger burst, and the ground keeps burning.',
    sym: '<circle cx="15.5" cy="8.5" r="5.6"/>' + S('<path d="M11 13.5L3.5 21M8.6 10.6L2.8 14M13.6 16l-3.4 5.6"/>') },
  { key: 'chain', name: 'Chain Lightning', rar: 0, kind: 'active', cd: [8, 5], s1: 'Lightning jumps from your hand through up to 5 enemies.', s2: 'It jumps through up to 9 enemies and hits harder.',
    sym: '<circle cx="4" cy="19" r="2.4"/><circle cx="12" cy="5" r="2.4"/><circle cx="20" cy="18" r="2.4"/>' + S('<path d="M5 16.6l2.6-5.4 2 2 1.6-6M13 7.4l1.8 5.2 1.8-1.4 2.2 4.6"/>') },
  { key: 'nova', name: 'Frost Nova', rar: 0, kind: 'active', cd: [12, 8], s1: 'Frost bursts out around you, hurting and slowing every enemy near you.', s2: 'A bigger burst that freezes them solid. Frozen enemies take 50% more damage.',
    sym: S('<path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9"/><path d="M9.8 4.6L12 6.8l2.2-2.2M9.8 19.4L12 17.2l2.2 2.2"/>') + '<circle cx="12" cy="12" r="2.4"/>' },
  { key: 'knives', name: 'Knife Fan', rar: 0, kind: 'active', cd: [5, 3], s1: 'Throw a fan of 7 knives. Each one goes through the first enemy it hits.', s2: '11 knives that each go through 2 enemies and make them bleed.',
    sym: '<path d="M12 1.5l1.6 9h-3.2z"/><rect x="10.8" y="10.4" width="2.4" height="6" rx=".6"/><path d="M4.2 4l4.8 7.8-2.9 1.3z"/><path d="M19.8 4l-1.9 9.1-2.9-1.3z"/>' + S('<path d="M5 20.5h14"/>') },
  { key: 'boomerang', name: 'Boomerang', rar: 0, kind: 'active', cd: [6, 4], s1: 'Throw a brass boomerang out to where you aim and back, cutting everything in its path.', s2: 'Throw two bigger, faster boomerangs.',
    sym: '<path d="M3 5.5c4.6-1.2 8.4-.2 11.2 2.6s3.8 6.6 2.6 11.2l3.6.6c1.4-6.2 0-11.2-3.6-14.8S7.6 0 2.4 1.9z"/>' },
  { key: 'mend', name: 'Mend', rar: 0, kind: 'active', heal: true, cd: [20, 14], s1: 'Heal 35% of your health over 3 seconds.', s2: 'Heal 55% of your health over 3 seconds.',
    sym: `<path d="${HEART}"/>` + C('<path d="M12 9.5v7M8.5 13h7"/>', 2.4) },
  { key: 'thorns', name: 'Thorn Burst', rar: 0, kind: 'passive', on: 'hurt', cd: [5, 3], s1: 'When you are hit, vines lash out at every enemy near you.', s2: 'The vines reach farther, hit harder and hold enemies for a second.',
    sym: S('<path d="M3 21c4-2 5-6 9-9s7-3 9-9"/>') + '<path d="M7.4 16.8l-2.6-3.6 4.4.9zM12 12l-1-4.4 3.6 2.4zM16 8.6l3.8 2.6-4.4.2zM10.6 16.2l3.9 1.6-4.4 1.2z"/>' },
  { key: 'flash', name: 'Flash Powder', rar: 0, kind: 'active', cd: [10, 7], s1: 'A blinding flash where you aim stuns the enemies there for 2 seconds.', s2: 'A wider flash that stuns for 3.5 seconds and hurts them.',
    sym: '<path d="M12 2l2 5.5 5-3-2 5.5 5.5 1-4.5 3.5 4 4-5.5-.5L16 22l-4-4-4 4 .5-5.5-5.5.5 4-4L2.5 11l5.5-1-2-5.5 5 3z"/><circle cx="12" cy="12" r="2.6" fill="var(--c,#fff)"/>' },
  { key: 'wisps', name: 'Wisp Lantern', rar: 0, kind: 'passive', on: 'timer', cd: [5, 3], s1: 'Three wisps fly out at enemies near you and set them on fire.', s2: 'Five wisps that burst into flame when they hit.',
    sym: '<path d="M8 6h8l1 2v9l-1 2H8l-1-2V8z" opacity=".35"/>' + S('<path d="M8 6h8M8 19h8M12 3v3M7 8v9M17 8v9"/>') + '<path d="M12 9c.3 1.8 2.3 2.4 2.3 4.6a2.3 2.3 0 0 1-4.6 0c0-1.3.9-2.3 2.3-4.6z"/>' },
  { key: 'ward', name: 'Brass Ward', rar: 0, kind: 'active', heal: true, cd: [16, 11], s1: 'Gain a shield worth 30% of your health.', s2: 'A shield worth 50% of your health.',
    sym: '<path d="M12 2l8 3v6c0 5.2-3.4 9-8 11-4.6-2-8-5.8-8-11V5z"/>' + C('<path d="M12 6.5v11M7.5 10.5h9"/>', 2) },
  // ---------------------------------------------------------------- uncommon
  { key: 'spikes', name: 'Spike Line', rar: 1, kind: 'active', cd: [10, 7], s1: 'A line of iron spikes bursts out of the ground toward where you aim, throwing enemies up.', s2: 'Three lines of spikes.',
    sym: '<path d="M1.5 21L4 12l2.5 9zM7 21l3-14 3 14zM13.5 21l3-11 3 11zM19 21l2-7 1.5 7z"/><rect x="1" y="20.5" width="22" height="2" rx=".6"/>' },
  { key: 'ram', name: 'Clockwork Ram', rar: 1, kind: 'active', cd: [10, 7], s1: 'A brass ram charges out ahead of you, throwing enemies aside.', s2: 'Two rams that throw enemies much farther.',
    sym: '<path d="M8 9h8l2 5-2 7H8l-2-7z"/>' + S('<path d="M8 9.5c-4.5-1-6-5-3.2-6.6 2.2-1.2 4 .8 3.2 3M16 9.5c4.5-1 6-5 3.2-6.6-2.2-1.2-4 .8-3.2 3"/>') + '<circle cx="10" cy="14" r="1.2" fill="var(--c,#fff)"/><circle cx="14" cy="14" r="1.2" fill="var(--c,#fff)"/>' },
  { key: 'hook', name: 'Chain Hook', rar: 1, kind: 'active', cd: [8, 5], s1: 'A chain hook yanks the enemy you aim at into the air and slams it down on the enemies around it.', s2: 'Two hooks at a time, and the slam stuns.',
    sym: S('<path d="M14 3v10a4.5 4.5 0 0 1-9 0v-2"/><path d="M3 9.5l2 2 2-2"/>') + '<rect x="12.6" y="1.2" width="2.8" height="3.4" rx="1.2"/><circle cx="19" cy="18" r="2.2"/><circle cx="14.5" cy="21" r="1.6"/>' },
  { key: 'cloud', name: 'Storm Cloud', rar: 1, kind: 'passive', on: 'timer', cd: [3, 1.5], s1: 'A thundercloud follows you. Its lightning strikes an enemy near you.', s2: 'Each bolt jumps on to 2 more enemies.',
    sym: '<path d="M6.5 13a4 4 0 0 1-.4-8 5.4 5.4 0 0 1 10.3 1.3 3.4 3.4 0 0 1 .9 6.7z"/><path d="M12.6 12.5l-2.6 5h2.6l-1.6 4.8 4.6-6.4h-2.6l1.8-3.4z"/>' },
  { key: 'saws', name: 'Saw Ring', rar: 1, kind: 'active', cd: [14, 10], s1: 'Four saw blades spin around you for 6 seconds, cutting anything close.', s2: 'Six blades on a wider ring for 8 seconds, knocking enemies back.',
    sym: '<path d="M12 2l1.8 2.6 3-1 .3 3.1 3 .9-1.4 2.8 2.1 2.3-2.8 1.4.6 3.1-3.1-.1-1.2 2.9-2.3-2-2.5 1.9-1.1-2.9-3.1.3.5-3.1-2.8-1.3 2-2.4-1.5-2.7 3-1 .2-3.1 3.1.9z"/><circle cx="12" cy="12" r="2.4" fill="var(--c,#fff)"/>' },
  { key: 'totem', name: 'Healing Totem', rar: 1, kind: 'active', heal: true, cd: [30, 20], s1: 'Plant a totem that heals you 5% of your health every second while you stay near it, for 8 seconds.', s2: 'It heals 8% every second and slows enemies that come near it.',
    sym: '<rect x="10.5" y="9" width="3" height="13" rx=".8"/><path d="M5.5 2.5h13l-1.6 6.5H7.1z"/>' + C('<path d="M12 3.8v4M10 5.8h4"/>') + S('<path d="M3.5 14c1.3.7 2.6.7 3.9 0M16.6 14c1.3.7 2.6.7 3.9 0"/>') },
  { key: 'stone', name: 'Stone Skin', rar: 1, kind: 'active', heal: true, cd: [24, 16], s1: 'For 5 seconds you take 50% less damage.', s2: 'For 7 seconds you take 70% less damage.',
    sym: '<path d="M4 9l4-5h7l5 4 1.5 7L17 21H7l-4.5-5z"/>' + C('<path d="M9 7.5l2 4.2-2 3.2M15 9l-1.6 3.6 1.8 2.6"/>') },
  { key: 'chains', name: 'Wraith Chains', rar: 1, kind: 'active', cd: [14, 10], s1: 'Chains burst from the ground where you aim and hold up to 6 enemies for 2 seconds.', s2: 'A wider grab that holds up to 12 enemies for 3 seconds.',
    sym: S('<rect x="3" y="3.5" width="7" height="10" rx="3.5" transform="rotate(-35 6.5 8.5)"/><rect x="13.5" y="10.5" width="7" height="10" rx="3.5" transform="rotate(-35 17 15.5)"/><path d="M9 12l5 2.6"/>') },
  // ---------------------------------------------------------------- rare
  { key: 'orb', name: 'Frozen Orb', rar: 2, kind: 'active', cd: [12, 8], s1: 'An orb of ice drifts toward where you aim, firing shards at enemies around it, then bursts.', s2: 'The burst freezes enemies solid.',
    sym: '<circle cx="12" cy="12" r="5.5"/>' + S('<path d="M12 1.5v4M12 18.5v4M1.5 12h4M18.5 12h4M4.6 4.6l2.8 2.8M16.6 16.6l2.8 2.8M4.6 19.4l2.8-2.8M16.6 7.4l2.8-2.8"/>') },
  { key: 'inferno', name: 'Inferno Ring', rar: 2, kind: 'active', cd: [12, 8], s1: 'A ring of fire rolls out from you, burning everything it passes.', s2: 'Two rings that reach farther and leave the ground burning.',
    sym: S('<ellipse cx="12" cy="16" rx="10" ry="4.5"/>') + '<path d="M12 3c.3 2.6 3.2 3.6 3.2 7a3.2 3.2 0 0 1-6.4 0c0-1.5.6-2.6 1.6-3.6.1 1.3.6 1.9 1.2 2.2-.3-2.6.3-4.2.4-5.6z"/><path d="M4.5 9c.2 1.4 1.8 2 1.8 3.9a1.8 1.8 0 0 1-3.6 0c0-.9.6-1.7 1.8-3.9zM19.5 9c.2 1.4 1.8 2 1.8 3.9a1.8 1.8 0 0 1-3.6 0c0-.9.6-1.7 1.8-3.9z"/>' },
  { key: 'second', name: 'Second Wind', rar: 2, kind: 'passive', on: 'low', heal: true, cd: [60, 40], s1: 'When your health drops below 30%, you heal 40% of it at once.', s2: 'You heal 70% of it, and nothing can hurt you for 2 seconds.',
    sym: `<path d="${HEART}" opacity=".45"/>` + S('<path d="M12 18V6.5M8 10.5l4-4 4 4"/>') },
  { key: 'overcharge', name: 'Overcharge', rar: 2, kind: 'active', cd: [20, 14], s1: 'For 6 seconds your shots go through enemies and knock them down.', s2: 'For 9 seconds, and every shot explodes.',
    sym: S('<circle cx="12" cy="12" r="9.5"/>') + '<path d="M13.4 3.8l-6 9.4h4.4l-1.6 7 6.2-9.6h-4.4z"/>' },
  { key: 'timewarp', name: 'Time Warp', rar: 2, kind: 'active', cd: [24, 16], s1: 'For 6 seconds, enemies near you move at a third of their speed.', s2: 'For 9 seconds, and you fire 30% faster while it lasts.',
    sym: S('<path d="M5.5 2.5h13M5.5 21.5h13"/>') + '<path d="M7 4h10c0 4-3 5.6-3.6 8 .6 2.4 3.6 4 3.6 8H7c0-4 3-5.6 3.6-8C10 9.6 7 8 7 4z"/><path d="M9.6 18.6h4.8L12 15.2z" fill="var(--c,#fff)"/>' },
  { key: 'bell', name: 'Great Bell', rar: 2, kind: 'active', cd: [16, 11], s1: 'A bell rings above you. Its shockwave hurts and stuns everything near you.', s2: 'It rings twice, and the second wave reaches almost twice as far.',
    sym: '<path d="M12 2.5a6 6 0 0 1 6 6V14l2.5 3.5h-17L6 14V8.5a6 6 0 0 1 6-6z"/><circle cx="12" cy="20" r="2"/>' + S('<path d="M1.5 9.5c-.6 2.4 0 4.6 1.5 6.5M22.5 9.5c.6 2.4 0 4.6-1.5 6.5"/>') },
  // ---------------------------------------------------------------- epic
  { key: 'tornado', name: 'Tornado', rar: 3, kind: 'active', cd: [20, 14], s1: 'A tornado heads toward where you aim, sweeping enemies up and flinging them out.', s2: 'A bigger tornado that lasts longer.',
    sym: S('<path d="M2.5 4h19M4.5 8.5h15M7 13h10M9 17.5h6M11 21.5h2.4"/>') },
  { key: 'blackhole', name: 'Black Hole', rar: 3, kind: 'active', cd: [20, 14], s1: 'A black hole opens where you aim, pulls enemies in for 2 seconds, then bursts.', s2: 'A stronger pull for 3 seconds, and a burst twice as strong.',
    sym: S('<path d="M12 12a2 2 0 1 1 2-2c0 3-3.4 4.6-6 4-3.6-.8-4.6-5-3-8 2-3.8 7.4-4.8 11-2.2 4.4 3.2 4.6 10 .6 13.6-4.2 3.8-11 3.4-14.2-1"/>') },
  { key: 'orbital', name: 'Orbital Lance', rar: 3, kind: 'active', cd: [24, 16], s1: 'A beam of light comes down where you aim and follows your aim for 3 seconds.', s2: 'Twice as wide, for 5 seconds.',
    sym: '<path d="M9.5 1.5h5L13.6 17h-3.2z"/><ellipse cx="12" cy="19.5" rx="9" ry="2.8"/>' + S('<path d="M3.5 13l2.6 2M20.5 13l-2.6 2"/>') },
  { key: 'frenzy', name: 'Frenzy', rar: 3, kind: 'active', cd: [40, 28], s1: 'For 6 seconds you use no ammo, fire 60% faster, and your shots go through enemies.', s2: 'For 9 seconds, and every shot explodes.',
    sym: '<path d="M12 1.5l2.4 6.3 6.6-1.6-4.2 5.4 4.2 5.4-6.6-1.6L12 21.7l-2.4-6.3L3 17l4.2-5.4L3 6.2l6.6 1.6z"/><circle cx="12" cy="11.6" r="3" fill="var(--c,#fff)"/>' },
  // ---------------------------------------------------------------- legendary
  { key: 'meteors', name: 'Meteor Shower', rar: 4, kind: 'active', cd: [30, 20], s1: 'Meteors rain down around where you aim for 3 seconds.', s2: 'More meteors, bigger ones, and the ground keeps burning.',
    sym: '<circle cx="16" cy="16" r="5"/><path d="M12.4 12.4L3 3l.4 3.6L10.6 14zM13.4 11.6L7 2.5l3.6.6 4.6 7z" opacity=".75"/><circle cx="6.5" cy="17.5" r="2.4"/>' },
  { key: 'dragon', name: 'Brass Dragon', rar: 4, kind: 'passive', on: 'timer', cd: [5, 3], s1: 'A clockwork dragon circles you and breathes fire on enemies.', s2: 'Long, sweeping breaths, and the ground keeps burning.',
    sym: '<path d="M3 15c2.4-1 4-3.4 5-6.6L12 6l3 3.6 6.5-.6-4 3.2 2 4.6-5-2.6-4 4.8-1.4-4.4z"/><path d="M8 8.4L5 3l5.6 3.4z"/><circle cx="14.6" cy="9.6" r="1" fill="var(--c,#fff)"/>' },

  // ================================================================ class spells: only that class finds them
  // ---------------------------------------------------------------- gunslinger
  { key: 'quickhands', name: 'Quick Hands', rar: 0, cls: 'gunslinger', kind: 'passive', on: 'reload', cd: [10, 6], s1: 'When you start a reload, it finishes instantly.', s2: 'Your gun also fires 25% faster for 4 seconds after.',
    sym: '<path d="M9 2h7v6.5l-1.6 13h-3.8L9 8.5z"/>' + C('<path d="M11.2 5h2.6M11.2 8h2.6"/>') + S('<path d="M1.5 9h4.5M1 13h5M2 17h4"/>') },
  { key: 'fan', name: 'Fan the Hammer', rar: 1, cls: 'gunslinger', kind: 'active', cd: [8, 5], s1: 'Draw a golden revolver and fire a fast burst of shots, each at a different enemy in front of you.', s2: 'Fire 10 shots that hit harder.',
    sym: '<circle cx="7" cy="17" r="5.2"/><circle cx="7" cy="14.6" r="1.2" fill="var(--c,#fff)"/><circle cx="9.3" cy="17.9" r="1.2" fill="var(--c,#fff)"/><circle cx="4.7" cy="17.9" r="1.2" fill="var(--c,#fff)"/>' + S('<path d="M11.5 12.5l9-8M12.8 15.6l9.4-3M10.2 10.2l3.4-8"/>') },
  { key: 'ricochet', name: 'Ricochet Rounds', rar: 2, cls: 'gunslinger', kind: 'active', cd: [18, 12], s1: 'For a few seconds, your hits bounce to another enemy nearby.', s2: 'For 12 seconds, and each hit bounces on to 2 more enemies.',
    sym: S('<path d="M2.5 20L8.5 5l6 15 4.6-11.5" stroke-dasharray="2.6 2.4"/>') + '<rect x="18.3" y="2" width="3.6" height="6.4" rx="1.8" transform="rotate(22 20.1 5.2)"/>' },
  { key: 'highnoon', name: 'High Noon', rar: 3, cls: 'gunslinger', kind: 'active', cd: [30, 20], s1: 'Draw the golden revolver and mark the enemies you can see. A second later, you shoot every one of them for heavy damage.', s2: 'Up to 16 enemies, and each shot explodes.',
    sym: '<circle cx="12" cy="12" r="6"/>' + S('<path d="M12 1.5v2.5M12 20v2.5M1.5 12H4M20 12h2.5M4.6 4.6l1.8 1.8M17.6 17.6l1.8 1.8M4.6 19.4l1.8-1.8M17.6 6.4l1.8-1.8"/>') + C('<path d="M12 12V7.6"/>', 2.2) + '<circle cx="12" cy="12" r="1.3" fill="var(--c,#fff)"/>' },
  // ---------------------------------------------------------------- brawler
  { key: 'haymaker', name: 'Haymaker', rar: 0, cls: 'brawler', kind: 'active', cd: [6, 4], s1: 'Punch a shockwave forward that damages enemies in front of you and knocks them back.', s2: 'A wider, harder wave that stuns them.',
    sym: '<path d="M6 9.5a2 2 0 0 1 2-2h8.5a3.5 3.5 0 0 1 3.5 3.5v4a5 5 0 0 1-5 5h-4.5A4.5 4.5 0 0 1 6 15.5z"/>' + C('<path d="M9.6 7.6v4M12.8 7.6v4M16 7.8v3.8"/>', 1.4) + S('<path d="M1.5 10h2M1 13.5h2.6M1.5 17h2"/>') },
  { key: 'whirlwind', name: 'Whirlwind', rar: 1, cls: 'brawler', kind: 'active', cd: [10, 7], s1: 'Three saw blades circle around you and damage every enemy they touch. You can keep shooting.', s2: 'Longer, on a wider ring that pulls enemies in.',
    sym: '<path d="M12 2.5c4 0 7 2.4 7.8 5.6-2.4-1.8-5-2.2-7.8-1.4z"/><path d="M20.2 15.6c-2 3.4-5.6 4.8-8.8 3.9 2.8-1.2 4.4-3.2 5.2-6z"/><path d="M3.6 16.2C1.6 12.8 2.2 9 4.6 6.8c-.4 3 .6 5.4 2.6 7.4z"/><circle cx="12" cy="12" r="2.6"/>' },
  { key: 'battlecry', name: 'Battle Cry', rar: 2, cls: 'brawler', kind: 'active', heal: true, cd: [18, 12], s1: 'Stuns enemies near you. You also take less damage for 6 seconds.', s2: 'They are stunned for 2.5 seconds, and you take 60% less damage.',
    sym: '<path d="M3 8.5h4l5.5-5v17L7 15.5H3z"/>' + S('<path d="M15.5 8.5a5 5 0 0 1 0 7M18.4 5.5a9 9 0 0 1 0 13"/>') },
  { key: 'bloodrage', name: 'Bloodrage', rar: 3, cls: 'brawler', kind: 'active', cd: [30, 20], s1: 'Draw a katana for a few seconds. It deals very high damage, and each hit heals you.', s2: 'For 10 seconds, and three times as hard.',
    sym: '<path d="M12 2.5c3 4.6 6.5 8 6.5 12a6.5 6.5 0 0 1-13 0c0-4 3.5-7.4 6.5-12z"/>' + C('<path d="M9.4 12.4l1.6 5.2M12.6 11.4l1.6 5.2"/>') },
  // ---------------------------------------------------------------- engineer
  { key: 'orbital', name: 'Orbital Ray', rar: 3, cls: 'engineer', kind: 'active', cd: [45, 35], s1: 'Calls down a beam from the sky where you aim. It burns everything there, then explodes.', s2: 'A wider beam that burns for 3.2 seconds.',
    sym: S('<path d="M12 2v13"/><path d="M9.5 2v9M14.5 2v9" opacity=".55"/>') + '<ellipse cx="12" cy="18.5" rx="7.5" ry="2.6" fill="none" stroke="var(--c,#fff)" stroke-width="1.6"/><circle cx="12" cy="18.5" r="1.5" fill="var(--c,#fff)"/>' },
  { key: 'hornets', name: 'Hornet Swarm', rar: 0, cls: 'engineer', kind: 'active', cd: [8, 5], s1: 'Release 5 hornet drones that hunt down enemies and sting them.', s2: '8 drones whose stings burst on impact.',
    sym: '<ellipse cx="12" cy="13" rx="5" ry="3.6"/><circle cx="12" cy="13" r="1.4" fill="var(--c,#fff)"/>' + S('<path d="M3 7h7M14 7h7M6.5 7v3.5M17.5 7v3.5M12 16.6V20"/>') },
  { key: 'mines', name: 'Mine Field', rar: 1, cls: 'engineer', kind: 'active', cd: [12, 8], s1: 'Drops 5 mines around you. They explode when enemies come near.', s2: '7 mines with bigger blasts.',
    sym: '<path d="M4 17a8 6 0 0 1 16 0z"/><rect x="3" y="17" width="18" height="3" rx="1"/><circle cx="12" cy="9.2" r="1.6" fill="var(--c,#fff)"/>' + S('<path d="M12 3.5v2M6.8 6.5l1.2 1.4M17.2 6.5L16 7.9"/>') },
  { key: 'repair', name: 'Repair Drone', rar: 2, cls: 'engineer', kind: 'active', heal: true, cd: [26, 18], s1: 'A drone follows you and heals you over time.', s2: 'For 10 seconds, and it zaps enemies near you.',
    sym: '<path d="M14.5 2.5a5 5 0 0 0-4.6 6.8L2.8 16.4a2 2 0 0 0 2.8 2.8l7.1-7.1a5 5 0 0 0 6.8-4.6l-3 3-3-.5-.5-3z"/>' + S('<path d="M18.5 14.5v7M15 18h7"/>') },
  { key: 'tesla', name: 'Tesla Coil', rar: 3, cls: 'engineer', kind: 'active', cd: [22, 15], s1: 'A mechanical arm comes out of your back and zaps up to 3 nearby enemies at a time.', s2: 'For 12 seconds, zapping 5 enemies every second.',
    sym: '<circle cx="12" cy="4.5" r="3"/><path d="M9.5 8h5v10h-5z"/><path d="M6 18h12l1 3.5H5z"/>' + S('<path d="M8.5 10.5h7M8.5 13.5h7M3 3.5l2 1.5-1.5 1.5L5.5 8M21 3.5l-2 1.5 1.5 1.5L18.5 8"/>') },
  // ---------------------------------------------------------------- sniper
  { key: 'grapple', name: 'Grappling Hook', rar: 0, cls: 'sniper', kind: 'active', cd: [1, 1], s1: 'Fire a hook where you aim and fly to it. Press again to let go with a jump.', s2: 'The hook is ready again much sooner.',
    sym: S('<path d="M4 20L14 10"/><path d="M11 5a5 5 0 1 1 8 6"/><path d="M14 10l3-3"/>') },
  { key: 'rift', name: 'Vortex Rift', rar: 3, cls: 'sniper', kind: 'active', cd: [20, 14], s1: 'Opens a rift where you aim. It pulls enemies into a line in front of you and holds them there.', s2: 'Up to 8 enemies for 4 seconds, and it hurts them more as it shuts.',
    sym: S('<path d="M3 20L7 9l3 6 2-11 2 11 3-6 4 11"/>') + '<path d="M4 21h16" stroke="var(--c,#fff)" stroke-width="1.6"/>' },
  { key: 'chopper', name: 'Chopper Gunner', rar: 3, cls: 'sniper', kind: 'active', cd: [120, 120], s1: 'Shoot from a helicopter for a few seconds. Hold fire to shoot. Nothing can hurt you during it.', s2: 'Its rounds burst wider.',
    sym: S('<path d="M2 6h16M10 6v3"/><path d="M5 9h9a4 4 0 0 1 4 4v1H9l-4-3z"/><path d="M5 11H2M8 18h9M10 14v4M15 14v4"/>') },
  { key: 'snare', name: 'Snare Trap', rar: 0, cls: 'sniper', kind: 'active', cd: [10, 7], s1: 'Throw a trap where you aim. It holds the first 3 enemies that step in for 3 seconds.', s2: 'It holds up to 6 enemies for 4 seconds, and hurts them.',
    sym: S('<path d="M3.5 16a8.5 8.5 0 0 1 17 0"/>') + '<rect x="2" y="15.5" width="20" height="3.2" rx="1"/><path d="M6.2 13.4l.6-3.4 2 2.6zM11 10.6l1-3.4 1 3.4zM15.2 12.6l2-2.6.6 3.4z"/>' },
  { key: 'rail', name: 'Rail Shot', rar: 1, cls: 'sniper', kind: 'active', cd: [8, 5], s1: 'Fire a rail shot that goes through every enemy in a line.', s2: 'Twice the damage, and it blows up where it stops.',
    sym: S('<path d="M1.5 12h18"/>') + '<ellipse cx="6.5" cy="12" rx="1.7" ry="4.6"/><ellipse cx="11.5" cy="12" rx="1.7" ry="4.6"/><ellipse cx="16.5" cy="12" rx="1.7" ry="4.6"/><path d="M23 12l-4.4-2.8v5.6z"/>' },
  { key: 'owl', name: 'Clockwork Owl', rar: 2, cls: 'sniper', kind: 'passive', on: 'timer', cd: [3, 2], s1: 'A mechanical owl flies with you. It dives at enemies and damages everything around them.', s2: 'Two owls, and their dives knock enemies down.',
    sym: '<path d="M4 3l3.4 3.4h9.2L20 3v10a8 8 0 0 1-16 0z"/><circle cx="8.6" cy="11" r="2.6" fill="var(--c,#fff)"/><circle cx="15.4" cy="11" r="2.6" fill="var(--c,#fff)"/><path d="M12 13.5l-1.5 2.5h3z" fill="var(--c,#fff)"/>' },
  { key: 'eagle', name: 'Eagle Eye', rar: 3, cls: 'sniper', kind: 'active', cd: [24, 16], s1: 'For 6 seconds every shot is a critical hit.', s2: 'For 9 seconds, and your shots go through 2 more enemies.',
    sym: '<path d="M1.5 12S5.5 5 12 5s10.5 7 10.5 7-4 7-10.5 7S1.5 12 1.5 12z"/><circle cx="12" cy="12" r="3.8" fill="var(--c,#fff)"/><circle cx="12" cy="12" r="1.6"/>' },
  // ---------------------------------------------------------------- bomber
  { key: 'cluster', name: 'Cluster Payload', rar: 0, cls: 'bomber', kind: 'passive', on: 'grenade', cd: [4, 3], s1: 'When one of your grenades explodes, it drops 3 smaller bombs.', s2: 'Four bigger bomblets, and each one splits again.',
    sym: '<circle cx="9" cy="13" r="6"/><rect x="7.6" y="4.6" width="2.8" height="3" rx=".6"/><circle cx="18.5" cy="6.5" r="2.4"/><circle cx="19.5" cy="13.5" r="2"/><circle cx="16.5" cy="19.5" r="2.2"/>' },
  { key: 'napalm', name: 'Napalm', rar: 1, cls: 'bomber', kind: 'active', cd: [10, 7], s1: 'Throw a firebomb that covers the ground in fire.', s2: 'A wider flood that burns twice as hot.',
    sym: '<path d="M9.5 9h5v2l2 2.5V21a1 1 0 0 1-1 1h-7a1 1 0 0 1-1-1v-7.5l2-2.5z"/><path d="M12 1.5c.4 2 2.2 2.8 2.2 4.6a2.2 2.2 0 0 1-4.4 0c0-1 .5-1.8 1.2-2.6.1.8.4 1.2.8 1.4-.2-1.4 0-2.4.2-3.4z"/>' + C('<path d="M8.6 16h6.8"/>') },
  { key: 'mortar', name: 'Mortar Barrage', rar: 2, cls: 'bomber', kind: 'active', cd: [14, 9], s1: 'Fires 5 mortar shells at the area where you aim.', s2: 'Seven shells with bigger blasts.',
    sym: '<path d="M4 21l4.2-10 4 1.8L9.6 22z"/>' + S('<path d="M9 9c2.6-6 9-7.2 12-2" stroke-dasharray="2.4 2.4"/>') + '<circle cx="20.5" cy="10.5" r="2.2"/>' },
  { key: 'carpet', name: 'Carpet Bomb', rar: 3, cls: 'bomber', kind: 'active', cd: [22, 15], s1: 'An airship flies over in the direction you aim and drops a line of bombs.', s2: 'Two airships side by side.',
    sym: '<ellipse cx="11" cy="8" rx="9" ry="4.6"/><path d="M19 8l3.5-3v6z"/><rect x="8" y="13.2" width="6" height="3" rx="1"/>' + S('<path d="M9 12.4l-.6.8M13 12.4l.6.8M11 18.5v1.5"/>') + '<circle cx="11" cy="21.6" r="1.4"/>' },
  // ================================================================ the Gunner's own (NOTES 115): on keys 1 to 4, opened by class level
  { key: 'unload', name: 'Unload', rar: 0, cls: 'gunner', kind: 'active', cd: [20, 20], s1: 'For a few seconds, your gun fires faster and uses no ammo.', s2: '',
    sym: S('<path d="M3 12h11M3 8h8M3 16h8"/><path d="M14 7l7 5-7 5z"/>') },
  { key: 'sentry', name: 'Sentry', rar: 1, cls: 'gunner', kind: 'active', cd: [60, 60], s1: 'Places a turret where you aim. It shoots the nearest enemy. Spell damage makes it stronger.', s2: '',
    sym: S('<path d="M12 13v7M8 21l4-1 4 1M7 13h10l-1-4H8z"/><path d="M15 10h6"/>') },
  { key: 'imbue', name: 'Imbue', rar: 2, cls: 'gunner', kind: 'active', cd: [45, 45], s1: 'For a few seconds, your guns get a random element (fire, frost, blood or shock) and deal more damage. Spell damage makes it stronger.', s2: '',
    sym: S('<rect x="8" y="3" width="8" height="18" rx="2"/><path d="M12 7v4M12 14v3M10 9h4"/>') },
  { key: 'dualwield', name: 'Dual Wield', rar: 4, cls: 'gunner', kind: 'active', cd: [150, 150], s1: 'Ultimate. Hold a gun in each hand. Left click fires the left gun, right click fires the right gun.', s2: '',
    sym: S('<path d="M3 9h8v3H7l-1 5H4zM21 9h-8v3h4l1 5h2z"/>') },
  // ================================================================ the Mage's own: on keys 1 to 4, opened by class level
  { key: 'm_fireball', name: 'Fireball', rar: 0, cls: 'mage', kind: 'active', hex: '#ff8a3a', cd: [5, 5], s1: 'Throw a fireball that bursts where it lands and sets enemies on fire.', s2: '',
    sym: '<circle cx="15" cy="9" r="6"/>' + S('<path d="M10.6 13.4L3 21M7.6 10.2L2.5 13M13.8 15.4l-2.6 6"/>') },
  { key: 'bubble', name: 'Arcane Bubble', rar: 1, cls: 'mage', kind: 'active', hex: '#b98cff', cd: [15, 15], s1: 'A bubble protects you for a few seconds. Nothing can hurt you, and enemies that touch it take damage.', s2: '',
    sym: S('<circle cx="12" cy="12" r="9.5"/>') + '<circle cx="12" cy="13.5" r="3.4"/><path d="M7.4 8.2a6 6 0 0 1 4-2.6" fill="none" stroke="var(--c,#fff)" stroke-width="2" stroke-linecap="round"/>' },
  { key: 'storm', name: 'Lightning Storm', rar: 2, cls: 'mage', kind: 'active', hex: '#8fc8ff', cd: [25, 25], s1: 'Creates a storm where you aim that strikes enemies with lightning. An enemy hit 3 times is stunned.', s2: '',
    sym: '<path d="M5.5 11a4 4 0 0 1-.3-8 5.4 5.4 0 0 1 10.3 1.3 3.4 3.4 0 0 1 .9 6.7z"/><path d="M8 12.5l-2 4.2h2.2L7 21.5l4-5.6H8.8l1.4-3.4zM15 12.5l-2 4.2h2.2L14 21.5l4-5.6h-2.2l1.4-3.4z"/>' },
  { key: 'wildmagic', name: 'Wild Magic', rar: 4, cls: 'mage', kind: 'active', hex: '#ff7ad8', cd: [90, 90], s1: 'Ultimate. Fly up and fire exploding missiles of every element from both hands. It ends with one huge blast where you aim.', s2: '',
    sym: '<circle cx="5" cy="6" r="2.6"/><circle cx="19" cy="6" r="2.6"/><circle cx="12" cy="3.6" r="2"/>' + S('<path d="M6.5 21c0-4 1.5-7 5.5-7s5.5 3 5.5 7M12 14v-4M7 8.6l3 3M17 8.6l-3 3"/>') },
];
export const SPELL = Object.fromEntries(SPELLS.map((sp, i) => [sp.key, Object.assign(sp, { i })]));

// the medallion's drawing: the symbol in dark ink
export const spellSvg = (sp, ink = '#17120f') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" style="color:${ink};--c:${spellHex(sp)}">${sp.sym}</svg>`;
// the Gunner's spells, by slot, and the class level each opens at
// (NOTES 437) Imbue: how long it lasts; how often a hit sets its element off (before the gun's fire rate is counted), how much harder elements hit, what every hit gains, what a chilled enemy adds to
// your crits; for the two other versions, the burst and the extra damage as shares of the hit
export const IMBUE = { T: 10, more: 5, chance: 0.3, dmg: 0.2, hit: 0.2, crit: 0.12, burst: 0.3, needle: 0.15, arc: 0.3 };
export const CLASS_SPELLS = { gunner: [['unload', 1], ['sentry', 3], ['imbue', 5], ['dualwield', 8]], mage: [['m_fireball', 1], ['bubble', 3], ['storm', 5], ['wildmagic', 8]],
  // (NOTES 215) the five older classes, each with the four spells that were written for it
  gunslinger: [['fan', 1], ['ricochet', 3], ['quickhands', 5], ['highnoon', 8]], brawler: [['haymaker', 1], ['whirlwind', 3], ['battlecry', 5], ['bloodrage', 8]],
  engineer: [['tesla', 1], ['mines', 3], ['repair', 5], ['orbital', 8]], sniper: [['grapple', 1], ['rift', 3], ['owl', 5], ['chopper', 8]], bomber: [['napalm', 1], ['cluster', 3], ['mortar', 5], ['carpet', 8]] };
for (const c in CLASS_SPELLS) CLASS_SPELLS[c].forEach(([k], i) => { SPELL[k].cd = [COOL[c][i + 1], COOL[c][i + 1]]; });   // (NOTES 589) cooldowns.js has them all
export const spellCd = (sp, n) => sp.cd[Math.max(0, Math.min(1, (n | 0) - 1))];
export const cdText = (s) => (s % 1 ? s.toFixed(1) : String(s)) + 's';

// how likely each rarity is on a card, by the room the chest stands in (1..5): rarer ones show up a little more later on
export const SPELL_ODDS = [[62, 30, 8, 0, 0], [50, 32, 14, 4, 0], [40, 32, 18, 8, 2], [32, 31, 21, 11, 5], [25, 30, 23, 14, 8]];

// Three cards for a chest. `have` is the spells in your slots and their stage. When one of them is at its first stage,
// one card is always the chance to bring one of them to full power; the others are spells you don't have, each of a
// rarity rolled from the room's odds (if none of that rarity is left, the nearest rarity that has some). Your class's
// own spells count twice in the draw, so you meet them. A spell at full power never shows up again.
export function chestSpells(have, cls, room, rnd = Math.random) {
  const odds = SPELL_ODDS[Math.max(0, Math.min(SPELL_ODDS.length - 1, (room | 0) - 1))];
  const pool = SPELLS.filter((sp) => !sp.cls || sp.cls === cls), out = [];
  const up = pool.filter((sp) => have[sp.key] === 1);
  if (up.length) out.push({ key: up[Math.floor(rnd() * up.length)].key, up: true });
  const fresh = (r) => { const L = []; for (const sp of pool) if (sp.rar === r && !have[sp.key] && !out.some((o) => o.key === sp.key)) { L.push(sp); if (sp.cls) L.push(sp); } return L; };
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
