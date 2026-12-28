// (NOTES 219) Does this mod do anything on this gun? Some cannot: Bullet Bounce only works on bullets that hit at once,
// Projectile Speed only on things that fly, and an oddity fires its own way and takes only what its own code reads.
// The mods screen warns before you spend a socket on one. Returns '' when the mod works, else a short reason.
import { SIG } from './signatures.js';
const FLY = ['Rocket', 'Plasma', 'Grenade', 'Saw'];
const src = (name) => { const s = SIG[name]; let t = ''; if (s) for (const k in s) if (typeof s[k] === 'function') t += String(s[k]); return t; };
export function modNote(id, W) {
  if (!W) return '';
  { const own0 = SIG[W.legendOf || W.name]; if (own0 && own0.nomod && own0.nomod[id]) return own0.nomod[id]; }   // (NOTES 254) a gun can say outright that a mod does nothing on it, and why
  const sig = SIG[W.legendOf || W.name], own = !!(sig && sig.fire), code = own ? src(W.legendOf || W.name) : '', flies = FLY.includes(W.mode) || /fireProjectile/.test(code), kind = own ? 'It fires its own way' : W.mode === 'Beam' ? 'A beam' : W.mode === 'Flame' ? 'A flame' : '';
  if (W.one && (id === 'mag' || id === 'drum')) return 'This gun always holds 1 shot.';   // (NOTES 431) the Blunderbuss
  if (sig && sig.free && (id === 'mag' || id === 'drum')) return 'This gun uses no ammo.';   // (NOTES 541)
  if (sig && sig.free && (id === 'reload' || id === 'light') && !/ReloadSpeed/.test(code)) return 'This gun never reloads.';
  if (id === 'bounce') { if (/Ricochet/.test(src(W.name))) return ''; if (own) return 'This gun’s shots don’t bounce.'; if (W.mode !== 'Hitscan') return `Only bullets bounce. ${kind || 'This gun’s shots'} ${kind ? 'does' : 'do'} not.`; return ''; }
  if (id === 'pierce') { if (own && !/fireProjectile|fireHitscan|\.pierce|Pierce/.test(code)) return 'This gun’s shots don’t go through enemies.'; return ''; }
  if (id === 'speed') { if (W.mode === 'Flame' || /sprayReach/.test(code)) return ''; /* (NOTES 544) it reaches farther */ if (!flies && !/ProjSpeed/.test(code)) return own ? 'This gun has no projectiles to speed up.' : 'This gun’s bullets hit instantly, so there is nothing to speed up.'; return ''; }
  if (id === 'split') { if (own && !/pellets|Multishot/.test(code)) return 'This gun can’t fire extra projectiles.'; return ''; }
  if (id === 'head') { if (W.mode === 'Chain' || W.mode === 'Flame') return 'This gun can’t get headshots.'; return ''; }   // (NOTES 258)
  if (id === 'size') { if (own && !/fireProjectile|ProjSize/.test(code)) return 'This gun’s shots are always the same size.'; return ''; }
  return '';
}
// (NOTES 260) a keystone that would break this gun's special, or do nothing on it: '' when it works, else the reason.
// A refused keystone can still sit in the socket; it does nothing until it is on a gun that takes it.
export function keyNote(id, W) {
  if (!W) return '';
  const n = W.name, free = !!(SIG[n] && SIG[n].free), oneShot = W.mag <= 1;
  if (id === 'k_bottom') { if (free) return 'It uses no ammo.'; if (n === 'Saloon Six') return 'Its special needs the cylinder to run down.'; if (n === 'Fan of Knives') return 'Its special is the reload.'; }
  if (id === 'k_bottom' && W.one) return 'Its long reload is the price of its one huge shot.';
  if (id === 'k_through' && (n === 'Come-Back Kid' || n === 'Whaler')) return 'It already goes through everything.';
  if (id === 'k_marks') { if (['Sidewinders', 'Quarter Horse', 'Intervention'].includes(n)) return 'Its special decides its crits.'; if (W.mode === 'Chain' || W.mode === 'Flame') return 'None of its damage can land on a head.'; }
  if (id === 'k_spin') { if (n === 'Stampede') return 'Its special already builds fire rate.'; if (oneShot) return 'It fires once between reloads, so it never spins up.'; }
  return '';
}
