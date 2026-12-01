// Ability variants and alterations (NOTES 155): what Old Hobnail teaches now, in place of stat talents. Each of a
// class's five abilities (Q and the spells on 1 to 4) has
//   two variants: another way the ability works. Learn either or both; one is fitted at a time, or none (as it came)
//   two alterations: an addition to the ability that is always on once learned, whichever form it takes
// Learning costs class points; unlearning gives them back. What each one does is in spellrun.js / player.js (they ask
// Player.vari(slot) and Player.alt(id)); this file is the names, words, costs and pictures.
//   slot: { key ('q', '1'..'4'), name, spell (spells.js key, or null for Q), at (class level it opens),
//           vars: [{ id, name, text, sym }], alts: [{ id, name, text, sym }] }
export const VAR_COST = 30, ALT_COST = 20;

// a 24x24 drawing in one ink, like the spell medallions
const S = (d) => `<g fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${d}</g>`;

export const VARIANTS = {
  mage: [
    { key: 'q', name: 'Warping Blast', spell: null, at: 1, base: 'A cone of warped air that hurts and throws back what it does not kill.',
      vars: [
        { id: 'implode', name: 'Implosion', text: 'The air folds inward instead: enemies in front are pulled together to a point and dazed for a second.', sym: S('<path d="M3 4l6 6M21 4l-6 6M3 20l6-6M21 20l-6-6"/>') + '<circle cx="12" cy="12" r="3"/>' },
        { id: 'blink', name: 'Blink Blast', text: 'You warp 350 forward and the blast goes off all round where you land.', sym: S('<path d="M3 12h10M10 8l4 4-4 4"/><circle cx="18.5" cy="12" r="3.5"/>') },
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
        { id: 'feed', name: 'Drinking Skin', text: 'Every blow the bubble stops gives you a little shield (which feeds your spell power).', sym: S('<circle cx="12" cy="12" r="9"/>') + '<path d="M12 6l5 2v4c0 3-2 5-5 6-3-1-5-3-5-6V8z"/>' },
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
        { id: 'focus', name: 'Focused Magic', text: 'Every missile is one element, picked when you cast, and each hits 40% harder.', sym: '<circle cx="12" cy="12" r="4"/>' + S('<path d="M12 3v5M12 16v5M3 12h5M16 12h5"/>') },
        { id: 'prism', name: 'Prism Beams', text: 'Two beams pour from your hands and meet where you aim, changing element as they go.', sym: S('<path d="M3 20L12 8M21 20L12 8"/>') + '<circle cx="12" cy="6" r="3"/>' },
      ],
      alts: [
        { id: 'high', name: 'Higher Ground', text: 'You rise twice as high, and every missile bursts where it lands.', sym: S('<path d="M12 21V6M7 11l5-5 5 5M4 21h16"/>') },
        { id: 'feast', name: 'Feeding Frenzy', text: 'Every kill while it lasts adds a quarter of a second to it, up to 3 seconds more.', sym: S('<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/>') },
      ] },
  ],
};
export const varSlots = (cls) => VARIANTS[cls] || null;
export const varOf = (cls, id) => { for (const sl of VARIANTS[cls] || []) { for (const v of sl.vars) if (v.id === id) return { v, sl, kind: 'var' }; for (const v of sl.alts) if (v.id === id) return { v, sl, kind: 'alt' }; } return null; };
export const varCost = (cls, id) => { const f = varOf(cls, id); return f ? (f.kind === 'var' ? VAR_COST : ALT_COST) : 0; };
export const varSvg = (sym, ink = '#17120f') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" style="color:${ink}">${sym}</svg>`;
