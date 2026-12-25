// (NOTES 480) What class points buy besides an ability's forms and additions: ranks in the few things that matter to that one
// ability. A sentry gets fire rate, time and sight; a fireball gets impact, blast and burn. An ability starts at about 80%
// of what it was before this and ends at about 140%, whichever it is, so no ability can run away from the others: one that
// has two things that make it deal more gets bigger steps in each than one that has three.
//   { id, name, text, v: what it is at rank 0, 1, 2 ... (times the ability's own number, unless `flat`),
//     base: the number it works on, by form ({ '': 3, steady: 4 }) or one for all; left out, the page shows a share
//     unit, flat (v is the number itself), forms: { form: { name, text, base, k: how much of it counts } } where a form uses it for something else,
//     not: [forms it does nothing for] }
// The code asks Player.up(slot, id); a class's `cd` rows are asked for by the recharge itself (Player.upCd).
export const UP_COST = { 2: [20, 30], 3: [10, 15, 25], 4: [5, 10, 15, 20] };   // by how many ranks there are: 50 for all of any row
const T = (id, name, text, lo, hi, o = {}) => ({ id, name, text, v: Array.isArray(lo) ? lo : [0, 1, 2, 3, 4].map((r) => lo + (hi - lo) * r / 4), ...(Array.isArray(lo) ? hi || {} : o) });
const cd = (base, lo, hi, name = 'Recharge', text = 'It is ready again sooner.') => T('cd', name, text, lo, hi, { base, unit: 's' });

export const UPS = {
  gunner: {
    q: [T('dmg', 'Damage', 'The blast hits harder.', 0.89, 1.18), cd(6, 1.1, 0.86), T('reach', 'Reach', 'The blast goes farther.', 0.88, 1.2)],
    1: [T('rate', 'Fire rate', 'You fire faster while it lasts.', 0.84, 1.24, { base: 30, unit: '%', plus: true, forms: { steady: { name: 'Damage', text: 'Your shots hit harder while it lasts.', base: 25 }, bstorm: { name: 'Damage', text: 'Each of the three rounds hits harder.', base: 0, k: 0.4 } } }),
      T('time', 'Duration', 'It lasts longer.', 0.9, 1.14, { base: { '': 3, steady: 4 }, unit: 's' }), T('haste', 'Quick feet', 'You move faster while it lasts.', 0, 16, { flat: true, unit: '%', plus: true })],
    2: [T('rate', 'Fire rate', 'It fires faster.', 0.87, 1.2), T('time', 'Duration', 'It stands longer.', 0.88, 1.17, { base: { '': 20, twin: 15, mortar: 20 }, unit: 's' }), T('range', 'Sight', 'It sees enemies from farther away.', 0.85, 1.25)],
    3: [T('power', 'Damage', 'Your shots hit harder while it lasts.', 0.9, 1.15, { base: { '': 20, pierceI: 15, boomI: 30 }, unit: '%', plus: true, forms: { boomI: { name: 'Blast damage', text: 'The bursts hurt more, as a share of the shot.' } } }),
      T('time', 'Duration', 'It lasts longer.', 0.9, 1.15, { base: 10, unit: 's' }), T('el', 'Element chance', 'Your shots set the element off more often.', 0.85, 1.3, { forms: { boomI: { name: 'Blast size', text: 'The bursts are wider.' } }, not: ['pierceI'] })],
    4: [T('time', 'Duration', 'Both guns stay out longer.', 0.9, 1.13, { base: { '': 15, bottomless: 10 }, unit: 's' }), T('off', 'Left gun damage', 'The gun in your left hand hits harder.', 0.9, 1.12), cd(150, 1.05, 0.9)],
  },
  mage: {
    q: [T('dmg', 'Damage', 'The blast hits harder.', 0.89, 1.18), cd(6, 1.1, 0.86), T('reach', 'Reach', 'The blast goes farther.', 0.88, 1.2)],
    1: [T('dmg', 'Impact', 'The burst hits harder.', 0.9, 1.14), T('size', 'Blast size', 'The burst is wider.', 0.93, 1.1), T('burn', 'Burn', 'The fire on what it hits burns hotter.', 0.8, 1.4)],
    2: [T('time', 'Duration', 'It lasts longer.', 0.88, 1.16, { base: { '': 3, sanct: 5 }, unit: 's' }), T('sting', 'Touch', 'Enemies that touch it are hurt more.', 0.8, 1.5, { not: ['sanct'] }), cd(15, 1.08, 0.88)],
    3: [T('dmg', 'Damage', 'Every strike hits harder.', 0.89, 1.16), T('rate', 'Strike rate', 'It strikes more often.', 0.89, 1.17), T('size', 'Width', 'It reaches enemies farther from its middle.', 0.9, 1.15)],
    4: [T('dmg', 'Damage', 'Every missile hits harder.', 0.92, 1.1), T('time', 'Duration', 'You stay up longer.', 0.92, 1.12, { base: 6, unit: 's' }), cd(90, 1.05, 0.9)],
  },
  gunslinger: {
    q: [T('dmg', 'Damage', 'The strike hits harder.', 0.89, 1.18), T('mark', 'Mark', 'Marked enemies take more damage from you.', 0.8, 1.4, { base: 20, unit: '%', plus: true }), cd(5, 1.1, 0.86)],
    1: [T('shots', 'Shots', 'One more shot in the fan.', [5, 6, 7], { flat: true }), T('dmg', 'Damage', 'Every shot hits harder.', 0.9, 1.1), cd(8, 1.05, 0.9)],
    2: [T('time', 'Duration', 'It lasts longer.', 0.88, 1.17, { base: { '': 8, ricLong: 16 }, unit: 's' }), T('dmg', 'Bounce damage', 'The bounce keeps more of the shot’s damage.', 0.86, 1.18, { base: 70, unit: '%' }), T('reach', 'Bounce reach', 'Bounces find enemies farther away.', 0.85, 1.3)],
    3: [cd(10, 1.12, 0.82, 'Recharge', 'It works again sooner.'), T('rate', 'Hot hands', 'You fire faster for 3 seconds after it.', 0, 16, { flat: true, unit: '%', plus: true })],
    4: [T('marks', 'Marks', 'It marks one more enemy.', [8, 9, 10, 11, 12], { flat: true }), T('dmg', 'Damage', 'Every shot hits harder.', 0.93, 1.08), cd(30, 1.05, 0.92)],
  },
  brawler: {
    f: [T('dmg', 'Damage', 'The charge hits harder.', 0.89, 1.18), T('far', 'Distance', 'You charge farther.', 0.88, 1.24), cd(7, 1.1, 0.86)],
    1: [T('dmg', 'Damage', 'The wave hits harder.', 0.9, 1.14), T('size', 'Size', 'The wave is wider and goes farther.', 0.93, 1.12), cd(6, 1.06, 0.9)],
    2: [T('dmg', 'Blade damage', 'The blades cut deeper.', 0.92, 1.1), T('time', 'Duration', 'They spin longer.', 0.92, 1.12, { base: { '': 3, wwLong: 6 }, unit: 's' }), T('size', 'Ring', 'They circle wider around you.', 0.95, 1.08)],
    3: [T('stun', 'Stun', 'Enemies stay stunned longer.', 0.8, 1.35, { base: 1.5, unit: 's', forms: { bcRage: { name: 'Rage', text: 'You deal more damage after it.', base: 30, unit: '%', plus: true }, bcFear: { name: 'Slow', text: 'Enemies stay slowed longer.', base: 4 } } }), T('guard', 'Toughness', 'You take less damage after it.', 0.82, 1.22, { base: 40, unit: '%' }), T('reach', 'Reach', 'More enemies hear it.', 0.88, 1.25)],
    4: [T('time', 'Duration', 'The rage lasts longer.', 0.9, 1.14, { base: { '': 8, brLong: 12 }, unit: 's' }), T('dmg', 'Blade damage', 'The katana cuts deeper.', 0.9, 1.14, { forms: { brFist: { name: 'Damage', text: 'Everything you do hits harder while it lasts.', base: 50, unit: '%', plus: true } } }), T('heal', 'Healing', 'Every swing that lands heals you more.', 0.8, 1.3, { base: 2, unit: '%', not: ['brFist'] })],
  },
  engineer: {
    f: [T('rate', 'Fire rate', 'The turret fires faster.', 0.9, 1.15), T('dmg', 'Damage', 'Its shots hit harder.', 0.94, 1.08), T('time', 'Duration', 'The turret stays out longer.', 0.92, 1.12, { base: { '': 10, over: 6, watch: 18 }, unit: 's' })],
    1: [T('dmg', 'Zap damage', 'Every zap hits harder.', 0.91, 1.12), T('rate', 'Zap rate', 'It zaps more often.', 0.91, 1.12), T('time', 'Duration', 'The coil stays out longer.', 0.93, 1.1, { base: 8, unit: 's' })],
    2: [T('dmg', 'Damage', 'The mines blow harder.', 0.89, 1.17), T('size', 'Blast size', 'The mines blow wider.', 0.94, 1.1), T('sense', 'Trigger range', 'Mines leap at enemies from farther away.', 0.85, 1.35)],
    3: [T('heal', 'Healing', 'It heals you faster.', 0.9, 1.13, { base: { '': 5, repShield: 2.5, repBurst: 35 }, unit: '% a second', forms: { repBurst: { unit: '%', text: 'It heals you more.' } } }), T('time', 'Flight time', 'The drone flies longer.', 0.92, 1.13, { base: 8, unit: 's', not: ['repBurst'] }), cd(26, 1.05, 0.92)],
    4: [T('dmg', 'Damage', 'The beam burns hotter.', 0.93, 1.1), T('time', 'Burn time', 'The beam burns longer.', 0.93, 1.12, { base: 2.4, unit: 's' }), T('size', 'Beam width', 'The beam is wider.', 0.95, 1.07)],
  },
  sniper: {
    f: [T('smoke', 'Smoke', 'The smoke hangs longer.', 0.8, 1.5, { base: 4, unit: 's' }), T('slow', 'Slow', 'The smoke slows enemies more.', 0.8, 1.3, { base: 50, unit: '%' }), cd(8, 1.1, 0.84)],
    1: [T('reach', 'Line', 'The hook reaches farther.', 0.86, 1.25), T('pull', 'Reel', 'It pulls you in faster.', 0.9, 1.2), cd(3, 1.12, 0.78)],
    2: [T('got', 'Enemies', 'It drags in one more enemy.', [4, 5, 6, 7], { flat: true }), T('hold', 'Hold', 'It holds them longer.', 0.88, 1.2, { base: { '': 3, riftCrush: 2, riftLong: 2 }, unit: 's' }), T('dmg', 'Closing damage', 'It hurts them more as it shuts.', 0.85, 1.4)],
    3: [cd({ '': 3, owlHawk: 6 }, 1.1, 0.87, 'Dives', 'The owl dives more often.'), T('dmg', 'Damage', 'Its dives hit harder.', 0.9, 1.14), T('size', 'Sweep', 'A dive hurts more of the enemies around.', 0.9, 1.2)],
    4: [T('dmg', 'Damage', 'Every round hits harder.', 0.93, 1.1), T('size', 'Blast size', 'The rounds burst wider.', 0.95, 1.07), T('time', 'Flight time', 'You fly longer.', 0.93, 1.12, { base: { '': 8, chopLong: 12 }, unit: 's' })],
  },
  bomber: {
    f: [T('dmg', 'Damage', 'The satchel hits harder.', 0.93, 1.1), T('size', 'Blast size', 'The satchel blows wider.', 0.95, 1.07), cd(12, 1.06, 0.9)],
    1: [T('heat', 'Heat', 'The fire burns hotter.', 0.92, 1.1), T('time', 'Burn time', 'The ground burns longer.', 0.9, 1.14, { base: 5, unit: 's' }), T('size', 'Pool size', 'The fire spreads wider.', 0.95, 1.07)],
    2: [T('dmg', 'Damage', 'The bomblets hit harder.', 0.92, 1.1), T('size', 'Blast size', 'The bomblets blow wider.', 0.95, 1.07), cd(4, 1.08, 0.88, 'Recharge', 'Your next grenade can throw them sooner.')],
    3: [T('dmg', 'Damage', 'The shells hit harder.', 0.92, 1.1), T('size', 'Blast size', 'The shells blow wider.', 0.95, 1.07), cd(14, 1.06, 0.9)],
    4: [T('dmg', 'Damage', 'The bombs hit harder.', 0.92, 1.1), T('size', 'Blast size', 'The bombs blow wider.', 0.95, 1.07), T('rate', 'Bomb rate', 'The airship drops bombs faster.', 0.93, 1.12)],
  },
};
export const upsOf = (cls, key) => (UPS[cls] && UPS[cls][key]) || [];
export const upOf = (cls, key, id) => upsOf(cls, key).find((U) => U.id === id) || null;
export const upMax = (U) => U.v.length - 1;
export const upCost = (U, rank) => UP_COST[upMax(U)][rank];   // of the rank after this one
export const upVal = (U, rank) => U.v[Math.max(0, Math.min(upMax(U), rank | 0))];
// all there is to buy for one class, for the tests and the notes
export const upTotal = (cls) => Object.values(UPS[cls] || {}).flat().reduce((a, U) => a + UP_COST[upMax(U)].reduce((x, y) => x + y, 0), 0);
// the name, the words and the numbers of a row in this form: { name, text, now, next, off }
export function upSay(U, rank, form = '') {
  const F = (U.forms && U.forms[form]) || {}, off = !!(U.not && U.not.includes(form)), unit = F.unit !== undefined ? F.unit : U.unit || '', plus = F.plus !== undefined ? F.plus : U.plus && !(F.unit !== undefined);
  let base = F.base !== undefined ? F.base : U.base; if (base && typeof base === 'object') base = base[form] !== undefined ? base[form] : base[''];
  const num = (x, u) => { const d = u === 's' ? (x >= 20 ? 0 : 1) : Math.abs(x) < 10 && u[0] === '%' && !plus ? 1 : 0; return x.toFixed(d).replace(/\.0$/, '') + (u === 's' ? ' s' : u); };
  const at = (r) => { const v = upVal(U, r); if (U.flat) return (plus && v ? '+' : '') + num(v, unit); if (base) return (plus ? '+' : '') + num(base * v, unit); const w = (x) => 1 + (x - 1) * (F.k || 1), k = Math.round((w(v) / w(U.v[0]) - 1) * 100); return r ? `+${k}%` : 'Base'; };
  return { name: F.name || U.name, text: F.text || U.text, off, now: at(rank), next: rank < upMax(U) ? at(rank + 1) : '' };
}
