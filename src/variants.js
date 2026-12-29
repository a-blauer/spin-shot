// Ability variants and alterations (NOTES 155): what Old Hobnail teaches now, in place of stat talents. Each of a
// class's five abilities (Q and the spells on 1 to 4) has
//   two variants: another way the ability works. Learn either or both; one is fitted at a time, or none (standard)
//   two alterations: an addition to the ability that is always on once learned, whichever form it takes
// Learning costs class points; unlearning gives them back. What each one does is in spellrun.js / player.js (they ask
// Player.vari(slot) and Player.alt(id)); this file is the names, words, costs and pictures.
//   slot: { key ('q', '1'..'4'), name, spell (spells.js key, or null for Q), at (class level it opens),
//           vars: [{ id, name, text, sym }], alts: [{ id, name, text, sym }] }
export const VAR_COST = 30, ALT_COST = 20;

// a 24x24 drawing in one ink, like the spell medallions
const S = (d) => `<g fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${d}</g>`;

export const VARIANTS = {
  gunner: [
    { key: 'q', name: 'Concussive Blast', spell: null, at: 1, sym: S('<path d="M2.5 12h5M11 8c2 2.3 2 5.7 0 8M14.6 5.4c3.6 3.8 3.6 9.4 0 13.2M18.2 2.8c5.2 5.4 5.2 13 0 18.4"/>'), base: 'Damages enemies in front of you and knocks them back.',
      vars: [
        { id: 'cpalm', name: 'Point Blank', text: 'Short range, but it deals double damage and stuns enemies for 1 second.', sym: S('<path d="M3 12h7M10 7v10"/><path d="M13 9l8-3M13 12h9M13 15l8 3"/>') },
        { id: 'repulse', name: 'Repulsor', text: 'Hits all around you and slows enemies for 2 seconds. Deals 20% less damage.', sym: S('<circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="8"/><path d="M12 1v2M12 21v2M1 12h2M21 12h2"/>') },
      ],
      alts: [
        { id: 'shrap', name: 'Shrapnel', text: 'Also fires 6 shards that go through enemies.', sym: '<path d="M4 6l7 3-7 2zM4 13l7 1-7 3zM13 5l8 4-8 1zM13 15l8 1-8 4z"/>' },
        { id: 'kick', name: 'Kick Reload', text: 'Also refills your magazine.', sym: '<rect x="8" y="3" width="8" height="12" rx="1.5"/>' + S('<path d="M12 17v5M9 20l3 3 3-3"/>') },
      ] },
    { key: '1', name: 'Unload', spell: 'unload', at: 1,
      vars: [
        { id: 'bstorm', name: 'Bullet Storm', text: 'Each shot fires 3 bullets in a spread. Each bullet deals half damage, and you don’t fire faster.', sym: S('<path d="M3 12h9M3 7l9 3M3 17l9-3"/>') + '<path d="M14 9l7 3-7 3z"/>' },
        { id: 'steady', name: 'Steady Hands', text: 'Your shots are perfectly accurate and deal more damage, but you don’t fire faster. Lasts 33% longer.', sym: S('<circle cx="12" cy="12" r="8"/><path d="M12 2v5M12 17v5M2 12h5M17 12h5"/>') + '<circle cx="12" cy="12" r="2"/>' },
      ],
      alts: [
        { id: 'hotbrass', name: 'Hot Brass', text: 'Your shots also set enemies on fire.', sym: '<rect x="9" y="8" width="6" height="13" rx="1.5"/><path d="M12 1c.5 2.5 3 3 3 5.5a3 3 0 0 1-6 0c0-1.5 1-2.5 3-5.5z"/>' },
        { id: 'topoff', name: 'Full Magazine', text: 'Your magazine is full when it ends.', sym: '<rect x="7" y="4" width="10" height="16" rx="2"/>' + S('<path d="M10 9h4M10 12h4M10 15h4"/>') },
      ] },
    { key: '2', name: 'Sentry', spell: 'sentry', at: 3,
      vars: [
        { id: 'twin', name: 'Twin Sentries', text: '2 smaller sentries. Each one deals 40% less damage and lasts 25% less.', sym: S('<path d="M6 13v7M18 13v7M3 13h6l-1-4H4zM15 13h6l-1-4h-4z"/>') },
        { id: 'mortar', name: 'Mortar Sentry', text: 'A mortar that fires explosive shells at the biggest group of enemies.', sym: S('<path d="M5 21l4-8M19 21l-4-8M9 13l3-9 3 9z"/>') + '<circle cx="18" cy="4" r="2"/>' },
      ],
      alts: [
        { id: 'shockS', name: 'Tesla Coil', text: 'The sentry also zaps the nearest enemy every second.', sym: S('<path d="M12 3l-3 7h5l-3 7"/><path d="M6 21h12"/>') },
        { id: 'salvage', name: 'Scrap Charge', text: 'The sentry explodes when its time runs out.', sym: '<circle cx="11" cy="14" r="6"/>' + S('<path d="M15 8l3-4M17 2l2 2"/>') },
      ] },
    { key: '3', name: 'Imbue', spell: 'imbue', at: 5,
      vars: [
        { id: 'boomI', name: 'Blasting Rounds', text: 'No element. Instead, your shots explode and damage nearby enemies.', sym: '<rect x="9" y="12" width="6" height="10" rx="1.5"/>' + S('<path d="M12 2v4M5 4l2.5 3M19 4l-2.5 3M3 10h3M18 10h3"/>') },
        { id: 'pierceI', name: 'Needle Rounds', text: 'No element. Instead, your shots go through 3 more enemies and deal more damage.', sym: S('<path d="M2 12h20M18 8l4 4-4 4"/>') + '<circle cx="8" cy="12" r="2.6"/><circle cx="14" cy="12" r="2.6"/>' },
      ],
      alts: [
        { id: 'lasting', name: 'Lasting Charge', text: 'Lasts 5 seconds longer.', sym: '<rect x="4" y="5" width="7" height="14" rx="1.5"/><rect x="13" y="9" width="7" height="10" rx="1.5" opacity=".55"/>' },
        { id: 'arcI', name: 'Arcing Rounds', text: 'Each hit also jumps to 1 more enemy for part of the damage.', sym: '<circle cx="5" cy="17" r="2.5"/><circle cx="19" cy="7" r="2.5"/>' + S('<path d="M7 15l3-4 2 2 3-4"/>') },
      ] },
    { key: '4', name: 'Dual Wield', spell: 'dualwield', at: 8,
      vars: [
        { id: 'kata', name: 'Crossfire', text: 'The left gun fires on its own at the nearest enemy you aren’t aiming at.', sym: S('<path d="M3 3l18 18M21 3L3 21"/>') + '<circle cx="12" cy="12" r="3"/>' },
        { id: 'bottomless', name: 'Bottomless', text: 'Both guns use no ammo and fire 20% faster, but it lasts 33% less.', sym: S('<path d="M5 12c0-4 3-6 7-6s7 2 7 6-3 6-7 6-7-2-7-6z"/><path d="M9 12a3 3 0 0 0 6 0 3 3 0 0 0-6 0"/>') },
      ],
      alts: [
        { id: 'ricoD', name: 'Carom', text: 'Bullets from the left gun bounce to 1 more enemy.', sym: S('<path d="M2 20l7-14 6 12 7-10" stroke-dasharray="2.6 2.2"/>') },
        { id: 'nerves', name: 'Steel Nerves', text: 'You take 25% less damage while it’s active.', sym: '<path d="M12 2l8 3v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5z"/>' },
      ] },
  ],
  mage: [
    { key: 'q', name: 'Warping Blast', spell: null, at: 1, sym: S('<path d="M2.5 12h2M7.5 9.5c1.5 1.4 1.5 3.6 0 5M11 6.5c-1.6 3 2.6 5 0 11M15.4 4c-2.4 4.4 3.6 8.6 0 16M20 2c-3 5.6 4 11.4 0 20"/>'), base: 'Damages enemies in front of you and knocks them back.',
      vars: [
        { id: 'implode', name: 'Implosion', text: 'Pulls enemies together and stuns them for 1 second instead of knocking them back.', sym: S('<path d="M3 4l6 6M21 4l-6 6M3 20l6-6M21 20l-6-6"/>') + '<circle cx="12" cy="12" r="3"/>' },
        { id: 'blink', name: 'Blink Blast', text: 'Teleports you a short distance forward. The blast hits all around you where you land.', sym: S('<path d="M3 12h10M10 8l4 4-4 4"/><circle cx="18.5" cy="12" r="3.5"/>') },
      ],
      alts: [
        { id: 'echo', name: 'Rift Echo', text: 'A second blast at half strength follows right after the first.', sym: S('<path d="M5 6c3 3 3 9 0 12M10 4c4 4 4 12 0 16M15 6c3 3 3 9 0 12"/>') },
        { id: 'warped', name: 'Unmoored', text: 'Enemies it hits take 30% more spell damage for 3 seconds.', sym: S('<path d="M4 12c2-4 4-4 6 0s4 4 6 0 4-4 4-4"/>') + '<circle cx="12" cy="19" r="2"/>' },
      ] },
    { key: '1', name: 'Fireball', spell: 'm_fireball', at: 1,
      vars: [
        { id: 'volley', name: 'Fire Volley', text: 'Throws 3 smaller fireballs. Each one has a smaller explosion and deals less damage.', sym: '<circle cx="5" cy="8" r="3"/><circle cx="12" cy="5" r="3"/><circle cx="19" cy="8" r="3"/>' + S('<path d="M5 12v8M12 9v11M19 12v8"/>') },
        { id: 'comet', name: 'Rolling Comet', text: 'A huge fireball that rolls slowly along the ground, burns everything in its path, and ends in a much bigger explosion.', sym: '<circle cx="14" cy="13" r="7"/>' + S('<path d="M7 13H2M8 9H3M8 17H3"/><path d="M1 21h22"/>') },
      ],
      alts: [
        { id: 'pyre', name: 'Living Flame', text: 'The explosion leaves the ground burning for 4 seconds.', sym: S('<path d="M2 21h20"/>') + '<path d="M7 20c-2-3 1-5 1-8 2 2 2 4 1 8zM13 20c-3-4 1-7 1-11 3 3 3 7 1 11zM18 20c-2-2 0-4 1-6 1 2 1 4 0 6z"/>' },
        { id: 'cinders', name: 'Cinders', text: 'The explosion throws out 5 small fireballs that bounce once and explode.', sym: '<circle cx="12" cy="14" r="4"/><circle cx="4" cy="6" r="2"/><circle cx="20" cy="6" r="2"/><circle cx="3" cy="16" r="1.8"/><circle cx="21" cy="16" r="1.8"/><circle cx="12" cy="4" r="1.8"/>' },
      ] },
    { key: '2', name: 'Arcane Bubble', spell: 'bubble', at: 3,
      vars: [
        { id: 'mirror', name: 'Mirror Skin', text: 'The bubble also sends the damage it blocks back at the attacker, but it lasts 30% less.', sym: S('<circle cx="12" cy="12" r="9"/><path d="M8 8l8 8M14 6l4 4"/>') },
        { id: 'sanct', name: 'Sanctuary', text: 'A bigger dome that stays where you cast it. Nothing can hurt you inside it, and enemies inside move at half speed.', sym: S('<path d="M2 20a10 10 0 0 1 20 0z"/><path d="M1 20h22"/>') + '<circle cx="12" cy="16" r="2"/>' },
      ],
      alts: [
        { id: 'burst', name: 'Breaking Point', text: 'The bubble explodes when it ends, damaging enemies near you and knocking them back.', sym: S('<circle cx="12" cy="12" r="4"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4M5 5l3 3M16 16l3 3M5 19l3-3M16 8l3-3"/>') },
        { id: 'feed', name: 'Absorb', text: 'Each hit the bubble blocks gives you some shield, which also raises your spell damage.', sym: S('<circle cx="12" cy="12" r="9"/>') + '<path d="M12 6l5 2v4c0 3-2 5-5 6-3-1-5-3-5-6V8z"/>' },
      ] },
    { key: '3', name: 'Lightning Storm', spell: 'storm', at: 5,
      vars: [
        { id: 'ball', name: 'Ball Lightning', text: 'A ball of lightning follows your aim and hits up to 2 nearby enemies at a time.', sym: '<circle cx="12" cy="12" r="5"/>' + S('<path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2"/>') },
        { id: 'field', name: 'Static Field', text: 'The storm follows you around. It covers a smaller area but strikes faster.', sym: '<path d="M6 9a3.5 3.5 0 0 1-.3-7 4.7 4.7 0 0 1 9 1.2 3 3 0 0 1 .8 5.8z"/><circle cx="12" cy="17" r="3"/>' + S('<path d="M12 10v3M7 21h10"/>') },
      ],
      alts: [
        { id: 'chainS', name: 'Forked Strikes', text: 'Each strike also hits 1 more enemy nearby.', sym: S('<path d="M12 2l-3 8h4l-2 6M11 16l-5 6M11 16l6 6"/>') },
        { id: 'clap', name: 'Thunderclap', text: 'When the storm stuns an enemy, it also damages the enemies around it and knocks them back.', sym: S('<path d="M12 3l-2 6h4l-2 6"/><path d="M3 18c3-2 6-2 9 0s6 2 9 0"/>') },
      ] },
    { key: '4', name: 'Wild Magic', spell: 'wildmagic', at: 8,
      vars: [
        { id: 'focus', name: 'Focused Magic', text: 'All missiles use one random element and deal 25% more damage.', sym: '<circle cx="12" cy="12" r="4"/>' + S('<path d="M12 3v5M12 16v5M3 12h5M16 12h5"/>') },
        { id: 'prism', name: 'Prism Beams', text: 'Instead of missiles, fire two steady beams that meet where you aim.', sym: S('<path d="M3 20L12 8M21 20L12 8"/>') + '<circle cx="12" cy="6" r="3"/>' },
      ],
      alts: [
        { id: 'high', name: 'Higher Ground', text: 'You rise twice as high, and your missile explosions are 60% larger.', sym: S('<path d="M12 21V6M7 11l5-5 5 5M4 21h16"/>') },
        { id: 'feast', name: 'Feeding Frenzy', text: 'Each kill adds 0.25 seconds, up to 3 seconds.', sym: S('<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/>') },
      ] },
  ],

  // (NOTES 302) the five older classes, like the Gunner and the Mage: F (their own ability) and the four spells, each with two
  // ways to work and two additions. The F variants are the ones the old Training Yard taught (player.js reads them as cv).
  gunslinger: [
    { key: 'q', name: 'Gilded Strike', spell: null, at: 1, sym: '<path d="M12 1.5l2.4 7.1L22 11l-7.6 2.4L12 21l-2.4-7.6L2 11l7.6-2.4z"/>' + S('<path d="M4 3.5l1.8 1.8M20 3.5l-1.8 1.8M4 20l1.8-1.8M20 20l-1.8-1.8"/>'), base: 'Stuns enemies in front of you for 1 second and marks them for 4 seconds. Marked enemies take more damage from you.',   // (NOTES 307) in place of Deadeye
      vars: [
        { id: 'gsLine', name: 'Gilded Lance', text: 'A narrow strike with twice the range and 30% more damage.', sym: S('<path d="M3 21L21 3M14 3h7v7"/>') },
        { id: 'gsRing', name: 'Gilded Ring', text: 'Hits all around you, but deals 20% less damage.', sym: S('<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M12 1v3M12 20v3M1 12h3M20 12h3"/>') },
      ],
      alts: [
        { id: 'gsBrand', name: 'Branding', text: 'Marks last 8 seconds instead of 4, and marked enemies take even more damage.', sym: S('<path d="M6 6l12 12M18 6L6 18"/><circle cx="12" cy="12" r="9"/>') },
        { id: 'gsLoad', name: 'Reload Charm', text: 'Also refills your magazine.', sym: '<rect x="8" y="3" width="8" height="16" rx="2"/>' },
      ] },
    { key: '1', name: 'Fan the Hammer', spell: 'fan', at: 1,
      vars: [
        { id: 'fanBoom', name: 'Powder Rounds', text: 'Shots explode when they hit, but deal 20% less damage.', sym: S('<path d="M12 3v4M5 6l3 3M19 6l-3 3M3 13h4M17 13h4"/>') + '<circle cx="12" cy="15" r="5"/>' },
        { id: 'fanFocus', name: 'Six for One', text: 'Every shot hits the enemy you’re aiming at and deals 40% more damage.', sym: S('<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/>') },
      ],
      alts: [
        { id: 'fanLoad', name: 'Speed Loader', text: 'Your magazine is full when it ends.', sym: S('<circle cx="12" cy="12" r="8"/><circle cx="12" cy="8" r="1.5"/><circle cx="8" cy="14" r="1.5"/><circle cx="16" cy="14" r="1.5"/>') },
        { id: 'fanHobble', name: 'Hobble', text: 'Shots slow enemies by 40% for 2 seconds.', sym: S('<path d="M4 18l6-6 4 4 6-6"/><path d="M16 10h4v4"/>') },
      ] },
    { key: '2', name: 'Ricochet Rounds', spell: 'ricochet', at: 3,
      vars: [
        { id: 'ricWide', name: 'Scattershot', text: 'Each hit bounces to 2 more enemies, but bounces deal half as much damage.', sym: S('<path d="M3 12h7M10 12l8-6M10 12l8 6M10 12h11"/>') },
        { id: 'ricLong', name: 'Long Bounce', text: 'Lasts twice as long and bounces twice as far, but bounces deal 35% less damage.', sym: S('<path d="M2 18c4-10 8-10 10 0s6 10 10 0"/>') },
      ],
      alts: [
        { id: 'ricFire', name: 'Hot Lead', text: 'Bounces set enemies on fire.', sym: '<path d="M12 2c1 4 6 5 6 10a6 6 0 0 1-12 0c0-3 2-5 6-10z"/>' },
        { id: 'ricSlow', name: 'Tumble', text: 'Bounces slow enemies by 30% for 2 seconds.', sym: S('<path d="M5 19l14-14M8 5h11v11"/>') },
      ] },
    { key: '3', name: 'Quick Hands', spell: 'quickhands', at: 5,
      vars: [
        { id: 'qhShot', name: 'Snap Shot', text: 'The instant reload also fires a free shot at the nearest enemy, but the cooldown is 50% longer.', sym: S('<path d="M3 12h12"/><path d="M15 8l5 4-5 4"/>') },
        { id: 'qhFast', name: 'Hair Trigger', text: 'The reload isn’t instant. Instead, you fire 40% faster for 4 seconds after it.', sym: S('<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>') },
      ],
      alts: [
        { id: 'qhCd', name: 'Practiced Hands', text: '30% shorter cooldown.', sym: S('<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/>') },
        { id: 'qhStep', name: 'Quick Step', text: 'You move 20% faster for 3 seconds after it.', sym: S('<path d="M4 18h6l3-6 3 3h4M13 5a2 2 0 1 0 0 .1"/>') },
      ] },
    { key: '4', name: 'High Noon', spell: 'highnoon', at: 8,
      vars: [
        { id: 'hnDraw', name: 'Quick Draw', text: 'You shoot after 0.3 seconds instead of 1, but at half as many enemies.', sym: S('<circle cx="12" cy="12" r="8"/><path d="M12 7v5h4"/>') },
        { id: 'hnSun', name: 'Sunset', text: 'Shots explode and set enemies on fire, but deal 30% less damage.', sym: S('<path d="M3 17h18M7 17a5 5 0 0 1 10 0M12 4v3M5 8l2 2M19 8l-2 2"/>') },
      ],
      alts: [
        { id: 'hnFill', name: 'Holster', text: 'Your magazine is full when it ends.', sym: '<rect x="8" y="3" width="8" height="16" rx="2"/>' },
        { id: 'hnBrand', name: 'Branded', text: 'Enemies it hits take 20% more damage from you for 6 seconds.', sym: S('<path d="M6 6l12 12M18 6L6 18"/><circle cx="12" cy="12" r="9"/>') },
      ] },
  ],
  brawler: [
    { key: 'f', name: 'Bull Rush', spell: null, at: 1, sym: S('<path d="M4.5 3c-2 4.6 0 8.4 4 9M19.5 3c2 4.6 0 8.4-4 9"/>') + '<path d="M7.6 10.5h8.8l-1.3 8.4a3.1 3.1 0 0 1-6.2 0z"/>', base: 'Charge forward and knock enemies aside. Nothing can hurt you while you charge.',
      vars: [
        { id: 'long', name: 'Long Charge', text: 'You charge almost twice as far, but the cooldown is 25% longer.', sym: S('<path d="M2 12h18M15 7l5 5-5 5M2 8h6M2 16h6"/>') },
        { id: 'check', name: 'Shoulder Check', text: 'A short charge that heals you for 12% of your health. 33% shorter cooldown.', sym: S('<path d="M4 12h10M10 7l5 5-5 5"/><path d="M19 8v8"/>') },
      ],
      alts: [
        { id: 'rushStun', name: 'Trample', text: 'Stuns every enemy it hits for 1 second.', sym: S('<path d="M5 17l3-8 3 8 3-8 3 8"/>') },
        { id: 'rushGuard', name: 'Iron Hide', text: 'You take 40% less damage for 3 seconds after a charge.', sym: '<path d="M12 2l8 3v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5z"/>' },
      ] },
    { key: '1', name: 'Haymaker', spell: 'haymaker', at: 1,
      vars: [
        { id: 'hayFar', name: 'Shockwave', text: 'The wave goes twice as far and is 50% wider, but deals 25% less damage.', sym: S('<path d="M3 12c3-6 6-6 9 0s6 6 9 0"/><path d="M3 17c3-6 6-6 9 0s6 6 9 0" opacity=".5"/>') },
        { id: 'hayPull', name: 'Haul', text: 'Pulls enemies toward you instead of knocking them back.', sym: S('<path d="M20 12H6M10 7l-5 5 5 5"/>') },
      ],
      alts: [
        { id: 'hayStun', name: 'Ringing', text: 'Also stuns enemies for 0.8 seconds.', sym: S('<circle cx="12" cy="12" r="3"/><path d="M5 5l2 2M19 5l-2 2M5 19l2-2M19 19l-2-2"/>') },
        { id: 'hayBleed', name: 'Split Knuckles', text: 'Also makes enemies bleed.', sym: '<path d="M12 3c3 4 6 7 6 11a6 6 0 0 1-12 0c0-4 3-7 6-11z"/>' },
      ] },
    { key: '2', name: 'Whirlwind', spell: 'whirlwind', at: 3,
      vars: [
        { id: 'wwWide', name: 'Wide Arc', text: 'The blades circle 50% farther out, but deal 20% less damage.', sym: S('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3"/>') },
        { id: 'wwLong', name: 'Long Spin', text: 'Lasts twice as long, but deals 30% less damage.', sym: S('<path d="M12 3a9 9 0 1 1-9 9"/><path d="M3 5v7h7"/>') },
      ],
      alts: [
        { id: 'wwBleed', name: 'Serrated', text: 'The blades make enemies bleed.', sym: S('<path d="M4 12l3-3 2 2 3-3 2 2 3-3 3 3"/>') },
        { id: 'wwDeflect', name: 'Deflect', text: 'You take 25% less damage while it’s active.', sym: '<path d="M12 2l8 3v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5z"/>' },
      ] },
    { key: '3', name: 'Battle Cry', spell: 'battlecry', at: 5,
      vars: [
        { id: 'bcRage', name: 'War Cry', text: 'No stun. Instead, you deal more damage for 6 seconds.', sym: S('<path d="M4 9v6h4l6 5V4L8 9z"/><path d="M18 8c2 2 2 6 0 8"/>') },
        { id: 'bcFear', name: 'Terror', text: 'Knocks enemies back and slows them by 50% instead of stunning them.', sym: S('<path d="M12 12L4 4M12 12l8-8M12 12l-8 8M12 12l8 8"/>') },
      ],
      alts: [
        { id: 'bcWide', name: 'Big Lungs', text: '50% more range.', sym: S('<circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="11" opacity=".5"/>') },
        { id: 'bcHeal', name: 'Second Wind', text: 'Also heals you for 15% of your health.', sym: S('<path d="M12 5v14M5 12h14"/>') },
      ] },
    { key: '4', name: 'Bloodrage', spell: 'bloodrage', at: 8,
      vars: [
        { id: 'brFist', name: 'Iron Fists', text: 'You keep your gun instead of drawing the katana, and everything you do deals more damage.', sym: S('<rect x="6" y="9" width="12" height="9" rx="3"/><path d="M8 9V6M11 9V5M14 9V5M17 9V6"/>') },
        { id: 'brLong', name: 'Long Rage', text: 'Lasts 50% longer, but the katana deals 25% less damage.', sym: S('<path d="M5 19L19 5M15 5h4v4"/>') },
      ],
      alts: [
        { id: 'brSpeed', name: 'Fury', text: 'You move 25% faster while it’s active.', sym: S('<path d="M3 12h10M6 7h10M6 17h10M16 7l5 5-5 5"/>') },
        { id: 'brArmor', name: 'Thick Blood', text: 'You take 30% less damage while it’s active.', sym: '<path d="M12 2l8 3v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5z"/>' },
      ] },
  ],
  engineer: [
    { key: 'f', name: 'Turret', spell: null, at: 1, sym: '<rect x="3" y="4.5" width="10.5" height="8.5" rx="2.4"/>' + S('<path d="M13.5 7h8M13.5 10.5h8M8.2 13v3.6M3.6 21.5l4.6-4.9 4.6 4.9"/>'), base: 'A turret on a mechanical arm shoots enemies on its own.',
      vars: [
        { id: 'over', name: 'Overclock', text: 'The turret fires 60% faster, but lasts 40% less.', sym: S('<circle cx="12" cy="12" r="8"/><path d="M12 12l5-4"/>') },
        { id: 'watch', name: 'Long Watch', text: 'The turret lasts 80% longer, but the cooldown is 35% longer.', sym: S('<circle cx="12" cy="12" r="8"/><path d="M12 7v5h4"/>') },
      ],
      alts: [
        { id: 'turFire', name: 'Incendiary Rounds', text: 'The turret’s shots set enemies on fire.', sym: '<path d="M12 2c1 4 6 5 6 10a6 6 0 0 1-12 0c0-3 2-5 6-10z"/>' },
        { id: 'turCd', name: 'Quick Assembly', text: '25% shorter cooldown.', sym: S('<path d="M14 4l6 6-10 10H4v-6z"/>') },
      ] },
    { key: '1', name: 'Tesla Coil', spell: 'tesla', at: 1,
      vars: [
        { id: 'teslaOne', name: 'Arc Lance', text: 'Zaps only 1 enemy, but 3 times as often and for 50% more damage.', sym: S('<path d="M4 20L20 4"/><path d="M13 4h7v7"/>') },
        { id: 'teslaChain', name: 'Chain Coil', text: 'Each zap jumps to 2 more enemies at half damage, but zaps deal 25% less damage.', sym: S('<path d="M3 12l5-5 4 4 4-4 5 5"/>') },
      ],
      alts: [
        { id: 'teslaLong', name: 'Long Coil', text: '50% more range.', sym: S('<path d="M12 3v18M6 9l6-6 6 6"/>') },
        { id: 'teslaStun', name: 'Lockdown', text: 'Zaps also stun enemies for 0.4 seconds.', sym: S('<path d="M12 3l-3 7h5l-3 7"/><circle cx="12" cy="12" r="10" opacity=".5"/>') },
      ] },
    { key: '2', name: 'Mine Field', spell: 'mines', at: 3,
      vars: [
        { id: 'minesBig', name: 'Heavy Mine', text: 'One big mine with 3 times the damage and a 60% bigger explosion.', sym: '<circle cx="12" cy="14" r="7"/>' + S('<path d="M12 7V3"/>') },
        { id: 'minesShock', name: 'Shock Mines', text: 'Mines deal half damage, but stun enemies for 2 seconds.', sym: S('<path d="M12 3l-3 7h5l-3 7"/>') },
      ],
      alts: [
        { id: 'minesMore', name: 'Extra Mines', text: '2 more mines.', sym: '<circle cx="7" cy="14" r="4"/><circle cx="17" cy="14" r="4"/>' },
        { id: 'minesFire', name: 'Firebomb Mines', text: 'Mines leave the ground burning.', sym: '<path d="M12 2c1 4 6 5 6 10a6 6 0 0 1-12 0c0-3 2-5 6-10z"/>' },
      ] },
    { key: '3', name: 'Repair Drone', spell: 'repair', at: 5,
      vars: [
        { id: 'repBurst', name: 'Patch Kit', text: 'No drone. Instead, you heal a lot of health at once.', sym: S('<rect x="4" y="6" width="16" height="12" rx="2"/><path d="M12 9v6M9 12h6"/>') },
        { id: 'repShield', name: 'Guard Drone', text: 'You take 30% less damage while the drone is out, but it heals half as much.', sym: '<path d="M12 2l8 3v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5z"/>' },
      ],
      alts: [
        { id: 'repZap', name: 'Armed Drone', text: 'The drone also zaps the nearest enemy twice per second.', sym: S('<path d="M12 3l-3 7h5l-3 7"/>') },
        { id: 'repLong', name: 'Long Battery', text: 'Lasts 50% longer.', sym: S('<rect x="3" y="8" width="16" height="8" rx="2"/><path d="M21 11v2M6 12h6"/>') },
      ] },
    { key: '4', name: 'Orbital Ray', spell: 'orbital', at: 8,
      vars: [
        { id: 'orbSweep', name: 'Sweeping Ray', text: 'The beam slowly follows your aim, but deals 25% less damage.', sym: S('<path d="M12 2v10M5 20c2-4 12-4 14 0"/>') },
        { id: 'orbBarrage', name: 'Strike Package', text: '3 smaller beams around the spot you aim at. Each deals 30% less damage.', sym: S('<path d="M6 2v10M12 2v12M18 2v10"/>') },
      ],
      alts: [
        { id: 'orbFast', name: 'Quick Lock', text: 'The beam hits after 0.3 seconds instead of 0.9.', sym: S('<circle cx="12" cy="12" r="8"/><path d="M12 8v4l2 2"/>') },
        { id: 'orbSlow', name: 'Scorched Earth', text: 'Slows enemies in the beam by 50%.', sym: S('<path d="M3 18h18M6 14c2-3 4-3 6 0s4 3 6 0"/>') },
      ] },
  ],
  sniper: [
    // (NOTES 344) hold Q is Fall Back; the hook's row is its own, on 1 (a save's pick of Long Line or Landing Roll moves with it, meta.js)
    { key: 'f', name: 'Fall Back', spell: null, at: 1, sym: S('<path d="M20.5 15.5c0-6-4.6-9.5-11-9.5H3.6M8.4 1.6L3.6 6l4.8 4.4"/>') + '<circle cx="19" cy="19.6" r="2.6"/><circle cx="13" cy="20.4" r="2"/><circle cx="8.4" cy="20.8" r="1.5"/>', base: 'Jump backward and leave a cloud of smoke that slows enemies.',
      vars: [
        { id: 'fbFar', name: 'Long Leap', text: 'You jump 50% farther and higher, but you leave no smoke.', sym: S('<path d="M4 18c4-10 12-10 16 0M16 18h4v-4"/>') },
        { id: 'fbFlash', name: 'Flash Powder', text: 'Leaves a flash instead of smoke. It stuns nearby enemies instead of slowing them.', sym: S('<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M6 18l2.5-2.5M15.5 8.5L18 6"/><circle cx="12" cy="12" r="2.5"/>') },
      ],
      alts: [
        { id: 'fbCd', name: 'Light Pack', text: '30% shorter cooldown.', sym: S('<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2"/>') },
        { id: 'fbLoad', name: 'Fresh Mags', text: 'Also reloads all of your guns.', sym: S('<rect x="8" y="3" width="8" height="18" rx="2"/><path d="M8 8h8M8 13h8"/>') },
      ] },
    { key: '1', name: 'Grappling Hook', spell: null, at: 1, base: 'Fire a hook and fly to where it lands. Press again to let go with a jump.',
      vars: [
        { id: 'line', name: 'Tow Line', text: 'Hook an enemy to pull it to you and stun it for 1 second. You can still hook walls and the ground, but only from 40% closer.', sym: S('<path d="M3 21L21 3M14 3h7v7"/>') },
        { id: 'roll', name: 'Landing Roll', text: 'You take half damage for 3 seconds after a grapple, but the cooldown is 2 seconds longer.', sym: S('<circle cx="12" cy="12" r="8"/><path d="M8 12a4 4 0 0 1 8 0"/>') },
      ],
      alts: [
        { id: 'hookCd', name: 'Quick Reel', text: '40% shorter cooldown.', sym: S('<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2"/>') },
        { id: 'hookSling', name: 'Slingshot', text: 'Letting go with a jump launches you 30% harder.', sym: S('<path d="M6 21V11a6 6 0 0 1 12 0v10M12 3v8"/>') },
      ] },
    { key: '2', name: 'Vortex Rift', spell: 'rift', at: 3,
      vars: [
        { id: 'riftCrush', name: 'Collapse', text: 'Deals 2.5 times the damage when it closes, but holds enemies for 1 second less.', sym: S('<path d="M4 4l6 6M20 4l-6 6M4 20l6-6M20 20l-6-6"/><circle cx="12" cy="12" r="2"/>') },
        { id: 'riftLong', name: 'Long Tear', text: 'Pulls in twice as many enemies from 30% farther away, but holds them for 1 second less.', sym: S('<path d="M2 12h20"/><circle cx="6" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="18" cy="12" r="2"/>') },
      ],
      alts: [
        { id: 'riftExpose', name: 'Exposed', text: 'Enemies held by the rift take 25% more damage from you.', sym: S('<circle cx="12" cy="12" r="7"/><path d="M12 2v6M12 16v6M2 12h6M16 12h6"/>') },
        { id: 'riftSlow', name: 'Aftershock', text: 'Slows enemies by 50% for 3 seconds after it closes.', sym: S('<path d="M3 12h4l2-5 3 10 2-5h7"/>') },
      ] },
    { key: '3', name: 'Clockwork Owl', spell: 'owl', at: 5,
      vars: [
        { id: 'owlHawk', name: 'Eagle Owl', text: 'One big owl. It deals double damage, but dives half as often.', sym: S('<path d="M2 10l10 4 10-4-10 8z"/>') },
        { id: 'owlFlock', name: 'Owlets', text: '3 small owls. Each one deals a little less than half damage.', sym: S('<path d="M3 8l4 2 4-2M13 6l4 2 4-2M8 15l4 2 4-2"/>') },
      ],
      alts: [
        { id: 'owlStun', name: 'Talons', text: 'Stuns the enemy it dives at for 1 second.', sym: S('<path d="M7 4v8l-3 6M12 4v10M17 4v8l3 6"/>') },
        { id: 'owlMark', name: 'Spotter', text: 'The enemy it dives at takes 20% more damage from you for 5 seconds.', sym: S('<circle cx="12" cy="12" r="3"/><path d="M2 12c3-6 17-6 20 0-3 6-17 6-20 0z"/>') },
      ] },
    { key: '4', name: 'Chopper Gunner', spell: 'chopper', at: 8,
      vars: [
        { id: 'chopRocket', name: 'Rocket Pods', text: 'Fires rockets instead of bullets. They fire slower but have much bigger explosions.', sym: S('<path d="M5 19l10-10M12 4l8 8-4 1-5-5z"/>') },
        { id: 'chopLong', name: 'Long Patrol', text: 'Lasts 50% longer, but deals 20% less damage.', sym: S('<circle cx="12" cy="13" r="8"/><path d="M12 9v4h4"/>') },
      ],
      alts: [
        { id: 'chopCd', name: 'Ground Crew', text: '30% shorter cooldown.', sym: S('<path d="M14 4l6 6-10 10H4v-6z"/>') },
        { id: 'chopFire', name: 'Incendiary', text: 'Your shots set enemies on fire.', sym: '<path d="M12 2c1 4 6 5 6 10a6 6 0 0 1-12 0c0-3 2-5 6-10z"/>' },
      ] },
  ],
  bomber: [
    { key: 'f', name: 'Satchel Charge', spell: null, at: 1, sym: S('<path d="M8 7.5V6a4 4 0 0 1 8 0v1.5"/>') + '<path fill-rule="evenodd" d="M4 7.5h16l-1.3 12a2.4 2.4 0 0 1-2.4 2.1H7.7a2.4 2.4 0 0 1-2.4-2.1zM10.4 11v7h3.2v-7z"/>', base: 'Throw a heavy bomb. It doesn’t use up a grenade.',
      vars: [
        { id: 'cluster', name: 'Cluster Charge', text: 'A smaller explosion that throws out more small bombs.', sym: '<circle cx="12" cy="9" r="4"/><circle cx="6" cy="17" r="3"/><circle cx="18" cy="17" r="3"/>' },
        { id: 'twin', name: 'Light Satchel', text: '40% shorter cooldown, but a 25% smaller explosion.', sym: '<rect x="3" y="8" width="8" height="10" rx="2"/><rect x="13" y="8" width="8" height="10" rx="2"/>' },
      ],
      alts: [
        { id: 'satFire', name: 'Sticky Fire', text: 'Leaves the ground burning.', sym: '<path d="M12 2c1 4 6 5 6 10a6 6 0 0 1-12 0c0-3 2-5 6-10z"/>' },
        { id: 'satKnock', name: 'Big Bang', text: 'Knocks enemies back and stuns them for 1 second.', sym: S('<path d="M12 12L4 4M12 12l8-8M12 12l-8 8M12 12l8 8"/>') },
      ] },
    { key: '1', name: 'Napalm', spell: 'napalm', at: 1,
      vars: [
        { id: 'napWall', name: 'Fire Wall', text: 'The fire spreads in a long line instead of a circle.', sym: S('<path d="M2 18h20"/>') + '<path d="M5 18c0-3 2-4 2-7 1 2 2 3 2 7zM11 18c0-3 2-4 2-7 1 2 2 3 2 7zM17 18c0-3 2-4 2-7 1 2 2 3 2 7z"/>' },
        { id: 'napSticky', name: 'Sticky Napalm', text: 'The fire deals double damage, but covers a 30% smaller area.', sym: '<ellipse cx="12" cy="16" rx="7" ry="3"/><path d="M12 4c1 3 4 4 4 7a4 4 0 0 1-8 0c0-2 1-4 4-7z"/>' },
      ],
      alts: [
        { id: 'napLong', name: 'Slow Burn', text: 'The fire lasts twice as long.', sym: S('<circle cx="12" cy="13" r="8"/><path d="M12 9v4h4"/>') },
        { id: 'napSlow', name: 'Tar', text: 'Slows enemies by 40% for 3 seconds.', sym: S('<path d="M3 18h18M6 14c2-3 4-3 6 0s4 3 6 0"/>') },
      ] },
    { key: '2', name: 'Cluster Payload', spell: 'cluster', at: 3,
      vars: [
        { id: 'cluBig', name: 'Big Bomblets', text: 'Drops 2 bombs instead of 3. They deal double damage and have a 30% bigger explosion.', sym: '<circle cx="8" cy="12" r="5"/><circle cx="17" cy="12" r="5"/>' },
        { id: 'cluFire', name: 'Firelets', text: 'The small bombs leave fire on the ground, but their explosions deal 30% less damage.', sym: '<path d="M12 2c1 4 6 5 6 10a6 6 0 0 1-12 0c0-3 2-5 6-10z"/>' },
      ],
      alts: [
        { id: 'cluMore', name: 'More Bomblets', text: '2 more bombs.', sym: '<circle cx="6" cy="12" r="3"/><circle cx="12" cy="12" r="3"/><circle cx="18" cy="12" r="3"/>' },
        { id: 'cluStun', name: 'Concussion', text: 'The small bombs stun enemies for 0.5 seconds.', sym: S('<circle cx="12" cy="12" r="3"/><path d="M5 5l2 2M19 5l-2 2M5 19l2-2M19 19l-2-2"/>') },
      ] },
    { key: '3', name: 'Mortar Barrage', spell: 'mortar', at: 5,
      vars: [
        { id: 'morCreep', name: 'Creeping Barrage', text: 'The shells land in a line from you to where you aim.', sym: S('<path d="M3 20h18"/>') + '<circle cx="6" cy="16" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="18" cy="8" r="2"/>' },
        { id: 'morBig', name: 'Heavy Shell', text: 'One shell with 3 times the damage and a 60% bigger explosion.', sym: '<ellipse cx="12" cy="12" rx="5" ry="8"/>' },
      ],
      alts: [
        { id: 'morMore', name: 'Extra Shells', text: '3 more shells.', sym: '<ellipse cx="6" cy="12" rx="3" ry="5"/><ellipse cx="12" cy="12" rx="3" ry="5"/><ellipse cx="18" cy="12" rx="3" ry="5"/>' },
        { id: 'morFire', name: 'Incendiary Shells', text: 'Shells leave the ground burning.', sym: '<path d="M12 2c1 4 6 5 6 10a6 6 0 0 1-12 0c0-3 2-5 6-10z"/>' },
      ] },
    { key: '4', name: 'Carpet Bomb', spell: 'carpet', at: 8,
      vars: [
        { id: 'carpetCross', name: 'Crossing Runs', text: 'A second airship crosses the first one, but bombs deal 25% less damage.', sym: S('<path d="M3 12h18M12 3v18"/>') },
        { id: 'carpetFire', name: 'Firebombing', text: 'Bombs leave the ground burning, but deal 20% less damage.', sym: '<path d="M12 2c1 4 6 5 6 10a6 6 0 0 1-12 0c0-3 2-5 6-10z"/>' },
      ],
      alts: [
        { id: 'carpetLong', name: 'Long Run', text: 'The airship drops bombs for 50% longer.', sym: S('<path d="M2 8h20"/>') + '<circle cx="5" cy="15" r="2"/><circle cx="10" cy="15" r="2"/><circle cx="15" cy="15" r="2"/><circle cx="20" cy="15" r="2"/>' },
        { id: 'carpetCd', name: 'Ground Crew', text: '30% shorter cooldown.', sym: S('<path d="M14 4l6 6-10 10H4v-6z"/>') },
      ] },
  ],
};
export const varSlots = (cls) => VARIANTS[cls] || null;
export const varOf = (cls, id) => { for (const sl of VARIANTS[cls] || []) { for (const v of sl.vars) if (v.id === id) return { v, sl, kind: 'var' }; for (const v of sl.alts) if (v.id === id) return { v, sl, kind: 'alt' }; } return null; };
export const varCost = (cls, id) => { const f = varOf(cls, id); return f ? (f.kind === 'var' ? VAR_COST : ALT_COST) : 0; };
// (NOTES 544) the picture of an ability in the form it has
export const slotSym = (cls, key, form = '') => { const sl = (VARIANTS[cls] || []).find((q) => q.key === key), v = sl && form && sl.vars.find((q) => q.id === form); return v ? v.sym : (sl && sl.sym) || ''; };
export const varSvg = (sym, ink = '#17120f') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" style="color:${ink}">${sym}</svg>`;
