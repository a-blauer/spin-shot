// (NOTES 556) What Tab shows in a level. The user: "lets make the leaderboard more prominent- the tab menu could also look a lot better its pretty plain". It was a list on a dark plate with the
// leaderboard in a corner; now it is a window of the same make as the town's. On top the leaderboard, the whole width of it: everybody in the game with their class, damage, kills and headshots, the
// best first. Under it your own things: your guns with their mods and how much of your damage each of them did, your abilities with their cooldowns, your jewelry and your stats.
// The game goes on behind it, so it is drawn once when it opens, and after that only the numbers are written anew, twice a second. It never takes the mouse.
import { perksOf } from './perks.js';   // (NOTES 568)
import { perkArt, PERK_CSS } from './perk_signs.js';
import { Meta } from './meta.js';
import { DATA, RARITY_HEX } from './data.js';
import { MODS } from './mods.js';
import { GRENADES } from './grenades.js';
import { modArt } from './mod_art.js';
import { clsArt, ukGnome, ukInject, ukSpore } from './ui_kit.js';
import { jewelPic, JEWEL, TIERS, jewelLevel, jewelName } from './jewels.js';
import { GLYPH } from './jewel_signs.js';
import { injectJewelCss } from './jeweler_ui.js';
import { SPELL, spellHex, spellSvg } from './spells.js';
import { slotSym, varSvg } from './variants.js';
import { CLASSES } from './classes.js';
import { gunRar } from './loot.js';

const CSS = `${PERK_CSS}
#tabscr .pkl { display: flex; align-items: center; gap: 7px; margin-top: 3px; font: 800 14px "Nunito", sans-serif; color: #ffdc84; } #tabscr .pkl .pk { --z: 26px; } #tabscr .g3 .pkl { margin-top: 1px; font-size: 13px; } #tabscr .g3 .pkl .pk { --z: 22px; }

#tabscr { position: fixed; inset: 0; z-index: 3; display: none; align-items: center; justify-content: center; pointer-events: none; zoom: var(--Z); background: rgba(20,13,7,.6); color: #fbeecf; font-family: "Nunito", sans-serif; --ink: #1e150c; --gold: #f2bb3c; }
#tabscr.on { display: flex; } #tabscr.on .tw { animation: tabin .16s ease-out; } @keyframes tabin { from { opacity: 0; transform: translateY(14px); } }
#tabscr .tw { width: min(1330px, calc(96 * var(--vw))); box-sizing: border-box; padding: 16px 20px 12px; border-radius: 26px; background: linear-gradient(180deg, #4b3622, #33241700 180%), #38271a; box-shadow: 0 0 0 4px var(--ink), 0 12px 0 4px rgba(24,17,9,.5), inset 0 3px 0 rgba(255,226,180,.14); display: flex; flex-direction: column; gap: 12px; }
#tabscr h2, #tabscr h3 { margin: 0; font-family: "Fraunces", Georgia, serif; font-weight: 900; }
/* the level */
#tabscr .hd { display: flex; align-items: center; gap: 14px; min-height: 62px; }
#tabscr .cap { position: relative; flex: none; width: 60px; height: 60px; border-radius: 50%; background: radial-gradient(circle at 18% 30%, #ffeecb 0 11%, transparent 12%), radial-gradient(circle at 84% 24%, #ffeecb 0 9%, transparent 10%), radial-gradient(circle at 88% 70%, #ffeecb 0 8%, transparent 9%), radial-gradient(circle at 26% 88%, #ffeecb 0 10%, transparent 11%), linear-gradient(180deg, #d8492f 62%, #b23521 63%); box-shadow: 0 0 0 4px var(--ink); display: grid; place-items: center; font: 900 32px "Fraunces", serif; text-shadow: 0 3px 0 rgba(60,14,6,.75); }
#tabscr .hd h2 { font-size: 32px; line-height: 1.05; } #tabscr .hd small { display: block; font: 800 15px "Nunito", sans-serif; color: #dccba6; }
#tabscr .hd .sp { flex: 1; }
#tabscr .tag { display: flex; align-items: center; gap: 9px; height: 46px; padding: 0 16px 0 12px; border-radius: 15px; background: var(--ink); font: 900 21px "Fraunces", serif; } #tabscr .tag i { font: 800 13px "Nunito", sans-serif; color: #dccba6; } #tabscr .tag svg { width: 22px; height: 22px; }
/* the leaderboard */
#tabscr .lb { border-radius: 20px; background: rgba(18,11,5,.55); padding: 12px 14px 14px; box-shadow: inset 0 0 0 2px rgba(242,187,60,.35); }
#tabscr .cols { display: grid; grid-template-columns: 46px 58px minmax(230px, 1.25fr) minmax(200px, 2fr) 112px 86px 108px; align-items: center; column-gap: 14px; } #tabscr .cols.one { grid-template-columns: 58px minmax(230px, 1.6fr) repeat(4, minmax(108px, 1fr)); }
#tabscr .lbh { padding: 0 14px 8px; font: 800 14px "Nunito", sans-serif; color: #dccba6; } #tabscr .lbh h3 { grid-column: 1 / 4; font-size: 27px; color: var(--gold); display: flex; align-items: center; gap: 10px; } #tabscr .lbh span { text-align: right; } #tabscr .lbh span.l { text-align: left; }
#tabscr .row { position: relative; min-height: 62px; box-sizing: border-box; padding: 4px 16px 4px 12px; border-radius: 16px; background: linear-gradient(180deg, #55402a, #4a3723); box-shadow: 0 3px 0 rgba(18,12,6,.55); } #tabscr .row + .row { margin-top: 7px; }
#tabscr .row.me { background: linear-gradient(180deg, #6b5128, #574120); box-shadow: 0 3px 0 rgba(18,12,6,.55), inset 0 0 0 2.5px var(--gold); }
#tabscr .row.out { filter: saturate(.35) brightness(.72); }
#tabscr .pl { width: 42px; height: 42px; border-radius: 50%; display: grid; place-items: center; font: 900 23px "Fraunces", serif; color: var(--ink); background: linear-gradient(180deg, #cdb58c, #a98c5e); box-shadow: 0 0 0 3px var(--ink), inset 0 3px 0 rgba(255,255,255,.35); }
#tabscr .pl.p1 { background: linear-gradient(180deg, #ffdc6b, #e59b22); } #tabscr .pl.p2 { background: linear-gradient(180deg, #eceadf, #aeb2b0); } #tabscr .pl.p3 { background: linear-gradient(180deg, #f0ad78, #b8693a); }
#tabscr .face { width: 56px; height: 54px; display: grid; place-items: center; }
#tabscr .who b { display: block; font: 900 25px/1.1 "Fraunces", serif; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; } #tabscr .row.me .who b { color: #ffd76a; }
#tabscr .who span { font: 800 14px "Nunito", sans-serif; color: #dccba6; } #tabscr .who em { font: 900 12px "Nunito", sans-serif; color: var(--ink); background: #dccba6; border-radius: 7px; padding: 1px 7px; margin-left: 7px; } #tabscr .who em.dn { background: #ff7a5c; } #tabscr .who em.yo { background: var(--gold); }
#tabscr .bar { position: relative; height: 26px; border-radius: 13px; background: rgba(18,11,5,.62); overflow: hidden; box-shadow: inset 0 2px 5px rgba(0,0,0,.5); } #tabscr .bar u { position: absolute; top: 0; text-decoration: none; padding-left: 9px; font: 900 16px/26px "Nunito", sans-serif; color: #fbeecf; text-shadow: 0 1px 2px rgba(0,0,0,.7); transition: left .4s; } #tabscr .bar i { display: block; height: 100%; min-width: 26px; border-radius: 13px; background: linear-gradient(180deg, color-mix(in srgb, var(--c) 72%, white), var(--c) 45%, color-mix(in srgb, var(--c) 76%, black)); transition: width .4s; }
#tabscr .n { text-align: right; font: 900 23px "Fraunces", serif; font-variant-numeric: tabular-nums; } #tabscr .n.d { font-size: 30px; } #tabscr .n small { font: 800 14px "Nunito", sans-serif; color: #dccba6; }
/* what is yours */
#tabscr .yo2 { display: grid; grid-template-columns: 1.3fr 1.02fr 1.22fr; gap: 12px; }
#tabscr .bed { border-radius: 20px; background: rgba(18,11,5,.4); padding: 11px 14px 13px; min-width: 0; } #tabscr .bed h3 { font-size: 19px; color: #f4e2b8; margin-bottom: 8px; display: flex; align-items: baseline; gap: 9px; } #tabscr .bed h3 small { font: 800 13px "Nunito", sans-serif; color: #dccba6; }
#tabscr .gun { display: grid; grid-template-columns: 124px 1fr 74px; gap: 13px; align-items: center; padding: 7px 14px 7px 7px; border-radius: 16px; background: linear-gradient(180deg, #55402a, #4a3723); box-shadow: 0 3px 0 rgba(18,12,6,.5); } #tabscr .gun + .gun { margin-top: 8px; }
#tabscr .gun .pic { height: 74px; border-radius: 12px; background: radial-gradient(circle at 50% 42%, #f3e1b6, #c9a668); display: grid; place-items: center; overflow: hidden; } #tabscr .gun .pic img { width: 118px; height: 72px; object-fit: contain; filter: drop-shadow(0 4px 3px rgba(60,30,0,.4)); }
#tabscr .gun b { display: block; font: 900 21px/1.1 "Fraunces", serif; color: var(--c); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; } #tabscr .gun .lv { display: flex; white-space: nowrap; align-items: center; gap: 8px; font: 800 14px "Nunito", sans-serif; color: #dccba6; margin: 1px 0 5px; } #tabscr .gun .lv u { flex: 0 1 92px; min-width: 24px; height: 7px; border-radius: 4px; background: rgba(18,11,5,.6); overflow: hidden; } #tabscr .gun .lv u i { display: block; height: 100%; background: #a8d870; }
#tabscr .gun .md { display: flex; gap: 6px; height: 34px; align-items: center; font: 700 14px "Nunito", sans-serif; color: #bfae8c; } #tabscr .gun .md .modart, #tabscr .gun .md svg { width: 34px; height: 34px; flex: none; }
#tabscr .sh { text-align: right; font: 900 25px "Fraunces", serif; } #tabscr .sh small { display: block; font: 800 12.5px/1.15 "Nunito", sans-serif; color: #dccba6; }
#tabscr .g3 .gun { padding-top: 5px; padding-bottom: 5px; } #tabscr .g3 .gun + .gun { margin-top: 6px; } #tabscr .g3 .pic { height: 58px; } #tabscr .g3 .pic img { height: 56px; } #tabscr .g3 .gun .lv { margin-bottom: 1px; } #tabscr .g3 .gun .md { height: 26px; } #tabscr .g3 .gun .md .modart, #tabscr .g3 .gun .md svg { width: 27px; height: 27px; }
#tabscr .rest { display: flex; justify-content: space-between; align-items: center; gap: 12px; margin-top: 9px; padding: 0 14px 0 6px; font: 800 15px "Nunito", sans-serif; color: #f0e0bc; } #tabscr .rest b { font: 900 21px "Fraunces", serif; }
#tabscr .col { display: flex; flex-direction: column; gap: 12px; min-width: 0; } #tabscr .col .bed:last-child { flex: 1; }
#tabscr .abs { display: grid; grid-template-columns: repeat(auto-fit, minmax(76px, 1fr)); gap: 8px 6px; } #tabscr .ab { position: relative; display: flex; flex-direction: column; align-items: center; text-align: center; font: 800 13px/1.12 "Nunito", sans-serif; }
#tabscr .ab .md2 { width: 50px; height: 50px; border-radius: 50%; background: var(--c); box-shadow: 0 0 0 3.5px var(--ink), inset 0 3px 0 rgba(255,255,255,.3), inset 0 -4px 0 rgba(0,0,0,.18); display: grid; place-items: center; margin: 4px 0 13px; } #tabscr .ab .md2 svg { width: 34px; height: 34px; } #tabscr .ab kbd { position: absolute; top: 45px; font: 900 12px "Nunito", sans-serif; min-width: 19px; height: 19px; box-sizing: border-box; padding: 0 6px; border-radius: 6px; display: grid; place-items: center; color: var(--ink); background: #fbeecf; box-shadow: 0 2px 0 #b9a68e, 0 0 0 2.5px var(--ink); } #tabscr .ab small { font: 800 12.5px "Nunito", sans-serif; color: #dccba6; }
#tabscr .jw { display: flex; flex-wrap: wrap; gap: 6px; } #tabscr .jw span { position: relative; width: 47px; height: 47px; border-radius: 13px; background: rgba(18,11,5,.5); box-shadow: inset 0 0 0 2px var(--t); display: grid; place-items: center; } #tabscr .jw .jwpic { width: 40px; height: 40px; } #tabscr .jw u { position: absolute; right: -3px; bottom: -4px; min-width: 18px; height: 17px; padding: 0 4px; box-sizing: border-box; border-radius: 7px; text-decoration: none; text-align: center; font: 900 12px/17px "Nunito", sans-serif; color: var(--ink); background: #fbeecf; box-shadow: 0 0 0 2px var(--ink); }
#tabscr .st { display: grid; grid-template-columns: minmax(0, .9fr) minmax(0, 1.1fr); column-gap: 18px; } #tabscr .st div:nth-child(n+3) { border-top: 1.5px solid rgba(251,238,207,.09); } #tabscr .st div { display: flex; align-items: center; gap: 8px; height: 37px; font: 800 14px "Nunito", sans-serif; color: #dccba6; white-space: nowrap; min-width: 0; } #tabscr .st svg { flex: none; width: 25px; height: 25px; padding: 4px; box-sizing: border-box; border-radius: 8px; background: var(--c); color: #fff6df; } #tabscr .st b { margin-left: auto; font: 900 16px "Fraunces", serif; color: #fbeecf; }
#tabscr .non { font: 700 14px "Nunito", sans-serif; color: #bfae8c; }
#tabscr .ft { display: flex; justify-content: center; align-items: center; gap: 8px; font: 800 15px "Nunito", sans-serif; color: #dccba6; } #tabscr .ft kbd { font: 900 13px "Nunito", sans-serif; height: 23px; padding: 0 9px; border-radius: 7px; display: inline-grid; place-items: center; color: var(--ink); background: #fbeecf; box-shadow: 0 3px 0 #b9a68e; }
@media (prefers-reduced-motion: reduce) { #tabscr.on .tw { animation: none; } #tabscr .bar i, #tabscr .bar u { transition: none; } }
`;
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const num = (n) => (n >= 1e6 ? (n / 1e6).toFixed(n >= 1e7 ? 1 : 2) + 'M' : n >= 1e5 ? Math.round(n / 1000) + 'k' : n >= 1e4 ? (n / 1000).toFixed(1) + 'k' : Math.round(n).toLocaleString());
const clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`, pct = (v) => `${v > 0 ? '+' : ''}${Math.round(v * 100)}%`;
const CLS = Object.fromEntries(CLASSES.map((c) => [c.id, c]));
let el = null, on = false, fitted = '', t = 0, key = '', keyD = null, t0 = 0, last = '';

// everybody in the game, the best first
function crew(game) {
  const P = game.player, N = game.net, L = [{ name: (N && N.name) || 'You', cls: P.cls.id, lv: Meta.clsLevel(P.cls.id), dmg: P.dmgAll || 0, kills: P.kills | 0, hs: P.headshots | 0, me: true, down: P.downed, host: N && N.active && N.role === 'host' }];
  if (N && N.ghosts) for (const G of N.ghosts.values()) if (G.fresh) L.push({ name: G.name || 'Player', cls: G.cls, lv: G.clv, dmg: G.dmg || 0, kills: G.kills | 0, hs: G.hs, down: G.down, dead: G.dead && !G.down, host: G.peer === N.hostPeer });
  return L.sort((a, b) => b.dmg - a.dmg || b.kills - a.kills);
}
const crown = `<svg viewBox="0 0 24 24" width="27" height="27" fill="currentColor">${GLYPH.crown}</svg>`;
function board(game) {
  const L = crew(game), all = L.reduce((s, r) => s + r.dmg, 0) || 1, team = L.length > 1, face = (C) => `<div class="face">${C ? clsArt(C.id, 54) : ukGnome('#9f764e', 48)}</div>`;
  const who = (r, C) => `<div class="who"><b>${esc(r.name)}</b><span>${C ? `${C.name}${r.lv ? `, level ${r.lv}` : ''}` : 'Player'}</span>${r.me && team ? '<em class="yo">You</em>' : ''}${r.down ? '<em class="dn">Down</em>' : r.dead ? '<em class="dn">Out</em>' : ''}${r.host && team ? '<em>Host</em>' : ''}</div>`;
  if (!team) { const r = L[0], m = Math.max(1, (game.time - t0) / 60);   // nobody else here: your own run, without a place and without a bar
    return `<div class="lbh cols one"><h3 style="grid-column:1/3">${crown}This run</h3><span>Damage</span><span>Kills</span><span>Headshots</span><span>Kills a minute</span></div><div class="row me cols one">${face(CLS[r.cls])}${who(r, CLS[r.cls])}<div class="n d">${num(r.dmg)}</div><div class="n d">${r.kills.toLocaleString()}</div><div class="n d">${r.hs.toLocaleString()}</div><div class="n d">${Math.round(r.kills / m)}</div></div>`; }
  return `<div class="lbh cols"><h3>${crown}Leaderboard</h3><span class="l">Share of the team’s damage</span><span>Damage</span><span>Kills</span><span>Headshots</span></div>`
    + L.map((r, i) => { const C = CLS[r.cls], q = 100 * r.dmg / all, w = Math.max(4, q).toFixed(1); return `<div class="row cols${r.me ? ' me' : ''}${r.dead ? ' out' : ''}"><div class="pl p${i + 1}">${i + 1}</div>${face(C)}${who(r, C)}<div class="bar" style="--c:${C ? C.hex : '#9f764e'}"><i style="width:${w}%"></i><u style="left:${q > 82 ? 0 : w}%">${Math.round(q)}%</u></div><div class="n d">${num(r.dmg)}</div><div class="n">${r.kills.toLocaleString()}</div><div class="n">${r.hs === undefined ? '<small>-</small>' : r.hs.toLocaleString()}</div></div>`; }).join('');
}
// how much of your damage came out of each gun, and the rest
const shares = (P) => { const R = P.runDmg || {}, all = P.dmgAll || 0, L = P.weapons.map((S) => (S.def >= 0 && all > 0 ? (R[S.def] || 0) / all : 0)); return { L, rest: all > 0 ? Math.max(0, 1 - Object.values(R).reduce((a, b) => a + b, 0) / all) : 0 }; };
function guns(game, P) {
  const Q = shares(P); let h = '';
  P.weapons.forEach((S, i) => { if (S.def < 0) return; const W = DATA.weapons[S.def], n = W.name, I = Meta.gunLevelInfo(n), base = n.replace(/^Legendary /, ''), r = gunRar(base), nh = Meta.hybridsOf(n).length, M = Meta.modsOn(n).map((id) => MODS.find((m) => m.id === id)).filter(Boolean); let im = ''; try { im = game.gunThumb ? game.gunThumb(n) : ''; } catch (e) { /* none */ }
    h += `<div class="gun" style="--c:${n !== base ? '#ffd24d' : r === 'Common' ? '#fbeecf' : RARITY_HEX[r] || '#fbeecf'}"><div class="pic">${im ? `<img src="${im}" alt="">` : ''}</div><div style="min-width:0"><b>${esc(n)}</b><div class="lv">Level ${I.level}${I.span ? `<u><i style="width:${Math.round(100 * I.into / I.span)}%"></i></u>` : ', max'}</div><div class="md">${M.length || nh ? M.map((m) => modArt(m.id)).join('') + (nh ? `<span>${nh} hybrid${nh > 1 ? 's' : ''}</span>` : '') : 'No mods'}</div>${(() => { const K = n !== base && perksOf(n)[Meta.gunPerk(n)]; return K ? `<div class="pkl" title="${esc(K.text)}">${perkArt(K)}<span>${esc(K.name)}</span></div>` : ''; })()}</div><div class="sh"><span data-sh="${i}">${Math.round(100 * Q.L[i])}%</span><small>of your<br>damage</small></div></div>`; });
  return `${h}<div class="rest"><span>Abilities, grenades and everything else</span><b data-sh="r">${Math.round(100 * Q.rest)}%</b></div>`;
}
function abilities(P) {
  const L = [], add = (k, col, pic, name, cd) => L.push(`<div class="ab"><div class="md2" style="--c:${col}">${pic}</div><kbd>${k}</kbd>${esc(name)}${cd ? `<small>${cd}</small>` : ''}</div>`), sec = (s) => `${s < 10 && s % 1 > 0.05 ? s.toFixed(1) : Math.round(s)}s`, pic = (s) => varSvg(s, '#fffaf0');
  if (P.meleeSpell) { const own = !!P.cls.ability, M = P.meleeSpell(), k = own ? 'f' : 'q'; add('Hold Q', own ? P.cls.hex : M.hex, pic(slotSym(P.cls.id, k, P.vari(k))), own ? P.cls.ability : M.name, own ? sec(P.abilityMax()) : ''); }
  const B = P.spells; if (B) B.slots.forEach((k, i) => { const sp = k && SPELL[k]; if (!sp) return; const pas = sp.kind === 'passive', cd = pas ? 0 : B.maxCd(k); add(pas ? 'Passive' : i + 1, spellHex(sp), spellSvg(sp), sp.name, cd ? sec(cd) : ''); });
  const G = P.grenades.length ? GRENADES[P.grenades[P.grenades.length - 1]] : null; if (G) add('E', G.hex, pic('<circle cx="10.6" cy="14.6" r="7.6"/><path d="M14.6 6.200l3.200 3.200 1.600-1.600-3.200-3.200z"/><path d="M18.600 5.400c1-1.900 2.200-2.400 3.600-1.800" fill="none" stroke="currentColor" stroke-width="1.700" stroke-linecap="round"/>'), G.name, `${P.grenades.length} left`);
  return L.join('');
}
function jewelry() {
  const L = Meta.worn(); if (!L.length) return '<div class="bed"><h3>Your jewelry</h3><div class="non">None yet. Bosses and strong enemies drop it.</div></div>'; injectJewelCss();
  return `<div class="bed"><h3>Your jewelry</h3><div class="jw">${L.map((it) => `<span style="--t:${TIERS[JEWEL[it.b].t].hex}" title="${esc(jewelName(it))}">${jewelPic(it.b)}<u>${jewelLevel(it)}</u></span>`).join('')}</div></div>`;
}
function stats(P) {
  const s = (n) => P.stat(n), H = { hp: '#c8321f', move: '#4c8f35', gun: '#b9761b', spell: '#14857c', dmg: '#d4551a', crit: '#c9940f', plate: '#7d6a4c' };
  const L = [['hp', 'heart', 'Health', Math.round(P.maxHealth)], ['dmg', 'burst', 'Damage', pct(s('Damage'))], ['plate', 'plate', 'Armor', Math.round(s('Armor'))], ['gun', 'rapid', 'Fire rate', pct(s('FireRate'))], ['hp', 'regen', 'Health regen', `${Math.round((+s('HealthRegen')) * 10) / 10}/s`], ['gun', 'reload', 'Reload speed', pct(s('ReloadSpeed'))], ['move', 'boot', 'Speed', Math.round(P.maxWalk)], ['crit', 'crit', 'Crit chance', `${Math.round(100 * s('CritChance'))}%`], ['move', 'dash', 'Dodge chance', `${Math.round(100 * s('Evasion'))}%`], ['crit', 'boom', 'Crit damage', pct(s('CritDamage'))], ['spell', 'wand', 'Ability damage', pct(P.spellBonus())], ['dmg', 'head', 'Headshot damage', pct(s('HeadshotDamage'))]];
  return L.map(([c, g, n, v]) => `<div style="--c:${H[c]}"><svg viewBox="0 0 24 24" fill="currentColor">${GLYPH[g]}</svg>${n}<b>${v}</b></div>`).join('');
}
function build(game, tag, hard) {
  const D = game.descent, LV = D.level, P = game.player;
  el.innerHTML = `<div class="tw"><div class="hd"><div class="cap">${LV.n}</div><div><h2>${esc(LV.name)}</h2><small>${esc(tag)}</small></div><div class="sp"></div>${hard ? `<div class="tag"><svg viewBox="0 0 24 24" fill="currentColor" style="--c:#1e150c">${GLYPH.skull}</svg>${esc(hard)}</div>` : ''}<div class="tag"><svg viewBox="0 0 24 24" fill="currentColor" style="--c:#1e150c">${GLYPH.clock}</svg><span data-t></span></div><div class="tag">${ukSpore(24)}<span data-s></span><i>earned</i></div></div>`
    + `<div class="lb" data-b></div><div class="yo2"><div class="bed${P.weapons.filter((S) => S.def >= 0).length > 2 ? ' g3' : ''}"><h3>Your guns</h3>${guns(game, P)}</div><div class="col"><div class="bed"><h3>Your abilities</h3><div class="abs">${abilities(P)}</div></div>${jewelry()}</div><div class="bed"><h3>Your stats</h3><div class="st">${stats(P)}</div></div></div><div class="ft"><kbd>Tab</kbd>Close</div></div>`;
}
function numbers(game) {
  const P = game.player, b = board(game); if (b !== last) { const n = last.split('class="row').length; last = b; el.querySelector('[data-b]').innerHTML = b; if (b.split('class="row').length !== n) fitted = ''; }
  el.querySelector('[data-t]').textContent = clock(Math.max(0, game.time - t0)); el.querySelector('[data-s]').textContent = `+${(P.sporesRun || 0).toLocaleString()}`;
  const Q = shares(P); el.querySelectorAll('[data-sh]').forEach((q) => { const k = q.dataset.sh, v = k === 'r' ? Q.rest : Q.L[k | 0]; q.textContent = `${Math.round(100 * v)}%`; });
}
// every frame, from the main loop. mode: what the page is doing; tag: which chapter, for under the name; hard: the difficulty
// it is laid out for a page of 1540 by 868 and grows and shrinks with the page as the menus do (--Z); on a low page it is made to fit, whoever is in it
function fit() { const w = el.querySelector('.tw'); w.style.zoom = ''; const r = w.getBoundingClientRect().height, m = innerHeight * 0.965; if (r > m) w.style.zoom = String(Math.floor(1000 * m / r) / 1000); fitted = `${innerWidth}x${innerHeight}`; }
export function tabTick(game, dt, mode, tag = '', hard = '') {
  const D = game && game.descent, LV = D && D.level, k = LV ? `${LV.n}:${D.seq || 0}` : ''; if (k !== key || D !== keyD) { key = k; keyD = D; t0 = game ? game.time : 0; }
  const P = game && game.player, want = !!(LV && mode === 'play' && P.showInventory && !P.menu && !P.dead && !game.victory && !game.range && !(game.village && game.village.on));
  if (!want) { if (on) { on = false; el.classList.remove('on'); } return false; }
  if (!el) { ukInject(); const s = document.createElement('style'); s.textContent = CSS; document.head.appendChild(s); el = document.createElement('div'); el.id = 'tabscr'; document.body.appendChild(el); }
  if (!on) { on = true; last = ''; build(game, tag, hard); numbers(game); el.classList.add('on'); fit(); t = 0; } else if ((t += dt) > 0.5) { t = 0; numbers(game); if (fitted !== `${innerWidth}x${innerHeight}`) fit(); }
  return true;
}
if (typeof window !== 'undefined' && /[?&]test/.test(location.search)) window.__tabTick = tabTick;
