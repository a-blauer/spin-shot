// The room chest's screen: three spells side by side. Click one or press 1, 2 or 3 to take it; Esc, E or Tab leaves the
// chest shut with the same three waiting. A card says whether the spell is new to you or would bring one of yours to full
// power, whether it is cast with a key or goes off by itself, its cooldown, what it does now and at full power. With all
// four slots full, taking a new spell first asks which one to give up (1 to 4, or Esc to go back). Your four slots sit
// along the bottom.
import { SPELL, SPELL_RARITY, spellHex, spellSvg, spellCd, cdText, CLASS_HEX, CLASS_NAME } from './spells.js';

const CSS = `
#ichest { display:none; position:fixed; inset:0; z-index:9; cursor:default; color:#ece6dc; font-family:"Barlow Condensed",sans-serif; user-select:none; touch-action:none;
  background:radial-gradient(ellipse at 50% 40%, rgba(46,34,24,.94), rgba(8,6,6,.97) 72%); }
#ichest .cw { position:absolute; inset:5vh 4vw; display:flex; flex-direction:column; align-items:center; gap:2.2vh; }
#ichest .ch { display:flex; align-items:center; gap:14px; width:min(1180px,100%); border-bottom:2px solid rgba(232,190,110,.35); padding-bottom:10px; }
#ichest .ch h1 { margin:0; font:400 44px "Big Shoulders Display"; letter-spacing:3px; color:#f0c46a; line-height:1; }
#ichest .ch p { flex:1; margin:0; font-size:20px; color:#c2b6a4; line-height:1.25; }
#ichest .ch p b { color:#ffe08a; font-weight:700; }
#ichest .q { width:34px; height:34px; border-radius:50%; border:2px solid rgba(240,196,106,.6); background:transparent; color:#f0c46a; font:700 20px "Barlow Condensed"; cursor:pointer; }
#ichest .q.on { background:#f0c46a; color:#1a120a; }
#ichest .help { width:min(1180px,100%); background:rgba(0,0,0,.4); border:1px solid rgba(240,196,106,.25); border-radius:8px; padding:10px 16px; font-size:18px; color:#d8cdbb; line-height:1.35; }
#ichest .cards { display:grid; grid-template-columns:repeat(3, minmax(0, 1fr)); gap:22px; width:min(1180px,100%); flex:1; min-height:0; align-items:stretch; }
#ichest .cards.four { grid-template-columns:repeat(4, minmax(0, 1fr)); gap:16px; }
#ichest .card { position:relative; display:flex; flex-direction:column; align-items:center; gap:8px; padding:22px 18px 16px; border-radius:12px; cursor:pointer; text-align:center; min-height:0; overflow:hidden;
  background:linear-gradient(180deg, rgba(255,255,255,.06), rgba(0,0,0,.35)); border:2px solid color-mix(in srgb, var(--c) 45%, transparent);
  box-shadow:0 10px 30px rgba(0,0,0,.45), inset 0 0 40px color-mix(in srgb, var(--c) 10%, transparent); transition:transform .12s ease, border-color .12s ease, box-shadow .12s ease; }
#ichest .card:hover, #ichest .card.hot { transform:translateY(-6px); border-color:var(--c); box-shadow:0 16px 40px rgba(0,0,0,.55), 0 0 26px color-mix(in srgb, var(--c) 35%, transparent), inset 0 0 50px color-mix(in srgb, var(--c) 16%, transparent); }
#ichest .card.took { animation:itook .5s ease-out forwards; }
#ichest .card.gone { opacity:.25; filter:grayscale(.8); transition:opacity .25s; }
#ichest .card.empty { cursor:default; border-style:dashed; opacity:.6; }
@keyframes itook { 0% { transform:translateY(-6px) scale(1); } 40% { transform:translateY(-14px) scale(1.04); filter:brightness(1.5); } 100% { transform:translateY(-6px) scale(1); } }
#ichest .key { position:absolute; top:10px; left:12px; width:30px; height:30px; border-radius:6px; background:rgba(0,0,0,.5); border:1px solid rgba(255,255,255,.2); font:700 18px "Barlow Condensed"; line-height:28px; color:#e9dfcf; }
#ichest .tag { position:absolute; top:12px; right:12px; font:700 14px "Barlow Condensed"; letter-spacing:1px; padding:2px 9px; border-radius:10px; }
#ichest .tag.new { background:rgba(255,255,255,.12); color:#e9dfcf; }
#ichest .tag.up { background:#ffd36a; color:#1a120a; }
#ichest .med { --m:clamp(78px, 9vw, 120px); width:var(--m); height:var(--m); flex:none; border-radius:50%; background:radial-gradient(circle at 40% 35%, color-mix(in srgb, var(--c) 70%, white), var(--c) 55%, color-mix(in srgb, var(--c) 55%, black));
  display:flex; align-items:center; justify-content:center; box-shadow:0 0 0 5px rgba(0,0,0,.45), 0 0 0 7px color-mix(in srgb, var(--c) 60%, transparent), 0 0 34px color-mix(in srgb, var(--c) 45%, transparent); margin-top:8px; }
#ichest .four .med { --m:clamp(60px, 6.5vw, 92px); }
#ichest .med svg { width:62%; height:62%; }
#ichest .card h2 { margin:4px 0 0; font:400 34px "Big Shoulders Display"; letter-spacing:1px; color:#fff4e2; line-height:1; }
#ichest .four .card h2 { font-size:28px; }
#ichest .rar { font:700 16px "Barlow Condensed"; letter-spacing:2px; color:var(--c); }
#ichest .rar i { font-style:normal; color:var(--k); margin-left:8px; }
#ichest .kind { display:flex; gap:8px; justify-content:center; flex-wrap:wrap; font:700 15px "Barlow Condensed"; letter-spacing:1px; }
#ichest .kind span { padding:2px 9px; border-radius:9px; background:rgba(255,255,255,.1); color:#e9dfcf; }
#ichest .kind span.pas { background:rgba(150,210,255,.16); color:#bfe3ff; }
#ichest .now { font-size:21px; line-height:1.3; color:#efe6d6; max-width:34ch; }
#ichest .now.dim { color:#9d9384; font-size:17px; }
#ichest .full { margin-top:auto; width:100%; border-top:1px solid rgba(255,255,255,.12); padding-top:10px; font-size:17px; line-height:1.3; color:#a99f90; }
#ichest .full b { display:block; font:700 14px "Barlow Condensed"; letter-spacing:1.5px; color:#ffd36a; margin-bottom:2px; }
#ichest .card.upc .full { color:#fff1d0; font-size:20px; }
#ichest .foot { display:flex; align-items:center; gap:14px; width:min(1180px,100%); }
#ichest .mine { flex:1; display:flex; align-items:center; gap:10px; flex-wrap:wrap; font-size:17px; color:#9d9384; }
#ichest .ms { position:relative; width:44px; height:44px; border-radius:10px; background:rgba(0,0,0,.45); border:1px solid rgba(255,255,255,.18); display:flex; align-items:center; justify-content:center; }
#ichest .ms.no { border-style:dashed; }
#ichest .ms .mi { width:36px; height:36px; border-radius:50%; background:var(--c); display:flex; align-items:center; justify-content:center; }
#ichest .ms .mi svg { width:64%; height:64%; }
#ichest .ms b { position:absolute; left:-6px; top:-8px; font:700 13px "Barlow Condensed"; background:#2a2018; color:#e9dfcf; border:1px solid rgba(255,255,255,.25); border-radius:5px; padding:0 4px; }
#ichest .ms i { position:absolute; right:-5px; bottom:-5px; font:700 12px "Barlow Condensed"; font-style:normal; background:#ffd36a; color:#1a120a; border-radius:7px; padding:0 4px; }
#ichest .leave { font:400 20px "Big Shoulders Display"; letter-spacing:1px; background:transparent; color:#c2b6a4; border:1px solid rgba(255,255,255,.22); border-radius:6px; padding:6px 16px; cursor:pointer; }
#ichest .leave:hover { color:#fff; border-color:rgba(255,255,255,.45); }
@media (max-width: 900px) { #ichest .cards, #ichest .cards.four { grid-template-columns:1fr; overflow-y:auto; } #ichest .card { flex-direction:row; text-align:left; flex-wrap:wrap; } }
`;

const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const HELP = 'A chest stands in every room you clear. Take one spell for the rest of the run: rarer ones turn up more often the deeper you go, and some only turn up for your class. '
  + 'You hold four spells, on keys 1 to 4. An active spell goes off when you press its key. A passive spell goes off by itself whenever it is ready (on a timer, or when something happens, like being hit). '
  + 'Every spell then waits out its cooldown. Take a spell you already have and it goes to full power: stronger, with a shorter cooldown. With all four slots full, a new spell takes the place of one you choose.';

export function makeChestUI(H) {
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  const el = document.createElement('div'); el.id = 'ichest'; document.body.appendChild(el);
  let open = false, offers = [], onPick = null, book = null, help = false, taking = -1, hot = -1, swap = null;   // swap: the offer waiting for a slot to go into
  const slots = () => (book && book.slots ? book.slots : [null, null, null, null]);
  const lvOf = (k) => (book && book.lvOf ? book.lvOf(k) : 0);
  const kindTags = (sp, n) => `<div class="kind"><span class="${sp.kind === 'passive' ? 'pas' : ''}">${sp.kind === 'passive' ? 'PASSIVE' : 'ACTIVE'}</span><span>${cdText(spellCd(sp, n))} COOLDOWN</span></div>`;
  const rarLine = (sp) => `<div class="rar" style="--k:${sp.cls ? CLASS_HEX[sp.cls] : '#fff'}">${SPELL_RARITY[sp.rar].toUpperCase()}${sp.cls ? `<i>${CLASS_NAME[sp.cls].toUpperCase()} ONLY</i>` : ''}</div>`;
  function card(o, k) {
    const sp = SPELL[o.key], c = spellHex(sp), up = o.up;
    return `<div class="card${up ? ' upc' : ''}${taking >= 0 ? (taking === k ? ' took' : ' gone') : ''}${hot === k ? ' hot' : ''}" data-k="${k}" style="--c:${c}">
      <div class="key">${k + 1}</div><div class="tag ${up ? 'up' : 'new'}">${up ? 'FULL POWER' : 'NEW'}</div>
      <div class="med">${spellSvg(sp)}</div><h2>${esc(sp.name)}</h2>${rarLine(sp)}${kindTags(sp, 1)}
      <div class="now${up ? ' dim' : ''}">${up ? 'Now: ' : ''}${esc(sp.s1)}</div>
      <div class="full"><b>${up ? 'TAKE IT AGAIN FOR' : 'FULL POWER (TAKE IT TWICE)'}</b>${esc(sp.s2)} Cooldown ${cdText(sp.cd[1])}.</div></div>`;
  }
  function slotCard(k, i) {
    if (!k) return `<div class="card empty" data-s="${i}" style="--c:#8a8070"><div class="key">${i + 1}</div><h2 style="margin-top:40px">EMPTY</h2></div>`;
    const sp = SPELL[k], n = lvOf(k);
    return `<div class="card${hot === i ? ' hot' : ''}" data-s="${i}" style="--c:${spellHex(sp)}"><div class="key">${i + 1}</div>${n > 1 ? '<div class="tag up">FULL POWER</div>' : ''}
      <div class="med">${spellSvg(sp)}</div><h2>${esc(sp.name)}</h2>${rarLine(sp)}${kindTags(sp, n)}<div class="now dim">${esc(n > 1 ? `${sp.s1} Full power: ${sp.s2}` : sp.s1)}</div></div>`;
  }
  function mine() {
    return slots().map((k, i) => k ? `<span class="ms" title="${esc(SPELL[k].name)}${lvOf(k) > 1 ? ' (full power)' : ''}"><b>${i + 1}</b><span class="mi" style="--c:${spellHex(SPELL[k])}">${spellSvg(SPELL[k])}</span>${lvOf(k) > 1 ? '<i>II</i>' : ''}</span>`
      : `<span class="ms no"><b>${i + 1}</b></span>`).join('');
  }
  function render() {
    if (swap) {
      const sp = SPELL[swap.o.key];
      el.innerHTML = `<div class="cw"><div class="ch"><h1>SPELLS FULL</h1><p>Choose a spell to give up for <b>${esc(sp.name)}</b>. Press 1 to 4, or click one.</p></div>
        <div class="cards four">${slots().map(slotCard).join('')}</div>
        <div class="foot"><div class="mine"></div><button class="leave" id="icback">Back  [Esc]</button></div></div>`;
      el.querySelectorAll('.card[data-s]').forEach((c) => { const i = +c.dataset.s; c.onclick = () => pickSlot(i); c.onmouseenter = () => { hot = i; H.audio.play('S_UIMove', 0.3, 1.2); }; });
      el.querySelector('#icback').onclick = back;
      return;
    }
    el.innerHTML = `<div class="cw"><div class="ch"><h1>THE CHEST</h1><p>Take <b>one spell</b> for the rest of this run. Taking one you already have brings it to <b>full power</b>.</p><button class="q${help ? ' on' : ''}" id="ichelp" title="How spells work">?</button></div>
      ${help ? `<div class="help">${HELP}</div>` : ''}
      <div class="cards">${offers.map(card).join('')}</div>
      <div class="foot"><div class="mine">Your spells:${mine()}</div>
      <button class="leave" id="icleave">Leave it for now  [Esc]</button></div></div>`;
    el.querySelectorAll('.card[data-k]').forEach((c) => { c.onclick = () => pick(+c.dataset.k); c.onmouseenter = () => { if (taking < 0) { hot = +c.dataset.k; H.audio.play('S_UIMove', 0.3, 1.2); } }; });
    el.querySelector('#ichelp').onclick = () => { help = !help; H.audio.play('S_UIMove', 0.5); render(); };
    el.querySelector('#icleave').onclick = close;
  }
  function finish(o, k, slot) { taking = k; render(); H.audio.play('S_UISelect', 0.6); setTimeout(() => { const cb = onPick; close(); if (cb) cb(o, k, slot); }, 420); }
  function pick(k) {
    if (!open || taking >= 0 || swap || !offers[k]) return;
    const o = offers[k];
    if (!o.up && !lvOf(o.key) && slots().every(Boolean)) { swap = { o, k }; hot = -1; H.audio.play('S_UIMove', 0.6, 0.9); render(); return; }
    finish(o, k, -1);
  }
  function pickSlot(i) {
    if (!open || !swap || !slots()[i]) return;
    const { o, k } = swap; swap = null; hot = -1; finish(o, k, i);
  }
  function back() { if (!swap) return; swap = null; hot = -1; H.audio.play('S_UIMove', 0.5, 0.8); render(); }
  addEventListener('keydown', (e) => {
    if (!open) return; e.stopImmediatePropagation();
    if (swap) {
      if (e.code === 'Escape' || e.code === 'Tab') { e.preventDefault(); back(); return; }
      const m = /^Digit([1-4])$/.exec(e.code) || /^Numpad([1-4])$/.exec(e.code); if (m) { e.preventDefault(); pickSlot(+m[1] - 1); }
      return;
    }
    if (e.code === 'Escape' || e.code === 'KeyE' || e.code === 'Tab') { e.preventDefault(); close(); return; }
    const m = /^Digit([1-3])$/.exec(e.code) || /^Numpad([1-3])$/.exec(e.code); if (m) { e.preventDefault(); pick(+m[1] - 1); }
  }, true);
  addEventListener('keyup', (e) => { if (open) e.stopImmediatePropagation(); }, true);
  function show(list, cb, sb) {
    if (open || !list || !list.length) return;
    open = true; offers = list; onPick = cb; book = sb || null; taking = -1; hot = -1; help = false; swap = null;
    H.entered(); el.style.display = 'block'; render(); H.audio.play('S_Upgrade', 0.6, 1.1);
  }
  function close() { if (!open) return; open = false; swap = null; el.style.display = 'none'; H.left(); }
  return { show, close, isOpen: () => open, pick, pickSlot, back, state: () => ({ offers: offers.map((o) => ({ ...o })), help, taking, swap: swap ? swap.o.key : null }) };
}
