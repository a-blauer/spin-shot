// The Mutation Bench (NOTES 112, 114): weapon mods. Pick a gun on the left; its slots along the top; every mod below:
// found ones with their rank, what they give now and at the next rank, the price to rank up, fit to this gun or take off,
// and spare copies to recycle into spores; ones not found yet as blanks, so you can see how many there are.
import { Meta } from './meta.js';
import { MODS, MOD_MAX, modCost, modLine, modSlots, SLOT_AT, RECYCLE, GUN_MAX, GUN_MODS, BODY_MODS, BODY_SLOT_AT, bodySlots } from './mods.js';
import { CLASSES } from './classes.js';
import { SIG } from './signatures.js';
import { DATA, RARITY_HEX } from './data.js';

const CSS = `
#mb { display: none; position: fixed; inset: 0; z-index: 8; background: rgba(14,8,12,0.72); cursor: default; font-family: "Barlow Condensed", sans-serif; color: #f2e8d5; align-items: center; justify-content: center; }
#mb.on { display: flex; }
#mb .box { width: min(1180px, 96vw); max-height: 92vh; overflow: auto; background: #16201a; border: 2px solid #8affc1; border-radius: 10px; padding: 18px 24px 22px; box-shadow: 0 8px 0 #07100b; }
#mb header { display: flex; align-items: baseline; gap: 18px; border-bottom: 1px solid #2d4436; padding-bottom: 10px; margin-bottom: 14px; }
#mb h1 { font-family: "Big Shoulders Display", Impact, sans-serif; font-weight: 400; font-size: 38px; margin: 0; color: #8affc1; letter-spacing: 1px; }
#mb .spores { font-family: "Big Shoulders Display", Impact, sans-serif; font-size: 26px; color: #d9f7a8; flex: 1; }
#mb .spores small { font-family: "Barlow Condensed", sans-serif; font-size: 16px; color: #9fb8a8; margin-left: 6px; }
#mb h2 { font-family: "Big Shoulders Display", Impact, sans-serif; font-weight: 400; font-size: 22px; margin: 4px 0 10px; letter-spacing: 1px; }
#mb button { font-family: "Big Shoulders Display", Impact, sans-serif; font-size: 18px; letter-spacing: 1px; border: 0; border-radius: 6px; cursor: pointer; padding: 7px 14px; }
#mb .close { background: #f2e8d5; color: #140d12; box-shadow: 0 4px 0 #07100b; }
#mb .slots { display: flex; gap: 10px; margin-bottom: 18px; flex-wrap: wrap; }
#mb .slot { width: 170px; height: 74px; border-radius: 8px; border: 2px dashed #3d5a48; display: flex; flex-direction: column; justify-content: center; padding: 0 12px; box-sizing: border-box; font-size: 16px; color: #7f9a8a; }
#mb .slot.full { border: 2px solid #8affc1; background: #1f2f25; color: #f2e8d5; cursor: pointer; }
#mb .slot.full b { font-family: "Big Shoulders Display", Impact, sans-serif; font-weight: 400; font-size: 20px; color: #8affc1; }
#mb .slot.lock { border-style: solid; border-color: #2a3830; background: #121a15; }
#mb .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(230px, 1fr)); gap: 10px; }
#mb .mod { background: #1d2a22; border-radius: 8px; padding: 10px 12px 12px; border: 2px solid transparent; }
#mb .mod.on { border-color: #8affc1; }
#mb .mod b { font-family: "Big Shoulders Display", Impact, sans-serif; font-weight: 400; font-size: 22px; color: #d9f7a8; display: block; }
#mb .mod .lv { font-size: 15px; color: #9fb8a8; }
#mb .mod .pips { display: flex; gap: 3px; margin: 6px 0; }
#mb .mod .pips i { flex: 1; height: 6px; border-radius: 2px; background: #2d4436; }
#mb .mod .pips i.f { background: #8affc1; }
#mb .mod p { margin: 4px 0 8px; font-size: 17px; line-height: 1.2; }
#mb .mod p span { color: #9fb8a8; }
#mb .mod .row { display: flex; gap: 8px; }
#mb .up { background: #d9f7a8; color: #10180f; box-shadow: 0 3px 0 #07100b; }
#mb .up:disabled { background: #2d4436; color: #6f8a7a; box-shadow: none; cursor: default; }
#mb .wear { background: #2d4436; color: #f2e8d5; }
#mb .wear.on { background: #8affc1; color: #10180f; }
#mb .unknown { background: #141c17; border-radius: 8px; padding: 10px 12px; color: #55705f; font-size: 17px; display: flex; align-items: center; min-height: 120px; justify-content: center; text-align: center; }
#mb .note { color: #9fb8a8; font-size: 16px; margin-top: 14px; }
#mb .glv { display: flex; align-items: center; gap: 12px; margin: -2px 0 12px; font-size: 17px; color: #c9dccf; }
#mb .glv b { font-family: "Big Shoulders Display", Impact, sans-serif; font-weight: 400; font-size: 24px; color: #7fd3ff; }
#mb .glv.top b { color: #ffcd5a; }
#mb .xbar { width: 220px; height: 8px; background: #26352c; border-radius: 4px; overflow: hidden; }
#mb .xbar i { display: block; height: 100%; background: #7fd3ff; }
#mb .glv.top .xbar i { background: #ffcd5a; }
#mb .gx { display: block; height: 3px; margin-top: 4px; background: #26352c; border-radius: 2px; overflow: hidden; }
#mb .gx i { display: block; height: 100%; background: #7fd3ff; }
#mb .sig { border: 2px solid #3a3424; background: #1c1a12; border-radius: 8px; padding: 10px 14px; margin: -6px 0 18px; font-size: 16px; color: #8f8a78; }
#mb .sig b { font-family: "Big Shoulders Display", Impact, sans-serif; font-weight: 400; font-size: 20px; color: #a89c70; margin-right: 8px; }
#mb .sig.on { border-color: #ffcd5a; background: #262012; color: #f2e8d5; }
#mb .sig.on b { color: #ffcd5a; }
#mb .sig small { display: block; margin-top: 3px; color: #a89c70; }
#mb .wrap { display: grid; grid-template-columns: 200px 1fr; gap: 18px; }
#mb .guns { display: flex; flex-direction: column; gap: 4px; max-height: 66vh; overflow: auto; padding-right: 4px; }
#mb .g { background: #1d2a22; border: 2px solid transparent; border-radius: 6px; padding: 6px 10px; cursor: pointer; font-size: 17px; text-align: left; }
#mb .g.on { border-color: #8affc1; background: #24382c; }
#mb .g b { font-family: "Big Shoulders Display", Impact, sans-serif; font-weight: 400; font-size: 19px; color: var(--c); display: block; }
#mb .g small { color: #9fb8a8; font-size: 14px; }
#mb .spare { background: #3a2e1e; color: #ffd98a; }
#mb .spare:disabled { display: none; }
`;
const fmt = (n) => Math.round(n).toLocaleString();

export function makeModBench({ onOpen, onClose, sound }) {
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  const el = document.createElement('div'); el.id = 'mb'; document.body.appendChild(el);
  let open = false, onChange = null;
  let gun = '';
  const guns = () => { const own = Meta.ownedGuns ? Meta.ownedGuns() : []; return own.length ? own : ['Tin Star']; };
  function render() {
    const G = guns(), me = gun === '@me', cls = Meta.cls(), K = CLASSES.find((c) => c.id === cls) || { name: cls, hex: '#f2e8d5' };
    if (!me && !G.includes(gun)) gun = (Meta.loadout && Meta.loadout()[0]) || G[0];
    const LIST = me ? BODY_MODS : GUN_MODS, owned = Meta.modsOwned().filter((id) => LIST.some((m) => m.id === id));
    const CL = Meta.clsLevelInfo(cls), fitted = me ? Meta.bodyModsOn(cls) : Meta.modsOn(gun), W = me ? null : DATA.weapons.find((w) => w.name === gun), I = me ? null : Meta.gunLevelInfo(gun);
    const cap = me ? bodySlots(CL.level) : modSlots(I.level), top = !me && !I.span, AT = me ? BODY_SLOT_AT : SLOT_AT;
    let h = `<div class="box"><header><h1>The Mutation Bench</h1><div class="spores">${fmt(Meta.spores())}<small>spores</small></div><button class="close" data-a="close">Back to the village</button></header>`;
    h += `<div class="wrap"><div><h2>You</h2><div class="guns"><div class="g${me ? ' on' : ''}" data-gun="@me" style="--c:${K.hex}"><b>${K.name}</b><small>Class level ${CL.level}  -  ${Meta.bodyModsOn(cls).length} / ${bodySlots(CL.level)} mods</small></div></div><h2 style="margin-top:14px">Guns</h2><div class="guns">`;
    for (const g of G) { const w = DATA.weapons.find((q) => q.name === g); const n = Meta.modsOn(g).length, J = Meta.gunLevelInfo(g); h += `<div class="g${g === gun ? ' on' : ''}" data-gun="${g}" style="--c:${(w && RARITY_HEX[w.rarity]) || '#f2e8d5'}"><b>${g}</b><small>Level ${J.level}  -  ${n} / ${modSlots(J.level)} mods</small><span class="gx"><i style="width:${J.span ? (100 * J.into / J.span).toFixed(1) : 100}%"></i></span></div>`; }
    h += `</div></div><div><h2>${me ? `${K.name}  -  character mods` : `${gun}  -  mods fitted`}</h2>`;
    if (me) h += `<div class="glv"><b>Class level ${CL.level}</b><span class="xbar"><i style="width:${CL.span ? (100 * CL.into / CL.span).toFixed(1) : 100}%"></i></span>${CL.span ? `${fmt(CL.span - CL.into)} waves to level ${CL.level + 1}` : 'Top level'}<span title="Character mods are on you, whatever gun you hold. Each class has its own set. Class levels 5, 10, 15, 20, 30 and 40 open slots; waves cleared as the class level it up.">?</span></div>`;
    else {
    h += `<div class="glv${top ? ' top' : ''}"><b>Level ${I.level}</b><span class="xbar"><i style="width:${top ? 100 : (100 * I.into / I.span).toFixed(1)}%"></i></span>${top ? 'Top level' : `${fmt(Math.ceil(I.span - I.into))} to level ${I.level + 1}`}<span title="Kills with this gun in your hands level it up. Elites, bosses and harder levels count for more. Levels 4, 8, 12, 16, 20 and 25 open mod slots; level ${GUN_MAX} opens its special.">?</span></div>`;
    { const sg = SIG[gun]; if (sg) h += `<div class="sig${top ? ' on' : ''}"><b>Special: ${sg.name}</b>${sg.short || ''}${top ? '' : `<small>Opens at gun level ${GUN_MAX}</small>`}</div>`; }
    }
    h += '<div class="slots">';
    for (let i = 0; i < AT.length; i++) {
      if (i >= cap) h += `<div class="slot lock">Opens at ${me ? 'class' : 'gun'} level ${AT[i]}</div>`;
      else if (fitted[i]) h += `<div class="slot full" data-fit="${fitted[i]}" title="Click to take it off"><b>${MODS.find((m) => m.id === fitted[i]).name}</b>${modLine(fitted[i], Meta.modLevel(fitted[i]), W)}</div>`;
      else h += '<div class="slot">Empty: fit a mod from below</div>';
    }
    h += `</div><h2>Your ${me ? 'character' : 'gun'} mods  ${owned.length} / ${LIST.length}</h2><div class="grid">`;
    for (const M of LIST) {
      const lv = Meta.modLevel(M.id);
      if (!lv) { h += '<div class="unknown">Not found yet.<br>Mods drop from enemies, most of all elites and bosses.</div>'; continue; }
      const on = fitted.includes(M.id), max = lv >= MOD_MAX, c = modCost(lv), can = !max && Meta.spores() >= c, sp = Meta.modSpare(M.id);
      h += `<div class="mod${on ? ' on' : ''}"><b>${M.name}</b><span class="lv">Rank ${lv} of ${MOD_MAX}${sp ? `  -  ${sp} spare` : ''}</span><div class="pips">${Array.from({ length: MOD_MAX }, (_, k) => `<i class="${k < lv ? 'f' : ''}"></i>`).join('')}</div>`;
      h += `<p>${modLine(M.id, lv, W)}${max ? '' : `<br><span>Next: ${modLine(M.id, lv + 1, W)}</span>`}</p>`;
      h += `<div class="row"><button class="up" data-up="${M.id}" ${can ? '' : 'disabled'}>${max ? 'Top rank' : `Rank up: ${fmt(c)}`}</button><button class="wear${on ? ' on' : ''}" data-fit="${M.id}">${on ? 'Fitted' : 'Fit'}</button><button class="spare" data-rec="${M.id}" ${sp ? '' : 'disabled'} title="Recycle one spare copy">+${RECYCLE}</button></div></div>`;
    }
    h += `</div><div class="note">${me ? 'Character mods are on you, whatever gun you hold, and each class has its own set. Rank-ups cost more spores each time, and the rank is shared with every class. Level the class up to open more slots.' : 'Mods are yours for good, and one mod can go on every gun. Rank-ups cost more spores each time. Level a gun up to open more slots. Element chances are for this gun: slow guns get a bigger chance a hit, fast ones a smaller one.'}${fitted.length >= cap && owned.length > fitted.length ? ` ${me ? 'Every slot is full' : 'This gun is full'}: take one off to fit another.` : ''}</div></div></div></div>`;
    void W; el.innerHTML = h;
  }
  el.addEventListener('click', (e) => {
    const t = e.target.closest('[data-a],[data-up],[data-fit],[data-gun],[data-rec]'); if (!t) { if (e.target === el) close(); return; }
    if (t.dataset.a === 'close') { close(); return; }
    if (t.dataset.gun) { gun = t.dataset.gun; sound('S_UIMove'); }
    else if (t.dataset.up) { if (Meta.upgradeMod(t.dataset.up)) sound('S_Upgrade'); else sound('S_Deny'); }
    else if (t.dataset.fit) { if (gun === '@me' ? Meta.toggleBodyMod(Meta.cls(), t.dataset.fit) : Meta.toggleMod(gun, t.dataset.fit)) sound('S_UISelect'); else sound('S_Deny'); }
    else if (t.dataset.rec) { if (Meta.recycleMod(t.dataset.rec)) sound('S_Cash'); }
    render(); if (onChange) onChange();
  });
  addEventListener('keydown', (e) => { if (open && (e.code === 'Escape' || e.code === 'KeyE')) { e.preventDefault(); close(); } });
  function show(changed) { onChange = changed; open = true; el.classList.add('on'); render(); onOpen(); }
  function close() { if (!open) return; open = false; el.classList.remove('on'); onClose(); }
  return { show, close, isOpen: () => open };
}
