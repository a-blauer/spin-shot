// Mod art (NOTES 118, 120): one small lit 3D piece per mod, rendered in Blender (tools/blender/mod_icons.py) to
// public/ui/mods/<id>.webp, 256 square with a clear background. Each sits in a glow tinted by its family: handling
// amber, damage red, crit gold, projectile teal, effects violet, healing and the body green, elements their own colours.
export const MOD_HUE = {
  rate: '#ffb347', reload: '#ffb347', mag: '#ffb347',
  dmg: '#ff5a4a', crit: '#ffd24d', critx: '#ffd24d',
  split: '#5fd6ff', bounce: '#5fd6ff', pierce: '#5fd6ff', size: '#5fd6ff', speed: '#5fd6ff',
  range: '#c08bff', dur: '#c08bff', heal: '#7dff8a',
  fire: '#ff7a1a', ice: '#7fd8ff', blood: '#e0303a', shock: '#9a8cff', eldmg: '#ff9ad0',
  vit: '#7dff8a', shield: '#7fc8ff', armor: '#c9b48a', move: '#8affc1', evade: '#b8f0ff',
  reserve: '#e8c070', ammodrop: '#7fb0ff', nadedrop: '#8ad860', spellcd: '#c08bff', weaken: '#b06cff',
};
export const MOD_FAMILY = (id) => ({ rate: 'Handling', reload: 'Handling', mag: 'Handling', dmg: 'Damage', crit: 'Damage', critx: 'Damage', split: 'Projectile', bounce: 'Projectile', pierce: 'Projectile', size: 'Projectile', speed: 'Projectile', range: 'Effect', dur: 'Effect', heal: 'Effect', fire: 'Element', ice: 'Element', blood: 'Element', shock: 'Element', eldmg: 'Element', weaken: 'Element', vit: 'Body', shield: 'Body', armor: 'Body', move: 'Body', evade: 'Body', reserve: 'Body', ammodrop: 'Body', nadedrop: 'Body', spellcd: 'Body' }[id] || 'Mod');

// the picture, with its family's glow behind it unless glow is false
export function modArt(id, { glow = true } = {}) {
  const hue = MOD_HUE[id] || '#8affc1';
  const bg = glow ? `background:radial-gradient(circle at 50% 52%, color-mix(in srgb, ${hue} 48%, transparent), color-mix(in srgb, ${hue} 12%, transparent) 48%, transparent 70%);` : '';
  return `<img class="modart" src="ui/mods/${id}.webp" alt="" draggable="false" style="${bg}">`;
}
