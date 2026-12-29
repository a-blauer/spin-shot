// The portal's window (NOTES 121) in the village's earthy kit (ui_kit.js): a bark frame with vines, a carved name board,
// moss beds for each section, leaf-green buttons. The level step is a wall of postcards, one picture of each destination
// (public/ui/levels/<key>.webp, photographed in the game), grouped by region down the valley, with the picked one large
// at the top. The loadout shows each class as its gnome and each gun as its picture. Overrides index.html's #lobby rules.
import { ukInject } from './ui_kit.js';
const CSS = `
#lobby.uk-cab { inset: calc(4.5 * var(--vh)) calc(4.5 * var(--vw)); border: 0 !important; border-radius: 22px; padding: 22px 24px 0; font-size: 17px; overflow: visible;
  box-shadow: 0 0 0 4px #1e150c, 0 0 0 100vmax rgba(26,18,10,.62), 0 26px 60px rgba(0,0,0,.7) !important;
  background: linear-gradient(180deg, #4b3622, #38271a) !important; }
#lobby.uk-cab .lbh { gap: 16px; } #lobby.uk-cab .lbh .grow { flex: 1; }
#lobby.uk-cab .lbh .uk-sign h1 { font-size: 34px; }
#lobby.uk-cab .lbrank { font: 700 18px "Fraunces", serif; color: #f4e7c8; text-align: right; } #lobby.uk-cab .lbrank i { display: block; font: 600 14px "Nunito", sans-serif; font-style: normal; color: #c8c098; }
#lobby.uk-cab .lbwrap { margin-top: 16px; grid-template-columns: 280px 1fr; }
#lobby.uk-cab section { border-radius: 16px; padding: 14px 16px; background: radial-gradient(40% 30% at 20% 20%, rgba(160,200,110,.07), rgba(0,0,0,0)), radial-gradient(120% 90% at 50% 0%, rgba(255,255,255,.04), rgba(0,0,0,0) 60%), #3a2b1c;
  box-shadow: inset 0 2px 12px rgba(0,0,0,.65), inset 0 0 0 1px rgba(0,0,0,.5), 0 0 0 2px rgba(222,204,158,.25); }
#lobby.uk-cab h3 { color: #f0e2b8; border-bottom: 0; font-size: 21px; display: flex; align-items: center; gap: 10px; }
#lobby.uk-cab h3::after { content: ""; flex: 1; height: 2px; border-radius: 2px; background: linear-gradient(90deg, rgba(222,204,158,.65), transparent); }
#lobby.uk-cab .lbgl { color: #c5af93; }
#lobby.uk-cab .lbg { border-top-color: rgba(222,204,158,.15); }
#lobby.uk-cab .lbpick { background: linear-gradient(180deg, rgba(122,92,58,.35), rgba(38,48,24,.45)); border: 2px solid rgba(0,0,0,0); border-radius: 12px; box-shadow: 0 3px 0 rgba(18,12,6,.5); }
/* (NOTES 293) the guns: a row of your guns to pick from, and beneath it each slot with the gun's mods, hybrid and keystone */
#lobby.uk-cab .lbguns { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 8px; }
#lobby.uk-cab .lbgun { position: relative; cursor: pointer; display: flex; flex-direction: column; align-items: center; padding: 6px 8px 8px; border-radius: 12px; background: linear-gradient(180deg, rgba(122,92,58,.35), rgba(38,48,24,.45)); box-shadow: inset 0 3px 0 var(--rc), inset 0 1px 0 rgba(255,220,170,.12); border: 2px solid transparent; }
#lobby.uk-cab .lbgun .gnew { position: absolute; right: 7px; top: 9px; padding: 1px 9px; border-radius: 9px; background: #ffcf4a; color: #2a1a0a; font: 900 13px "Nunito", sans-serif; font-style: normal; }
#lobby.uk-cab .lbgun:hover { background: linear-gradient(180deg, rgba(122,92,58,.45), rgba(38,48,24,.5)); }
#lobby.uk-cab .lbsp { margin: 6px 0 0; font: 600 14px "Nunito", sans-serif; color: #c8bc98; } #lobby.uk-cab .lbsp b { color: #ffcd7a; }   /* (NOTES 305) */
#lobby.uk-cab .lbgun.leg { background: linear-gradient(180deg, rgba(150,95,20,.55), rgba(70,35,10,.6)); box-shadow: inset 0 3px 0 #ffcd5a, 0 0 12px rgba(255,190,70,.35); } #lobby.uk-cab .lbgun.leg b { color: #ffd76a; }
#lobby.uk-cab .lbgun.in { border-color: #9fd060; background: linear-gradient(180deg, rgba(222,204,158,.32), rgba(26,18,10,.3)); }
#lobby.uk-cab .lbgun img { width: 112px; height: 56px; object-fit: contain; filter: drop-shadow(0 3px 3px rgba(0,0,0,.6)); }
#lobby.uk-cab .lbgun .rrw, #lobby.uk-cab .lbslot .rrw { font-style: normal; font-weight: 800; color: var(--rc); }   /* (NOTES 479) how rare a gun is */
#lobby.uk-cab .lbgun b { font: 700 15.5px "Nunito", sans-serif; color: #f4e7c8; white-space: nowrap; }
#lobby.uk-cab .lbgun span { font-size: 12.5px; color: #c8c098; white-space: nowrap; }
#lobby.uk-cab .lbgun u { text-decoration: none; position: absolute; top: 6px; right: 8px; font: 800 11.5px "Nunito", sans-serif; color: #e8d070; }
#lobby.uk-cab .lbgun .pk { position: absolute; top: 6px; left: 8px; font-style: normal; display: inline-flex; align-items: center; justify-content: center; width: 20px; height: 20px; border-radius: 50%; background: #ffcd5a; color: #2f2317; font: 900 12.5px "Nunito", sans-serif; }
#lobby.uk-cab .lbslots { display: grid; grid-template-columns: repeat(auto-fit, minmax(330px, 1fr)); gap: 12px; margin-top: 12px; align-items: start; }
#lobby.uk-cab .lbslot { cursor: pointer; border-radius: 14px; padding: 10px 12px 12px; background: #46562c; box-shadow: inset 4px 0 0 var(--rc), 0 2px 0 rgba(0,0,0,.45); border: 2px solid transparent; display: flex; flex-direction: column; gap: 10px; }
#lobby.uk-cab .lbslot.on { border-color: #ffcd5a; box-shadow: inset 4px 0 0 var(--rc), 0 0 16px rgba(255,205,90,.25); }
#lobby.uk-cab .lbslot.fixed { cursor: default; opacity: .9; }
#lobby.uk-cab .lbsh { display: grid; grid-template-columns: auto 1fr; grid-template-rows: auto auto; column-gap: 12px; align-items: center; }
#lobby.uk-cab .lbsh em { grid-column: 1 / -1; font-style: normal; font: 800 12.5px "Nunito", sans-serif; color: #baa07e; margin-bottom: 2px; }
#lobby.uk-cab .lbslot.on .lbsh em { color: #ffcd5a; }
#lobby.uk-cab .lbsh img { width: 120px; height: 60px; object-fit: contain; filter: drop-shadow(0 3px 3px rgba(0,0,0,.6)); }
#lobby.uk-cab .lbsh b { display: block; font: 900 20px "Fraunces", serif; color: #f4e7c8; }
#lobby.uk-cab .lbsh span { display: block; font-size: 13.5px; color: #c8c098; white-space: pre-wrap; }
#lobby.uk-cab .lbsocks { display: grid; grid-template-columns: repeat(auto-fill, minmax(140px, 1fr)); gap: 6px; }
#lobby.uk-cab .lbsock { display: flex; align-items: center; gap: 8px; padding: 5px 8px; border-radius: 10px; background: rgba(0,0,0,.28); min-height: 40px; }
#lobby.uk-cab .lbsock > svg, #lobby.uk-cab .lbsock > img, #lobby.uk-cab .lbsock > span:first-child { flex: none; width: 30px; height: 30px; }
#lobby.uk-cab .lbsock.full { box-shadow: inset 3px 0 0 var(--h); } #lobby.uk-cab .lbsock .modart { flex: none; width: 30px; height: 30px; object-fit: contain; }
#lobby.uk-cab .lbsock b { display: block; font: 700 13.5px "Nunito", sans-serif; color: #f4e7c8; line-height: 1.15; }
#lobby.uk-cab .lbsock span { display: block; font-size: 12px; color: #c5af93; }
#lobby.uk-cab .lbsock.empty { background: transparent; box-shadow: inset 0 0 0 1.5px rgba(232,220,188,.22); } #lobby.uk-cab .lbsock.empty b { color: #c8bc98; } #lobby.uk-cab .lbsock.empty span { color: #9a8f86; }
#lobby.uk-cab .lbsock.shut { background: rgba(0,0,0,.18); grid-column: 1 / -1; } #lobby.uk-cab .lbsock.shut b { color: #9a8f86; } #lobby.uk-cab .lbsock.shut span { color: #8a8070; }
#lobby.uk-cab .lbsock.shut svg { width: 16px; height: 16px; margin: 0 7px; }
#lobby.uk-cab .lbxs { display: flex; flex-wrap: wrap; gap: 6px; }
#lobby.uk-cab .lbx { font: 700 12.5px "Nunito", sans-serif; padding: 3px 10px; border-radius: 999px; background: rgba(0,0,0,.3); color: #e8dcc0; }
#lobby.uk-cab .lbx.hy { color: #ffc27a; } #lobby.uk-cab .lbx.key { color: #ffcd5a; } #lobby.uk-cab .lbx.leg { color: #ffd88a; box-shadow: inset 0 0 0 1px #e0a040; } #lobby.uk-cab .lbx.evo { color: #9fe0ff; } #lobby.uk-cab .lbx.dim { color: #9a8f86; }
#lobby.uk-cab .lbpick:hover { background: linear-gradient(180deg, rgba(122,92,58,.45), rgba(38,48,24,.5)); }
#lobby.uk-cab .lbpick.sel { border-color: #9fd060; background: linear-gradient(180deg, rgba(222,204,158,.32), rgba(26,18,10,.3)); box-shadow: 0 0 14px rgba(222,204,158,.3), inset 0 1px 0 rgba(220,255,180,.2); }
#lobby.uk-cab .lbpick span { color: #c8c098; }
#lobby.uk-cab .lbpick b > svg, #lobby.uk-cab .lbpick b > img { display: block; margin: 0 auto 4px; }
#lobby.uk-cab .lbpick b > img { width: 132px; height: 72px; object-fit: contain; filter: drop-shadow(0 3px 3px rgba(0,0,0,.6)); }
#lobby.uk-cab .lbpick[data-cls], #lobby.uk-cab .lbpick[data-w] { text-align: center; position: relative; } #lobby.uk-cab .lbpick[data-w] .pk { position: absolute; left: 6px; top: 6px; }
#lobby.uk-cab button { font-family: "Fraunces", Georgia, serif; font-weight: 700; color: #2b2015; background: #93bf3f; border-radius: 12px; box-shadow: inset 0 2px 0 rgba(255,255,255,.45), 0 4px 0 #557521; }
#lobby.uk-cab button.alt, #lobby.uk-cab #lbback { background: #7a5a37; color: #f4e7c8; box-shadow: inset 0 2px 0 rgba(255,255,255,.14), 0 4px 0 #3d2a17; }
#lobby.uk-cab button:disabled { background: #443322; color: #8a7a62; box-shadow: none; }
#lobby.uk-cab input { background: #2e2216; border-color: rgba(222,204,158,.4); border-radius: 8px; }
#lobby.uk-cab .lbrow { border-left-color: #886643; background: rgba(0,0,0,.2); border-radius: 0 8px 8px 0; } #lobby.uk-cab .lbrow.me { border-left-color: #b8e070; }
#lobby.uk-cab .lbcode { border-color: #9fd060; background: #2e2216; border-radius: 10px; }
#lobby.uk-cab .lbfoot { margin: 0 -24px; padding: 14px 24px 16px; background: linear-gradient(180deg, #56402b, #382a1b); border-top: 0; border-radius: 0 0 22px 22px; box-shadow: inset 0 2px 0 rgba(255,220,170,.15), 0 -3px 0 #1e160f; }
#lobby.uk-cab .lbsum span { border-left-color: rgba(222,204,158,.4); }
#lobby.uk-cab .lbsum span.gold, #lobby.uk-cab .gold { color: #e8d070; }
#lobby.uk-cab .lbstart { font-size: 26px; padding: 10px 40px; }
#lobby.uk-cab canvas#lbline { border-radius: 12px; }
/* the level postcards */
#lobby.uk-cab .lvfeat { display: grid; grid-template-columns: minmax(300px, 1.15fr) 1fr; grid-template-areas: "ph info" "give give"; gap: 16px 22px; align-items: start; }
#lobby.uk-cab .lvfeat .ph { grid-area: ph; } #lobby.uk-cab .lvinfo { grid-area: info; } #lobby.uk-cab .lvfeat .lvgive { grid-area: give; margin-top: 0; }
@media (min-width: 1700px) { #lobby.uk-cab .lvfeat { grid-template-columns: minmax(300px, min(44%, 860px)) 1fr; grid-template-areas: "ph info" "ph give"; grid-template-rows: auto 1fr; } }
#lobby.uk-cab .lvfeat .ph { position: relative; border-radius: 12px; overflow: hidden; aspect-ratio: 16 / 9; box-shadow: 0 0 0 3px #e8dcbc, 0 0 0 5px #433221, 0 10px 20px rgba(0,0,0,.5); transform: rotate(-.6deg); }
#lobby.uk-cab .lvfeat .ph img { width: 100%; height: 100%; object-fit: cover; display: block; }
#lobby.uk-cab .lvgive { display: grid; grid-template-columns: repeat(auto-fit, minmax(230px, 1fr)); gap: 12px; margin-top: 16px; align-items: start; }
#lobby.uk-cab .lgcard { padding: 12px 14px; border-radius: 14px; background: linear-gradient(180deg, rgba(38,48,24,.85), rgba(38,48,24,.85)); box-shadow: 0 3px 0 rgba(18,12,6,.5); }
#lobby.uk-cab .lgcard h4 { margin: 0 0 8px; font: 800 17px "Fraunces", serif; color: #f2cf6a; }
#lobby.uk-cab .lgcard.here h4 { color: #a8e070; } #lobby.uk-cab .lgcard.every h4 { color: #9fd0ff; }
#lobby.uk-cab .lbhard { margin-top: 10px; display: flex; flex-direction: column; gap: 6px; } #lobby.uk-cab .lbendless.lbhardb.on, #lobby.uk-cab .lbendless.lbhardb { background: linear-gradient(180deg, #ffb040, #c46a10); color: #221910; } #lobby.uk-cab .lbendless.lbhardb:not(.on) { background: linear-gradient(180deg, #745639, #433221); color: #ffd9a0; } #lobby.uk-cab .lbhardb[disabled] { opacity: .5; }
#lobby.uk-cab .lbgems { display: flex; gap: 6px; flex-wrap: wrap; } #lobby.uk-cab .lbgems span { display: inline-flex; align-items: center; gap: 3px; padding: 2px 8px 2px 3px; border-radius: 10px; background: rgba(0,0,0,.3); font: 700 13px sans-serif; color: #ff9a8a; } #lobby.uk-cab .lbgems span.ok { color: #a8e070; } #lobby.uk-cab .lbgems img { width: 26px; height: 26px; }
#lobby.uk-cab .lgcard.fav { grid-column: 1 / -1; } #lobby.uk-cab .lgcard.fav h4 { color: #ffb77a; } #lobby.uk-cab .lgmods { display: flex; flex-wrap: wrap; gap: 6px; }
#lobby.uk-cab .lgmods span { display: inline-flex; align-items: center; gap: 6px; padding: 3px 11px 3px 4px; border-radius: 999px; background: rgba(0,0,0,.3); font: 600 13px "Fraunces", serif; color: #f2e8d5; box-shadow: inset 0 0 0 1.5px rgba(232,220,188,.12); }
#lobby.uk-cab .lgmods span.got { box-shadow: inset 0 0 0 1.5px #a8e070; } #lobby.uk-cab .lgmods .modart { width: 26px; height: 26px; }
#lobby.uk-cab .lgcard .lgnote { margin: 8px 0 0; font-size: 12px; color: #c8b896; }
#lobby.uk-cab .lgrow { display: flex; align-items: center; gap: 10px; padding: 5px 6px; border-radius: 10px; }
#lobby.uk-cab .lgrow + .lgrow { border-top: 1px dashed rgba(232,220,188,.12); }
#lobby.uk-cab .lgrow b { display: block; font: 700 15px "Fraunces", serif; color: #f4e7c8; line-height: 1.15; }
#lobby.uk-cab .lgrow span { font-size: 12.5px; color: #c8bc98; }
#lobby.uk-cab .lgrow .ok { margin-left: auto; font-style: normal; color: #a8e070; font-weight: 900; }
#lobby.uk-cab .lgrow.got b { color: #c8e8a0; }
#lobby.uk-cab .lggun { width: 74px; height: 40px; object-fit: contain; flex: none; filter: drop-shadow(0 2px 2px rgba(0,0,0,.6)); }
#lobby.uk-cab .lgpic { width: 64px; height: 36px; object-fit: cover; border-radius: 6px; flex: none; box-shadow: 0 0 0 2px #e8dcbc; }
#lobby.uk-cab .lgitem { width: 40px; height: 40px; object-fit: contain; flex: none; filter: drop-shadow(0 2px 2px rgba(0,0,0,.6)); }
#lobby.uk-cab .lgic { width: 40px; height: 40px; flex: none; display: grid; place-items: center; border-radius: 50%; font-size: 20px; background: rgba(0,0,0,.3); color: #f2cf6a; } #lobby.uk-cab .lgic.pic { background: none; } #lobby.uk-cab .lgic .modart, #lobby.uk-cab .lgic.pic svg { width: 42px; height: 42px; } #lobby.uk-cab .lgic svg { width: 26px; height: 26px; }
#lobby.uk-cab .lgic.sp { color: #a8e070; } #lobby.uk-cab .lgic.md { color: #8affc1; } #lobby.uk-cab .lgic.cl { color: #ffb0d0; } #lobby.uk-cab .lgic.bs { color: #ff8a7a; } #lobby.uk-cab .lgic.town { color: #f2cf6a; }
#lobby.uk-cab .lgcos { margin-top: 6px; }
#lobby.uk-cab .lgcl { display: flex; justify-content: space-between; align-items: baseline; padding: 0 6px 6px; }
#lobby.uk-cab .lgcl b { font: 700 15px "Fraunces", serif; color: #f4e7c8; } #lobby.uk-cab .lgcl span { font-size: 12.5px; color: #c8bc98; }
#lobby.uk-cab .lgthumbs { display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; }
#lobby.uk-cab .lgt { aspect-ratio: 1; border-radius: 10px; background: rgba(0,0,0,.3); overflow: hidden; box-shadow: inset 0 0 0 1.5px rgba(232,220,188,.12); }
#lobby.uk-cab .lgt img { width: 100%; height: 100%; object-fit: cover; opacity: 0; filter: grayscale(.5) brightness(.85); }
#lobby.uk-cab .lgt img.in { opacity: 1; } #lobby.uk-cab .lgt.got img { filter: none; } #lobby.uk-cab .lgt.got { box-shadow: inset 0 0 0 2px #a8e070; }
#lobby.uk-cab .lgnone { color: #c8bc98; font-size: 14px; margin: 4px 6px; }

#lobby.uk-cab .lvfeat h2 { font: 900 34px "Fraunces", serif; color: #f4e7c8; margin: 2px 0 4px; flex: none; line-height: 1.05; }
#lobby.uk-cab .lvfeat .rg { font: 700 14px "Nunito", sans-serif;  color: #c5af93; }
#lobby.uk-cab .lvfeat .tags { display: flex; gap: 8px; flex-wrap: wrap; margin: 10px 0; }
#lobby.uk-cab .lvfeat .tags i { font: 700 15px "Nunito", sans-serif; font-style: normal; padding: 3px 10px; border-radius: 10px; background: rgba(0,0,0,.3); color: #e8dcbc; box-shadow: inset 0 0 0 1.5px rgba(222,204,158,.45); }
#lobby.uk-cab .lbendless { display: inline-block; margin: 4px 10px 4px 0; padding: 8px 18px; border: 0; border-radius: 12px; cursor: pointer; font: 900 17px "Fraunces", serif; letter-spacing: .5px; color: #e8dcbc; background: linear-gradient(180deg, #634a31, #3c2d1e); box-shadow: inset 0 0 0 2px rgba(255,217,160,.42), 0 3px 0 #18120c; }
#lobby.uk-cab .lbendless.on { color: #1d290c; background: linear-gradient(180deg, #d8f0a0, #86b84a); box-shadow: 0 0 14px rgba(160,210,90,.42), 0 3px 0 #2c3d14; }
#lobby.uk-cab .lsb li em small { display: inline-block; width: 44px; margin-left: 10px; text-align: right; font-weight: 600; color: #b8a888; } #lobby.uk-cab .lsb h5.lshead { margin: 0 0 4px; display: flex; justify-content: flex-end; gap: 10px; font: 700 12px "Nunito", sans-serif; color: #b8a888;  } #lobby.uk-cab .lsb h5.lshead span:last-child { width: 44px; text-align: right; }   /* (NOTES 357) */
#lobby.uk-cab .lstabs { display: flex; gap: 6px; margin-bottom: 8px; } #lobby.uk-cab .lstabs button { flex: 1; padding: 5px 0; border-radius: 8px; border: 0; cursor: pointer; font: 700 16px "Nunito", sans-serif;  color: #e8dcbc; background: rgba(255,255,255,.08); } #lobby.uk-cab .lstabs button.on { color: #2e2216; background: #ffcf6a; }
#lobby.uk-cab .lsb li.grp span { display: block; margin-left: 0; font-size: 14px; }   /* (NOTES 356) */
#lobby.uk-cab .lsb { margin-top: 10px; padding: 10px 14px; border-radius: 10px; background: rgba(38,48,24,.45); box-shadow: inset 0 0 0 1.5px rgba(255,207,106,.35); } #lobby.uk-cab .lsb h4 { margin: 0 0 6px; font: 400 20px "Fraunces", serif; color: #ffcf6a;  }
#lobby.uk-cab .lsb ol { margin: 0 0 6px; padding-left: 22px; max-height: 220px; overflow: auto; } #lobby.uk-cab .lsb li { font: 600 16px "Nunito", sans-serif; color: #f2e8d5; padding: 1px 0; } #lobby.uk-cab .lsb li b { font-weight: 700; } #lobby.uk-cab .lsb li span { color: #b8a888; margin-left: 8px; } #lobby.uk-cab .lsb li em { float: right; font-style: normal; font-weight: 800; color: #ffcf6a; } #lobby.uk-cab .lsb li.me, #lobby.uk-cab .lsb li.me em { color: #9affc0; } #lobby.uk-cab .lsb li.dim { color: #b8a888; list-style: none; margin-left: -22px; }   /* (NOTES 353) */
#lobby.uk-cab .lbend { display: flex; align-items: center; margin-top: 6px; } #lobby.uk-cab .lbend .lbendless { flex: none; } #lobby.uk-cab .lbend .lbendtxt { font-size: 14px; line-height: 1.2; }
#lobby.uk-cab .lbendtxt { display: inline-block; vertical-align: middle; max-width: 420px; font: 600 15px "Nunito", sans-serif; color: #d8cab8; }
#lobby.uk-cab .lvfeat .tags i.boss { color: #ffb0a0; box-shadow: inset 0 0 0 1.5px rgba(220,80,60,.6); }
#lobby.uk-cab .lvfeat p { margin: 0; font-size: 16px; line-height: 1.45; color: #ddd4bc; }
#lobby.uk-cab .lvreg { margin-top: 4px; }
#lobby.uk-cab .lvreg h4 { margin: 8px 2px 8px; font: 700 14px "Nunito", sans-serif;  color: #c5af93; display: flex; align-items: center; gap: 8px; }
#lobby.uk-cab .lvreg h4::after { content: ""; flex: 1; height: 1px; background: linear-gradient(90deg, rgba(222,204,158,.5), transparent); }
#lobby.uk-cab .lvcards { display: grid; grid-template-columns: repeat(auto-fill, minmax(190px, 1fr)); gap: 14px; }
#lobby.uk-cab .lbpick.lvc { padding: 7px 7px 8px; min-width: 0; background: #ece0c0; color: #36281b; border-radius: 12px; box-shadow: 0 2px 0 rgba(0,0,0,.4), 0 6px 12px rgba(0,0,0,.3); border: 0; transition: transform .12s; }
#lobby.uk-cab .lbpick.lvc:nth-child(odd) { transform: rotate(-.8deg); } #lobby.uk-cab .lbpick.lvc:nth-child(even) { transform: rotate(.7deg); }
#lobby.uk-cab .lbpick.lvc:hover { transform: rotate(0) translateY(-3px); background: #f6ecd2; }
#lobby.uk-cab .lbpick.lvc.sel { box-shadow: 0 0 0 3px #9fd060, 0 0 18px rgba(160,220,90,.5), 0 6px 12px rgba(0,0,0,.3); transform: rotate(0); }
#lobby.uk-cab .lvc .ph { position: relative; aspect-ratio: 16 / 9; border-radius: 4px; overflow: hidden; background: #3a2b1c; }
#lobby.uk-cab .lvc .ph img { width: 100%; height: 100%; object-fit: cover; display: block; }
#lobby.uk-cab .lvc .ph .n { position: absolute; left: 6px; top: 6px; width: 26px; height: 26px; border-radius: 50%; display: grid; place-items: center; font: 900 14px "Fraunces", serif; color: #f4e7c8; background: rgba(38,48,24,.82); box-shadow: 0 0 0 1.5px rgba(232,220,188,.6); }
#lobby.uk-cab .lvc .ph .bs { position: absolute; right: 6px; top: 6px; font: 700 12px "Nunito", sans-serif;  padding: 1px 7px; border-radius: 8px; background: rgba(140,30,20,.88); color: #ffd8cc; }
#lobby.uk-cab .lvc .ph .ok { position: absolute; right: 6px; bottom: 6px; width: 24px; height: 24px; border-radius: 50%; background: #9f764e; display: grid; place-items: center; box-shadow: 0 2px 0 rgba(0,0,0,.4); }
#lobby.uk-cab .lvc.locked .ph img { filter: grayscale(.85) brightness(.45); }
#lobby.uk-cab .lvc .ph .lk { position: absolute; inset: 0; display: grid; place-items: center; }
#lobby.uk-cab .lbpick.lvc b { font: 900 16px "Fraunces", serif; margin-top: 6px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; color: #36281b; }
#lobby.uk-cab .lbpick.lvc span { color: #846241; font: 700 13px "Nunito", sans-serif; }
#lobby.uk-cab .lbpick.lvc.locked { opacity: 1; } #lobby.uk-cab .lbpick.lvc.locked b { color: #9b744d; }
#lobby.uk-cab .lbpick.lvc span.nx { color: #7a5b3c; }
@media (max-width: 900px) { #lobby.uk-cab { inset: 0; border-radius: 0; padding: 12px 12px 0; } #lobby.uk-cab .lvfeat { grid-template-columns: 1fr; } #lobby.uk-cab .lbfoot { margin: 0 -12px; border-radius: 0; } }
`;
let done = false;
export function lobbyTheme() { if (done) return; done = true; ukInject(); const s = document.createElement('style'); s.textContent = CSS; document.head.appendChild(s); }

// ---- the other windows (NOTES 125): the pause menu, the wardrobe, the title's buttons
const CSS2 = `
#pause { background: radial-gradient(80% 70% at 50% 40%, rgba(26,18,10,.45), rgba(26,18,10,.8)); }
#pause .pbox.uk-cab { border: 0; border-radius: 22px; padding: 26px 30px 24px; overflow: visible; max-height: none;
  background: linear-gradient(180deg, #4b3622, #38271a);
  box-shadow: 0 0 0 4px #1e150c, 0 26px 60px rgba(0,0,0,.7); }
#pause .pbox.uk-cab .pcols { max-height: calc(70 * var(--vh)); overflow-y: auto; padding: 14px 16px; border-radius: 16px; background: radial-gradient(120% 90% at 50% 0%, rgba(255,255,255,.04), rgba(0,0,0,0) 60%), #3a2b1c; box-shadow: inset 0 2px 12px rgba(0,0,0,.65), 0 0 0 2px rgba(222,204,158,.25); }
#pause .pbox.uk-cab h2 { font: 900 34px "Fraunces", serif; color: #f4e7c8; letter-spacing: .5px; margin: 0 0 14px; }
#pause .pbox.uk-cab .psec { font: 700 14px "Nunito", sans-serif;  color: #c5af93; display: flex; gap: 8px; align-items: center; }
#pause .pbox.uk-cab .psec::after { content: ""; flex: 1; height: 1px; background: linear-gradient(90deg, rgba(222,204,158,.5), transparent); }
#pause .pbox.uk-cab input[type=range] { accent-color: #9fd060; }
#pause .pbox.uk-cab button { font-family: "Fraunces", Georgia, serif; font-weight: 700; letter-spacing: .3px; border: 0 !important; border-radius: 12px; color: #f4e7c8 !important; background: #7a5a37 !important; box-shadow: inset 0 2px 0 rgba(255,255,255,.14), 0 4px 0 #3d2a17 !important; }
#pause .pbox.uk-cab .pbtns button:first-child { color: #2b2015 !important; background: #93bf3f !important; box-shadow: inset 0 2px 0 rgba(255,255,255,.45), 0 4px 0 #557521 !important; }
#pause .pbox.uk-cab button.danger { background: linear-gradient(180deg, #a84a3a, #6a2a1e) !important; }
#locker.uk-cab { inset: calc(4.5 * var(--vh)) calc(4.5 * var(--vw)); border: 0 !important; border-radius: 22px; padding: 22px 24px; overflow: visible !important;
  background: linear-gradient(180deg, #4b3622, #38271a) !important;
  box-shadow: 0 0 0 4px #1e150c, 0 0 0 100vmax rgba(26,18,10,.6), 0 26px 60px rgba(0,0,0,.7) !important; }
#locker.uk-cab .ph { display: flex; align-items: center; gap: 12px; } #locker.uk-cab .ph .grow { flex: 1; }
#locker.uk-cab .lwrap { margin-top: 14px; }
#locker.uk-cab .lleft, #locker.uk-cab .lscroll { border-radius: 16px; background: radial-gradient(120% 90% at 50% 0%, rgba(255,255,255,.04), rgba(0,0,0,0) 60%), #3a2b1c; box-shadow: inset 0 2px 12px rgba(0,0,0,.65), 0 0 0 2px rgba(222,204,158,.25); }
#locker.uk-cab .lscroll { padding: 12px 14px; }
#locker.uk-cab button { font-family: "Fraunces", Georgia, serif; font-weight: 700; border: 0; border-radius: 12px; color: #2b2015; background: #93bf3f; box-shadow: inset 0 2px 0 rgba(255,255,255,.45), 0 4px 0 #557521; }
#locker.uk-cab button.alt, #locker.uk-cab .ltab { color: #f4e7c8; background: #7a5a37; box-shadow: inset 0 2px 0 rgba(255,255,255,.14), 0 4px 0 #3d2a17; }
#locker.uk-cab .ltab.on { color: #2b2015; background: #93bf3f; box-shadow: inset 0 2px 0 rgba(255,255,255,.45), 0 4px 0 #557521; }
#locker.uk-cab .lsl, #locker.uk-cab .litem { border-radius: 12px; background: #46562c; border-left-color: #9f764e; box-shadow: 0 3px 0 rgba(18,12,6,.55); }
#locker.uk-cab .litem.sel { box-shadow: 0 0 0 2.5px #9fd060, 0 0 14px rgba(160,220,90,.35); }
#locker.uk-cab input[type=range] { accent-color: #9fd060; }
#locker.uk-cab .lsec { color: #c5af93; }
#title .menu button { font-family: "Fraunces", Georgia, serif; font-weight: 900; letter-spacing: .5px; border-radius: 14px; color: #f4e7c8;
  background: repeating-linear-gradient(0deg, rgba(0,0,0,0) 0 6px, rgba(0,0,0,.1) 6px 7px), linear-gradient(180deg, #856341, #5c452e); box-shadow: inset 0 2px 0 rgba(255,220,170,.25), inset 0 -3px 0 rgba(0,0,0,.35), 0 4px 0 #1e160f, 0 8px 16px rgba(0,0,0,.45); }
#title .menu #playbtn { color: #2b2015; background: #93bf3f; box-shadow: inset 0 2px 0 rgba(255,255,255,.45), 0 4px 0 #557521, 0 8px 16px rgba(0,0,0,.45); }
#claim .cbox.uk-cab { border: 0; border-radius: 22px; overflow: visible; margin-top: calc(7 * var(--vh));
  background: linear-gradient(180deg, #4b3622, #38271a);
  box-shadow: 0 0 0 4px #1e150c, 0 26px 60px rgba(0,0,0,.7), 0 0 60px rgba(160,220,90,.25); }
#claim .cbox.uk-cab .ck { color: #b8e070;  }
#claim .cbox.uk-cab h3 { font-family: "Fraunces", Georgia, serif; font-weight: 900; color: #f4e7c8; }
#claim .cbox.uk-cab .citem { border-radius: 12px; background: radial-gradient(120% 90% at 50% 0%, rgba(255,255,255,.05), rgba(0,0,0,0) 60%), #3a2b1c; box-shadow: inset 0 2px 10px rgba(0,0,0,.6); }
#claim .cbox.uk-cab #cok { font-family: "Fraunces", Georgia, serif; font-weight: 900; color: #2b2015; background: #93bf3f; border: 0; border-radius: 12px; box-shadow: inset 0 2px 0 rgba(255,255,255,.45), 0 4px 0 #557521; }
@media (max-width: 900px) { #locker.uk-cab { inset: 0; border-radius: 0; } }
`;
let done2 = false;
export function menusTheme() { if (done2) return; done2 = true; ukInject(); const s = document.createElement('style'); s.textContent = CSS2; document.head.appendChild(s); }
