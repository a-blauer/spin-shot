// The Mutation Bench (NOTES 112, 114, 116-118): weapon and character mods, as a naturalist's specimen cabinet in the
// Mycelarium. On the left, what you can fit mods to: you (your class) and your guns, each with its picture and level.
// In the middle, the one picked, on the felt: its picture, its level ring, its special, and its sockets. Below, the
// specimen drawer: every mod as a tag with its own illustration (mod_art.js), its rank in spores, rank up and fit.
import { keepScroll } from './ui_scroll.js';
import { Meta } from './meta.js';
import { MOD_MAX, modCost, modCostOf, modLine, modSlots, slotCap, SLOT_AT, RECYCLE, GUN_MAX, GUN_MODS, BODY_MODS, BODY_SLOT_AT, bodySlots, SPELL_MODS, SPELL_SLOT_AT, spellSlots, XPB, itemPic } from './mods.js';
import { DATA, RARITY_HEX } from './data.js';
import { SIG, sigCore, READS } from './signatures.js';
import { modOf, modRegion, REGION_NAME, KEY_MODS, KEY_AT, gunDamage, GUN_DMG, SHARD_GUN_MAX } from './mods.js';
import { modNote, keyNote } from './modfit.js';
import { CLASSES } from './classes.js';
import { modArt, MOD_HUE, MOD_FAMILY } from './mod_art.js';
import { FUSIONS, TRIOS, duoOf } from './cores.js';
import { UNLOCK_AT } from './meta.js';
import { ukInject, ukCorners, ukLock, ukSpore, ukRing, ukGnome, ukIvy, clsArt } from './ui_kit.js';

const CSS = `
#mb { display: none; position: fixed; inset: 0; z-index: 8; background: radial-gradient(80% 70% at 50% 40%, rgba(20,40,30,.55), rgba(6,10,8,.88)); cursor: default; align-items: center; justify-content: center; }
#mb.on { display: flex; }
#mb .uk-cab { --acc: #8affc1; width: min(1220px, 92vw); height: min(830px, 90vh); display: flex; flex-direction: column; gap: 12px; }
#mb header { display: flex; align-items: center; gap: 16px; }
#mb header .grow { flex: 1; }
#mb .jar { display: flex; align-items: center; gap: 10px; padding: 6px 14px 6px 8px; border-radius: 30px; background: rgba(26,18,10,.6); box-shadow: inset 0 0 0 1.5px rgba(138,255,193,.35), 0 0 18px rgba(138,255,193,.15); }
#mb .body { flex: 1; min-height: 0; display: grid; grid-template-columns: 250px 1fr; gap: 14px; }
/* the rack of things to mod */
#mb .rack { overflow: auto; padding: 4px 6px 4px 2px; display: flex; flex-direction: column; gap: 6px; }
#mb .rack h3 { margin: 8px 4px 2px; font: 700 13px "Nunito", sans-serif;  color: #c5af93; }
#mb .it { display: grid; grid-template-columns: 76px 1fr; gap: 8px; align-items: center; padding: 6px 8px 6px 6px; border-radius: 12px; cursor: pointer; background: rgba(0,0,0,.22); box-shadow: inset 0 0 0 1px rgba(255,230,190,.08); transition: background .12s; }
#mb .it:hover { background: rgba(255,240,210,.07); }
#mb .it.on { background: linear-gradient(90deg, rgba(138,255,193,.16), rgba(138,255,193,.04)); box-shadow: inset 0 0 0 2px rgba(138,255,193,.7); }
#mb .it .pic { height: 42px; border-radius: 6px; background: radial-gradient(circle at 50% 60%, rgba(255,255,255,.12), rgba(0,0,0,.25)); display: grid; place-items: center; overflow: hidden; }
#mb .it .pic img { width: 100%; height: 100%; object-fit: contain; filter: drop-shadow(0 2px 2px rgba(0,0,0,.6)); }
#mb .tag.gone { opacity: .62; filter: saturate(.45); } #mb .tag.gone .fit.none { background: #6a3a30; color: #ffd0c4; } #mb .tag.gone p { font-size: 12px; }
#mb .dpsfig { display: flex; align-items: baseline; gap: 8px; margin-top: 6px; color: #f2e8d5; }
#mb .dpsfig b { font: 800 26px 'Fraunces', serif; color: #ffd27a; } #mb .dpsfig span { font-size: 13px; color: #c8b896; }
#mb .dpsfig i { font-style: normal; font-weight: 700; font-size: 14px; padding: 1px 7px; border-radius: 8px; } #mb .dpsfig i.up { color: #a8e070; background: rgba(222,204,158,.15); } #mb .dpsfig i.dn { color: #ff8a7a; background: rgba(220,90,70,.15); }
#mb .dpsfig small { font-size: 12px; color: #9a8f86; margin-left: auto; }
#mb .it .pic img.clsart { width: auto; height: 42px; aspect-ratio: 1; }
#mb .it b { display: block; font: 700 16px "Fraunces", serif; color: var(--c); line-height: 1.1; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
#mb .it small { display: block; font: 600 13px "Nunito", sans-serif; color: #b8a888; margin-top: 2px; }
#mb .it .xb { height: 3px; border-radius: 2px; background: rgba(255,255,255,.1); margin-top: 4px; overflow: hidden; } #mb .it .xb i { display: block; height: 100%; background: #7fd3ff; }
#mb .it.top .xb i { background: #ffcd5a; }
/* the felt: what is picked */
#mb .main { min-height: 0; display: flex; flex-direction: column; gap: 12px; overflow: auto; padding-right: 4px; }
#mb .stage { display: grid; grid-template-columns: minmax(220px, 1.1fr) 1.4fr; gap: 16px; padding: 14px 16px; position: relative; }
#mb .stage .hero { display: grid; place-items: center; min-height: 150px; position: relative; }
#mb .stage .hero img { max-width: 100%; max-height: 170px; filter: drop-shadow(0 10px 10px rgba(0,0,0,.55)); }
#mb .stage .hero .cls { font: 900 64px "Fraunces", serif; color: var(--c); text-shadow: 0 4px 0 rgba(0,0,0,.4); }
#mb .stage .hero::after { content: ""; position: absolute; left: 12%; right: 12%; bottom: 4px; height: 14px; border-radius: 50%; background: rgba(0,0,0,.4); filter: blur(6px); z-index: -1; }
#mb .stage .info { display: flex; flex-direction: column; gap: 10px; min-width: 0; }
#mb .stage .nm { display: flex; align-items: center; gap: 14px; }
#mb .stage h2 { margin: 0; font: 900 30px "Fraunces", serif; color: var(--c); line-height: 1; }
#mb .stage .sub { font: 600 15px "Nunito", sans-serif; color: #c8b896; margin-top: 4px; }
#mb .sig { display: flex; gap: 10px; align-items: flex-start; padding: 9px 12px; font-size: 14px; line-height: 1.3; }
#mb .sig b { font: 900 16px "Fraunces", serif; display: block; }
#mb .sig.off { background: rgba(0,0,0,.25); color: #bb9d75; box-shadow: inset 0 0 0 1.5px rgba(222,204,158,.3); border-radius: 12px; }
#mb .sig.off b { color: #cbb79d; }
#mb .sig .lk { flex: none; margin-top: 1px; }
#mb .sig .rd { display: flex; flex-wrap: wrap; align-items: center; gap: 4px; margin-top: 6px; font: 700 13px "Nunito", sans-serif; color: #ab8054; } #mb .sig .rd i { font-style: normal; padding: 1px 7px; border-radius: 8px; background: color-mix(in srgb, var(--h) 30%, #fff8e8); color: #35281a; box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--h) 70%, transparent); }
#mb .sig.hy { background: linear-gradient(180deg, rgba(160,120,255,.22), rgba(100,70,180,.12)); box-shadow: inset 0 0 0 1.5px rgba(192,168,255,.55); border-radius: 12px; align-items: center; } #mb .sig.hy b { color: #d8c8ff; }
#mb .sig.hy .pair { display: flex; flex: none; } #mb .sig.hy .pair .modart { width: 40px; height: 40px; }
#mb .it.sub { margin-left: 18px; grid-template-columns: 56px 1fr; } #mb .it b em.cu { font: 800 11px "Nunito", sans-serif;  margin-left: 6px; padding: 0 5px; border-radius: 6px; background: rgba(138,255,193,.16); color: #8affc1; vertical-align: middle; }
#mb .it small em.cu { font-style: normal; margin-left: 6px; padding: 0 5px; border-radius: 6px; background: rgba(138,255,193,.16); color: #8affc1; font-weight: 800; }
/* element combinations under the sockets */
#mb .combos { display: flex; flex-direction: column; gap: 6px; }
#mb .combo { display: flex; align-items: center; gap: 12px; padding: 8px 14px 8px 10px; border-radius: 12px; background: linear-gradient(90deg, color-mix(in srgb, var(--h) 24%, transparent), rgba(0,0,0,.25) 70%); box-shadow: inset 0 0 0 1.5px color-mix(in srgb, var(--h) 70%, transparent), 0 0 16px color-mix(in srgb, var(--h) 18%, transparent); font: 600 14px "Nunito", sans-serif; color: #e8dcc4; line-height: 1.3; }
#mb .combo .pair { display: flex; align-items: center; flex: none; } #mb .combo .pair .modart { width: 38px; height: 38px; filter: drop-shadow(0 2px 2px rgba(0,0,0,.6)); }
#mb .combo .pair em { font: 700 16px "Fraunces", serif; font-style: normal; color: var(--h); margin: 0 1px; }
#mb .combo b { display: block; font: 800 17px "Fraunces", serif; color: var(--h); }
#mb .combo .why { display: block; color: #c8a878; font-size: 13px; margin-top: 2px; }
#mb .combo.off { filter: saturate(.35); opacity: .8; }
/* the sockets */
#mb .rail { display: grid; grid-template-columns: repeat(8, 1fr); justify-content: center; gap: 8px; padding: 12px; border-radius: 12px; border-radius: 26px 18px 24px 20px; background: repeating-linear-gradient(0deg, rgba(0,0,0,0) 0 5px, rgba(0,0,0,.12) 5px 6px), linear-gradient(180deg, #75583a, #4f3b27 55%, #3a2c1d); box-shadow: inset 0 2px 0 rgba(255,220,170,.18), inset 0 -4px 0 rgba(0,0,0,.4), 0 2px 0 #1e160f; position: relative; }
#mb .sock { aspect-ratio: 1 / 1.18; border-radius: 16px; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; position: relative; padding: 4px; box-sizing: border-box;
  background: radial-gradient(circle at 50% 40%, rgba(138,255,193,.08), rgba(0,0,0,.55)); box-shadow: inset 0 3px 8px rgba(0,0,0,.8), inset 0 0 0 2px rgba(222,204,158,.45); font: 600 12px "Nunito", sans-serif; color: #8fae9c; }
#mb .sock.empty::before { content: "+"; font: 400 30px "Fraunces", serif; color: rgba(138,255,193,.45); line-height: 1; margin-bottom: 2px; }
#mb .sock.full { cursor: pointer; background: radial-gradient(circle at 50% 40%, color-mix(in srgb, var(--h) 30%, transparent), rgba(0,0,0,.5)); box-shadow: inset 0 3px 8px rgba(0,0,0,.6), inset 0 0 0 2px var(--h), 0 0 12px color-mix(in srgb, var(--h) 35%, transparent); color: #f2e8d5; }
#mb .sock.full:hover { filter: brightness(1.12); }
#mb .sock.hyb { cursor: default; --h: #e8d070; position: relative; box-shadow: inset 0 0 0 2px #e8d070, 0 0 12px rgba(232,208,112,.3); }   /* (NOTES 301) the hybrid, bound */
#mb .sock.hyb:hover { filter: none; }
#mb .sock.hyb > svg { position: absolute; top: 6px; left: 6px; width: 14px; height: 14px; }
#mb .sock.hyb .pair { display: flex; } #mb .sock.hyb .pair .modart { width: 38px; height: 38px; margin: 0 -4px; }
#mb .sock.hyb small { font: 700 10.5px "Nunito", sans-serif; color: #e8d070; }
#mb .sock.full .modart { width: 66px; height: 66px; max-width: 80%; object-fit: contain; filter: drop-shadow(0 4px 4px rgba(0,0,0,.6)); }
#mb .sock.full b { font: 700 12px "Fraunces", serif; line-height: 1.05; }
#mb .sock.full i { position: absolute; top: 5px; right: 7px; font: 700 12px "Nunito", sans-serif; font-style: normal; color: #fff3c4; }
#mb .sock.lock { background: repeating-linear-gradient(135deg, rgba(0,0,0,.35) 0 6px, rgba(0,0,0,.5) 6px 12px); box-shadow: inset 0 3px 8px rgba(0,0,0,.8), inset 0 0 0 2px rgba(122,92,58,.4); color: #9a8a70; }
#mb .sock.lock svg { margin-bottom: 3px; }
/* (NOTES 208) a fitted socket is a column: the mod, then its own rank-up button, so nobody scrolls to the drawer for it */
#mb .scol { display: flex; flex-direction: column; gap: 6px; min-width: 0; }
#mb .scol .sock { width: 100%; }
#mb .sock.full .off { position: absolute; top: 4px; left: 6px; width: 18px; height: 18px; border-radius: 50%; background: rgba(0,0,0,.55); color: #f2e8d5; font: 700 14px/18px "Nunito", sans-serif; text-align: center; box-shadow: inset 0 0 0 1px rgba(255,255,255,.25); }
#mb .scol .uk-btn { padding: 6px 4px; font-size: 13px; display: inline-flex; align-items: center; justify-content: center; gap: 3px; white-space: nowrap; }
#mb .tag .nouse { margin: 0 0 7px; padding: 5px 8px; border-radius: 6px; background: #5a1a14; color: #ffd9c8; font: 700 13px "Nunito", sans-serif; box-shadow: inset 0 0 0 1.5px #c8402a; }
#mb .sock.full .bad { position: absolute; bottom: 4px; right: 6px; width: 20px; height: 20px; border-radius: 50%; background: #c8402a; color: #fff; font: 900 15px/20px "Nunito", sans-serif; text-align: center; }
#mb .tag .own { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 8px; margin: 0 0 7px; font: 700 13px "Nunito", sans-serif; color: #6a4f34; }
#mb .tag .own .n { padding: 1px 8px; border-radius: 10px; background: rgba(38,48,24,.16); color: #423120; }
#mb .tag .own .n.many { background: var(--h); color: #281e13; box-shadow: 0 1px 0 rgba(0,0,0,.35); }
#mb .tag .own .pips { display: inline-flex; gap: 3px; } #mb .tag .own .pips i { width: 12px; height: 12px; border-radius: 3px; box-shadow: inset 0 0 0 1.5px #6a4f34; } #mb .tag .own .pips i.u { background: #6a4f34; }
/* (NOTES 260) the keystone socket */
#mb .krow { display: flex; align-items: center; gap: 14px; padding: 10px 16px; border-radius: 18px 14px 20px 12px; background: linear-gradient(90deg, rgba(60,36,80,.55), rgba(20,14,26,.5)); box-shadow: inset 0 0 0 2px rgba(217,168,255,.45); color: #d8c8e8; font-size: 14px; line-height: 1.3; }
#mb .krow b { display: block; font: 800 17px "Fraunces", serif; color: #ead8ff; }
#mb .krow .modart { width: 64px; height: 64px; flex: none; filter: drop-shadow(0 4px 4px rgba(0,0,0,.6)); }
#mb .krow.full { cursor: pointer; position: relative; box-shadow: inset 0 0 0 2px var(--h), 0 0 16px color-mix(in srgb, var(--h) 35%, transparent); } #mb .krow.full:hover { filter: brightness(1.1); }
#mb .krow .off { position: absolute; top: 8px; right: 10px; width: 20px; height: 20px; border-radius: 50%; background: rgba(0,0,0,.55); color: #f2e8d5; font: 700 15px/20px "Nunito", sans-serif; text-align: center; }
#mb .krow .kplus { font: 400 34px "Fraunces", serif; color: rgba(217,168,255,.6); width: 64px; text-align: center; }
#mb .krow.lock { filter: saturate(.4); opacity: .85; } #mb .krow.lock svg { flex: none; }
#mb .krow .kbad { display: block; margin-top: 4px; color: #ffb4a0; font-weight: 700; }
#mb .tag.key .win { background: radial-gradient(circle at 50% 50%, #3c2d1e, #15100b); }
/* (NOTES 265) loadout presets */
#mb .pres { display: flex; gap: 10px; align-items: center; } #mb .pres .lbl { font: 700 13px "Nunito", sans-serif;  color: #c5af93;  }
#mb .pre { display: grid; grid-template-columns: auto auto; grid-template-rows: auto auto; column-gap: 8px; align-items: center; padding: 4px 6px 4px 10px; border-radius: 12px; background: rgba(26,18,10,.6); box-shadow: inset 0 0 0 1.5px rgba(138,255,193,.3); }
#mb .pre b { font: 800 14px "Fraunces", serif; color: #d8ffe8; } #mb .pre small { grid-row: 2; font: 600 12px "Nunito", sans-serif; color: #c2ab8e; max-width: 220px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
#mb .pre span { grid-row: 1 / 3; grid-column: 2; display: flex; gap: 4px; } #mb .pre .uk-btn { padding: 4px 8px; font-size: 12px; }
#mb .pre.none b { color: #b7976d; }
/* the drawer */
#mb .drawer h3 { display: flex; align-items: baseline; gap: 10px; margin: 6px 2px 8px; font: 900 22px "Fraunces", serif; color: #f6e6c4; }
#mb .drawer h3 small { font: 600 15px "Nunito", sans-serif; color: #c8b896; }
#mb .fam { margin: 14px 2px 10px; font: 700 13px "Nunito", sans-serif;  color: #c5af93; display: flex; align-items: center; gap: 8px; }
#mb .fam::after { content: ""; flex: 1; height: 2px; border-radius: 2px; background: linear-gradient(90deg, rgba(222,204,158,.6), transparent); }
#mb .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(196px, 1fr)); gap: 12px; }
#mb .tag { position: relative; display: flex; flex-direction: column; padding: 8px 10px 10px; }
#mb .tag::before { content: ""; position: absolute; top: -9px; left: 50%; width: 22px; height: 12px; margin-left: -11px; border-radius: 0 100% 0 100%; background: linear-gradient(135deg, #a8cc6a, #936e49); box-shadow: 0 0 0 1.5px #4b3825, 0 2px 2px rgba(0,0,0,.4); transform: rotate(-12deg); z-index: 1; }
#mb .tag::after { content: ""; position: absolute; top: -3px; left: 50%; width: 9px; height: 9px; margin-left: -4px; border-radius: 50%; background: #956f49; box-shadow: 0 0 0 1.5px #433221; z-index: 2; }
#mb .tag.on { box-shadow: 0 0 0 3px var(--h), 0 0 18px color-mix(in srgb, var(--h) 45%, transparent), 0 6px 12px rgba(0,0,0,.3); }
#mb .tag .win { height: 112px; border-radius: 10px; display: grid; place-items: center; background: radial-gradient(circle at 50% 50%, #4a3724, #221910); box-shadow: inset 0 3px 10px rgba(0,0,0,.8), inset 0 0 0 2px rgba(38,48,24,.6); margin-bottom: 8px; position: relative; overflow: hidden; }
#mb .tag .win .modart { height: 106px; width: 106px; padding: 4px; box-sizing: border-box; filter: drop-shadow(0 6px 6px rgba(0,0,0,.55)); }
#mb .tag .win::after { content: ""; position: absolute; inset: 0; border-radius: 8px; background: linear-gradient(155deg, rgba(255,255,255,.09) 0 18%, rgba(255,255,255,0) 30%); pointer-events: none; }
#mb .tag .fit { position: absolute; top: 14px; right: 16px; font: 700 12px "Nunito", sans-serif; color: #281e13; background: var(--h); border-radius: 10px; padding: 1px 8px; box-shadow: 0 2px 0 rgba(0,0,0,.4); z-index: 1; }
#mb .tag b { font: 900 18px "Fraunces", serif; line-height: 1.1; }
#mb .tag .rk { display: flex; align-items: center; gap: 3px; margin: 5px 0 6px; }
#mb .tag .rk i { width: 11px; height: 11px; border-radius: 50%; background: #cbb88e; box-shadow: inset 0 1px 1px rgba(0,0,0,.35); }
#mb .tag .rk i.f { background: radial-gradient(circle at 35% 35%, #fff, var(--h) 55%, color-mix(in srgb, var(--h) 60%, #000)); box-shadow: 0 0 4px color-mix(in srgb, var(--h) 70%, transparent); }
#mb .tag .rk span { margin-left: auto; font: 700 13px "Nunito", sans-serif; color: #6d5236; }
#mb .tag p { margin: 0 0 8px; font-size: 14px; line-height: 1.25; flex: 1; }
#mb .tag p em { display: block; font-style: normal; color: #916c48; font-size: 13px; margin-top: 3px; }
#mb .tag .row { display: flex; gap: 6px; }
#mb .tag .row .uk-btn { flex: 1; padding: 7px 8px; font-size: 14px; display: inline-flex; align-items: center; justify-content: center; gap: 4px; }
#mb .tag .row .uk-btn.wear { background: linear-gradient(180deg, #75583a, #543f29); color: #f2e8d5; box-shadow: inset 0 1px 0 rgba(255,220,170,.2), 0 3px 0 #241a11; } #mb .tag .row .uk-btn.wear.on { background: linear-gradient(180deg, #fff, var(--h)); color: #281e13; box-shadow: 0 3px 0 rgba(0,0,0,.45); }
#mb .tag .home { margin-top: 5px; font: 700 13px "Nunito", sans-serif; color: #846241; }
#mb .tag .rec { margin-top: 6px; background: none; border: 0; cursor: pointer; font: 700 13px "Nunito", sans-serif; color: #6f5236; text-decoration: underline; padding: 0; align-self: flex-start; }
#mb .tag.unk { background: rgba(0,0,0,.28); color: #7a8a80; box-shadow: inset 0 0 0 1.5px rgba(222,204,158,.25); border-radius: 12px; }
#mb .tag.unk::after { opacity: .5; }
#mb .tag.unk::before { opacity: .4; }
#mb .tag.unk .win { background: radial-gradient(circle, #2e2216, #1d160f); }
#mb .tag.unk .win .modart { filter: brightness(0) opacity(.55); }
#mb .tag.unk .win span { position: absolute; font: 900 34px "Fraunces", serif; color: #6a8a78; text-shadow: 0 2px 0 #000; }
#mb .tag.unk b { color: #b7976d; font-size: 16px; }
#mb .tag.unk p { font-size: 13px; color: #ab8054; }
#mb .note { font-size: 14px; color: #b8a888; margin: 10px 2px 4px; line-height: 1.4; }
@media (max-width: 900px) { #mb .uk-cab { height: 100vh; width: 100vw; border-radius: 0; } #mb .body { grid-template-columns: 1fr; overflow: auto; } #mb .rack { flex-direction: row; overflow-x: auto; } #mb .it { min-width: 200px; } #mb .rack h3 { display: none; } #mb .stage { grid-template-columns: 1fr; } #mb .rail { grid-template-columns: repeat(4, 1fr); } #mb .uk-sign h1 { font-size: 17px; } #mb header { gap: 6px; } #mb .jar small, #mb .uk-sign .uk-nail { display: none; } #mb .scol .uk-btn .w { display: none; } #mb .scol .uk-btn { font-size: 12px; padding: 6px 2px; } #mb .rail { grid-template-columns: repeat(5, minmax(0, 1fr)) !important; gap: 5px; padding: 8px; } }
`;
const fmt = (n) => Math.round(n).toLocaleString();
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// (NOTES 388) the XP balls you hold, each a button that spends one on this gun or class; the training yard shows the same row
export const xpBallRow = (to) => { const L = to.gun ? Meta.gunLevelInfo(to.gun) : Meta.clsLevelInfo(to.cls), any = [1, 2, 3].some((t) => Meta.xpBalls(t));
  return `<div class="xpb"><b>XP balls</b>${[1, 2, 3].map((t) => { const n = Meta.xpBalls(t), B = XPB[t], up = L.span ? Math.max(1, Math.round((100 * (to.gun ? B.gun : B.cls)) / L.span)) : 0, lv = L.span ? Meta.levelAfter(to, B) - L.level : 0, gain = lv ? `+${lv} level${lv > 1 ? 's' : ''}` : `+${up}%`; return `<button class="xb${t}" data-xpb="${t}" ${n && L.span ? '' : 'disabled'} title="${B.name}. ${L.span ? `Worth ${lv ? `${lv} level${lv > 1 ? 's' : ''}` : `${up}% of this level`} here.` : 'Already at the top level.'}"><span>${itemPic('xp' + t, 46)}<i>${n}</i></span><small>${L.span ? gain : 'Top'}</small></button>`; }).join('')}${any ? '' : '<p>None yet. Any enemy can drop one. Bosses and champions drop the better ones.</p>'}</div>`; };
const FAMS_GUN = ['Handling', 'Damage', 'Conditional', 'Trade-off', 'Projectile', 'Effect', 'Element'];

export function makeModBench({ onOpen, onClose, sound, thumb, sheet }) {
  const lastDps = {}, dDps = {};   // (NOTES 278) the live damage figure: its last value per gun, and the change the last edit made
  ukInject();
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  const el = document.createElement('div'); el.id = 'mb'; document.body.appendChild(el);
  let open = false, onChange = null;
  let gun = '', mcls = '', famSel = '', flashXp = '';   // famSel: the kind of mod shown, '' for all
  const guns = () => { const own = Meta.ownedGuns ? Meta.ownedGuns() : []; return own.length ? own : ['Copperhead']; };
  const pic = (g) => { let u = ''; try { u = thumb ? thumb(g) : ''; } catch (e) { u = ''; } return u ? `<img src="${u}" alt="">` : ''; };
  function render() {
    if (!mcls || !Meta.classOpen(mcls)) mcls = Meta.cls();   /* (NOTES 269) the class being modded: any unlocked one */
    const G = guns(), sp = gun === '@spells', me = gun === '@me' || sp, cls = mcls,   /* (NOTES 217) '@spells': the class's spell mods, a second page beside its character mods */
       K = CLASSES.find((c) => c.id === cls) || { name: cls, hex: '#f2e8d5' };
    if (!me && !G.includes(gun)) gun = (Meta.loadout && Meta.loadout()[0]) || G[0];
    const LIST = sp ? SPELL_MODS.filter((m) => m.cls === cls) : me ? BODY_MODS : GUN_MODS, owned = Meta.modsOwned().filter((id) => LIST.some((m) => m.id === id));
    const CL = Meta.clsLevelInfo(cls), fitted = sp ? Meta.spellModsOn(cls) : me ? Meta.bodyModsOn(cls) : Meta.modsOn(gun), W = me ? null : DATA.weapons.find((w) => w.name === gun), I = me ? null : Meta.gunLevelInfo(gun);
    const cap = sp ? spellSlots(CL.level) : me ? bodySlots(CL.level) : Meta.gunSlots(gun), top = !me && !I.span, AT = sp ? SPELL_SLOT_AT : me ? BODY_SLOT_AT : SLOT_AT.slice(0, slotCap(W && W.rarity));   // a gun shows only the sockets its rarity can open (NOTES 164)
    let h = `<div class="uk-cab">${ukCorners()}<header><div class="uk-sign">${ukIvy('l')}<span class="uk-nail"></span><div><h1>The Mutation Bench</h1></div><span class="uk-nail"></span>${ukIvy('r')}</div><div class="grow"></div>`;
    h += `<div class="jar">${ukSpore(30)}<span class="uk-count">${fmt(Meta.spores())}<small>spores</small></span></div><button class="uk-x" data-a="close" title="Back to the village (E)">&times;</button></header>`;
    { const PR = Meta.presets(cls);   /* (NOTES 265) three presets for this class */
      h += `<div class="pres"><span class="lbl">Loadout sets</span>${PR.map((P, i) => `<div class="pre${P ? '' : ' none'}" title="${P ? esc(`${P.guns.join(' + ')}. ${P.body.length} character mods.`) : 'Empty'}"><b>Set ${i + 1}</b><small>${P ? esc(P.guns.join(' + ')) : 'Empty'}</small><span><button class="uk-btn" data-psave="${i}" title="Save your loadout guns, their mods and keystones, and this class's character and spell mods">Save</button><button class="uk-btn" data-pload="${i}" ${P ? '' : 'disabled'}>Load</button></span></div>`).join('')}</div>`; }
    h += '<div class="body">';
    // ---- the rack
    h += `<div class="rack uk-felt"><div class="rtabs"><button class="${me ? '' : 'on'}" data-gun="${esc((Meta.loadout() || G)[0])}">Guns</button><button class="${me ? 'on' : ''}" data-gun="@me" data-cls="${cls}">Classes</button></div>`;
    if (me) {   // (NOTES 269) every unlocked class, each with its own character and spell mods
    for (const Q of CLASSES) { if (!Meta.classOpen(Q.id)) continue; const QL = Meta.clsLevelInfo(Q.id), on = me && Q.id === cls;
      h += `<div class="it${on && !sp ? ' on' : ''}" data-cls="${Q.id}" data-gun="@me" tabindex="0" style="--c:${Q.hex}"><div class="pic">${clsArt(Q.id, 44)}</div><div><b>${esc(Q.name)}${Q.id === Meta.cls() ? '<em class="cu">Playing</em>' : ''}</b><small>Class level ${QL.level}  -  ${Meta.bodyModsOn(Q.id).length}/${bodySlots(QL.level)} mods</small><div class="xb"><i style="width:${QL.span ? (100 * QL.into / QL.span).toFixed(1) : 100}%"></i></div></div></div>`;
      if (on && SPELL_MODS.some((m) => m.cls === Q.id)) h += `<div class="it sub${sp ? ' on' : ''}" data-cls="${Q.id}" data-gun="@spells" tabindex="0" style="--c:${Q.hex}"><div class="pic">${clsArt(Q.id, 36)}</div><div><b>${esc(Q.name)} spells</b><small>${Meta.spellModsOn(Q.id).length}/${spellSlots(QL.level)} spell mods</small></div></div>`; }
    } else { const LO = Meta.loadout(), GS = LO.filter((g) => G.includes(g)).concat(G.filter((g) => !LO.includes(g)));   // what you carry first
    for (const g of GS) {
      if (g === GS[0]) h += '<h3>In your loadout</h3>'; else if (GS.indexOf(g) === LO.length) h += '<h3>Your other guns</h3>';
      const w = DATA.weapons.find((q) => q.name === g), J = Meta.gunLevelInfo(g), n = Meta.modsOn(g).length + Meta.hybridsOf(g).length;   // hybrids hold slots (NOTES 301, 313)
      h += `<div class="it${g === gun ? ' on' : ''}${J.span ? '' : ' top'}" data-gun="${esc(g)}" tabindex="0" style="--c:${(w && RARITY_HEX[w.rarity]) || '#f2e8d5'}"><div class="pic">${pic(g)}</div><div><b>${esc(g)}</b><small>Level ${J.level}  -  ${n}/${Meta.gunSlots(g)} mods</small><div class="xb"><i style="width:${J.span ? (100 * J.into / J.span).toFixed(1) : 100}%"></i></div></div></div>`;
    }
    }
    h += '</div><div class="main"><div class="fitcol">';
    // ---- the stage
    const col = me ? K.hex : (W && RARITY_HEX[W.rarity]) || '#f2e8d5';
    h += `<div class="stage uk-felt" style="--c:${col}"><div class="hero">${me ? clsArt(K.id, 150) : pic(gun)}</div><div class="info"><div class="nm">`;
    if (me) h += `${ukRing(CL.span ? CL.into / CL.span : 1, CL.level, 'Class lv', { col: '#7fd3ff' })}<div><h2>${esc(K.name)}${sp ? ' spells' : ''}</h2><div class="sub">${sp ? 'Spell mods.' : 'Character mods.'}  ${CL.span ? `${Math.round(100 * CL.into / CL.span)}% to level ${CL.level + 1}` : 'Top level'}</div></div>`;
    else h += `${ukRing(top ? 1 : I.into / I.span, I.level, 'Gun lv', { top })}<div><h2>${esc(gun)}</h2><div class="sub">${W ? `${esc(W.cls)}  -  ` : ''}+${Math.round(gunDamage(I.level) * 100)}% damage  -  ${top ? 'Top level' : `${fmt(Math.ceil(I.span - I.into))} to level ${I.level + 1}`}  <span class="uk-help" title="Gun XP comes from kills with this gun. Elites, bosses and higher levels give more. Each level past the first adds ${Math.round(GUN_DMG * 100)}% damage. Mod sockets open at levels 8, 16 and 24, the keystone socket at ${KEY_AT}, and the special at ${GUN_MAX}.">?</span></div>${(() => { const F = sheet && sheet(gun); if (!F) return ''; const v = Math.round(F.dps);   /* (NOTES 278) the live damage figure */
      if (lastDps[gun] !== undefined && lastDps[gun] !== v && lastDps[gun] > 0) dDps[gun] = v / lastDps[gun] - 1; lastDps[gun] = v; const d = dDps[gun];
      return `<div class="dpsfig" title="Damage per second against one target, reloads included, with this gun's mods, level and keystone, your class, character mods and jewels. Bonuses that depend on the moment (range, height, speed, the enemy's state) are not counted."><b>${fmt(v)}</b><span>damage per second</span>${d ? `<i class="${d > 0 ? 'up' : 'dn'}">${d > 0 ? '+' : ''}${Math.round(d * 100)}%</i>` : ''}<small>${fmt(F.shot)} a shot</small></div>`; })()}</div>`;
    h += '</div>';
    if (!me) {
      const sg = SIG[gun.replace(/^Legendary /, '')], ev = Meta.gunEvolved(gun) || sigCore(gun), Hys = Meta.hybridsOf(gun);   /* an oddity's special is how it works: always on (NOTES 214) */
      const AFF_MODS = { Damage: ['dmg', 'heavy'], CritDamage: ['critx'], CritChance: ['crit'], Multishot: ['split'], MagSize: ['mag', 'drum'], ReloadSpeed: ['reload', 'light'], Ricochet: ['bounce'], Pierce: ['pierce'], HeadshotDamage: ['head'], ExplosionRadius: ['range'], }, xk = {};
      for (const k in (sg && sg.aff) || {}) for (const id of AFF_MODS[k] || []) xk[id] = sg.aff[k];   /* its leanings: those mods count for more on it */
      const ids = [...new Set((READS[gun.replace(/^Legendary /, '')] || []).concat(Object.keys(xk)))], rd = ids.map((id) => modOf(id)).filter(Boolean), rdl = rd.length ? `<span class="rd">Gets more from: ${rd.map((m) => `<i style="--h:${MOD_HUE[m.id]}" title="${xk[m.id] ? `Counts ${xk[m.id]}x on this gun` : 'Its special uses it'}">${esc(m.name)}${xk[m.id] ? ` x${xk[m.id]}` : ''}</i>`).join(' ')}</span>` : '';   /* (NOTES 259) */
      if (sg) h += ev ? `<div class="sig uk-plaque"><div><b>Special: ${esc(sg.name)}</b>${esc(sg.short || '')}${rdl}</div></div>` : `<div class="sig off"><span class="lk">${ukLock()}</span><div><b>Special: ${esc(sg.name)}</b>${esc(sg.short || '')}${rdl}<span style="color:#b8d070">${top ? 'Ready to evolve at the Lectern.' : `Evolve it at the Lectern once it reaches level ${GUN_MAX}.`}</span></div></div>`;
      h += Hys.length ? Hys.map((Hy) => `<div class="sig hy"><span class="pair">${modArt(Hy.a, { glow: false })}${modArt(Hy.b, { glow: false })}</span><div><b>Hybrid, level ${Hy.lv}</b>${esc(modLine(Hy.a, Hy.lv, W))}, ${esc(modLine(Hy.b, Hy.lv, W))}</div></div>`).join('') : '<div class="sig off"><div style="color:#b8a888">No hybrids. Mother Inkcap can bind two rank 10 mods into a mod slot at the Lectern.</div></div>';
      { const ns = Meta.gunShards(gun); if (ns) h += `<div class="sig hy"><span class="pair"><img src="ui/items/shard.webp" alt="" width="34" height="34"></span><div><b>Psiloshards ${ns} of ${SHARD_GUN_MAX}</b>+${Math.round(Meta.shardDmg(gun) * 100)}% damage with this gun</div></div>`; }   // (NOTES 363)
    }
    else h += `<div class="sig off" style="color:#c8b896"><div>${sp ? 'Each of these changes one of this class’s own spells. They drop only while you play this class.' : 'Each class has its own loadout. Mod ranks are shared.'}</div></div>`;
    if (!sp) h += xpBallRow(me ? { cls } : { gun });
    h += `</div></div><div class="rail" style="grid-template-columns:repeat(${AT.length}, minmax(0, 118px))">`;   // as many sockets as it can ever have (a gun five, a class eight)
    const HyL = !me && !sp ? Meta.hybridsOf(gun) : [], o0 = HyL.length;   // (NOTES 301, 313) hybrids hold the first sockets for good
    for (let i = 0; i < AT.length; i++) {
      if (i < o0) { const HyS = HyL[i]; h += `<div class="scol"><div class="sock full hyb" title="The hybrid is bound into this socket for good.">${ukLock('#e8d070')}<span class="pair">${modArt(HyS.a, { glow: false })}${modArt(HyS.b, { glow: false })}</span><b>Hybrid</b><small>Level ${HyS.lv}  bound</small></div></div>`; }
      else if (i >= cap) h += `<div class="sock lock">${ukLock('#8a7a60')}${me ? 'Class' : 'Gun'} level ${AT[i]}</div>`;
      else if (fitted[i - o0]) { const id = fitted[i - o0], M = LIST.find((m) => m.id === id), lv = Meta.modLevel(id), mx = lv >= MOD_MAX, c = modCostOf(id, lv);
        h += `<div class="scol"><div class="sock full" data-fit="${id}" style="--h:${MOD_HUE[id]}" title="${esc(modLine(id, lv, W))}. Click to take it off."><span class="off">&times;</span>${!me && modNote(id, W) ? `<span class="bad" title="Does nothing on this gun. ${esc(modNote(id, W))}">!</span>` : ''}<i>${lv}/${MOD_MAX}</i>${modArt(id, { glow: false })}<b>${esc(M.name)}</b></div><button class="uk-btn" data-up="${id}" ${!mx && Meta.spores() >= c ? '' : 'disabled'} title="${mx ? 'Top rank' : `Rank up: ${esc(modLine(id, lv + 1, W))}`}">${mx ? 'Top rank' : `<span class="w">Rank up</span> ${ukSpore(14)} ${fmt(c)}`}</button></div>`; }
      else h += '<div class="sock empty">Empty</div>';
    }
    h += '</div>';
    // (NOTES 260) the keystone socket: one per gun, from gun level KEY_AT
    if (!me) {
      const kid = Meta.keyOn(gun), K = kid && modOf(kid), lvl = I.level, kn = kid ? keyNote(kid, W) : '';
      if (lvl < KEY_AT) h += `<div class="krow lock">${ukLock('#8a7a60')}<div><b>Keystone socket</b>Opens at gun level ${KEY_AT}. A keystone changes how the gun works, at a cost.</div></div>`;
      else if (K) h += `<div class="krow full" data-key="${kid}" style="--h:${MOD_HUE[kid]}" title="Click to take it out">${modArt(kid, { glow: false })}<div><b>Keystone: ${esc(K.name)}</b>${esc(modLine(kid, 1, W))}${kn ? `<span class="kbad">Does nothing on this gun. ${esc(kn)}</span>` : ''}</div><span class="off">&times;</span></div>`;
      else h += `<div class="krow empty"><span class="kplus">+</span><div><b>Keystone socket</b>${KEY_MODS.some((m) => Meta.modLevel(m.id)) ? 'Empty. Pick a keystone below.' : 'Empty. Keystones drop from champions and bosses.'}</div></div>`;
    }
    // two elements on this gun (fitted, or in its hybrid): what they set off together (NOTES 144)
    if (!me) {
      const els = [...new Set(fitted.filter(Boolean).concat(Meta.hybridsOf(gun).flatMap((Hy) => [Hy.a, Hy.b])).map((id) => (GUN_MODS.find((m) => m.id === id) || {}).el).filter(Boolean))];
      if (els.length >= 2) {
        const fus = Meta.machineOn('fusion'), cru = Meta.machineOn('crucible'), cards = [];
        if (els.length >= 3) for (const T of TRIOS) if (T.els.every((e) => els.includes(e))) cards.push({ R: T, els: T.els, off: !cru || Meta.upgradeLocked(T.name), why: !cru ? `Works once level ${UNLOCK_AT.crucible} is cleared` : `Needs the ${T.need} deed` });
        for (let i = 0; i < els.length; i++) for (let j = i + 1; j < els.length; j++) { const D = duoOf(els[i], els[j]); if (D) cards.push({ R: D, els: [D.a, D.b], off: !fus, why: `Works once level ${UNLOCK_AT.fusion} is cleared` }); }
        h += '<div class="combos">';
        for (const c of cards) h += `<div class="combo${c.off ? ' off' : ''}" style="--h:${c.R.hex}"><span class="pair">${c.els.map((e) => modArt(e, { glow: false })).join('<em>+</em>')}</span><div><b>${esc(c.R.name)}</b>${esc(c.R.desc)}${c.off ? `<span class="why">${esc(c.why)}</span>` : ''}</div></div>`;
        h += '</div>';
      }
    }
    h += `</div><div class="drawer"><h3>${sp ? 'Spell mods' : me ? 'Character mods' : 'Gun mods'}<small>${owned.length} of ${LIST.length} found</small></h3>`;
    const fams = sp ? ['Spell'] : me ? ['Body', 'Conditional'] : FAMS_GUN, tabs = sp ? [] : me ? fams : fams.concat(['Keystone']), nameF = (F) => (F === 'Body' && me ? 'Character' : F);
    if (!tabs.includes(famSel)) famSel = '';
    if (tabs.length) h += `<div class="fchips">${['', ...tabs].map((F) => `<button class="${famSel === F ? 'on' : ''}" data-fam="${F}">${F ? nameF(F) : 'All'}</button>`).join('')}</div>`;
    let lost = 0, gone = ''; const deep = [0, 0, 0, 0, 0];   // (NOTES 390) what is left to find, by where it starts to drop
    // the mods you own, the ones on this gun first; then how many are left to find
    const byUse = (L) => { const r = (M) => (fitted.includes(M.id) ? 0 : Meta.modLevel(M.id) ? (me || !modNote(M.id, W) ? 1 : 2) : 3); return L.slice().sort((a, b) => r(a) - r(b)); };
    const keysNow = () => {
      const kid = Meta.keyOn(gun), open = I.level >= KEY_AT;
      let kl = 0; h += '<div class="fam">Keystones</div><div class="grid">';
      for (const M of KEY_MODS) {
        if (!Meta.modLevel(M.id)) { kl++; continue; }
        const on = kid === M.id, kn = keyNote(M.id, W), homes = Meta.keyHomes ? Meta.keyHomes(M.id) : [];
        h += `<div class="tag uk-parch key${on ? ' on' : ''}" style="--h:${MOD_HUE[M.id]}">${on ? '<span class="fit">SET</span>' : ''}<div class="win">${modArt(M.id)}</div><b>${esc(M.name)}</b><div class="own"><span class="n many">Keystone</span><span>${homes.length ? `On ${homes.map(esc).join(', ')}` : 'Not on a gun'}</span></div>`;
        if (kn) h += `<div class="nouse">Does nothing on this gun. ${esc(kn)}</div>`;
        h += `<p>${esc(modLine(M.id, 1, W))}</p><div class="row"><button class="uk-btn wear${on ? ' on' : ''}" data-key="${M.id}" ${open ? '' : 'disabled'} title="${open ? '' : `Opens at gun level ${KEY_AT}`}">${on ? 'Remove' : open ? 'Set' : `Gun level ${KEY_AT}`}</button></div></div>`;
      }
      h += '</div>'; if (kl) h += `<p class="left">${kl} keystone${kl > 1 ? 's' : ''} left to find. Champions and bosses drop them.</p>`;
    };
    // ---- the drawer, by family
    if (famSel !== 'Keystone') {
      h += '<div class="grid">';
      for (const M of byUse(LIST.filter((M) => fams.includes(MOD_FAMILY(M.id)) && (!famSel || MOD_FAMILY(M.id) === famSel)))) {
        const lv = Meta.modLevel(M.id), hue = MOD_HUE[M.id];
        if (!lv && Meta.modFound(M.id)) { const hy = Meta.hybridsWith(M.id);   /* (NOTES 291) one you had, gone into a hybrid (or used up): its name, and that you own none */
          gone += `<div class="tag uk-parch gone" style="--h:${hue}"><span class="fit none">Own none</span><div class="win">${modArt(M.id, { glow: false })}</div><b>${esc(M.name)}</b><p>${hy.length ? `Bound into the ${hy.map(esc).join(' and the ')}'s hybrid. ` : ''}Find another copy to use it here.</p></div>`; continue; }
        if (!lv) { lost++; deep[modRegion(M.id)]++; continue; }
        const on = fitted.includes(M.id), max = lv >= MOD_MAX, c = modCostOf(M.id, lv), can = !max && Meta.spores() >= c, spare = Meta.modSpare(M.id), home = !me && !on ? Meta.modHome(M.id, gun) : null, blk = !me && !on ? Meta.modBlocked(gun, M.id) : null;   // one gun at a time (NOTES 127)
        h += `<div class="tag uk-parch${on ? ' on' : ''}" style="--h:${hue}">${on ? '<span class="fit">Equipped</span>' : ''}<div class="win">${modArt(M.id)}</div><b>${esc(M.name)}</b><div class="rk">${Array.from({ length: MOD_MAX }, (_, k) => `<i class="${k < lv ? 'f' : ''}"></i>`).join('')}<span>${lv}/${MOD_MAX}</span></div>`;
        const homes = me ? [] : Meta.modHomes(M.id);   // (NOTES 265) one you own fits every gun
        if (!me && (homes.some((x) => x !== gun) || spare)) h += `<div class="own">${homes.some((x) => x !== gun) ? `<span>On ${homes.filter((x) => x !== gun).map(esc).join(', ')}</span>` : ''}${spare ? `<span>${spare} spare</span>` : ''}</div>`;
        const nouse = me ? '' : modNote(M.id, W);   // (NOTES 219) a mod that cannot do anything on this gun says so before you fit it
        if (nouse) h += `<div class="nouse">Does nothing on this gun. ${esc(nouse)}</div>`;
        h += `<p>${esc(modLine(M.id, lv, W))}${max ? '' : `<em>Next rank: ${esc(modLine(M.id, lv + 1, W))}</em>`}</p>`;
        h += `<div class="row"><button class="uk-btn" data-up="${M.id}" ${can ? '' : 'disabled'}>${max ? 'Top rank' : `Rank up ${ukSpore(16)} ${fmt(c)}`}</button><button class="uk-btn wear${on ? ' on' : ''}" data-fit="${M.id}" ${blk ? 'disabled' : ''} title="${blk ? `Every copy is on a gun in your loadout. Take one off first, or find another copy.` : home ? `Every copy is in use. Equipping it here takes it off ${esc(home)}.` : ''}">${on ? 'Unequip' : blk ? 'All in use' : home ? `Move from ${esc(home)}` : nouse ? 'Equip anyway' : 'Equip'}</button>${on && !me && Meta.canTwin(gun, M.id) ? `<button class="uk-btn wear" data-twin="${M.id}" title="The Crystal Ring lets one mod sit twice on a gun.">Equip twice</button>` : ''}</div>`;
        if (spare) h += `<button class="rec" data-rec="${M.id}">Recycle a spare copy for ${RECYCLE} spores</button>`;
        h += '</div>';
      }
      h += `${gone}</div>`; if (lost) h += `<p class="left">${lost} more to find. ${sp ? `They drop while you play the ${esc(K.name)}.` : 'Any enemy can drop one. Elites and bosses drop more.'} Where: ${deep.map((n, r) => (n ? `${n} ${r === 0 ? 'on any level' : r === 4 ? 'in the Rot' : `from ${REGION_NAME[r]} down`}` : '')).filter(Boolean).join(', ')}.</p>`;
    }
    if (!me && (!famSel || famSel === 'Keystone')) keysNow();
    h += `<div class="note">${me ? 'Sockets open as the class levels up.' : 'A mod you own fits every gun, each in its own sockets. A copy found again is a spare to recycle. Element chances are adjusted for this gun’s fire rate.'}${fitted.length >= cap && owned.length > fitted.length ? ' All sockets are full.' : ''}</div></div></div></div></div>`;
    void W; keepScroll(el, () => { el.innerHTML = h; }); if (flashXp) { const n = el.querySelector('.stage .nm'); if (n) n.classList.add('xpfl', flashXp); flashXp = ''; }   // (NOTES 325) a click keeps your place
  }
  el.addEventListener('click', (e) => {
    const t = e.target.closest('[data-a],[data-up],[data-fit],[data-twin],[data-gun],[data-fam],[data-xpb],[data-rec],[data-key],[data-psave],[data-pload]'); if (!t) { if (e.target === el) close(); return; }
    if (t.dataset.a === 'close') { close(); return; }
    if (t.dataset.gun) { gun = t.dataset.gun; if (t.dataset.cls) mcls = t.dataset.cls; sound('S_UIMove'); }
    else if (t.dataset.xpb) { const to = gun === '@me' ? { cls: mcls } : { gun }, L0 = to.gun ? Meta.gunLevel(gun) : Meta.clsLevel(mcls); if (Meta.useXpBall(+t.dataset.xpb, to)) { const up = (to.gun ? Meta.gunLevel(gun) : Meta.clsLevel(mcls)) > L0; sound(up ? 'S_LevelUp' : 'S_Upgrade'); flashXp = up ? 'up' : 'on'; } else sound('S_Deny'); }
    else if (t.dataset.fam !== undefined) { famSel = t.dataset.fam; sound('S_UIMove'); }
    else if (t.dataset.up) { if (Meta.upgradeMod(t.dataset.up)) sound('S_Upgrade'); else sound('S_Deny'); }
    else if (t.dataset.twin) { if (Meta.twinMod(gun, t.dataset.twin)) sound('S_UISelect'); else sound('S_Deny'); }
    else if (t.dataset.fit) { if (gun === '@spells' ? Meta.toggleSpellMod(mcls, t.dataset.fit) : gun === '@me' ? Meta.toggleBodyMod(mcls, t.dataset.fit) : Meta.toggleMod(gun, t.dataset.fit)) sound('S_UISelect'); else sound('S_Deny'); }
    else if (t.dataset.psave) { if (Meta.savePreset(+t.dataset.psave, mcls)) sound('S_UISelect'); }
    else if (t.dataset.pload) { if (Meta.loadPreset(+t.dataset.pload, mcls)) sound('S_Upgrade'); else sound('S_Deny'); }
    else if (t.dataset.key) { if (Meta.setKey(gun, t.dataset.key)) sound('S_UISelect'); else sound('S_Deny'); }
    else if (t.dataset.rec) { if (Meta.recycleMod(t.dataset.rec)) sound('S_Cash'); }
    const sc = el.querySelector('.main'), y = sc ? sc.scrollTop : 0, rk = el.querySelector('.rack'), ry = rk ? rk.scrollTop : 0;
    render(); if (onChange) onChange();
    const sc2 = el.querySelector('.main'); if (sc2 && !t.dataset.gun) sc2.scrollTop = y; const rk2 = el.querySelector('.rack'); if (rk2) rk2.scrollTop = ry;
  });
  el.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && e.target.dataset && e.target.dataset.gun) { e.preventDefault(); e.target.click(); } });
  addEventListener('keydown', (e) => { if (open && (e.code === 'Escape' || e.code === 'KeyF')) { e.preventDefault(); close(); } });
  function show(changed) { onChange = changed; open = true; el.classList.add('on'); render(); onOpen(); }
  function close() { if (!open) return; open = false; el.classList.remove('on'); onClose(); }
  return { show, close, isOpen: () => open };
}
