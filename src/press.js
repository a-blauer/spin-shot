// The Compressor's own screen (the machine that stands by the workbench after every room). It does one thing: two parts
// at level V go into its two dishes, the platen comes down, and one part comes out that takes a single slot, keeps what
// both parts did, and gains each part's pressed effect (cores.js PRESS). Your guns are listed on the left; the press is
// in the middle with what the pair would be; the pairs already pressed on the chosen gun are on the right, where a pair
// can be split back into two parts at V; along the bottom, every part at V on that gun and in your bag. Click a part to
// drop it in a dish, click a dish to empty it. Number keys pick the gun, E or Esc closes.
import { DATA, RARITY_HEX } from './data.js';
import { coreSvg, famOf, rankOf, MAX_LV, LV_XP, RANK_NAME } from './cores.js';
import { machine, ROMAN } from './deeds.js';

const CSS = `
#press { display:none; position:fixed; inset:0; z-index:9; cursor:default; color:#e6ecef; font-family:"Barlow Condensed",sans-serif; user-select:none; touch-action:none;
  background:radial-gradient(ellipse at 50% 34%, rgb(34,38,42), rgb(7,8,10) 70%); }
#press .pw { position:absolute; inset:2.4vh 2.4vw; display:grid; grid-template-rows:auto 1fr auto; gap:1.4vh; min-height:0; }
#press .ph { display:flex; align-items:center; gap:16px; border-bottom:2px solid rgba(224,136,74,.45); padding-bottom:8px; }
#press .ph h1 { margin:0; font:400 42px "Big Shoulders Display"; letter-spacing:3px; color:#e8955a; line-height:1; white-space:nowrap; }
#press .ph p { flex:1; margin:0; font-size:19px; color:#b4bec4; line-height:1.25; }
#press .ph p b { color:#9affc0; font-weight:700; }
#press .pbtn { font:400 21px "Big Shoulders Display"; letter-spacing:1px; background:#e8955a; color:#160f0b; border:0; border-radius:6px; box-shadow:0 3px 0 #000; padding:6px 18px; cursor:pointer; white-space:nowrap; }
#press .pbtn:hover:not(:disabled) { filter:brightness(1.12); }
#press .pbtn:disabled { background:#4a4f54; color:#8d969c; cursor:default; box-shadow:none; }
#press .pq { width:34px; height:34px; border-radius:50%; border:2px solid rgba(232,149,90,.6); background:transparent; color:#e8955a; font:700 20px "Barlow Condensed"; cursor:pointer; }
#press .pq.on { background:#e8955a; color:#160f0b; }
#press .pb { display:grid; grid-template-columns:minmax(220px,21vw) 1fr minmax(260px,25vw); gap:1.4vw; min-height:0; align-items:start; }
#press .pb > .side { max-height:100%; }
#press .side { background:rgba(0,0,0,.34); border:1px solid rgba(232,149,90,.2); border-radius:8px; padding:12px; display:flex; flex-direction:column; gap:8px; min-height:0; overflow-y:auto; }
#press h2 { margin:0; font:400 21px "Big Shoulders Display"; letter-spacing:1.5px; color:#e8955a; }
#press h3 { margin:0 0 6px; font:400 17px "Big Shoulders Display"; letter-spacing:1px; color:#8d969c; }
#press .gun { padding:7px 10px; border-radius:7px; border:1px solid rgba(255,255,255,.1); background:rgba(255,255,255,.03); cursor:pointer; position:relative; }
#press .gun:hover { background:rgba(255,255,255,.07); }
#press .gun.on { border-color:#e8955a; background:rgba(232,149,90,.12); }
#press .gun b { display:block; font:400 20px "Big Shoulders Display"; letter-spacing:1px; color:var(--c); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
#press .gun span { font-size:15px; color:#9aa4aa; }
#press .gun .k { position:absolute; top:6px; right:9px; font:700 13px "Barlow Condensed"; color:#5f676c; }
#press .gun .v5 { color:#9affc0; font-weight:700; }
#press .machine { position:relative; display:flex; flex-direction:column; align-items:center; gap:1.2vh; min-height:0; padding-top:1vh; }
#press .frame { position:relative; width:min(560px, 100%); padding:0 30px; }
#press .frame:before, #press .frame:after { content:''; position:absolute; top:-6px; bottom:34px; width:16px; border-radius:3px; background:linear-gradient(90deg,#3c4146,#7d858b 45%,#3c4146); }
#press .frame:before { left:0; } #press .frame:after { right:0; }
#press .platen { position:relative; height:44px; border-radius:6px; background:linear-gradient(#f0b07a,#c8743a 55%,#8a4a22); box-shadow:0 4px 0 #3b1f0e, inset 0 2px 0 rgba(255,255,255,.35); transition:transform .18s ease-in; z-index:2; }
#press .platen i { position:absolute; top:15px; width:12px; height:12px; border-radius:50%; background:radial-gradient(circle at 35% 35%,#ffe0c0,#7a3d18); }
#press .platen i:nth-child(1) { left:18px; } #press .platen i:nth-child(2) { left:calc(50% - 6px); } #press .platen i:nth-child(3) { right:18px; }
#press .machine.go .platen { animation:pdown .55s ease-in-out; }
@keyframes pdown { 0% { transform:none; } 40% { transform:translateY(64px); } 55% { transform:translateY(64px); } 100% { transform:none; } }
#press .dishes { display:flex; align-items:center; justify-content:center; gap:22px; margin-top:22px; }
#press .dish { width:150px; height:150px; border-radius:50%; position:relative; cursor:pointer; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:3px; text-align:center;
  background:radial-gradient(circle at 50% 38%, #6b3a1c, #2a160b 62%, #160c06); box-shadow:inset 0 6px 14px rgba(0,0,0,.7), 0 0 0 5px #b8693a, 0 0 0 8px #3b1f0e; }
#press .dish.empty { cursor:default; }
#press .dish.empty small { font:600 15px "Barlow Condensed"; color:#a9876e; line-height:1.15; padding:0 22px; }
#press .dish .gly { width:54px; aspect-ratio:1; border-radius:50%; background:var(--c); display:flex; align-items:center; justify-content:center; box-shadow:0 0 18px var(--c); }
#press .dish .gly svg { width:64%; height:64%; }
#press .dish b { font:400 17px "Big Shoulders Display"; letter-spacing:.5px; color:var(--c); line-height:1; max-width:120px; }
#press .dish em { font:700 13px "Barlow Condensed"; font-style:normal; color:#160f0b; background:#9affc0; border-radius:8px; padding:0 7px; }
#press .dish:not(.empty):hover:after { content:'TAKE OUT'; position:absolute; bottom:12px; font:700 12px "Barlow Condensed"; color:#ffd0b0; letter-spacing:1px; }
#press .machine.go .dish { animation:pflash .55s ease-out; }
@keyframes pflash { 0%,35% { filter:none; } 50% { filter:brightness(2.4); } 100% { filter:none; } }
#press .plus { font:400 40px "Big Shoulders Display"; color:#8d969c; }
#press .chute { font:400 18px "Big Shoulders Display"; letter-spacing:2px; color:#8d969c; }
#press .out { width:min(560px, 100%); border-radius:9px; border:2px solid rgba(255,255,255,.12); background:rgba(0,0,0,.42); padding:12px 14px; min-height:120px; }
#press .out.ready { border-color:#9affc0; box-shadow:0 0 24px rgba(154,255,192,.18); }
#press .machine.go .out { animation:pout .7s ease-out; }
@keyframes pout { 0%,40% { transform:scale(1); } 60% { transform:scale(1.04); box-shadow:0 0 44px rgba(154,255,192,.6); } 100% { transform:scale(1); } }
#press .out h4 { margin:0 0 6px; font:400 22px "Big Shoulders Display"; letter-spacing:1px; color:#e6ecef; display:flex; justify-content:space-between; gap:12px; }
#press .out h4 i { font:600 16px "Barlow Condensed"; font-style:normal; color:#e8955a; letter-spacing:0; white-space:nowrap; }
#press .ln { display:grid; grid-template-columns:62px 1fr; gap:8px; font-size:16px; line-height:1.25; padding:2px 0; color:#c6ced3; }
#press .ln b { font:700 13px "Barlow Condensed"; letter-spacing:1px; color:#8d969c; padding-top:2px; }
#press .ln.new { color:#e6ffef; } #press .ln.new b { color:#9affc0; }
#press .ln span em { font-style:normal; color:var(--c); font-weight:700; }
#press .out .hint { font-size:17px; color:#9aa4aa; line-height:1.3; }
#press .go-row { display:flex; align-items:center; gap:14px; }
#press #ppress { font-size:28px; padding:8px 34px; }
#press .why { font-size:16px; color:#ff9a8a; min-height:20px; }
#press .pair { border:1px solid rgba(255,255,255,.12); border-radius:8px; padding:8px 10px; background:rgba(255,255,255,.03); display:flex; flex-direction:column; gap:4px; }
#press .pair .pg { display:flex; gap:6px; align-items:center; }
#press .pair .gl { width:30px; aspect-ratio:1; border-radius:50%; background:var(--c); display:flex; align-items:center; justify-content:center; flex:none; }
#press .pair .gl svg { width:64%; height:64%; }
#press .pair b { font:400 17px "Big Shoulders Display"; letter-spacing:.5px; }
#press .pair .pz { font-size:15px; color:#c6ced3; line-height:1.2; } #press .pair .pz em { font-style:normal; color:#9affc0; font-weight:700; }
#press .pair button { align-self:flex-end; font:400 16px "Big Shoulders Display"; letter-spacing:1px; background:transparent; color:#e8955a; border:1px solid rgba(232,149,90,.6); border-radius:5px; padding:2px 10px; cursor:pointer; }
#press .pair button:hover { background:rgba(232,149,90,.15); }
#press .none { font-size:16px; color:#8d969c; line-height:1.3; }
#press .help p { margin:0 0 8px; font-size:16px; color:#c6ced3; line-height:1.3; } #press .help b { color:#e8955a; }
#press .tray { background:rgba(0,0,0,.34); border:1px solid rgba(232,149,90,.2); border-radius:8px; padding:10px 12px; display:grid; grid-template-columns:auto 1fr 1fr; gap:18px; align-items:start; }
#press .tray > h2 { padding-top:4px; }
#press .toks { display:flex; flex-wrap:wrap; gap:8px; max-height:150px; overflow-y:auto; padding:2px; }
#press .tok { position:relative; width:104px; padding:7px 4px 6px; border-radius:8px; border:2px solid var(--c); background:rgba(255,255,255,.04); display:flex; flex-direction:column; align-items:center; gap:3px; cursor:pointer; }
#press .tok:hover { background:rgba(255,255,255,.1); }
#press .tok.in { opacity:.35; border-style:dashed; }
#press .tok.no { opacity:.4; border-color:#555b60; cursor:not-allowed; }
#press .tok .gl { width:34px; aspect-ratio:1; border-radius:50%; background:var(--c); display:flex; align-items:center; justify-content:center; }
#press .tok .gl svg { width:64%; height:64%; }
#press .tok b { font:400 14px "Big Shoulders Display"; letter-spacing:.5px; color:var(--c); white-space:nowrap; }
#press .tok .n { position:absolute; top:3px; left:6px; font:700 13px "Barlow Condensed"; color:#e6ecef; }
#press .msg { grid-column:1/-1; font-size:17px; color:var(--mc,#b4bec4); min-height:21px; }
`;

export function makePress(H) {   // H: { game(), audio, entered(), left() }
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  const el = document.createElement('div'); el.id = 'press'; document.body.appendChild(el);
  let open = false, gi = -1, dish = [null, null], help = false, msg = '', msgCol = '', goT = 0;
  const P = () => H.game().player, U = (i) => DATA.upgrades[i];
  const esc = (s) => String(s).replace(/[<>&"]/g, '');
  const svg = (u) => coreSvg(U(u));
  const guns = () => { const p = P(), out = []; for (let i = 0; i < p.maxSlots; i++) if (p.weapons[i].def >= 0 && !p.weapons[i].turret) out.push(i); return out; };
  const gun = () => (gi >= 0 ? P().weapons[gi] : null);
  const say = (t, c = '') => { msg = t; msgCol = c; const m = el.querySelector('.msg'); if (m) { m.textContent = t; m.style.setProperty('--mc', c || '#b4bec4'); } };
  const same = (a, b) => a && b && a.u === b.u && !!a.bag === !!b.bag;
  // the parts at V that could go in a dish: on the chosen gun, and in the bag (with how many of each)
  const onGun = () => (gun() ? P().packable(gun()) : []);
  const inBag = () => { const p = P(); return p.bagParts().filter((u) => rankOf(u) >= MAX_LV); };
  // why a part can't go in with what is already in the other dish (or '')
  function blocked(X) {
    const p = P(), S = gun(), F = famOf(X.u), other = dish.find((d) => d && !same(d, X));
    if (other && famOf(other.u).key === F.key) return 'A pair has to be two different parts.';
    if (X.bag && S && p.hasFam(S, F.key)) return `This gun has a ${F.name} already.`;
    return '';
  }

  function gunsHtml() {
    const p = P(); let h = '<div class="side"><h2>CHOOSE A GUN</h2>'; let n = 1;
    for (const i of guns()) {
      const S = p.weapons[i], W = DATA.weapons[S.def], v = p.packable(S).length;
      h += `<div class="gun${i === gi ? ' on' : ''}" data-g="${i}" style="--c:${RARITY_HEX[W.rarity] || '#fff'}"><span class="k">${n++}</span><b>${esc(W.name.toUpperCase())}${S.tier ? '  ' + ROMAN[S.tier] : ''}</b><span>${p.usedSlots(S)} of ${p.partSlots(S)} slots  -  <span class="${v >= 2 ? 'v5' : ''}">${v} at V</span>${(S.packs || []).length ? `  -  ${S.packs.length} pressed` : ''}</span></div>`;
    }
    return h + '</div>';
  }
  function dishHtml(k) {
    const d = dish[k];
    if (!d) return `<div class="dish empty" data-d="${k}"><small>${k === 0 ? 'Choose a part at V below' : 'And a second, different one'}</small></div>`;
    const F = famOf(d.u);
    return `<div class="dish" data-d="${k}" style="--c:${F.hex}"><div class="gly">${svg(d.u)}</div><b>${esc(F.name)}</b><em>V  ${d.bag ? 'FROM BAG' : 'ON GUN'}</em></div>`;
  }
  // what comes out: both parts' effects kept, and each one's pressed effect gained
  function outHtml() {
    const p = P(), S = gun(), [A, B] = dish, L = [A, B].filter(Boolean);
    if (!L.length) return `<div class="out"><div class="hint">${onGun().length + inBag().length ? 'Put two parts at V in the dishes. The pair takes one slot, keeps what both parts do, and each part gains its pressed effect.' : `No parts at V yet. A part levels from the kills of the gun it is on: ${LV_XP.slice(1).map((x, k) => `${x} to ${RANK_NAME[k + 2]}`).join(', ')}.`}</div></div>`;
    const plan = A && B ? p.pressPlan(S, A, B) : null;
    let h = `<div class="out${plan && plan.ok ? ' ready' : ''}"><h4>${L.map((d) => esc(famOf(d.u).name.toUpperCase())).join('  +  ')}${A && B ? '' : '  +  ?'}<i>${plan && plan.ok ? slotWord(A, B) : 'one slot'}</i></h4>`;
    for (const d of L) { const F = famOf(d.u); h += `<div class="ln" style="--c:${F.hex}"><b>KEEPS</b><span><em>${esc(F.name)}</em>  ${esc(U(d.u).desc)}</span></div>`; }
    for (const d of L) { const F = famOf(d.u); h += `<div class="ln new" style="--c:${F.hex}"><b>GAINS</b><span><em>${esc(F.name)}</em>  ${esc(F.press.text)}</span></div>`; }
    if (!(A && B)) h += '<div class="hint">Choose a second, different part at V.</div>';
    return h + '</div>';
  }
  function slotWord(A, B) {
    const W = DATA.weapons[gun().def].name;
    return !A.bag && !B.bag ? `frees a slot on the ${W}` : A.bag && B.bag ? `takes a free slot on the ${W}` : `takes the slot of the ${famOf((A.bag ? B : A).u).name}`;
  }
  function pairsHtml() {
    const p = P(), S = gun();
    if (help) return `<div class="side help"><h2>HOW IT WORKS</h2>
      <p><b>Level V.</b> Only parts at V can be pressed. A part levels from the kills of the gun it is on: ${LV_XP.slice(1).map((x, k) => `${x} to ${RANK_NAME[k + 2]}`).join(', ')} (an elite counts 3, a boss 10).</p>
      <p><b>Two different parts.</b> Take them from the gun you chose or from your bag. A part from your bag can't be a kind that gun already has.</p>
      <p><b>One slot.</b> The pair keeps what both parts do, and each part gains its pressed effect, shown in green.</p>
      <p><b>Split.</b> A pair can be taken apart again: both parts go back to your bag at V.</p></div>`;
    let h = `<div class="side"><h2>PRESSED ON THIS GUN</h2>`;
    const Q = S ? p.packsOf(S) : [];
    if (!Q.length) h += '<div class="none">Nothing pressed on this gun yet.</div>';
    Q.forEach((pr, k) => {
      h += `<div class="pair"><div class="pg">${pr.map((u) => `<div class="gl" style="--c:${U(u).hex}">${svg(u)}</div>`).join('')}<b>${pr.map((u) => `<span style="color:${U(u).hex}">${esc(famOf(u).name)}</span>`).join('  +  ')}</b></div>`;
      for (const u of pr) h += `<div class="pz"><em>Gains</em>  ${esc(famOf(u).press.text)}</div>`;
      h += `<button data-split="${k}">SPLIT  -  BACK TO YOUR BAG</button></div>`;
    });
    return h + '</div>';
  }
  function tok(u, bag, n) {
    const F = famOf(u), X = { u, bag }, inDish = dish.some((d) => same(d, X)), why = inDish ? '' : blocked(X);
    return `<div class="tok${inDish ? ' in' : why ? ' no' : ''}" data-u="${u}" data-bag="${bag ? 1 : 0}" style="--c:${F.hex}" title="${esc(why || (inDish ? 'In a dish: click to take it out' : 'Click to put it in a dish'))}">${n > 1 ? `<span class="n">x${n}</span>` : ''}<div class="gl">${svg(u)}</div><b>${esc(F.name.toUpperCase())}</b></div>`;
  }
  function trayHtml() {
    const p = P(), S = gun(), G = onGun(), B = inBag(), W = S ? DATA.weapons[S.def].name : '';
    return `<div class="tray"><h2>PARTS AT V</h2>
      <div><h3>ON THE ${esc(W.toUpperCase())}</h3><div class="toks">${G.length ? G.map((u) => tok(u, false, 1)).join('') : '<div class="none">None at V yet.</div>'}</div></div>
      <div><h3>IN YOUR BAG</h3><div class="toks">${B.length ? B.map((u) => tok(u, true, p.coreInv[u] || 0)).join('') : '<div class="none">None at V.</div>'}</div></div>
      <div class="msg" style="--mc:${msgCol || '#b4bec4'}">${esc(msg)}</div></div>`;
  }
  function render() {
    const p = P(), S = gun(), [A, B] = dish, plan = A && B ? p.pressPlan(S, A, B) : null;
    el.innerHTML = `<div class="pw"><div class="ph"><h1>THE COMPRESSOR</h1><p>Press two parts at level V into one. It takes <b>one slot</b>, keeps what both parts do, and each part <b>gains its pressed effect</b>.</p><button class="pq${help ? ' on' : ''}" id="phelp" title="How it works">?</button><button class="pbtn" id="pdone">DONE  [E]</button></div>
      <div class="pb">${gunsHtml()}<div class="machine${goT > 0 ? ' go' : ''}"><div class="frame"><div class="platen"><i></i><i></i><i></i></div><div class="dishes">${dishHtml(0)}<div class="plus">+</div>${dishHtml(1)}</div></div><div class="chute">ONE PART COMES OUT</div>${outHtml()}
        <div class="go-row"><button class="pbtn" id="ppress" ${plan && plan.ok ? '' : 'disabled'}>PRESS</button></div><div class="why">${plan && !plan.ok ? esc(plan.why) : ''}</div></div>${pairsHtml()}</div>
      ${trayHtml()}</div>`;
    wire();
  }
  function wire() {
    const p = P();
    el.querySelector('#pdone').onclick = close;
    el.querySelector('#phelp').onclick = () => { help = !help; H.audio.play('S_UIMove', 0.5); render(); };
    el.querySelectorAll('[data-g]').forEach((g) => { g.onclick = () => pickGun(+g.dataset.g); });
    el.querySelectorAll('.dish[data-d]').forEach((d) => { d.onclick = () => { const k = +d.dataset.d; if (dish[k]) { dish[k] = null; H.audio.play('S_Unfit', 0.6); render(); } }; });
    el.querySelectorAll('.tok').forEach((t) => { t.onclick = () => clickTok(+t.dataset.u, t.dataset.bag === '1'); });
    el.querySelectorAll('[data-split]').forEach((b) => { b.onclick = () => { const S = gun(), k = +b.dataset.split, pr = p.packsOf(S)[k]; if (pr && p.unpack(S, k)) { say(`${famOf(pr[0]).name} and ${famOf(pr[1]).name} went back to your bag, at V.`, '#e8955a'); H.audio.play('S_Unfit', 0.8); render(); } }; });
    const pb = el.querySelector('#ppress'); if (pb) pb.onclick = doPress;
  }
  function pickGun(i) {
    if (i === gi || !guns().includes(i)) return;
    gi = i; dish = [null, null]; H.audio.play('S_Switch', 0.6); say(''); render();
  }
  function clickTok(u, bag) {
    const X = { u, bag }, k = dish.findIndex((d) => same(d, X));
    if (k >= 0) { dish[k] = null; H.audio.play('S_Unfit', 0.6); render(); return; }
    const why = blocked(X); if (why) { H.audio.play('S_Deny', 0.6); say(why, '#ff9a8a'); return; }
    dish[dish[0] ? 1 : 0] = X; say(''); H.audio.play('S_Fit', 0.6, 1.2); render();   // the first empty dish, or the second one again
  }
  function doPress() {
    const p = P(), S = gun(), [A, B] = dish; if (!A || !B) return;
    if (!p.press(S, A, B)) { H.audio.play('S_Deny', 0.6); render(); return; }
    say(`${famOf(A.u).name} and ${famOf(B.u).name} pressed into one slot on the ${DATA.weapons[S.def].name}.`, '#9affc0');
    H.audio.play('S_Fit', 0.9, 0.7); H.audio.play('S_Slam', 0.5, 1.4); dish = [null, null]; goT = 0.7; render();
    setTimeout(() => { goT = 0; const m = el.querySelector('.machine'); if (m) m.classList.remove('go'); }, 700);
  }
  addEventListener('keydown', (e) => {
    if (!open) return; e.stopImmediatePropagation();
    if (e.code === 'KeyE' || e.code === 'Escape' || e.code === 'Tab') { e.preventDefault(); close(); return; }
    if (e.code === 'Enter' || e.code === 'Space') { e.preventDefault(); doPress(); return; }
    const m = /^Digit([1-9])$/.exec(e.code); if (m) { const G = guns(), k = +m[1] - 1; if (k < G.length) pickGun(G[k]); }
  }, true);
  addEventListener('keyup', (e) => { if (open) e.stopImmediatePropagation(); }, true);

  function show() {
    if (open || !H.game() || !H.game().descent) return;
    const p = P(), G = guns(); if (!G.length) return;
    open = true; help = false; dish = [null, null]; goT = 0; msg = ''; msgCol = '';
    // start on the gun that has the most to press: two at V on it first, then the one in your hands
    gi = G.find((i) => p.packable(p.weapons[i]).length >= 2); if (gi === undefined) gi = G.includes(p.active) ? p.active : G[0];
    if (!onGun().length && !inBag().length) say('No parts at V yet. Parts level from the kills of the gun they are on.', '#e8955a');
    H.entered(); el.style.display = 'block'; render();
  }
  function close() { if (!open) return; open = false; el.style.display = 'none'; H.left(); }
  return { show, close, isOpen: () => open, refresh: () => { if (open) render(); }, state: () => ({ gi, dish: dish.map((d) => d && { ...d }), help }) };
}
