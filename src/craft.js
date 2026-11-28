// The Descent's workbench (and the Compressor). Your guns are tabs along the top; the one on the table shows its part
// slots, what its elements wake, the tune-up waiting for it, and its numbers. The parts in your bag run along the
// bottom. Click a part in the bag and it goes onto the gun on the table (ranking up the same family there, or into a
// free slot); click a part on the gun and it comes off into the bag. Dragging works too. Hover anything and the panel
// on the right says what it does at each rank. F fits everything, number keys pick the gun, E or Esc closes.
import * as THREE from 'three';
import { DATA, RARITY_HEX } from './data.js';
import { coreSvg, BLADE, famOf, rankOf, famIndex, FAMILIES, FAM, GROUPS, RANK_NAME, comboFor, EL_FAM, TUNES, favOf } from './cores.js';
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
#craft .slots { display:grid; grid-template-columns:repeat(6, 1fr); gap:8px; border-radius:6px; padding:2px; }
#craft .slot { position:relative; aspect-ratio:1/1.12; border:2px dashed rgba(255,255,255,.2); border-radius:8px; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:3px; background:rgba(0,0,0,.25); min-width:0; }
#craft .slot.fill { border:2px solid var(--c); background:linear-gradient(180deg, rgba(255,255,255,.09), rgba(255,255,255,.02)); cursor:pointer; }
#craft .slot.fill:hover { background:rgba(255,255,255,.14); }
#craft .slot.lock { border-style:solid; border-color:rgba(255,255,255,.06); background:rgba(0,0,0,.18); }
#craft .slot small { font:600 14px "Barlow Condensed"; color:#7a705f; text-align:center; line-height:1.05; padding:0 3px; }
#craft .slot b { font:400 17px "Big Shoulders Display"; letter-spacing:.5px; color:var(--c); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:94%; }
#craft .gly { width:46%; aspect-ratio:1; display:flex; align-items:center; justify-content:center; background:var(--c); clip-path:polygon(50% 0,100% 25%,100% 75%,50% 100%,0 75%,0 25%); }
#craft .gly svg, #cghost svg { width:60%; height:60%; display:block; }
#craft .rk { display:flex; gap:3px; } #craft .rk i { width:9px; height:9px; border-radius:50%; background:var(--c); } #craft .rk i.e { background:transparent; box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.28); }
#craft .up { position:absolute; top:-9px; right:-7px; background:#9affc0; color:#0e1a12; font:700 13px "Barlow Condensed"; padding:1px 6px; border-radius:9px; box-shadow:0 2px 0 #000; white-space:nowrap; }
#craft .up.no { background:#5a5a50; color:#cfc6b4; }
#craft .combo { margin-top:10px; display:flex; gap:10px; align-items:center; padding:7px 10px; border-radius:7px; border:1px solid rgba(255,255,255,.12); background:rgba(0,0,0,.25); min-height:46px; font-size:16px; color:#a99e8b; line-height:1.2; }
#craft .combo.on { border-color:var(--c); background:linear-gradient(90deg, rgba(255,255,255,.08), rgba(0,0,0,.2)); color:#e9dfc8; }
#craft .combo .gly { width:36px; flex:none; }
#craft .combo b { display:block; font:400 19px "Big Shoulders Display"; letter-spacing:1px; color:var(--c); }
#craft .combo .els { display:flex; gap:4px; flex:none; } #craft .combo .els i { width:14px; height:14px; border-radius:50%; background:var(--c); opacity:.35; } #craft .combo .els i.on { opacity:1; }
#craft .tune { margin-top:10px; padding:8px 10px 10px; border-radius:7px; border:1px solid rgba(255,140,255,.55); background:rgba(60,20,60,.35); }
#craft .tune h3 { margin:0 0 6px; font:400 19px "Big Shoulders Display"; letter-spacing:1px; color:#ff8cff; }
#craft .tune h3 i { font:600 15px "Barlow Condensed"; color:#c9a0c9; font-style:normal; letter-spacing:0; margin-left:6px; }
#craft .tune .tc { display:grid; grid-template-columns:repeat(3,1fr); gap:8px; }
#craft .tcard { display:flex; gap:8px; align-items:center; padding:6px 8px; border:1px solid rgba(255,255,255,.18); border-radius:6px; background:rgba(0,0,0,.3); cursor:pointer; }
#craft .tcard:hover { border-color:var(--c); background:rgba(255,255,255,.08); }
#craft .tcard .gly { width:32px; flex:none; } #craft .tcard b { display:block; font:400 17px "Big Shoulders Display"; color:var(--c); letter-spacing:.5px; } #craft .tcard span { font-size:15px; color:#d8cdb8; }
#craft .stats { margin-top:10px; overflow-y:auto; min-height:0; flex:1; }
#craft .row { display:grid; grid-template-columns:1fr auto; align-items:baseline; padding:2px 2px; border-bottom:1px solid rgba(255,255,255,0.07); font-size:17px; color:#c9bea9; }
#craft .row b { font:400 21px "Big Shoulders Display"; color:#f2e8d5; transition:color .5s; }
#craft .row.big b { font-size:26px; color:#ffcd5a; }
#craft .row b.up { color:#7dff8a; transition:none; } #craft .row b.down { color:#ff7a6a; transition:none; }
#craft .row u { text-decoration:none; font:700 16px "Barlow Condensed"; margin-left:7px; color:#7dff8a; } #craft .row u.neg { color:#ff7a6a; }
#craft .tunes-on { font-size:15px; color:#a99e8b; margin:6px 2px 0; line-height:1.3; }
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
#craft .bag { display:flex; gap:8px; flex-wrap:wrap; align-items:center; min-height:72px; }
#craft .bt { position:relative; width:72px; height:76px; border:2px solid var(--c); border-radius:8px; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:3px; cursor:pointer; background:rgba(255,255,255,.05); }
#craft .bt:hover { background:rgba(255,255,255,.13); transform:translateY(-2px); }
#craft .bt b { font:400 14px "Big Shoulders Display"; letter-spacing:.5px; color:var(--c); }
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
  let onBlade = false, press = false, mode = 'fit', hover = null, msg = '', msgCol = '', trade = [], makeOpen = false, helpOpen = false, lastSheet = null, drag = null, ghost = null;
  const P = () => H.game().player, U = (i) => DATA.upgrades[i];
  const esc = (s) => String(s).replace(/[<>&"]/g, '');
  const gly = (u) => `<div class="gly">${coreSvg(U(u))}</div>`;
  const glyT = (T) => `<div class="gly">${coreSvg({ name: T.name, hex: T.hex })}</div>`;
  const rk = (r) => `<div class="rk">${[1, 2, 3].map((k) => `<i class="${k <= r ? '' : 'e'}"></i>`).join('')}</div>`;
  const say = (text, col = '') => { msg = text; msgCol = col; const m = el.querySelector('.msg'); if (m) { m.textContent = text; m.style.setProperty('--mc', col || '#d8cdb8'); } };
  // what is on the table: a gun (the one in your hands) or the blade
  const sel = () => (onBlade ? { blade: true, def: -1, cores: P().bladeCores } : P().slot);
  const gunTabs = () => { const p = P(), out = []; for (let i = 0; i < p.maxSlots; i++) if (p.weapons[i].def >= 0) out.push(i); return out; };
  const bladeW = () => MELEE[P().meleeDef] || MELEE[0];
  const partText = (u, blade = onBlade) => (blade ? (BLADE[U(u).name] ? BLADE[U(u).name][1] : '') : U(u).desc);
  const bagList = () => { const p = P(); return p.bagParts().sort((a, b) => famOf(a).group - famOf(b).group || FAMILIES.indexOf(famOf(a)) - FAMILIES.indexOf(famOf(b))); };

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
  // where a part from the bag would go on what is on the table: { k (index on it, or -1), from, to, ok, why }
  function fitPlan(u, S = sel()) {
    const p = P(), F = famOf(u), L = p.partsOf(S); if (!F) return { ok: false, why: '' };
    const k = p.famOn(S, F.key);
    if (k >= 0) { const cur = rankOf(L[k]); return cur >= 3 ? { ok: false, k, why: `${F.name} is already at rank III here.` } : { ok: true, k, from: cur, to: Math.min(3, cur + rankOf(u)) }; }
    if (L.length >= p.partSlots(S)) return { ok: false, k: -1, why: S.blade ? 'No free slot on the blade. It gets another every second hone.' : 'No free slot on this gun. It gets another at evolve II and IV.' };
    return { ok: true, k: -1, from: 0, to: rankOf(u) };
  }
  // the numbers as they would be with this part fitted (or ranked up)
  function sheetWith(u) {
    const p = P(), S = sel(), plan = fitPlan(u, S); if (!plan.ok) return null;
    const L = p.partsOf(S), keep = L.slice(), F = famOf(u);
    if (plan.k >= 0) L[plan.k] = famIndex(F.key, plan.to); else L.push(u);
    p.recompute(); const sh = onBlade ? bladeSheet() : p.gunSheet();
    L.length = 0; for (const x of keep) L.push(x); p.recompute(); return sh;
  }
  function statsHtml(flash) {
    const p = P(), S = sel(), nx = hover && hover.where === 'bag' ? sheetWith(hover.u) : null;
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
    if (!onBlade && S.tunes && S.tunes.length) h += `<div class="tunes-on">Tune-ups: ${S.tunes.map((x) => `<b style="color:${U(x).hex}">${esc(U(x).name)}</b> ${esc(U(x).desc)}`).join(',  ')}</div>`;
    return h;
  }

  // ---- the panels
  function headHtml(p) {
    const n = bagList().length;
    const sub = press ? 'Click a part to raise it one rank for scrap: on a gun or in your bag.' : `<kbd>Click</kbd> a part in your bag to fit it to the gun on the table, or one on the gun to take it off. <kbd>F</kbd> fits everything${n ? '' : ' you pick up'}.`;
    return `<div class="ch"><h1>${press ? 'COMPRESSOR' : 'WORKBENCH'}</h1><div class="sub">${sub}</div><div class="scrap">${p.scrap || 0}<small>scrap</small></div><button class="hbtn ghost" id="chelp">${helpOpen ? 'HIDE HELP' : 'HOW PARTS WORK  ?'}</button><button class="hbtn" id="cclose">DONE  [E]</button></div>`;
  }
  function tabsHtml(p) {
    let h = '<div class="tabs">'; let n = 1;
    for (const i of gunTabs()) {
      const S = p.weapons[i], W = DATA.weapons[S.def], cap = p.partSlots(S), on = !onBlade && i === p.active;
      h += `<div class="tab${on ? ' on' : ''}" data-i="${i}" style="--c:${RARITY_HEX[W.rarity] || '#fff'}"><span class="k">${n++}</span><b>${esc(W.name.toUpperCase())}${S.tier ? '  ' + ROMAN[S.tier] : ''}</b><div class="pips">${Array.from({ length: cap }, (_, k) => (S.cores[k] !== undefined ? `<i style="--p:${U(S.cores[k]).hex}"></i>` : '<i class="e"></i>')).join('')}</div>${S.tunePend > 0 ? `<span class="badge">TUNE-UP</span>` : ''}</div>`;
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
    h += `<div class="evo"><div class="eb"><i style="width:${maxed ? 100 : Math.min(100, (k / need) * 100)}%"></i></div><span>${maxed ? 'Fully evolved.' : `${Math.max(0, Math.ceil(need - k))} kills to evolve ${ROMAN[S.tier + 1]}${S.tier + 1 === 2 || S.tier + 1 === 4 ? ': a new part slot and a tune-up' : ': a tune-up'}`}</span></div>`;
    if (sg) h += `<div class="suits"><b>${esc(sg.name)}.</b> ${esc(sg.short || sg.text || '')}${fav.length ? `<br>Suits: ${fav.map((f) => (f.startsWith('t:') ? (TUNES.find((T) => T.key === f.slice(2)) || {}).name : FAM[f] && FAM[f].name)).filter(Boolean).map((n) => `<b>${esc(n)}</b>`).join(', ')}` : ''}</div>`;
    h += ascHtml(S);
    return h + '</div>';
  }
  function slotsHtml(p) {
    const S = sel(), L = p.partsOf(S), cap = p.partSlots(S), most = onBlade ? 5 : 6;
    let h = `<h2>PARTS <i>${L.length} of ${cap} slots</i></h2><div class="slots" id="cslots">`;
    for (let i = 0; i < most; i++) {
      const u = L[i];
      if (u !== undefined) {
        const F = famOf(u), r = rankOf(u), cost = press ? p.rankCost(u) : 0;
        h += `<div class="slot fill" data-su="${u}" style="--c:${F.hex}">${gly(u)}<b>${esc(F.name)}</b>${rk(r)}${press ? `<span class="up${r >= 3 || (p.scrap || 0) < cost ? ' no' : ''}">${r >= 3 ? 'MAX' : `&#9650; ${cost}`}</span>` : ''}</div>`;
      } else if (i < cap) h += '<div class="slot"><small>EMPTY</small></div>';
      else h += `<div class="slot lock"><small>${onBlade ? `HONE +${2 * (i - 2)}` : i === 3 ? 'EVOLVE II' : i === 4 ? 'EVOLVE IV' : 'CROWNED'}</small></div>`;
    }
    h += '</div>';
    if (!onBlade) {
      const C = comboFor(S.cores, machine), cu = C.combo;
      if (cu >= 0) { const X = U(cu); h += `<div class="combo on" style="--c:${X.hex}">${gly(cu)}<div><b>${X.trio ? 'TRIO' : 'DUO'}:  ${esc(X.name.toUpperCase())}</b>${esc(X.desc)}</div></div>`; }
      else h += `<div class="combo" style="--c:#b9ad98"><div class="els">${['fire', 'ice', 'blood', 'shock'].map((e) => `<i class="${C.el[e] ? 'on' : ''}" style="--c:${FAM[EL_FAM[e]].hex}" title="${FAM[EL_FAM[e]].name}${C.el[e] ? ' ' + RANK_NAME[C.el[e]] : ''}"></i>`).join('')}</div><div>${esc(C.why || 'Elements on one gun wake combos: two at rank II make a duo, three a trio.')}</div></div>`;
      const offer = p.tuneOffer(S);
      if (offer) h += `<div class="tune"><h3>TUNE-UP<i>pick one${S.tunePend > 1 ? `  (${S.tunePend} waiting)` : ''}</i></h3><div class="tc">${offer.map((key) => { const T = TUNES.find((x) => x.key === key); return `<div class="tcard" data-tune="${key}" style="--c:${T.hex}">${glyT(T)}<div><b>${esc(T.name)}</b><span>${esc(T.desc)}</span></div></div>`; }).join('')}</div></div>`;
    }
    return h + `<div class="stats" id="cstats">${statsHtml(false)}</div>`;
  }
  // the right-hand panel: what the hovered part does at each rank, and what fitting it here would do
  function inspHtml(p) {
    if (helpOpen || !hover) {
      return `<div class="help"><h2>HOW PARTS WORK</h2>
        <p><b>Families.</b> Every part belongs to a family, like Fire or Pierce, and has a rank: I, II or III.</p>
        <p><b>Ranks.</b> A second part of a family ranks the first one up instead of taking a slot. I and I make II.</p>
        <p><b>Picking up.</b> A part you pick up fits itself: it ranks up the same family on one of your guns, or takes a free slot on the gun in your hands. If neither works, it waits in your bag.</p>
        <p><b>Combos.</b> Two elements (Fire, Frost, Blood, Shock) at rank II on one gun wake a duo, with Compressor: Fusion. Three wake a trio, with the Crucible.</p>
        <p><b>Tune-ups.</b> Each time a gun evolves, pick one of three tune-ups for it here.</p>
        <p><b>Slots.</b> Three on a gun, one more at evolve II and IV.</p></div>`;
    }
    const u = hover.u, X = U(u);
    if (X.kind === 'tune') return `<div class="insp" style="--c:${X.hex}"><div class="grp">Tune-up</div><h3>${esc(X.name)}</h3><div class="short">${esc(X.desc)}, on this gun for good.</div><div class="note">Picked once per evolve. A gun can take the same tune-up twice.</div></div>`;
    const F = famOf(u); if (!F) return '';
    const r = rankOf(u), plan = hover.where === 'bag' && !press ? fitPlan(u) : null, nxt = plan && plan.ok && plan.k >= 0 ? plan.to : 0;
    let h = `<div class="insp" style="--c:${F.hex}"><div class="grp">${GROUPS[F.group].name}</div><h3>${esc(F.name)} ${RANK_NAME[r]}</h3><div class="short">${esc(F.short)}.</div>`;
    F.ranks.forEach((Rk, k) => { const text = onBlade ? BLADE[`${F.name} ${RANK_NAME[k + 1]}`][1] : Rk.text; h += `<div class="rl${k + 1 === r ? ' cur' : ''}${nxt && k + 1 > r && k + 1 <= nxt ? ' nx' : ''}"><b>${RANK_NAME[k + 1]}</b><span>${esc(text)}</span></div>`; });
    if (plan) h += plan.ok ? `<div class="what" style="--w:#9affc0">${plan.k >= 0 ? `Click: ranks up ${esc(F.name)} on ${onBlade ? 'the blade' : 'this gun'} to ${RANK_NAME[plan.to]}.` : `Click: fits it to ${onBlade ? 'the blade' : 'this gun'}.`}</div>` : `<div class="what" style="--w:#ff9a8a">${esc(plan.why)}</div>`;
    if (hover.where === 'slot' && !press) h += '<div class="what" style="--w:#ffcd5a">Click: takes it off into your bag.</div>';
    if (press) h += `<div class="what" style="--w:#9affc0">${r >= 3 ? 'Already at rank III.' : `Click: ${F.name} ${RANK_NAME[r + 1]} for ${p.rankCost(u)} scrap.`}</div>`;
    if (F.el) h += `<div class="note">${F.name} at rank II counts toward combos: two elements wake a duo (Compressor: Fusion), three a trio (the Crucible).</div>`;
    if (F.need === 'el') h += '<div class="note">Only does anything on a gun that also carries an element.</div>';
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
      const F = famOf(u), r = rankOf(u);
      const dim = (mode === 'reroll' && used[F.key]) || (mode === 'trade' && trade.length === 1 && rankOf(trade[0]) !== r) || (mode === 'trade' && r >= 3) || (mode === 'fit' && !press && !fitPlan(u).ok);
      h += `<div class="bt${dim ? ' dim' : ''}${trade.includes(u) ? ' sel' : ''}" data-bu="${u}" style="--c:${F.hex}">${gly(u)}<b>${esc(F.name.toUpperCase())}</b>${rk(r)}${press ? `<span class="up${r >= 3 || (p.scrap || 0) < p.rankCost(u) ? ' no' : ''}">${r >= 3 ? 'MAX' : `&#9650; ${p.rankCost(u)}`}</span>` : mode === 'scrap' ? `<span class="up">+${p.scrapOf(u)}</span>` : ''}</div>`;
    }
    h += '</div><div class="acts">';
    if (!press) h += `<div class="modes">${modes.map(([k, n, c]) => `<span class="${mode === k ? 'on' : ''}" data-mode="${k}" style="--m:${c}">${n}</span>`).join('')}</div>`;
    h += `<div style="display:flex;gap:6px;justify-content:flex-end">${!press && machine('recycler') ? `<button class="hbtn ghost" id="cmake" style="color:#9affc0;border-color:rgba(154,255,192,.55)">MAKE A PART  ${p.makeCost()}</button>` : ''}${mode === 'trade' ? `<button class="hbtn" id="ctrade" ${trade.length === 2 ? '' : 'disabled style="opacity:.4"'}>TRADE</button>` : ''}<button class="hbtn" id="cfitall" ${L.length && !press ? '' : 'disabled style="opacity:.4"'}>FIT ALL  [F]</button></div>`;
    h += `<div class="msg" style="--mc:${msgCol || '#d8cdb8'}">${esc(msg)}</div></div></div>`;
    return h;
  }
  function makeHtml(p) {
    let h = `<div class="make"><h2>MAKE A PART <i>${p.makeCost()} scrap each, rank I. You have ${p.scrap || 0}.</i><button class="hbtn ghost" id="cmakex">CLOSE</button></h2><div class="mg">`;
    GROUPS.forEach((G, g) => {
      const L = FAMILIES.filter((F) => F.group === g && !Meta.upgradeLocked(F.name)); if (!L.length) return;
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
    el.querySelectorAll('[data-tune]').forEach((c) => { c.onclick = () => { if (p.tune(p.slot, c.dataset.tune)) { const T = TUNES.find((x) => x.key === c.dataset.tune); say(`${T.name} tuned onto ${DATA.weapons[p.slot.def].name}.`, T.hex); bump = 1; render(true); pop(T.hex); } }; c.onpointerenter = () => { hover = { u: DATA.upgrades.findIndex((x) => x.tune === c.dataset.tune), where: 'tune' }; refreshSide(); }; c.onpointerleave = () => { hover = null; refreshSide(); }; });
    el.querySelectorAll('[data-mode]').forEach((m) => { m.onclick = () => { mode = m.dataset.mode; trade = []; say(mode === 'scrap' ? 'Click a part in your bag to break it down for scrap.' : mode === 'reroll' ? 'Click a part in your bag to reroll it into another family of the same rank. Once a room each.' : mode === 'trade' ? 'Pick two parts of the same rank, then TRADE: you get one random part of the next rank.' : ''); H.audio.play('S_UIMove', 0.5); render(false); }; });
    { const b = el.querySelector('#cfitall'); if (b) b.onclick = fitAll; }
    { const b = el.querySelector('#cmake'); if (b) b.onclick = () => { makeOpen = true; H.audio.play('S_UIMove', 0.6); render(false); }; }
    { const b = el.querySelector('#cmakex'); if (b) b.onclick = () => { makeOpen = false; H.audio.play('S_UIMove', 0.5); render(false); }; }
    el.querySelectorAll('[data-mk]').forEach((c) => { c.onclick = () => { const W = p.makePart(c.dataset.mk); if (!W) { say('Not enough scrap.', '#ff9a8a'); H.audio.play('S_Deny', 0.6); render(false); return; } makeOpen = false; const F = FAM[c.dataset.mk]; say(`Made ${F.name} ${RANK_NAME[W.to]}: ${W.how === 'bag' ? 'it is in your bag' : W.how === 'rank' ? 'it ranked up your ' + F.name : 'it is fitted'}.`, F.hex); bump = 0.5; render(true); pop(F.hex); }; });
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
    const p = P();
    if (i === 'blade') { if (!onBlade) { onBlade = true; lastSheet = null; modelKey = ''; H.audio.play('S_Switch', 0.6); render(false); } return; }
    i = +i; if (!(i >= 0) || p.weapons[i].def < 0) return;
    if (i !== p.active || onBlade || p.wield) { onBlade = false; if (i !== p.active || p.wield) p.switchTo(i); lastSheet = null; modelKey = ''; H.audio.play('S_Switch', 0.6); render(false); }
  }

  // ---- what a click does
  function clickBag(u) {
    const p = P(), F = famOf(u); if (!F) return;
    if (press) { const v = p.rankUp(null, u); if (v < 0) { shake(u); H.audio.play('S_Deny', 0.6); say(rankOf(u) >= 3 ? `${F.name} is already at rank III.` : 'Not enough scrap.', '#ff9a8a'); return; } say(`${F.name} ${RANK_NAME[rankOf(v)]} in your bag.`, F.hex); hover = { u: v, where: 'bag' }; render(true); return; }
    if (mode === 'scrap') { const got = p.scrapPart(u, 1); if (got) { say(`+${got} scrap from ${F.name} ${RANK_NAME[rankOf(u)]}.`, '#9affc0'); H.audio.play('S_Unfit', 0.8, 0.7); hover = null; } render(false); return; }
    if (mode === 'reroll') { const v = p.fortuneReroll(u); if (v < 0) { shake(u); H.audio.play('S_Deny', 0.6); say('Each family can be rerolled once a room.', '#ff9a8a'); return; } say(`${F.name} became ${U(v).name}.`, U(v).hex); hover = { u: v, where: 'bag' }; render(true); return; }
    if (mode === 'trade') { const k = trade.indexOf(u); if (k >= 0) trade.splice(k, 1); else if (rankOf(u) < 3 && (!trade.length || rankOf(trade[0]) === rankOf(u))) trade = trade.concat([u]).slice(-2); else { shake(u); H.audio.play('S_Deny', 0.6); return; } H.audio.play('S_UIMove', 0.5, 1.2); render(false); return; }
    const plan = fitPlan(u), S = sel();
    if (!plan.ok) { shake(u); H.audio.play('S_Deny', 0.6); say(plan.why, '#ff9a8a'); return; }
    if (p.fitCore(S, u)) { say(plan.k >= 0 ? `${F.name} ranked up to ${RANK_NAME[plan.to]}.` : `${F.name} ${RANK_NAME[rankOf(u)]} fitted.`, F.hex); bump = 1; H.audio.play('S_Fit', 0.9); hover = null; render(true); pop(F.hex); }
  }
  function clickSlot(u) {
    const p = P(), S = sel(), F = famOf(u); if (!F) return;
    if (press) { const v = p.rankUp(S, u); if (v < 0) { H.audio.play('S_Deny', 0.6); say(rankOf(u) >= 3 ? `${F.name} is already at rank III.` : 'Not enough scrap.', '#ff9a8a'); return; } say(`${F.name} ${RANK_NAME[rankOf(v)]}.`, F.hex); bump = 1; hover = { u: v, where: 'slot' }; render(true); pop(F.hex); return; }
    if (p.pullCore(S, u)) { say(`${F.name} ${RANK_NAME[rankOf(u)]} went back to your bag.`, '#ffcd5a'); H.audio.play('S_Unfit', 0.8); bump = 0.5; hover = null; render(true); }
  }
  // F: everything in the bag goes where it does the most good. A family you carry somewhere ranks up there; then free
  // slots on the gun on the table; then free slots on your other guns. What fits nowhere stays.
  function fitAll() {
    const p = P(); if (press) return; let n = 0;
    const homes = () => { const L = p.partGuns().filter((S) => S !== p.slot || onBlade); return (onBlade ? [{ blade: true }] : [p.slot]).concat(L, onBlade ? [] : [{ blade: true }]); };
    for (const u of bagList().sort((a, b) => rankOf(b) - rankOf(a))) {
      const F = famOf(u); let done = false;
      for (const S of homes()) { const k = p.famOn(S, F.key); if (k >= 0 && rankOf(p.partsOf(S)[k]) < 3 && p.fitCore(S, u)) { done = true; break; } }
      if (!done) for (const S of homes().slice(0, onBlade ? 1 : -1)) { if (p.famOn(S, F.key) < 0 && p.partsOf(S).length < p.partSlots(S) && p.fitCore(S, u)) { done = true; break; } }
      if (done) n++;
    }
    if (n) { say(`${n} part${n > 1 ? 's' : ''} fitted.`, '#9affc0'); bump = 1; H.audio.play('S_Fit', 0.9); render(true); pop('#9affc0'); } else { H.audio.play('S_Deny', 0.6); say(bagList().length ? 'No free slots for what is in your bag.' : 'Your bag is empty.', '#ff9a8a'); }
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
    press = how === 'press'; onBlade = !!blade && !press; mode = 'fit'; hover = null; msg = ''; trade = []; makeOpen = false; helpOpen = false; lastSheet = null; modelKey = ''; drag = null; p0.coreNew = 0;
    if (!onBlade && p0.slot.tunePend > 0) say('This gun has a tune-up to pick.', '#ff8cff');
    else { const k = gunTabs().find((i) => p0.weapons[i].tunePend > 0); if (k !== undefined && !onBlade) { p0.switchTo(k); say('This gun has a tune-up to pick.', '#ff8cff'); } }
    H.entered(); el.style.display = 'block'; render(false);
  }
  function close() { if (!open) return; open = false; if (ghost) { ghost.remove(); ghost = null; } drag = null; el.style.display = 'none'; H.left(); }
  return { show, close, tick, isOpen: () => open, refresh: () => { if (open) render(false); } };
}
