// The village's station windows (NOTES 125) in the earthy kit (ui_kit.js): the shop, the Forge, the Lectern, the
// Training Yard and the Hall of Records share one window (village_ui.js). Bark frame with vines, a carved name board
// with ivy, moss inside, bark tiles that go leaf-green when picked, leaf buttons. Each station keeps its own accent.
import { ukInject } from './ui_kit.js';
const CSS = `
#vpanel { background: radial-gradient(80% 70% at 50% 40%, rgba(20,30,16,.45), rgba(6,8,4,.8)); }
#vpanel .vp-card.uk-cab { --acc: #9fd060; width: min(1220px, 92vw); height: min(790px, 88vh); border: 0; border-radius: 22px; overflow: visible; padding: 0;
  background: radial-gradient(120% 60% at 50% 0%, rgba(140,170,90,.08), rgba(0,0,0,0) 60%), repeating-linear-gradient(90deg, rgba(0,0,0,0) 0 5px, rgba(0,0,0,.14) 5px 7px, rgba(255,220,170,.025) 7px 13px, rgba(0,0,0,.08) 13px 14px), linear-gradient(180deg, #3b2918, #2b1d12);
  box-shadow: 0 0 0 3px #140c06, 0 0 0 10px #3e2a18, 0 0 0 12px #140c06, 0 26px 60px rgba(0,0,0,.7); }
#vpanel .vp-card.k-shop { --acc: #e8a0c0; } #vpanel .vp-card.k-gunshop { --acc: #ff9a4a; } #vpanel .vp-card.k-lectern { --acc: #c0a0ff; } #vpanel .vp-card.k-trainer { --acc: #7fd3ff; } #vpanel .vp-card.k-records { --acc: #ffd24d; }
#vpanel .vp-card.uk-cab .vp-head { border-bottom: 0; background: none; padding: 22px 26px 12px; }
#vpanel .vp-card.uk-cab .vp-head .uk-sign h1 { font-size: 32px; }
#vpanel .vp-card.uk-cab .vp-head .uk-sign small { max-width: 640px; white-space: normal; font-size: 14px; }
#vpanel .vp-card.uk-cab .vp-purse { background: rgba(10,16,8,.6); box-shadow: inset 0 0 0 1.5px rgba(159,208,96,.4); border: 0; }
#vpanel .vp-card.uk-cab .vp-x { width: 46px; height: 46px; padding: 0; border-radius: 50%; border: 0; font: 900 0px "Fraunces", serif; color: transparent; position: relative;
  background: radial-gradient(circle at 50% 50%, rgba(0,0,0,0) 0 38%, rgba(0,0,0,.18) 39% 41%, rgba(0,0,0,0) 42% 60%, rgba(0,0,0,.18) 61% 63%, rgba(0,0,0,0) 64%), radial-gradient(circle at 40% 35%, #9a7048, #6a4a2a 60%, #3e2a16); box-shadow: 0 3px 0 #140c06, inset 0 1px 0 rgba(255,230,190,.3); }
#vpanel .vp-card.uk-cab .vp-x::after { content: "\\00d7"; position: absolute; inset: 0; display: grid; place-items: center; font: 900 24px "Fraunces", serif; color: #f4e7c8; text-shadow: 0 -1px 0 rgba(0,0,0,.6); }
#vpanel .vp-card.uk-cab .vp-x kbd { display: none; }
#vpanel .vp-card.uk-cab .vp-body { margin: 0 18px 18px; border-radius: 16px; overflow: hidden; background: radial-gradient(40% 30% at 20% 20%, rgba(160,200,110,.07), rgba(0,0,0,0)), radial-gradient(120% 90% at 50% 0%, rgba(255,255,255,.04), rgba(0,0,0,0) 60%), #1c2a17;
  box-shadow: inset 0 2px 12px rgba(0,0,0,.65), inset 0 0 0 1px rgba(0,0,0,.5), 0 0 0 2px rgba(90,120,50,.25); }
#vpanel .vp-card.uk-cab .shop-left { border-right: 2px solid rgba(0,0,0,.35); background: radial-gradient(ellipse at 50% 30%, color-mix(in srgb, var(--acc) 14%, transparent), rgba(0,0,0,0) 65%), rgba(0,0,0,.15); }
#vpanel .vp-card.uk-cab .vp-tab { border-radius: 12px 9px 12px 10px; color: #e8dcbc; background: linear-gradient(180deg, rgba(120,80,45,.4), rgba(60,40,22,.5)); box-shadow: inset 0 1px 0 rgba(255,220,170,.12), 0 2px 0 rgba(0,0,0,.4); }
#vpanel .vp-card.uk-cab .vp-tab.on { color: #15200c; background: linear-gradient(180deg, #cde69a, #7fa548 55%, #5f8838); box-shadow: inset 0 1px 0 #eef8d2, 0 2px 0 #3e5a22; }
#vpanel .vp-card.uk-cab .vp-filter button.on { background: #7fa548; color: #15200c; }
#vpanel .vp-card.uk-cab .vp-btn { color: #15200c; background: linear-gradient(180deg, #cde69a, #7fa548 55%, #5f8838); border-radius: 12px 9px 12px 10px; box-shadow: inset 0 1px 0 #eef8d2, 0 3px 0 #3e5a22, 0 5px 8px rgba(0,0,0,.35); }
#vpanel .vp-card.uk-cab .vp-btn.alt, #vpanel .vp-card.uk-cab .vp-btn.blue { background: linear-gradient(180deg, #8a6440, #5a3e24); color: #f4e7c8; box-shadow: inset 0 1px 0 rgba(255,220,170,.25), 0 3px 0 #1a1008; }
#vpanel .vp-card.uk-cab .vp-btn:disabled { background: #34281c; color: #8a7a62; box-shadow: none; }
#vpanel .vp-card.uk-cab .it { border-radius: 12px 9px 13px 10px; border: 0; background: linear-gradient(180deg, #4a3220, #352414); box-shadow: inset 0 1px 0 rgba(255,220,170,.14), 0 2px 0 rgba(0,0,0,.45); }
#vpanel .vp-card.uk-cab .it:hover { background: linear-gradient(180deg, #5a3e28, #3e2a18); }
#vpanel .vp-card.uk-cab .it.sel { box-shadow: 0 0 0 2.5px #9fd060, 0 0 14px rgba(160,220,90,.35); }
#vpanel .vp-card.uk-cab .it.lock { background: linear-gradient(180deg, #2e2216, #22180e); }
#vpanel .vp-card.uk-cab .it.gun { border-left: 0; box-shadow: inset 0 3px 0 var(--rc, #888), 0 2px 0 rgba(0,0,0,.45); }
#vpanel .vp-card.uk-cab .it.gun.sel { box-shadow: inset 0 3px 0 var(--rc, #888), 0 0 0 2.5px #9fd060, 0 0 14px rgba(160,220,90,.35); }
#vpanel .vp-card.uk-cab .it .pr { color: #e8d070; }
#vpanel .vp-card.uk-cab .rc, #vpanel .vp-card.uk-cab .rec-box { border: 0; border-radius: 14px 10px 14px 11px; background: linear-gradient(180deg, #4a3220, #352414); box-shadow: inset 0 1px 0 rgba(255,220,170,.14), 0 2px 0 rgba(0,0,0,.45); }
#vpanel .vp-card.uk-cab .rec-box.ready { box-shadow: 0 0 0 2px #e8d070, 0 0 18px rgba(232,208,112,.3); }
#vpanel .vp-card.uk-cab .rec-box h5 { color: #e8d070; }
#vpanel .vp-card.uk-cab .lesson { border: 0; border-left: 4px solid var(--cc, #9fd060); border-radius: 6px 12px 10px 14px; background: linear-gradient(180deg, #4a3220, #352414); box-shadow: inset 0 1px 0 rgba(255,220,170,.14), 0 2px 0 rgba(0,0,0,.45); }
#vpanel .vp-card.uk-cab .tier h4 { color: #b8c890; }
#vpanel .vp-card.uk-cab .ctab { border-radius: 12px 9px 12px 10px; }
#vpanel .vp-card.uk-cab .tag.own, #vpanel .vp-card.uk-cab .tag.start { background: rgba(127,165,72,.3); color: #d8f0b0; }
#vpanel .vp-card.uk-cab .vp-scroll, #vpanel .vp-card.uk-cab .vp-body * { scrollbar-color: #6a8a3a transparent; }
/* the Lectern (NOTES 126) */
#vpanel .lx { display: grid; grid-template-columns: 290px 1fr; height: 100%; min-height: 0; }
#vpanel .lxguns { overflow-y: auto; padding: 12px; display: flex; flex-direction: column; gap: 8px; border-right: 2px solid rgba(0,0,0,.35); }
#vpanel .it.gun.lxg { flex: none; flex-direction: row; align-items: center; gap: 8px; min-height: 0; padding: 4px 10px 4px 4px; }
#vpanel .it.gun.lxg img { width: 92px; aspect-ratio: 420 / 230; flex: none; background: none; }
#vpanel .lxn b { display: block; font: 900 16px "Fraunces", serif; } #vpanel .lxn span { font-size: 13px; color: #c8c098; }
#vpanel .lxmain { overflow-y: auto; padding: 16px 20px; display: flex; flex-direction: column; gap: 14px; }
#vpanel .lxres { display: flex; gap: 22px; font-size: 16px; color: #d8ccb0; } #vpanel .lxres b { font: 700 22px "Barlow Condensed", sans-serif; color: #f6eedc; }
#vpanel .lxhero { display: flex; align-items: center; gap: 16px; } #vpanel .lxhero img { width: 260px; filter: drop-shadow(0 8px 8px rgba(0,0,0,.55)); }
#vpanel .lxhero h3 { margin: 0; font: 900 30px "Fraunces", serif; color: #f4e7c8; } #vpanel .lxhero p { margin: 2px 0 0; color: #c8c098; }
#vpanel .lxbox { padding: 12px 16px 14px; border-radius: 14px 10px 14px 11px; background: linear-gradient(180deg, #4a3220, #352414); box-shadow: inset 0 1px 0 rgba(255,220,170,.14), 0 2px 0 rgba(0,0,0,.45); display: flex; flex-direction: column; gap: 8px; align-items: flex-start; }
#vpanel .lxbox h4 { margin: 0; font: 700 14px "Barlow Condensed", sans-serif; letter-spacing: 1.5px; color: #c8b0ff; }
#vpanel .lxbox p { margin: 0; font-size: 15px; line-height: 1.4; } #vpanel .lxbox .dim { color: #b8a888; } #vpanel .lxbox .ok { color: #b8e070; }
#vpanel .lxbox .vp-btn { font-size: 18px; padding: 8px 18px; display: inline-flex; align-items: center; gap: 6px; }
#vpanel .lxmods { display: flex; flex-wrap: wrap; gap: 8px; }
#vpanel .lxm { width: 96px; padding: 6px 4px; border-radius: 12px 9px 12px 10px; text-align: center; cursor: pointer; background: rgba(0,0,0,.25); box-shadow: inset 0 0 0 1.5px rgba(255,220,170,.12); }
#vpanel .lxm.on { box-shadow: 0 0 0 2.5px var(--h), 0 0 14px color-mix(in srgb, var(--h) 45%, transparent); }
#vpanel .lxm .modart { width: 68px; height: 68px; display: block; margin: 0 auto; } #vpanel .lxm b { font: 700 13px "Fraunces", serif; }
#vpanel .lxhy { display: flex; align-items: center; gap: 14px; } #vpanel .lxhy .pair { display: flex; align-items: center; } #vpanel .lxhy .pair .modart { width: 76px; height: 76px; }
#vpanel .lxhy .pair i { font: 900 26px "Fraunces", serif; color: #c8b0ff; font-style: normal; margin: 0 -4px; }
#vpanel .lxhy b { display: block; font: 900 19px "Fraunces", serif; color: #f4e7c8; } #vpanel .lxhy span { color: #c8b0ff; font-size: 14px; }
@media (max-width: 900px) { #vpanel .vp-card.uk-cab { width: 100vw; height: 100vh; border-radius: 0; } #vpanel .vp-card.uk-cab .vp-body { margin: 0 6px 6px; } }
`;
let done = false;
export function villageTheme() { if (done) return; done = true; ukInject(); const s = document.createElement('style'); s.textContent = CSS; document.head.appendChild(s); }
