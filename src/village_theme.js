// The village's station windows (NOTES 125) in the earthy kit (ui_kit.js): the shop, the Forge, the Lectern, the
// Training Yard and the Hall of Records share one window (village_ui.js). Bark frame with vines, a carved name board
// with ivy, moss inside, bark tiles that go leaf-green when picked, leaf buttons. Each station keeps its own accent.
import { ukInject } from './ui_kit.js';
import { PERK_CSS } from './perk_signs.js';
const CSS = `
#vpanel { background: radial-gradient(80% 70% at 50% 40%, rgba(26,18,10,.45), rgba(26,18,10,.8)); }
#vpanel .vp-card.uk-cab { --acc: #9fd060; width: min(1220px, calc(92 * var(--vw))); height: min(790px, calc(88 * var(--vh))); border: 0; border-radius: 22px; overflow: visible; padding: 0;
  background: linear-gradient(180deg, #4b3622, #38271a);
  box-shadow: 0 0 0 4px #1e150c, 0 26px 60px rgba(0,0,0,.7); }
#vpanel .vp-card.k-shop { --acc: #e8a0c0; } #vpanel .vp-card.k-gunshop { --acc: #ff9a4a; } #vpanel .vp-card.k-lectern { --acc: #ffb765; } #vpanel .vp-card.k-trainer { --acc: #7fd3ff; } #vpanel .vp-card.k-records { --acc: #ffd24d; }
#vpanel .vp-card.uk-cab .vp-head { border-bottom: 0; background: none; padding: 22px 26px 12px; }
#vpanel .vp-card.uk-cab .vp-head .uk-sign h1 { font-size: 32px; }
#vpanel .vp-card.uk-cab .vp-head .uk-sign small { max-width: 640px; white-space: normal; font-size: 14px; }
#vpanel .vp-card.uk-cab .vp-purse { background: rgba(26,18,10,.6); box-shadow: inset 0 0 0 1.5px rgba(222,204,158,.4); border: 0; }
#vpanel .vp-card.uk-cab .vp-x { width: 46px; height: 46px; padding: 0; border-radius: 50%; border: 0; font: 900 0px "Fraunces", serif; color: transparent; position: relative;
  background: radial-gradient(circle at 50% 50%, rgba(0,0,0,0) 0 38%, rgba(0,0,0,.18) 39% 41%, rgba(0,0,0,0) 42% 60%, rgba(0,0,0,.18) 61% 63%, rgba(0,0,0,0) 64%), radial-gradient(circle at 40% 35%, #ab8054, #745639 60%, #473523); box-shadow: 0 3px 0 #1e160f, inset 0 1px 0 rgba(255,230,190,.3); }
#vpanel .vp-card.uk-cab .vp-x::after { content: "\\00d7"; position: absolute; inset: 0; display: grid; place-items: center; font: 900 24px "Fraunces", serif; color: #f4e7c8; text-shadow: 0 -1px 0 rgba(0,0,0,.6); }
#vpanel .vp-card.uk-cab .vp-x kbd { display: none; }
#vpanel .vp-card.uk-cab .vp-body { margin: 0 18px 18px; border-radius: 16px; overflow: hidden; background: radial-gradient(40% 30% at 20% 20%, rgba(160,200,110,.07), rgba(0,0,0,0)), radial-gradient(120% 90% at 50% 0%, rgba(255,255,255,.04), rgba(0,0,0,0) 60%), #3a2b1c;
  box-shadow: inset 0 2px 12px rgba(0,0,0,.65), inset 0 0 0 1px rgba(0,0,0,.5), 0 0 0 2px rgba(222,204,158,.25); }
#vpanel .vp-card.uk-cab .shop-left { border-right: 2px solid rgba(0,0,0,.35); background: radial-gradient(ellipse at 50% 30%, color-mix(in srgb, var(--acc) 14%, transparent), rgba(0,0,0,0) 65%), rgba(0,0,0,.15); }
#vpanel .vp-card.uk-cab .vp-tab { border-radius: 12px; color: #e8dcbc; background: linear-gradient(180deg, rgba(122,92,58,.4), rgba(38,48,24,.5)); box-shadow: 0 3px 0 rgba(18,12,6,.5); }
#vpanel .vp-card.uk-cab .vp-tab.on { color: #2b2015; background: #93bf3f; box-shadow: inset 0 2px 0 rgba(255,255,255,.45), 0 3px 0 #557521; }
#vpanel .vp-card.uk-cab .vp-filter button.on { background: #9f764e; color: #2b2015; }
#vpanel .vp-card.uk-cab .vp-btn { color: #2b2015; background: #93bf3f; border-radius: 12px; box-shadow: inset 0 2px 0 rgba(255,255,255,.45), 0 4px 0 #557521; }
#vpanel .vp-card.uk-cab .vp-btn.alt, #vpanel .vp-card.uk-cab .vp-btn.blue { background: #7a5a37; color: #f4e7c8; box-shadow: inset 0 2px 0 rgba(255,255,255,.14), 0 4px 0 #3d2a17; }
#vpanel .vp-card.uk-cab .vp-btn:disabled { background: #443322; color: #8a7a62; box-shadow: none; }
#vpanel .vp-card.uk-cab .it { border-radius: 12px; border: 0; background: #46562c; box-shadow: 0 3px 0 rgba(18,12,6,.55); }
#vpanel .vp-card.uk-cab .it:hover { background: #556836; }
#vpanel .vp-card.uk-cab .it.sel { box-shadow: 0 0 0 2.5px #9fd060, 0 0 14px rgba(160,220,90,.35); }
#vpanel .vp-card.uk-cab .it.lock { background: #2d381d; }
#vpanel .vp-card.uk-cab .it.gun { border-left: 0; box-shadow: inset 0 3px 0 var(--rc, #888), 0 2px 0 rgba(0,0,0,.45); }
#vpanel .vp-card.uk-cab .it.gun.sel { box-shadow: inset 0 3px 0 var(--rc, #888), 0 0 0 2.5px #9fd060, 0 0 14px rgba(160,220,90,.35); }
#vpanel .vp-card.uk-cab .it .pr { color: #e8d070; }
#vpanel .vp-card.uk-cab .rc, #vpanel .vp-card.uk-cab .rec-box { border: 0; border-radius: 14px; background: #46562c; box-shadow: 0 3px 0 rgba(18,12,6,.55); }
/* the Hall of Records (NOTES 146): the felt column with the medal, a ladder of ranks, challenges with their progress rings, guns with their pictures */
#vpanel .vp-card.uk-cab.k-records .rec-left { margin: 6px 0 6px 4px; border-right: 0; padding: 18px 16px; gap: 12px; }
#vpanel .vp-card.uk-cab.k-records .rec-rank .uk-ring b { font-size: 46px; }
#vpanel .vp-card.uk-cab.k-records .rec-rank h3 { font-size: 30px; color: #f4e7c8; text-shadow: 0 2px 0 rgba(0,0,0,.5); }
#vpanel .vp-card.uk-cab.k-records .rec-rank .rnum { font-size: 14px; color: #c8bc98; }
#vpanel .vp-card.uk-cab.k-records .rec-next { padding: 10px 12px 12px; display: flex; flex-direction: column; gap: 8px; }
#vpanel .vp-card.uk-cab.k-records .rec-next h5 { margin: 0; font: 800 16px "Fraunces", serif; color: #40301f; }
#vpanel .vp-card.uk-cab.k-records .rec-next .rch { background: rgba(38,48,24,.12); border-color: rgba(38,48,24,.25); color: #2f2317; } #vpanel .vp-card.uk-cab.k-records .rec-next .rch em { color: #735638; }
#vpanel .vp-card.uk-cab.k-records .rec-next .rpic { background: rgba(38,48,24,.14); } #vpanel .vp-card.uk-cab.k-records .rec-next .rpic em { color: #2f2317; }
#vpanel .vp-card.uk-cab.k-records .rec-next .dim { color: #735638; }
#vpanel .rec-mini { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
#vpanel .rec-mini div { padding: 8px 10px; border-radius: 10px; background: rgba(0,0,0,.28); box-shadow: inset 0 0 0 1px rgba(232,220,188,.08); }
#vpanel .rec-mini b { display: block; font: 900 22px "Fraunces", serif; color: #e8d070; line-height: 1.1; }
#vpanel .rec-mini span { font: 700 12.5px "Nunito", sans-serif; color: #c5af93; }
#vpanel .vp-card.uk-cab.k-records .rec-how { font-size: 13px; color: #baa07e; }
/* a gun's picture, or a reward's */
#vpanel .rpic { display: inline-flex; align-items: center; gap: 6px; padding: 3px 10px 3px 4px; border-radius: 10px; background: rgba(0,0,0,.25); box-shadow: inset 3px 0 0 var(--c); }
#vpanel .rpic img { width: 58px; height: 30px; object-fit: contain; filter: drop-shadow(0 2px 2px rgba(0,0,0,.6)); }
#vpanel .rpic em { font: 700 14px "Fraunces", serif; font-style: normal; color: #f4e7c8; }
/* the ladder */
#vpanel .rladder { grid-column: 1 / -1; position: relative; display: flex; flex-direction: column; gap: 8px; padding-left: 4px; }
#vpanel .rladder::before { content: ""; position: absolute; left: 31px; top: 26px; bottom: 26px; width: 4px; border-radius: 2px; background: rgba(0,0,0,.35); }
#vpanel .rl { position: relative; display: flex; align-items: center; gap: 14px; padding: 8px 14px 8px 4px; border-radius: 14px; }
#vpanel .rl:nth-child(odd) { background: rgba(0,0,0,.12); }
#vpanel .rl-m { flex: none; width: 56px; height: 56px; border-radius: 50%; display: grid; place-items: center; z-index: 1; background: radial-gradient(circle at 40% 35%, #6d5236, #3c2d1e); box-shadow: 0 0 0 3px #241a11, inset 0 0 0 2px rgba(232,220,188,.18); }
#vpanel .rl-m b { font: 900 22px "Fraunces", serif; color: #9a8a70; }
#vpanel .rl.got .rl-m { background: radial-gradient(circle at 38% 32%, #ffe9a0 0 14%, #ffcd5a 15% 58%, #b8862a 59% 100%); box-shadow: 0 0 0 3px #241a11, 0 0 12px rgba(255,205,90,.35); } #vpanel .rl.got .rl-m b { color: #3a2c1d; }
#vpanel .rl.next { background: linear-gradient(90deg, rgba(159,224,255,.14), rgba(159,224,255,.03)); box-shadow: inset 0 0 0 2px rgba(159,224,255,.5); }
#vpanel .rl.next .rl-m { box-shadow: 0 0 0 3px #9fe0ff, 0 0 14px rgba(159,224,255,.4); } #vpanel .rl.next .rl-m b { color: #cfefff; }
#vpanel .rl-b { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 6px; }
#vpanel .rl-t { display: flex; align-items: baseline; gap: 12px; }
#vpanel .rl-t b { font: 900 20px "Fraunces", serif; color: #f4e7c8; } #vpanel .rl:not(.got):not(.next) .rl-t b { color: #c8bc98; }
#vpanel .rl-t span { font: 700 13px "Nunito", sans-serif; color: #c5af93; }
#vpanel .rl-rw .rc-rw { gap: 8px; }
#vpanel .rl-ok { font-style: normal; font: 900 20px "Nunito", sans-serif; color: #a8e070; flex: none; }
#vpanel .rl .dim { color: #9a8f86; font-size: 13px; }
/* challenges and guns: a picture or a ring at the left of the card */
#vpanel .vp-card.uk-cab .rc.ch, #vpanel .vp-card.uk-cab .rc.gun { flex-direction: row; align-items: center; gap: 12px; padding: 10px 14px 10px 10px; }
#vpanel .rc .rc-in { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 6px; }
#vpanel .rgrid.t-challenges, #vpanel .rgrid.t-arsenal { grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); }
#vpanel .rc.ch .rc-t span { font-size: 13px; }
#vpanel .chring { flex: none; } #vpanel .chring .uk-ring b { font-size: 13px; }
#vpanel .vp-card.uk-cab .rc.ch.locked .rc-t b { color: #f4e7c8; }
#vpanel .gthumb { position: relative; flex: none; width: 104px; height: 64px; border-radius: 10px; display: grid; place-items: center; background: radial-gradient(circle at 50% 60%, color-mix(in srgb, var(--c) 22%, transparent), rgba(0,0,0,.35) 75%); box-shadow: inset 0 -3px 0 var(--c); }
#vpanel .gthumb img { width: 96%; height: 90%; object-fit: contain; filter: drop-shadow(0 3px 3px rgba(0,0,0,.6)); }
#vpanel .gthumb i { position: absolute; top: 3px; left: 5px; font: 900 13px "Fraunces", serif; font-style: normal; color: #fff3c4; text-shadow: 0 1px 2px #000; }
#vpanel .gthumb span { position: absolute; inset: 0; display: grid; place-items: center; background: rgba(38,48,24,.45); border-radius: 10px; }
#vpanel .rc.gun.locked .gthumb img { filter: grayscale(1) brightness(.45); }
/* (NOTES 292) the records, plainer: the challenges nearest done on the left, a filter on Challenges, a medal and a counted bar on each card, the class portraits */
#vpanel .rec-near { display: flex; flex-direction: column; gap: 8px; }
#vpanel .rec-near h5 { margin: 0; font: 800 15px "Fraunces", serif; color: #e8d070; }
#vpanel .rec-near .rn { cursor: pointer; padding: 8px 10px; border-radius: 10px; background: rgba(0,0,0,.28); box-shadow: inset 0 0 0 1px rgba(232,220,188,.08); display: flex; flex-direction: column; gap: 6px; }
#vpanel .rec-near .rn:hover { box-shadow: inset 0 0 0 2px rgba(232,208,112,.5); }
#vpanel .rn-t { display: flex; justify-content: space-between; align-items: baseline; gap: 8px; }
#vpanel .rn-t b { font: 800 14.5px "Fraunces", serif; color: #f4e7c8; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
#vpanel .rn-t span { font: 700 12.5px "Nunito", sans-serif; color: #c5af93; white-space: nowrap; }
#vpanel .chf { grid-column: 1 / -1; display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 2px; }
#vpanel .chf-b { all: unset; cursor: pointer; display: inline-flex; align-items: center; gap: 8px; padding: 7px 14px; border-radius: 999px; font: 800 14px "Nunito", sans-serif; color: #e8dcc0; background: rgba(0,0,0,.3); box-shadow: inset 0 0 0 1px rgba(232,220,188,.14); }
#vpanel .chf-b i { font-style: normal; font-size: 12.5px; color: #a89a80; }
#vpanel .chf-b.on { background: #9d754d; color: #fff8e0; box-shadow: inset 0 -2px 0 rgba(0,0,0,.25); } #vpanel .chf-b.on i { color: #e8f8c8; }
#vpanel .chf-b.gold { box-shadow: inset 0 0 0 2px #e8d070; } #vpanel .chf-b.gold.on { background: #c8962a; }
#vpanel .chf-b:focus-visible { outline: 2px solid #ffcd5a; outline-offset: 2px; }
#vpanel .chmed { flex: none; width: 46px; height: 46px; border-radius: 50%; display: grid; place-items: center; font: 900 22px "Fraunces", serif; background: radial-gradient(circle at 40% 35%, #5c452e, #302418); box-shadow: 0 0 0 3px #241a11, inset 0 0 0 2px rgba(232,220,188,.14); }
#vpanel .chmed svg { width: 18px; height: 18px; }
#vpanel .chmed.ready { color: #3a2c1d; background: radial-gradient(circle at 38% 32%, #fff2b8 0 14%, #ffcd5a 15% 60%, #b8862a 61%); box-shadow: 0 0 0 3px #241a11, 0 0 14px rgba(255,205,90,.55); }
#vpanel .chmed.claimed { color: #473523; background: radial-gradient(circle at 38% 32%, #e8ffc0 0 14%, #9fd060 15% 60%, #8b6844 61%); }
#vpanel .chbar { display: flex; align-items: center; gap: 10px; } #vpanel .chbar .rc-bar { flex: 1; }
#vpanel .chbar span { flex: none; font: 700 13px "Nunito", sans-serif; color: #d8cca8; min-width: 70px; text-align: right; }
#vpanel .rwl { text-decoration: none; align-self: center; font: 800 12px "Nunito", sans-serif; color: #a89a80; margin-right: 2px; }
#vpanel .rc.ch.claimed .rc-t span { color: #a8e070; } #vpanel .rc.ch.ready .rc-t span { color: #ffcd5a; font-weight: 800; }
#vpanel .vp-card.uk-cab .rc.ch.ready { box-shadow: 0 0 0 2px #e8d070, 0 0 16px rgba(232,208,112,.25); }
#vpanel .vp-card.uk-cab .rc.cls { flex-direction: row; align-items: center; gap: 12px; padding: 10px 14px 10px 10px; }
#vpanel .vp-card.uk-cab .rc.cls.cur { box-shadow: 0 0 0 2px #9fd060, 0 2px 0 rgba(0,0,0,.45); }
#vpanel .clsl { flex: none; width: 64px; height: 64px; display: grid; place-items: center; border-radius: 12px; background: rgba(0,0,0,.25); }
#vpanel .clsrow { display: flex; justify-content: space-between; gap: 10px; font: 700 13.5px "Nunito", sans-serif; color: #c8bc98; } #vpanel .clsrow b { color: #f4e7c8; }
#vpanel .clsrow .cpts { color: #9fe0ff; }
#vpanel .rgrid.t-classes { grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); }
#vpanel .vp-card.uk-cab .rec-box.ready { box-shadow: 0 0 0 2px #e8d070, 0 0 18px rgba(232,208,112,.3); }
#vpanel .vp-card.uk-cab .rec-box h5 { color: #e8d070; }
#vpanel .vp-card.uk-cab .lesson { border: 0; border-left: 4px solid var(--cc, #9fd060); border-radius: 12px; background: #46562c; box-shadow: 0 3px 0 rgba(18,12,6,.55); }
#vpanel .vp-card.uk-cab .tier h4 { color: #c5af93; }
#vpanel .vp-card.uk-cab .ctab { border-radius: 12px; }
#vpanel .vp-card.uk-cab .tag.own, #vpanel .vp-card.uk-cab .tag.start { background: rgba(222,204,158,.3); color: #d8f0b0; }
#vpanel .vp-card.uk-cab .vp-scroll, #vpanel .vp-card.uk-cab .vp-body * { scrollbar-color: #95704a transparent; }
/* the Lectern (NOTES 126) */
#vpanel .lx { display: grid; grid-template-columns: 290px 1fr; height: 100%; min-height: 0; }
#vpanel .lxguns { overflow-y: auto; padding: 12px; display: flex; flex-direction: column; gap: 8px; border-right: 2px solid rgba(0,0,0,.35); }
#vpanel .it.gun.lxg { flex: none; flex-direction: row; align-items: center; gap: 8px; min-height: 0; padding: 4px 10px 4px 4px; }
#vpanel .it.gun.lxg img { width: 92px; aspect-ratio: 420 / 230; flex: none; background: none; }
#vpanel .lxn b { display: block; font: 900 16px "Fraunces", serif; } #vpanel .lxn span { font-size: 13px; color: #c8c098; }
#vpanel .lxmain { overflow-y: auto; padding: 16px 20px; display: flex; flex-direction: column; gap: 14px; }
#vpanel .lxres { display: flex; gap: 22px; font-size: 16px; color: #d8ccb0; } #vpanel .lxres b { font: 700 22px "Nunito", sans-serif; color: #f6eedc; }
#vpanel .lxhero { display: flex; align-items: center; gap: 16px; } #vpanel .lxhero img { width: 260px; filter: drop-shadow(0 8px 8px rgba(0,0,0,.55)); }
#vpanel .lxhero h3 { margin: 0; font: 900 30px "Fraunces", serif; color: #f4e7c8; } #vpanel .lxhero p { margin: 2px 0 0; color: #c8c098; }
#vpanel .lxbox { padding: 12px 16px 14px; border-radius: 14px; background: #46562c; box-shadow: 0 3px 0 rgba(18,12,6,.55); display: flex; flex-direction: column; gap: 8px; align-items: flex-start; }
#vpanel .lxbox h4 { margin: 0; font: 700 14px "Nunito", sans-serif;  color: #ffd09a; }
#vpanel .lxbox p { margin: 0; font-size: 15px; line-height: 1.4; } #vpanel .lxbox .dim { color: #b8a888; } #vpanel .lxbox .ok { color: #b8e070; }
#vpanel .lxbox .vp-btn { font-size: 18px; padding: 8px 18px; display: inline-flex; align-items: center; gap: 6px; }
#vpanel .lxmods { display: flex; flex-wrap: wrap; gap: 8px; }
#vpanel .lxm { width: 96px; padding: 6px 4px; border-radius: 12px; text-align: center; cursor: pointer; background: rgba(0,0,0,.25); box-shadow: inset 0 0 0 1.5px rgba(255,220,170,.12); }
#vpanel .lxm.on { box-shadow: 0 0 0 2.5px var(--h), 0 0 14px color-mix(in srgb, var(--h) 45%, transparent); }
#vpanel .lxm.lxbuy { width: 118px; cursor: default; display: flex; flex-direction: column; align-items: center; gap: 4px; padding: 8px 6px; } #vpanel .lxm.lxbuy span { font: 600 12px "Nunito", sans-serif; } #vpanel .lxm.lxbuy .vp-btn { padding: 5px 10px; font-size: 14px; margin: 2px 0 0; }
#vpanel .lxm .modart { width: 68px; height: 68px; display: block; margin: 0 auto; } #vpanel .lxm b { font: 700 13px "Fraunces", serif; }
/* (NOTES 568) legendary: the gun in its finish on dark velvet, three perks beside it, and what it takes */
${PERK_CSS}
#vpanel .lxleg { grid-column: 1 / -1; margin: 4px; display: grid; grid-template-columns: minmax(230px, 31%) 1fr; border-radius: 16px; background: linear-gradient(180deg, #4a3116, #2f1d0b); box-shadow: 0 0 0 2px #c8932e, 0 0 0 4px #5a3608, 0 4px 0 4px rgba(18,12,6,.45); flex: none; }
#vpanel .lgpic { position: relative; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; padding: 16px 10px; overflow: hidden; border-radius: 16px 0 0 16px; text-align: center; background: radial-gradient(circle at 50% 42%, #7a4a14, #3a1f08 68%, #241204); }
#vpanel .lgpic .ry { position: absolute; left: 50%; top: 42%; width: 520px; height: 520px; margin: -260px 0 0 -260px; background: repeating-conic-gradient(from 0deg, rgba(255,206,100,.17) 0 9deg, rgba(255,206,100,0) 9deg 22.500deg); -webkit-mask: radial-gradient(circle, #000 10%, transparent 62%); mask: radial-gradient(circle, #000 10%, transparent 62%); }
#vpanel .lgpic img { position: relative; width: 96%; filter: drop-shadow(0 0 12px rgba(255,196,80,.5)) drop-shadow(0 8px 6px rgba(0,0,0,.6)); } #vpanel .lgpic b { position: relative; font: 900 21px/1.1 "Fraunces", serif; color: #ffe6a4; text-shadow: 0 2px 3px #1a0d02; } #vpanel .lgpic span { position: relative; font: 700 14px "Nunito", sans-serif; color: #e8c98a; }
#vpanel .lgr { display: flex; flex-direction: column; gap: 9px; padding: 12px 14px 12px; min-width: 0; } #vpanel .lgps { display: grid; gap: 8px; }
#vpanel .lgp { position: relative; display: flex; align-items: center; gap: 14px; padding: 8px 14px 8px 10px; border: 0; border-radius: 12px; text-align: left; cursor: pointer; color: #38240e; background: linear-gradient(180deg, #f3e2bd, #dcc390); box-shadow: 0 2px 0 #8d6a34; font: 600 15px/1.3 "Nunito", sans-serif; transition: transform .12s, box-shadow .12s; }
#vpanel .lgp:hover { transform: translateY(-1px); } #vpanel .lgp > span:not(.pk) { flex: 1; min-width: 0; } #vpanel .lgp b { display: block; font: 900 18px/1.15 "Fraunces", serif; color: #2c1a08; } #vpanel .lgp .pk { --z: 52px; }
#vpanel .lxleg.is .lgp:not(.on):not(.sel) { background: linear-gradient(180deg, #cbb68c, #b09764); color: #4a3517; } #vpanel .lgp.sel { box-shadow: 0 0 0 3px #ffcf5e, 0 0 16px rgba(255,190,70,.55); } #vpanel .lgp.on { background: linear-gradient(180deg, #ffe9a8, #eebf56); box-shadow: 0 0 0 2px #fff0c0, 0 2px 0 2px #9a6a1a; }
#vpanel .lgp em { font: 900 13px "Nunito", sans-serif; font-style: normal; padding: 3px 10px; border-radius: 10px; color: #fff4d6; background: #7a4a12; }
#vpanel .lgft { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; } #vpanel .lgn { display: flex; align-items: center; gap: 6px; margin-right: auto; } #vpanel .lgn i { width: 34px; height: 34px; border-radius: 50%; display: grid; place-items: center; background: radial-gradient(circle at 50% 40%, rgba(0,0,0,.35), rgba(0,0,0,.6)); box-shadow: inset 0 0 0 2px rgba(230,190,110,.35), inset 0 2px 5px rgba(0,0,0,.6); }
#vpanel .lgn i.on { background: radial-gradient(circle at 50% 45%, rgba(110,224,190,.5), rgba(16,64,54,.7)); box-shadow: inset 0 0 0 2px #6fdcb8; } #vpanel .lgn span, #vpanel .lgh { margin-left: 6px; font: 600 15px "Nunito", sans-serif; color: #e8cf9c; } #vpanel .lgn b, #vpanel .lgh b { color: #fff0c8; }
#vpanel .lxleg .vp-btn { font-size: 18px; padding: 8px 18px; display: inline-flex; align-items: center; gap: 6px; } #vpanel .lxleg p { margin: 0; font: 600 14px/1.35 "Nunito", sans-serif; color: #dcc08a; }
#vpanel .it.gun.lxg.leg { background: linear-gradient(180deg, #7a5014, #56330a) !important; box-shadow: inset 0 0 0 2px #d9a336 !important; } #vpanel .it.gun.lxg.leg .lxn b { color: #ffdc84; } #vpanel .it.gun.lxg.leg.sel { background: linear-gradient(180deg, #ffeab0, #f0c865) !important; } #vpanel .it.gun.lxg.leg.sel .lxn b { color: #5a3204; }
#vpanel .lxhero { align-items: baseline; gap: 14px; } #vpanel .lxhero h3 { font-size: 26px; }
#vpanel .lxm.psc { width: 112px; display: flex; flex-direction: column; align-items: center; gap: 2px; } #vpanel .lxm.psc span { font: 600 12px "Nunito", sans-serif; color: #c8c098; } #vpanel .lxm.psc .pair { display: flex; } #vpanel .lxm.psc .pair .modart { width: 50px; height: 50px; }
#vpanel .lxm.psc.gr { background: linear-gradient(180deg, rgba(34,128,104,.42), rgba(12,54,44,.42)); box-shadow: inset 0 0 0 1.5px rgba(120,226,194,.6), 0 0 12px rgba(90,210,170,.25); } #vpanel .lxm.psc.gr span { color: #c4f6e4; font-weight: 700; }
#vpanel .lxm.psc.on { box-shadow: 0 0 0 2.5px var(--h), 0 0 14px color-mix(in srgb, var(--h) 45%, transparent); }
#vpanel .lxhy { display: flex; align-items: center; gap: 14px; } #vpanel .lxhy .pair { display: flex; align-items: center; } #vpanel .lxhy .pair .modart { width: 76px; height: 76px; }
#vpanel .lxhy .pair i { font: 900 26px "Fraunces", serif; color: #ffd09a; font-style: normal; margin: 0 -4px; }
#vpanel .lxhy b { display: block; font: 900 19px "Fraunces", serif; color: #f4e7c8; } #vpanel .lxhy span { color: #ffd09a; font-size: 14px; }
@media (max-width: 900px) { #vpanel .vp-card.uk-cab { width: calc(100 * var(--vw)); height: calc(100 * var(--vh)); border-radius: 0; } #vpanel .vp-card.uk-cab .vp-body { margin: 0 6px 6px; } }
/* the Training Yard: talent trees (NOTES 129) */
#vpanel .ty { display: grid; grid-template-columns: 270px 1fr; flex: 1; width: 100%; height: 100%; min-height: 0; color: #f0e4c4; }
#vpanel .tyside { display: flex; flex-direction: column; gap: 10px; padding: 14px; border-right: 2px solid rgba(0,0,0,.35); background: radial-gradient(ellipse at 50% 10%, rgba(127,211,255,.10), rgba(0,0,0,0) 60%), rgba(0,0,0,.18); overflow-y: auto; min-height: 0; }
#vpanel .tyside .ctabs { display: flex; gap: 6px; flex-wrap: wrap; margin: 0; }
#vpanel .tycls { display: flex; gap: 10px; align-items: center; padding: 8px 10px; border-radius: 14px; background: linear-gradient(180deg, rgba(122,92,58,.7), rgba(38,48,24,.7)); box-shadow: inset 0 1px 0 rgba(255,220,170,.14), 0 2px 0 rgba(0,0,0,.4); }
#vpanel .tycls b { display: block; font: 800 22px "Fraunces", serif; color: var(--cc); }
#vpanel .tycls span { font-size: 13px; color: #d8c8a0; }
#vpanel .tybar { width: 150px; height: 7px; margin-top: 5px; border-radius: 4px; background: rgba(0,0,0,.45); overflow: hidden; }
#vpanel .tybar i { display: block; height: 100%; background: linear-gradient(90deg, #9f764e, #c8e070); }
#vpanel .typts { position: relative; display: flex; align-items: center; gap: 10px; padding: 10px 12px; border-radius: 12px; background: rgba(26,18,10,.55); box-shadow: inset 0 0 0 1.5px rgba(222,204,158,.35); }
#vpanel .typts > b { font: 900 34px "Fraunces", serif; color: #d8f090; line-height: 1; }
#vpanel .typts span { font-size: 14px; color: #e8dcbc; line-height: 1.2; }
#vpanel .typts small { display: block; font-size: 12px; color: #a89c80; }
#vpanel .tyq { position: absolute; right: 10px; top: 8px; width: 20px; height: 20px; border-radius: 50%; display: grid; place-items: center; font: 800 12px "Fraunces", serif; font-style: normal; color: #35281a; background: #c8b890; cursor: help; }
#vpanel .tybox { padding: 8px 12px 10px; border-radius: 12px; background: rgba(0,0,0,.22); }
#vpanel .tybox h4 { margin: 0 0 6px; font: 700 14px "Fraunces", serif; color: #c5af93; letter-spacing: .02em; }
#vpanel .tybox p { margin: 2px 0; font-size: 13px; color: #e8dcbc; }
#vpanel .tvpas { display: flex; align-items: center; gap: 14px; padding: 10px 16px; border-radius: 12px; background: linear-gradient(90deg, color-mix(in srgb, var(--bc) 26%, rgba(0,0,0,.25)), rgba(0,0,0,.2)); box-shadow: inset 0 0 0 1.5px color-mix(in srgb, var(--bc) 60%, transparent); } #vpanel .tvpas > i { width: 30px; height: 30px; border-radius: 8px; display: grid; place-items: center; font: 900 16px "Fraunces", serif; font-style: normal; color: #2b2015; background: var(--bc); flex: none; } #vpanel .tvpas b { display: block; font: 900 17px "Fraunces", serif; color: #f4e7c8; } #vpanel .tvpas span { font-size: 15px; color: #e8dcbc; } #vpanel .tvpas small { margin-left: auto; font: 700 13px "Nunito", sans-serif; color: var(--bc); white-space: nowrap; }   /* (NOTES 342) */
#vpanel .tybox p.dim { color: #9a8e74; }
#vpanel .tysp { display: flex; justify-content: space-between; padding: 3px 0; font-size: 13px; color: #8a8068; border-bottom: 1px dashed rgba(200,184,144,.15); }
#vpanel .tysp:last-child { border: 0; }
#vpanel .tysp.on { color: #f0e4c4; } #vpanel .tysp.on span { color: #a8d870; }
#vpanel .tytot { flex: 1; min-height: 60px; overflow-y: auto; }
#vpanel .tyreset { margin-top: auto; }
#vpanel .tytree { display: flex; flex-direction: column; min-height: 0; padding: 12px 14px 12px; gap: 10px; }
#vpanel .tybrs { flex: 1; display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; min-height: 0; }
#vpanel .tybr { display: flex; flex-direction: column; min-height: 0; border-radius: 16px; background: linear-gradient(180deg, color-mix(in srgb, var(--bc) 10%, rgba(38,48,24,.55)), rgba(38,48,24,.5)); box-shadow: inset 0 0 0 1.5px color-mix(in srgb, var(--bc) 28%, transparent), 0 3px 0 rgba(0,0,0,.35); }
#vpanel .tybr header { position: relative; padding: 9px 12px 7px; border-bottom: 2px solid rgba(0,0,0,.3); }
#vpanel .tybr header b { display: block; font: 800 19px "Fraunces", serif; color: var(--bc); }
#vpanel .tybr header span { font-size: 12px; color: #c8bc98; }
#vpanel .tybr header i { position: absolute; right: 10px; top: 10px; min-width: 30px; height: 30px; border-radius: 50%; display: grid; place-items: center; font: 800 15px "Fraunces", serif; font-style: normal; color: #271d13; background: var(--bc); box-shadow: 0 2px 0 rgba(0,0,0,.4); }
#vpanel .tyts { flex: 1; display: grid; grid-template-rows: repeat(5, 1fr); min-height: 0; padding: 4px 6px 6px; }
#vpanel .tyt { position: relative; display: flex; justify-content: center; align-items: center; gap: 22px; min-height: 0; }
#vpanel .tyt.two::after { content: ""; position: absolute; top: calc(50% - 10px); left: 30%; right: 30%; height: 4px; border-radius: 2px; background: rgba(122,92,58,.35); z-index: 0; }
#vpanel .tyt.open.two::after { background: color-mix(in srgb, var(--bc) 55%, #735638); }
#vpanel .tyvine { position: absolute; left: calc(50% - 2px); top: 0; height: calc(50% - 38px); width: 4px; border-radius: 2px; background: rgba(122,92,58,.35); z-index: 0; }
#vpanel .tyvine.lit { background: linear-gradient(180deg, #9f774f, color-mix(in srgb, var(--bc) 70%, #9f774f)); box-shadow: 0 0 8px color-mix(in srgb, var(--bc) 40%, transparent); }
#vpanel .tyneed { position: absolute; left: 6px; top: 50%; transform: translateY(-50%); display: flex; flex-direction: column; align-items: center; font-style: normal; font: 800 12px "Fraunces", serif; color: #c8b890; opacity: .9; }
#vpanel .tyn { position: relative; z-index: 1; width: 92px; display: flex; flex-direction: column; align-items: center; cursor: pointer; }
#vpanel .tym { width: 52px; height: 52px; border-radius: 50%; display: grid; place-items: center; background: radial-gradient(circle at 50% 40%, #684e33, #35281a); box-shadow: inset 0 0 0 3px #795a3b, 0 3px 0 rgba(0,0,0,.45); overflow: hidden; transition: transform .12s; }
#vpanel .tym .modart { width: 86%; height: 86%; object-fit: contain; border-radius: 50%; }
#vpanel .tyt.cap .tyvine { height: calc(50% - 42px); }
#vpanel .tyt.cap .tym { width: 60px; height: 60px; border-radius: 16px; box-shadow: inset 0 0 0 3px #aa7e53, 0 3px 0 rgba(0,0,0,.45); }
#vpanel .tyn.st-shut .tym { filter: grayscale(.9) brightness(.55); }
#vpanel .tyn.st-short .tym, #vpanel .tyn.st-can .tym { filter: grayscale(.35) brightness(.85); }
#vpanel .tyn.st-can .tym { box-shadow: inset 0 0 0 3px #a8d870, 0 3px 0 rgba(0,0,0,.45); filter: none; }
#vpanel .tyn.has .tym { filter: none; box-shadow: inset 0 0 0 3px var(--bc), 0 0 14px color-mix(in srgb, var(--bc) 45%, transparent), 0 3px 0 rgba(0,0,0,.45); }
#vpanel .tyn.sel .tym { transform: scale(1.12); outline: 3px solid #f4e7c8; outline-offset: 3px; }
#vpanel .tyn:hover .tym { transform: scale(1.08); }
#vpanel .tyn b { margin-top: 3px; font: 700 12px "Fraunces", serif; color: #e8dcbc; text-align: center; line-height: 1.1; white-space: nowrap; }
#vpanel .tyn.st-shut b { color: #8a8068; }
#vpanel .tyr { display: flex; gap: 3px; margin-top: 4px; }
#vpanel .tyr i { width: 9px; height: 9px; border-radius: 50%; background: rgba(0,0,0,.5); box-shadow: inset 0 0 0 1.5px rgba(200,184,144,.35); }
#vpanel .tyr i.on { background: var(--bc); box-shadow: 0 0 5px var(--bc); }
#vpanel .tydet { display: grid; grid-template-columns: 74px 1fr auto; gap: 14px; align-items: center; min-height: 96px; padding: 10px 14px; border-radius: 14px; background: linear-gradient(180deg, #e8d9b0, #d4c090); color: #433221; box-shadow: inset 0 0 0 2px rgba(38,48,24,.35), 0 3px 0 rgba(0,0,0,.4); }
#vpanel .tydet .tym.big { width: 70px; height: 70px; box-shadow: inset 0 0 0 3px var(--bc), 0 3px 0 rgba(0,0,0,.35); }
#vpanel .tyinfo small { font-size: 12px; color: #8f6a46; }
#vpanel .tyinfo h3 { margin: 2px 0 4px; font: 800 22px "Fraunces", serif; color: #322619; }
#vpanel .tyinfo h3 em { font-style: normal; font-size: 16px; color: #795a3b; margin-left: 6px; }
#vpanel .tyinfo p { margin: 2px 0; font-size: 14px; color: #433221; }
#vpanel .tyinfo p.nx { color: #6a4f34; font-weight: 700; }
#vpanel .tyact { display: flex; flex-direction: column; gap: 6px; align-items: stretch; min-width: 170px; }
#vpanel .tywhy { font-size: 12px; color: #81603f; text-align: center; }

/* the Training Yard: ability variants and alterations (NOTES 156) */
#vpanel .tvrows { flex: 1; display: flex; flex-direction: column; gap: 8px; min-height: 0; overflow-y: auto; padding-right: 4px; }
#vpanel .tvrow { display: grid; grid-template-columns: 150px 1fr; align-items: center; gap: 10px; padding: 6px 10px; border-radius: 14px; background: linear-gradient(90deg, color-mix(in srgb, var(--bc) 14%, rgba(38,48,24,.6)), rgba(38,48,24,.45)); box-shadow: inset 0 0 0 1.5px color-mix(in srgb, var(--bc) 26%, transparent), 0 2px 0 rgba(0,0,0,.35); }
#vpanel .tvrow header { display: grid; grid-template-columns: 30px 1fr; align-items: center; column-gap: 8px; }
#vpanel .tvrow header i { grid-row: span 2; width: 30px; height: 30px; border-radius: 8px; display: grid; place-items: center; font: 800 16px "Fraunces", serif; font-style: normal; color: #271d13; background: var(--bc); box-shadow: 0 2px 0 rgba(0,0,0,.45); }
#vpanel .tvrow header b { font: 800 16px "Fraunces", serif; color: #f4e7c8; line-height: 1.1; }
#vpanel .tvrow header span { font-size: 12px; color: #c8b890; }
#vpanel .tvrow.shut { filter: saturate(.55); }
#vpanel .tvcards { display: flex; align-items: center; gap: 6px; }
#vpanel .tvsep { width: 2px; align-self: stretch; margin: 6px 6px; background: rgba(200,184,144,.25); border-radius: 2px; }
#vpanel .tvc { width: 92px; display: flex; flex-direction: column; align-items: center; gap: 2px; padding: 5px 2px 4px; border-radius: 12px; cursor: pointer; transition: background .12s; }
#vpanel .tvc:hover { background: rgba(255,240,200,.07); }
#vpanel .tvc.sel { background: rgba(255,240,200,.13); box-shadow: inset 0 0 0 2px #f4e7c8; }
#vpanel .tvc b { font: 700 12px "Fraunces", serif; color: #e8dcbc; text-align: center; line-height: 1.1; }
#vpanel .tvc small { font-size: 11px; color: #a89c80; }
#vpanel .tvc.fit small { color: #d8f090; font-weight: 700; } #vpanel .tvc.own small { color: #d3c3ad; }
#vpanel .tvm { width: 46px; height: 46px; border-radius: 50%; display: grid; place-items: center; background: radial-gradient(circle at 40% 35%, color-mix(in srgb, var(--mc) 55%, #fff), var(--mc) 70%); box-shadow: inset 0 -3px 0 rgba(0,0,0,.25), 0 2px 0 rgba(0,0,0,.45); filter: grayscale(.85) brightness(.6); }
#vpanel .tvm svg { width: 28px; height: 28px; }
#vpanel .tvm.lit { filter: none; box-shadow: inset 0 -3px 0 rgba(0,0,0,.25), 0 0 12px color-mix(in srgb, var(--mc) 50%, transparent), 0 2px 0 rgba(0,0,0,.45); }
#vpanel .tvc.fit .tvm { outline: 3px solid #d8f090; outline-offset: 2px; }
#vpanel .tydet .tvm.big { width: 70px; height: 70px; } #vpanel .tydet .tvm.big svg { width: 42px; height: 42px; }
#vpanel .tywhy.ok { color: #6a4f34; font-weight: 700; }

/* the Jeweler (NOTES 130) */
#vpanel .vp-card.k-gunshop { --acc: #ffd24d; }
#vpanel .jw { display: grid; grid-template-columns: 300px 1fr; flex: 1; width: 100%; height: 100%; min-height: 0; color: #f0e4c4; }
#vpanel .jwside { display: flex; flex-direction: column; gap: 8px; padding: 14px; border-right: 2px solid rgba(0,0,0,.35); background: radial-gradient(ellipse at 50% 10%, rgba(255,210,77,.10), rgba(0,0,0,0) 60%), rgba(0,0,0,.18); overflow-y: auto; min-height: 0; }
#vpanel .jwside h4 { margin: 2px 0 0; font: 700 15px "Fraunces", serif; color: #e8d070; }
#vpanel .jwworn { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
#vpanel .jwslot { display: flex; flex-direction: column; align-items: center; justify-content: center; min-height: 118px; padding: 6px; border-radius: 50% 50% 14px 14px / 40% 40% 14px 14px; background: radial-gradient(circle at 50% 38%, rgba(38,48,24,.9), rgba(38,48,24,.9)); box-shadow: inset 0 0 0 2px rgba(200,170,110,.28), inset 0 4px 12px rgba(0,0,0,.6); text-align: center; }
#vpanel .jwslot:nth-child(3) { grid-column: 1 / 3; min-height: 104px; }
#vpanel .jwslot i { font: 700 13px "Fraunces", serif; font-style: normal; color: #9d754d; border: 2px dashed rgba(200,170,110,.25); border-radius: 50%; width: 58px; height: 58px; display: grid; place-items: center; }
#vpanel .jwslot b { margin-top: 4px; font: 700 13px "Fraunces", serif; color: #e8dcbc; }
#vpanel .jwslot small { font-size: 11px; color: #c8e090; }
#vpanel .jwslot.full { cursor: pointer; box-shadow: inset 0 0 0 2px #e8c860, 0 0 12px rgba(232,200,96,.25), inset 0 4px 12px rgba(0,0,0,.5); }
#vpanel .jwslot.full:hover { filter: brightness(1.12); }
#vpanel .jwpouch { display: grid; grid-template-columns: repeat(5, 1fr); gap: 4px; padding: 8px; border-radius: 12px; background: rgba(0,0,0,.25); }
#vpanel .jwm { position: relative; display: grid; place-items: center; height: 46px; border-radius: 10px; background: rgba(255,255,255,.04); cursor: help; }
#vpanel .jwm.none img { filter: grayscale(1) brightness(.35); }
#vpanel .jwm b { position: absolute; right: 3px; bottom: 1px; font: 800 12px "Fraunces", serif; color: #fff4d0; text-shadow: 0 1px 2px #000; }
#vpanel .jwm.none b { color: #8c6845; }
#vpanel .jwhint { margin: 0; font-size: 12px; color: #a89c80; }
#vpanel .jwmain { display: flex; flex-direction: column; min-height: 0; padding: 12px 14px; gap: 10px; }
#vpanel .jwtabs { display: flex; gap: 8px; }
#vpanel .jwtabs .vp-tab { padding: 7px 18px; font: 700 16px "Fraunces", serif; cursor: pointer; }
#vpanel .jwtabs .vp-tab.on { background: linear-gradient(180deg, #c89a3a, #8a6420); color: #fff4d0; }
#vpanel .jwgrid { flex: 1; display: grid; grid-template-columns: repeat(3, 1fr); grid-auto-rows: min-content; gap: 10px; overflow-y: auto; min-height: 0; padding-right: 4px; }
#vpanel .jwc { display: flex; flex-direction: column; gap: 7px; padding: 10px; border-radius: 14px; background: linear-gradient(180deg, rgba(38,48,24,.9), rgba(38,48,24,.9)); box-shadow: 0 3px 0 rgba(18,12,6,.5); }
#vpanel .jwc.own { box-shadow: inset 0 0 0 2px rgba(232,200,96,.55), 0 2px 0 rgba(0,0,0,.4); }
#vpanel .jwtop { display: flex; gap: 8px; align-items: center; }
#vpanel .jwtop img { flex: none; filter: drop-shadow(0 3px 3px rgba(0,0,0,.5)); }
#vpanel .jwtop h5 { margin: 0; font: 800 16px "Fraunces", serif; color: #f4e7c8; }
#vpanel .jwtop p { margin: 2px 0; font-size: 13px; color: #c8e090; }
#vpanel .jwown { font-size: 12px; color: #e8d070; }
#vpanel .jwcost { display: flex; flex-wrap: wrap; gap: 4px; }
#vpanel .jwcost span { display: inline-flex; align-items: center; gap: 2px; padding: 1px 7px 1px 2px; border-radius: 10px; font: 700 12px "Fraunces", serif; color: #c89080; background: rgba(0,0,0,.3); }
#vpanel .jwcost span.ok { color: #c8f0a0; }
#vpanel .jwcost span.g { padding-left: 7px; }
#vpanel .lxwarn { margin: 8px 0; padding: 8px 10px; border-radius: 10px; background: rgba(200,60,40,.18); box-shadow: inset 0 0 0 1.5px rgba(255,120,90,.45); color: #f6dccf; font-size: 13px; line-height: 1.35; } #vpanel .lxwarn b { color: #ffb09a; }
#vpanel .jwrank { margin-top: 8px; padding-top: 8px; border-top: 1px solid rgba(232,220,188,.12); display: flex; flex-direction: column; gap: 6px; } #vpanel .jwrank b { font-size: 13px; color: #f2cf6a; } #vpanel .jwrank.top b { color: #a8e070; } #vpanel .jwrank .vp-btn { align-self: flex-start; }
#vpanel .jwbtns { display: flex; gap: 6px; }
#vpanel .jwbtns .vp-btn { flex: 1; padding: 6px 0; font-size: 15px; }

/* spores as the money (NOTES 133) */
#vpanel .spcoin { display: inline-flex; vertical-align: middle; margin: 0 2px; }
#vpanel .vp-card.uk-cab .vp-purse b { color: #d8f0a0; }

`;
let done = false;
export function villageTheme() { if (done) return; done = true; ukInject(); const s = document.createElement('style'); s.textContent = CSS; document.head.appendChild(s); }
