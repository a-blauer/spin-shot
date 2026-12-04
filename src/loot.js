import { modLine } from './mods.js';
import { SLOT_NAMES } from './cosmetics.js';
// Loot on the ground (NOTES 143). A mod, a jeweler's material, a piece of clothing, a Myconid Binding or a Psiloshard
// now falls where the enemy died as a floating picture in a column of its colour; walk over it to take it. Anything
// still lying there is gathered up when you leave the level. Taking one shows a card with its picture and its name.
import * as THREE from 'three';
import { Meta } from './meta.js';
import { ICON } from './sign_art.js';

// what each kind looks like and what its card says
export const LOOT_HUE = { mod: '#8affc1', mat: '#ffcf7a', cos: '#ff9ad0', bind: '#bfff9a', shard: '#c0a8ff' };
const PIC = { mod: (L) => `ui/mods/${L.id}.webp`, mat: (L) => `ui/items/${L.id}.webp`, bind: () => 'ui/items/binding.webp', shard: () => 'ui/items/shard.webp' };
export const lootPic = (L) => (PIC[L.kind] ? PIC[L.kind](L) : clothesPic());

// clothing has no picture file: a hat on a hanger in a soft pink disc, drawn once
let CLOTHES = '';
function clothesPic() {
  if (CLOTHES) return CLOTHES;
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
  const rg = g.createRadialGradient(128, 128, 20, 128, 128, 124); rg.addColorStop(0, 'rgba(255,154,208,0.55)'); rg.addColorStop(1, 'rgba(255,154,208,0)'); g.fillStyle = rg; g.fillRect(0, 0, 256, 256);
  g.translate(128, 138); g.scale(1.05, 1.05); ICON.clothes(g);
  return (CLOTHES = c.toDataURL('image/png'));
}

// ---- the thing in the world: the picture, always facing you
const TEX = new Map(), GEO = new THREE.PlaneGeometry(1, 1), LOADER = new THREE.TextureLoader();
export function lootMesh(L) {
  const url = lootPic(L);
  if (!TEX.has(url)) { const t = LOADER.load(url); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; TEX.set(url, t); }
  const m = new THREE.Mesh(GEO, new THREE.MeshBasicMaterial({ map: TEX.get(url), transparent: true, alphaTest: 0.25, depthWrite: false }));
  m.renderOrder = 3; return m;
}

// ---- taking it: the same gifts the kill used to give at once, then the card
export function grantLoot(P, L) {
  const D = P.game;
  if (L.kind === 'mod') {
    if (Meta.giveMod(L.id)) { (P.modsRun = P.modsRun || []).push(L.id); pop(L, L.name, 'New mod. Equip it at the Mutation Bench.'); { let line = ''; try { line = modLine(L.id, 1); } catch (e) { line = ''; } showPick('NEW MOD', lootPic(L), L.name, (line ? line + '  -  ' : '') + 'equip it at the Mutation Bench', LOOT_HUE.mod || '#f4e4be', 150); } P.play('S_Upgrade', 0.8, 1.1); }
    else { P.sparesRun = (P.sparesRun || 0) + 1; pop(L, L.name, 'Duplicate. Recycle it for spores at the Mutation Bench.'); P.play('S_Part', 0.7); }
  } else if (L.kind === 'mat') { Meta.addMat(L.id); (P.matsRun = P.matsRun || []).push(L.id); pop(L, L.name, 'For the Jeweler.'); P.play('S_Part', 0.8, 1.2); }
  else if (L.kind === 'cos') {
    const [sl, id] = L.id.split(':');
    if (Meta.giveCos(sl, id)) { (P.cosRun = P.cosRun || []).push(L.id); pop(L, L.name, 'New look. Wear it from the Dressing Porch.'); showCos(sl, id, L.name); P.play('S_Upgrade', 0.8, 1.3); }
    else { const n = 25; Meta.addSpores(n); P.sporesRun = (P.sporesRun || 0) + n; pop(L, L.name, `Already yours: ${n} spores instead.`); }
  } else if (L.kind === 'bind') { Meta.addBindings(1); P.bindRun = (P.bindRun || 0) + 1; pop(L, 'Myconid Binding', 'Level a hybrid mod with it at the Lectern.'); P.play('S_Upgrade', 0.7, 1.3); }
  else if (L.kind === 'shard') { Meta.addShards(1); P.shardRun = (P.shardRun || 0) + 1; pop(L, 'Psiloshard', 'Evolve a level 30 gun with it at the Lectern.'); P.play('S_Upgrade', 0.8, 0.8); }
}

// ---- the card: top right, a few at once, each for three and a half seconds
let box = null;
function pop(L, name, line) {
  if (typeof document === 'undefined') return;
  if (!box) { box = document.createElement('div'); box.id = 'lootpop'; document.body.appendChild(box); }
  const hue = LOOT_HUE[L.kind] || '#f4e4be', el = document.createElement('div');
  el.className = 'lp'; el.style.setProperty('--hue', hue);
  el.innerHTML = `<img src="${lootPic(L)}" alt=""><div><b></b><span></span></div>`;
  el.querySelector('b').textContent = name; el.querySelector('span').textContent = line;
  box.appendChild(el); while (box.children.length > 4) box.firstChild.remove();
  setTimeout(() => el.classList.add('out'), 3500); setTimeout(() => el.remove(), 4000);
}

// ---- (NOTES 245) a new piece of clothing: a picture of it on your own gnome, in the middle of the screen for a few
// seconds, so you can see what you picked up. It takes no clicks and fades by itself; a second pickup replaces it.
let cosEl = null, cosT = 0;
export function showCos(slot, id, name) {
  if (typeof document === 'undefined' || !window.__cosPic) return;
  const src = window.__cosPic(slot, id); if (src) showPick('NEW LOOK', src, name, (SLOT_NAMES[slot] || '') + '  -  wear it from the Dressing Porch', '#c8f5a0', 260);
}
// the card itself: also used for a new mod, with the mod's own picture and what it does at rank 1
export function showPick(title, src, name, line, hue, w) {
  if (typeof document === 'undefined' || !src) return;
  if (cosEl) cosEl.remove(); clearTimeout(cosT);
  const el = (cosEl = document.createElement('div'));
  el.style.cssText = 'position:fixed;left:50%;top:12px;transform:translate(-50%,-12px);display:flex;align-items:center;gap:12px;text-align:left;z-index:40;pointer-events:none;opacity:0;transition:opacity .25s,transform .25s;padding:8px 16px 8px 10px;border:2px solid ' + hue + ';border-radius:8px;background:radial-gradient(circle at 50% 38%,rgba(70,52,64,0.94),rgba(20,13,18,0.94));box-shadow:0 8px 40px rgba(0,0,0,0.6);font-family:inherit;color:#f4e4be;max-width:80vw';
  el.innerHTML = '<img alt="" style="display:block;width:' + Math.round(w * 0.36) + 'px;height:auto;flex:none"><div><i style="display:block;font-style:normal;font-size:11px;letter-spacing:.14em;font-weight:700;color:' + hue + '"></i><b style="display:block;font-size:17px;letter-spacing:.03em"></b><span style="display:block;font-size:12px;opacity:.85"></span></div>';
  el.querySelector('i').textContent = title; el.querySelector('img').src = src; el.querySelector('b').textContent = name; el.querySelector('span').textContent = line;
  document.body.appendChild(el); requestAnimationFrame(() => { el.style.opacity = '1'; el.style.transform = 'translate(-50%,0)'; });
  cosT = setTimeout(() => { el.style.opacity = '0'; setTimeout(() => { if (cosEl === el) cosEl = null; el.remove(); }, 300); }, 4200);
}
if (typeof window !== 'undefined') { window.__cosPop = showCos; window.__lootGrant = grantLoot; }
