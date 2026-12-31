// (NOTES 552) What a ring or an earring gives, as signs instead of a number: one little plate for every thing it does. A plain thing is one picture (a heart, a boot); a rule is "when this, then that",
// two pictures with an arrow between (a skull, then a round: every kill puts ammo back). The plate's colour is that of what you get. jewels.js says which lines a piece has; the words stay beside them on the sheet.
import { JEWEL, jewelStats, jewelLines, statLine } from './jewels.js';

const S = (d, w = 2.6) => `<g fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round">${d}</g>`, CUT = (d, w = 1.8) => `<g fill="none" stroke="var(--c)" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round">${d}</g>`;
const HEART = 'M12 21.2C5.6 16.6 2.4 13 2.4 8.9 2.4 5.7 4.8 3.4 7.7 3.4c1.8 0 3.4.9 4.3 2.4.9-1.5 2.5-2.4 4.3-2.4 2.9 0 5.3 2.3 5.3 5.5 0 4.1-3.2 7.7-9.6 12.3z', SHIELD = 'M12 1.8l8.8 3v7.1c0 5-3.6 8.3-8.8 10.4-5.2-2.1-8.8-5.4-8.8-10.4V4.8z';
const ROUND = (x, y = 0, k = 1) => `<path transform="translate(${x} ${y}) scale(${k})" d="M0 20.5V9.6C0 5.2 3.2 1.6 3.2 1.6s3.2 3.6 3.2 8v10.9z"/>`;
// the pictures: 24 x 24, one colour, thick enough to be read at 16
export const GLYPH = {
  heart: `<path d="${HEART}"/>`,
  crack: `<path d="${HEART}"/>${CUT('<path d="M12.6 4.6l-3 4.6 4.4 2.6-3.4 4.4 1.6 4.2"/>', 2.2)}`,
  regen: `<path d="${HEART}"/>${CUT('<path d="M12 7.6v8M8 11.6h8"/>', 2.7)}`,
  cross: '<path d="M9 2.6h6V9h6.4v6H15v6.4H9V15H2.6V9H9z"/>',
  crossup: `<path d="M6.4 6.4h5.2v5h5v5.2h-5v5H6.4v-5h-5v-5.2h5z"/>${S('<path d="M19.4 10V2.6M16.4 5.4l3-3 3 3"/>', 2.4)}`,
  plate: `<path d="M12 1.400C6.400 1.400 2.600 5.400 2.600 10.800v7.800l6.600 4V14H5.600v-3.400h12.800V14h-3.600v8.600l6.600-4v-7.800c0-5.400-3.800-9.400-9.400-9.400z"/>${CUT('<path d="M12 2.600v5"/>', 1.700)}`,
  shield: `<path d="${SHIELD}"/>${CUT('<path d="M12 5v13.800"/>', 1.7)}`,
  boot: `<path d="M9.4 2.800h6.800v8.4l4 2.300c1.900 1.100 2.600 2.500 2.600 4.700v2.400H9.400z"/>${S('<path d="M1.600 7.200h4.400M3 12h3M1.600 16.800h4.400"/>', 2.3)}`,
  dash: S('<path d="M10.600 5.400l6.600 6.600-6.600 6.600M15.600 5.400l6.600 6.600-6.600 6.600"/><path d="M1.800 8.600h4.800M1.800 15.400h4.800"/>', 2.8),
  jump: S('<path d="M5.600 12.800L12 6.400l6.400 6.400M5.600 20L12 13.600 18.400 20"/><path d="M12 2.600v0"/>', 3.200),
  reload: '<path d="M12 4a8 8 0 1 0 7.700 10.200" fill="none" stroke="currentColor" stroke-width="3.200" stroke-linecap="round"/><path d="M11.600 0l6.800 4.200-6.800 4.400z"/>',
  round: ROUND(8.800, 0.600, 1),
  rounds: `${ROUND(1.200, 3.600, 0.860)}${ROUND(9.250, 0.600, 0.990)}${ROUND(17.300, 3.600, 0.860)}`,
  crate: `<path d="M2.400 8h19.200v13H2.400z"/><path d="M4.200 3h15.600l1.800 3.600H2.400z"/>${CUT('<path d="M9.400 18.400v-4.200c0-1.900 1.300-3.400 1.300-3.400s1.300 1.500 1.300 3.400v4.200zM14 18.400v-4.200c0-1.900 1.300-3.400 1.300-3.400s1.300 1.500 1.300 3.400v4.200z" transform="translate(-.6 .4)"/>', 1.300)}`,
  wand: `<path d="M3.400 22.600l-2-2L11.800 10l2.200 2.200z"/><path d="M16 1.400l1.700 4.900 4.900 1.700-4.900 1.700L16 14.600l-1.700-4.900L9.400 8l4.900-1.700z"/><circle cx="21" cy="16.400" r="1.500"/><circle cx="7.400" cy="4" r="1.500"/>`,
  clock: `<circle cx="12" cy="12" r="10"/>${CUT('<path d="M12 6.400V12l3.800 2.600"/>', 2.500)}`,
  skull: `<path d="M12 2C6.600 2 2.900 5.700 2.900 10.500c0 3 1.400 5.200 3.500 6.500v3.200c0 .9.700 1.600 1.600 1.600h8c.9 0 1.600-.7 1.600-1.600V17c2.100-1.300 3.500-3.500 3.500-6.500C21.100 5.700 17.400 2 12 2z"/><g fill="var(--c)"><circle cx="8.300" cy="10.900" r="2.300"/><circle cx="15.700" cy="10.900" r="2.300"/><path d="M12 13.600l1.500 2.800h-3z"/></g>${CUT('<path d="M10.300 19v2.600M13.700 19v2.600"/>', 1.300)}`,
  boss: `<path d="M4.600 1.200C2 4.200 1.400 7.600 3.200 11.200c.4 3.200 1.500 5 3.300 6.200v3c0 .9.700 1.600 1.600 1.600h7.800c.9 0 1.600-.7 1.600-1.600v-3c1.800-1.200 2.900-3 3.300-6.200 1.800-3.600 1.200-7-1.400-10-.2 2.700-1.400 4.200-3.600 4.700C14.600 5.300 13.400 5 12 5s-2.600.3-3.800.9C6 5.400 4.800 3.900 4.600 1.200z"/><g fill="var(--c)"><circle cx="8.500" cy="12.200" r="2.100"/><circle cx="15.500" cy="12.200" r="2.100"/><path d="M12 14.600l1.400 2.600h-2.800z"/></g>`,
  crown: '<path d="M2 6.400l5 4.200L12 3l5 7.600 5-4.200-2 11.800H4z"/><path d="M4 19.600h16v2.400H4z"/>',
  burst: '<path d="M12 .800l2.700 6.300 6.400-2.500-2.500 6.400 4.600 2.700-5.300 1.700.9 6.200-4.800-3.700L9.400 23l-.9-6.300-6.200-.6 4.300-4-3.700-5.200 6.100.8z"/>',
  boom: `<path d="M12 .800l2.700 6.300 6.400-2.500-2.500 6.400 4.600 2.700-5.300 1.700.9 6.200-4.800-3.700L9.400 23l-.9-6.300-6.200-.6 4.300-4-3.700-5.200 6.100.8z"/><circle cx="12" cy="12.500" r="3.400" fill="var(--c)"/>`,
  gun: `<path d="M1.800 5.400h18.600l1.800 1.400v4.400h-9.400l-1 2.200c-.3.700-.9 1.100-1.700 1.100H9.200L7.600 20.400H2l2.200-9H1.800z"/>`,
  guns: `<g opacity=".45"><path transform="translate(4.600 -2.600)" d="M1.800 5.400h15.600l1.400 1.400v3.800H9.800L7 17H3l1.600-6.400H1.800z"/></g><path transform="translate(0 4.600)" d="M.8 5.400h16.600l1.600 1.400v4H9.600l-.8 1.900c-.2.500-.7.800-1.300.8l-1.300 4.700H1.400l1.900-7.400H.8z"/>`,
  swap: '<path d="M7 1.600L.9 7.400 7 13.200V9.600h14.200V5.200H7z"/><path d="M17 10.800l6.100 5.800L17 22.400v-3.600H2.800v-4.400H17z"/>',
  crit: '<circle cx="12" cy="12" r="7" fill="none" stroke="currentColor" stroke-width="2.600"/><path d="M12 .800v7M12 16.200v7M.800 12h7M16.200 12h7" stroke="currentColor" stroke-width="2.600" stroke-linecap="round"/><circle cx="12" cy="12" r="2"/>',
  head: `<circle cx="12" cy="8.600" r="7"/><path d="M2.400 23c.4-4.400 3.800-6.200 9.600-6.200s9.200 1.800 9.600 6.200z"/>${CUT('<path d="M12 4.400v8.400M7.800 8.600h8.400"/>', 1.900)}`,
  pierce: '<path d="M7.200 3h3.200v18H7.200zM13 3h3.200v18H13z"/><path d="M.8 12h16" stroke="var(--c)" stroke-width="6.400"/><path d="M1.200 12h15" stroke="currentColor" stroke-width="2.800" stroke-linecap="round"/><path d="M16 6.600l7.400 5.400-7.400 5.400z"/>',
  thorns: `<path d="M12 .600l2.500 5.700 5.600-2.700-2.300 5.800 5.700 2.600-5.700 2.600 2.300 5.800-5.600-2.700L12 23.400l-2.500-5.700-5.600 2.700 2.300-5.800L.5 12l5.700-2.600-2.300-5.800 5.600 2.700z"/><circle cx="12" cy="12" r="4" fill="var(--c)"/>`,
  feather: `<path d="M21.600 2.400c-7.400-.4-13 2.600-15.200 8.200-1 2.600-1 5-.8 7l-3.200 3.800 1.500 1.300 3.200-3.700c5 .4 9.400-1.300 11.700-5.200l-4 .4 5.200-3.400c.9-2.500 1.500-5.300 1.600-8.400z"/>${CUT('<path d="M7.400 17.200C9.800 12.600 12.800 9.400 17 7"/>', 1.500)}`,
  land: `<path d="M9 1.600h6v7.200h4.800L12 16.600 4.200 8.800H9z"/>${S('<path d="M1.800 20.600c1.700-1.900 3.400-1.900 5.100 0s3.400 1.900 5.100 0 3.400-1.900 5.100 0 3.400 1.900 5.100 0"/>', 2.300)}`,
  magnet: `<path d="M3 2.400h6v10.200a3 3 0 0 0 6 0V2.400h6v10.200a9 9 0 0 1-18 0z"/>${CUT('<path d="M3 7h6M15 7h6"/>', 1.700)}`,
  near: '<path d="M1 9.800h5.200V5.400l6 6.600-6 6.600v-4.400H1zM23 9.800h-5.200V5.400L13 12l4.800 6.600v-4.400H23z" /><path d="M12.600 3v18" stroke="var(--c)" stroke-width="1.400"/>',
  far: '<circle cx="18" cy="12" r="5" fill="none" stroke="currentColor" stroke-width="2.200"/><circle cx="18" cy="12" r="1.600"/><path d="M1.200 12h8" stroke="currentColor" stroke-width="2.800" stroke-linecap="round"/><path d="M8 7.400l5.600 4.600L8 16.600z"/>',
  below: `<path d="M12 23l-6.600-7.200h4V8.600h5.200v7.200h4z"/>${S('<path d="M2 5.600C4.600 2.600 8 2.200 12 5.200c4-3 7.400-2.600 10 .4"/>', 2.600)}`,
  anchor: `<circle cx="12" cy="4.400" r="2.500" fill="none" stroke="currentColor" stroke-width="2.200"/>${S('<path d="M12 7v14.400M7.800 11h8.400M2.800 13.400c.6 5 3.800 8 9.200 8s8.600-3 9.200-8"/><path d="M1.600 16l1.200-2.800 2.800 1.400M22.400 16l-1.200-2.800-2.800 1.400"/>', 2.500)}`,
  hurt: `<circle cx="9" cy="6" r="4.200"/><path d="M1.200 22c0-6.400 2.800-9.800 7.800-9.800 2 0 3.700.6 5 1.700L10.600 22z"/><path d="M18 8.600l1.400 3.600 3.600-1.200-1.800 3.400 2.600 2.400-3.700.4.200 3.800-2.700-2.500-3 2.300.9-3.700-3.500-1.200 3.200-2-.8-3.600 3 1.900z"/>`,
  rapid: S('<path d="M2.400 5.400L8.200 12l-5.800 6.600M9.200 5.400L15 12l-5.800 6.600M16 5.400l5.800 6.600-5.800 6.600"/>', 3),
  dice: '<path d="M4.600 2.400h14.800c1.200 0 2.200 1 2.200 2.200v14.800c0 1.200-1 2.200-2.200 2.200H4.600c-1.200 0-2.200-1-2.200-2.200V4.600c0-1.200 1-2.200 2.200-2.200z"/><g fill="var(--c)"><circle cx="7.600" cy="7.600" r="2"/><circle cx="16.400" cy="7.600" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="7.600" cy="16.400" r="2"/><circle cx="16.400" cy="16.400" r="2"/></g>',
  first: `<circle cx="12" cy="12" r="10.400"/>${CUT('<path d="M9 8.400l3.400-2.400v12"/>', 3)}`,
  stun: '<path d="M12 .800l1.900 4.500 4.800.4-3.700 3.100 1.200 4.700L12 11l-4.200 2.500L9 8.800 5.300 5.700l4.800-.4z"/><path d="M4.400 12.200l1.100 2.700 2.900.2-2.200 1.900.7 2.800-2.500-1.500-2.500 1.500.7-2.800L.4 15.100l2.900-.2zM19.600 12.200l1.100 2.700 2.900.2-2.200 1.900.7 2.800-2.500-1.500-2.500 1.500.7-2.800-2.200-1.900 2.900-.2z"/>',
  full: `<path d="M2.200 1.600h19.600v6.800H2.200z"/>${CUT('<path d="M4.600 5h14.800"/>', 2.200)}<circle cx="12" cy="14" r="3.900"/><path d="M4.800 23.400c.3-3.600 2.800-5 7.200-5s6.900 1.400 7.200 5z"/>`,
  bounce: `${S('<path d="M1.800 4.600l7 14.200 6.800-11.400"/><path d="M1.600 21.800h14.600"/>', 2.700)}<path d="M20.400 1.200l.6 8.600-7.400-4.400z"/>`,
  elems: '<path d="M7.400 1.200c.3 3 4.400 4.700 4.400 9.200a4.900 4.900 0 0 1-9.800 0c0-1.900.8-3.200 2-4.300.1 1.500.8 2.300 1.600 2.700-.4-3 .3-5.700 1.800-7.600z"/><path d="M18.200 1.400l-4.600 8h3.200l-1.600 6.200 6-8.600h-3.400z"/><g stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M10.600 16v7.200M7.500 17.800l6.200 3.600M7.500 21.400l6.200-3.600"/></g>',
  mod: `<path d="M12 1.800C5.800 1.800 1.600 5.800 1.600 10.400c0 1.700 1.500 2.800 3.600 2.800h13.600c2.100 0 3.600-1.100 3.600-2.800 0-4.600-4.200-8.600-10.400-8.600z"/><path d="M8.800 14.600h6.400l1.200 6c.2 1-.5 1.800-1.500 1.800H9.100c-1 0-1.700-.8-1.500-1.800z"/><g fill="var(--c)"><circle cx="8" cy="8.600" r="1.700"/><circle cx="13.800" cy="5.900" r="1.500"/><circle cx="17.200" cy="9.600" r="1.400"/></g>`,
  twice: `${S('<path d="M2 7l7.600 10M9.600 7L2 17"/><path d="M13.600 9c.4-2.200 2-3.400 4.200-3.400 2.400 0 4 1.400 4 3.500 0 3-4.700 5-8 9.300H22"/>', 3)}`,
  q: `<path d="M12 .800a11.200 11.200 0 1 0 0 22.400A11.200 11.200 0 0 0 12 .800z"/>${CUT('<circle cx="11.800" cy="11.400" r="4.800"/><path d="M13.400 13.800l4 4.200"/>', 2.700)}`,
};
const C = { hp: '#c8321f', plate: '#7d6a4c', blue: '#2f7fc4', move: '#4c8f35', gun: '#b9761b', spell: '#14857c', dmg: '#d4551a', crit: '#c9940f', use: '#6d5a3a' };
// what each thing is: [colour, picture] or [colour, when, then]
const SIGN = {
  MaxHealth: ['hp', 'heart'], HealthRegen: ['hp', 'regen'], HealBoost: ['hp', 'crossup'], SecondWind: ['hp', 'crack', 'cross'], Armor: ['plate', 'plate'], ShieldRegen: ['blue', 'shield'], Overheal: ['blue', 'cross', 'shield'],
  BlockChance: ['blue', 'dice', 'shield'], Bulwark: ['blue', 'clock', 'shield'], HitCap: ['blue', 'hurt', 'shield'], DashGuard: ['blue', 'dash', 'shield'], MoveSpeed: ['move', 'boot'], DashCharges: ['move', 'dash'], ExtraJumps: ['move', 'jump'], KillRush: ['move', 'skull', 'boot'],
  Glide: ['move', 'feather'], LandShock: ['dmg', 'land', 'burst'], PickupRange: ['use', 'magnet'], DropLuck: ['use', 'skull', 'crate'], ReloadSpeed: ['gun', 'reload'], ReserveAmmo: ['gun', 'rounds'], AmmoDrops: ['gun', 'crate'], SwapSpeed: ['gun', 'swap'], QuickDraw: ['dmg', 'swap', 'burst'], HolsterMod: ['gun', 'guns', 'reload'], Adrenaline: ['gun', 'hurt', 'rapid'],
  SpellPower: ['spell', 'wand', 'burst'], SpellCooldown: ['spell', 'wand', 'clock'], SpellSling: ['dmg', 'wand', 'gun'], CritChance: ['crit', 'crit'], HeadshotDamage: ['dmg', 'head', 'burst'], PierceRamp: ['dmg', 'pierce', 'burst'], Thorns: ['dmg', 'hurt', 'thorns'],
  ProxDamage: ['dmg', 'near', 'burst'], RangeDamage: ['dmg', 'far', 'burst'], AltDamage: ['dmg', 'below', 'burst'], SpeedBonus: ['dmg', 'boot', 'burst'], HurtDamage: ['dmg', 'crack', 'burst'], StillBuild: ['dmg', 'anchor', 'burst'], EliteDamage: ['dmg', 'crown', 'burst'], BossDamage: ['dmg', 'boss', 'burst'],
  FullHealthDamage: ['dmg', 'full', 'burst'], EliteBlast: ['dmg', 'crown', 'boom'], OpenerStun: ['crit', 'first', 'stun'],
  swapReload: ['gun', 'swap', 'round'], healAmmo: ['gun', 'cross', 'round'], critFree: ['gun', 'crit', 'round'], killRounds: ['gun', 'skull', 'round'], castReload: ['gun', 'wand', 'reload'], bounceFull: ['dmg', 'bounce', 'burst'], contagion: ['dmg', 'skull', 'elems'], overkill: ['dmg', 'skull', 'burst'],
  twinMod: ['use', 'mod', 'twice'], killQ: ['use', 'skull', 'q'], spellElems: ['spell', 'wand', 'elems'], spellCrit: ['spell', 'wand', 'crit'], spellKillCd: ['spell', 'skull', 'clock'],
};
const svg = (g) => `<svg viewBox="0 0 24 24" fill="currentColor">${GLYPH[g]}</svg>`, ARROW = '<svg class="ar" viewBox="0 0 8 12"><path d="M1.400 1.600L6.600 6l-5.200 4.400z" fill="currentColor"/></svg>';
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const sign = (key, say = '') => { const q = SIGN[key]; return q ? `<span class="jsg"${say ? ` title="${esc(say)}"` : ''} style="--c:${C[q[0]]}">${svg(q[1])}${q[2] ? ARROW + svg(q[2]) : ''}</span>` : ''; };
const COMMON = ['MaxHealth', 'Armor', 'ShieldRegen'];
// everything a piece gives, line by line as on its sheet: [[keys], words]
export function jewelRows(it, lv) {
  const B = JEWEL[it.b]; if (!B) return []; const quiet = (B.quiet || '').split(' ').filter(Boolean), st = lv === undefined ? jewelStats(it) : jewelStats(it, lv), out = st.filter(([s]) => !quiet.includes(s) && statLine(s, 1)).map(([s, v]) => [[s], statLine(s, v)]);
  if (B.say) { const L = lv === undefined ? jewelLines(it) : jewelLines(it, lv); out.push([B.perk ? [B.perk] : quiet, L[L.length - 1]]); } return out;
}
// its plates in a row: what sets it apart first, then health, armor and shield. room: how many pictures there is room for (over a finger: two); what does not fit is left out from the end
export function jewelSigns(it, cls = '', room = 99) {
  const R = []; for (const [K, t] of jewelRows(it)) for (const k of K) if (SIGN[k] && !R.some((q) => q[0] === k)) R.push([k, t]);
  R.sort((a, b) => COMMON.includes(a[0]) - COMMON.includes(b[0])); let n = 0; const T = R.filter(([k], i) => (n += SIGN[k][2] ? 2 : 1) <= room || !i); return R.length ? `<span class="jsr ${cls}">${T.map(([k, t]) => sign(k, t)).join('')}</span>` : '';
}
export const SIGN_CSS = `.jsr { display: inline-flex; align-items: center; gap: 3px; flex-wrap: wrap; justify-content: center; } .jsg { --h: 24px; display: inline-flex; align-items: center; gap: 1px; height: var(--h); padding: 0 calc(var(--h) * .18); border-radius: calc(var(--h) * .32); background: var(--c); color: #fff6df; box-shadow: inset 0 calc(var(--h) * -.1) 0 rgba(0,0,0,.22), 0 0 0 1.5px rgba(24,14,5,.8); vertical-align: middle; flex: none; } .jsg svg { width: calc(var(--h) * .72); height: calc(var(--h) * .72); display: block; flex: none; } .jsg svg.ar { width: calc(var(--h) * .26); height: calc(var(--h) * .4); opacity: .85; }`;
if (typeof window !== 'undefined' && /[?&]test/.test(location.search)) window.__jsigns = { GLYPH, SIGN, sign, jewelSigns, jewelRows, SIGN_CSS, JEWEL };
