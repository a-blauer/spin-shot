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
    { key: 'q', name: 'Concussive Blast', spell: null, at: 1, base: 'A blast from the muzzle that knocks enemies back.',
      vars: [
        { id: 'cpalm', name: 'Point Blank', text: 'A short, tight blast that hits double damage and stuns for a second.', sym: S('<path d="M3 12h7M10 7v10"/><path d="M13 9l8-3M13 12h9M13 15l8 3"/>') },
        { id: 'repulse', name: 'Repulsor', text: 'The blast goes out all around you, a little weaker, and slows what it throws for 2 seconds.', sym: S('<circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="8"/><path d="M12 1v2M12 21v2M1 12h2M21 12h2"/>') },
      ],
      alts: [
        { id: 'shrap', name: 'Shrapnel', text: 'The blast throws six brass shards forward that go through enemies.', sym: '<path d="M4 6l7 3-7 2zM4 13l7 1-7 3zM13 5l8 4-8 1zM13 15l8 1-8 4z"/>' },
        { id: 'kick', name: 'Kick Reload', text: 'The blast fills your gun\'s magazine.', sym: '<rect x="8" y="3" width="8" height="12" rx="1.5"/>' + S('<path d="M12 17v5M9 20l3 3 3-3"/>') },
      ] },
    { key: '1', name: 'Unload', spell: 'unload', at: 1,
      vars: [
        { id: 'bstorm', name: 'Bullet Storm', text: 'For 3 seconds every shot fires three rounds in a spread, each at half damage, and uses no ammo.', sym: S('<path d="M3 12h9M3 7l9 3M3 17l9-3"/>') + '<path d="M14 9l7 3-7 3z"/>' },
        { id: 'steady', name: 'Steady Hands', text: 'For 4 seconds your shots go exactly where you aim and deal 25% more damage, and use no ammo.', sym: S('<circle cx="12" cy="12" r="8"/><path d="M12 2v5M12 17v5M2 12h5M17 12h5"/>') + '<circle cx="12" cy="12" r="2"/>' },
      ],
      alts: [
        { id: 'hotbrass', name: 'Hot Brass', text: 'Shots while it lasts set enemies on fire.', sym: '<rect x="9" y="8" width="6" height="13" rx="1.5"/><path d="M12 1c.5 2.5 3 3 3 5.5a3 3 0 0 1-6 0c0-1.5 1-2.5 3-5.5z"/>' },
        { id: 'topoff', name: 'Topped Off', text: 'When it ends your magazine is full.', sym: '<rect x="7" y="4" width="10" height="16" rx="2"/>' + S('<path d="M10 9h4M10 12h4M10 15h4"/>') },
      ] },
    { key: '2', name: 'Sentry', spell: 'sentry', at: 3,
      vars: [
        { id: 'twin', name: 'Twin Sentries', text: 'Two smaller sentries side by side, each hitting 60% as hard, for 15 seconds.', sym: S('<path d="M6 13v7M18 13v7M3 13h6l-1-4H4zM15 13h6l-1-4h-4z"/>') },
        { id: 'mortar', name: 'Mortar Sentry', text: 'A squat mortar that lobs a shell at the thickest crowd every 1.2 seconds for 20 seconds.', sym: S('<path d="M5 21l4-8M19 21l-4-8M9 13l3-9 3 9z"/>') + '<circle cx="18" cy="4" r="2"/>' },
      ],
      alts: [
        { id: 'shockS', name: 'Tesla Coil', text: 'The sentry also zaps the nearest enemy every second.', sym: S('<path d="M12 3l-3 7h5l-3 7"/><path d="M6 21h12"/>') },
        { id: 'salvage', name: 'Scrap Charge', text: 'When the sentry runs out it blows up.', sym: '<circle cx="11" cy="14" r="6"/>' + S('<path d="M15 8l3-4M17 2l2 2"/>') },
      ] },
    { key: '3', name: 'Imbue', spell: 'imbue', at: 5,
      vars: [
        { id: 'boomI', name: 'Blasting Rounds', text: 'Imbued rounds burst where they hit instead, the bonus spread over everything close by.', sym: '<rect x="9" y="12" width="6" height="10" rx="1.5"/>' + S('<path d="M12 2v4M5 4l2.5 3M19 4l-2.5 3M3 10h3M18 10h3"/>') },
        { id: 'pierceI', name: 'Needle Rounds', text: 'Imbued rounds go through 3 more enemies.', sym: S('<path d="M2 12h20M18 8l4 4-4 4"/>') + '<circle cx="8" cy="12" r="2.6"/><circle cx="14" cy="12" r="2.6"/>' },
      ],
      alts: [
        { id: 'lasting', name: 'Lasting Charge', text: 'After a reload, the next magazine is imbued again at half strength.', sym: '<rect x="4" y="5" width="7" height="14" rx="1.5"/><rect x="13" y="9" width="7" height="10" rx="1.5" opacity=".55"/>' },
        { id: 'arcI', name: 'Arcing Rounds', text: 'Imbued hits arc to one more enemy for a third of the bonus.', sym: '<circle cx="5" cy="17" r="2.5"/><circle cx="19" cy="7" r="2.5"/>' + S('<path d="M7 15l3-4 2 2 3-4"/>') },
      ] },
    { key: '4', name: 'Dual Wield', spell: 'dualwield', at: 8,
      vars: [
        { id: 'kata', name: 'Crossfire', text: 'The gun in your off hand picks its own target: the nearest enemy you are not aiming at.', sym: S('<path d="M3 3l18 18M21 3L3 21"/>') + '<circle cx="12" cy="12" r="3"/>' },
        { id: 'bottomless', name: 'Bottomless', text: 'Only 10 seconds, but both guns use no ammo and fire 20% faster.', sym: S('<path d="M5 12c0-4 3-6 7-6s7 2 7 6-3 6-7 6-7-2-7-6z"/><path d="M9 12a3 3 0 0 0 6 0 3 3 0 0 0-6 0"/>') },
      ],
      alts: [
        { id: 'ricoD', name: 'Carom', text: 'Off-hand shots bounce on to one more enemy.', sym: S('<path d="M2 20l7-14 6 12 7-10" stroke-dasharray="2.6 2.2"/>') },
        { id: 'nerves', name: 'Steel Nerves', text: 'You take 25% less damage while both guns are out.', sym: '<path d="M12 2l8 3v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5z"/>' },
      ] },
  ],
  mage: [
    { key: 'q', name: 'Warping Blast', spell: null, at: 1, base: 'A cone of warped air that hurts and throws back what it does not kill.',
      vars: [
        { id: 'implode', name: 'Implosion', text: 'The air folds inward instead: enemies in front are pulled together to a point and dazed for a second.', sym: S('<path d="M3 4l6 6M21 4l-6 6M3 20l6-6M21 20l-6-6"/>') + '<circle cx="12" cy="12" r="3"/>' },
        { id: 'blink', name: 'Blink Blast', text: 'You warp 350 forward and the blast goes off all around where you land.', sym: S('<path d="M3 12h10M10 8l4 4-4 4"/><circle cx="18.5" cy="12" r="3.5"/>') },
      ],
      alts: [
        { id: 'echo', name: 'Rift Echo', text: 'A second, half-strength blast follows from the same place a moment later.', sym: S('<path d="M5 6c3 3 3 9 0 12M10 4c4 4 4 12 0 16M15 6c3 3 3 9 0 12"/>') },
        { id: 'warped', name: 'Unmoored', text: 'Enemies it hits are Warped for 3 seconds: your spells hurt them 30% more.', sym: S('<path d="M4 12c2-4 4-4 6 0s4 4 6 0 4-4 4-4"/>') + '<circle cx="12" cy="19" r="2"/>' },
      ] },
    { key: '1', name: 'Fireball', spell: 'm_fireball', at: 1,
      vars: [
        { id: 'volley', name: 'Fire Volley', text: 'Three smaller fireballs in a quick fan, each with a smaller burst.', sym: '<circle cx="5" cy="8" r="3"/><circle cx="12" cy="5" r="3"/><circle cx="19" cy="8" r="3"/>' + S('<path d="M5 12v8M12 9v11M19 12v8"/>') },
        { id: 'comet', name: 'Rolling Comet', text: 'A huge, slow fireball that rolls along the ground, burning everything it passes, and bursts twice as wide.', sym: '<circle cx="14" cy="13" r="7"/>' + S('<path d="M7 13H2M8 9H3M8 17H3"/><path d="M1 21h22"/>') },
      ],
      alts: [
        { id: 'pyre', name: 'Living Flame', text: 'The burst leaves the ground burning for 4 seconds.', sym: S('<path d="M2 21h20"/>') + '<path d="M7 20c-2-3 1-5 1-8 2 2 2 4 1 8zM13 20c-3-4 1-7 1-11 3 3 3 7 1 11zM18 20c-2-2 0-4 1-6 1 2 1 4 0 6z"/>' },
        { id: 'cinders', name: 'Cinders', text: 'The burst throws out 5 cinders that bounce once and burst again.', sym: '<circle cx="12" cy="14" r="4"/><circle cx="4" cy="6" r="2"/><circle cx="20" cy="6" r="2"/><circle cx="3" cy="16" r="1.8"/><circle cx="21" cy="16" r="1.8"/><circle cx="12" cy="4" r="1.8"/>' },
      ] },
    { key: '2', name: 'Arcane Bubble', spell: 'bubble', at: 3,
      vars: [
        { id: 'mirror', name: 'Mirror Skin', text: 'A silvered bubble that throws every blow it stops back at whoever struck it.', sym: S('<circle cx="12" cy="12" r="9"/><path d="M8 8l8 8M14 6l4 4"/>') },
        { id: 'sanct', name: 'Sanctuary', text: 'A wide dome set down where you stand for 5 seconds. Inside it nothing hurts you and enemies crawl at half speed.', sym: S('<path d="M2 20a10 10 0 0 1 20 0z"/><path d="M1 20h22"/>') + '<circle cx="12" cy="16" r="2"/>' },
      ],
      alts: [
        { id: 'burst', name: 'Breaking Point', text: 'When it ends the bubble bursts outward, hurting and throwing back everything near you.', sym: S('<circle cx="12" cy="12" r="4"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4M5 5l3 3M16 16l3 3M5 19l3-3M16 8l3-3"/>') },
        { id: 'feed', name: 'Drinking Skin', text: 'Every blow the bubble stops gives you a little shield (which raises your spell damage).', sym: S('<circle cx="12" cy="12" r="9"/>') + '<path d="M12 6l5 2v4c0 3-2 5-5 6-3-1-5-3-5-6V8z"/>' },
      ] },
    { key: '3', name: 'Lightning Storm', spell: 'storm', at: 5,
      vars: [
        { id: 'ball', name: 'Ball Lightning', text: 'A crackling ball rolls out and follows your aim for 6 seconds, striking two enemies near it at a time.', sym: '<circle cx="12" cy="12" r="5"/>' + S('<path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2"/>') },
        { id: 'field', name: 'Static Field', text: 'The storm gathers over you and moves with you: smaller, but it strikes faster.', sym: '<path d="M6 9a3.5 3.5 0 0 1-.3-7 4.7 4.7 0 0 1 9 1.2 3 3 0 0 1 .8 5.8z"/><circle cx="12" cy="17" r="3"/>' + S('<path d="M12 10v3M7 21h10"/>') },
      ],
      alts: [
        { id: 'chainS', name: 'Forked Strikes', text: 'Every strike forks to one more enemy nearby.', sym: S('<path d="M12 2l-3 8h4l-2 6M11 16l-5 6M11 16l6 6"/>') },
        { id: 'clap', name: 'Thunderclap', text: 'When the storm stuns an enemy, a thunderclap throws back and hurts everything around it.', sym: S('<path d="M12 3l-2 6h4l-2 6"/><path d="M3 18c3-2 6-2 9 0s6 2 9 0"/>') },
      ] },
    { key: '4', name: 'Wild Magic', spell: 'wildmagic', at: 8,
      vars: [
        { id: 'focus', name: 'Focused Magic', text: 'Every missile is one element, picked when you cast, and each deals 40% more damage.', sym: '<circle cx="12" cy="12" r="4"/>' + S('<path d="M12 3v5M12 16v5M3 12h5M16 12h5"/>') },
        { id: 'prism', name: 'Prism Beams', text: 'Two beams pour from your hands and meet where you aim, changing element as they go.', sym: S('<path d="M3 20L12 8M21 20L12 8"/>') + '<circle cx="12" cy="6" r="3"/>' },
      ],
      alts: [
        { id: 'high', name: 'Higher Ground', text: 'You rise twice as high, and every missile bursts where it lands.', sym: S('<path d="M12 21V6M7 11l5-5 5 5M4 21h16"/>') },
        { id: 'feast', name: 'Feeding Frenzy', text: 'Every kill while it lasts adds 25% of a second to it, up to 3 seconds more.', sym: S('<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/>') },
      ] },
  ],

  // (NOTES 302) the five older classes, like the Gunner and the Mage: F (their own ability) and the four spells, each with two
  // ways to work and two additions. The F variants are the ones the old Training Yard taught (player.js reads them as cv).
  gunslinger: [
    { key: 'q', name: 'Gilded Strike', spell: null, at: 1, base: 'A golden strike that dazes enemies and marks them. Marked enemies take 20% more damage from you for 4 seconds.',   // (NOTES 307) in place of Deadeye
      vars: [
        { id: 'gsLine', name: 'Gilded Lance', text: 'A narrow line that reaches twice as far and deals 30% more damage.', sym: S('<path d="M3 21L21 3M14 3h7v7"/>') },
        { id: 'gsRing', name: 'Gilded Ring', text: 'Hits all around you, for 20% less damage.', sym: S('<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M12 1v3M12 20v3M1 12h3M20 12h3"/>') },
      ],
      alts: [
        { id: 'gsBrand', name: 'Branding', text: 'Marks last 8 seconds, and marked enemies take 35% more damage from you.', sym: S('<path d="M6 6l12 12M18 6L6 18"/><circle cx="12" cy="12" r="9"/>') },
        { id: 'gsLoad', name: 'Reload Charm', text: 'The strike tops up your gun’s magazine.', sym: '<rect x="8" y="3" width="8" height="16" rx="2"/>' },
      ] },
    { key: '1', name: 'Fan the Hammer', spell: 'fan', at: 1,
      vars: [
        { id: 'fanBoom', name: 'Powder Rounds', text: 'Each shot bursts where it hits, hurting what is close by. The shots deal 20% less damage.', sym: S('<path d="M12 3v4M5 6l3 3M19 6l-3 3M3 13h4M17 13h4"/>') + '<circle cx="12" cy="15" r="5"/>' },
        { id: 'fanFocus', name: 'Six for One', text: 'Every shot goes into the enemy you are aiming at, each dealing 40% more damage.', sym: S('<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/>') },
      ],
      alts: [
        { id: 'fanLoad', name: 'Speed Loader', text: 'Your gun’s magazine is full when the fan ends.', sym: S('<circle cx="12" cy="12" r="8"/><circle cx="12" cy="8" r="1.5"/><circle cx="8" cy="14" r="1.5"/><circle cx="16" cy="14" r="1.5"/>') },
        { id: 'fanHobble', name: 'Hobble', text: 'Each shot slows what it hits by 40% for 2 seconds.', sym: S('<path d="M4 18l6-6 4 4 6-6"/><path d="M16 10h4v4"/>') },
      ] },
    { key: '2', name: 'Ricochet Rounds', spell: 'ricochet', at: 3,
      vars: [
        { id: 'ricWide', name: 'Scattershot', text: 'Each hit bounces on to two more enemies, but every bounce hits half as hard.', sym: S('<path d="M3 12h7M10 12l8-6M10 12l8 6M10 12h11"/>') },
        { id: 'ricLong', name: 'Long Bounce', text: 'Lasts twice as long, and bounces reach twice as far.', sym: S('<path d="M2 18c4-10 8-10 10 0s6 10 10 0"/>') },
      ],
      alts: [
        { id: 'ricFire', name: 'Hot Lead', text: 'Bounces set what they hit on fire.', sym: '<path d="M12 2c1 4 6 5 6 10a6 6 0 0 1-12 0c0-3 2-5 6-10z"/>' },
        { id: 'ricSlow', name: 'Tumble', text: 'Bounces slow what they hit by 30% for 2 seconds.', sym: S('<path d="M5 19l14-14M8 5h11v11"/>') },
      ] },
    { key: '3', name: 'Quick Hands', spell: 'quickhands', at: 5,
      vars: [
        { id: 'qhShot', name: 'Snap Shot', text: 'The reload finishes at once as before, and a free shot goes into the nearest enemy you can see.', sym: S('<path d="M3 12h12"/><path d="M15 8l5 4-5 4"/>') },
        { id: 'qhFast', name: 'Hair Trigger', text: 'The reload is not cut short. Instead you fire 40% faster for 4 seconds after it.', sym: S('<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>') },
      ],
      alts: [
        { id: 'qhCd', name: 'Practiced Hands', text: 'Comes round 30% sooner.', sym: S('<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/>') },
        { id: 'qhStep', name: 'Quick Step', text: 'You move 20% faster for 3 seconds after it.', sym: S('<path d="M4 18h6l3-6 3 3h4M13 5a2 2 0 1 0 0 .1"/>') },
      ] },
    { key: '4', name: 'High Noon', spell: 'highnoon', at: 8,
      vars: [
        { id: 'hnDraw', name: 'Quick Draw', text: 'The shots come a third of a second after you mark, not a second, at half as many enemies.', sym: S('<circle cx="12" cy="12" r="8"/><path d="M12 7v5h4"/>') },
        { id: 'hnSun', name: 'Sunset', text: 'Each shot bursts where it lands and sets enemies on fire.', sym: S('<path d="M3 17h18M7 17a5 5 0 0 1 10 0M12 4v3M5 8l2 2M19 8l-2 2"/>') },
      ],
      alts: [
        { id: 'hnFill', name: 'Holster', text: 'Your gun’s magazine is full afterwards.', sym: '<rect x="8" y="3" width="8" height="16" rx="2"/>' },
        { id: 'hnBrand', name: 'Branded', text: 'Enemies it marks take 20% more damage from you for 6 seconds after.', sym: S('<path d="M6 6l12 12M18 6L6 18"/><circle cx="12" cy="12" r="9"/>') },
      ] },
  ],
  brawler: [
    { key: 'f', name: 'Bull Rush', spell: null, at: 1, base: 'A straight charge: everything it touches is hit hard and thrown aside.',
      vars: [
        { id: 'long', name: 'Long Charge', text: 'Bull Rush runs nearly twice as far; it recharges 25% slower.', sym: S('<path d="M2 12h18M15 7l5 5-5 5M2 8h6M2 16h6"/>') },
        { id: 'check', name: 'Shoulder Check', text: 'A short, sharp Bull Rush that heals you 12% of your health and recharges 33% faster.', sym: S('<path d="M4 12h10M10 7l5 5-5 5"/><path d="M19 8v8"/>') },
      ],
      alts: [
        { id: 'rushStun', name: 'Trample', text: 'Everything the rush hits is stunned for a second.', sym: S('<path d="M5 17l3-8 3 8 3-8 3 8"/>') },
        { id: 'rushGuard', name: 'Iron Hide', text: 'For 3 seconds after a rush you take 40% less damage.', sym: '<path d="M12 2l8 3v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5z"/>' },
      ] },
    { key: '1', name: 'Haymaker', spell: 'haymaker', at: 1,
      vars: [
        { id: 'hayFar', name: 'Shockwave', text: 'The wave goes twice as far and 50% wider, and deals 25% less damage.', sym: S('<path d="M3 12c3-6 6-6 9 0s6 6 9 0"/><path d="M3 17c3-6 6-6 9 0s6 6 9 0" opacity=".5"/>') },
        { id: 'hayPull', name: 'Haul', text: 'The wave drags what it hits toward you instead of throwing it away.', sym: S('<path d="M20 12H6M10 7l-5 5 5 5"/>') },
      ],
      alts: [
        { id: 'hayStun', name: 'Ringing', text: 'Stuns what it hits briefly.', sym: S('<circle cx="12" cy="12" r="3"/><path d="M5 5l2 2M19 5l-2 2M5 19l2-2M19 19l-2-2"/>') },
        { id: 'hayBleed', name: 'Split Knuckles', text: 'What it hits bleeds.', sym: '<path d="M12 3c3 4 6 7 6 11a6 6 0 0 1-12 0c0-4 3-7 6-11z"/>' },
      ] },
    { key: '2', name: 'Whirlwind', spell: 'whirlwind', at: 3,
      vars: [
        { id: 'wwWide', name: 'Wide Arc', text: 'The blades swing 50% wider, and deal 20% less damage.', sym: S('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3"/>') },
        { id: 'wwLong', name: 'Long Spin', text: 'Spins twice as long, and deals 30% less damage.', sym: S('<path d="M12 3a9 9 0 1 1-9 9"/><path d="M3 5v7h7"/>') },
      ],
      alts: [
        { id: 'wwBleed', name: 'Serrated', text: 'The blades make what they hit bleed.', sym: S('<path d="M4 12l3-3 2 2 3-3 2 2 3-3 3 3"/>') },
        { id: 'wwDeflect', name: 'Deflect', text: 'You take 25% less damage while it spins.', sym: '<path d="M12 2l8 3v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5z"/>' },
      ] },
    { key: '3', name: 'Battle Cry', spell: 'battlecry', at: 5,
      vars: [
        { id: 'bcRage', name: 'War Cry', text: 'Stuns nothing. Instead you deal 30% more damage for 6 seconds.', sym: S('<path d="M4 9v6h4l6 5V4L8 9z"/><path d="M18 8c2 2 2 6 0 8"/>') },
        { id: 'bcFear', name: 'Terror', text: 'Enemies near you are thrown back and slowed by half for 4 seconds instead of stunned.', sym: S('<path d="M12 12L4 4M12 12l8-8M12 12l-8 8M12 12l8 8"/>') },
      ],
      alts: [
        { id: 'bcWide', name: 'Big Lungs', text: 'Reaches 50% farther.', sym: S('<circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="11" opacity=".5"/>') },
        { id: 'bcHeal', name: 'Second Wind', text: 'Heals you 15% of your health.', sym: S('<path d="M12 5v14M5 12h14"/>') },
      ] },
    { key: '4', name: 'Bloodrage', spell: 'bloodrage', at: 8,
      vars: [
        { id: 'brFist', name: 'Iron Fists', text: 'No katana: you keep your gun, and deal 50% more damage with everything while it lasts.', sym: S('<rect x="6" y="9" width="12" height="9" rx="3"/><path d="M8 9V6M11 9V5M14 9V5M17 9V6"/>') },
        { id: 'brLong', name: 'Long Rage', text: 'Lasts 50% longer; the katana deals 25% less damage.', sym: S('<path d="M5 19L19 5M15 5h4v4"/>') },
      ],
      alts: [
        { id: 'brSpeed', name: 'Fury', text: 'You move 25% faster while it lasts.', sym: S('<path d="M3 12h10M6 7h10M6 17h10M16 7l5 5-5 5"/>') },
        { id: 'brArmor', name: 'Thick Blood', text: 'You take 30% less damage while it lasts.', sym: '<path d="M12 2l8 3v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5z"/>' },
      ] },
  ],
  engineer: [
    { key: 'f', name: 'Turret', spell: null, at: 1, base: 'The shoulder turret comes out and fires on whatever it sees.',
      vars: [
        { id: 'over', name: 'Overclock', text: 'The turret is out for 60% as long, and fires 60% faster.', sym: S('<circle cx="12" cy="12" r="8"/><path d="M12 12l5-4"/>') },
        { id: 'watch', name: 'Long Watch', text: 'The turret stays out 80% longer; it recharges 35% slower.', sym: S('<circle cx="12" cy="12" r="8"/><path d="M12 7v5h4"/>') },
      ],
      alts: [
        { id: 'turFire', name: 'Incendiary Rounds', text: 'The turret’s shots set enemies on fire.', sym: '<path d="M12 2c1 4 6 5 6 10a6 6 0 0 1-12 0c0-3 2-5 6-10z"/>' },
        { id: 'turCd', name: 'Quick Assembly', text: 'The turret recharges 25% faster.', sym: S('<path d="M14 4l6 6-10 10H4v-6z"/>') },
      ] },
    { key: '1', name: 'Tesla Coil', spell: 'tesla', at: 1,
      vars: [
        { id: 'teslaOne', name: 'Arc Lance', text: 'Zaps one enemy three times a second, each zap 50% harder.', sym: S('<path d="M4 20L20 4"/><path d="M13 4h7v7"/>') },
        { id: 'teslaChain', name: 'Chain Coil', text: 'Each zap jumps on to two more enemies at half strength.', sym: S('<path d="M3 12l5-5 4 4 4-4 5 5"/>') },
      ],
      alts: [
        { id: 'teslaLong', name: 'Long Coil', text: 'Reaches 50% farther.', sym: S('<path d="M12 3v18M6 9l6-6 6 6"/>') },
        { id: 'teslaStun', name: 'Lockdown', text: 'Zapped enemies are stunned briefly.', sym: S('<path d="M12 3l-3 7h5l-3 7"/><circle cx="12" cy="12" r="10" opacity=".5"/>') },
      ] },
    { key: '2', name: 'Mine Field', spell: 'mines', at: 3,
      vars: [
        { id: 'minesBig', name: 'Heavy Mine', text: 'One big mine instead: three times the damage, a much bigger blast.', sym: '<circle cx="12" cy="14" r="7"/>' + S('<path d="M12 7V3"/>') },
        { id: 'minesShock', name: 'Shock Mines', text: 'The mines hit half as hard and stun everything in the blast for 2 seconds.', sym: S('<path d="M12 3l-3 7h5l-3 7"/>') },
      ],
      alts: [
        { id: 'minesMore', name: 'Extra Mines', text: 'Two more mines.', sym: '<circle cx="7" cy="14" r="4"/><circle cx="17" cy="14" r="4"/>' },
        { id: 'minesFire', name: 'Firebomb Mines', text: 'Each mine leaves fire on the ground.', sym: '<path d="M12 2c1 4 6 5 6 10a6 6 0 0 1-12 0c0-3 2-5 6-10z"/>' },
      ] },
    { key: '3', name: 'Repair Drone', spell: 'repair', at: 5,
      vars: [
        { id: 'repBurst', name: 'Patch Kit', text: 'No drone: heals 35% of your health at once.', sym: S('<rect x="4" y="6" width="16" height="12" rx="2"/><path d="M12 9v6M9 12h6"/>') },
        { id: 'repShield', name: 'Guard Drone', text: 'The drone heals half as fast, and you take 30% less damage while it flies.', sym: '<path d="M12 2l8 3v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5z"/>' },
      ],
      alts: [
        { id: 'repZap', name: 'Armed Drone', text: 'The drone zaps the nearest enemy twice a second.', sym: S('<path d="M12 3l-3 7h5l-3 7"/>') },
        { id: 'repLong', name: 'Long Battery', text: 'The drone flies 50% longer.', sym: S('<rect x="3" y="8" width="16" height="8" rx="2"/><path d="M21 11v2M6 12h6"/>') },
      ] },
    { key: '4', name: 'Orbital Ray', spell: 'orbital', at: 8,
      vars: [
        { id: 'orbSweep', name: 'Sweeping Ray', text: 'The beam follows where you aim while it burns.', sym: S('<path d="M12 2v10M5 20c2-4 12-4 14 0"/>') },
        { id: 'orbBarrage', name: 'Strike Package', text: 'Three smaller beams around the mark.', sym: S('<path d="M6 2v10M12 2v12M18 2v10"/>') },
      ],
      alts: [
        { id: 'orbFast', name: 'Quick Lock', text: 'The beam comes down after a third of a second, not nearly a second.', sym: S('<circle cx="12" cy="12" r="8"/><path d="M12 8v4l2 2"/>') },
        { id: 'orbSlow', name: 'Scorched Earth', text: 'Enemies in the beam are slowed by half.', sym: S('<path d="M3 18h18M6 14c2-3 4-3 6 0s4 3 6 0"/>') },
      ] },
  ],
  sniper: [
    // (NOTES 344) hold Q is Fall Back; the hook's row is its own, on 1 (a save's pick of Long Line or Landing Roll moves with it, meta.js)
    { key: 'f', name: 'Fall Back', spell: null, at: 1, base: 'Leap back from where you aim and leave a cloud of smoke that slows enemies for 4 seconds.',
      vars: [
        { id: 'fbFar', name: 'Long Leap', text: 'You leap half again as far.', sym: S('<path d="M4 18c4-10 12-10 16 0M16 18h4v-4"/>') },
        { id: 'fbFlash', name: 'Flash Powder', text: 'The smoke goes off with a flash: enemies in it are stunned for 1.5 seconds.', sym: S('<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M6 18l2.5-2.5M15.5 8.5L18 6"/><circle cx="12" cy="12" r="2.5"/>') },
      ],
      alts: [
        { id: 'fbCd', name: 'Light Pack', text: 'Fall Back recharges 30% faster.', sym: S('<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2"/>') },
        { id: 'fbLoad', name: 'Fresh Mags', text: 'Falling back reloads your guns.', sym: S('<rect x="8" y="3" width="8" height="18" rx="2"/><path d="M8 8h8M8 13h8"/>') },
      ] },
    { key: '1', name: 'Grappling Hook', spell: null, at: 1, base: 'Fire a hook and reel yourself in.',
      vars: [
        { id: 'line', name: 'Long Line', text: 'The grapple reaches 60% further.', sym: S('<path d="M3 21L21 3M14 3h7v7"/>') },
        { id: 'roll', name: 'Landing Roll', text: 'For 3 seconds after a grapple you take half damage.', sym: S('<circle cx="12" cy="12" r="8"/><path d="M8 12a4 4 0 0 1 8 0"/>') },
      ],
      alts: [
        { id: 'hookCd', name: 'Quick Reel', text: 'The hook recharges 40% faster.', sym: S('<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2"/>') },
        { id: 'hookSling', name: 'Slingshot', text: 'Letting go with a jump throws you 30% harder.', sym: S('<path d="M6 21V11a6 6 0 0 1 12 0v10M12 3v8"/>') },
      ] },
    { key: '2', name: 'Vortex Rift', spell: 'rift', at: 3,
      vars: [
        { id: 'riftCrush', name: 'Collapse', text: 'Holds them a second less, and 2.5 times the damage when it shuts.', sym: S('<path d="M4 4l6 6M20 4l-6 6M4 20l6-6M20 20l-6-6"/><circle cx="12" cy="12" r="2"/>') },
        { id: 'riftLong', name: 'Long Tear', text: 'Drags in twice as many, from further, and holds them a second less.', sym: S('<path d="M2 12h20"/><circle cx="6" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="18" cy="12" r="2"/>') },
      ],
      alts: [
        { id: 'riftExpose', name: 'Exposed', text: 'Enemies held in it take 25% more damage from you.', sym: S('<circle cx="12" cy="12" r="7"/><path d="M12 2v6M12 16v6M2 12h6M16 12h6"/>') },
        { id: 'riftSlow', name: 'Aftershock', text: 'When it lets go, they are slowed by half for 3 seconds.', sym: S('<path d="M3 12h4l2-5 3 10 2-5h7"/>') },
      ] },
    { key: '3', name: 'Clockwork Owl', spell: 'owl', at: 5,
      vars: [
        { id: 'owlHawk', name: 'Hawk', text: 'One bird that dives double damage, half as often.', sym: S('<path d="M2 10l10 4 10-4-10 8z"/>') },
        { id: 'owlFlock', name: 'Sparrows', text: 'Three small birds, each hitting less than half as hard.', sym: S('<path d="M3 8l4 2 4-2M13 6l4 2 4-2M8 15l4 2 4-2"/>') },
      ],
      alts: [
        { id: 'owlStun', name: 'Talons', text: 'What it dives on is stunned for a second.', sym: S('<path d="M7 4v8l-3 6M12 4v10M17 4v8l3 6"/>') },
        { id: 'owlMark', name: 'Spotter', text: 'What it dives on takes 20% more damage from you for 5 seconds.', sym: S('<circle cx="12" cy="12" r="3"/><path d="M2 12c3-6 17-6 20 0-3 6-17 6-20 0z"/>') },
      ] },
    { key: '4', name: 'Chopper Gunner', spell: 'chopper', at: 8,
      vars: [
        { id: 'chopRocket', name: 'Rocket Pods', text: 'Rockets instead of the chin gun: slower, with much bigger blasts.', sym: S('<path d="M5 19l10-10M12 4l8 8-4 1-5-5z"/>') },
        { id: 'chopLong', name: 'Long Patrol', text: 'You fly for 12 seconds, not 8, and the gun deals 20% less damage.', sym: S('<circle cx="12" cy="13" r="8"/><path d="M12 9v4h4"/>') },
      ],
      alts: [
        { id: 'chopCd', name: 'Ground Crew', text: 'Comes round 30% sooner.', sym: S('<path d="M14 4l6 6-10 10H4v-6z"/>') },
        { id: 'chopFire', name: 'Incendiary', text: 'Where the rounds land, enemies are set on fire.', sym: '<path d="M12 2c1 4 6 5 6 10a6 6 0 0 1-12 0c0-3 2-5 6-10z"/>' },
      ] },
  ],
  bomber: [
    { key: 'f', name: 'Satchel Charge', spell: null, at: 1, base: 'Throw a satchel that bounces and blows.',
      vars: [
        { id: 'cluster', name: 'Cluster Charge', text: 'The satchel is a cluster bomb: it bursts into smaller bombs.', sym: '<circle cx="12" cy="9" r="4"/><circle cx="6" cy="17" r="3"/><circle cx="18" cy="17" r="3"/>' },
        { id: 'twin', name: 'Twin Satchel', text: 'The satchel recharges 40% faster; its blast is 25% smaller.', sym: '<rect x="3" y="8" width="8" height="10" rx="2"/><rect x="13" y="8" width="8" height="10" rx="2"/>' },
      ],
      alts: [
        { id: 'satFire', name: 'Sticky Fire', text: 'The satchel leaves fire where it blows.', sym: '<path d="M12 2c1 4 6 5 6 10a6 6 0 0 1-12 0c0-3 2-5 6-10z"/>' },
        { id: 'satKnock', name: 'Big Bang', text: 'The blast throws enemies away and stuns them for a second.', sym: S('<path d="M12 12L4 4M12 12l8-8M12 12l-8 8M12 12l8 8"/>') },
      ] },
    { key: '1', name: 'Napalm', spell: 'napalm', at: 1,
      vars: [
        { id: 'napWall', name: 'Fire Wall', text: 'The fire lands in a long line across where you aim.', sym: S('<path d="M2 18h20"/>') + '<path d="M5 18c0-3 2-4 2-7 1 2 2 3 2 7zM11 18c0-3 2-4 2-7 1 2 2 3 2 7zM17 18c0-3 2-4 2-7 1 2 2 3 2 7z"/>' },
        { id: 'napSticky', name: 'Sticky Napalm', text: 'One smaller pool that burns twice as hot.', sym: '<ellipse cx="12" cy="16" rx="7" ry="3"/><path d="M12 4c1 3 4 4 4 7a4 4 0 0 1-8 0c0-2 1-4 4-7z"/>' },
      ],
      alts: [
        { id: 'napLong', name: 'Slow Burn', text: 'The fires burn twice as long.', sym: S('<circle cx="12" cy="13" r="8"/><path d="M12 9v4h4"/>') },
        { id: 'napSlow', name: 'Tar', text: 'Enemies in the splash are slowed by 40% for 3 seconds.', sym: S('<path d="M3 18h18M6 14c2-3 4-3 6 0s4 3 6 0"/>') },
      ] },
    { key: '2', name: 'Cluster Payload', spell: 'cluster', at: 3,
      vars: [
        { id: 'cluBig', name: 'Big Bomblets', text: 'Two bomblets, each twice as strong with a bigger blast, and they do not split again.', sym: '<circle cx="8" cy="12" r="5"/><circle cx="17" cy="12" r="5"/>' },
        { id: 'cluFire', name: 'Firelets', text: 'The bomblets leave fire on the ground instead of splitting again.', sym: '<path d="M12 2c1 4 6 5 6 10a6 6 0 0 1-12 0c0-3 2-5 6-10z"/>' },
      ],
      alts: [
        { id: 'cluMore', name: 'More Bomblets', text: 'Two more bomblets.', sym: '<circle cx="6" cy="12" r="3"/><circle cx="12" cy="12" r="3"/><circle cx="18" cy="12" r="3"/>' },
        { id: 'cluStun', name: 'Concussion', text: 'Bomblets stun what they hit for half a second.', sym: S('<circle cx="12" cy="12" r="3"/><path d="M5 5l2 2M19 5l-2 2M5 19l2-2M19 19l-2-2"/>') },
      ] },
    { key: '3', name: 'Mortar Barrage', spell: 'mortar', at: 5,
      vars: [
        { id: 'morCreep', name: 'Creeping Barrage', text: 'The shells land in a line walking out from you to where you aim.', sym: S('<path d="M3 20h18"/>') + '<circle cx="6" cy="16" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="18" cy="8" r="2"/>' },
        { id: 'morBig', name: 'Heavy Shell', text: 'One shell with three times the damage and a much bigger blast.', sym: '<ellipse cx="12" cy="12" rx="5" ry="8"/>' },
      ],
      alts: [
        { id: 'morMore', name: 'Extra Shells', text: 'Three more shells.', sym: '<ellipse cx="6" cy="12" rx="3" ry="5"/><ellipse cx="12" cy="12" rx="3" ry="5"/><ellipse cx="18" cy="12" rx="3" ry="5"/>' },
        { id: 'morFire', name: 'Incendiary Shells', text: 'Each shell leaves fire where it lands.', sym: '<path d="M12 2c1 4 6 5 6 10a6 6 0 0 1-12 0c0-3 2-5 6-10z"/>' },
      ] },
    { key: '4', name: 'Carpet Bomb', spell: 'carpet', at: 8,
      vars: [
        { id: 'carpetCross', name: 'Crossing Runs', text: 'A second airship crosses the first at a right angle.', sym: S('<path d="M3 12h18M12 3v18"/>') },
        { id: 'carpetFire', name: 'Firebombing', text: 'The bombs leave fire behind, and blast 20% less damage.', sym: '<path d="M12 2c1 4 6 5 6 10a6 6 0 0 1-12 0c0-3 2-5 6-10z"/>' },
      ],
      alts: [
        { id: 'carpetLong', name: 'Long Run', text: 'Bombs fall for 50% longer.', sym: S('<path d="M2 8h20"/>') + '<circle cx="5" cy="15" r="2"/><circle cx="10" cy="15" r="2"/><circle cx="15" cy="15" r="2"/><circle cx="20" cy="15" r="2"/>' },
        { id: 'carpetCd', name: 'Ground Crew', text: 'Comes round 30% sooner.', sym: S('<path d="M14 4l6 6-10 10H4v-6z"/>') },
      ] },
  ],
};
export const varSlots = (cls) => VARIANTS[cls] || null;
export const varOf = (cls, id) => { for (const sl of VARIANTS[cls] || []) { for (const v of sl.vars) if (v.id === id) return { v, sl, kind: 'var' }; for (const v of sl.alts) if (v.id === id) return { v, sl, kind: 'alt' }; } return null; };
export const varCost = (cls, id) => { const f = varOf(cls, id); return f ? (f.kind === 'var' ? VAR_COST : ALT_COST) : 0; };
export const varSvg = (sym, ink = '#17120f') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" style="color:${ink}">${sym}</svg>`;
