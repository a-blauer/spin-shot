// Loot on the ground (NOTES 143). A mod, a ring or necklace, a piece of clothing, a Myconid Binding or a Psiloshard
// now falls where the enemy died as a floating picture in a column of its colour; walk over it to take it. Anything
// still lying there is gathered up when you leave the level. Taking one shows a card with its picture and its name.
import * as THREE from 'three';
import { Meta } from './meta.js';
import { ICON } from './sign_art.js';
import { modOf, XPB, SHARDS_LEGEND } from './mods.js';
import { DATA, RARITY_HEX } from './data.js';
import { JEWEL, TIERS, JW_MAX, JW_RANK, jewelLines, jewelName, jewelPic, jewelCell } from './jewels.js';
import { injectJewelCss } from './jeweler_ui.js';
import { jewelSigns } from './jewel_signs.js';
import { SORTS } from './sorts.js';

// what each kind looks like and what its card says
export const LOOT_HUE = { mod: '#8affc1', cos: '#ff9ad0', bind: '#bfff9a', shard: '#c0a8ff', gun: '#ffcf4a' };
const PIC = { mod: (L) => `ui/mods/${L.id}.webp`, jewel: () => 'ui/jewels.webp', bind: () => 'ui/items/binding.webp', shard: () => 'ui/items/shard.webp', xp: (L) => `ui/items/xp${L.id}.webp` };
export const gunRar = (name) => (DATA.weapons.find((w) => w.name === name) || {}).rarity || 'Common', aGun = (r) => (r === 'Common' ? 'A gun' : `${/^[EU]/.test(r) ? 'An' : 'A'} ${r} gun`);   // (NOTES 479)
export const lootHue = (L) => (L.kind === 'xp' ? XPB[L.id].hue : L.kind === 'gun' && gunRar(L.id) !== 'Common' ? RARITY_HEX[gunRar(L.id)] : L.kind === 'jewel' ? TIERS[JEWEL[L.it.b].t].hex : LOOT_HUE[L.kind]);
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
const GEOJ = new Map(), TEX = new Map(), GEO = new THREE.PlaneGeometry(1, 1), LOADER = new THREE.TextureLoader();
// (NOTES 615) a picture is unpacked to the side and handed over finished. A plain image is unpacked in the middle of the very picture in which it is first drawn, and the sheet with the jewelry is a big one: the first ring that dropped held the game up
function picTex(url) {
  let t = TEX.get(url); if (t) return t; const look = (q) => { q.colorSpace = THREE.SRGBColorSpace; q.anisotropy = 4; TEX.set(url, q); return q; }; if (typeof createImageBitmap !== 'function' || url.startsWith('data:')) { let ok; const p = new Promise((r) => { ok = r; }); t = look(LOADER.load(url, () => ok())); t.ready = p; return t; }
  t = look(new THREE.Texture()); t.flipY = false; t.ready = fetch(url).then((r) => r.blob()).then((b) => createImageBitmap(b, { imageOrientation: 'flipY', premultiplyAlpha: 'none', colorSpaceConversion: 'none' })).then((im) => { t.image = im; t.needsUpdate = true; })
    .catch(() => { const q = LOADER.load(url, () => { t.image = q.image; t.flipY = true; t.needsUpdate = true; }); }); return t;
}
// behind a level's loading screen: what can drop in any level, its picture on the card already (warm.js)
export async function lootAhead(R) {
  const L = [lootPic({ kind: 'jewel' }), lootPic({ kind: 'shard' }), lootPic({ kind: 'cos' })].map(picTex); await Promise.race([Promise.all(L.map((t) => t.ready)), new Promise((r) => setTimeout(r, 1500))]); for (const t of L) if (t.image && !t.sent && (t.image.width || 0) > 0) { t.sent = true; R.initTexture(t); }
}
export function lootMesh(L) {
  if (L.kind === 'gun') return new THREE.Group();   // the gun itself (entities.js)
  const url = lootPic(L);
  picTex(url);
  if (L.kind === 'jewel') { const [cx, cy, nx, ny] = jewelCell(L.it.b), k = 'jw' + L.it.b; if (!GEOJ.has(k)) { const g = GEO.clone(), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, (cx + uv.getX(i)) / nx, 1 - (cy + 1 - uv.getY(i)) / ny); GEOJ.set(k, g); } const m = new THREE.Mesh(GEOJ.get(k), new THREE.MeshBasicMaterial({ map: TEX.get(url), transparent: true, alphaTest: 0.25, depthWrite: false })); m.renderOrder = 3; return m; }
  const m = new THREE.Mesh(GEO, new THREE.MeshBasicMaterial({ map: TEX.get(url), transparent: true, alphaTest: 0.25, depthWrite: false }));
  m.renderOrder = 3; return m;
}

// ---- taking it: the same gifts the kill used to give at once, then the card
export function grantLoot(P, L) {
  const D = P.game;
  if (L.kind === 'mod') {
    (P.gotRun = P.gotRun || new Set()).add(L.id);   // (NOTES 276) had this run: the level no longer favours it
    if (modOf(L.id) && modOf(L.id).key) {   // (NOTES 260) a keystone: one is all you need, so another copy pays spores
      if (Meta.modLevel(L.id)) { const n = 300; Meta.addSpores(n); P.sporesRun = (P.sporesRun || 0) + n; pop(L, L.name, `You already have this keystone: ${n} spores instead.`); P.play('S_Part', 0.7); }
      else { Meta.giveMod(L.id); (P.modsRun = P.modsRun || []).push(L.id); pop(L, L.name, 'New keystone! Equip it on a gun in the Mods tab.'); P.play('S_Upgrade', 0.8, 0.9); }
      return;
    }
    if (Meta.giveMod(L.id)) { (P.modsRun = P.modsRun || []).push(L.id); pop(L, L.name, 'New mod! Equip it in the Mods tab.'); P.play('S_Upgrade', 0.8, 1.1); }
    else { P.sparesRun = (P.sparesRun || 0) + 1; pop(L, L.name, 'Duplicate mod. Recycle it for spores in the Mods tab.'); P.play('S_Part', 0.7); }
  } else if (L.kind === 'jewel') {   /* (NOTES 410) straight on if there is a free finger */
    const R = Meta.addJewel(L.it), t = JEWEL[L.it.b].t; if (!R) { if (Meta.jewelOf(L.it.b)) grantLoot(P, { kind: 'xp', id: 1 }); return; }   /* (NOTES 548) there is one of each */ (P.jwRun = P.jwRun || []).push(R.it); if (R.on) { const m0 = P.maxHealth; P.recompute(); if (P.maxHealth > m0) P.health += P.maxHealth - m0; }   /* it shows on your hands from the next time you swap guns */
    pop(L, L.name, `Level 1. ${jewelLines(R.it).join('. ')}. ${R.on ? 'Equipped.' : 'Added to your jewelry box.'}`); P.play('S_Upgrade', 0.7 + 0.08 * t, 1.35 - 0.12 * t); }
  else if (L.kind === 'cos') {
    const [sl, id] = L.id.split(':');
    if (Meta.giveCos(sl, id)) { (P.cosRun = P.cosRun || []).push(L.id); pop(L, L.name, 'New item! Equip it in the Wardrobe.', null, false, window.__cosBg ? window.__cosBg(sl, id) : ''); P.play('S_Upgrade', 0.8, 1.3); }   /* (NOTES 247) the side card shows the piece itself */
    else { const n = 25; Meta.addSpores(n); P.sporesRun = (P.sporesRun || 0) + n; pop(L, L.name, `You already own this: ${n} spores instead.`); }
  } else if (L.kind === 'gun') {   // (NOTES 430) a new gun, yours for good
    const G = P.game; let img = ''; try { img = G.gunThumb ? G.gunThumb(L.id) : ''; } catch (e) { /* no picture */ }
    if (!Meta.giveGun(L.id)) return; (P.gunsRun = P.gunsRun || []).push(L.id); pop(L, L.name, `New ${gunRar(L.id) === 'Common' ? '' : gunRar(L.id) + ' '}gun! You can pick it in your loadout.`, img, true); P.play('S_LevelUp', 0.8, 1); P.play('S_Upgrade', 0.7, 0.8);
    if (G && G.fx) G.fx.glowAt(P.pos.clone().add(new THREE.Vector3(0, 60, 0)), [1, 0.8, 0.3], 620, 0.5);
  } else if (L.kind === 'bind') { Meta.addBindings(1); P.bindRun = (P.bindRun || 0) + 1; pop(L, 'Myconid Binding', 'Levels up a hybrid mod at the Lectern.'); P.play('S_Upgrade', 0.7, 1.3); }
  else if (L.kind === 'xp') { const B = XPB[L.id], G = P.game; Meta.addXpBall(L.id); (P.xpbRun = P.xpbRun || []).push(L.id); pop(L, B.name, `${B.xp} XP. Use it on a gun, a class or a piece of jewelry.`); P.play('S_Upgrade', 0.55 + 0.12 * L.id, 1.5 - 0.2 * L.id);
    if (G && G.fx) { const c = new THREE.Color(B.hue), at = P.pos.clone().add(new THREE.Vector3(0, 60, 0)); G.fx.glowAt(at, [c.r, c.g, c.b], 260 + 160 * L.id, 0.35); } }
  else if (L.kind === 'shard') { Meta.addShards(1); P.shardRun = (P.shardRun || 0) + 1; pop(L, 'Psiloshard', `You have ${Meta.shards()}. ${SHARDS_LEGEND} make a gun legendary, at the Lectern.`); P.play('S_Upgrade', 0.8, 0.8); }
}

// (NOTES 548) jewelry that went up a level. up: [[piece, from, to], ...]. Its rule getting better is worth saying; a new level by itself in as few words as will do
export function jewelUp(P, up) {
  const best = up.slice().sort((a, b) => (JW_RANK.includes(b[2]) && JEWEL[b[0].b].perk ? 100 : 0) + b[2] - (JW_RANK.includes(a[2]) && JEWEL[a[0].b].perk ? 100 : 0) - a[2])[0], [it, , lv] = best, ruled = JW_RANK.includes(lv) && JEWEL[it.b].perk, L = jewelLines(it);
  pop({ kind: 'jewel', it }, `${jewelName(it)}: level ${lv}${lv >= JW_MAX ? ' (max)' : ''}`, `${ruled ? L[L.length - (JEWEL[it.b].at ? 2 : 1)] : L[0]}.${up.length > 1 ? ` ${up.length - 1} other piece${up.length > 2 ? 's' : ''} leveled up too.` : ''}`); P.play('S_Upgrade', 0.5, 1.5);
}
// ---- the card: top right, a few at once, each for three and a half seconds
let box = null;
const BLANK = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
// bg: a picture given as CSS (a place on one of the wardrobe's sheets)
// (NOTES 615) a card shows a piece cut out of its sheet, as a small picture of its own. With the sheet behind it the browser unpacked all of it, 11 to 15 MB, and sent it to the graphics card for every card that came up: whenever a ring had gone up a level, in the middle of a fight
const HERE = 'position:static;inset:auto;flex:none;display:block;';      // (a canvas fills the whole window unless it is told not to: index.html)
const small = (px) => { const c = document.createElement('canvas'); c.width = c.height = px; return c; };
// im: the sheet, nx by ny pieces, this one at cx, cy; down: it lies upside down (made for the game's world). Drawn by the processor, so that the sheet itself stays where it is
const cut = (c, im, cx, cy, nx, ny, down) => { const w = im.width / nx, h = im.height / ny, g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high'; if (down) { g.translate(0, c.height); g.scale(1, -1); } g.drawImage(im, cx * w, down ? im.height - (cy + 1) * h : cy * h, w, h, 0, 0, c.width, c.height); return c; };
function jewelCut(el, id) { const t = TEX.get(PIC.jewel()), im = t && t.image, q = el.querySelector('.jwpic'); if (!q || !im || !im.width) return; const [cx, cy, nx, ny] = jewelCell(id), c = cut(small(160), im, cx, cy, nx, ny, !t.flipY); c.className = 'jwpic'; c.style.cssText = HERE + 'width:74px;height:74px;background:none'; q.replaceWith(c); }
function clothesCut(el, slot, id) {
  const A = window.__cosAt && window.__cosAt(slot, id), q = el.querySelector('img'); if (!A || !q || typeof createImageBitmap !== 'function') return false; const [url, nx, ny, cx, cy] = A, c = small(208), look = HERE + 'width:104px;height:104px;border-radius:12px;background:'; c.style.cssText = look + 'radial-gradient(circle at 50% 45%, #f0dcae, #c9a668)'; q.replaceWith(c);
  fetch(url).then((r) => r.blob()).then((b) => createImageBitmap(b)).then((im) => { cut(c, im, cx, cy, nx, ny, false); im.close(); }).catch(() => { c.style.cssText = look + `${window.__cosBg(slot, id)}, radial-gradient(circle at 50% 45%, #f0dcae, #c9a668)`; }); return true;
}
function pop(L, name, line, pic, wide = false, bg = '') {
  if (typeof document === 'undefined') return;
  if (!box) { box = document.createElement('div'); box.id = 'lootpop'; document.body.appendChild(box); }
  const hue = lootHue(L) || '#f4e4be', el = document.createElement('div');
  el.className = 'lp'; el.style.setProperty('--hue', hue);
  if (L.kind === 'jewel') injectJewelCss(); el.innerHTML = `${L.kind === 'jewel' ? jewelPic(L.it.b) : `<img src="${bg ? BLANK : pic || lootPic(L)}" alt="">`}<div><b></b>${L.kind === 'jewel' ? jewelSigns(L.it, 'lps') : ''}<span class="ln"></span></div>`;
  if (wide) { el.classList.add('wide'); el.querySelector('img').style.cssText = 'width:190px;height:104px;object-fit:contain;padding:4px;box-sizing:border-box;border-radius:12px;background:radial-gradient(circle at 50% 45%, #f0dcae, #c9a668)'; }
  else if (bg && !(L.kind === 'cos' && clothesCut(el, ...L.id.split(':')))) el.querySelector('img').style.cssText = `width:104px;height:104px;border-radius:12px;background:${bg}, radial-gradient(circle at 50% 45%, #f0dcae, #c9a668)`;
  else if (pic) el.querySelector('img').style.cssText = 'width:92px;height:110px;background:radial-gradient(circle at 50% 45%, rgba(90,66,80,0.9), rgba(30,20,13,0.2) 72%)';   // big enough to see what it is
  if (L.kind === 'jewel') jewelCut(el, L.it.b);
  el.querySelector('b').textContent = name; el.querySelector('span.ln').textContent = line;
  box.appendChild(el); while (box.children.length > 4) box.firstChild.remove();
  setTimeout(() => el.classList.add('out'), wide ? 6000 : 3500); setTimeout(() => el.remove(), wide ? 6500 : 4000);
}

if (typeof window !== 'undefined') { window.__lootGrant = grantLoot; }
SORTS.push(() => { const t = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return [new THREE.Mesh(GEO, new THREE.MeshBasicMaterial({ map: t, transparent: true, alphaTest: 0.25, depthWrite: false }))]; }, () => [lootMesh({ kind: 'jewel', it: { b: Object.keys(JEWEL)[0] } })]);   /* (NOTES 553) and the sheet of jewelry itself: 1,664 dots square, sent when the first piece dropped */
