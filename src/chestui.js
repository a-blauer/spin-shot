// The room chest's screen: three items side by side. Click one or press 1, 2 or 3 to take it; Esc, E or Tab leaves the
// chest shut with the same three waiting. A card says whether the item is new to you or would bring one of yours to full
// power, what it does now and what it does at full power. Your items so far sit along the bottom.
import { ITEM, ITEM_RARITY, itemHex, itemSvg } from './items.js';

const CSS = `
#ichest { display:none; position:fixed; inset:0; z-index:9; cursor:default; color:#ece6dc; font-family:"Barlow Condensed",sans-serif; user-select:none; touch-action:none;
  background:radial-gradient(ellipse at 50% 40%, rgba(46,34,24,.94), rgba(8,6,6,.97) 72%); }
#ichest .cw { position:absolute; inset:5vh 4vw; display:flex; flex-direction:column; align-items:center; gap:2.4vh; }
#ichest .ch { display:flex; align-items:center; gap:14px; width:min(1180px,100%); border-bottom:2px solid rgba(232,190,110,.35); padding-bottom:10px; }
#ichest .ch h1 { margin:0; font:400 44px "Big Shoulders Display"; letter-spacing:3px; color:#f0c46a; line-height:1; }
#ichest .ch p { flex:1; margin:0; font-size:20px; color:#c2b6a4; line-height:1.25; }
#ichest .ch p b { color:#ffe08a; font-weight:700; }
#ichest .q { width:34px; height:34px; border-radius:50%; border:2px solid rgba(240,196,106,.6); background:transparent; color:#f0c46a; font:700 20px "Barlow Condensed"; cursor:pointer; }
#ichest .q.on { background:#f0c46a; color:#1a120a; }
#ichest .help { width:min(1180px,100%); background:rgba(0,0,0,.4); border:1px solid rgba(240,196,106,.25); border-radius:8px; padding:10px 16px; font-size:18px; color:#d8cdbb; line-height:1.35; }
#ichest .cards { display:grid; grid-template-columns:repeat(3, minmax(0, 1fr)); gap:22px; width:min(1180px,100%); flex:1; min-height:0; align-items:stretch; }
#ichest .card { position:relative; display:flex; flex-direction:column; align-items:center; gap:10px; padding:22px 20px 16px; border-radius:12px; cursor:pointer; text-align:center;
  background:linear-gradient(180deg, rgba(255,255,255,.06), rgba(0,0,0,.35)); border:2px solid color-mix(in srgb, var(--c) 45%, transparent);
  box-shadow:0 10px 30px rgba(0,0,0,.45), inset 0 0 40px color-mix(in srgb, var(--c) 10%, transparent); transition:transform .12s ease, border-color .12s ease, box-shadow .12s ease; }
#ichest .card:hover, #ichest .card.hot { transform:translateY(-6px); border-color:var(--c); box-shadow:0 16px 40px rgba(0,0,0,.55), 0 0 26px color-mix(in srgb, var(--c) 35%, transparent), inset 0 0 50px color-mix(in srgb, var(--c) 16%, transparent); }
#ichest .card.took { animation:itook .5s ease-out forwards; }
#ichest .card.gone { opacity:.25; filter:grayscale(.8); transition:opacity .25s; }
@keyframes itook { 0% { transform:translateY(-6px) scale(1); } 40% { transform:translateY(-14px) scale(1.04); filter:brightness(1.5); } 100% { transform:translateY(-6px) scale(1); } }
#ichest .key { position:absolute; top:10px; left:12px; width:30px; height:30px; border-radius:6px; background:rgba(0,0,0,.5); border:1px solid rgba(255,255,255,.2); font:700 18px "Barlow Condensed"; line-height:28px; color:#e9dfcf; }
#ichest .tag { position:absolute; top:12px; right:12px; font:700 14px "Barlow Condensed"; letter-spacing:1px; padding:2px 9px; border-radius:10px; }
#ichest .tag.new { background:rgba(255,255,255,.12); color:#e9dfcf; }
#ichest .tag.up { background:#ffd36a; color:#1a120a; }
#ichest .med { --m:clamp(84px, 10vw, 132px); width:var(--m); height:var(--m); flex:none; border-radius:50%; background:radial-gradient(circle at 40% 35%, color-mix(in srgb, var(--c) 70%, white), var(--c) 55%, color-mix(in srgb, var(--c) 55%, black));
  display:flex; align-items:center; justify-content:center; box-shadow:0 0 0 5px rgba(0,0,0,.45), 0 0 0 7px color-mix(in srgb, var(--c) 60%, transparent), 0 0 34px color-mix(in srgb, var(--c) 45%, transparent); margin-top:8px; }
#ichest .med svg { width:62%; height:62%; }
#ichest .card h2 { margin:4px 0 0; font:400 34px "Big Shoulders Display"; letter-spacing:1px; color:#fff4e2; line-height:1; }
#ichest .rar { font:700 16px "Barlow Condensed"; letter-spacing:2px; color:var(--c); }
#ichest .now { font-size:21px; line-height:1.3; color:#efe6d6; max-width:34ch; }
#ichest .now.dim { color:#9d9384; font-size:17px; }
#ichest .full { margin-top:auto; width:100%; border-top:1px solid rgba(255,255,255,.12); padding-top:10px; font-size:17px; line-height:1.3; color:#a99f90; }
#ichest .full b { display:block; font:700 14px "Barlow Condensed"; letter-spacing:1.5px; color:#ffd36a; margin-bottom:2px; }
#ichest .card.upc .full { color:#fff1d0; font-size:20px; }
#ichest .foot { display:flex; align-items:center; gap:14px; width:min(1180px,100%); }
#ichest .mine { flex:1; display:flex; align-items:center; gap:8px; flex-wrap:wrap; font-size:17px; color:#9d9384; }
#ichest .mi { position:relative; width:38px; height:38px; border-radius:50%; background:var(--c); display:flex; align-items:center; justify-content:center; box-shadow:0 0 0 2px rgba(0,0,0,.5); }
#ichest .mi svg { width:64%; height:64%; }
#ichest .mi i { position:absolute; right:-4px; bottom:-4px; font:700 12px "Barlow Condensed"; font-style:normal; background:#ffd36a; color:#1a120a; border-radius:7px; padding:0 4px; }
#ichest .leave { font:400 20px "Big Shoulders Display"; letter-spacing:1px; background:transparent; color:#c2b6a4; border:1px solid rgba(255,255,255,.22); border-radius:6px; padding:6px 16px; cursor:pointer; }
#ichest .leave:hover { color:#fff; border-color:rgba(255,255,255,.45); }
@media (max-width: 900px) { #ichest .cards { grid-template-columns:1fr; overflow-y:auto; } #ichest .card { flex-direction:row; text-align:left; flex-wrap:wrap; } }
`;

const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export function makeChestUI(H) {
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  const el = document.createElement('div'); el.id = 'ichest'; document.body.appendChild(el);
  let open = false, offers = [], onPick = null, have = {}, help = false, taking = -1, hot = -1;
  function card(o, k) {
    const it = ITEM[o.key], c = itemHex(it), up = o.up;
    return `<div class="card${up ? ' upc' : ''}${taking >= 0 ? (taking === k ? ' took' : ' gone') : ''}${hot === k ? ' hot' : ''}" data-k="${k}" style="--c:${c}">
      <div class="key">${k + 1}</div><div class="tag ${up ? 'up' : 'new'}">${up ? 'FULL POWER' : 'NEW'}</div>
      <div class="med">${itemSvg(it)}</div><h2>${esc(it.name)}</h2><div class="rar">${ITEM_RARITY[it.rar].toUpperCase()}</div>
      <div class="now${up ? ' dim' : ''}">${up ? 'Now: ' : ''}${esc(it.s1)}</div>
      <div class="full"><b>${up ? 'TAKE IT AGAIN FOR' : 'FULL POWER (TAKE IT TWICE)'}</b>${esc(it.s2)}</div></div>`;
  }
  function render() {
    const mine = Object.keys(have).filter((k) => ITEM[k]);
    el.innerHTML = `<div class="cw"><div class="ch"><h1>THE CHEST</h1><p>Take <b>one item</b> for the rest of this run. Taking one you already have brings it to <b>full power</b>.</p><button class="q${help ? ' on' : ''}" id="ichelp" title="How chests work">?</button></div>
      ${help ? `<div class="help">A chest stands in every room you clear. It shows three items: rarer ones turn up more often the deeper you go. An item works from the moment you take it. Take the same item from a later chest and it goes to full power, and won't show up again. When you have an item that isn't at full power yet, one of the three is always a chance to raise one of them. Items last until the run ends.</div>` : ''}
      <div class="cards">${offers.map(card).join('')}</div>
      <div class="foot"><div class="mine">${mine.length ? 'Your items:' + mine.map((k) => `<span class="mi" style="--c:${itemHex(ITEM[k])}" title="${esc(ITEM[k].name)}${have[k] > 1 ? ' (full power)' : ''}">${itemSvg(ITEM[k])}${have[k] > 1 ? '<i>II</i>' : ''}</span>`).join('') : 'No items yet this run.'}</div>
      <button class="leave" id="icleave">Leave it for now  [Esc]</button></div></div>`;
    el.querySelectorAll('.card').forEach((c) => { c.onclick = () => pick(+c.dataset.k); c.onmouseenter = () => { if (taking < 0) { hot = +c.dataset.k; H.audio.play('S_UIMove', 0.3, 1.2); } }; });
    el.querySelector('#ichelp').onclick = () => { help = !help; H.audio.play('S_UIMove', 0.5); render(); };
    el.querySelector('#icleave').onclick = close;
  }
  function pick(k) {
    if (!open || taking >= 0 || !offers[k]) return;
    taking = k; render(); H.audio.play('S_UISelect', 0.6);
    const o = offers[k];
    setTimeout(() => { const cb = onPick; close(); if (cb) cb(o, k); }, 420);
  }
  addEventListener('keydown', (e) => {
    if (!open) return; e.stopImmediatePropagation();
    if (e.code === 'Escape' || e.code === 'KeyE' || e.code === 'Tab') { e.preventDefault(); close(); return; }
    const m = /^Digit([1-3])$/.exec(e.code) || /^Numpad([1-3])$/.exec(e.code); if (m) { e.preventDefault(); pick(+m[1] - 1); }
  }, true);
  addEventListener('keyup', (e) => { if (open) e.stopImmediatePropagation(); }, true);
  function show(list, cb, owned) {
    if (open || !list || !list.length) return;
    open = true; offers = list; onPick = cb; have = owned || {}; taking = -1; hot = -1; help = false;
    H.entered(); el.style.display = 'block'; render(); H.audio.play('S_Upgrade', 0.6, 1.1);
  }
  function close() { if (!open) return; open = false; el.style.display = 'none'; H.left(); }
  return { show, close, isOpen: () => open, pick, state: () => ({ offers: offers.map((o) => ({ ...o })), help, taking }) };
}
