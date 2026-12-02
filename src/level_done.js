// The level-clear screen (NOTES 125), in the village's earthy kit rather than drawn on the canvas: the level's picture,
// what it opened in town, the spores it paid, the mods found (with their pictures), and the way home. It shows itself
// while a level stands won and goes when you leave (main.js: Enter, or the button).
import { MAT } from './jewels.js';
import { cosItem } from './cosmetics.js';
import { Meta, UNLOCK_NAMES } from './meta.js';
import { levels, levelOf } from './levels.js';
import { MODS, itemPic } from './mods.js';
import { modArt } from './mod_art.js';
import { ukInject, ukCorners, ukIvy, ukSpore } from './ui_kit.js';
const CSS = `
#lvdone { display: none; position: fixed; inset: 0; z-index: 7; align-items: center; justify-content: center; background: radial-gradient(80% 70% at 50% 40%, rgba(20,30,16,.5), rgba(6,8,4,.85)); cursor: default; }
#lvdone.on { display: flex; }
#lvdone .uk-cab { width: min(860px, 92vw); display: flex; flex-direction: column; gap: 14px; padding: 26px 26px 22px; }
#lvdone .top { display: flex; align-items: center; gap: 16px; }
#lvdone .top .grow { flex: 1; }
#lvdone .uk-sign h1 { font-size: 36px; }
#lvdone .kills { font: 600 16px "Barlow Condensed", sans-serif; color: #d8c8a0; text-align: right; }
#lvdone .kills b { display: block; font: 900 26px "Fraunces", serif; color: #f4e7c8; }
#lvdone .row { display: grid; grid-template-columns: 300px 1fr; gap: 16px; }
#lvdone .ph { border-radius: 10px; overflow: hidden; aspect-ratio: 16 / 9; box-shadow: 0 0 0 3px #e8dcbc, 0 0 0 5px #3a2614, 0 10px 20px rgba(0,0,0,.5); transform: rotate(-1deg); }
#lvdone .ph img { width: 100%; height: 100%; object-fit: cover; display: block; }
#lvdone .bed { padding: 14px 16px; display: flex; flex-direction: column; gap: 10px; }
#lvdone h3 { margin: 0; font: 700 14px "Barlow Condensed", sans-serif; letter-spacing: 1.5px; color: #b8c890; display: flex; gap: 8px; align-items: center; }
#lvdone h3::after { content: ""; flex: 1; height: 1px; background: linear-gradient(90deg, rgba(127,165,72,.5), transparent); }
#lvdone .open { font: 900 24px "Fraunces", serif; color: #f4e7c8; line-height: 1.15; }
#lvdone .open small { display: block; font: 600 15px "Nunito", sans-serif; color: #d8ccb0; margin-top: 4px; }
#lvdone .sp { display: flex; align-items: center; gap: 10px; font: 700 26px "Barlow Condensed", sans-serif; color: #f6eedc; }
#lvdone .sp small { font-size: 15px; color: #c8c098; font-weight: 600; }
#lvdone .mods { display: flex; flex-wrap: wrap; gap: 10px; }
#lvdone .mods .m { width: 96px; text-align: center; font: 700 14px "Fraunces", serif; color: #f4e7c8; }
#lvdone .mods .m .modart { width: 76px; height: 76px; display: block; margin: 0 auto 2px; filter: drop-shadow(0 4px 4px rgba(0,0,0,.55)); }
#lvdone .none { color: #a8a488; font-size: 15px; }
#lvdone .grp { display: flex; flex-direction: column; gap: 8px; }
#lvdone .grp + .grp { padding-top: 10px; border-top: 1px solid rgba(127,165,72,.22); }
#lvdone .grp h4 { margin: 0; font: 900 18px "Fraunces", serif; color: #f4e7c8; display: flex; gap: 8px; align-items: baseline; }
#lvdone .grp h4 span { font: 700 15px "Barlow Condensed", sans-serif; color: #b8c890; }
#lvdone .cos { display: flex; flex-wrap: wrap; gap: 8px 16px; font: 700 16px "Nunito", sans-serif; color: #f6dcea; }
#lvdone .cos span { display: flex; align-items: center; gap: 4px; }
#lvdone .cos i { width: 14px; height: 14px; border-radius: 50%; box-shadow: 0 0 0 2px rgba(0,0,0,.35); }
#lvdone .bed { max-height: 60vh; overflow: auto; }
#lvdone .foot { display: flex; justify-content: flex-end; }
`;
let el = null, shown = '', getGame = null;
const list = (L) => (L.length < 2 ? L.join('') : L.slice(0, -1).join(', ') + ' and ' + L[L.length - 1]);
function build(game) {
  const D = game.descent, LV = D.level, P = game.player; if (!LV) return '';
  const op = D.opened || [], nx = LV.n < levels().length ? levelOf(LV.n + 1) : null, mods = (P.modsRun || []).map((id) => MODS.find((m) => m.id === id)).filter(Boolean);
  let h = `<div class="uk-cab">${ukCorners()}<div class="top"><div class="uk-sign">${ukIvy('l')}<span class="uk-nail"></span><div><h1>Level ${LV.n} clear</h1><small>${LV.name}</small></div><span class="uk-nail"></span>${ukIvy('r')}</div><div class="grow"></div><div class="kills"><b>${(P.kills || 0).toLocaleString()}</b>kills  -  ${(P.headshots || 0).toLocaleString()} headshots</div></div>`;
  h += `<div class="row"><div class="ph"><img src="ui/levels/${LV.key}.webp" alt=""></div><div class="bed uk-felt">`;
  if (op.length) h += `<h3>OPENED IN THIMBLEWICK</h3><div class="open">${list(op.map((k) => UNLOCK_NAMES[k]))}<small>${nx ? `Level ${nx.n}, ${nx.name}, is unlocked too.` : ''}</small></div>`;
  else h += `<h3>${nx ? 'UNLOCKED' : 'THE VALLEY'}</h3><div class="open">${nx ? `Level ${nx.n}: ${nx.name}` : 'Every level is cleared.'}<small>${nx ? `Power ${nx.power}${nx.boss ? ', with a boss at the end.' : '.'}` : ''}</small></div>`;
  h += `<h3>SPORES</h3><div class="sp">${ukSpore(30)} +${(P.sporesRun || 0).toLocaleString()}<small>${Meta.spores().toLocaleString()} in all</small></div></div></div>`;
  // what was found, by kind (NOTES 175): new mods, clothes, materials, rare finds
  const G = [];
  if (mods.length || P.sparesRun) G.push(['New mods', mods.length, `${mods.length ? `<div class="mods">${mods.map((M) => `<div class="m">${modArt(M.id)}${M.name}</div>`).join('')}</div>` : ''}${P.sparesRun ? `<div class="none">${P.sparesRun} duplicate${P.sparesRun > 1 ? 's' : ''} to recycle at the Mutation Bench.</div>` : ''}`]);
  if ((P.cosRun || []).length) G.push(['Clothes', P.cosRun.length, `<div class="cos">${P.cosRun.map((k) => { const [sl, id] = k.split(':'), I = cosItem(sl, id) || {}; return `<span><i style="background:#${((I.a || 0x8a7a5a) >>> 0).toString(16).padStart(6, '0')}"></i><i style="background:#${((I.b || I.a || 0x5a4a3a) >>> 0).toString(16).padStart(6, '0')}"></i>${I.name || id}</span>`; }).join('')}</div><div class="none">Wear ${P.cosRun.length > 1 ? 'them' : 'it'} at Bramble &amp; Bolt.</div>`]);
  if ((P.matsRun || []).length) G.push(['Materials', P.matsRun.length, `<div class="sp" style="font-size:20px;gap:16px">${[...new Set(P.matsRun)].map((id) => { const n = P.matsRun.filter((x) => x === id).length; return `<span>${itemPic(id, 34)} ${n} ${MAT[id].name}</span>`; }).join('')}</div>`]);
  if (P.bindRun || P.shardRun) G.push(['Rare finds', (P.bindRun || 0) + (P.shardRun || 0), `<div class="sp" style="font-size:20px;gap:16px">${P.bindRun ? `<span>${itemPic('binding', 34)} ${P.bindRun} Myconid Binding${P.bindRun > 1 ? 's' : ''}</span>` : ''}${P.shardRun ? `<span>${itemPic('shard', 34)} ${P.shardRun} Psiloshard${P.shardRun > 1 ? 's' : ''}</span>` : ''}</div>`]);
  h += `<div class="bed uk-felt"><h3>FOUND</h3>${G.length ? G.map(([t, n, b]) => `<div class="grp"><h4>${t}<span>${n}</span></h4>${b}</div>`).join('') : '<div class="none">Nothing this time. Elites and bosses drop the most.</div>'}</div>`;
  h += '<div class="foot"><button class="uk-btn" data-home style="font-size:20px;padding:10px 26px">Back to the village  [Enter]</button></div></div>';
  return h;
}
function tick() {
  const game = getGame && getGame(); const want = !!(game && game.victory && game.levelDone && game.descent && game.descent.level && !game.player.dead);
  if (want) { const key = game.descent.level.n + ':' + (game.runId || 0) + ':' + (game.player.kills || 0); if (shown !== key) { shown = key; el.innerHTML = build(game); } el.classList.add('on'); }
  else if (el.classList.contains('on')) { el.classList.remove('on'); shown = ''; }
  requestAnimationFrame(tick);
}
export function levelDoneInit(gameRef, goHome) {
  if (el) return; ukInject(); const s = document.createElement('style'); s.textContent = CSS; document.head.appendChild(s);
  el = document.createElement('div'); el.id = 'lvdone'; document.body.appendChild(el); getGame = gameRef;
  el.addEventListener('click', (e) => { if (e.target.closest('[data-home]')) goHome(); });
  requestAnimationFrame(tick);
}
