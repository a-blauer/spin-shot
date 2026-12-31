// (NOTES 480) What class points buy besides an ability's forms and additions: ranks in the few things that matter to that one
// ability. A sentry gets fire rate, time and sight; a fireball gets impact, blast and burn. An ability starts at about 80%
// of what it was before this and ends at about 140%, whichever it is, so no ability can run away from the others: one that
// has two things that make it deal more gets bigger steps in each than one that has three.
//   { id, name, text, v: what it is at rank 0, 1, 2 ... (times the ability's own number, unless `flat`),
//     base: the number it works on, by form ({ '': 3, steady: 4 }) or one for all; left out, the page shows a share
//     unit, flat (v is the number itself), forms: { form: { name, text, base, k: how much of it counts } } where a form uses it for something else,
//     not: [forms it does nothing for] }
// The code asks Player.up(slot, id); a class's `cd` rows are asked for by the recharge itself (Player.upCd).
import { COOL } from './cooldowns.js';
export const UP_COST = { 2: [20, 30], 3: [10, 15, 25], 4: [5, 10, 15, 20] };   // by how many ranks there are: 50 for all of any row
const T = (id, name, text, lo, hi, o = {}) => ({ id, name, text, v: Array.isArray(lo) ? lo : [0, 1, 2, 3, 4].map((r) => lo + (hi - lo) * r / 4), ...(Array.isArray(lo) ? hi || {} : o) });
const cd = (cls, key, lo, hi, name = 'Cooldown', text = 'Shorter cooldown.', forms = null) => { const b = COOL[cls][key]; return T('cd', name, text, lo, hi, { base: forms ? { '': b, ...Object.fromEntries(Object.entries(forms).map(([f, k]) => [f, b * k])) } : b, unit: 's' }); };   // (NOTES 589) forms: { form: times as long }

export const UPS = {
  gunner: {
    q: [T('dmg', 'Damage', 'More damage.', 0.89, 1.18), cd('gunner', 'q', 1.1, 0.86), T('reach', 'Range', 'More range.', 0.88, 1.2)],
    1: [T('rate', 'Fire rate', 'You fire faster while it’s active.', 0.84, 1.24, { base: 30, unit: '%', plus: true, forms: { steady: { name: 'Damage', text: 'Your shots deal more damage while it’s active.', base: 25 }, bstorm: { name: 'Damage', text: 'Each of the 3 bullets deals more damage.', base: 0, k: 0.4 } } }),
      T('time', 'Duration', 'Lasts longer.', 0.9, 1.14, { base: { '': 3, steady: 4 }, unit: 's' }), T('haste', 'Move speed', 'You move faster while it’s active.', 0, 16, { flat: true, unit: '%', plus: true })],
    2: [T('rate', 'Fire rate', 'The turret fires faster.', 0.87, 1.2), T('time', 'Duration', 'The turret lasts longer.', 0.88, 1.17, { base: { '': 20, twin: 15, mortar: 20 }, unit: 's' }), T('range', 'Range', 'The turret targets enemies from farther away.', 0.85, 1.25)],
    3: [T('power', 'Damage', 'Your shots deal more damage while it’s active.', 0.9, 1.15, { base: { '': 20, pierceI: 15, boomI: 30 }, unit: '%', plus: true, forms: { boomI: { name: 'Explosion damage', text: 'The explosions deal more of the shot’s damage.' } } }),
      T('time', 'Duration', 'Lasts longer.', 0.9, 1.15, { base: 10, unit: 's' }), T('el', 'Element chance', 'Your shots trigger the element more often.', 0.85, 1.3, { forms: { boomI: { name: 'Explosion size', text: 'Bigger explosions.' } }, not: ['pierceI'] })],
    4: [T('time', 'Duration', 'Lasts longer.', 0.9, 1.13, { base: { '': 15, bottomless: 10 }, unit: 's' }), T('off', 'Left gun damage', 'The left gun deals more damage.', 0.9, 1.12), cd('gunner', 4, 1.05, 0.9)],
  },
  mage: {
    q: [T('dmg', 'Damage', 'More damage.', 0.89, 1.18), cd('mage', 'q', 1.1, 0.86), T('reach', 'Range', 'More range.', 0.88, 1.2)],
    1: [T('dmg', 'Damage', 'The explosion deals more damage.', 0.9, 1.14), T('size', 'Explosion size', 'Bigger explosion.', 0.93, 1.1), T('burn', 'Burn damage', 'Burning enemies take more damage.', 0.8, 1.4)],
    2: [T('time', 'Duration', 'Lasts longer.', 0.88, 1.16, { base: { '': 3, mirror: 2.1, sanct: 5 }, unit: 's' }), T('sting', 'Damage', 'Enemies that touch the bubble take more damage.', 0.8, 1.5, { not: ['sanct'] }), cd('mage', 2, 1.08, 0.88)],
    3: [T('dmg', 'Damage', 'Each strike deals more damage.', 0.89, 1.16), T('rate', 'Strike rate', 'Lightning strikes more often.', 0.89, 1.17), T('size', 'Size', 'Covers a bigger area.', 0.9, 1.15)],
    4: [T('dmg', 'Damage', 'Each missile deals more damage.', 0.92, 1.1), T('time', 'Duration', 'Lasts longer.', 0.92, 1.12, { base: 6, unit: 's' }), cd('mage', 4, 1.05, 0.9)],
  },
  gunslinger: {
    q: [T('dmg', 'Damage', 'More damage.', 0.89, 1.18), T('mark', 'Mark', 'Marked enemies take more damage from you.', 0.8, 1.4, { base: 20, unit: '%', plus: true }), cd('gunslinger', 'q', 1.1, 0.86)],
    1: [T('shots', 'Shots', 'Fires 1 more shot.', [5, 6, 7], { flat: true }), T('dmg', 'Damage', 'Each shot deals more damage.', 0.9, 1.1), cd('gunslinger', 1, 1.05, 0.9)],
    2: [T('time', 'Duration', 'Lasts longer.', 0.88, 1.17, { base: { '': 8, ricLong: 16 }, unit: 's' }), T('dmg', 'Bounce damage', 'Bounces deal more of the shot’s damage.', 0.86, 1.18, { base: { '': 70, ricWide: 35, ricLong: 46 }, unit: '%' }), T('reach', 'Bounce range', 'Bullets bounce to enemies farther away.', 0.85, 1.3)],
    3: [cd('gunslinger', 3, 1.12, 0.82, undefined, undefined, { qhShot: 1.5 }), T('rate', 'Fire rate', 'You fire faster for 3 seconds after the reload.', 0, 16, { flat: true, unit: '%', plus: true })],
    4: [T('marks', 'Targets', 'Marks 1 more enemy.', [8, 9, 10, 11, 12], { flat: true }), T('dmg', 'Damage', 'Each shot deals more damage.', 0.93, 1.08), cd('gunslinger', 4, 1.05, 0.92)],
  },
  brawler: {
    f: [T('dmg', 'Damage', 'More damage.', 0.89, 1.18), T('far', 'Distance', 'You charge farther.', 0.88, 1.24), cd('brawler', 'f', 1.1, 0.86)],
    1: [T('dmg', 'Damage', 'More damage.', 0.9, 1.14), T('size', 'Size', 'A bigger wave that goes farther.', 0.93, 1.12), cd('brawler', 1, 1.06, 0.9)],
    2: [T('dmg', 'Blade damage', 'The blades deal more damage.', 0.92, 1.1), T('time', 'Duration', 'Lasts longer.', 0.92, 1.12, { base: { '': 3, wwLong: 6 }, unit: 's' }), T('size', 'Size', 'The blades circle farther out.', 0.95, 1.08)],
    3: [T('stun', 'Stun', 'Longer stun.', 0.8, 1.35, { base: 1.5, unit: 's', forms: { bcRage: { name: 'Damage bonus', text: 'A bigger damage bonus.', base: 30, unit: '%', plus: true }, bcFear: { name: 'Slow', text: 'Longer slow.', base: 4 } } }), T('guard', 'Damage reduction', 'You take less damage while it’s active.', 0.82, 1.22, { base: 40, unit: '%' }), T('reach', 'Range', 'More range.', 0.88, 1.25)],
    4: [T('time', 'Duration', 'Lasts longer.', 0.9, 1.14, { base: { '': 8, brLong: 12 }, unit: 's' }), T('dmg', 'Blade damage', 'The katana deals more damage.', 0.9, 1.14, { forms: { brFist: { name: 'Damage', text: 'You deal more damage while it’s active.', base: 50, unit: '%', plus: true } } }), T('heal', 'Healing', 'Each hit heals you more.', 0.8, 1.3, { base: 2, unit: '%', not: ['brFist'] })],
  },
  engineer: {
    f: [T('rate', 'Fire rate', 'The turret fires faster.', 0.9, 1.15), T('dmg', 'Damage', 'The turret deals more damage.', 0.94, 1.08), T('time', 'Duration', 'The turret lasts longer.', 0.92, 1.12, { base: { '': 10, over: 6, watch: 18 }, unit: 's' })],
    1: [T('dmg', 'Zap damage', 'Each zap deals more damage.', 0.91, 1.12), T('rate', 'Zap rate', 'Zaps more often.', 0.91, 1.12), T('time', 'Duration', 'Lasts longer.', 0.93, 1.1, { base: 8, unit: 's' })],
    2: [T('dmg', 'Damage', 'The mines deal more damage.', 0.89, 1.17), T('size', 'Explosion size', 'Bigger explosions.', 0.94, 1.1), T('sense', 'Trigger range', 'Mines are triggered from farther away.', 0.85, 1.35)],
    3: [T('heal', 'Healing', 'Heals you faster.', 0.9, 1.13, { base: { '': 5, repShield: 2.5, repBurst: 35 }, unit: '% a second', forms: { repBurst: { unit: '%', text: 'Heals you more.' } } }), T('time', 'Duration', 'Lasts longer.', 0.92, 1.13, { base: 8, unit: 's', not: ['repBurst'] }), cd('engineer', 3, 1.05, 0.92)],
    4: [T('dmg', 'Damage', 'More damage.', 0.93, 1.1), T('time', 'Duration', 'The beam lasts longer.', 0.93, 1.12, { base: 2.4, unit: 's' }), T('size', 'Beam size', 'A wider beam.', 0.95, 1.07)],
  },
  sniper: {
    f: [T('smoke', 'Smoke duration', 'The smoke lasts longer.', 0.8, 1.5, { base: 4, unit: 's', forms: { fbFar: { name: 'Distance', text: 'You jump farther.', base: 0, k: 0.4 }, fbFlash: { name: 'Stun', text: 'Longer stun.', base: 1.5 } } }), T('slow', 'Slow', 'The smoke slows enemies more.', 0.8, 1.3, { base: 50, unit: '%', forms: { fbFlash: { name: 'Flash size', text: 'The flash reaches farther.', base: 0, k: 0.6 } }, not: ['fbFar'] }), cd('sniper', 'f', 1.1, 0.84)],
    1: [T('reach', 'Range', 'The hook reaches farther.', 0.86, 1.25), T('pull', 'Speed', 'The hook pulls you faster.', 0.9, 1.2, { forms: { line: { name: 'Speed', text: 'The hook pulls enemies in faster.' } } }), cd('sniper', 1, 1.12, 0.78)],
    2: [T('got', 'Enemies', 'Pulls in 1 more enemy.', [6, 7, 8, 9], { flat: true }), T('hold', 'Hold time', 'Holds enemies longer.', 0.88, 1.2, { base: { '': 3, riftCrush: 2, riftLong: 2 }, unit: 's' }), T('dmg', 'Closing damage', 'Deals more damage when it closes.', 0.85, 1.4)],
    3: [cd('sniper', 3, 1.1, 0.87, 'Dive cooldown', 'The owl dives more often.', { owlHawk: 2 }), T('dmg', 'Damage', 'Dives deal more damage.', 0.9, 1.14), T('size', 'Dive size', 'Dives hit enemies in a bigger area.', 0.9, 1.2)],
    4: [T('dmg', 'Damage', 'Each shot deals more damage.', 0.93, 1.1), T('size', 'Explosion size', 'Bigger explosions.', 0.95, 1.07), T('time', 'Duration', 'Lasts longer.', 0.93, 1.12, { base: { '': 8, chopLong: 12 }, unit: 's' })],
  },
  bomber: {
    f: [T('dmg', 'Damage', 'More damage.', 0.93, 1.1), T('size', 'Explosion size', 'A bigger explosion.', 0.95, 1.07), cd('bomber', 'f', 1.06, 0.9)],
    1: [T('heat', 'Fire damage', 'The fire deals more damage.', 0.92, 1.1), T('time', 'Duration', 'The ground burns longer.', 0.9, 1.14, { base: 5, unit: 's' }), T('size', 'Fire size', 'The fire covers a bigger area.', 0.95, 1.07)],
    2: [T('dmg', 'Damage', 'The small bombs deal more damage.', 0.92, 1.1), T('size', 'Explosion size', 'Bigger explosions.', 0.95, 1.07), cd('bomber', 2, 1.08, 0.88, 'Cooldown', 'Shorter cooldown.')],
    3: [T('dmg', 'Damage', 'The shells deal more damage.', 0.92, 1.1), T('size', 'Explosion size', 'Bigger explosions.', 0.95, 1.07), cd('bomber', 3, 1.06, 0.9)],
    4: [T('dmg', 'Damage', 'The bombs deal more damage.', 0.92, 1.1), T('size', 'Explosion size', 'Bigger explosions.', 0.95, 1.07), T('rate', 'Bomb rate', 'The airship drops bombs faster.', 0.93, 1.12)],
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
