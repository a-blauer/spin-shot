// The Descent's workbench (and the Compressor). Your guns are tabs along the top; the one on the table shows its part
// slots (each part's level, and how far it is to the next), its elements and what they wake, the element waiting to be
// chosen, and its numbers. The parts in your bag run along the bottom. Click a part in the bag and it goes onto the gun
// on the table (into a free slot, or in place of the same kind); click a part on the gun and it comes off into the bag.
// Dragging works too. Hover anything and the panel on the right says what it does at each level. At the Compressor,
// pick two parts at V on a gun and they press into one slot. F fits everything, number keys pick the gun, E or Esc
// closes.
import * as THREE from 'three';
import { DATA, RARITY_HEX } from './data.js';
import { coreSvg, BLADE, famOf, rankOf, famIndex, FAMILIES, FAM, GROUPS, RANK_NAME, comboFor, ELEMS, ELEM, MAX_LV, LV_XP, favOf } from './cores.js';
import { MELEE, HONE_MAX } from './melee.js';
import { sigOf } from './signatures.js';
import { Meta } from './meta.js';
import { machine, ROMAN, TEMPERS, ATTUNES, temperOf, attuneOf } from './deeds.js';

const CSS = `
#craft { display:none; position:fixed; inset:0; z-index:9; cursor:default; color:#f2e8d5; font-family:"Barlow Condensed",sans-serif; user-select:none; touch-action:none;
  background:radial-gradient(ellipse at 40% 38%, rgb(48,31,22), rgb(10,6,8) 72%); }
#craft .cw { position:absolute; inset:2.4vh 2.4vw; display:grid; grid-template-rows:auto auto 1fr auto; gap:1.1vh; min-height:0; }
#craft .ch { display:flex; align-items:center; gap:16px; border-bottom:2px solid rgba(255,205,90,0.32); padding-bottom:6px; }
#craft .ch h1 { margin:0; font:400 40px "Big Shoulders Display"; letter-spacing:2px; color:#ffcd5a; line-height:1; }
#craft .ch .sub { flex:1; font-size:18px; color:#b9ad98; line-height:1.2; }
#craft kbd { font:700 14px "Barlow Condensed"; color:#140d12; background:#e9dfc8; padding:0 6px; border-radius:4px; box-shadow:0 2px 0 #000; margin:0 2px; }
#craft .scrap { font:400 24px "Big Shoulders Display"; color:#9affc0; letter-spacing:1px; white-space:nowrap; }
#craft .scrap small { font:600 15px "Barlow Condensed"; color:#7a9a86; letter-spacing:0; margin-left:4px; }
#craft .hbtn { font:400 21px "Big Shoulders Display"; letter-spacing:1px; background:#ffcd5a; color:#140d12; border:0; border-radius:6px; box-shadow:0 3px 0 #000; padding:6px 18px; cursor:pointer; }
#craft .hbtn.ghost { background:transparent; color:#ffcd5a; border:2px solid rgba(255,205,90,.55); box-shadow:none; padding:4px 12px; }
#craft .hbtn:hover { filter:brightness(1.1); }
#craft .tabs { display:flex; gap:8px; }
#craft .tab { flex:1; max-width:340px; padding:6px 12px 7px; background:rgba(0,0,0,0.34); border:1px solid rgba(255,255,255,0.12); border-bottom:3px solid transparent; border-radius:7px 7px 0 0; cursor:pointer; position:relative; }
#craft .tab:hover:not(.on) { background:rgba(255,255,255,0.06); }
#craft .tab.on { border-bottom-color:var(--c); background:rgba(255,255,255,0.08); }
#craft .tab b { display:block; font:400 21px "Big Shoulders Display"; letter-spacing:1px; color:#b9ad98; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
#craft .tab.on b { color:var(--c); }
#craft .tab .k { position:absolute; top:5px; right:8px; font:700 13px "Barlow Condensed"; color:#7a705f; }
#craft .tab .pips { display:flex; gap:4px; margin-top:4px; height:12px; align-items:center; }
#craft .tab .pips i { width:12px; height:12px; clip-path:polygon(50% 0,100% 25%,100% 75%,50% 100%,0 75%,0 25%); background:var(--p); }
#craft .tab .pips i.e { background:rgba(255,255,255,.14); }
#craft .tab .badge { position:absolute; top:-8px; right:-6px; background:#ff8cff; color:#1a0f12; font:700 13px "Barlow Condensed"; padding:1px 7px; border-radius:9px; box-shadow:0 2px 0 #000; }
#craft .cb { display:grid; grid-template-columns:minmax(230px,24vw) minmax(380px,1fr) minmax(250px,22vw); gap:1.4vw; min-height:0; }
#craft .col { background:rgba(0,0,0,0.36); border:1px solid rgba(255,205,90,0.16); border-radius:8px; padding:12px; display:flex; flex-direction:column; min-height:0; }
#craft h2 { margin:0 0 8px; font:400 22px "Big Shoulders Display"; letter-spacing:1.5px; color:#ffcd5a; display:flex; justify-content:space-between; align-items:baseline; }
#craft h2 i { font:600 16px "Barlow Condensed"; color:#a99e8b; font-style:normal; letter-spacing:0; }
#craft .table { position:relative; flex:1; min-height:150px; border:1px solid rgba(255,205,90,0.2); border-radius:6px; overflow:hidden;
  background:radial-gradient(ellipse at 50% 60%, rgba(255,190,110,0.2), rgba(0,0,0,0) 62%), linear-gradient(#1b120e, #2c1c13 58%, #4a3020 58%, #37241a); }
#craft .table.over, #craft .slots.over { box-shadow:inset 0 0 50px rgba(125,255,138,0.3); border-color:#7dff8a; }
#craft .table canvas { position:absolute; inset:0; width:100%; height:100%; cursor:grab; }
#craft .gname { margin-top:8px; font:400 24px "Big Shoulders Display"; letter-spacing:1px; color:var(--c); line-height:1; }
#craft .gname small { font:600 16px "Barlow Condensed"; color:#a99e8b; letter-spacing:0; margin-left:6px; }
#craft .evo { margin-top:6px; }
#craft .evo .eb { height:8px; background:rgba(255,255,255,.1); border:1px solid rgba(255,140,255,.45); }
#craft .evo .eb i { display:block; height:100%; background:#ff8cff; }
#craft .evo span { display:block; font-size:15px; color:#a99e8b; margin-top:3px; }
#craft .suits { margin-top:7px; font-size:15px; color:#a99e8b; line-height:1.3; }
#craft .suits b { color:#e9dfc8; font-weight:600; }
#craft details.asc { margin-top:8px; font-size:15px; color:#b9ad98; border-top:1px solid rgba(255,140,255,.25); padding-top:5px; }
#craft details.asc summary { cursor:pointer; font:400 17px "Big Shoulders Display"; letter-spacing:1px; color:#ff8cff; list-style:none; }
#craft details.asc summary::-webkit-details-marker { display:none; }
#craft .asc .ar { display:flex; flex-wrap:wrap; gap:4px; align-items:center; margin-top:5px; }
#craft .asc .ar label { width:58px; font:400 15px "Big Shoulders Display"; letter-spacing:1px; color:#e9dfc8; }
#craft .asc .ap { padding:2px 8px; border:1px solid rgba(255,255,255,.25); cursor:pointer; color:#e9dfc8; font-size:14px; }
#craft .asc .ap:hover { border-color:#ff8cff; } #craft .asc .ap.on { background:#ff8cff; color:#1a0f0c; border-color:#ff8cff; font-weight:700; }
#craft .asc em { display:block; font-style:normal; margin-top:3px; }
#craft .slots { display:grid; grid-template-columns:repeat(4, 1fr); gap:8px; border-radius:6px; padding:2px; }
#craft .slots.b { grid-template-columns:repeat(5, 1fr); }
#craft .slot { position:relative; height:clamp(70px, 8.8vh, 104px); border:2px dashed rgba(255,255,255,.2); border-radius:8px; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:3px; background:rgba(0,0,0,.25); min-width:0; }
#craft .slot.fill { border:2px solid var(--c); background:linear-gradient(180deg, rgba(255,255,255,.09), rgba(255,255,255,.02)); cursor:pointer; }
#craft .slot.fill:hover { background:rgba(255,255,255,.14); }
#craft .slot.lock { border-style:solid; border-color:rgba(255,255,255,.06); background:rgba(0,0,0,.18); }
#craft .slot small { font:600 14px "Barlow Condensed"; color:#7a705f; text-align:center; line-height:1.05; padding:0 3px; }
#craft .slot b { font:400 15px "Big Shoulders Display"; letter-spacing:.5px; color:var(--c); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:94%; }
#craft .gly { width:46%; aspect-ratio:1; display:flex; align-items:center; justify-content:center; background:var(--c); clip-path:polygon(50% 0,100% 25%,100% 75%,50% 100%,0 75%,0 25%); }
#craft .gly svg, #cghost svg { width:60%; height:60%; display:block; }
#craft .rk { display:flex; gap:3px; } #craft .rk i { width:8px; height:8px; border-radius:50%; background:var(--c); } #craft .rk i.e { background:transparent; box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.28); }
#craft .up { position:absolute; top:-9px; right:-7px; background:#9affc0; color:#0e1a12; font:700 13px "Barlow Condensed"; padding:1px 6px; border-radius:9px; box-shadow:0 2px 0 #000; white-space:nowrap; }
#craft .up.no { background:#5a5a50; color:#cfc6b4; }
#craft .xp { width:66%; height:4px; background:rgba(255,255,255,.13); border-radius:2px; overflow:hidden; } #craft .xp i { display:block; height:100%; background:var(--c); }
#craft .xp.max i { background:linear-gradient(90deg, var(--c), #fff); }
#craft .slot.sel { box-shadow:0 0 0 3px #fff, 0 0 22px var(--c); } #craft .slot.dim { opacity:.38; }
#craft .slot.pack { border-color:var(--c) var(--d) var(--d) var(--c); background:linear-gradient(135deg, rgba(255,255,255,.1), rgba(255,255,255,.02)); }
#craft .slot .gly { width:auto; height:42%; flex:none; }
#craft .slot.pack .pg { display:flex; gap:3px; justify-content:center; height:34%; } #craft .slot.pack .pg .gly { height:100%; } #craft .slot.pack .pg .gly + .gly { background:var(--d); }
#craft .slot.pack b { font-size:13px; line-height:1; } #craft .slot.pack b.b2 { color:var(--d); } #craft .slot.pack .pv { font-size:12px; color:#e9dfc8; letter-spacing:1px; }
#craft .elrow { margin-top:10px; display:flex; flex-wrap:wrap; gap:7px; align-items:center; min-height:32px; }
#craft .elrow h3 { margin:0 4px 0 0; font:400 19px "Big Shoulders Display"; letter-spacing:1px; color:#ffcd5a; }
#craft .elrow h3 i { font:600 15px "Barlow Condensed"; color:#a99e8b; font-style:normal; letter-spacing:0; margin-left:6px; }
#craft .elc { display:flex; align-items:center; gap:6px; padding:3px 10px 3px 4px; border:1px solid var(--c); border-radius:16px; background:rgba(0,0,0,.3); }
#craft .elc .gly { width:24px; } #craft .elc b { font:400 16px "Big Shoulders Display"; letter-spacing:.5px; color:var(--c); }
#craft .combo { margin-top:10px; display:flex; gap:10px; align-items:center; padding:7px 10px; border-radius:7px; border:1px solid rgba(255,255,255,.12); background:rgba(0,0,0,.25); min-height:46px; font-size:16px; color:#a99e8b; line-height:1.2; }
#craft .combo.on { border-color:var(--c); background:linear-gradient(90deg, rgba(255,255,255,.08), rgba(0,0,0,.2)); color:#e9dfc8; }
#craft .combo .gly { width:36px; flex:none; }
#craft .combo b { display:block; font:400 19px "Big Shoulders Display"; letter-spacing:1px; color:var(--c); }
#craft .combo .els { display:flex; gap:4px; flex:none; } #craft .combo .els i { width:14px; height:14px; border-radius:50%; background:var(--c); opacity:.35; } #craft .combo .els i.on { opacity:1; }
#craft .tune { margin-top:10px; padding:8px 10px 10px; border-radius:7px; border:1px solid rgba(255,140,255,.55); background:rgba(60,20,60,.35); }
#craft .tune h3 { margin:0 0 6px; font:400 19px "Big Shoulders Display"; letter-spacing:1px; color:#ff8cff; }
#craft .tune h3 i { font:600 15px "Barlow Condensed"; color:#c9a0c9; font-style:normal; letter-spacing:0; margin-left:6px; }
#craft .tune .tc { display:grid; grid-template-columns:repeat(2,1fr); gap:8px; }
#craft .tcard { display:flex; gap:8px; align-items:center; padding:6px 8px; border:1px solid rgba(255,255,255,.18); border-radius:6px; background:rgba(0,0,0,.3); cursor:pointer; }
#craft .tcard:hover { border-color:var(--c); background:rgba(255,255,255,.08); }
#craft .tcard .gly { width:32px; flex:none; } #craft .tcard b { display:block; font:400 17px "Big Shoulders Display"; color:var(--c); letter-spacing:.5px; } #craft .tcard span { font-size:15px; color:#d8cdb8; line-height:1.15; }
#craft .tcard b em { font:600 13px "Barlow Condensed"; font-style:normal; color:#ffcd5a; letter-spacing:0; margin-left:6px; }
#craft .stats { margin-top:10px; overflow-y:auto; min-height:0; flex:1; }
#craft .row { display:grid; grid-template-columns:1fr auto; align-items:baseline; padding:2px 2px; border-bottom:1px solid rgba(255,255,255,0.07); font-size:17px; color:#c9bea9; }
#craft .row b { font:400 21px "Big Shoulders Display"; color:#f2e8d5; transition:color .5s; }
#craft .row.big b { font-size:26px; color:#ffcd5a; }
#craft .row b.up { color:#7dff8a; transition:none; } #craft .row b.down { color:#ff7a6a; transition:none; }
#craft .row u { text-decoration:none; font:700 16px "Barlow Condensed"; margin-left:7px; color:#7dff8a; } #craft .row u.neg { color:#ff7a6a; }
#craft .insp h3 { margin:0; font:400 26px "Big Shoulders Display"; letter-spacing:1px; color:var(--c); line-height:1.05; }
#craft .insp .grp { font:600 14px "Barlow Condensed"; color:#8a806e; letter-spacing:1px; text-transform:uppercase; }
#craft .insp .short { font-size:17px; color:#d8cdb8; margin:3px 0 8px; }
#craft .insp .rl { display:grid; grid-template-columns:34px 1fr; gap:6px; padding:5px 6px; border-radius:5px; font-size:16px; color:#8f8574; line-height:1.2; }
#craft .insp .rl b { font:400 19px "Big Shoulders Display"; color:#6f665a; }
#craft .insp .rl.cur { background:rgba(255,255,255,.08); color:#f2e8d5; } #craft .insp .rl.cur b { color:var(--c); }
#craft .insp .rl.nx { color:#c9e8c9; } #craft .insp .rl.nx b { color:#9affc0; }
#craft .insp .what { margin-top:10px; padding:7px 9px; border-left:3px solid var(--w,#9affc0); background:rgba(255,255,255,.05); font-size:16px; color:#e9dfc8; line-height:1.25; }
#craft .insp .note { margin-top:8px; font-size:15px; color:#9a8f7c; line-height:1.25; }
#craft .insp .help p { margin:0 0 8px; font-size:17px; color:#d8cdb8; line-height:1.25; }
#craft .insp .help p b { color:#ffcd5a; font-weight:600; }
#craft .bagbar { display:grid; grid-template-columns:auto 1fr auto; gap:14px; align-items:center; background:rgba(0,0,0,0.36); border:1px solid rgba(255,205,90,0.16); border-radius:8px; padding:8px 12px; min-height:92px; }
#craft .bagbar.over { box-shadow:inset 0 0 40px rgba(255,205,90,.25); border-color:#ffcd5a; }
#craft .bagbar h2 { margin:0; flex-direction:column; align-items:flex-start; gap:2px; }
#craft .bag { display:flex; gap:8px; flex-wrap:wrap; align-items:center; min-height:72px; max-height:176px; overflow-y:auto; padding:9px 7px 2px 0; }
#craft .bt { position:relative; width:96px; height:80px; border:2px solid var(--c); border-radius:8px; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:3px; cursor:pointer; background:rgba(255,255,255,.05); }
#craft .bt:hover { background:rgba(255,255,255,.13); transform:translateY(-2px); }
#craft .bt b { font:400 13px "Big Shoulders Display"; letter-spacing:.5px; color:var(--c); white-space:nowrap; }
#craft .bt .n { position:absolute; top:3px; left:6px; font:700 13px "Barlow Condensed"; color:#e9dfc8; }
#craft .bt.dim { opacity:.35; } #craft .bt.sel { box-shadow:0 0 0 3px #fff; }
#craft .bt.shake { animation:cshake .32s; }
@keyframes cshake { 0%,100% { transform:translateX(0); } 25% { transform:translateX(-6px); } 75% { transform:translateX(6px); } }
#craft .bag .empty { color:#8a806e; font-size:17px; }
#craft .acts { display:flex; flex-direction:column; gap:6px; align-items:stretch; }
#craft .modes { display:flex; border:1px solid rgba(255,255,255,.2); border-radius:6px; overflow:hidden; }
#craft .modes span { padding:4px 11px; font:400 17px "Big Shoulders Display"; letter-spacing:1px; color:#b9ad98; cursor:pointer; }
#craft .modes span.on { background:var(--m,#ffcd5a); color:#140d12; }
#craft .modes span:hover:not(.on) { background:rgba(255,255,255,.08); }
#craft .msg { font-size:16px; color:var(--mc,#d8cdb8); min-height:20px; text-align:right; max-width:420px; }
#craft .pop { position:absolute; left:50%; top:50%; width:20px; height:20px; margin:-10px; border-radius:50%; border:3px solid var(--c); pointer-events:none; opacity:0; }
#craft .pop.go { animation:benchpop .5s ease-out; }
@keyframes benchpop { 0% { opacity:1; transform:scale(1); } 100% { opacity:0; transform:scale(16); } }
#craft .make { position:absolute; inset:12vh 18vw; background:rgba(14,9,8,.97); border:2px solid #9affc0; border-radius:10px; padding:16px 18px; display:flex; flex-direction:column; gap:10px; z-index:3; }
#craft .make h2 { color:#9affc0; } #craft .make .mg { display:grid; grid-template-columns:repeat(4, 1fr); gap:8px; overflow-y:auto; }
#craft .make .mc { display:grid; grid-template-columns:40px 1fr; gap:8px; align-items:center; padding:7px; border:1px solid rgba(255,255,255,.15); border-radius:6px; cursor:pointer; }
#craft .make .mc:hover { border-color:var(--c); background:rgba(255,255,255,.07); }
#craft .make .mc .gly { width:40px; } #craft .make .mc b { display:block; font:400 18px "Big Shoulders Display"; color:var(--c); } #craft .make .mc span { font-size:14px; color:#b9ad98; line-height:1.1; }
#craft .make .mg h4 { grid-column:1/-1; margin:4px 0 0; font:400 16px "Big Shoulders Display"; letter-spacing:1px; color:#8a806e; }
#cghost { position:fixed; z-index:10; width:52px; height:52px; margin:-26px 0 0 -26px; pointer-events:none; background:var(--c); clip-path:polygon(50% 0,100% 25%,100% 75%,50% 100%,0 75%,0 25%); display:flex; align-items:center; justify-content:center; opacity:.92; }
`;

export function makeCraft(H) {   // H: { game(), audio, preview(), entered(), left() }
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  const el = document.createElement('div'); el.id = 'craft'; document.body.appendChild(el);
  let open = false, scene = null, cam = null, model = null, modelKey = '', spin = 2.2, spinV = 0, bump = 0, t = 0, R = null, cv = null;
  let onBlade = false, press = false, mode = 'fit', hover = null, msg = '', msgCol = '', trade = [], pressSel = [], makeOpen = false, helpOpen = false, lastSheet = null, drag = null, ghost = null;
  const P = () => H.game().player, U = (i) => DATA.upgrades[i];
  const esc = (s) => String(s).replace(/[<>&"]/g, '');
  const gly = (u) => `<div class="gly">${coreSvg(U(u))}</div>`;
  const elGly = (key) => `<div class="gly">${coreSvg({ elem: key, hex: ELEM[key].hex })}</div>`;
  const rk = (r, n = MAX_LV) => `<div class="rk">${Array.from({ length: n }, (_, k) => `<i class="${k < r ? '' : 'e'}"></i>`).join('')}</div>`;
  // how far a part is to its next level (full and bright at V)
  const xpBar = (r, x) => (r >= MAX_LV ? '<div class="xp max"><i style="width:100%"></i></div>' : `<div class="xp"><i style="width:${Math.min(100, (100 * x) / LV_XP[r])}%"></i></div>`);
  const say = (text, col = '') => { msg = text; msgCol = col; const m = el.querySelector('.msg'); if (m) { m.textContent = text; m.style.setProperty('--mc', col || '#d8cdb8'); } };
  // what is on the table: a gun (the one in your hands) or the blade
  const sel = () => (onBlade ? { blade: true, def: -1, cores: P().bladeCores } : P().slot);
  const gunTabs = () => { const p = P(), out = []; for (let i = 0; i < p.maxSlots; i++) if (p.weapons[i].def >= 0) out.push(i); return out; };
  const bladeW = () => MELEE[P().meleeDef] || MELEE[0];
  const partText = (u, blade = onBlade) => (blade ? (BLADE[U(u).name] ? BLADE[U(u).name][1] : '') : U(u).desc);
  const bagList = () => { const p = P(); return p.bagParts().sort((a, b) => famOf(a).group - famOf(b).group || FAMILIES.indexOf(famOf(a)) - FAMILIES.indexOf(famOf(b)) || rankOf(b) - rankOf(a)); };
  const deny = (u) => { if (u !== undefined) shake(u); H.audio.play('S_Deny', 0.6); };

  // ---- the gun on the table (a turning model on the felt)
  function ensureScene() {
    if (scene) return;
    scene = new THREE.Scene(); cam = new THREE.PerspectiveCamera(26, 2, 1, 2000);
    const top = new THREE.Mesh(new THREE.BoxGeometry(260, 6, 120), new THREE.MeshBasicMaterial({ color: 0x4a3020 })); top.position.set(0, -15, 0); scene.add(top);
    for (let k = -3; k <= 3; k++) { const ln = new THREE.Mesh(new THREE.BoxGeometry(260, 0.4, 0.8), new THREE.MeshBasicMaterial({ color: 0x33211a })); ln.position.set(0, -11.9, k * 17); scene.add(ln); }
    const mat = new THREE.Mesh(new THREE.BoxGeometry(84, 0.6, 40), new THREE.MeshBasicMaterial({ color: 0x1d2a26 })); mat.position.set(0, -11.6, 0); scene.add(mat);
    const edge = new THREE.Mesh(new THREE.BoxGeometry(86, 0.5, 42), new THREE.MeshBasicMaterial({ color: 0x6a5a2a })); edge.position.set(0, -11.8, 0); scene.add(edge);
  }
  function rebuildModel(force) {
    const p = P(), S = p.slot; if (!onBlade && S.def < 0) return;
    const key = onBlade ? 'blade|' + p.meleeDef + '|' + (p.meleeTier || 0) : S.def + '|' + S.tier + '|' + S.cores.join(',');
    if (key === modelKey && !force) return; modelKey = key;
    if (model) scene.remove(model);
    let g;
    if (onBlade) { const tool = H.game().vm.constructor.meleeTool(bladeW()); g = new THREE.Group(); g.add(tool); tool.rotation.z = -Math.PI / 2; tool.scale.setScalar(1.1); }
    else g = H.game().vm.constructor.displayModel(H.game(), S.def, Math.min(4, S.tier), S.cores);
    const box = new THREE.Box3().setFromObject(g), c = box.getCenter(new THREE.Vector3()), sz = box.getSize(new THREE.Vector3());
    g.position.sub(c); model = new THREE.Group(); model.add(g); model.userData.rxz = 0.5 * Math.hypot(sz.x, sz.z); model.userData.hy = 0.5 * sz.y + 0.05 * Math.hypot(sz.x, sz.z); scene.add(model);
  }
  function tick(dt) {
    if (!open || !R || !scene || !cv) return;
    t += dt; if (!drag || drag.kind !== 'spin') { spin += spinV * dt; spinV *= Math.exp(-dt * 3); }
    bump = Math.max(0, bump - dt * 3.2);
    const w = cv.clientWidth | 0, h = cv.clientHeight | 0;
    if (w > 8 && h > 8 && (cv.width !== w || cv.height !== h)) R.setSize(w, h, false);
    if (model) {
      const rxz = model.userData.rxz || 30, hy = model.userData.hy || 10, k = 1 + Math.sin(bump * Math.PI) * 0.12;
      model.rotation.set(0.1 + Math.sin(t * 0.7) * 0.02, spin + Math.sin(t * 0.35) * 0.12, 0); model.scale.setScalar(k); model.position.y = 0;
      model.updateMatrixWorld(true); const lo = new THREE.Box3().setFromObject(model).min.y;
      const lift = -11.6 + 1.5 - lo + Math.sin(t * 1.1) * 0.5 + 0.5 + Math.sin(bump * Math.PI) * 3; model.position.y = lift;
      cam.aspect = Math.max(0.3, w / Math.max(1, h));
      const vh = THREE.MathUtils.degToRad(cam.fov / 2), hh = Math.atan(Math.tan(vh) * cam.aspect); let d = rxz * 1.08 + Math.max((rxz * 1.1) / Math.tan(hh), (hy * 1.25) / Math.tan(vh));
      d = Math.max(d, 75); cam.position.set(0, lift + d * 0.16, d); cam.lookAt(0, lift, 0); cam.updateProjectionMatrix();
    }
    R.setClearColor(0x000000, 0); R.render(scene, cam);
  }

  // ---- numbers
  const fmt = { dps: (v) => Math.round(v).toLocaleString(), damage: (v) => v.toFixed(v < 20 ? 1 : 0), pellets: (v) => +v.toFixed(2), rate: (v) => v.toFixed(1) + ' /s', mag: (v) => v, reload: (v) => v.toFixed(2) + 's', crit: (v) => Math.round(v) + '%', critX: (v) => 'x' + v.toFixed(2), head: (v) => Math.round(v) + '%', pierce: (v) => v, bounce: (v) => v, steal: (v) => +v.toFixed(1) + '%' };
  const ROWS = [['dps', 'Damage per second', 1], ['damage', 'Damage per projectile'], ['pellets', 'Projectiles per shot'], ['rate', 'Fire rate'], ['mag', 'Magazine'], ['reload', 'Reload', 0, -1], ['crit', 'Crit chance'], ['critX', 'Crit damage'], ['head', 'Headshot damage'], ['pierce', 'Pierce', 0, 1, true], ['bounce', 'Bounces', 0, 1, true], ['steal', 'Life steal', 0, 1, true]];
  function bladeSheet() {
    const p = P(), W = bladeW();
    return { damage: W.dmg * p.meleePower(), rate: p.meleeSpeed() / Math.max(0.2, W.cd || 0.5), reach: p.meleeRange() / 100, crit: 100 * Math.min(0.75, (W.crit || 0) + p.stat('MeleeCrit')), cleave: p.meleeCleave(), steal: 100 * p.stat('MeleeLifesteal') };
  }
  const BROWS = [['damage', 'Damage per swing', 1], ['rate', 'Swings per second'], ['reach', 'Reach (m)'], ['crit', 'Crit chance'], ['cleave', 'Enemies per swing'], ['steal', 'Life steal']];
  const bfmt = { damage: (v) => Math.round(v), rate: (v) => v.toFixed(2), reach: (v) => v.toFixed(1), crit: (v) => Math.round(v) + '%', cleave: (v) => v, steal: (v) => Math.round(v) + '%' };
  // where a part from the bag would go on what is on the table: { ok, k (the slot whose part it replaces, or -1), old, why }
  function fitPlan(u, S = sel()) {
    const p = P(), F = famOf(u); if (!F) return { ok: false, why: '' };
    const k = p.famOn(S, F.key);
    if (k >= 0) return { ok: true, k, old: p.partsOf(S)[k] };
    if (p.hasFam(S, F.key)) return { ok: false, k: -1, why: `${F.name} is in a pressed pair on this gun already.` };
    if (p.usedSlots(S) >= p.partSlots(S)) return { ok: false, k: -1, why: S.blade ? 'No free slot on the blade. It gets another every second hone.' : 'No free slot on this gun. It gets another each time it evolves.' };
    return { ok: true, k: -1 };
  }
  // the numbers as they would be with this part fitted
  function sheetWith(u) {
    const p = P(), S = sel(), plan = fitPlan(u, S); if (!plan.ok) return null;
    const L = p.partsOf(S), keep = L.slice();
    if (plan.k >= 0) L[plan.k] = u; else L.push(u);
    p.recompute(); const sh = onBlade ? bladeSheet() : p.gunSheet();
    L.length = 0; for (const x of keep) L.push(x); p.recompute(); return sh;
  }
  function statsHtml(flash) {
    const p = P(), nx = hover && hover.where === 'bag' ? sheetWith(hover.u) : null;
    const sh = onBlade ? bladeSheet() : p.gunSheet(); if (!sh) return '';
    const rows = onBlade ? BROWS : ROWS, F = onBlade ? bfmt : fmt;
    let h = '';
    for (const [k, label, big, sign, hideZero] of rows) {
      const v = sh[k]; if (hideZero && !v && !(nx && nx[k])) continue;
      const was = lastSheet && lastSheet[k] !== undefined ? lastSheet[k] : v, better = (sign || 1) * (v - was);
      let d = ''; if (nx && Math.abs(nx[k] - v) > 1e-6) { const good = (sign || 1) * (nx[k] - v) > 0; d = `<u class="${good ? '' : 'neg'}">&#9654; ${F[k](nx[k])}</u>`; }
      h += `<div class="row${big ? ' big' : ''}"><span>${label}</span><span><b class="${flash && Math.abs(better) > 1e-6 ? (better > 0 ? 'up' : 'down') : ''}">${F[k](v)}</b>${d}</span></div>`;
    }
    lastSheet = sh;
    return h;
  }

  // ---- the panels
  function headHtml(p) {
    const n = bagList().length;
    const sub = press ? 'Pick two parts at V on the gun on the table: they press into one slot. Click a pressed pair to take it off.' : `<kbd>Click</kbd> a part in your bag to fit it to the gun on the table, or one on the gun to take it off. <kbd>F</kbd> fits everything${n ? '' : ' you pick up'}.`;
    return `<div class="ch"><h1>${press ? 'COMPRESSOR' : 'WORKBENCH'}</h1><div class="sub">${sub}</div><div class="scrap">${p.scrap || 0}<small>scrap</small></div><button class="hbtn ghost" id="chelp">${helpOpen ? 'HIDE HELP' : 'HOW PARTS WORK  ?'}</button><button class="hbtn" id="cclose">DONE  [E]</button></div>`;
  }
  function tabsHtml(p) {
    let h = '<div class="tabs">'; let n = 1;
    for (const i of gunTabs()) {
      const S = p.weapons[i], W = DATA.weapons[S.def], cap = p.partSlots(S), on = !onBlade && i === p.active, fill = S.cores.map((u) => U(u).hex).concat((S.packs || []).map((q) => U(q[0]).hex));
      h += `<div class="tab${on ? ' on' : ''}" data-i="${i}" style="--c:${RARITY_HEX[W.rarity] || '#fff'}"><span class="k">${n++}</span><b>${esc(W.name.toUpperCase())}${S.tier ? '  ' + ROMAN[S.tier] : ''}</b><div class="pips">${Array.from({ length: cap }, (_, k) => (fill[k] ? `<i style="--p:${fill[k]}"></i>` : '<i class="e"></i>')).join('')}</div>${S.tunePend > 0 ? `<span class="badge">ELEMENT</span>` : ''}</div>`;
    }
    const W = bladeW(), cap = p.partSlots({ blade: true });
    h += `<div class="tab${onBlade ? ' on' : ''}" data-i="blade" style="--c:${RARITY_HEX[W.rarity] || '#fff'}"><span class="k">${n}</span><b>${esc(W.name.toUpperCase())}${p.meleeTier ? '  +' + p.meleeTier : ''}</b><div class="pips">${Array.from({ length: cap }, (_, k) => (p.bladeCores[k] !== undefined ? `<i style="--p:${U(p.bladeCores[k]).hex}"></i>` : '<i class="e"></i>')).join('')}</div></div>`;
    return h + '</div>';
  }
  function ascHtml(S) {
    const W = DATA.weapons[S.def], a = Meta.asc(W.name), dia = '◆'.repeat(a) + '◇'.repeat(3 - a);
    if (!a) return `<details class="asc"><summary>NOT YET ASCENDED  ${dia}</summary>Finish a Descent with this gun doing the most damage and it ascends: once on each difficulty. I: choose its temper. II: bind it to an element. III: crowned, one more part slot.</details>`;
    const T = temperOf(W.name), A = attuneOf(W.name);
    let h = `<details class="asc"><summary>ASCENDED ${ROMAN[a]}  ${dia}</summary>`;
    h += `<div class="ar"><label>TEMPER</label>${TEMPERS.map((x) => `<span class="ap${x.id === T.id ? ' on' : ''}" data-k="temper" data-v="${x.id}" title="${esc(x.text)}">${x.name}</span>`).join('')}</div><em>${esc(T.text)}</em>`;
    if (a >= 2) h += `<div class="ar"><label>ELEMENT</label>${ATTUNES.map((x) => `<span class="ap${x.id === A.id ? ' on' : ''}" data-k="attune" data-v="${x.id}" title="${esc(x.text)}">${x.name}</span>`).join('')}</div><em>${esc(A.text)}</em>`;
    if (a >= 3) h += '<em>Crowned: one more part slot than any other gun.</em>';
    return h + '</details>';
  }
  function gunHtml(p) {
    const S = sel();
    let h = '<div class="col"><div class="table" id="ctable"><canvas id="ccv"></canvas><div class="pop" id="cpop"></div></div>';
    if (onBlade) {
      const W = bladeW(), tier = p.meleeTier || 0, need = p.honeNeed(), k = p.meleeK || 0, maxed = tier >= HONE_MAX;
      h += `<div class="gname" style="--c:${RARITY_HEX[W.rarity] || '#fff'}">${esc(W.name)}<small>${tier ? 'honed +' + tier : 'not honed'}</small></div>`;
      h += `<div class="evo"><div class="eb"><i style="width:${maxed ? 100 : Math.min(100, (k / need) * 100)}%"></i></div><span>${maxed ? 'As sharp as it gets.' : `${Math.max(0, Math.ceil(need - k))} blade kills to the next hone`}</span></div>`;
      h += '<div class="suits">Parts work on a blade too: each does what it would do to an edge.</div>';
      return h + '</div>';
    }
    const W = DATA.weapons[S.def], maxed = S.mods.length >= 4, need = p.evoNeed(S), k = S.evoK || 0, sg = sigOf(W), fav = favOf(sg);
    h += `<div class="gname" style="--c:${RARITY_HEX[W.rarity] || '#fff'}">${esc(W.name)}<small>${esc(W.rarity)} ${esc((W.cls || '').toLowerCase())}  -  evolve ${S.tier ? ROMAN[S.tier] : '0'} of IV</small></div>`;
    h += `<div class="evo"><div class="eb"><i style="width:${maxed ? 100 : Math.min(100, (k / need) * 100)}%"></i></div><span>${maxed ? 'Fully evolved.' : `${Math.max(0, Math.ceil(need - k))} kills to evolve ${ROMAN[S.tier + 1]}: one more part slot, and an element to choose`}</span></div>`;
    if (sg) h += `<div class="suits"><b>${esc(sg.name)}.</b> ${esc(sg.short || sg.text || '')}${fav.length ? `<br>Suits: ${fav.map((f) => (f.startsWith('el:') ? ELEM[f.slice(3)] && ELEM[f.slice(3)].name : FAM[f] && FAM[f].name)).filter(Boolean).map((n) => `<b>${esc(n)}</b>`).join(', ')}` : ''}</div>`;
    h += ascHtml(S);
    return h + '</div>';
  }
  function slotsHtml(p) {
    const S = sel(), L = p.partsOf(S), X = p.xpOf(S), Q = p.packsOf(S), cap = p.partSlots(S), most = onBlade ? 5 : 8, t = onBlade ? 0 : Math.min(4, S.mods.length);
    let h = `<h2>PARTS <i>${L.length + Q.length} of ${cap} slots</i></h2><div class="slots${onBlade ? ' b' : ''}" id="cslots">`;
    for (let i = 0; i < most; i++) {
      if (i < L.length) {
        const u = L[i], F = famOf(u), r = rankOf(u);
        h += `<div class="slot fill${press && r < MAX_LV ? ' dim' : ''}${pressSel.includes(u) ? ' sel' : ''}" data-su="${u}" style="--c:${F.hex}">${gly(u)}<b>${esc(F.name)}</b>${rk(r)}${xpBar(r, X[i] || 0)}</div>`;
      } else if (i < L.length + Q.length) {
        const k = i - L.length, [a, b] = Q[k];
        h += `<div class="slot fill pack" data-pk="${k}" style="--c:${U(a).hex};--d:${U(b).hex}"><div class="pg">${gly(a)}${gly(b)}</div><b>${esc(famOf(a).name)}</b><b class="b2">${esc(famOf(b).name)}</b><small class="pv">V + V</small></div>`;
      } else if (i < cap) h += '<div class="slot"><small>EMPTY</small></div>';
      else { const j = i - cap; h += `<div class="slot lock"><small>${onBlade ? `HONE +${2 * (i - 2)}` : j < 4 - t ? `EVOLVE ${ROMAN[t + 1 + j]}` : 'CROWNED'}</small></div>`; }
    }
    h += '</div>';
    if (!onBlade) {
      const E = p.elemsOf(S), keys = ELEMS.map((x) => x.key).filter((k) => E[k]);
      h += `<div class="elrow"><h3>ELEMENTS${keys.length ? '' : '<i>none yet: each evolve lets you choose one</i>'}</h3>${keys.map((k) => `<div class="elc" data-el="${k}" style="--c:${ELEM[k].hex}">${elGly(k)}<b>${ELEM[k].name}</b>${rk(E[k], 3)}</div>`).join('')}</div>`;
      if (keys.length) {
        const C = comboFor(S.tunes, machine), cu = C.combo;
        if (cu >= 0) { const Y = U(cu); h += `<div class="combo on" style="--c:${Y.hex}">${gly(cu)}<div><b>${Y.trio ? 'TRIO' : 'DUO'}:  ${esc(Y.name.toUpperCase())}</b>${esc(Y.desc)}</div></div>`; }
        else h += `<div class="combo" style="--c:#b9ad98"><div class="els">${ELEMS.map((x) => `<i class="${C.el[x.key] ? 'on' : ''}" style="--c:${x.hex}" title="${x.name}"></i>`).join('')}</div><div>${esc(C.why)}</div></div>`;
      }
      const offer = p.tuneOffer(S);
      if (offer && offer.length) h += `<div class="tune"><h3>CHOOSE AN ELEMENT<i>${S.tunePend > 1 ? `${S.tunePend} to choose` : 'for this evolve'}</i></h3><div class="tc">${offer.map((o) => { const Y = ELEM[o.key]; return `<div class="tcard" data-tune="${o.key}" style="--c:${Y.hex}">${elGly(o.key)}<div><b>${Y.name} ${RANK_NAME[o.to]}${o.fav ? '<em>SUITS THIS GUN</em>' : ''}</b><span>${esc(Y.lvs[o.to - 1][2])}</span></div></div>`; }).join('')}</div></div>`;
    }
    return h + `<div class="stats" id="cstats">${statsHtml(false)}</div>`;
  }
  const helpHtml = () => `<div class="help"><h2>HOW PARTS WORK</h2>
        <p><b>Levels.</b> Each part does one thing, and does more of it as it levels, from I to V. It levels from the kills of the gun it is on (an elite counts 3, a boss 10).</p>
        <p><b>Rarity.</b> A rarer part starts higher: Common at I, Uncommon at II, Rare at III, Epic at IV.</p>
        <p><b>One of each.</b> A gun takes one of each kind. A better one you pick up takes the old one's place, and the old one goes to your bag.</p>
        <p><b>Slots.</b> Three on a gun, and one more each time it evolves.</p>
        <p><b>Elements.</b> Each time a gun evolves, choose an element for it here: a new one, or a step up for one it has. Its hits then have a small chance to set it off. Primer raises that chance.</p>
        <p><b>Combos.</b> Two elements on one gun wake a duo, with Compressor: Fusion. Three wake a trio, with the Crucible.</p>${machine('compressor') ? `
        <p><b>Compressor.</b> Presses two parts at V on a gun into one slot.</p>` : ''}</div>`;
  // what an element does at each level, with the one this gun has (or would step up to) lit
  function elemInsp(p, key) {
    const E = ELEM[key], have = p.elemsOf(sel())[key] || 0, to = hover.where === 'tune' ? have + 1 : 0;
    let h = `<div class="insp" style="--c:${E.hex}"><div class="grp">Element</div><h3>${E.name}${have ? ' ' + RANK_NAME[have] : ''}</h3><div class="short">${esc(E.short)}.</div>`;
    E.lvs.forEach((L, k) => { h += `<div class="rl${k + 1 === have ? ' cur' : ''}${to && k + 1 === to ? ' nx' : ''}"><b>${RANK_NAME[k + 1]}</b><span>${esc(L[2])}</span></div>`; });
    if (to) h += `<div class="what" style="--w:#9affc0">Click: ${have ? `steps ${E.name} up to ${RANK_NAME[to]}` : `gives this gun ${E.name}`}. It stays on the gun for this run.</div>`;
    h += '<div class="note">Primer, a common part, adds to the chance. Two elements on one gun wake a duo (Compressor: Fusion), three a trio (the Crucible).</div>';
    return h + '</div>';
  }
  // the right-hand panel: what the hovered part does at each level, and what clicking it would do
  function inspHtml(p) {
    if (helpOpen || !hover) return helpHtml();
    if (hover.where === 'el' || hover.where === 'tune') return elemInsp(p, hover.key);
    const S = sel();
    if (hover.where === 'pack') {
      const P2 = p.packsOf(S)[hover.k]; if (!P2) return helpHtml();
      let h = '<div class="insp" style="--c:#e9dfc8"><div class="grp">Pressed pair</div><h3>TWO PARTS, ONE SLOT</h3>';
      for (const u of P2) h += `<div class="rl cur" style="--c:${U(u).hex}"><b>V</b><span><b style="color:${U(u).hex}">${esc(famOf(u).name)}</b>  ${esc(U(u).desc)}</span></div>`;
      return h + '<div class="what" style="--w:#ffcd5a">Click: takes the pair off into your bag, as two parts at V.</div></div>';
    }
    const u = hover.u, F = famOf(u); if (!F) return '';
    const r = rankOf(u), plan = hover.where === 'bag' ? fitPlan(u) : null;
    let h = `<div class="insp" style="--c:${F.hex}"><div class="grp">${GROUPS[F.group].name}</div><h3>${esc(F.name)} ${RANK_NAME[r]}</h3><div class="short">${esc(F.short)}.</div>`;
    F.ranks.forEach((Rk, k) => { const text = onBlade ? BLADE[`${F.name} ${RANK_NAME[k + 1]}`][1] : Rk.text; h += `<div class="rl${k + 1 === r ? ' cur' : ''}"><b>${RANK_NAME[k + 1]}</b><span>${esc(text)}</span></div>`; });
    const on = onBlade ? 'the blade' : 'this gun';
    if (hover.where === 'slot') { const x = p.xpOf(S)[p.partsOf(S).indexOf(u)] || 0; h += `<div class="note">${r >= MAX_LV ? `At V: as strong as it gets.${!onBlade && machine('compressor') ? ' The Compressor can press two parts at V into one slot.' : ''}` : `${Math.max(1, LV_XP[r] - x)} more kills with ${on} to ${RANK_NAME[r + 1]}. An elite counts 3, a boss 10.`}</div>`; }
    if (hover.where === 'bag') { const n = p.coreInv[u] || 0, x = p.bagXpOf(u); h += `<div class="note">${r >= MAX_LV ? 'At V.' : `It only levels on a gun or the blade: ${Math.max(1, LV_XP[r] - x)} more kills to ${RANK_NAME[r + 1]}.`}${n > 1 ? `  You have ${n}.` : ''}</div>`; }
    if (plan) h += plan.ok ? `<div class="what" style="--w:#9affc0">${plan.k >= 0 ? `Click: takes the place of the ${esc(U(plan.old).name)} on ${on}, which goes to your bag.` : `Click: fits it to ${on}.`}</div>` : `<div class="what" style="--w:#ff9a8a">${esc(plan.why)}</div>`;
    if (hover.where === 'slot') h += press ? `<div class="what" style="--w:${r >= MAX_LV ? '#9affc0' : '#ff9a8a'}">${r >= MAX_LV ? 'Click to choose it. Two parts at V press into one slot.' : 'Only parts at V can be pressed.'}</div>` : '<div class="what" style="--w:#ffcd5a">Click: takes it off into your bag. It keeps its level.</div>';
    if (F.need === 'el') h += '<div class="note">Only does anything on a gun that has an element. Guns get elements when they evolve.</div>';
    return h + '</div>';
  }
  function bagHtml(p) {
    const L = bagList(), used = p.fortuneUsed || {};
    const modes = [['fit', 'FIT', '#ffcd5a']].concat(machine('recycler') ? [['scrap', 'SCRAP', '#9affc0']] : [], machine('fortune') ? [['reroll', 'REROLL', '#c9a0ff'], ['trade', 'TRADE 2 UP', '#c9a0ff']] : []);
    if (!modes.some((m) => m[0] === mode)) mode = 'fit';
    trade = trade.filter((u) => L.includes(u));
    let h = `<div class="bagbar" id="cbag"><h2>YOUR BAG<i>${L.length ? `${L.length} part${L.length > 1 ? 's' : ''}` : 'empty'}</i></h2><div class="bag">`;
    if (!L.length) h += '<div class="empty">Nothing waiting. Parts you pick up fit themselves when they can; the rest wait here.</div>';
    for (const u of L) {
      const F = famOf(u), r = rankOf(u), n = p.coreInv[u] || 0, m = press ? 'fit' : mode;
      const fp = m === 'fit' ? fitPlan(u) : null;   // in fit mode: dim what has nowhere to go, or would only replace a part as high or higher
      const dim = (m === 'reroll' && used[F.key]) || (m === 'trade' && (r >= MAX_LV || (trade.length && !trade.includes(u) && rankOf(trade[0]) !== r))) || (fp && (!fp.ok || (fp.k >= 0 && rankOf(fp.old) >= r)));
      h += `<div class="bt${dim ? ' dim' : ''}${trade.includes(u) ? ' sel' : ''}" data-bu="${u}" style="--c:${F.hex}">${gly(u)}<b>${esc(F.name.toUpperCase())}</b>${rk(r)}${n > 1 ? `<span class="n">x${n}</span>` : ''}${m === 'scrap' ? `<span class="up">+${p.scrapOf(u)}</span>` : m === 'trade' && trade.filter((x) => x === u).length > 1 ? '<span class="up">x2</span>' : ''}</div>`;
    }
    h += '</div><div class="acts">';
    if (!press) h += `<div class="modes">${modes.map(([k, n, c]) => `<span class="${mode === k ? 'on' : ''}" data-mode="${k}" style="--m:${c}">${n}</span>`).join('')}</div>`;
    h += `<div style="display:flex;gap:6px;justify-content:flex-end">${!press && machine('recycler') ? `<button class="hbtn ghost" id="cmake" style="color:#9affc0;border-color:rgba(154,255,192,.55)">MAKE A PART  ${p.makeCost()}</button>` : ''}${mode === 'trade' ? `<button class="hbtn" id="ctrade" ${trade.length === 2 ? '' : 'disabled style="opacity:.4"'}>TRADE</button>` : ''}<button class="hbtn" id="cfitall" ${L.length ? '' : 'disabled style="opacity:.4"'}>FIT ALL  [F]</button></div>`;
    h += `<div class="msg" style="--mc:${msgCol || '#d8cdb8'}">${esc(msg)}</div></div></div>`;
    return h;
  }
  function makeHtml(p) {
    let h = `<div class="make"><h2>MAKE A PART <i>${p.makeCost()} scrap each, at level I. You have ${p.scrap || 0}.</i><button class="hbtn ghost" id="cmakex">CLOSE</button></h2><div class="mg">`;
    GROUPS.forEach((G, g) => {
      const L = FAMILIES.filter((F) => F.group === g && !Meta.upgradeLocked(F.lock || F.name)); if (!L.length) return;
      h += `<h4>${G.name.toUpperCase()}</h4>`;
      for (const F of L) h += `<div class="mc" data-mk="${F.key}" style="--c:${F.hex}">${gly(famIndex(F.key, 1))}<div><b>${esc(F.name)}</b><span>${esc(F.ranks[0].text)}</span></div></div>`;
    });
    return h + '</div></div>';
  }

  // ---- drawing it all
  function render(flash) {
    const p = P();
    if (!onBlade && p.slot.def < 0) { const G = gunTabs(); if (G.length) p.switchTo(G[0]); else onBlade = true; }
    let h = '<div class="cw">' + headHtml(p) + tabsHtml(p) + '<div class="cb">' + gunHtml(p) + `<div class="col" id="cmid">${slotsHtml(p)}</div>` + `<div class="col" id="cinsp">${inspHtml(p)}</div>` + '</div>' + bagHtml(p) + '</div>';
    if (makeOpen) h += makeHtml(p);
    el.innerHTML = h;
    const pv = H.preview(); R = pv && pv.R; cv = pv ? pv.canvas : null;
    if (cv) { cv.id = 'ccv'; cv.style.cssText = ''; el.querySelector('#ccv').replaceWith(cv); cv.onpointerdown = (e) => { drag = { kind: 'spin', x: e.clientX }; try { cv.setPointerCapture(e.pointerId); } catch (err) { /* fine */ } }; }
    ensureScene(); rebuildModel(false);
    if (flash) { const s = el.querySelector('#cstats'); if (s) s.innerHTML = statsHtml(true); setTimeout(() => el.querySelectorAll('.row b').forEach((b) => b.classList.remove('up', 'down')), 60); }
    wire();
  }
  function refreshSide() { const p = P(), a = el.querySelector('#cinsp'); if (a) a.innerHTML = inspHtml(p); const s = el.querySelector('#cstats'); if (s) { const keep = lastSheet; s.innerHTML = statsHtml(false); lastSheet = keep; } }
  function pop(col) { const q = el.querySelector('#cpop'); if (!q) return; q.style.setProperty('--c', col); q.classList.remove('go'); void q.offsetWidth; q.classList.add('go'); }
  function shake(u) { const b = el.querySelector(`.bt[data-bu="${u}"]`); if (b) { b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); } }
  function wire() {
    const p = P();
    el.querySelector('#cclose').onclick = close;
    el.querySelector('#chelp').onclick = () => { helpOpen = !helpOpen; hover = null; H.audio.play('S_UIMove', 0.5); render(false); };
    el.querySelectorAll('.tab').forEach((tb) => { tb.onclick = () => pickTab(tb.dataset.i); });
    el.querySelectorAll('.ap').forEach((b) => { b.onclick = () => { if (onBlade) return; Meta.setAscPick(DATA.weapons[p.slot.def].name, b.dataset.k, b.dataset.v); p.recompute(); H.audio.play('S_Fit', 0.7); bump = 0.6; pop('#ff8cff'); render(true); }; });
    el.querySelectorAll('[data-tune]').forEach((c) => { const key = c.dataset.tune; c.onclick = () => { const E = ELEM[key]; if (p.tune(p.slot, key)) { say(`${E.name} ${RANK_NAME[p.elemsOf(p.slot)[key]]} on ${DATA.weapons[p.slot.def].name}.`, E.hex); bump = 1; hover = null; render(true); pop(E.hex); } }; c.onpointerenter = () => { hover = { key, where: 'tune' }; helpOpen = false; refreshSide(); }; c.onpointerleave = () => { hover = null; refreshSide(); }; });
    el.querySelectorAll('[data-el]').forEach((c) => { const key = c.dataset.el; c.onpointerenter = () => { hover = { key, where: 'el' }; helpOpen = false; refreshSide(); }; c.onpointerleave = () => { hover = null; refreshSide(); }; });
    el.querySelectorAll('[data-pk]').forEach((c) => { const k = +c.dataset.pk; c.onclick = () => clickPack(k); c.onpointerenter = () => { hover = { k, where: 'pack' }; helpOpen = false; refreshSide(); }; c.onpointerleave = () => { hover = null; refreshSide(); }; });
    el.querySelectorAll('[data-mode]').forEach((m) => { m.onclick = () => { mode = m.dataset.mode; trade = []; say(mode === 'scrap' ? 'Click a part in your bag to break it down for scrap.' : mode === 'reroll' ? 'Click a part in your bag to reroll it into another kind at the same level. Once a room each.' : mode === 'trade' ? 'Pick two parts at the same level, then TRADE: you get one random part a level higher.' : ''); H.audio.play('S_UIMove', 0.5); render(false); }; });
    { const b = el.querySelector('#cfitall'); if (b) b.onclick = fitAll; }
    { const b = el.querySelector('#cmake'); if (b) b.onclick = () => { makeOpen = true; H.audio.play('S_UIMove', 0.6); render(false); }; }
    { const b = el.querySelector('#cmakex'); if (b) b.onclick = () => { makeOpen = false; H.audio.play('S_UIMove', 0.5); render(false); }; }
    el.querySelectorAll('[data-mk]').forEach((c) => { c.onclick = () => { const W = p.makePart(c.dataset.mk); if (!W) { say('Not enough scrap.', '#ff9a8a'); H.audio.play('S_Deny', 0.6); render(false); return; } makeOpen = false; const F = FAM[c.dataset.mk]; say(`Made ${F.name} ${RANK_NAME[W.to]}: ${W.how === 'bag' ? 'it is in your bag' : 'it is fitted'}.`, F.hex); bump = 0.5; render(true); pop(F.hex); }; });
    { const b = el.querySelector('#ctrade'); if (b) b.onclick = () => { if (trade.length !== 2) return; const v = p.fortuneTrade(trade[0], trade[1]); trade = []; if (v < 0) { H.audio.play('S_Deny', 0.6); say('Those two cannot be traded.', '#ff9a8a'); } else { say(`Traded up: ${U(v).name}.`, U(v).hex); pop(U(v).hex); } render(true); }; }
    el.querySelectorAll('[data-bu]').forEach((c) => {
      const u = +c.dataset.bu;
      c.onpointerdown = (e) => startDrag(e, { kind: 'bag', u });
      c.onpointerenter = () => { if (!drag) { hover = { u, where: 'bag' }; helpOpen = false; refreshSide(); } };
      c.onpointerleave = () => { if (!drag) { hover = null; refreshSide(); } };
    });
    el.querySelectorAll('[data-su]').forEach((c) => {
      const u = +c.dataset.su;
      c.onpointerdown = (e) => startDrag(e, { kind: 'slot', u });
      c.onpointerenter = () => { if (!drag) { hover = { u, where: 'slot' }; helpOpen = false; refreshSide(); } };
      c.onpointerleave = () => { if (!drag) { hover = null; refreshSide(); } };
    });
  }
  function pickTab(i) {
    const p = P(); pressSel = [];
    if (i === 'blade') { if (!onBlade) { onBlade = true; lastSheet = null; modelKey = ''; H.audio.play('S_Switch', 0.6); render(false); } return; }
    i = +i; if (!(i >= 0) || p.weapons[i].def < 0) return;
    if (i !== p.active || onBlade || p.wield) { onBlade = false; if (i !== p.active || p.wield) p.switchTo(i); lastSheet = null; modelKey = ''; H.audio.play('S_Switch', 0.6); render(false); }
  }

  // ---- what a click does
  function clickBag(u) {
    const p = P(), F = famOf(u); if (!F) return;
    const m = press ? 'fit' : mode;
    if (m === 'scrap') { const got = p.scrapPart(u, 1); if (got) { say(`+${got} scrap from ${F.name} ${RANK_NAME[rankOf(u)]}.`, '#9affc0'); H.audio.play('S_Unfit', 0.8, 0.7); hover = null; } render(false); return; }
    if (m === 'reroll') { const v = p.fortuneReroll(u); if (v < 0) { deny(u); say('Each kind can be rerolled once a room.', '#ff9a8a'); return; } say(`${F.name} became ${U(v).name}.`, U(v).hex); hover = { u: v, where: 'bag' }; render(true); return; }
    if (m === 'trade') {
      const n = trade.filter((x) => x === u).length;
      if (n && (n >= (p.coreInv[u] || 0) || trade.length >= 2)) trade.splice(trade.lastIndexOf(u), 1);   // picked already: a click puts it back
      else if (rankOf(u) < MAX_LV && (!trade.length || rankOf(trade[0]) === rankOf(u))) trade = trade.concat([u]).slice(-2);
      else { deny(u); return; }
      H.audio.play('S_UIMove', 0.5, 1.2); render(false); return;
    }
    const S = sel(), plan = fitPlan(u, S);
    if (!plan.ok) { deny(u); say(plan.why, '#ff9a8a'); return; }
    if (p.fitCore(S, u)) { say(plan.k >= 0 ? `${U(u).name} fitted. The ${U(plan.old).name} went to your bag.` : `${U(u).name} fitted.`, F.hex); bump = 1; H.audio.play('S_Fit', 0.9); hover = null; render(true); pop(F.hex); }
  }
  function clickSlot(u) {
    const p = P(), S = sel(), F = famOf(u); if (!F) return;
    if (press) {
      if (S.blade) { deny(); say('The Compressor works on guns.', '#ff9a8a'); return; }
      if (rankOf(u) < MAX_LV) { deny(); say('Only parts at V can be pressed.', '#ff9a8a'); return; }
      const k = pressSel.indexOf(u); if (k >= 0) { pressSel.splice(k, 1); render(false); return; }
      pressSel.push(u); if (pressSel.length < 2) { say(`${F.name} chosen. Pick one more part at V.`, F.hex); H.audio.play('S_UIMove', 0.5, 1.2); render(false); return; }
      const [a, b] = pressSel; pressSel = [];
      if (p.pack(S, a, b)) { say(`${famOf(a).name} and ${famOf(b).name} pressed into one slot.`, '#9affc0'); bump = 1; H.audio.play('S_Fit', 0.9, 0.8); hover = null; render(true); pop('#9affc0'); }
      else { deny(); render(false); }
      return;
    }
    if (p.pullCore(S, u)) { say(`${F.name} ${RANK_NAME[rankOf(u)]} went back to your bag.`, '#ffcd5a'); H.audio.play('S_Unfit', 0.8); bump = 0.5; hover = null; render(true); }
  }
  function clickPack(k) {
    const p = P(), S = sel(), Q = p.packsOf(S)[k]; if (!Q) return;
    if (p.unpack(S, k)) { say(`${famOf(Q[0]).name} and ${famOf(Q[1]).name} went back to your bag, at V.`, '#ffcd5a'); H.audio.play('S_Unfit', 0.8); bump = 0.5; hover = null; pressSel = []; render(true); }
  }
  // F: everything in the bag goes where it does the most good: onto the gun on the table (in place of a lower one of the
  // same kind, or into a free slot), then your other guns, then the blade. What fits nowhere stays.
  function fitAll() {
    const p = P(); let n = 0;
    const homes = () => { const L = p.partGuns().filter((S) => S !== p.slot || onBlade); return (onBlade ? [{ blade: true }] : [p.slot]).concat(L, onBlade ? [] : [{ blade: true }]); };
    for (const u of bagList().sort((a, b) => rankOf(b) - rankOf(a))) {
      const F = famOf(u);
      for (let left = p.coreInv[u] || 0; left > 0; left--) {
        let done = false;
        for (const S of homes()) {
          const k = p.famOn(S, F.key);
          if (k >= 0) { if (rankOf(p.partsOf(S)[k]) < rankOf(u) && p.fitCore(S, u)) { done = true; break; } continue; }
          if (!p.hasFam(S, F.key) && p.usedSlots(S) < p.partSlots(S) && p.fitCore(S, u)) { done = true; break; }
        }
        if (!done) break; n++;
      }
    }
    if (n) { say(`${n} part${n > 1 ? 's' : ''} fitted.`, '#9affc0'); bump = 1; H.audio.play('S_Fit', 0.9); render(true); pop('#9affc0'); } else { deny(); say(bagList().length ? 'Nothing in your bag beats what your guns carry, and there are no free slots.' : 'Your bag is empty.', '#ff9a8a'); }
  }

  // ---- dragging: from the bag onto the gun to fit it, from the gun onto the bag to take it off
  function startDrag(e, d) {
    if (e.button !== undefined && e.button !== 0) return;
    e.preventDefault(); drag = Object.assign(d, { x0: e.clientX, y0: e.clientY, moved: false });
  }
  const over = (e, sel0) => { const n = el.querySelector(sel0); if (!n) return false; const r = n.getBoundingClientRect(); return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom; };
  addEventListener('pointermove', (e) => {
    if (!open || !drag) return;
    if (drag.kind === 'spin') { const dx = e.clientX - drag.x; spin += dx * 0.012; spinV = dx * 0.5; drag.x = e.clientX; return; }
    if (!drag.moved && Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) > 7) {
      drag.moved = true; ghost = document.createElement('div'); ghost.id = 'cghost'; ghost.style.setProperty('--c', U(drag.u).hex); ghost.innerHTML = coreSvg(U(drag.u)); document.body.appendChild(ghost);
      H.audio.play('S_UIMove', 0.5, 1.2);
    }
    if (ghost) { ghost.style.left = e.clientX + 'px'; ghost.style.top = e.clientY + 'px'; }
    const onGun = drag.kind === 'bag' && (over(e, '#cslots') || over(e, '#ctable')), onBag = drag.kind === 'slot' && over(e, '#cbag');
    const a = el.querySelector('#cslots'), b = el.querySelector('#ctable'), c = el.querySelector('#cbag');
    if (a) a.classList.toggle('over', onGun); if (b) b.classList.toggle('over', onGun); if (c) c.classList.toggle('over', onBag);
  });
  addEventListener('pointerup', (e) => {
    if (!open || !drag) return; const d = drag; drag = null;
    if (d.kind === 'spin') return;
    if (ghost) { ghost.remove(); ghost = null; }
    if (!d.moved) { if (d.kind === 'bag') clickBag(d.u); else clickSlot(d.u); return; }
    if (d.kind === 'bag' && (over(e, '#cslots') || over(e, '#ctable'))) { const m = mode; mode = 'fit'; clickBag(d.u); mode = m; return; }
    if (d.kind === 'slot' && over(e, '#cbag')) { const pr = press; press = false; clickSlot(d.u); press = pr; return; }
    render(false);
  });
  addEventListener('keydown', (e) => {
    if (!open) return; e.stopImmediatePropagation();
    if (e.code === 'KeyE' || e.code === 'Escape' || e.code === 'Tab') { e.preventDefault(); if (makeOpen) { makeOpen = false; render(false); } else close(); return; }
    if (e.code === 'KeyF') { e.preventDefault(); fitAll(); return; }
    const m = /^Digit([1-9])$/.exec(e.code);
    if (m) { const G = gunTabs(), k = +m[1] - 1; if (k < G.length) pickTab(G[k]); else if (k === G.length) pickTab('blade'); }
  }, true);
  addEventListener('keyup', (e) => { if (open) e.stopImmediatePropagation(); }, true);

  function show(blade, how) {
    if (open || !H.game() || !H.game().descent) return; open = true;
    const p0 = P(); if (p0.turretCores && p0.turretCores.length) { for (const u of p0.turretCores) p0.bagPut(u); p0.turretCores = []; }   // the turret takes no parts
    press = how === 'press'; onBlade = !!blade && !press; mode = 'fit'; hover = null; msg = ''; trade = []; pressSel = []; makeOpen = false; helpOpen = false; lastSheet = null; modelKey = ''; drag = null; p0.coreNew = 0;
    if (press) { const k = gunTabs().find((i) => p0.packable(p0.weapons[i]).length >= 2); if (k !== undefined) { if (k !== p0.active || p0.wield) p0.switchTo(k); say('This gun has two parts at V: pick them to press them into one slot.', '#9affc0'); } else say('No gun has two parts at V yet. Parts level from the kills of the gun they are on.', '#ffcd5a'); }
    else if (!onBlade && p0.slot.tunePend > 0) say('This gun has an element to choose.', '#ff8cff');
    else { const k = gunTabs().find((i) => p0.weapons[i].tunePend > 0); if (k !== undefined && !onBlade) { p0.switchTo(k); say('This gun has an element to choose.', '#ff8cff'); } }
    H.entered(); el.style.display = 'block'; render(false);
  }
  function close() { if (!open) return; open = false; if (ghost) { ghost.remove(); ghost = null; } drag = null; el.style.display = 'none'; H.left(); }
  return { show, close, tick, isOpen: () => open, refresh: () => { if (open) render(false); } };
}
