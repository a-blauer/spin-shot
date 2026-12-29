// (NOTES 568) The sign of a legendary perk: a coin of enamel in a gold rim, with what it works with or on (large) and what
// that does (on a small coin at its foot). The pictures are the ones on the jewelry (jewel_signs.js), and a few more.
import { GLYPH } from './jewel_signs.js';
const L = (d, w = 2.6) => `<g fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round">${d}</g>`, X = (d, w = 1.8) => `<g fill="none" stroke="var(--c)" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round">${d}</g>`;
const teeth = (n, r0, r1) => { let d = ''; for (let i = 0; i < n; i++) { const a = i * 6.2832 / n, b = a + 0.5 * 6.2832 / n, c = a + 0.86 * 6.2832 / n; d += `${i ? 'L' : 'M'}${(12 + Math.cos(a) * r0).toFixed(2)} ${(12 + Math.sin(a) * r0).toFixed(2)}L${(12 + Math.cos(b) * r1).toFixed(2)} ${(12 + Math.sin(b) * r1).toFixed(2)}L${(12 + Math.cos(c) * r0).toFixed(2)} ${(12 + Math.sin(c) * r0).toFixed(2)}`; } return d + 'z'; };
const MORE = {
  target: `<path d="M12 1.200l9 2.800v7c0 5.700-3.600 9.700-9 11.800C6.600 20.700 3 16.700 3 11V4z"/>${X('<path d="M13.600 2.600l-3.800 6 4.600 3.200-4.200 4.400 1.800 5.600"/>', 2.1)}`,   // a cracked shield: takes more
  slow: `<path d="M13.200 4.200a6.600 6.600 0 1 0 0 13.200 6.600 6.600 0 0 0 0-13.200z"/><path d="M1 13.600c1.600 0 2.600 1.200 3 2.800.6 1.800 2 2.800 4.400 2.800h13.400c.8 0 1.400.6 1.400 1.400v.6H7.600C3.600 21.200 1.800 19 1.300 16z"/>${L('<path d="M2.400 13.800L1 9.400M4.200 13.600l.8-4.400"/>', 1.6)}${X('<path d="M13.200 14.400a3.600 3.600 0 1 1 3.500-4.400c.5 2-.9 3.200-2.300 3-1.200-.2-1.700-1.200-1.300-2"/>', 1.6)}`,   // a snail
  drop: `<path d="M12 .800c3.800 6 7.600 9.600 7.600 14a7.600 7.600 0 0 1-15.200 0C4.400 10.400 8.200 6.800 12 .800z"/>${X('<path d="M8 14.800c0 2.200 1.400 3.800 3.400 4.200"/>', 2)}`,
  flame: `<path d="M12.800.600c.4 4.600 7 7 7 14a7.800 7.800 0 0 1-15.600 0c0-3.200 1.400-5.400 3.400-7.200.1 2.400 1 3.700 2.300 4.300C9.400 7.600 10.400 3.600 12.800.600z"/><path d="M12.200 13c.3 1.800 2.800 2.800 2.800 5.200a3 3 0 0 1-6 0c0-1.300.6-2.200 1.400-2.900.1.900.5 1.400 1 1.600-.2-1.500 0-2.800.8-3.900z" fill="var(--c)"/>`,
  snow: L('<path d="M12 1.400v21.200M2.800 6.700l18.400 10.600M21.200 6.700L2.800 17.300"/><path d="M9.200 2.800L12 5.400l2.800-2.600M9.200 21.200L12 18.600l2.800 2.600M2.600 10.200l3.600-1L5.200 5.600M21.400 13.800l-3.600 1 1 3.600M5.200 18.400l1-3.600-3.600-1M18.800 5.600l-1 3.600 3.600 1"/>', 2),
  bolt: '<path d="M14.400.800L3.600 13.800h6.600L7.800 23.200 20.400 9.600h-7z"/>',
  cloud: '<path d="M6.800 19.200a5.400 5.400 0 0 1-.8-10.740A7 7 0 0 1 19.300 8.700a5.400 5.400 0 0 1-.9 10.500z"/>',
  ghost: '<path d="M12 1.400a8 8 0 0 0-8 8v13.200l2.700-2.200 2.600 2.200 2.700-2.200 2.700 2.200 2.600-2.200 2.700 2.200V9.400a8 8 0 0 0-8-8z"/><g fill="var(--c)"><ellipse cx="9.200" cy="9.800" rx="1.500" ry="2.200"/><ellipse cx="14.800" cy="9.800" rx="1.500" ry="2.200"/></g>',
  seek: `${L('<path d="M2.600 20.400C2.800 11 8 6.200 16 6.600"/>', 3)}<path d="M14 1l8.600 5.800L14 12.200z"/><circle cx="18.600" cy="18.600" r="3.400"/>`,
  scatter: `${L('<path d="M12 22V9M10 22L4.600 11.200M14 22l5.400-10.800"/>', 2.6)}<path d="M12 .800l3.800 7H8.200zM1.200 5.600l7.200 3.200-6.200 4.200zM22.800 5.600l-7.200 3.200 6.200 4.200z"/>`,
  saw: `<path d="${teeth(11, 8.2, 11.4)}"/><circle cx="12" cy="12" r="3" fill="var(--c)"/>`,
  knife: '<path d="M22.600 1.400c-5.600.6-10.200 4-13.800 9.200l4.600 4.600c5.200-3.600 8.600-8.200 9.200-13.800z"/><path d="M7 10.400l6.600 6.600-1.700 1.700-2-2-5.700 5.700c-.8.8-1.900.8-2.600 0s-.8-1.800 0-2.600l5.700-5.700-2-2z"/>',
  boomerang: `<path d="M2.800 3.400C10.600 2.200 18.600 5.600 22 13.400c.9 2.200-.2 4.400-2.300 5-1.700.5-3.200-.4-4-2C13.600 12 9.800 9.500 4.200 9.700 1 9.800-.1 3.900 2.800 3.400z"/>${X('<path d="M5.400 6.600c5 0 9.400 2.200 11.800 6"/>', 1.6)}`,
  arrow: `${L('<path d="M5.600 18.400L17 7"/>', 2.8)}<path d="M22.800 1.200l-2.600 9.400-6.800-6.800z"/><path d="M1 17.400l4.600-1 2 2-1 4.600-2.200-2.400-1 .000z"/>`,
  air: `${L('<path d="M1.800 8h11.600a3.200 3.200 0 1 0-3.100-4M1.800 12.400h17.400a3 3 0 1 1-2.900 3.800M1.800 16.800h8.400a2.800 2.800 0 1 1-2.700 3.500"/>', 2.5)}`,
};
const pic = (g) => `<svg viewBox="0 0 24 24" fill="currentColor">${MORE[g] || GLYPH[g] || GLYPH.burst}</svg>`;
const HUE = { dmg: '#c9481c', crit: '#b98a12', gun: '#8a5a22', move: '#4c8f35', blue: '#2f74b4', spell: '#14857c', hp: '#b52a1c', use: '#5d4c32', poison: '#5b8a1c', fire: '#d8541a', frost: '#3a86c0', shock: '#c79a18' };
// K: a perk. The coin, `on` when it is the one the gun has
export const perkArt = (K, cls = '') => { const [c, a, b] = K.sign; return `<span class="pk ${cls}" style="--c:${HUE[c] || HUE.dmg}"><i>${pic(a)}</i>${b ? `<u>${pic(b)}</u>` : ''}</span>`; };
export const PERK_CSS = `.pk { --z: 58px; position: relative; flex: none; display: inline-grid; place-items: center; width: var(--z); height: var(--z); border-radius: 50%; color: #fff4d6;
 background: radial-gradient(circle at 36% 28%, rgba(255,255,255,.34), rgba(255,255,255,0) 46%), radial-gradient(circle at 50% 54%, color-mix(in srgb, var(--c) 82%, #fff 6%) 0 48%, color-mix(in srgb, var(--c) 66%, #1a0d04) 62%, transparent 63.500%), conic-gradient(from 210deg, #8a5a14, #ffe39a 12%, #d79a2c 26%, #fff0b8 40%, #a8701a 56%, #f6cd68 72%, #8a5a14 88%, #8a5a14);
 box-shadow: 0 calc(var(--z) * .05) calc(var(--z) * .09) rgba(20,8,0,.55), inset 0 calc(var(--z) * -.03) calc(var(--z) * .05) rgba(60,28,0,.5); }
.pk i, .pk u { display: grid; place-items: center; text-decoration: none; } .pk i svg { width: calc(var(--z) * .46); height: calc(var(--z) * .46); display: block; filter: drop-shadow(0 calc(var(--z) * .022) 0 rgba(40,14,0,.55)); }
.pk u { position: absolute; right: calc(var(--z) * -.09); bottom: calc(var(--z) * -.07); width: calc(var(--z) * .46); height: calc(var(--z) * .46); border-radius: 50%; background: radial-gradient(circle at 40% 30%, #6d4a20, #33200c 62%, #c8932e 64%, #f4d078 82%, #8a5a14); box-shadow: 0 calc(var(--z) * .03) calc(var(--z) * .05) rgba(20,8,0,.5); }
.pk u svg { width: calc(var(--z) * .25); height: calc(var(--z) * .25); display: block; } .pk.off { filter: saturate(.55) brightness(.84); }`;
if (typeof window !== 'undefined' && /[?&]test/.test(location.search)) window.__perkSigns = { perkArt, PERK_CSS, MORE };
