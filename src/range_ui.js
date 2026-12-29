// The training ground's screens (NOTES 109): the range menu (M) to pick a gun and set up targets, and the damage meter
// that stays on screen. Plain DOM over the game, in the game's own type and colours.
import { DATA, RARITY_HEX } from './data.js';
import { LAYOUTS } from './range.js';
import { sigOf } from './signatures.js';
import { perksOf } from './perks.js';   // (NOTES 568)
import { ukInject, ukCorners } from './ui_kit.js';

const CSS = `
#rg-menu { display: none; position: fixed; inset: 0; z-index: 8; background: rgba(14,8,12,0.72); cursor: default; font-family: "Nunito", sans-serif; color: #f2e8d5; }
#rg-menu.on { display: flex; align-items: center; justify-content: center; }
#rg-menu .box { width: min(1180px, 96vw); height: min(760px, 92vh); display: grid; grid-template-columns: 1.35fr 1fr; grid-template-rows: auto 1fr; gap: 0 22px; background: #1e160f; border: 2px solid #ffcd5a; border-radius: 10px; padding: 18px 22px; box-shadow: 0 8px 0 #0b0806; }
#rg-menu header { grid-column: 1 / 3; display: flex; align-items: baseline; gap: 18px; border-bottom: 1px solid #543f29; padding-bottom: 10px; margin-bottom: 12px; }
#rg-menu h1 { font-family: "Fraunces", Impact, sans-serif; font-weight: 400; font-size: 38px; margin: 0;  color: #ffcd5a; }
#rg-menu header .hint { font-size: 17px; color: #bfae96; flex: 1; }
#rg-menu h2 { font-family: "Fraunces", Impact, sans-serif; font-weight: 400; font-size: 24px; margin: 0 0 8px;  }
#rg-menu .col { min-height: 0; display: flex; flex-direction: column; }
#rg-menu .scroll { overflow: auto; min-height: 0; flex: 1; padding-right: 6px; }
#rg-menu button, #rg-menu .chip { font-family: "Fraunces", Impact, sans-serif; font-size: 18px;  border: 0; border-radius: 6px; cursor: pointer; }
#rg-menu .go { background: #ffcd5a; color: #16100b; padding: 8px 18px; box-shadow: 0 4px 0 #0b0806; }
#rg-menu .go:active { transform: translateY(2px); box-shadow: 0 2px 0 #0b0806; }
#rg-menu .plain { background: #f2e8d5; color: #16100b; padding: 8px 16px; box-shadow: 0 4px 0 #0b0806; }
#rg-menu .chips { display: flex; flex-wrap: wrap; gap: 6px; }
#rg-menu .chip { background: #312418; color: #f2e8d5; padding: 5px 11px; font-size: 16px; }
#rg-menu .chip.on { background: #f2e8d5; color: #16100b; }
#rg-menu input[type=search] { font: 600 18px "Nunito", sans-serif; background: #120e09; color: #f2e8d5; border: 1px solid #543f29; border-radius: 6px; padding: 7px 10px; width: 100%; box-sizing: border-box; margin-bottom: 8px; }
#rg-menu .guns { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 8px; }
#rg-menu .gun { background: #281e14; border: 2px solid transparent; border-radius: 8px; padding: 6px 8px 8px; cursor: pointer; text-align: left; }
#rg-menu .gun:hover { border-color: #7b5c3d; }
#rg-menu .gun.on { border-color: var(--c); background: #35281a; }
#rg-menu .gun .pic { height: 58px; background: center / contain no-repeat; margin-bottom: 4px; }
#rg-menu .gun b { display: block; font-family: "Fraunces", Impact, sans-serif; font-weight: 400; font-size: 18px; color: var(--c); letter-spacing: 0.5px; }
#rg-menu .gun small { font-size: 14px; color: #bfae96; }
#rg-menu .sheet { background: #281e14; border-radius: 8px; padding: 10px 12px; margin-top: 10px; display: grid; grid-template-columns: repeat(5, auto); gap: 2px 16px; font-size: 16px; }
#rg-menu .sheet span { color: #bfae96; font-size: 14px; display: block; }
#rg-menu .sheet b { font-size: 20px; }
#rg-menu .row { display: grid; grid-template-columns: 110px 1fr; align-items: center; gap: 10px; margin: 0 0 11px; font-size: 18px; }
#rg-menu .row > label { color: #bfae96; }
#rg-menu select { font: 600 18px "Nunito", sans-serif; background: #120e09; color: #f2e8d5; border: 1px solid #543f29; border-radius: 6px; padding: 5px 8px; width: 100%; }
#rg-menu input[type=range] { width: 100%; accent-color: #ffcd5a; }
#rg-menu .slide { display: grid; grid-template-columns: 1fr 52px; gap: 8px; align-items: center; }
#rg-menu .slide output { font-family: "Fraunces", Impact, sans-serif; font-size: 20px; text-align: right; }
#rg-menu .tog { display: flex; align-items: center; gap: 8px; margin: 0 0 8px; font-size: 18px; cursor: pointer; }
#rg-menu .tog input { width: 18px; height: 18px; accent-color: #ffcd5a; }
#rg-menu .q { display: inline-block; width: 18px; height: 18px; line-height: 18px; text-align: center; border-radius: 50%; background: #543f29; color: #f2e8d5; font-size: 13px; cursor: help; margin-left: 4px; }
#rg-menu .btns { display: flex; gap: 10px; margin: 6px 0 16px; }
#rg-menu hr { border: 0; border-top: 1px solid #543f29; margin: 6px 0 12px; }
#rg-menu .sig { font-size: 16px; color: #d9cbb4; margin-top: 8px; line-height: 1.25; }
#rg-meter { position: fixed; right: 18px; top: 34%; z-index: 4; width: 230px; pointer-events: none; font-family: "Nunito", sans-serif; color: #f2e8d5; background: rgba(20,13,18,0.78); border: 1px solid #543f29; border-radius: 8px; padding: 9px 12px 10px; display: none; }
#rg-meter.on { display: block; }
#rg-meter .lab { font-size: 14px; color: #bfae96; letter-spacing: 0.5px; }
#rg-meter .big { font-family: "Fraunces", Impact, sans-serif; font-size: 46px; line-height: 1; color: #ffcd5a; }
#rg-meter .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 4px 10px; margin-top: 6px; }
#rg-meter .grid b { display: block; font-size: 20px; font-weight: 700; }
#rg-meter canvas { width: 100%; height: 46px; margin-top: 8px; display: block; }
#rg-meter .gun { font-family: "Fraunces", Impact, sans-serif; font-size: 19px; margin-bottom: 4px; }
#rg-meter .old { font-size: 14px; color: #bfae96; margin-top: 6px; }
#rg-start { position: fixed; inset: 0; z-index: 9; display: flex; flex-direction: column; align-items: center; justify-content: center; background: radial-gradient(ellipse at center, rgba(22,12,18,0.55), rgba(22,12,18,0.92)); cursor: pointer; font-family: "Nunito", sans-serif; color: #f2e8d5; text-align: center; }
#rg-start h1 { font-family: "Fraunces", Impact, sans-serif; font-weight: 400; font-size: clamp(54px, 9vw, 120px); margin: 0; line-height: 0.9; }
#rg-start .sub { font-family: "Fraunces"; color: #ffcd5a; font-size: clamp(18px, 2.2vw, 30px);  margin-top: 8px; }
#rg-start p { font-size: 20px; color: #d9cbb4; max-width: 560px; margin: 22px 0 0; }
#rg-start .go { font-family: "Fraunces"; font-size: 34px; color: #ffcd5a; margin-top: 26px; }
`;
const fmt = (v) => Math.round(v).toLocaleString();
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// the Training Ground's menu in the village's earthy kit (NOTES 125)
const RG_KIT = `
#rg-menu { background: radial-gradient(80% 70% at 50% 40%, rgba(26,18,10,.45), rgba(26,18,10,.8)); }
#rg-menu .box.uk-cab { border: 0; border-radius: 22px; overflow: visible; padding: 24px 26px 20px; width: min(1160px, 92vw); height: min(740px, 88vh);
  background: linear-gradient(180deg, #4b3622, #38271a);
  box-shadow: 0 0 0 4px #1e150c, 0 26px 60px rgba(0,0,0,.7); }
#rg-menu .box.uk-cab h1 { font-family: "Fraunces", Georgia, serif; font-weight: 900; color: #f4e7c8; letter-spacing: .3px; }
#rg-menu .box.uk-cab h2 { font-family: "Fraunces", Georgia, serif; font-weight: 900; color: #e8dcbc; }
#rg-menu .box.uk-cab .col { border-radius: 16px; padding: 12px 14px; background: radial-gradient(120% 90% at 50% 0%, rgba(255,255,255,.04), rgba(0,0,0,0) 60%), #3a2b1c; box-shadow: inset 0 2px 12px rgba(0,0,0,.65), 0 0 0 2px rgba(222,204,158,.25); }
#rg-menu .box.uk-cab button, #rg-menu .box.uk-cab .chip { font-family: "Fraunces", Georgia, serif; font-weight: 700; border: 0; border-radius: 12px; color: #f4e7c8; background: #7a5a37; box-shadow: inset 0 2px 0 rgba(255,255,255,.14), 0 4px 0 #3d2a17; }
#rg-menu .box.uk-cab .chip.on, #rg-menu .box.uk-cab button.go, #rg-menu .box.uk-cab button.plain:first-of-type { color: #2b2015; background: #93bf3f; box-shadow: inset 0 2px 0 rgba(255,255,255,.45), 0 4px 0 #557521; }
#rg-menu .box.uk-cab .gun { border-radius: 12px; background: #46562c; border: 0; box-shadow: 0 3px 0 rgba(18,12,6,.55); }
#rg-menu .box.uk-cab .gun.on { box-shadow: 0 0 0 2.5px #9fd060, 0 0 14px rgba(160,220,90,.35); }
#rg-menu .box.uk-cab input, #rg-menu .box.uk-cab select { background: #2e2216; border-color: rgba(222,204,158,.4); color: #f2e8d5; accent-color: #9fd060; }
#rg-menu .box.uk-cab .sheet { background: rgba(0,0,0,.25); border-radius: 12px; }
#rg-menu .box.uk-cab hr { border-color: rgba(222,204,158,.3); }
`;
export function makeRangeUI({ game, onOpen, onClose, thumb }) {
  const R = game.range, st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  const W = DATA.weapons, CLASSES = ['All', ...new Set(W.filter((w) => !w.out && !w.cash).map((w) => w.cls))];   // only the guns still in the game (NOTES 168)
  let filt = 'All', q = '';
  // ---- the menu
  const menu = document.createElement('div'); menu.id = 'rg-menu'; document.body.appendChild(menu);
  const C = R.enemyChoices();
  ukInject(); { const st = document.createElement('style'); st.textContent = RG_KIT; document.head.appendChild(st); }   // the earthy kit (NOTES 125)
  menu.innerHTML = `<div class="box uk-cab">${ukCorners()}
    <header><h1>Training ground</h1><div class="hint">Pick a gun, set up targets, then shoot. M opens and closes this menu.</div><button class="go" data-a="close">Back to the range</button></header>
    <div class="col"><h2>Guns</h2>
      <input type="search" placeholder="Find a gun" data-a="q">
      <div class="chips cls" style="margin-bottom:10px">${CLASSES.map((c) => `<span class="chip${c === filt ? ' on' : ''}" data-cls="${c}">${c}</span>`).join('')}</div>
      <div class="scroll"><div class="guns"></div></div>
      <div class="sheet"></div><div class="sig"></div><div class="chips pk"></div>
    </div>
    <div class="col"><div class="scroll">
      <h2>Targets</h2>
      <div class="row"><label>Creature</label><select data-k="enemy"><optgroup label="Creatures">${C.enemies.map((e) => `<option value="${e.id}">${esc(e.name)}</option>`).join('')}</optgroup><optgroup label="Bosses">${C.bosses.map((b) => `<option value="${b.id}">${esc(b.name)}</option>`).join('')}</optgroup></select></div>
      <div class="row"><label>Layout</label><div class="chips" data-k="layout">${LAYOUTS.map((l) => `<span class="chip" data-v="${l.id}">${l.name}</span>`).join('')}</div></div>
      <div class="row" data-show="count"><label>How many</label><div class="slide"><input type="range" min="2" max="30" data-k="count"><output></output></div></div>
      <div class="row"><label>Distance</label><div class="slide"><input type="range" min="2" max="30" data-k="dist"><output></output></div></div>
      <div class="row"><label>Health <span class="q" title="Dummy: can't die, and sits at half health so bonuses against full-health targets don't count. Real: the health a creature has on that level.">?</span></label><div class="chips" data-k="health"><span class="chip" data-v="dummy">Dummy</span><span class="chip" data-v="real">Real</span></div></div>
      <div class="row" data-show="level"><label>Room</label><div class="slide"><input type="range" min="1" max="20" data-k="level"><output></output></div></div>
      <div class="row"><label>Behavior</label><div class="chips" data-k="move"><span class="chip" data-v="still">Stand still</span><span class="chip" data-v="free">Attack me</span></div></div>
      <label class="tog" data-show="level"><input type="checkbox" data-k="elite">Elite</label>
      <label class="tog"><input type="checkbox" data-k="respawn">Respawn when killed</label>
      <div class="btns"><button class="go" data-a="spawn">Spawn targets</button><button class="plain" data-a="clear">Clear targets</button></div>
      <hr><h2>Options</h2>
      <label class="tog"><input type="checkbox" data-k="specials">Gun special effects on <span class="q" title="Off: every gun fires without its special ability, to compare the guns themselves.">?</span></label>
      <label class="tog"><input type="checkbox" data-k="ammo">Unlimited ammo <span class="q" title="You still reload. Spare ammo never runs out.">?</span></label>
      <label class="tog"><input type="checkbox" data-k="safe">Take no damage</label>
      <label class="tog"><input type="checkbox" data-k="evolve">Guns evolve from kills <span class="q" title="Off keeps every gun at its starting power, so numbers stay comparable.">?</span></label>
      <div class="btns"><button class="plain" data-a="reset">Reset the meter</button></div>
    </div></div>
  </div>`;
  const $ = (s) => menu.querySelector(s), $$ = (s) => [...menu.querySelectorAll(s)];
  const thumbs = new Map(), queue = [];
  function drawGuns() {
    const cur = game.player.slot && game.player.slot.def;
    const L = W.map((w, i) => ({ w, i })).filter(({ w }) => !w.out && !w.cash && (filt === 'All' || w.cls === filt) && (!q || w.name.toLowerCase().includes(q)));
    $('.guns').innerHTML = L.map(({ w, i }) => `<div class="gun${i === cur ? ' on' : ''}" data-def="${i}" style="--c:${RARITY_HEX[w.rarity] || '#fff'}"><div class="pic" style="${thumbs.get(i) ? `background-image:url(${thumbs.get(i)})` : ''}"></div><b>${esc(w.name)}</b><small>${esc(w.cls)}</small></div>`).join('') || '<div style="color:#bfae96">No gun with that name.</div>';
    for (const { i } of L) if (!thumbs.has(i) && !queue.includes(i)) queue.push(i);
  }
  function drawSheet() {
    const P = game.player, s = P.gunSheet && P.gunSheet();
    { const w = P.slot && P.slot.def >= 0 ? W[P.slot.def] : null, on = w && w.legend ? ((globalThis.__perk = globalThis.__perk || {})[w.legendOf] ?? -1) : -1; $('.pk').innerHTML = w && w.legend ? perksOf(w.name).map((K, i) => `<span class="chip${i === on ? ' on' : ''}" data-pk="${i}" title="${esc(K.text)}">${esc(K.name)}</span>`).join('') : ''; }   // a legendary gun: try each of its perks
    if (!s) { $('.sheet').innerHTML = ''; $('.sig').textContent = ''; return; }
    const cell = (k, v) => `<div><span>${k}</span><b>${v}</b></div>`;
    $('.sheet').innerHTML = cell('Calculated', fmt(s.dps) + '/s') + cell('Damage', (s.damage < 20 ? s.damage.toFixed(1) : fmt(s.damage)) + (s.pellets > 1 ? ' x' + +s.pellets.toFixed(1) : '')) + cell('Fire rate', s.rate.toFixed(1) + '/s') + cell('Magazine', s.mag) + cell('Reload', s.reload.toFixed(2) + 's');
    const sg = sigOf(W[P.slot.def]);
    $('.sig').textContent = (sg ? `${sg.name}: ${sg.short}` : R.set.specials ? '' : 'Special effect is off.') + (sg && sg.perk && sg.perk.name !== sg.name ? `  ${sg.perk.name}: ${sg.perk.text}` : '');
  }
  function drawSet() {
    const s = R.set;
    $('select[data-k=enemy]').value = String(s.enemy);
    for (const box of $$('.chips[data-k]')) for (const c of box.children) c.classList.toggle('on', c.dataset.v === String(s[box.dataset.k]));
    for (const inp of $$('input[type=range][data-k]')) { inp.value = s[inp.dataset.k]; inp.nextElementSibling.textContent = inp.dataset.k === 'dist' ? s.dist + ' m' : s[inp.dataset.k]; }
    for (const inp of $$('input[type=checkbox][data-k]')) inp.checked = !!s[inp.dataset.k];
    for (const el of $$('[data-show=count]')) el.style.display = s.layout === 'one' ? 'none' : '';
    for (const el of $$('[data-show=level]')) el.style.display = s.health === 'real' ? '' : 'none';
    for (const c of $$('.cls .chip')) c.classList.toggle('on', c.dataset.cls === filt);
  }
  menu.addEventListener('click', (e) => {
    const t = e.target.closest('[data-a],[data-def],[data-cls],[data-pk],.chip[data-v]'); if (!t) return;
    if (t.dataset.pk !== undefined) { const P = game.player, b = W[P.slot.def].legendOf, K = globalThis.__perk; K[b] = K[b] === +t.dataset.pk ? -1 : +t.dataset.pk; P.slot.sg = null; P.recompute(); P.refillAll(); R.meter.reset(); drawSheet(); return; }
    if (t.dataset.def !== undefined) { R.equip(+t.dataset.def); drawGuns(); drawSheet(); return; }
    if (t.dataset.cls) { filt = t.dataset.cls; drawGuns(); drawSet(); return; }
    if (t.dataset.v !== undefined) { const k = t.parentElement.dataset.k; R.set[k] = t.dataset.v; drawSet(); return; }
    const a = t.dataset.a;
    if (a === 'close') close();
    else if (a === 'spawn') { R.spawn(); close(); }
    else if (a === 'clear') R.clear();
    else if (a === 'reset') R.meter.reset();
  });
  menu.addEventListener('input', (e) => {
    const t = e.target;
    if (t.dataset.a === 'q') { q = t.value.trim().toLowerCase(); drawGuns(); return; }
    const k = t.dataset.k; if (!k) return;
    if (t.type === 'checkbox') { R.set[k] = t.checked; if (k === 'specials') { globalThis.__nosig = !t.checked; drawSheet(); } }
    else if (t.type === 'range') R.set[k] = +t.value;
    else if (k === 'enemy') R.set.enemy = t.value.startsWith('b') ? t.value : +t.value;
    drawSet();
  });
  menu.addEventListener('keydown', (e) => { if (e.code === 'KeyM' && e.target.tagName !== 'INPUT') { e.preventDefault(); close(); } e.stopPropagation(); });
  let open = false;
  function show() { if (open) return; open = true; menu.classList.add('on'); onOpen(); drawGuns(); drawSheet(); drawSet(); }
  function close() { if (!open) return; open = false; menu.classList.remove('on'); onClose(); }
  addEventListener('keydown', (e) => { if (e.code === 'KeyM' && !open && document.getElementById('rg-start') === null) { e.preventDefault(); show(); } });
  // ---- the meter
  const meter = document.createElement('div'); meter.id = 'rg-meter'; document.body.appendChild(meter);
  meter.innerHTML = `<div class="gun"></div><div class="lab">Damage per second, last second</div><div class="big">0</div>
    <div class="grid"><div><span class="lab">Average</span><b data-m="avg">0</b></div><div><span class="lab">Best second</span><b data-m="peak">0</b></div>
    <div><span class="lab">Total</span><b data-m="tot">0</b></div><div><span class="lab">Time</span><b data-m="dur">0s</b></div>
    <div><span class="lab">Kills</span><b data-m="kills">0</b></div><div><span class="lab">Targets up</span><b data-m="up">0</b></div></div>
    <canvas width="412" height="92"></canvas><div class="old"></div>`;
  const cv = meter.querySelector('canvas'), cx = cv.getContext('2d'), m$ = (k) => meter.querySelector(`[data-m=${k}]`);
  let acc = 0;
  function tick(dt) {
    // gun pictures for the menu, a few a frame so opening it never stalls
    for (let n = 0; n < 2 && queue.length; n++) { const i = queue.shift(); try { thumbs.set(i, thumb(W[i].name) || ''); } catch (e) { thumbs.set(i, ''); } const el = menu.querySelector(`.gun[data-def="${i}"] .pic`); if (el && thumbs.get(i)) el.style.backgroundImage = `url(${thumbs.get(i)})`; }
    meter.classList.toggle('on', !open);
    if ((acc += dt) < 0.1) return; acc = 0;
    const M = R.meter, P = game.player, w = P.slot && P.slot.def >= 0 ? W[P.slot.def] : null;
    meter.querySelector('.gun').textContent = w ? w.name + (R.set.specials ? '' : '  (no special)') : '';
    meter.querySelector('.gun').style.color = w ? RARITY_HEX[w.rarity] : '';
    meter.querySelector('.big').textContent = fmt(M.now());
    m$('avg').textContent = fmt(M.avg()); m$('peak').textContent = fmt(M.peak); m$('tot').textContent = fmt(M.total);
    m$('dur').textContent = M.dur().toFixed(1) + 's'; m$('kills').textContent = M.kills;
    m$('up').textContent = R.slots.filter((S) => S.E && !S.E.dead).length;
    meter.querySelector('.old').textContent = M.prev && !M.fightOn() ? '' : M.prev ? `Last fight: ${fmt(M.prev.avg)}/s over ${M.prev.dur.toFixed(1)}s` : '';
    // the last 20 seconds
    const B = M.bins(), top = Math.max(1, ...B), H = cv.height, Wd = cv.width;
    cx.clearRect(0, 0, Wd, H); cx.fillStyle = 'rgba(242,232,213,0.08)'; cx.fillRect(0, H - 1, Wd, 1);
    cx.fillStyle = '#ffcd5a'; const bw = Wd / B.length;
    for (let i = 0; i < B.length; i++) { const h = (B[i] / top) * (H - 4); if (h > 0) cx.fillRect(i * bw + 1, H - h, bw - 2, h); }
  }
  return { show, close, tick, isOpen: () => open };
}

// ---- the first screen: one click starts it (the browser needs a click before sound and mouse lock)
export function rangeSplash(onGo) {
  const el = document.createElement('div'); el.id = 'rg-start';
  el.innerHTML = `<h1>GNOMES WITH GUNS</h1><div class="sub">Training ground</div><p>Try every gun on any target and see how much damage it deals. Press M to open the menu, pick a gun and targets, then shoot.</p><div class="go">Click to start</div>`;
  document.body.appendChild(el);
  el.addEventListener('click', () => { el.remove(); onGo(); });
}
