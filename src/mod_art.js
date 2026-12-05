// Mod art (NOTES 268): hand-drawn 2D icons, one per mod, made in tools/icons2d (icons.py draws each as SVG with the kit's
// ink outline, flat paint and cel shadow; render.py rasterises them) to public/ui/mods/<id>.webp, 256 square with a
// clear background. (NOTES 118-120's Blender renders were replaced: they did not fit the game.) Each sits in a glow
// tinted by its family.
export const MOD_HUE = {
  rate: '#ffb347', reload: '#ffb347', mag: '#ffb347',
  dmg: '#ff5a4a', crit: '#ffd24d', critx: '#ffd24d',
  split: '#5fd6ff', bounce: '#5fd6ff', pierce: '#5fd6ff', size: '#5fd6ff', speed: '#5fd6ff',
  range: '#c08bff', dur: '#c08bff', heal: '#7dff8a',
  fire: '#ff7a1a', ice: '#7fd8ff', blood: '#e0303a', shock: '#9a8cff', eldmg: '#ff9ad0',
  vit: '#7dff8a', shield: '#7fc8ff', armor: '#c9b48a', move: '#8affc1', evade: '#b8f0ff',
  reserve: '#e8c070', ammodrop: '#7fb0ff', nadedrop: '#8ad860', spellpow: '#c89cff', spellcd: '#c08bff', weaken: '#b06cff',
  close: '#ff8a5a', far: '#ff8a5a', air: '#ff8a5a', slide: '#ff8a5a', low: '#ff8a5a', still: '#ff8a5a', giant: '#ff8a5a', head: '#ff8a5a',
  k_glass: '#d9a8ff', k_bottom: '#d9a8ff', k_through: '#d9a8ff', k_sat: '#d9a8ff', k_cull: '#d9a8ff', k_marks: '#d9a8ff', k_focus: '#d9a8ff', k_spin: '#d9a8ff',
  kindle: '#ff7a1a', brittle: '#7fd8ff', hemo: '#e0303a', overload: '#9a8cff', exploit: '#ff9ad0',
  qdraw: '#8affc1', sling: '#c08bff', bloodround: '#e0303a', holster: '#e8c070', adren: '#ff8a5a',
  heavy: '#e6d27a', hair: '#e6d27a', drum: '#e6d27a', light: '#e6d27a',
  fb_size: '#ff8a3a', fb_dot: '#ff8a3a', fb_pow: '#ff8a3a', bub_size: '#b98cff', bub_dur: '#b98cff', bub_knock: '#b98cff', st_bounce: '#8ab4ff', st_stun: '#8ab4ff', ult_dur: '#ff7ad0', ult_pow: '#ff7ad0',
};
// (NOTES 217) the spell mods have no pictures of their own yet: each borrows the nearest general mod's, in its spell's colour
const ART_OF = { spellpow: 'eldmg', fb_size: 'range', fb_dot: 'dur', fb_pow: 'fire', bub_size: 'size', bub_dur: 'dur', bub_knock: 'shield', st_bounce: 'bounce', st_stun: 'shock', ult_dur: 'dur', ult_pow: 'eldmg' };
import { modOf } from './mods.js';
export const MOD_FAMILY = (id) => (modOf(id) && modOf(id).fam) || ({ rate: 'Handling', reload: 'Handling', mag: 'Handling', dmg: 'Damage', crit: 'Damage', critx: 'Damage', split: 'Projectile', bounce: 'Projectile', pierce: 'Projectile', size: 'Projectile', speed: 'Projectile', range: 'Effect', dur: 'Effect', heal: 'Effect', fire: 'Element', ice: 'Element', blood: 'Element', shock: 'Element', eldmg: 'Element', weaken: 'Element', vit: 'Body', shield: 'Body', armor: 'Body', move: 'Body', evade: 'Body', reserve: 'Body', ammodrop: 'Body', nadedrop: 'Body', spellcd: 'Body' }[id] || (ART_OF[id] ? 'Spell' : 'Mod'));

// the picture, with its family's glow behind it unless glow is false
export function modArt(id, { glow = true } = {}) {
  const hue = MOD_HUE[id] || '#8affc1';
  const bg = glow ? `background:radial-gradient(circle at 50% 52%, color-mix(in srgb, ${hue} 48%, transparent), color-mix(in srgb, ${hue} 12%, transparent) 48%, transparent 70%);` : '';
  return `<img class="modart" src="ui/mods/${ART_OF[id] || id}.webp" alt="" draggable="false" style="${bg}">`;
}
