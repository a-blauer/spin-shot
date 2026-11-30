// The Mutation Bench (NOTES 112): where the mods you have found are worn and levelled up with spores. Slots along the
// top, every mod below: found ones with their level, what they give now and at the next level, and the price; ones not
// found yet as blanks, so you can see how many there are.
import { Meta } from './meta.js';
import { MODS, MOD_MAX, modCost, modLine, modSlots, SLOT_AT } from './mods.js';

const CSS = `
#mb { display: none; position: fixed; inset: 0; z-index: 8; background: rgba(14,8,12,0.72); cursor: default; font-family: "Barlow Condensed", sans-serif; color: #f2e8d5; align-items: center; justify-content: center; }
#mb.on { display: flex; }
#mb .box { width: min(1060px, 95vw); max-height: 92vh; overflow: auto; background: #16201a; border: 2px solid #8affc1; border-radius: 10px; padding: 18px 24px 22px; box-shadow: 0 8px 0 #07100b; }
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
`;
const fmt = (n) => Math.round(n).toLocaleString();

export function makeModBench({ onOpen, onClose, sound }) {
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  const el = document.createElement('div'); el.id = 'mb'; document.body.appendChild(el);
  let open = false, onChange = null;
  function render() {
    const cleared = Meta.levelsCleared(), cap = modSlots(cleared), worn = Meta.modsWorn(), owned = Meta.modsOwned();
    let h = `<div class="box"><header><h1>The Mutation Bench</h1><div class="spores">${fmt(Meta.spores())}<small>spores</small></div><button class="close" data-a="close">Back to the village</button></header>`;
    h += '<h2>Worn</h2><div class="slots">';
    for (let i = 0; i < SLOT_AT.length; i++) {
      if (i >= cap) h += `<div class="slot lock">Opens when you clear level ${SLOT_AT[i]}</div>`;
      else if (worn[i]) h += `<div class="slot full" data-wear="${worn[i]}" title="Click to take it off"><b>${MODS.find((m) => m.id === worn[i]).name}</b>${modLine(worn[i], Meta.modLevel(worn[i]))}</div>`;
      else h += '<div class="slot">Empty: wear a mod from below</div>';
    }
    h += `</div><h2>Your mods  ${owned.length} / ${MODS.length}</h2><div class="grid">`;
    for (const M of MODS) {
      const lv = Meta.modLevel(M.id);
      if (!lv) { h += '<div class="unknown">Not found yet.<br>Mods drop from enemies, most of all elites and bosses.</div>'; continue; }
      const on = worn.includes(M.id), max = lv >= MOD_MAX, c = modCost(lv), can = !max && Meta.spores() >= c;
      h += `<div class="mod${on ? ' on' : ''}"><b>${M.name}</b><span class="lv">Level ${lv} of ${MOD_MAX}</span><div class="pips">${Array.from({ length: MOD_MAX }, (_, k) => `<i class="${k < lv ? 'f' : ''}"></i>`).join('')}</div>`;
      h += `<p>${modLine(M.id, lv)}${max ? '' : `<br><span>Next: ${modLine(M.id, lv + 1)}</span>`}</p>`;
      h += `<div class="row"><button class="up" data-up="${M.id}" ${can ? '' : 'disabled'}>${max ? 'Top level' : `Level up: ${fmt(c)} spores`}</button><button class="wear${on ? ' on' : ''}" data-wear="${M.id}">${on ? 'Worn' : 'Wear'}</button></div></div>`;
    }
    h += `</div><div class="note">Mods are yours for good. Clear more levels to open more slots.${worn.length >= cap && owned.length > worn.length ? ' Every slot is full: take one off to wear another.' : ''}</div></div>`;
    el.innerHTML = h;
  }
  el.addEventListener('click', (e) => {
    const t = e.target.closest('[data-a],[data-up],[data-wear]'); if (!t) { if (e.target === el) close(); return; }
    if (t.dataset.a === 'close') { close(); return; }
    if (t.dataset.up) { if (Meta.upgradeMod(t.dataset.up)) sound('S_Upgrade'); else sound('S_Deny'); }
    else if (t.dataset.wear) { if (Meta.toggleMod(t.dataset.wear)) sound('S_UISelect'); else sound('S_Deny'); }
    render(); if (onChange) onChange();
  });
  addEventListener('keydown', (e) => { if (open && (e.code === 'Escape' || e.code === 'KeyE')) { e.preventDefault(); close(); } });
  function show(changed) { onChange = changed; open = true; el.classList.add('on'); render(); onOpen(); }
  function close() { if (!open) return; open = false; el.classList.remove('on'); onClose(); }
  return { show, close, isOpen: () => open };
}
