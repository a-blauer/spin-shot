// The village's windows: Mossbottom's shop, the challenge board, and the four games of the Lucky Toadstool. Each is a
// card over the village (which goes on behind it). Gold moves through Meta: the shop spends it, the board pays it, and
// the casino takes a stake when you bet and pays when you win. The house keeps a little: slots about 3%, roulette 2.7%
// (one zero), high-low dice 2%, blackjack under 1% (3:2 naturals, the dealer stands on soft 17, no splits).
import { keepScroll } from './ui_scroll.js';
import * as THREE from 'three';
import { Meta, shopGuns, CP_PER_LV } from './meta.js';
import { COSMETICS, SLOT_NAMES, needText } from './cosmetics.js';
import { buildCharacter, animateCharacter } from './character.js';
import { MUTATORS, DIFFS, RARITY_HEX } from './data.js';
import { MAPS } from './maps.js';
import { SYM } from './casino_symbols.js';
import { WHEEL } from './casino_world.js';
import { TRAINING, KIND_NAMES } from './trainer.js';
import { MATS, MAT, PIECES, PIECE, jewelPic, JEWEL_MAX, rankCost, rankLine } from './jewels.js';
import { levels } from './levels.js';
import { cosSource } from './cos_drops.js';
import { TREES, TIER_NEED, nodeOf, talentMods, STAT_TXT } from './talents.js';
import { VARIANTS, VAR_COST, ALT_COST, varOf, varSvg } from './variants.js';
import { SPELL, CLASS_SPELLS } from './spells.js';
import { CLASSES } from './classes.js';
import { cosItem } from './cosmetics.js';
import { villageTheme } from './village_theme.js';
import { DATA } from './data.js';
import { SIG, sigCore } from './signatures.js';
import { MODS, GUN_MODS, MOD_MAX, modLine, HYBRID_MAX, bindCost, EVOLVE_SHARDS, BIND_FROM, GUN_MAX, EVOLVE_COST, hybridCost, itemPic, SHOP_MODS, SHOP_MOD_COST, BODY_MODS, SPELL_MODS, KEY_MODS, GREATER_DMG, GREATER_SHARDS, GREATER_HY_SHARDS } from './mods.js';
import { modArt, MOD_HUE } from './mod_art.js';
const DATA_W = () => DATA.weapons, SIGS = () => SIG;
import { ukCorners, ukIvy, ukGnome, ukLock, ukSpore, clsArt } from './ui_kit.js';

const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const fmt = (n) => Math.round(n).toLocaleString();
const cap1 = (t) => { t = String(t).toLowerCase(); return t.charAt(0).toUpperCase() + t.slice(1); };   // HAT TIP -> Hat tip
const coin = (s = '') => `<span class="spcoin ${s}">${ukSpore(s ? 16 : 22)}</span>`;   // spores are the money now (NOTES 133)
const apt = (s = '') => `<i class="apt ${s}"></i>`;   // an ascension point: the ascension mark, a pink diamond
const AP_HELP = 'A gun ascends when it carries a cleared level, once on each difficulty. Its first ascension pays 1 point, its second 2, its third 3.';
const SHOP_TABS = [
  { id: 'hats', name: 'Hats', slots: ['hat', 'hattip'] },
  { id: 'clothes', name: 'Clothes', slots: ['outfit', 'legs'] },
  { id: 'feet', name: 'Boots & Gloves', slots: ['boots', 'gloves'] },
  { id: 'trinkets', name: 'Trinkets', slots: ['neck', 'shoulder', 'waist', 'face', 'back'] },
  { id: 'guns', name: 'Guns' },
];
const STAKES = [5, 10, 25, 50, 100, 250, 500, 1000];
const CHIP_COL = { 5: '#5a7a9a', 10: '#3a6aa8', 25: '#3a8a4a', 50: '#c8962a', 100: '#1a1a1a', 250: '#8a3aa8', 500: '#b8392e', 1000: '#2a8a8a' };
// The reels: 57 stops each, the wild on one of them. The wild stands in for any symbol to make three of a kind (three
// wilds is the top prize); it does not make pairs. With these pays a spin returns about 97 in 100 (worked out exactly over
// every combination).
const REEL = { berry: 14, acorn: 12, bell: 10, clover: 8, star: 6, shroom: 4, hat: 2, wild: 1 };
const PAY3 = { berry: 6, acorn: 10, bell: 17, clover: 28, star: 52, shroom: 126, hat: 490, wild: 1400 };
const PAY2 = { berry: 1, acorn: 1.5, bell: 2, clover: 2.5, star: 3, shroom: 5, hat: 10, wild: 10 };   // the first two reels alike
const STOPS = Object.values(REEL).reduce((a, b) => a + b, 0);
const spinReel = () => { let r = Math.random() * STOPS; for (const k of Object.keys(REEL)) { r -= REEL[k]; if (r < 0) return k; } return 'berry'; };
const slotPay = (a, b, c) => { const nw = [a, b, c].filter((x) => x !== 'wild'); if (!nw.length) return PAY3.wild; if (nw.every((x) => x === nw[0])) return PAY3[nw[0]]; return a === b ? PAY2[a] : 0; };
const RED = new Set([1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36]);
const SUITS = ['♠', '♥', '♦', '♣'], RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];

export function makeVillageUI(H) {
  const el = document.getElementById('vpanel');
  let open = false, kind = '', arg = null, stake = 25;
  // shop state
  let tab = 'hats', pick = null, stage = null, filt = 'all';   // filt: all, buy (for sale), owned (yours), locked (earned)
  // casino state
  const C = { slot: { reels: ['berry', 'acorn', 'bell'], busy: false }, rou: { bets: {}, hist: [], busy: false, ang: 0, ball: 0 }, bj: null, dice: { target: 50, over: true, last: null, busy: false } };
  let msg = '', msgCls = '';
  const say = (t, c = '') => { msg = t; msgCls = c; const m = el.querySelector('.msg'); if (m) { m.textContent = t; m.className = 'msg ' + c; } };
  const purse = () => { const b = el.querySelector('.vp-purse b'); if (b) b.textContent = fmt(Meta.gold()); };
  const sound = (n, v = 0.8) => { try { H.audio.play(n, v); } catch (e) { /* no audio yet */ } };

  function show(k, a) {
    if (open && kind === k) return;
    open = true; kind = k; arg = a; msg = ''; msgCls = ''; pick = null;
    if (k === 'gunshop') tab = 'guns'; else if (k === 'shop' && tab === 'guns') tab = 'hats';   // the guns are sold at their own shop now
    if (k === 'roulette') { C.rou.bets = {}; H.rigs().rouletteBets({}); }
    H.entered(); if (['slots', 'roulette', 'blackjack', 'dice'].includes(k)) H.seat(k, a | 0); el.style.display = 'block'; render(); sound('S_UISelect', 0.7);
  }
  // the new pieces on a page stop being new once you have looked at the page and left it
  function seeTab() { if (kind === 'shop' && tab !== 'guns') Meta.cosSee(shopItems(tab).map((x) => x.slot + ':' + x.I.id)); }
  function close() { if (!open) return; seeTab(); open = false; el.style.display = 'none'; if (stage) stage.detach(); H.left(); }
  const head = (title, line, fr) => `<div class="vp-head"><div class="uk-sign">${ukIvy('l')}<span class="uk-nail"></span><div><h1>${title}</h1><small>${line}</small></div><span class="uk-nail"></span>${ukIvy('r')}</div><div style="flex:1"></div><div class="vp-purse${fr ? ' ap' : ''}"${fr ? ` title="${AP_HELP}"` : ''}>${fr ? apt() : coin()}<b>${fmt(fr ? Meta.ap() : Meta.gold())}</b>${fr ? '<i class="qm">?</i>' : ''}</div><button class="vp-x">Done<kbd>E</kbd></button></div>`;
  function render() {
    let h = '';
    if (kind === 'gunshop') h = renderJeweler();   // the Forge is the Jeweler now (NOTES 130)
    else if (kind === 'shop') h = renderShop();
    else if (kind === 'lectern') h = renderLectern();
    else if (kind === 'rangeguns') h = renderRangeGuns();
    else if (kind === 'trainer') h = renderTrainer();
    else if (kind === 'records') h = H.records.html();   // the Hall of Records (main.js draws it: it holds the ranks and rewards)
    else h = renderCasino();
    const bar = ['slots', 'roulette', 'blackjack', 'dice'].includes(kind); el.classList.toggle('bar', bar);
    villageTheme(); const keepK = el.dataset.k === kind; el.dataset.k = kind; const paint = () => { el.innerHTML = bar ? `<div class="vp-bar k-${kind}">${h}</div>` : `<div class="vp-card uk-cab k-${kind}">${ukCorners()}${h}</div>`; }; if (keepK) keepScroll(el, paint); else paint();   // the earthy kit (village_theme.js, NOTES 125)
    el.querySelector('.vp-x').onclick = (e) => { e.stopPropagation(); close(); };
    if (kind === 'gunshop') wireJeweler(); else if (kind === 'shop') { wireShop(); if (H.cosThumbs) H.cosThumbs(el); } else if (kind === 'lectern') wireLectern(); else if (kind === 'rangeguns') wireRangeGuns(); else if (kind === 'trainer') wireTrainer(); else if (kind === 'records') H.records.wire(el, () => { const sc = el.querySelector('.vp-scroll'), top = sc ? sc.scrollTop : 0; render(); const s2 = el.querySelector('.vp-scroll'); if (s2) s2.scrollTop = top; }); else wireCasino();
  }

  // ------------------------------------------------------------------ the shop
  function shopItems(t) {
    if (t === 'guns') return shopGuns().filter((w) => !w.legend).map((w) => ({ gun: true, name: w.name, w, state: Meta.gunState(w.name), price: Meta.gunPrice(w.name) })).sort((a, b) => ['owned', 'buy', 'locked'].indexOf(a.state) - ['owned', 'buy', 'locked'].indexOf(b.state) || a.price - b.price);
    const T = SHOP_TABS.find((q) => q.id === t), out = [];
    for (const slot of T.slots) for (const I of COSMETICS[slot]) { const own = Meta.cosOwned(slot, I.id), earn = !!I.need; out.push({ slot, I, name: I.name, state: own ? 'owned' : 'drop', src: cosSource(slot, I.id), price: 0 }); }   // clothes drop now, they are not sold (NOTES 134)
    return out;
  }
  function renderShop() {
    const items = shopItems(tab); if (!pick || pick.tab !== tab) { const first = items.find((x) => x.state === 'drop' || x.state === 'buy') || items[0]; pick = first ? { tab, key: first.gun ? first.name : first.slot + ':' + first.I.id } : null; }
    const gs = kind === 'gunshop', TABS = SHOP_TABS.filter((T) => (T.id === 'guns') === gs);
    let h = gs ? head('The Forge', 'Flintwhistle forges guns for ascension points. Every gun forged is yours to start a run with.', true) : head('Bramble &amp; Bolt', 'Mossbottom keeps a book of every piece and where it turns up. Wear what you have found.');
    h += '<div class="vp-body"><div class="shop-left"><div class="shop-stage" id="sstage"></div><div class="shop-info" id="sinfo"></div></div><div style="flex:1;min-width:0;display:flex;flex-direction:column">';
    h += `<div class="vp-tabs">${TABS.map((T) => { const L = shopItems(T.id), n = L.filter((x) => x.state === 'owned').length; const nw = gs ? 0 : L.filter((x) => Meta.cosNew(x.slot, x.I.id)).length; return `<div class="vp-tab ${T.id === tab ? 'on' : ''}" data-tab="${T.id}">${T.name}<i>${n}/${L.length}</i>${nw ? `<b class="tnew">${nw} new</b>` : ''}</div>`; }).join('')}</div>`;
    if (!gs) { const n = { all: items.length, drop: items.filter((x) => x.state === 'drop').length, owned: items.filter((x) => x.state === 'owned').length, locked: items.filter((x) => x.state === 'locked').length };
      h += `<div class="vp-filter">${[['all', 'All'], ['owned', 'Yours'], ['drop', 'Not found yet']].map(([k, nm]) => `<button class="${filt === k ? 'on' : ''}" data-f="${k}">${nm}<i>${n[k]}</i></button>`).join('')}</div>`; }
    h += '<div class="vp-scroll"><div class="grid">';
    if (tab === 'guns') {
      for (const x of items) {
        const k = x.name, sel = pick && pick.key === k, st = Meta.starter() === k;
        h += `<div class="it gun ${x.state === 'locked' ? 'lock' : ''} ${sel ? 'sel' : ''}" data-key="${esc(k)}" style="--rc:${RARITY_HEX[x.w.rarity] || '#888'}">${st ? '<span class="star">STARTING</span>' : ''}<img src="${H.thumb('gun', k)}" alt=""><div class="gi"><b>${esc(k)}</b><span>${esc(x.w.cls || '')}</span>${x.state === 'owned' ? '<div class="ok">OWNED</div>' : x.state === 'locked' ? `<div class="nd">${esc(Meta.howToUnlock('guns', k) || 'Unlocked by progress')}</div>` : `<div class="pr ${Meta.ap() < x.price ? 'poor' : ''}">${apt('s')}${fmt(x.price)}</div>`}</div></div>`;
      }
    } else {
      const T = SHOP_TABS.find((q) => q.id === tab); let shown = 0;
      for (const slot of T.slots) {
        const L = items.filter((q) => q.slot === slot && (filt === 'all' || q.state === filt)); if (filt === 'buy') filt = 'all'; if (!L.length) continue; shown += L.length;
        h += `<h4>${esc(cap1(SLOT_NAMES[slot] || slot))}</h4>`;
        for (const x of L) {
          const k = slot + ':' + x.I.id, sel = pick && pick.key === k, worn = Meta.look()[slot] === x.I.id;
          const pic = H.cosPic && H.cosPic(slot);
          h += `<div class="it ${pic ? 'pic' : ''} ${x.state === 'locked' ? 'lock' : ''} ${sel ? 'sel' : ''}" data-key="${esc(k)}">${worn ? '<span class="star">WEARING</span>' : ''}${Meta.cosNew(slot, x.I.id) ? '<span class="nw">New</span>' : ''}${pic ? `<img class="lth" data-k="${esc(k)}" alt="">` : ''}<b>${esc(x.name)}</b>${x.state === 'owned' ? `<div class="ok">${x.price || x.I.need ? 'OWNED' : 'STARTER KIT'}</div>` : x.state === 'locked' ? `<div class="nd">${esc(needText(x.I))}</div>` : `<div class="nd src">${esc(srcShort(x.src))}</div>`}</div>`;
        }
      }
      if (!shown) h += `<p class="empty">${filt === 'drop' ? 'You have found everything here.' : filt === 'owned' ? 'Nothing of yours here yet.' : 'Nothing to earn here.'}</p>`;
    }
    return h + '</div></div></div></div>';
  }
  // where a piece comes from, in the book's words
  const srcShort = (S2) => (S2.kind === 'reward' ? 'Reward' : S2.kind === 'any' ? 'Any level' : S2.kind === 'level' ? (() => { const L = levels().find((q) => q.key === S2.key); return L ? `Level ${L.n} only` : 'One level'; })() : '');
  const srcLong = (S2) => (S2.kind === 'reward' ? `Reward for ${S2.from}.` : S2.kind === 'any' ? 'Drops on any level.' : S2.kind === 'level' ? `Drops only on ${lvName(S2.key)}.` : '');
  function shopPick() { if (!pick) return null; const L = shopItems(tab); return L.find((x) => (x.gun ? x.name : x.slot + ':' + x.I.id) === pick.key) || null; }
  function shopInfo() {
    const x = shopPick(), box = el.querySelector('#sinfo'), stg = el.querySelector('#sstage'); if (!box) return;
    if (!x) { box.innerHTML = ''; return; }
    const poor = x.state === 'buy' && Meta.gold() < x.price;   // (NOTES 277) the Forge takes spores too
    let h = `<h3>${esc(x.name)}</h3><div class="tags">`;
    if (x.gun) {
      const W = x.w, st = Meta.starter() === x.name;
      h += `<span class="tag">${esc(W.cls || 'gun')}</span>${x.state === 'owned' ? '<span class="tag own">Owned</span>' : x.state === 'locked' ? '<span class="tag lock">Locked</span>' : ''}${st ? '<span class="tag start">Starting gun</span>' : ''}</div>`;
      h += `<div class="desc">${esc(W.desc || '')}</div><div class="stats"><div><span>DAMAGE</span><b>${Math.round(W.dmg * (W.pellets || 1))}</b></div><div><span>RATE</span><b>${(+W.rate || 0).toFixed(1)}/s</b></div><div><span>MAG</span><b>${W.mag}</b></div><div><span>RELOAD</span><b>${(+W.reload || 0).toFixed(1)}s</b></div></div>`;
      if (x.state === 'owned') h += `<div class="row"><button class="vp-btn ${st ? 'alt' : 'blue'}" id="sact" ${st ? 'disabled' : ''}>${st ? 'Your starting gun' : 'Start runs with it'}</button></div>`;
      else if (x.state === 'locked') h += `<div class="why">${esc(Meta.howToUnlock('guns', x.name) || 'Unlocked by progress, then sold here.')}</div>`;
      else h += `<div class="row"><button class="vp-btn" id="sbuy" ${poor ? 'disabled' : ''}>Forge  ${coin('s')} ${fmt(x.price)}</button></div>${poor ? `<div class="why">You need ${fmt(x.price - Meta.gold())} more spores.</div>` : '<div class="desc">Forged once; choose it at the Way Down before any run.</div>'}`;
      if (stage) stage.detach();
      if (stg) stg.innerHTML = `<img src="${H.thumb('gun', x.name)}" alt="">`;
    } else {
      const worn = Meta.look()[x.slot] === x.I.id;
      h += `<span class="tag">${esc(SLOT_NAMES[x.slot] || x.slot)}</span>${x.state === 'owned' ? '<span class="tag own">Owned</span>' : x.state === 'locked' ? '<span class="tag lock">Locked</span>' : ''}${worn ? '<span class="tag start">Wearing</span>' : ''}</div>`;
      if (x.state === 'owned') h += `<div class="desc">${worn ? 'You have it on.' : 'Yours. Put it on here, or change at your wardrobe at home.'}</div><div class="row"><button class="vp-btn blue" id="swear" ${worn ? 'disabled' : ''}>${worn ? 'Wearing it' : 'Wear it'}</button></div>`;
      else if (x.state === 'locked') h += `<div class="why">From a challenge: ${esc(needText(x.I))}</div><div class="desc">Shown on you on the left, so you know what you are working toward.</div>`;
      else h += `<div class="why src">${esc(srcLong(x.src))}</div><div class="desc">${x.src.kind === 'reward' ? 'It does not drop. Shown on you on the left.' : 'A rare drop: elites drop pieces more often, and bosses most often. Shown on you on the left.'}</div>`;
      if (stg && (!stage || !stg.contains(stage.canvas))) { stg.innerHTML = '<div class="hint">Drag to turn</div>'; stage = stage || makeStage(); stage.attach(stg); }
      if (stage) stage.dress(Object.assign(Meta.look(), { [x.slot]: x.I.id }), x.slot);
    }
    box.innerHTML = h;
    const buy = box.querySelector('#sbuy');
    if (buy) buy.onclick = (e) => {
      e.stopPropagation();
      const ok = x.gun ? Meta.buyGun(x.name) : Meta.buyCos(x.slot, x.I.id);
      if (ok) { sound('S_Buy', 0.9); if (!x.gun) Meta.setLook(x.slot, x.I.id); H.toast(x.gun ? `Forged: ${x.name}. It can start your runs now.` : `Bought: ${x.name}`, '#ffcd5a'); H.looked(); render(); } else sound('S_Deny', 0.6);
    };
    const wear = box.querySelector('#swear'); if (wear) wear.onclick = (e) => { e.stopPropagation(); Meta.setLook(x.slot, x.I.id); sound('S_Fit', 0.7); H.looked(); render(); };
    const act = box.querySelector('#sact'); if (act) act.onclick = (e) => { e.stopPropagation(); Meta.setStarter(x.name); sound('S_Fit', 0.7); render(); };
  }
  function wireShop() {
    el.querySelectorAll('.vp-tab').forEach((t) => { t.onclick = (e) => { e.stopPropagation(); if (t.dataset.tab === tab) return; seeTab(); tab = t.dataset.tab; pick = null; render(); }; });
    el.querySelectorAll('.vp-filter button').forEach((b) => { b.onclick = (e) => { e.stopPropagation(); filt = b.dataset.f; pick = null; render(); sound('S_UISelect', 0.4); }; });
    el.querySelectorAll('.it[data-key]').forEach((t) => { t.onclick = (e) => { e.stopPropagation(); pick = { tab, key: t.dataset.key }; el.querySelectorAll('.it.sel').forEach((q) => q.classList.remove('sel')); t.classList.add('sel'); sound('S_UISelect', 0.4); shopInfo(); }; });
    shopInfo();
  }
  // the try-on: your gnome in whatever is picked, on the one shared preview renderer
  function makeStage() {
    const P = H.preview(); if (!P) return null;
    const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(28, 400 / 520, 10, 4000);
    const fl = new THREE.Mesh(new THREE.CylinderGeometry(120, 130, 8, 40), new THREE.MeshBasicMaterial({ color: 0x4a3524 })); fl.position.y = -4; scene.add(fl);
    let ch = null, spin = 0.5, t = 0, zoom = 0, want = 0, drag = null, host = null;
    const S = {
      canvas: P.canvas,
      attach(hostEl) { host = hostEl; hostEl.prepend(P.canvas); P.canvas.onpointerdown = (e) => { drag = e.clientX; P.canvas.setPointerCapture(e.pointerId); }; P.canvas.onpointermove = (e) => { if (drag !== null) { spin += (e.clientX - drag) * 0.012; drag = e.clientX; } }; P.canvas.onpointerup = () => { drag = null; }; },
      detach() { host = null; },
      dress(L, slot) { if (ch) scene.remove(ch); ch = buildCharacter(L); if (ch.userData.rig && ch.userData.rig.gun) ch.userData.rig.gun.visible = false; scene.add(ch); want = ['hat', 'hattip', 'face', 'neck'].includes(slot) ? 1 : ['boots', 'legs'].includes(slot) ? -1 : 0; },
      tick(dt) {
        if (!host || !ch || !open || (kind !== 'shop' && kind !== 'gunshop')) return;
        const w = Math.max(200, host.clientWidth | 0), h2 = Math.max(200, host.clientHeight | 0);
        P.R.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); P.R.setSize(w, h2, false); cam.aspect = w / h2; cam.updateProjectionMatrix();
        t += dt; ch.rotation.y = S.fixed !== undefined ? S.fixed : spin + Math.sin(t * 0.5) * 0.25;   // fixed: tests hold a view animateCharacter(ch, t, 0, { preview: true });
        zoom += (want - zoom) * Math.min(1, dt * 5);
        // the whole hat in view however tall it is: from the shoulders to the tip, with room round it
        const R = ch.userData.rig, top = (R.topY || 220) + 12, hy = R.headY || 130, z = Math.max(0, zoom), lo = Math.max(0, -zoom), span = top - (hy - 60);
        const ty = (top * 0.5) * (1 - z - lo) + ((hy - 60 + top) / 2) * z + 40 * lo, dist = Math.max(560, top * 3) * (1 - z - lo * 0.4) + Math.max(360, span * 3.1) * z;
        cam.position.set(0, ty + 20, dist); cam.lookAt(0, ty, 0); P.R.render(scene, cam);
      },
    };
    window.__vstage = S; return S;
  }

  // ------------------------------------------------------------------ the Lectern: Mother Inkcap's book of pages
  // Each page read makes your runs harder in one way and pays more in another, until you close it again.
  // ---- the Lectern (NOTES 126): Mother Inkcap binds two top-rank mods into one hybrid, fixed for good to one gun in a
  // socket of its own, and evolves a level 30 gun to wake its special. Guns down the left; the picked one on the right.
  // ---- (NOTES 334) psiloshards: the Lectern's second page. Pick a mod (or a hybrid on a gun), see it now and greater, make it so
  let ltab = 'guns', lsel = '', psSure = false;
  const lxTabs = () => `<div class="lxtabs"><div class="vp-tab ${ltab === 'guns' ? 'on' : ''}" data-ltab="guns">Guns</div><div class="vp-tab ${ltab === 'shards' ? 'on' : ''}" data-ltab="shards">${itemPic('shard', 20)} Psiloshards <b>${Meta.shards()}</b></div></div>`;
  const pct = (v) => `+${Math.round(v * 100)}%`;
  function psItems() {
    const L = [], own = (M) => Meta.modLevel(M.id) > 0;
    for (const g of (Meta.ownedGuns ? Meta.ownedGuns() : [])) Meta.hybridsOf(g).forEach((Hy, i) => { const A = MODS.find((m) => m.id === Hy.a), B = MODS.find((m) => m.id === Hy.b); if (A && B) L.push({ key: `h:${g}:${i}`, grp: 'Hybrids on your guns', hy: Hy, gun: g, i, name: `${A.name} + ${B.name}`, sub: g, g: !!Hy.g, cost: GREATER_HY_SHARDS }); });
    const add = (grp, list, where) => { for (const M of list.filter(own)) { const lv = Meta.modLevel(M.id); L.push({ key: `m:${M.id}`, grp, id: M.id, M, name: M.name, lv, sub: M.key ? 'Keystone' : `Rank ${lv} of ${MOD_MAX}`, g: Meta.greater(M.id), cost: GREATER_SHARDS, where }); } };
    add('Gun mods', GUN_MODS, 'on any gun it is fitted to');
    add('Character mods', BODY_MODS, 'to every gun, while it is worn');
    add('Spell mods', SPELL_MODS, 'spell damage');
    add('Keystones', KEY_MODS, 'on the gun it is set in');
    return L;
  }
  function renderShards() {
    const n = Meta.shards(), items = psItems(); if (!items.some((x) => x.key === lsel)) { lsel = ''; psSure = false; }
    let h = head('The Lectern', 'Mother Inkcap binds mods together and wakes what sleeps in a gun.');
    h += `<div class="vp-body"><div class="lx"><div class="lxguns">${lxTabs()}<div class="psp"><div class="pspic">${itemPic('shard', 110)}</div><div class="pscount"><b>${n}</b><span>Psiloshard${n === 1 ? '' : 's'}</span></div>`;
    h += `<p>A psiloshard makes a mod greater. It keeps doing what it did, and adds damage: ${pct(GREATER_DMG / MOD_MAX)} for each rank, ${pct(GREATER_DMG)} at rank ${MOD_MAX}.</p>`;
    h += `<div class="pscost"><span>${itemPic('shard', 22)}</span><b>1</b> any mod you own</div><div class="pscost"><span>${itemPic('shard', 22)}${itemPic('shard', 22)}</span><b>2</b> a hybrid on a gun</div><p>Bind two greater mods into a hybrid and it is greater, for no more shards.</p>`;
    h += '<p class="dim">Psiloshards are very rare. Any enemy can drop one.</p></div></div><div class="lxmain">';
    const S = items.find((x) => x.key === lsel);
    if (!S) h += `<div class="lxbox psdet empty"><p>${items.length ? 'Pick a mod below to see what greater does to it.' : 'You own no mods yet. Mods drop in the levels.'}</p></div>`;
    else {
      const art = S.hy ? `<div class="pair">${modArt(S.hy.a)}${modArt(S.hy.b)}</div>` : modArt(S.id);
      const lv = S.hy ? S.hy.lv : S.M.key ? MOD_MAX : S.lv, top = S.hy ? HYBRID_MAX : MOD_MAX, dmg = GREATER_DMG * lv / top;
      const line = S.hy ? `${modLine(S.hy.a, S.hy.lv)}, ${modLine(S.hy.b, S.hy.lv)}` : modLine(S.id, S.M.key ? 1 : S.lv);
      const where = S.hy ? `on the ${S.gun} only` : S.where, what = S.M && S.M.spell ? 'spell damage' : 'damage';
      h += `<div class="lxbox psdet ${S.g ? 'isgr' : ''}"><div class="pshead">${art}<div><h3>${S.g ? 'Greater ' : ''}${esc(S.name)}</h3><span>${esc(S.hy ? `Hybrid on the ${S.gun}, level ${S.hy.lv} of ${HYBRID_MAX}` : S.sub)}</span></div></div>`;
      const grow = S.M && S.M.key ? '' : `<small>${lv >= top ? 'Top rank.' : `Grows to ${pct(GREATER_DMG)} at ${S.hy ? 'level' : 'rank'} ${top}.`}</small>`;
      if (S.g) h += `<div class="psvs one"><div class="gr"><h5>Greater</h5><p>${esc(line)}</p><p class="add">${pct(dmg)} ${what} ${esc(S.M && S.M.spell ? '' : where)}</p>${grow}</div></div>`;
      else {
        h += `<div class="psvs"><div><h5>Now</h5><p>${esc(line)}</p></div><i>&rsaquo;</i><div class="gr"><h5>Greater</h5><p>${esc(line)}</p><p class="add">${pct(dmg)} ${what} ${esc(S.M && S.M.spell ? '' : where)}</p>${grow}</div></div>`;
        const ok = n >= S.cost, shards = itemPic('shard', 20).repeat(S.cost);
        if (!ok) h += `<button class="vp-btn" disabled>Make it greater  ${shards} ${S.cost}</button><p class="dim">You need ${S.cost - n} more psiloshard${S.cost - n === 1 ? '' : 's'}.</p>`;
        else if (psSure) h += `<div class="lxwarn">This uses ${S.cost} psiloshard${S.cost > 1 ? 's' : ''} and cannot be undone. ${S.hy ? `The hybrid stays greater on the ${esc(S.gun)}.` : 'The mod stays greater on every gun it is fitted to. Binding it into a hybrid uses it up: two greater mods bound together make a greater hybrid.'}</div><div class="psbtns"><button class="vp-btn red" data-psgo>Yes, make it greater</button><button class="vp-btn alt" data-psno>Not yet</button></div>`;
        else h += `<button class="vp-btn psgo" data-psask>Make it greater  ${shards} ${S.cost}</button>`;
      }
      h += '</div>';
    }
    let grp = '';
    for (const x of items) {
      if (x.grp !== grp) { h += `${grp ? '</div></div>' : ''}<div class="lxbox"><h4>${x.grp.toUpperCase()}</h4><div class="lxmods">`; grp = x.grp; }
      const hue = x.hy ? MOD_HUE[x.hy.a] : MOD_HUE[x.id];
      h += `<div class="lxm psc ${x.g ? 'gr' : ''} ${x.key === lsel ? 'on' : ''}" data-ps="${esc(x.key)}" style="--h:${hue}">${x.hy ? `<div class="pair">${modArt(x.hy.a, { glow: false })}${modArt(x.hy.b, { glow: false })}</div>` : modArt(x.id)}<b>${esc(x.name)}</b><span>${x.g ? 'Greater' : esc(x.sub)}</span></div>`;
    }
    if (grp) h += '</div></div>';
    return h + '</div></div></div>';
  }
  let lgun = '', lpick = [], bindSure = false;
  function renderLectern() {
    if (ltab === 'shards') return renderShards();
    const G = Meta.ownedGuns ? Meta.ownedGuns() : ['Copperhead']; if (!G.includes(lgun)) { lgun = G[0]; lpick = []; }
    const W = DATA_W().find((w) => w.name === lgun), I = Meta.gunLevelInfo(lgun), Hys = Meta.hybridsOf(lgun), sg = SIGS()[lgun.replace(/^Legendary /, '')];
    let h = head('The Lectern', 'Mother Inkcap binds mods together and wakes what sleeps in a gun.');
    h += `<div class="vp-body"><div class="lx"><div class="lxguns">${lxTabs()}`;
    for (const g of G) { const J = Meta.gunLevelInfo(g), hy = Meta.hybridsOf(g).length; h += `<div class="it gun lxg ${g === lgun ? 'sel' : ''}" data-lg="${esc(g)}"><img src="${H.thumb('gun', g)}" alt=""><div class="lxn"><b>${esc(g)}</b><span>Lv ${J.level}${Meta.gunEvolved(g) ? '  -  evolved' : ''}${hy ? `  -  ${hy > 1 ? `${hy} hybrids` : 'hybrid'}` : ''}</span></div></div>`; }
    h += `</div><div class="lxmain"><div class="lxres"><span>${coin()} <b>${fmt(Meta.spores())}</b> spores</span></div>`;
    h += `<div class="lxhero"><img src="${H.thumb('gun', lgun)}" alt=""><div><h3>${esc(lgun)}</h3><p>Level ${I.level} of ${GUN_MAX}</p></div></div>`;
    // evolve
    h += '<div class="lxbox"><h4>EVOLVE</h4>';
    if (!sg) h += '<p class="dim">This gun has no special to wake.</p>';
    else {
      h += `<p><b>${esc(sg.name)}</b>: ${esc(sg.short || '')}</p>`;
      if (sigCore(lgun)) h += '<p class="ok">This is how it works, so it is always on. Nothing to evolve.</p>';
      else if (Meta.gunEvolved(lgun)) h += '<p class="ok">Evolved. Its special is on.</p>';
      else if (I.level < GUN_MAX) h += `<p class="dim">Reach gun level ${GUN_MAX} to evolve it. ${fmt(Math.ceil(I.span - I.into))} to level ${I.level + 1}.</p>`;
      else h += `<button class="vp-btn" data-evolve ${Meta.spores() >= EVOLVE_COST ? '' : 'disabled'}>Evolve  ${coin('s')} ${fmt(EVOLVE_COST)}</button>${Meta.spores() < EVOLVE_COST ? `<p class="dim">You need ${fmt(EVOLVE_COST - Meta.spores())} more spores.</p>` : ''}`;
    }
    // (NOTES 313) a gun can hold as many hybrids as it has mod slots; each takes one of them for good
    const room = Meta.canHybrid(lgun), slots = Meta.gunSlots(lgun);
    h += `</div><div class="lxbox"><h4>HYBRIDS  ${Hys.length}/${Math.max(1, slots)}</h4>`;
    Hys.forEach((Hy, k) => {
      const A = MODS.find((m) => m.id === Hy.a), B = MODS.find((m) => m.id === Hy.b), max = Hy.lv >= HYBRID_MAX, c = hybridCost(Hy.lv);
      h += `<div class="lxhy"><div class="pair">${modArt(Hy.a)}<i>+</i>${modArt(Hy.b)}</div><div><b>${Hy.g ? 'Greater ' : ''}${esc(A.name)} + ${esc(B.name)}</b><span>Level ${Hy.lv} of ${HYBRID_MAX}${Hy.g ? `  -  +${Math.round(Meta.hyGreaterDmg(Hy) * 100)}% damage` : ''}</span><p>${esc(modLine(Hy.a, Hy.lv, W))}<br>${esc(modLine(Hy.b, Hy.lv, W))}</p></div></div>`;
      h += max ? '<p class="ok">Top level.</p>' : `<button class="vp-btn" data-hylv="${k}" ${Meta.spores() >= c ? '' : 'disabled'}>Level up  ${coin('s')} ${fmt(c)}</button>${Meta.spores() < c ? `<p class="dim">You need ${fmt(c - Meta.spores())} more spores.</p>` : ''}`;
    });
    if (!room) h += `<p class="dim">Every open mod slot on this gun holds a hybrid.${I.level < 24 ? ' More slots open at gun levels 8, 16 and 24.' : ''}</p>`;
    else {
      const top = GUN_MODS.filter((M) => Meta.modLevel(M.id) >= MOD_MAX);
      lpick = lpick.filter((id) => top.some((M) => M.id === id));
      h += `<p class="dim">${Hys.length ? 'Add another: pick' : 'Pick'} two gun mods at rank ${MOD_MAX}. They become one hybrid in one of this gun’s mod slots, for good. The hybrid starts at level 1 and both mods are used up.</p>`;
      if (!top.length) h += `<p class="dim">You have no gun mods at rank ${MOD_MAX} yet.</p>`;
      else h += `<div class="lxmods">${top.map((M) => `<div class="lxm psc ${Meta.greater(M.id) ? 'gr' : ''} ${lpick.includes(M.id) ? 'on' : ''}" data-lm="${M.id}" style="--h:${MOD_HUE[M.id]}">${modArt(M.id)}<b>${esc(M.name)}</b>${Meta.greater(M.id) ? '<span>Greater</span>' : ''}</div>`).join('')}</div>`;
      if (lpick.length === 2) { const [a, b] = lpick, A = MODS.find((m) => m.id === a), B = MODS.find((m) => m.id === b), sa = Meta.modSpare(a), sb = Meta.modSpare(b);   /* (NOTES 291) say plainly what binding does */
        { const ga = Meta.greater(a), gb = Meta.greater(b); h += `<p>${ga && gb ? 'Greater hybrid' : 'Hybrid'} at level 1: ${ga && gb ? `+${Math.round(GREATER_DMG / HYBRID_MAX * 100)}% damage, ` : ''}${esc(modLine(a, 1, W))}, ${esc(modLine(b, 1, W))}.</p>`; if (ga !== gb) h += `<p class="dim">Only ${esc((ga ? A : B).name)} is greater. Binding it uses it up and the hybrid is not greater. Bind two greater mods for a greater hybrid.</p>`; }
        h += `<div class="lxwarn"><b>This binds them to the ${esc(lgun)} only, for good.</b> The hybrid works on no other gun, it takes one of the gun’s mod slots for good, and it cannot be undone. ${esc(A.name)} and ${esc(B.name)} are used up: ${[[A, sa], [B, sb]].map(([M, n]) => n ? `a spare ${esc(M.name)} takes its place at rank 1` : `you will own no ${esc(M.name)}`).join('; ')}.</div>`;
        h += bindSure ? `<button class="vp-btn red" data-bind>Yes, bind them to the ${esc(lgun)}</button><button class="vp-btn alt" data-bindno>Not yet</button>` : `<button class="vp-btn" data-bindask>Bind them to the ${esc(lgun)}</button>`; }
    }
    h += '</div>';
    // (NOTES 215) the shop: the five plain gun mods, 750 spores a copy. (NOTES 265) only ones you do not own: one fits every gun.
    h += `<div class="lxbox"><h4>BASIC MODS</h4><p class="dim">${fmt(SHOP_MOD_COST)} spores each. You have ${fmt(Meta.spores())}. One you own fits every gun.</p><div class="lxmods">`;
    for (const id of SHOP_MODS) { const M = MODS.find((m) => m.id === id), n = Meta.modCopies(id); h += `<div class="lxm lxbuy" style="--h:${MOD_HUE[id]}">${modArt(id)}<b>${esc(M.name)}</b><span class="dim">${n ? 'Owned: fits every gun' : 'Not owned'}</span><button class="vp-btn" data-buymod="${id}" ${!n && Meta.spores() >= SHOP_MOD_COST ? '' : 'disabled'}>${n ? 'Owned' : `Buy  ${fmt(SHOP_MOD_COST)}`}</button></div>`; }
    h += '</div></div>';
    h += '</div></div></div>';
    return h;
  }
  // ---- the Firing Range's gun rack (NOTES 324): every gun you own; pick one and it goes into your hands at once
  function renderRangeGuns() {
    const G = Meta.ownedGuns ? Meta.ownedGuns() : [], cur = H.rangeGuns ? H.rangeGuns() : [];
    let h = head('Gun Rack', 'Pick any gun you own to try it here. It goes in your hand.');
    h += `<div class="vp-body"><div class="vp-scroll"><div class="lxguns rgrid" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:10px;width:auto;max-height:none;overflow:visible">`;
    for (const g of G) { const J = Meta.gunLevelInfo(g), on = cur[0] === g, held = cur.includes(g); h += `<div class="it gun lxg ${on ? 'sel' : ''}" data-rg="${esc(g)}"><img src="${H.thumb('gun', g)}" alt=""><div class="lxn"><b>${esc(g)}</b><span>Lv ${J.level}${on ? '  -  in your hand' : held ? '  -  carried' : ''}</span></div></div>`; }
    h += '</div></div></div>';
    return h;
  }
  function wireRangeGuns() { el.querySelectorAll('[data-rg]').forEach((b) => { b.onclick = (e) => { e.stopPropagation(); if (H.rangeEquip) H.rangeEquip(b.dataset.rg); sound('S_UISelect', 0.6); close(); }; }); }
  function wireLectern() {
    el.querySelectorAll('[data-ltab]').forEach((b) => { b.onclick = (e) => { e.stopPropagation(); ltab = b.dataset.ltab; psSure = false; bindSure = false; sound('S_UISelect', 0.6); render(); }; });
    el.querySelectorAll('[data-ps]').forEach((b) => { b.onclick = (e) => { e.stopPropagation(); lsel = lsel === b.dataset.ps ? '' : b.dataset.ps; psSure = false; sound('S_UISelect', 0.5); render(); const d = el.querySelector('.psdet'); if (d && d.scrollIntoView) d.scrollIntoView({ block: 'nearest' }); }; });
    { const q = (k) => el.querySelector(k);
      if (q('[data-psask]')) q('[data-psask]').onclick = (e) => { e.stopPropagation(); psSure = true; sound('S_UISelect', 0.6); render(); };
      if (q('[data-psno]')) q('[data-psno]').onclick = (e) => { e.stopPropagation(); psSure = false; render(); };
      if (q('[data-psgo]')) q('[data-psgo]').onclick = (e) => { e.stopPropagation(); psSure = false; const [k, a, i] = lsel.split(':'), ok = k === 'h' ? Meta.enhanceHybrid(a, +i || 0) : Meta.enhanceMod(a); if (ok) { sound('S_PowerUp', 0.9); if (H.changed) H.changed(); } else sound('S_Deny', 0.6); render(); }; }
    el.querySelectorAll('[data-buymod]').forEach((b) => { b.onclick = (e) => { e.stopPropagation(); if (Meta.buyMod(b.dataset.buymod)) { sound('S_Upgrade', 0.8); if (H.changed) H.changed(); } else sound('S_Deny', 0.6); render(); }; });
    el.querySelectorAll('[data-lg]').forEach((b) => { b.onclick = (e) => { e.stopPropagation(); lgun = b.dataset.lg; lpick = []; bindSure = false; sound('S_UIMove', 0.5); render(); }; });
    el.querySelectorAll('[data-lm]').forEach((b) => { b.onclick = (e) => { e.stopPropagation(); const id = b.dataset.lm; lpick = lpick.includes(id) ? lpick.filter((k) => k !== id) : lpick.concat([id]).slice(-2); bindSure = false; sound('S_UISelect', 0.5); render(); }; });
    const q = (k) => el.querySelector(k);
    if (q('[data-evolve]')) q('[data-evolve]').onclick = (e) => { e.stopPropagation(); if (Meta.evolveGun(lgun)) { sound('S_LevelUp', 0.9); if (H.changed) H.changed(); } render(); };
    if (q('[data-bindask]')) q('[data-bindask]').onclick = (e) => { e.stopPropagation(); bindSure = true; sound('S_UISelect', 0.6); render(); };   // (NOTES 291) a second press to be sure
    if (q('[data-bindno]')) q('[data-bindno]').onclick = (e) => { e.stopPropagation(); bindSure = false; render(); };
    if (q('[data-bind]')) q('[data-bind]').onclick = (e) => { e.stopPropagation(); bindSure = false; if (lpick.length === 2 && Meta.makeHybrid(lgun, lpick[0], lpick[1])) { lpick = []; sound('S_PowerUp', 0.9); if (H.changed) H.changed(); } render(); };
    el.querySelectorAll('[data-hylv]').forEach((b) => { b.onclick = (e) => { e.stopPropagation(); if (Meta.levelHybrid(lgun, +b.dataset.hylv || 0)) { sound('S_Upgrade', 0.8); if (H.changed) H.changed(); } else sound('S_Deny', 0.6); render(); }; });
  }

  // ------------------------------------------------------------------ the Training Yard: Old Hobnail's lessons
  // ------------------------------------------------------------------ the Jeweler (NOTES 130): worn pieces and the pouch on
  // the left, what can be made on the right
  let jtab = 'ring';
  const lvName = (key) => { const L = levels().find((q) => q.key === key); return L ? `Level ${L.n}, ${L.name}` : ''; };
  function renderJeweler() {
    const W = Meta.worn(); let h = head('The Jeweler', 'Pennywhistle makes rings and amulets from what each level drops.');
    const slot = (id, k, lab) => `<div class="jwslot ${id ? 'full' : ''}" ${id ? `data-joff="${k}"` : ''} title="${id ? 'Take it off' : ''}">${id ? jewelPic(id, 70) : `<i>${lab}</i>`}<b>${id ? esc(PIECE[id].name) : 'Empty'}</b>${id ? `<small>${esc(PIECE[id].text)}</small>` : ''}</div>`;
    h += `<div class="vp-body"><div class="jw"><aside class="jwside"><h4>Worn</h4><div class="jwworn">${slot(W.r[0], 0, 'Ring')}${slot(W.r[1], 1, 'Ring')}${slot(W.a, 'a', 'Amulet')}</div>`;
    h += '<h4>Pouch</h4><div class="jwpouch">';
    for (const M of MATS) { const n = Meta.matCount(M.id); h += `<div class="jwm ${n ? '' : 'none'}" title="${esc(M.name)}. Drops on ${esc(lvName(M.level))}">${jewelPic(M.id, 40)}<b>${n}</b></div>`; }
    h += `</div><p class="jwhint">Each level drops its own material. Elites drop it more often, and bosses nearly always.</p></aside><section class="jwmain"><div class="jwtabs">${[['ring', 'Rings'], ['amulet', 'Amulets']].map(([k, n]) => `<div class="vp-tab ${jtab === k ? 'on' : ''}" data-jtab="${k}">${n}</div>`).join('')}</div><div class="jwgrid">`;
    for (const P of PIECES.filter((q) => q.kind === jtab)) {
      const own = Meta.jewelOwned(P.id), worn = [...W.r, W.a].filter((x) => x === P.id).length, can = Meta.canCraft(P.id);
      h += `<div class="jwc ${own ? 'own' : ''}"><div class="jwtop">${jewelPic(P.id, 72)}<div><h5>${esc(P.name)}</h5><p>${esc(P.text)}</p>${own ? `<span class="jwown">Made: ${own}${worn ? `, ${worn} worn` : ''}  -  Rank ${Meta.jewelRank(P.id)} of ${JEWEL_MAX}</span>` : ''}</div></div><div class="jwcost">`;
      for (const [m, n] of Object.entries(P.cost)) { const have = Meta.matCount(m); h += `<span class="${have >= n ? 'ok' : ''}" title="${esc(MAT[m].name)}. Drops on ${esc(lvName(MAT[m].level))}">${jewelPic(m, 28)}${Math.min(have, n)}/${n}</span>`; }
      h += `<span class="g ${Meta.gold() >= P.gold ? 'ok' : ''}">${ukSpore(16)} ${fmt(P.gold)}</span></div><div class="jwbtns"><button class="vp-btn" data-jmake="${P.id}" ${can ? '' : 'disabled'}>Make</button>${own > worn ? `<button class="vp-btn blue" data-jwear="${P.id}">Wear</button>` : ''}</div>`;
      { const r = Meta.jewelRank(P.id);   /* (NOTES 281) ranking it up */
        if (r && r < JEWEL_MAX) { const C = rankCost(P, r); h += `<div class="jwrank"><b>Rank ${r + 1}: ${esc(rankLine(P, r + 1))}</b><div class="jwcost">${Object.entries(C.mats).map(([m, n]) => { const have = Meta.matCount(m); return `<span class="${have >= n ? 'ok' : ''}" title="${esc(MAT[m].name)}">${jewelPic(m, 24)}${Math.min(have, n)}/${n}</span>`; }).join('')}<span class="g ${Meta.gold() >= C.gold ? 'ok' : ''}">${ukSpore(16)} ${fmt(C.gold)}</span></div><button class="vp-btn" data-jrank="${P.id}" ${Meta.canRankJewel(P.id) ? '' : 'disabled'}>Rank up</button></div>`; }
        else if (r >= JEWEL_MAX) h += '<div class="jwrank top"><b>Top rank</b></div>'; }
      h += '</div>';
    }
    return h + '</div></section></div></div>';
  }
  function wireJeweler() {
    const on = (q, fn) => el.querySelectorAll(q).forEach((b) => { b.onclick = (e) => { e.stopPropagation(); fn(b); if (H.changed) H.changed(); render(); }; });
    on('[data-jtab]', (b) => { jtab = b.dataset.jtab; sound('S_UISelect', 0.6); });
    on('[data-jmake]', (b) => { const P = PIECE[b.dataset.jmake]; if (Meta.craftJewel(P.id)) { sound('S_Upgrade', 0.8); H.toast(`Made: ${P.name}`, '#ffd24d'); purse(); if (H.looked) H.looked(); } else sound('S_Deny', 0.6); });
    on('[data-jrank]', (b) => { const P = PIECE[b.dataset.jrank]; if (Meta.rankJewel(P.id)) { sound('S_Upgrade', 0.8); H.toast(`${P.name}: rank ${Meta.jewelRank(P.id)}`, '#ffd24d'); purse(); } else sound('S_Deny', 0.6); });
    on('[data-jwear]', (b) => { if (Meta.wearJewel(b.dataset.jwear)) sound('S_Fit', 0.7); else sound('S_Deny', 0.6); });
    on('[data-joff]', (b) => { Meta.removeJewel(b.dataset.joff); sound('S_Fit', 0.6); });
  }

  let tcls = '', tsel = '';
  // the talent trees (NOTES 129): three branches of five tiers, a node picked shows below the tree
  function renderTrainer() {
    if (!tcls || !Meta.classOpen(tcls)) tcls = Meta.cls();
    if (VARIANTS[tcls]) return renderVariants();
    if (!TREES[tcls]) return renderLessons();
    const C = CLASSES.find((q) => q.id === tcls) || CLASSES[0], cp = Meta.cp(C.id), B3 = TREES[C.id], R = Meta.talents(C.id), LI = Meta.clsLevelInfo(C.id);
    if (!nodeOf(C.id, tsel)) tsel = B3[0].tiers[0][0].id;
    let h = head('The Training Yard', `Old Hobnail teaches every class. Each class level gives ${CP_PER_LV} points.`);
    h += '<div class="vp-body"><div class="ty"><aside class="tyside">';
    const open = CLASSES.filter((K) => Meta.classOpen(K.id));
    if (open.length > 1) h += `<div class="ctabs">${open.map((K) => `<div class="ctab ${K.id === C.id ? 'on' : ''}" data-cls="${K.id}" style="--cc:${K.hex}"><b>${esc(K.name)}</b></div>`).join('')}</div>`;
    h += `<div class="tycls" style="--cc:${C.hex}">${clsArt(C.id, 58)}<div><b>${esc(C.name)}</b><span>Class level ${LI.level}</span><div class="tybar"><i style="width:${LI.span ? Math.round(100 * LI.into / LI.span) : 100}%"></i></div></div></div>`;
    h += `<div class="typts"><b>${fmt(cp)}</b><span>points to spend<small>${fmt(Meta.cpEarned(C.id))} earned in all</small></span><em class="tyq" title="Every ${esc(C.name)} class level gives ${CP_PER_LV} points. Unlearning gives every point back.">?</em></div>`;
    const CS = CLASS_SPELLS[C.id] || [];
    if (CS.length) { h += '<div class="tybox"><h4>Spells</h4>'; for (const [k, lv] of CS) { const sp = SPELL[k]; if (!sp) continue; const got = LI.level >= lv; h += `<div class="tysp ${got ? 'on' : ''}"><b>${esc(sp.name)}</b><span>${got ? 'Known' : `Class level ${lv}`}</span></div>`; } h += '</div>'; }
    const sum = {}; for (const [k, v] of talentMods(C.id, R)) sum[k] = (sum[k] || 0) + v;
    const lines = Object.entries(sum).map(([k, v]) => STAT_TXT[k] ? STAT_TXT[k](Math.round(v * 1000) / 1000) : '').filter(Boolean);
    h += `<div class="tybox tytot"><h4>Your talents</h4>${lines.length ? lines.map((t) => `<p>${esc(t)}</p>`).join('') : '<p class="dim">Nothing learned yet.</p>'}</div>`;
    h += `<button class="vp-btn alt tyreset" data-treset ${Object.keys(R).length ? '' : 'disabled'}>Unlearn all</button></aside><section class="tytree"><div class="tybrs">`;
    for (const B of B3) {
      const n = Meta.talentBranchRanks(C.id, B.key);
      h += `<div class="tybr" style="--bc:${B.hex}"><header><b>${esc(B.name)}</b><span>${esc(B.blurb)}</span><i>${n}</i></header><div class="tyts">`;
      B.tiers.forEach((T, t) => {
        const op = Meta.talentTierOpen(C.id, B.key, t);
        h += `<div class="tyt ${op ? 'open' : 'shut'} ${t === 4 ? 'cap' : ''} ${T.length > 1 ? 'two' : ''}">${t ? `<i class="tyvine ${op ? 'lit' : ''}"></i>` : ''}`;
        if (!op) h += `<em class="tyneed">${ukLock('#c8b890')}<span>${TIER_NEED[t]}</span></em>`;
        for (const x of T) {
          const r = R[x.id] || 0, st = Meta.talentState(C.id, x.id);
          h += `<div class="tyn st-${st} ${r ? 'has' : ''} ${x.id === tsel ? 'sel' : ''}" data-tn="${x.id}"><div class="tym">${modArt(x.art, { glow: r > 0 })}</div><div class="tyr">${Array.from({ length: x.max }, (_, i) => `<i class="${i < r ? 'on' : ''}"></i>`).join('')}</div><b>${esc(x.name)}</b></div>`;
        }
        h += '</div>';
      });
      h += '</div></div>';
    }
    // the picked node
    const f = nodeOf(C.id, tsel), x = f.n, r = R[x.id] || 0, st = Meta.talentState(C.id, x.id);
    const why = r && !Meta.canUnlearn(C.id, x.id) && st === 'max' ? 'Fully learned. Ranks above need it' : st === 'shut' ? `Needs ${TIER_NEED[f.tier]} ranks in ${f.B.name} below it` : st === 'short' ? `Needs ${fmt(x.cost)} points` : st === 'max' ? 'Fully learned' : '';
    h += `</div><div class="tydet" style="--bc:${f.B.hex}"><div class="tym big">${modArt(x.art)}</div><div class="tyinfo"><small>${esc(f.B.name)}  -  tier ${f.tier + 1}${f.tier === 4 ? ', capstone' : ''}</small><h3>${esc(x.name)} <em>${r} / ${x.max}</em></h3>`;
    h += r ? `<p>Now: ${esc(x.text(r))}</p>` : '';
    h += r < x.max ? `<p class="nx">${r ? 'Next rank' : 'First rank'}: ${esc(x.text(r + 1))}</p>` : '';
    h += `</div><div class="tyact">${why ? `<span class="tywhy">${esc(why)}</span>` : ''}${r < x.max ? `<button class="vp-btn" data-tlearn="${x.id}" ${st === 'can' ? '' : 'disabled'}>Learn  ·  ${fmt(x.cost)} pts</button>` : ''}${r ? `<button class="vp-btn alt" data-tunlearn="${x.id}" ${Meta.canUnlearn(C.id, x.id) ? '' : 'disabled title="Something above needs this rank"'}>Unlearn</button>` : ''}</div></div>`;
    return h + '</section></div></div>';
  }
  // ability variants and alterations (NOTES 156): a row for each ability. Variants are another form of it (one fitted at
  // a time, or none), alterations add to it whatever form it takes. A card picked shows below with what it does.
  let vsel = '';
  function renderVariants() {
    const C = CLASSES.find((q) => q.id === tcls) || CLASSES[0], cp = Meta.cp(C.id), SL = VARIANTS[C.id], LI = Meta.clsLevelInfo(C.id);
    const all = []; for (const sl of SL) { all.push({ id: 'base:' + sl.key, sl, kind: 'base' }); for (const v of sl.vars) all.push({ id: v.id, v, sl, kind: 'var' }); for (const v of sl.alts) all.push({ id: v.id, v, sl, kind: 'alt' }); }
    if (!all.some((x) => x.id === vsel)) vsel = all[1].id;
    let h = head('The Training Yard', `Spend class points on new ways to use each class’s abilities. Each class level gives ${CP_PER_LV} points.`);
    h += '<div class="vp-body"><div class="ty"><aside class="tyside">';
    const open = CLASSES.filter((K) => Meta.classOpen(K.id));
    if (open.length > 1) h += `<div class="ctabs">${open.map((K) => `<div class="ctab ${K.id === C.id ? 'on' : ''}" data-cls="${K.id}" style="--cc:${K.hex}"><b>${esc(K.name)}</b></div>`).join('')}</div>`;
    h += `<div class="tycls" style="--cc:${C.hex}">${clsArt(C.id, 58)}<div><b>${esc(C.name)}</b><span>Class level ${LI.level}</span><div class="tybar"><i style="width:${LI.span ? Math.round(100 * LI.into / LI.span) : 100}%"></i></div></div></div>`;
    h += `<div class="typts"><b>${fmt(cp)}</b><span>points to spend<small>${fmt(Meta.cpEarned(C.id))} earned in all</small></span><em class="tyq" title="Every ${esc(C.name)} class level gives ${CP_PER_LV} points. Unlearning gives every point back.">?</em></div>`;
    h += '<div class="tybox tytot"><h4>Equipped</h4>';
    for (const sl of SL) { const p = Meta.varPick(C.id, sl.key), V = p && sl.vars.find((x) => x.id === p), A = sl.alts.filter((x) => Meta.varOwned(C.id, x.id)); h += `<p><b>${sl.label || (sl.key === 'f' ? 'Q' : sl.key.toUpperCase())}</b> ${esc(V ? V.name : sl.name)}${A.length ? ` <span class="dim">+ ${A.map((x) => esc(x.name)).join(', ')}</span>` : ''}</p>`; }
    h += `</div><button class="vp-btn alt tyreset" data-vreset ${Object.keys(Meta.varState(C.id).own).length ? '' : 'disabled'}>Unlearn all</button></aside><section class="tytree"><div class="tvrows">`;
    if (C.passive) h += `<div class="tvpas" style="--bc:${C.hex}"><i>P</i><div><b>Passive</b><span>${esc(C.passive)}</span></div><small>Always on</small></div>`;   // (NOTES 342) the class passive, at the top where it is seen
    const medal = (sym, hex, on) => `<div class="tvm ${on ? 'lit' : ''}" style="--mc:${hex}">${varSvg(sym)}</div>`;
    for (const sl of SL) {
      const sp = sl.spell ? SPELL[sl.spell] : null, hex = sp && sp.hex ? sp.hex : C.hex, got = LI.level >= sl.at, pick = Meta.varPick(C.id, sl.key);
      const baseSym = sp ? sp.sym : '<path d="M3 12c3-5 6-5 9 0s6 5 9 0" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><circle cx="12" cy="12" r="2.4"/>';
      h += `<div class="tvrow ${got ? '' : 'shut'}" style="--bc:${hex}"><header><i>${sl.label || (sl.key === 'f' ? 'Q' : sl.key.toUpperCase())}</i><b>${esc(sl.name)}</b><span>${got ? '' : `Class level ${sl.at}`}</span></header><div class="tvcards">`;
      const card = (id, name, sym, cls, tag) => `<div class="tvc ${cls} ${id === vsel ? 'sel' : ''}" data-vsel="${id}">${medal(sym, hex, cls.includes('fit') || cls.includes('own'))}<b>${esc(name)}</b><small>${tag}</small></div>`;
      h += card('base:' + sl.key, 'Standard', baseSym, !pick ? 'fit' : '', !pick ? 'Equipped' : 'Free');
      for (const v of sl.vars) { const own = Meta.varOwned(C.id, v.id); h += card(v.id, v.name, v.sym, (pick === v.id ? 'fit' : own ? 'own' : '') + ' var', pick === v.id ? 'Equipped' : own ? 'Learned' : `${VAR_COST} pts`); }
      h += '<em class="tvsep"></em>';
      for (const v of sl.alts) { const own = Meta.varOwned(C.id, v.id); h += card(v.id, v.name, v.sym, (own ? 'own' : '') + ' alt', own ? 'Always on' : `${ALT_COST} pts`); }
      h += '</div></div>';
    }
    // the picked card
    const X = all.find((x) => x.id === vsel), sl = X.sl, sp = sl.spell ? SPELL[sl.spell] : null, hex = sp && sp.hex ? sp.hex : C.hex, own = X.kind === 'base' || Meta.varOwned(C.id, X.id), pick = Meta.varPick(C.id, sl.key);
    const name = X.kind === 'base' ? sl.name : X.v.name, text = X.kind === 'base' ? (sl.base || (sp ? sp.s1 : '')) : X.v.text, cost = X.kind === 'var' ? VAR_COST : ALT_COST;
    const sub = X.kind === 'base' ? `Standard ${sl.name}` : X.kind === 'var' ? `A variant of ${sl.name}. One can be equipped at a time.` : `An alteration to ${sl.name}. Always on once learned, whatever form it takes.`;
    let act = '';
    if (X.kind === 'base') act = pick ? `<button class="vp-btn" data-vpick="${sl.key}:">Equip</button>` : '<span class="tywhy ok">Equipped</span>';
    else if (!own) act = `<button class="vp-btn" data-vlearn="${X.id}" ${cp >= cost ? '' : 'disabled'}>Learn  ·  ${cost} pts</button>${cp >= cost ? '' : `<span class="tywhy">Needs ${cost} points</span>`}`;
    else act = (X.kind === 'var' ? (pick === X.id ? `<button class="vp-btn alt" data-vpick="${sl.key}:">Unequip</button>` : `<button class="vp-btn" data-vpick="${sl.key}:${X.id}">Equip</button>`) : '') + `<button class="vp-btn alt" data-vunlearn="${X.id}">Unlearn</button>`;
    h += `</div><div class="tydet" style="--bc:${hex}"><div class="tvm big lit" style="--mc:${hex}">${varSvg(X.kind === 'base' ? (sp ? sp.sym : '<circle cx="12" cy="12" r="6"/>') : X.v.sym)}</div><div class="tyinfo"><small>${esc(sub)}</small><h3>${esc(name)}</h3><p>${esc(text)}</p>${LI.level < sl.at ? `<p class="nx">${esc(sl.name)} opens at class level ${sl.at}.</p>` : ''}</div><div class="tyact">${act}</div></div>`;
    return h + '</section></div></div>';
  }
  function renderLessons() {
    if (!tcls || !Meta.classOpen(tcls)) tcls = Meta.cls(); const C = CLASSES.find((q) => q.id === tcls) || CLASSES[0], T = TRAINING[C.id] || [], cp = Meta.cp(C.id);
    let h = head('The Training Yard', 'Old Hobnail teaches every class. Each class gets points as it levels up, and spends them here.');
    h += `<div class="vp-body"><div class="yard"><div class="ctabs">${CLASSES.filter((K) => Meta.classOpen(K.id)).map((K) => `<div class="ctab ${K.id === C.id ? 'on' : ''}" data-cls="${K.id}" style="--cc:${K.hex}"><b>${esc(K.name)}</b><i>${fmt(Meta.cp(K.id))} pts</i></div>`).join('')}</div>`;
    h += `<div class="cphead" style="--cc:${C.hex}"><div><b>${fmt(cp)}</b><span>${esc(C.name)} points to spend</span></div><p>Every ${esc(C.name)} class level gives ${CP_PER_LV} points. A tier opens once you learn anything in the tier before it.</p></div>`;
    h += '<div class="tiers">';
    for (const tier of [1, 2, 3]) {
      const open = Meta.tierOpen(C.id, tier);
      h += `<div class="tier ${open ? '' : 'shut'}"><h4>TIER ${['I', 'II', 'III'][tier - 1]}${open ? '' : '<em>learn something in the tier before</em>'}</h4>`;
      for (const I of T.filter((q) => q.tier === tier)) {
        const st = Meta.trainState(C.id, I.id), nm = I.kind === 'gear' ? cosItem(...I.cos.split(':')).name : I.name;
        const tx = I.kind === 'gear' ? 'Class gear, yours to wear.' : I.text, fit = I.kind === 'variant' && Meta.variant(C.id) === I.id;
        h += `<div class="lesson k-${I.kind} ${st}" style="--cc:${C.hex}"><div class="lk">${KIND_NAMES[I.kind].toUpperCase()}${fit ? '<span class="fit">FITTED</span>' : ''}</div><h5>${esc(nm)}</h5><p>${esc(tx)}</p>`;
        if (st === 'have') h += I.kind === 'variant' ? `<button class="vp-btn ${fit ? 'alt' : 'blue'}" data-fit="${fit ? '' : I.id}">${fit ? 'Unequip' : 'Equip it'}</button>` : '<div class="got">LEARNED</div>';
        else if (st === 'shut') h += `<div class="pc">${fmt(I.cost)} pts</div>`;
        else h += `<button class="vp-btn" data-learn="${I.id}" ${st === 'can' ? '' : 'disabled'}>Learn  ·  ${fmt(I.cost)} pts</button>`;
        h += '</div>';
      }
      h += '</div>';
    }
    const v = Meta.variant(C.id), V = v && T.find((q) => q.id === v);
    h += C.ability ? `</div><div class="sum"><b>${esc(C.ability)}</b>: ${V ? `equipped with ${esc(V.name)}.` : 'standard.'} Changes take effect on your next level.</div>` : '</div>';
    return h + '</div></div>';
  }
  function wireTrainer() {
    const on = (q, fn) => el.querySelectorAll(q).forEach((b) => { b.onclick = (e) => { e.stopPropagation(); fn(b); if (H.changed) H.changed(); render(); }; });
    on('[data-tn]', (b) => { tsel = b.dataset.tn; sound('S_UISelect', 0.5); });
    on('[data-vsel]', (b) => { vsel = b.dataset.vsel; sound('S_UISelect', 0.5); });
    on('[data-vlearn]', (b) => { const f = varOf(tcls, b.dataset.vlearn); if (Meta.learnVar(tcls, b.dataset.vlearn)) { sound('S_Upgrade', 0.8); H.toast(`Learned: ${f.v.name}`, '#d8f090'); if (H.looked) H.looked(); } else sound('S_Deny', 0.6); });
    on('[data-vunlearn]', (b) => { if (Meta.unlearnVar(tcls, b.dataset.vunlearn)) sound('S_Fit', 0.7); else sound('S_Deny', 0.6); });
    on('[data-vpick]', (b) => { const [k, id] = b.dataset.vpick.split(':'); if (Meta.pickVar(tcls, k, id)) sound('S_Fit', 0.7); else sound('S_Deny', 0.6); });
    on('[data-vreset]', () => { Meta.resetVars(tcls); sound('S_Fit', 0.7); });
    on('[data-tlearn]', (b) => { const f = nodeOf(tcls, b.dataset.tlearn); if (Meta.learnTalent(tcls, b.dataset.tlearn)) { sound('S_Upgrade', 0.8); H.toast(`Learned: ${f.n.name} ${Meta.talentRank(tcls, f.n.id)}/${f.n.max}`, f.B.hex); if (H.looked) H.looked(); } else sound('S_Deny', 0.6); });
    on('[data-tunlearn]', (b) => { if (Meta.unlearnTalent(tcls, b.dataset.tunlearn)) sound('S_Fit', 0.7); else sound('S_Deny', 0.6); });
    on('[data-treset]', () => { Meta.resetTalents(tcls); sound('S_Fit', 0.7); });
    el.querySelectorAll('[data-cls]').forEach((b) => { b.onclick = (e) => { e.stopPropagation(); tcls = b.dataset.cls; sound('S_UISelect', 0.6); render(); }; });
    el.querySelectorAll('[data-learn]').forEach((b) => { b.onclick = (e) => { e.stopPropagation(); const I = TRAINING[tcls].find((q) => q.id === b.dataset.learn); if (Meta.train(tcls, I.id)) { sound('S_Upgrade', 0.8); H.toast(`Learned: ${I.kind === 'gear' ? cosItem(...I.cos.split(':')).name : I.name}`, '#ffcd5a'); if (H.looked) H.looked(); } else sound('S_Deny', 0.6); render(); }; });
    el.querySelectorAll('[data-fit]').forEach((b) => { b.onclick = (e) => { e.stopPropagation(); Meta.setVariant(tcls, b.dataset.fit); sound('S_Fit', 0.7); render(); }; });
  }

  // ------------------------------------------------------------------ the casino
  // ------------------------------------------------------------------ the casino: a bet bar along the bottom, the game itself on the table
  // in the world (H.rigs()), where anyone nearby can watch it; each play is told to the party (H.broadcast)
  const stakeRow = () => `<div class="cchips">${STAKES.map((v) => `<div class="cchip ${v === stake ? 'on' : ''} ${Meta.gold() < v ? 'off' : ''}" data-stake="${v}" style="background:${CHIP_COL[v]}">${v >= 1000 ? '1K' : v}</div>`).join('')}</div>`;
  const R3 = () => H.rigs();
  let seq = 0;
  const tell = (k, o) => { seq++; H.broadcast(Object.assign({ k, s: seq }, o)); };
  function renderCasino() {
    const T = { slots: ['Toadstool Slots', 'Line up the first two reels, or all three. The wild makes any three. Returns about 97 in 100.'], roulette: ['Pip’s Roulette', 'One zero. Click the layout to put chips down, then spin.'], blackjack: ['Dame Fennel’s Blackjack', '3 to 2 on a natural. The dealer stands on every 17.'], dice: ['Clatterby’s High-Low', 'Two dice make a roll from 1 to 100. Pick a line and a side.'] }[kind];
    let ctl = '';
    if (kind === 'slots') ctl = `<button class="vp-btn" id="spin">Spin  ${coin()} ${stake}</button><div class="paytab">${Object.keys(PAY3).reverse().slice(0, 4).map((k) => `<div class="sy">${SYM[k]}${SYM[k]}${SYM[k]}</div><b>×${PAY3[k]}</b>`).join('')}</div>`;
    else if (kind === 'roulette') { const R = C.rou, tot = Object.values(R.bets).reduce((a, b) => a + b, 0); ctl = `<div class="layout">${layoutHtml()}</div><div class="col"><button class="vp-btn" id="rspin" ${tot && !R.busy ? '' : 'disabled'}>Spin  ${coin()} ${fmt(tot)}</button><button class="vp-btn alt" id="rclear" ${tot && !R.busy ? '' : 'disabled'}>Clear</button><div class="hist">${R.hist.slice(0, 8).map((n) => `<span style="background:${n === 0 ? '#2a8a3a' : RED.has(n) ? '#b82a2a' : '#1a1a1a'}">${n}</span>`).join('')}</div></div>`; }
    else if (kind === 'blackjack') { const B = C.bj, live = B && !B.done; ctl = `<div class="totals">${B ? `<span>Dealer <b>${B.done ? total(B.dealer) : total([B.dealer[0]]) + ' +?'}</b></span><span>You <b>${total(B.you)}</b>${B.doubled ? ' <i>doubled</i>' : ''}</span>` : '<span>Place your stake and deal.</span>'}</div>${live ? `<button class="vp-btn" id="hit">Hit</button><button class="vp-btn alt" id="stand">Stand</button><button class="vp-btn blue" id="dbl" ${B.you.length === 2 && Meta.gold() >= B.bet ? '' : 'disabled'}>Double</button>` : `<button class="vp-btn" id="deal">Deal  ${coin()} ${stake}</button>`}`; }
    else { const D = C.dice, p = D.over ? (100 - D.target) / 100 : (D.target - 1) / 100, mult = p > 0 ? 0.98 / p : 0; ctl = `<div class="dctl"><input type="range" min="5" max="95" value="${D.target}" id="dtarget"><div class="seg"><button data-side="under" class="${D.over ? '' : 'on'}">Under ${D.target}</button><button data-side="over" class="${D.over ? 'on' : ''}">Over ${D.target}</button></div></div><div class="odds"><div>Chance<b>${Math.round(p * 100)}%</b></div><div>Pays<b>×${mult.toFixed(2)}</b></div></div><button class="vp-btn" id="droll2">Roll  ${coin()} ${stake}</button>`; }
    return `<div class="bar-head"><div class="tt"><h2>${T[0]}</h2><p>${T[1]}</p></div><div class="cmsg ${msgCls}">${esc(msg)}</div><div class="vp-purse">${coin()}<b>${fmt(Meta.gold())}</b></div><button class="vp-x">Leave<kbd>E</kbd></button></div><div class="bar-body"><div class="ctl">${ctl}</div><div class="stakes"><h4>Stake</h4>${stakeRow()}</div></div>`;
  }
  function wireCasino() {
    el.querySelectorAll('.cchip[data-stake]').forEach((c) => { c.onclick = (e) => { e.stopPropagation(); if (c.classList.contains('off')) return; stake = +c.dataset.stake; sound('S_Coin', 0.4); render(); }; });
    if (kind === 'slots') { const b = el.querySelector('#spin'); b.disabled = C.slot.busy || Meta.gold() < stake; b.onclick = (e) => { e.stopPropagation(); spinSlots(); }; }
    if (kind === 'roulette') {
      const R = C.rou;
      el.querySelectorAll('.layout [data-bet]').forEach((d) => { d.onclick = (e) => { e.stopPropagation(); if (R.busy) return; const tot = Object.values(R.bets).reduce((a, b) => a + b, 0); if (Meta.gold() < tot + stake) { say('Not enough gold for another chip', 'lose'); sound('S_Deny', 0.5); return; } R.bets[d.dataset.bet] = (R.bets[d.dataset.bet] || 0) + stake; sound('S_Coin', 0.5); msg = ''; R3().rouletteBets(R.bets); tell('rou', { b: R.bets }); render(); }; });
      const sp = el.querySelector('#rspin'); if (sp) sp.onclick = (e) => { e.stopPropagation(); spinRoulette(); };
      const cl = el.querySelector('#rclear'); if (cl) cl.onclick = (e) => { e.stopPropagation(); if (!R.busy) { R.bets = {}; R3().rouletteBets({}); tell('rou', { b: {} }); render(); } };
    }
    if (kind === 'blackjack') { const on = (id, fn) => { const b = el.querySelector(id); if (b) b.onclick = (e) => { e.stopPropagation(); fn(); }; }; on('#deal', bjDeal); on('#hit', bjHit); on('#stand', bjStand); on('#dbl', bjDouble); const d = el.querySelector('#deal'); if (d) d.disabled = Meta.gold() < stake; }
    if (kind === 'dice') {
      const D = C.dice, r = el.querySelector('#dtarget');
      r.oninput = (e) => { e.stopPropagation(); D.target = +r.value; render(); el.querySelector('#dtarget').focus(); };
      r.addEventListener('keydown', (e) => e.stopPropagation());
      el.querySelectorAll('.seg button').forEach((b) => { b.onclick = (e) => { e.stopPropagation(); D.over = b.dataset.side === 'over'; render(); }; });
      const b = el.querySelector('#droll2'); b.disabled = D.busy || Meta.gold() < stake; b.onclick = (e) => { e.stopPropagation(); rollDice(); };
    }
  }
  // -- slots: the reels turn in the machine's window
  function spinSlots() {
    const S = C.slot, i = arg | 0; if (S.busy) return;
    if (!Meta.stake(stake)) { say('Not enough gold', 'lose'); sound('S_Deny', 0.6); return; }
    S.busy = true; purse(); say(''); sound('S_Coin', 0.7); render();
    const out = [spinReel(), spinReel(), spinReel()], bet = stake, m = slotPay(...out), win = Math.floor(bet * m);
    tell('slot', { i, r: out, w: win });
    for (let k = 0; k < 3; k++) setTimeout(() => sound('S_UISelect', 0.5), 2100 * (0.55 + k * 0.22) * 1000 / 1000);
    R3().spinSlots(i, out).then(() => {
      S.busy = false;
      if (win > 0) { Meta.payout(win); Meta.bump('casinoWon', win); sound(m >= 40 ? 'S_Jackpot' : 'S_Cash', 0.9); msg = m >= 40 ? `Jackpot!  +${fmt(win)}` : `Win  +${fmt(win)}`; msgCls = 'win'; } else { msg = 'No luck. Again?'; msgCls = 'lose'; }
      R3().say('slot' + i, win ? `${H.me()}  +${fmt(win)}` : `${H.me()}: no luck`, win ? '#ffe9a0' : '#d8ccb8');
      Meta.bump('casinoPlays'); if (open && kind === 'slots') render();
    });
  }
  // -- roulette: the chips go down on the layout, Pip spins the wheel
  function layoutHtml() {
    const B = C.rou.bets, cell = (key, cls, label, extra = '') => `<div class="${cls} ${B[key] ? 'bet' : ''} ${C.rou.hit === key ? 'hit' : ''}" data-bet="${key}" ${B[key] ? `data-b="${B[key]}"` : ''} ${extra}>${label}</div>`;
    let h = cell('n0', 'z', '0', 'style="grid-column:1;grid-row:1 / 4"');
    for (let c = 0; c < 12; c++) for (let r = 0; r < 3; r++) { const n = c * 3 + (3 - r); h += cell('n' + n, RED.has(n) ? 'r' : 'k', n, `style="grid-column:${c + 2};grid-row:${r + 1}"`); }
    [['d1', '1st 12'], ['d2', '2nd 12'], ['d3', '3rd 12']].forEach(([k, t], i) => { h += cell(k, 'o', t, `style="grid-column:${2 + i * 4} / span 4;grid-row:4"`); });
    [['lo', '1-18'], ['ev', 'Even'], ['red', 'Red'], ['blk', 'Black'], ['od', 'Odd'], ['hi', '19-36']].forEach(([k, t], i) => { h += cell(k, k === 'red' ? 'r' : k === 'blk' ? 'k' : 'o', t, `style="grid-column:${2 + i * 2} / span 2;grid-row:5"`); });
    return h;
  }
  const rouletteWins = (key, n) => {
    if (key[0] === 'n') return +key.slice(1) === n ? 36 : 0;
    if (n === 0) return 0;
    switch (key) { case 'd1': return n <= 12 ? 3 : 0; case 'd2': return n > 12 && n <= 24 ? 3 : 0; case 'd3': return n > 24 ? 3 : 0; case 'lo': return n <= 18 ? 2 : 0; case 'hi': return n > 18 ? 2 : 0; case 'ev': return n % 2 === 0 ? 2 : 0; case 'od': return n % 2 ? 2 : 0; case 'red': return RED.has(n) ? 2 : 0; case 'blk': return RED.has(n) ? 0 : 2; default: return 0; }
  };
  function spinRoulette() {
    const R = C.rou; if (R.busy) return; const tot = Object.values(R.bets).reduce((a, b) => a + b, 0); if (!tot) return;
    if (!Meta.stake(tot)) { say('Not enough gold', 'lose'); sound('S_Deny', 0.6); return; }
    R.busy = true; R.hit = null; purse(); msg = 'No more bets...'; msgCls = ''; sound('S_Coin', 0.7); render();
    const n = WHEEL[Math.floor(Math.random() * WHEEL.length)]; let win = 0; for (const [k2, v] of Object.entries(R.bets)) win += v * rouletteWins(k2, n);
    tell('rou', { b: R.bets, n, w: win });
    R3().spinRoulette(n).then(() => {
      R.busy = false; R.hist.unshift(n); R.hist = R.hist.slice(0, 12); R.hit = 'n' + n;
      if (win) { Meta.payout(win); Meta.bump('casinoWon', win); sound(win >= tot * 10 ? 'S_Jackpot' : 'S_Cash', 0.9); }
      Meta.bump('casinoPlays');
      msg = `${n} ${n === 0 ? 'green' : RED.has(n) ? 'red' : 'black'}  -  ${win ? `win +${fmt(win)}` : 'the house takes it'}`; msgCls = win ? 'win' : 'lose';
      R3().say('rou', `${H.me()}: ${n}  ${win ? '+' + fmt(win) : ''}`, win ? '#ffe9a0' : '#d8ccb8');
      if (Meta.gold() < tot) { R.bets = {}; R3().rouletteBets({}); }   // the same bets stay down for another spin, if you can cover them
      if (open && kind === 'roulette') render();
    });
  }
  // -- blackjack: real cards on Dame Fennel's felt
  const draw = () => ({ r: Math.floor(Math.random() * 13), s: Math.floor(Math.random() * 4) });
  const total = (h) => { let t = 0, a = 0; for (const c of h) { const v = c.r === 0 ? 11 : Math.min(10, c.r + 1); t += v; if (c.r === 0) a++; } while (t > 21 && a) { t -= 10; a--; } return t; };
  const showBJ = () => { const B = C.bj; R3().blackjackHands(B.dealer, B.you, !B.done); tell('bj', { d: B.dealer.map((c) => [c.r, c.s]), y: B.you.map((c) => [c.r, c.s]), h: B.done ? 0 : 1 }); };
  function bjDeal() {
    if (C.bj && !C.bj.done) return;
    if (!Meta.stake(stake)) { say('Not enough gold', 'lose'); sound('S_Deny', 0.6); return; }
    C.bj = { bet: stake, you: [draw(), draw()], dealer: [draw(), draw()], done: false, doubled: false }; msg = ''; sound('S_Coin', 0.6);
    const B = C.bj, yb = total(B.you) === 21, db = total(B.dealer) === 21;
    if (yb || db) return bjSettle(yb && db ? 'push' : yb ? 'bj' : 'lose');
    showBJ(); render();
  }
  function bjHit() { const B = C.bj; if (!B || B.done) return; B.you.push(draw()); sound('S_UISelect', 0.5); if (total(B.you) > 21) return bjSettle('bust'); if (total(B.you) === 21) return bjStand(); showBJ(); render(); }
  function bjDouble() { const B = C.bj; if (!B || B.done || B.you.length !== 2 || !Meta.stake(B.bet)) return; B.bet *= 2; B.doubled = true; B.you.push(draw()); if (total(B.you) > 21) return bjSettle('bust'); bjStand(); }
  function bjStand() {
    const B = C.bj; if (!B || B.done) return;
    while (total(B.dealer) < 17) B.dealer.push(draw());   // stands on every 17, soft ones too
    const y = total(B.you), d = total(B.dealer);
    bjSettle(d > 21 || y > d ? 'win' : y === d ? 'push' : 'lose');
  }
  function bjSettle(r) {
    const B = C.bj; B.done = true; let pay = 0;
    if (r === 'bj') pay = Math.floor(B.bet * 2.5); else if (r === 'win') pay = B.bet * 2; else if (r === 'push') pay = B.bet;
    if (pay) Meta.payout(pay); if (pay > B.bet) Meta.bump('casinoWon', pay - B.bet); Meta.bump('casinoPlays');
    msg = { bj: `Blackjack!  +${fmt(pay)}`, win: `You win  +${fmt(pay)}`, push: 'A tie: stake back', lose: total(B.dealer) > 21 ? 'Dealer busts... and so do you' : 'Dealer wins', bust: 'Bust' }[r]; msgCls = pay > B.bet ? 'win' : pay ? '' : 'lose';
    sound(r === 'bj' ? 'S_Jackpot' : pay > B.bet ? 'S_Cash' : pay ? 'S_Coin' : 'S_Deny', 0.8); showBJ();
    R3().say('bj', `${H.me()}: ${msg}`, pay > B.bet ? '#ffe9a0' : '#d8ccb8'); render();
  }
  // -- dice: two dice thrown across Clatterby's table, the tens and the ones
  function rollDice() {
    const D = C.dice; if (D.busy) return;
    const p = D.over ? (100 - D.target) / 100 : (D.target - 1) / 100, mult = 0.98 / p, bet = stake;
    if (!Meta.stake(bet)) { say('Not enough gold', 'lose'); sound('S_Deny', 0.6); return; }
    D.busy = true; purse(); msg = ''; sound('S_Coin', 0.6); render();
    const n = 1 + Math.floor(Math.random() * 100), won = D.over ? n > D.target : n < D.target, win = won ? Math.floor(bet * mult) : 0;
    tell('dice', { n, t: D.target, o: D.over ? 1 : 0, w: win });
    R3().rollDice(n, D.target, D.over).then(() => {
      D.busy = false; D.last = n;
      if (win) { Meta.payout(win); Meta.bump('casinoWon', win); sound(mult >= 5 ? 'S_Jackpot' : 'S_Cash', 0.85); } else sound('S_UISelect', 0.4);
      Meta.bump('casinoPlays');
      msg = won ? `${n}  -  win +${fmt(win)}` : `${n}  -  no good`; msgCls = won ? 'win' : 'lose';
      R3().say('dice', `${H.me()}: ${n} ${won ? '+' + fmt(win) : ''}`, won ? '#ffe9a0' : '#d8ccb8');
      if (open && kind === 'dice') render();
    });
  }
  function tick(dt) {
    if (!open) return;
    if (stage) stage.tick(dt);
  }
  // E or Esc closes whatever window is up (the slider and the name fields keep their own keys)
  addEventListener('keydown', (e) => { if (!open) return; if (e.code === 'Escape' || e.code === 'KeyF') { e.preventDefault(); e.stopPropagation(); close(); } }, true);
  el.addEventListener('click', (e) => e.stopPropagation());
  return { show, close, tick, isOpen: () => open, kind: () => kind, refresh: () => { if (open) render(); } };
}
