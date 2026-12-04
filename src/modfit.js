// (NOTES 219) Does this mod do anything on this gun? Some cannot: Bullet Bounce only works on bullets that hit at once,
// Projectile Speed only on things that fly, and an oddity fires its own way and takes only what its own code reads.
// The mods screen warns before you spend a socket on one. Returns '' when the mod works, else a short reason.
import { SIG } from './signatures.js';
const FLY = ['Rocket', 'Plasma', 'Grenade', 'Saw'];
const src = (name) => { const s = SIG[name]; let t = ''; if (s) for (const k in s) if (typeof s[k] === 'function') t += String(s[k]); return t; };
export function modNote(id, W) {
  if (!W) return '';
  { const own0 = SIG[W.name]; if (own0 && own0.nomod && own0.nomod[id]) return own0.nomod[id]; }   // (NOTES 254) a gun can say outright that a mod does nothing on it, and why
  const sig = SIG[W.name], own = !!(sig && sig.fire), code = own ? src(W.name) : '', flies = FLY.includes(W.mode) || /fireProjectile/.test(code), kind = own ? 'It fires its own way' : W.mode === 'Beam' ? 'A beam' : W.mode === 'Flame' ? 'A flame' : '';
  if (id === 'bounce') { if (/Ricochet/.test(src(W.name))) return ''; if (own) return 'It fires its own way and nothing of it bounces.'; if (W.mode !== 'Hitscan') return `Only bullets bounce. ${kind || 'This gun’s shots'} ${kind ? 'does' : 'do'} not.`; return ''; }
  if (id === 'pierce') { if (own && !/fireProjectile|fireHitscan|\.pierce|Pierce/.test(code)) return 'It fires its own way and has nothing to pierce with.'; return ''; }
  if (id === 'speed') { if (!flies && !/ProjSpeed/.test(code)) return own ? 'It fires its own way and nothing of it flies faster.' : 'Its shots hit at once: there is nothing to speed up.'; return ''; }
  if (id === 'split') { if (own && !/pellets|Multishot/.test(code)) return 'It fires its own way and does not split.'; return ''; }
  if (id === 'head') { if (W.mode === 'Chain' || W.mode === 'Flame' || W.name === 'Bear Trap') return 'None of its damage can land on a head.'; return ''; }   // (NOTES 258)
  if (id === 'still') { if (sig && sig.aimKey) return 'Right-click does something else on this gun, so it never aims.'; return ''; }
  if (id === 'size') { if (own && !/fireProjectile|ProjSize/.test(code)) return 'It fires its own way and its size is fixed.'; return ''; }
  return '';
}
