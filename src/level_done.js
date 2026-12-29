// The level-clear screen (NOTES 125), in the village's earthy kit rather than drawn on the canvas: the level's picture,
// what it opened in town, the spores it paid, the mods found (with their pictures), and the way home. It shows itself
// while a level stands won and goes when you leave (main.js: Enter, or the button).
import { jewelPic, jewelName, jewelLines, JEWEL, TIERS, JW_MAX } from './jewels.js';
import { injectJewelCss } from './jeweler_ui.js';
import { jewelSigns } from './jewel_signs.js';
import { cosItem } from './cosmetics.js';
import { Meta, UNLOCK_NAMES } from './meta.js';
import { RARITY_HEX } from './data.js';
import { gunRar } from './loot.js';
import { levels, levelOf } from './levels.js';
import { MODS, itemPic, XPB } from './mods.js';
import { modArt } from './mod_art.js';
import { ukInject, ukCorners, ukIvy, ukSpore } from './ui_kit.js';
const CSS = `
#lvdone { display: none; position: fixed; inset: 0; z-index: 7; align-items: center; justify-content: center; background: radial-gradient(80% 70% at 50% 40%, rgba(26,18,10,.5), rgba(26,18,10,.85)); cursor: default; }
#lvdone.on { display: flex; }
#lvdone .pay { display: flex; flex-direction: column; gap: 4px; margin-top: 10px; font-size: 15px; color: #f2e8d5; }
#lvdone .pay b { font-size: 12px; letter-spacing: .04em; color: #a8e070; }
#lvdone .pay span { display: flex; justify-content: space-between; gap: 14px; padding: 4px 10px; border-radius: 8px; background: rgba(0,0,0,.25); }
#lvdone .pay i { font-style: normal; color: #c8f08a; }
#lvdone .uk-cab { width: min(860px, calc(92 * var(--vw))); display: flex; flex-direction: column; gap: 14px; padding: 26px 26px 22px; }
#lvdone .top { display: flex; align-items: center; gap: 16px; }
#lvdone .top .grow { flex: 1; }
#lvdone .uk-sign h1 { font-size: 36px; }
#lvdone .kills { font: 600 16px "Nunito", sans-serif; color: #d8c8a0; text-align: right; }
#lvdone .kills b { display: block; font: 900 26px "Fraunces", serif; color: #f4e7c8; }
#lvdone .row { display: grid; grid-template-columns: 300px 1fr; gap: 16px; }
#lvdone .ph { border-radius: 10px; overflow: hidden; aspect-ratio: 16 / 9; box-shadow: 0 0 0 3px #e8dcbc, 0 0 0 5px #433221, 0 10px 20px rgba(0,0,0,.5); transform: rotate(-1deg); }
#lvdone .ph img { width: 100%; height: 100%; object-fit: cover; display: block; }
#lvdone .bed { padding: 14px 16px; display: flex; flex-direction: column; gap: 10px; }
#lvdone h3 { margin: 0; font: 700 14px "Nunito", sans-serif;  color: #c5af93; display: flex; gap: 8px; align-items: center; }
#lvdone h3::after { content: ""; flex: 1; height: 1px; background: linear-gradient(90deg, rgba(222,204,158,.5), transparent); }
#lvdone .open { font: 900 24px "Fraunces", serif; color: #f4e7c8; line-height: 1.15; }
#lvdone .open small { display: block; font: 600 15px "Nunito", sans-serif; color: #d8ccb0; margin-top: 4px; }
#lvdone .sp { display: flex; align-items: center; gap: 10px; font: 700 26px "Nunito", sans-serif; color: #f6eedc; }
#lvdone .sp small { font-size: 15px; color: #c8c098; font-weight: 600; }
#lvdone .mods { display: flex; flex-wrap: wrap; gap: 10px; }
#lvdone .mods .m { width: 96px; text-align: center; font: 700 14px "Fraunces", serif; color: #f4e7c8; }
#lvdone .mods .m .modart { width: 76px; height: 76px; display: block; margin: 0 auto 2px; filter: drop-shadow(0 4px 4px rgba(0,0,0,.55)); }
#lvdone .none { color: #bb9d75; font-size: 15px; }
#lvdone .grp { display: flex; flex-direction: column; gap: 8px; }
#lvdone .gf { display: flex; flex-wrap: wrap; gap: 14px 30px; align-items: flex-start; }
#lvdone .grp h4 { margin: 0; font: 900 18px "Fraunces", serif; color: #f4e7c8; display: flex; gap: 8px; align-items: baseline; }
#lvdone .grp h4 span { font: 700 15px "Nunito", sans-serif; color: #c5af93; }
#lvdone .got { display: flex; flex-wrap: wrap; gap: 12px; }
#lvdone .gc { width: 128px; box-sizing: border-box; display: flex; flex-direction: column; align-items: center; text-align: center; padding: 8px 8px 11px; border-radius: 14px; background: linear-gradient(180deg, rgba(24,38,16,.62), rgba(16,24,10,.5)); box-shadow: inset 0 0 0 2px rgba(222,204,158,.3), 0 4px 9px rgba(0,0,0,.35); }
#lvdone .gc img { width: 114px; height: 116px; margin-bottom: 4px; object-fit: contain; filter: drop-shadow(0 5px 5px rgba(0,0,0,.5)); }
#lvdone .gc .cp { display: block; width: 86px; height: 86px; margin: 0 auto 3px; border-radius: 10px; filter: drop-shadow(0 5px 5px rgba(0,0,0,.5)); }
#lvdone .gc .jwpic { width: 92px; height: 92px; margin: 2px 0 5px; filter: drop-shadow(0 5px 5px rgba(0,0,0,.5)); }
#lvdone .gc b { font: 900 16px/1.15 "Fraunces", serif; color: #f4e7c8; }
#lvdone .gc small { font: 700 14px/1.3 "Nunito", sans-serif; color: #d8ccb0; margin-top: 3px; }
#lvdone .gc.gn { width: 236px; box-shadow: inset 0 0 0 3px #ffcf4a, 0 4px 14px rgba(255,190,60,.28); } #lvdone .gc.gn img { width: 212px; height: 116px; border-radius: 10px; background: radial-gradient(circle at 50% 45%, #f0dcae, #c9a668); padding: 6px; box-sizing: border-box; margin-bottom: 7px; } #lvdone .gc.gn b { color: #ffcf4a; font-size: 19px; }
#lvdone .gc.jw { box-shadow: inset 0 0 0 2px var(--t), 0 4px 9px rgba(0,0,0,.35); }
#lvdone .gc.jw b { color: var(--t); } #lvdone .gc.jw .jsr { margin: 0 0 6px; } #lvdone .gc.jw .jsg { --h: 25px; }
#lvdone h3.lvu { margin-top: 14px; } #lvdone .ups { display: flex; flex-wrap: wrap; gap: 8px; } #lvdone .up { display: flex; align-items: center; gap: 8px; padding: 5px 13px 5px 6px; border-radius: 12px; background: rgba(16,24,10,.5); box-shadow: inset 0 0 0 2px var(--t); } #lvdone .up .jwpic { width: 46px; height: 46px; flex: none; } #lvdone .up b { display: block; font: 900 15px/1.1 "Fraunces", serif; color: var(--t); } #lvdone .up small { font: 800 14px/1.2 "Nunito", sans-serif; color: #f4e7c8; } #lvdone .up em { display: inline-block; width: 0; height: 0; border: 5px solid transparent; border-left: 7px solid #a4ec5a; margin: 0 -2px 0 3px; }
#lvdone .bed { max-height: calc(60 * var(--vh)); overflow: auto; }
#lvdone .foot { display: flex; justify-content: flex-end; }
#lvdone .legw { display: flex; align-items: center; gap: 14px; padding: 10px 14px; margin-bottom: 12px; border-radius: 12px; background: linear-gradient(180deg, rgba(150,95,20,.55), rgba(70,35,10,.6)); box-shadow: inset 0 0 0 2px #ffcd5a, 0 0 18px rgba(255,190,70,.35); }
#lvdone .legw img { width: 200px; filter: drop-shadow(0 0 12px rgba(255,190,70,.7)); }
#lvdone .legw h3 { margin: 0; color: #ffd76a; } #lvdone .legw b { display: block; font: 900 26px "Fraunces", serif; color: #fff2c8; } #lvdone .legw small { font: 700 14px "Nunito", sans-serif; color: #f4e7c8; }
/* (NOTES 212) the leaderboard: everyone in the game, damage and kills, the best first */
#lvdone .lb { display: grid; grid-template-columns: 26px 1fr 80px 100px; gap: 6px 12px; align-items: center; font: 700 18px "Nunito", sans-serif; color: #f4e7c8; }
#lvdone .lb .hd { font-size: 13px;  color: #c5af93; }
#lvdone .lb .r { text-align: right; }
#lvdone .lb .n { color: #bb9d75; }
#lvdone .lb .nm { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font: 900 18px "Fraunces", serif; }
#lvdone .lb .nm.me { color: #ffd76a; }
#lvdone .lb .bar { grid-column: 2 / 5; height: 4px; border-radius: 2px; background: rgba(255,255,255,.08); margin-top: -4px; }
#lvdone .lb .bar i { display: block; height: 100%; border-radius: 2px; background: #9f764e; }
#lvdone .lb .bar i.me { background: #ffd76a; }
`;
const SLOT_NAME = { hat: 'Hat', hatcol: 'Hat color', hatpat: 'Hat pattern', hattip: 'Hat tip', hair: 'Hair', haircol: 'Hair color', face: 'Face gear', nose: 'Nose', blush: 'Face paint', beard: 'Beard', stache: 'Moustache', tone: 'Skin', outfit: 'Outfit', gloves: 'Gloves', neck: 'Neck', shoulder: 'Shoulder', waist: 'Belt', legs: 'Pants', boots: 'Boots', back: 'Back' };
let el = null, shown = '', getGame = null, onOpen = null, lbT = 0;
const list = (L) => (L.length < 2 ? L.join('') : L.slice(0, -1).join(', ') + ' and ' + L[L.length - 1]);
const fmtN = (n) => (n >= 1e6 ? (n / 1e6).toFixed(1) + 'M' : n >= 1e4 ? Math.round(n / 1000) + 'k' : Math.round(n).toLocaleString());
const escH = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
function board(game) {
  const P = game.player, rows = [{ name: (game.net && game.net.name) || 'You', kills: P.kills | 0, dmg: P.dmgAll || 0, me: true }];
  if (game.net && game.net.ghosts) for (const G of game.net.ghosts.values()) if (G.fresh) rows.push({ name: G.name || 'Player', kills: G.kills | 0, dmg: G.dmg || 0 });
  rows.sort((a, b) => b.dmg - a.dmg || b.kills - a.kills); const top = rows[0].dmg || 1;
  return `<div class="lb"><span></span><span class="hd">Player</span><span class="hd r">Kills</span><span class="hd r">Damage</span>${rows.map((r, i) => `<span class="n">${i + 1}</span><span class="nm${r.me ? ' me' : ''}">${escH(r.name)}</span><span class="r">${r.kills.toLocaleString()}</span><span class="r">${fmtN(r.dmg)}</span><div class="bar"><i class="${r.me ? 'me' : ''}" style="width:${Math.round(100 * Math.min(1, r.dmg / top))}%"></i></div>`).join('')}</div>`;
}
function build(game) {
  const D = game.descent, LV = D.level, P = game.player; if (!LV) return '';
  { const lw = document.getElementById('legwin'); if (lw) lw.classList.remove('on'); }   // the reveal gives way to this screen, which shows the gun too
  const op = D.opened || [], nx = LV.n < levels().length ? levelOf(LV.n + 1) : null, mods = (P.modsRun || []).map((id) => MODS.find((m) => m.id === id)).filter(Boolean);
  let h = `<div class="uk-cab">${ukCorners()}<div class="top"><div class="uk-sign">${ukIvy('l')}<span class="uk-nail"></span><div><h1>Level ${LV.n} clear</h1><small>${LV.name}</small></div><span class="uk-nail"></span>${ukIvy('r')}</div><div class="grow"></div><div class="kills"><b>${(P.kills || 0).toLocaleString()}</b>kills  -  ${(P.headshots || 0).toLocaleString()} headshots</div></div>`;
  h += `<div class="row"><div class="ph"><img src="ui/levels/${LV.key}.webp" alt=""></div><div class="bed uk-felt">`;
  { const LG = D.legendGot;   /* (NOTES 303) a hard mode won: the legendary, first */
    if (LG && LG.gun) { let img = ''; try { img = game.gunThumb ? game.gunThumb('Legendary ' + LG.gun) : ''; } catch (e) { /* none */ } h += `<div class="legw">${img ? `<img src="${img}" alt="">` : ''}<div><h3>Legendary gun</h3><b>Legendary ${escH(LG.gun)}</b><small>This is a new gun. You still have your ${escH(LG.gun)}. Pick it in your loadout.</small></div></div>`; }
    else if (LG && LG.spores) h += `<div class="legw"><div><h3>Hard mode won</h3><b>+${LG.spores.toLocaleString()} spores</b><small>You already have every legendary gun from this boss.</small></div></div>`; }
  if (op.length) h += `<h3>New in town</h3><div class="open">${list(op.map((k) => UNLOCK_NAMES[k]))}<small>${nx ? `Level ${nx.n}, ${nx.name}, is unlocked too.` : ''}</small></div>`;
  else h += `<h3>${nx ? 'Unlocked' : 'The valley'}</h3><div class="open">${nx ? `Level ${nx.n}: ${nx.name}` : 'Every level is cleared.'}<small>${nx ? `Power ${nx.power}${nx.boss ? '. It has a boss at the end.' : '.'}` : ''}</small></div>`;
  h += `<h3>Spores</h3><div class="sp">${ukSpore(30)} +${(P.sporesRun || 0).toLocaleString()}<small>${Meta.spores().toLocaleString()} in all</small></div>`;
  { const Y = Meta.payoffs();   /* (NOTES 277) what the spores buy */
    if (Y.can.length) h += `<div class="pay"><b>You can afford</b>${Y.can.map((x) => `<span>${escH(x.t)}<i>${x.c.toLocaleString()}</i></span>`).join('')}</div>`;
    else if (Y.next) h += `<div class="pay"><b>Next</b><span>${escH(Y.next.t)}<i>${(Y.next.c - Y.have).toLocaleString()} more</i></span></div>`; }
  h += '</div></div>';
  // what was found, a card each, all in one run of them (NOTES 477: they were in groups, one under the other, and most of it was out of sight). The best first
  const C = [], N = [], card = (cls, pic, name, sub, st = '') => C.push(`<div class="gc ${cls}"${st}>${pic}<b>${name}</b><small>${sub}</small></div>`), im = (src) => (src ? `<img src="${src}" alt="">` : '');
  for (const n of P.gunsRun || []) { let img = ''; try { img = game.gunThumb ? game.gunThumb(n) : ''; } catch (e) { /* none */ } const r = gunRar(n); card('gn', im(img), escH(n), r === 'Common' ? 'New gun' : `New ${r} gun`, r === 'Common' ? '' : ` style="--rc:${RARITY_HEX[r]}"`); }
  for (const k of P.cosRun || []) { const [sl, id] = k.split(':'), I = cosItem(sl, id) || {}; const bg = window.__cosBg ? window.__cosBg(sl, id) : ''; card('cl', bg ? `<i class="cp" style="background:${bg}"></i>` : '', escH(I.name || id), SLOT_NAME[sl] || ''); }
  if ((P.jwRun || []).length) { injectJewelCss(); for (const it of P.jwRun) C.push(`<div class="gc jw" style="--t:${TIERS[JEWEL[it.b].t].hex}">${jewelPic(it.b)}${jewelSigns(it)}<b>${escH(jewelName(it))}</b><small>New ${JEWEL[it.b].k === 'neck' ? 'earring' : 'ring'}<br>${jewelLines(it).join('<br>')}</small></div>`); }
  for (const M of mods) card('md', modArt(M.id), escH(M.name), 'New mod');
  for (const t of [3, 2, 1]) { const n = (P.xpbRun || []).filter((x) => x === t).length; if (n) card('it', itemPic('xp' + t, 72), `${n} ${XPB[t].name}${n > 1 ? 's' : ''}`, `${XPB[t].xp} XP${n > 1 ? ' each' : ''}`); }
  if (P.bindRun) card('it', itemPic('binding', 72), `${P.bindRun} Myconid Binding${P.bindRun > 1 ? 's' : ''}`, 'For the Mods tab'); if (P.shardRun) card('it', itemPic('shard', 72), `${P.shardRun} Psiloshard${P.shardRun > 1 ? 's' : ''}`, 'Rare find');
  if ((P.gunsRun || []).length) N.push('You can pick your new gun in your loadout.'); if ((P.cosRun || []).length) N.push('Your new clothes are in the Wardrobe.'); if (P.sparesRun) N.push(`${P.sparesRun} duplicate mod${P.sparesRun > 1 ? 's' : ''} to recycle in the Mods tab.`);
  /* (NOTES 548) the jewelry you wore that went up a level: a chip each, under what was found */
  const LU = [...(P.jwUp || new Map())].map(([b, [a, z]]) => [Meta.jewelOf(b), a, z]).filter(([it]) => it).sort((x, y) => y[2] - x[2]); if (LU.length) injectJewelCss();
  const lvls = LU.length ? `<h3 class="lvu">Jewelry leveled up<i>${LU.length}</i></h3><div class="ups">${LU.map(([it, a, z]) => `<div class="up" style="--t:${TIERS[JEWEL[it.b].t].hex}" title="${escH(jewelLines(it).join(', '))}">${jewelPic(it.b)}<span><b>${escH(jewelName(it))}</b><small>Level ${a} <em></em> ${z}${z >= JW_MAX ? ', max' : ''}</small></span></div>`).join('')}</div>` : '';
  /* (NOTES 477) the leaderboard before what was found: with a lot found it used to be pushed off the bottom. What was found scrolls in its own frame */
  h += `<div class="bed uk-felt lbd"><h3>Leaderboard</h3><div id="lvlb">${board(game)}</div></div>`;
  h += `<div class="bed uk-felt fnd"><h3>Found${C.length ? `<i>${C.length}</i>` : ''}</h3>${C.length ? `<div class="got">${C.join('')}</div>` : ''}${N.length ? `<div class="none">${N.join(' ')}</div>` : ''}${C.length || N.length ? '' : '<div class="none">Nothing dropped this time. Elites and bosses have the best chance.</div>'}${lvls}</div>`;
  h += '<div class="foot"><button class="uk-btn" data-home style="font-size:20px;padding:10px 26px">Back to the village <span class="kcap">Enter</span></button></div></div>';
  return h;
}
function tick() {
  const game = getGame && getGame(); const want = !!(game && game.victory && game.levelDone && game.descent && game.descent.level && !game.player.dead);
  if (want) { if (!el.classList.contains('on') && onOpen) onOpen(); const key = game.descent.level.n + ':' + (game.runId || 0) + ':' + (game.player.kills || 0); if (shown !== key) { shown = key; el.innerHTML = build(game); } el.classList.add('on'); lbT = (lbT + 1) % 45; if (!lbT) { const b = el.querySelector('#lvlb'); if (b) b.innerHTML = board(game); } }   /* teammates' totals arrive a moment after the clear */
  else if (el.classList.contains('on')) { el.classList.remove('on'); shown = ''; }
  requestAnimationFrame(tick);
}
// open(): the window has come up, and the mouse is wanted for it (main.js lets go of it)
export function levelDoneInit(gameRef, goHome, open) {
  if (el) return; ukInject(); const s = document.createElement('style'); s.textContent = CSS; document.head.appendChild(s);
  el = document.createElement('div'); el.id = 'lvdone'; document.body.appendChild(el); getGame = gameRef; onOpen = open;
  el.addEventListener('click', (e) => { if (e.target.closest('[data-home]')) goHome(); });
  requestAnimationFrame(tick);
}
