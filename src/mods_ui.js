// The Mutation Bench (NOTES 112, 114, 116-118): weapon mods and the mage's spell mods, as a naturalist's specimen cabinet in the
// Mycelarium. On the left, what you can fit mods to: you (your class) and your guns, each with its picture and level.
// In the middle, the one picked, on the felt: its picture, its level ring, its special, and its sockets. Below, the
// specimen drawer: every mod as a tag with its own illustration (mod_art.js), its rank in spores, rank up and fit.
import { morph } from './morph.js';
import { Meta } from './meta.js';
import { MOD_MAX, modCost, modCostOf, modLine, modSlots, slotCap, SLOT_AT, RECYCLE, GUN_MAX, GUN_MODS, SPELL_MODS, SPELL_SLOT_AT, spellSlots, XPB, itemPic } from './mods.js';
import { DATA, RARITY_HEX } from './data.js';
import { SIG, sigCore, READS } from './signatures.js';
import { modOf, modRegion, REGION_NAME, KEY_MODS, KEY_AT, gunDamage, GUN_DMG, SHARD_GUN_MAX } from './mods.js';
import { modNote, keyNote } from './modfit.js';
import { SKINS_G } from './gunskins.js';
import { CLASSES } from './classes.js';
import { modArt, MOD_HUE, MOD_FAMILY } from './mod_art.js';
import { FUSIONS, TRIOS, duoOf } from './cores.js';
import { UNLOCK_AT } from './meta.js';
import { ukInject, ukCorners, ukLock, ukSpore, ukRing, ukGnome, ukIvy, clsArt } from './ui_kit.js';

const CSS = `
#mb { display: none; position: fixed; inset: 0; z-index: 8; background: radial-gradient(80% 70% at 50% 40%, rgba(20,40,30,.55), rgba(6,10,8,.88)); cursor: default; align-items: center; justify-content: center; }
#mb.on { display: flex; }
#mb .uk-cab { --acc: #8affc1; width: min(1220px, calc(92 * var(--vw))); height: min(830px, calc(90 * var(--vh))); display: flex; flex-direction: column; gap: 12px; }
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
/* (NOTES 471) dragging mods */
#mb .bn .fchips em { font: 800 14px "Nunito", sans-serif; font-style: normal; color: #e2cd9c; text-shadow: 0 2px 4px #000; margin-left: 4px; }
.mb-drag { position: fixed; z-index: 99999; pointer-events: none; width: 82px; height: 82px; margin: -72px 0 0 -64px; display: grid; place-items: center; background: url(ui/gk/tok_open.webp) center / 100% 100% no-repeat; filter: drop-shadow(0 14px 9px rgba(0,0,0,.5)); transform: rotate(-6deg); } .mb-drag.ky { background-image: url(ui/gk/tok_beh.webp); } .mb-drag > * { width: 54px; height: 54px; }
body.mb-dragging, body.mb-dragging * { cursor: grabbing !important; } #mb .bn { user-select: none; } #mb .bn .jr[data-sel] { touch-action: pan-y; } #mb .bn .jr[data-sel]:hover, #mb .bsk.full[data-sk]:hover { cursor: grab; } #mb .bsk.full[data-sk] { touch-action: none; }
#mb .bn .jr.mb-from .gl > *, #mb .bsk.mb-from > i > * { opacity: .18; } #mb.dr .bsk > button { display: none; }
#mb .bsk.mb-can > i::after { content: ""; position: absolute; left: 50%; top: 44px; width: min(98px, calc(100% + 5px)); aspect-ratio: 1; transform: translate(-50%, -50%); border-radius: 50%; box-sizing: border-box; border: 4px dashed #ffd977; opacity: .85; pointer-events: none; } #mb .bsk.key.mb-can > i::after { border-radius: 26px; }
#mb .bsk.mb-hot > i::after { border-style: solid; border-width: 5px; background: rgba(255,214,110,.28); box-shadow: 0 0 18px rgba(255,205,95,.95); opacity: 1; } #mb .bsk.mb-hot > i { transform: scale(1.08); } #mb.dr-bad .bsk.mb-can > i::after { border-color: #ff8a6a; } #mb.dr-bad .bsk.mb-hot > i::after { background: rgba(200,64,42,.3); box-shadow: 0 0 18px rgba(230,90,60,.9); }
#mb .bsk.mb-swap::after { content: "\\21C4"; position: absolute; left: 50%; top: 58px; transform: translate(-50%, -50%); width: 46px; height: 46px; border-radius: 50%; background: #24180d; color: #ffe39a; font: 900 30px/42px "Nunito", sans-serif; box-shadow: 0 0 0 3px #ffd977; pointer-events: none; }
#mb .rlist .it.mb-can { box-shadow: inset 0 0 0 2.5px rgba(255,217,119,.7) !important; } #mb .rlist .it.mb-hot { background: #8a6424 !important; box-shadow: inset 0 0 0 4px #ffd977, 0 0 16px rgba(255,205,95,.7) !important; } #mb .rlist .it.mb-full { opacity: .42; } #mb .rlist .it.mb-full.mb-hot { background: #6a2a1c !important; box-shadow: inset 0 0 0 4px #d8543a !important; opacity: .85; }
#mb .bn .jrs.mb-hot { box-shadow: inset 0 0 0 5px #ffd977, inset 0 0 40px rgba(255,205,95,.4); }
@keyframes mbgot { 0% { filter: brightness(2.1) drop-shadow(0 0 16px #ffd977); transform: scale(1.16); } 100% { filter: none; transform: none; } } @keyframes mbno { 0%, 100% { transform: none; } 20%, 60% { transform: translateX(-7px); } 40%, 80% { transform: translateX(7px); } } #mb .bsk.mb-got > i { animation: mbgot .45s ease-out; } #mb .rlist .it.mb-got { animation: mbgot .5s ease-out; } #mb .rlist .it.mb-no { animation: mbno .35s linear; }
@media (max-height: 820px) { #mb .bsk.mb-can > i::after { top: 35px; width: min(80px, calc(100% + 5px)); } #mb .bsk.mb-swap::after { top: 48px; width: 40px; height: 40px; font: 900 26px/36px "Nunito", sans-serif; } }
@media (max-width: 900px) { #mb .uk-cab { height: calc(100 * var(--vh)); width: calc(100 * var(--vw)); border-radius: 0; } #mb .body { grid-template-columns: 1fr; overflow: auto; } #mb .rack { flex-direction: row; overflow-x: auto; } #mb .it { min-width: 200px; } #mb .rack h3 { display: none; } #mb .stage { grid-template-columns: 1fr; } #mb .rail { grid-template-columns: repeat(4, 1fr); } #mb .uk-sign h1 { font-size: 17px; } #mb header { gap: 6px; } #mb .jar small, #mb .uk-sign .uk-nail { display: none; } #mb .scol .uk-btn .w { display: none; } #mb .scol .uk-btn { font-size: 12px; padding: 6px 2px; } #mb .rail { grid-template-columns: repeat(5, minmax(0, 1fr)) !important; gap: 5px; padding: 8px; } }
`;
const fmt = (n) => Math.round(n).toLocaleString();
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// (NOTES 388) the XP balls you hold, each a button that spends one on this gun or class; the training yard shows the same row
export const xpBallRow = (to) => { const L = to.gun ? Meta.gunLevelInfo(to.gun) : Meta.clsLevelInfo(to.cls), any = [1, 2, 3].some((t) => Meta.xpBalls(t));
  // (NOTES 428) its XP, the same everywhere, and under it what that does here: the level it reaches, or how much of this one it fills
  return `<div class="xpb"><b>XP balls</b>${[1, 2, 3].map((t) => { const n = Meta.xpBalls(t), B = XPB[t], to2 = L.span ? Meta.levelAfter(to, B) : 0, does = !L.span ? 'Max level' : to2 > L.level ? `to level ${to2}` : `${Math.max(1, Math.round(100 * B.xp / L.span))}% of level`; return `<button class="xb${t}" data-xpb="${t}" ${n && L.span ? '' : 'disabled'} title="${B.name}. ${L.span ? `${B.xp} XP: ${to2 > L.level ? `takes this ${to.gun ? 'gun' : 'class'} ${does}` : `worth ${does} ${L.level}`}.` : 'Already at max level.'}"><span>${itemPic('xp' + t, 46)}<i>${n}</i></span><small>${B.xp} XP</small><em>${does.replace(' of level', '<span class="ol"> of level</span>')}</em></button>`; }).join('')}${!L.span ? `<p class="mx">${to.gun ? 'This gun is at max level. Use XP balls on another gun or class.' : 'This class is at max level. Use XP balls on another class or gun.'}</p>` : any ? '' : '<p>You don’t have any yet. Any enemy can drop one. Bosses and champions drop bigger ones.</p>'}</div>`; };
const FAMS_GUN = ['Handling', 'Damage', 'Trade-off', 'Projectile', 'Effect', 'Element'];

export function makeModBench({ onOpen, onClose, sound, thumb, sheet }) {
  const lastDps = {}, dDps = {};   // (NOTES 278) the live damage figure: its last value per gun, and the change the last edit made
  ukInject();
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  const el = document.createElement('div'); el.id = 'mb'; document.body.appendChild(el);
  let open = false, onChange = null;
  let skOpen = false, skTry = null;   // (NOTES 432) the skins laid out on the bench, and one being tried on
  let gun = '', mcls = '', famSel = '', flashXp = '', msel = '', likes = new Map();   // famSel: the kind of mod shown, '' for all
  const guns = () => { const own = Meta.ownedGuns ? Meta.ownedGuns() : []; return own.length ? own : ['Copperhead']; };
  const pic = (g) => { let u = ''; try { u = thumb ? thumb(g) : ''; } catch (e) { u = ''; } return u ? `<img src="${u}" alt="">` : ''; };
  // (NOTES 432) the gun's skins: a tag on the bench, and when it is open a row of them. One you have goes on; one you have not is tried on, and says what opens it
  const skinRow = (g, W) => { const on = Meta.gunSkin(g), see = skTry === null ? on : skTry, lv30 = Meta.gunLevel(g) >= GUN_MAX, ml = Meta.masteryLevel(), leg = W && W.legend, K = SKINS_G.find((k) => k.id === see), base = [W ? '#' + (W.color || 0x8a8a8a).toString(16).padStart(6, '0') : '#8a8a8a', leg ? '#1c1430' : '#4a4e5a', leg ? '#f3eadb' : '#7a4528'];
    const L = [{ id: '', name: leg ? 'Legendary' : 'Plain', sw: base, text: 'The standard look.' }].concat(SKINS_G.filter((k) => !(leg && k.id === 'gold'))), P = L.find((k) => k.id === see) || L[0], open = P.id === '' || Meta.skinOpen(g, P.id);
    if (!skOpen) return `<button class="sktag" data-skopen="1">${sw3(P.sw)}<span>Skin: ${esc(P.name)}</span></button>`; void K;
    const why = open ? P.text : `${P.text} ${!lv30 ? `Get this gun to level ${GUN_MAX}` : ''}${!lv30 && P.at > ml ? ' and reach' : !lv30 ? '' : 'Reach'}${P.at > ml ? ` mastery level ${P.at}` : ''} to use this look.`
    return `<div class="skbar"><p><b class="gkf">${esc(P.name)}</b><span>${esc(why)}</span></p><div>${L.map((k) => { const ok = k.id === '' || Meta.skinOpen(g, k.id); return `<button class="${k.id === on ? 'on' : ''} ${k.id === see ? 'see' : ''} ${ok ? '' : 'shut'}" data-skin="${k.id}" title="${esc(k.name)}">${sw3(k.sw)}${ok ? '' : ukLock('#fff3d6')}</button>`; }).join('')}<button class="skx" data-skopen="0" title="Close">&times;</button></div></div>`; };
  // (NOTES 443) your loadout's slots on the gun's picture: click one and this gun goes in it (a gun already in another slot changes places)
  const loRow = (g) => { if (skOpen) return ''; const L = Meta.loadout(), n = Meta.loadoutSize(), at = L.indexOf(g); if (n === 1 && g === 'Intervention') return '';
    return `<div class="lorow"><span>${at >= 0 ? 'In your loadout' : 'Add to your loadout'}</span><div>${Array.from({ length: n }, (_, i) => `<button class="${i === at ? 'on' : ''}" data-lo="${i}" title="${i === at ? `Slot ${i + 1}` : L[i] ? `Put ${esc(g)} in slot ${i + 1} (replaces ${esc(L[i])})` : `Put ${esc(g)} in slot ${i + 1}`}"><em>${i + 1}</em>${L[i] ? pic(L[i]) : '<b>+</b>'}</button>`).join('')}</div></div>`; };
  const sw3 = (c) => `<i class="sk3" style="background:conic-gradient(from 210deg, ${c[0]} 0 45%, ${c[1]} 0 75%, ${c[2]} 0)"></i>`;
  function render() {
    // (NOTES 217, 410) '@spells': the mage's spell mods. Character mods are gone; jewelry does that now
    if (gun[0] === '@' && !Meta.classOpen('mage')) gun = '';
    const G = guns(), sp = gun[0] === '@', me = sp, cls = mcls = sp ? 'mage' : Meta.cls(),
       K = CLASSES.find((c) => c.id === cls) || { name: cls, hex: '#f2e8d5' };
    if (!me && !G.includes(gun)) gun = (Meta.loadout && Meta.loadout()[0]) || G[0];
    const LIST = sp ? SPELL_MODS.filter((m) => m.cls === cls) : GUN_MODS, owned = Meta.modsOwned().filter((id) => LIST.some((m) => m.id === id));
    const CL = Meta.clsLevelInfo(cls), fitted = sp ? Meta.spellModsOn(cls) : Meta.modsOn(gun), W = me ? null : DATA.weapons.find((w) => w.name === gun), I = me ? null : Meta.gunLevelInfo(gun);
    const cap = sp ? spellSlots(CL.level) : Meta.gunSlots(gun), top = !me && !I.span, AT = sp ? SPELL_SLOT_AT : SLOT_AT.slice(0, slotCap(W && W.rarity));   // a gun shows only the sockets its rarity can open (NOTES 164)
    // (NOTES 405) made again: the guns hang on the rack, every mod you have found stands in a jar on the shelves, the gun you are
    // working on lies on the bench with its sockets, and the jar you pick up is written out on the sheet under it.
    let h = '<div class="uk-cab bn"><div class="body">';
    // ---- the rack
    h += `<div class="rack gkwood"><div class="rtabs"><button class="${me ? '' : 'on'}" data-gun="${esc((Meta.loadout() || G)[0])}">Guns</button>${Meta.classOpen('mage') ? `<button class="${me ? 'on' : ''}" data-gun="@spells">Spells</button>` : ''}</div><div class="rlist">`;
    if (me) {   // (NOTES 269) every unlocked class, each with its own character and spell mods
    h += `<h3>The Mage's spells</h3><div class="it on" data-gun="@spells" tabindex="0" style="--c:${K.hex}"><div class="pic">${clsArt(K.id, 44)}</div><div><b>${esc(K.name)}</b><small>Class level ${CL.level}  -  ${fitted.length}/${cap} spell mods</small></div></div>`;
    } else { const LO = Meta.loadout(), GS = LO.filter((g) => G.includes(g)).concat(G.filter((g) => !LO.includes(g)));   // what you carry first
    for (const g of GS) {
      if (g === GS[0]) h += '<h3>In your loadout</h3>'; else if (GS.indexOf(g) === LO.length) h += '<h3>Your other guns</h3>';
      const w = DATA.weapons.find((q) => q.name === g), J = Meta.gunLevelInfo(g), n = Meta.modsOn(g).length + Meta.hybridsOf(g).length;   // hybrids hold slots (NOTES 301, 313)
      h += `<div class="it${g === gun ? ' on' : ''}${J.span ? '' : ' top'}" data-gun="${esc(g)}" tabindex="0" style="--c:${(w && RARITY_HEX[w.rarity]) || '#f2e8d5'}"><div class="pic">${pic(g)}</div><div><b>${esc(g)}</b><small>Level ${J.level}, ${n}/${Meta.gunSlots(g)} mods</small><div class="xb"><i style="width:${J.span ? (100 * J.into / J.span).toFixed(1) : 100}%"></i></div></div></div>`;
    }
    }
    h += '</div>';
    if (!me) { const PR = Meta.presets(cls);   /* (NOTES 265) three presets for this class */
      h += `<div class="pres"><h3>Loadout sets</h3>${PR.map((P, i) => `<div class="pre${P ? '' : ' none'}" title="${P ? esc(`${P.guns.join(' + ')}, their mods${P.jw && P.jw.length ? ` and ${P.jw.length} pieces of jewelry` : ''}`) : 'Empty'}"><b>${i + 1}</b>${P ? `<span class="pg">${P.guns.slice(0, 2).map(pic).join('')}</span>` : '<small>Empty</small>'}<button data-psave="${i}" title="Save your loadout guns, their mods and keystones, and the jewelry you have on">Save</button>${P ? `<button data-pload="${i}">Load</button>` : ''}</div>`).join('')}</div>`; }
    h += '</div><div class="main">';
    const col = me ? K.hex : (W && RARITY_HEX[W.rarity]) || '#f2e8d5', kid = me ? '' : Meta.keyOn(gun), keyOpen = !me && I.level >= KEY_AT, owns = (id) => Meta.modLevel(id) > 0;
    const all = LIST.concat(me ? [] : KEY_MODS), isKey = (id) => !me && KEY_MODS.some((m) => m.id === id);
    if (!all.some((m) => m.id === msel) || !owns(msel)) msel = fitted.find(Boolean) || (LIST.find((m) => owns(m.id)) || {}).id || '';
    // ---- the bench: the gun, its level and its damage, and a socket for every mod it can take
    h += `<div class="bn-gun gkwood" style="--c:${col}"><div class="nm">`;
    if (me) h += `${ukRing(CL.span ? CL.into / CL.span : 1, CL.level, 'Class lv', { col: '#7fd3ff', size: 86 })}<div><h2 class="gkf">${esc(K.name)}${sp ? ' spells' : ''}</h2><div class="sub">${CL.span ? `${fmt(Math.ceil(CL.span - CL.into))} XP to level ${CL.level + 1}` : 'Max level'}</div></div>`;
    else h += `${ukRing(top ? 1 : I.into / I.span, I.level, 'Gun lv', { top, size: 86 })}<div><h2 class="gkf">${esc(gun)}</h2><div class="sub">${W ? `<i class="rrw" style="color:${RARITY_HEX[W.rarity]}">${W.rarity}</i> ${esc(W.cls)}, ` : ''}+${Math.round(gunDamage(I.level) * 100)}% damage, ${top ? 'max level' : `${fmt(Math.ceil(I.span - I.into))} XP to level ${I.level + 1}`}</div></div>${(() => { const F = sheet && sheet(gun); if (!F) return ''; const v = Math.round(F.dps);   /* (NOTES 278) the live damage figure */
      if (lastDps[gun] !== undefined && lastDps[gun] !== v && lastDps[gun] > 0) dDps[gun] = v / lastDps[gun] - 1; lastDps[gun] = v; const d = dDps[gun];
      return `<div class="dpsfig" title="Damage per second against one target, reloads included, with this gun's mods, level and keystone, your class and your jewelry. Bonuses that depend on the moment (range, height, speed, the enemy's state) are not counted."><b class="gkf">${fmt(v)}</b><span>damage per second</span>${d ? `<i class="${d > 0 ? 'up' : 'dn'}">${d > 0 ? '+' : ''}${Math.round(d * 100)}%</i>` : ''}</div>`; })()}`;
    h += `</div><div class="bn-art">${me ? clsArt(K.id, 260) : `<canvas data-gun3d="${esc(gun)}"${skTry !== null ? ` data-skin="${skTry}"` : ''}></canvas>${loRow(gun)}${skinRow(gun, W)}`}</div><div class="rail">`;
    // an empty socket takes the mod in your hand
    const put0 = msel && !isKey(msel) && !fitted.includes(msel) ? msel : '', putK = msel && isKey(msel) && kid !== msel ? msel : '', nameOf = (id) => esc((all.find((m) => m.id === id) || {}).name || '');
    const HyL = !me && !sp ? Meta.hybridsOf(gun) : [], o0 = HyL.length;   // (NOTES 301, 313) hybrids hold the first sockets for good
    for (let i = 0; i < AT.length; i++) {
      if (i < o0) { const Hy = HyL[i]; h += `<div class="bsk hyb" title="A hybrid, bound here for good. ${esc(modLine(Hy.a, Hy.lv, W))}, ${esc(modLine(Hy.b, Hy.lv, W))}"><i class="pair">${modArt(Hy.a, { glow: false })}${modArt(Hy.b, { glow: false })}</i><b>Hybrid ${Hy.lv}</b></div>`; }
      else if (i >= cap) h += `<div class="bsk lock" title="Unlocks at ${me ? 'class' : 'gun'} level ${AT[i]}"><i>${ukLock('#a8936e')}</i><b>Level ${AT[i]}</b></div>`;
      else if (fitted[i - o0]) { const id = fitted[i - o0], M = LIST.find((m) => m.id === id), lv = Meta.modLevel(id), bad = !me && modNote(id, W); h += `<div class="bsk full${msel === id ? ' sel' : ''}" data-sk="${i - o0}" data-sel="${id}" title="${esc(modLine(id, lv, W))}"><i>${modArt(id, { glow: false })}</i><b>${esc(M.name)}</b><button data-fit="${id}" title="Remove">&times;</button>${bad ? '<u title="Doesn’t work on this gun">!</u>' : ''}</div>`; }
      else h += `<div class="bsk empty" data-sk="${i - o0}" ${put0 ? `data-fit="${put0}" title="${!me && Meta.modHome(put0, gun) ? `Move ${nameOf(put0)} here from ${esc(Meta.modHome(put0, gun))}` : `Equip ${nameOf(put0)} here`}"` : 'title="Click a mod to equip it here"'}><i>+</i><b>Empty</b></div>`;
    }
    if (!me) { const KM = kid && modOf(kid);   // (NOTES 260) the keystone socket: one per gun, from gun level KEY_AT
      h += KM ? `<div class="bsk key full${msel === kid ? ' sel' : ''}" data-sk="k" data-sel="${kid}" title="${esc(modLine(kid, 1, W))}"><i>${modArt(kid, { glow: false })}</i><b>${esc(KM.name)}</b><button data-key="${kid}" title="Remove">&times;</button></div>` : keyOpen ? `<div class="bsk key empty" data-sk="k" ${putK ? `data-key="${putK}"` : ''} title="${putK ? (Meta.keyHome(putK, gun) ? `Move ${nameOf(putK)} here from ${esc(Meta.keyHome(putK, gun))}` : `Equip ${nameOf(putK)} here`) : 'A keystone gives a gun a big change that also has a downside. Champions and bosses drop them.'}"><i>+</i><b>Keystone</b></div>` : `<div class="bsk key lock" title="The keystone slot unlocks at gun level ${KEY_AT}. A keystone gives a gun a big change that also has a downside."><i>${ukLock('#a8936e')}</i><b>Level ${KEY_AT}</b></div>`; }
    h += `</div><div class="bn-low ${me ? 'one' : ''}"><div class="bn-sigs">`;
    if (!me) {
      const sg = SIG[gun.replace(/^Legendary /, '')], ev = Meta.gunEvolved(gun) || sigCore(gun);   /* an oddity's special is how it works: always on (NOTES 214) */
      const AFF_MODS = { Damage: ['dmg', 'heavy'], CritDamage: ['critx'], CritChance: ['crit'], Multishot: ['split'], MagSize: ['mag', 'drum'], ReloadSpeed: ['reload', 'light'], Ricochet: ['bounce'], Pierce: ['pierce'], HeadshotDamage: ['head'], ExplosionRadius: ['range'], }, xk = {};
      for (const k in (sg && sg.aff) || {}) for (const id of AFF_MODS[k] || []) xk[id] = sg.aff[k];   /* its leanings: those mods count for more on it */
      const ids = [...new Set((READS[gun.replace(/^Legendary /, '')] || []).concat(Object.keys(xk)))], rd = ids.map((id) => modOf(id)).filter(Boolean); likes = new Map(ids.map((id) => [id, xk[id] || 1]));
      if (sg) h += `<div class="bn-sig${ev ? ' on' : ''}"><b>${ev ? '' : ukLock('#a8936e')}Special: ${esc(sg.name)}</b><span>${esc(sg.short || '')}${sg.up && sigCore(gun) ? (Meta.gunEvolved(gun) ? ` <b>${esc(sg.up.name)}:</b> ${esc(sg.up.short)}` : ` Level ${GUN_MAX}: ${esc(sg.up.short.charAt(0).toLowerCase() + sg.up.short.slice(1))}`) : ''}${ev ? '' : ` ${top ? 'Ready to evolve at the Lectern.' : `You can evolve it at the Lectern at gun level ${GUN_MAX}.`}`}</span>${rd.length ? `<small>Works well with ${rd.map((m) => `${esc(m.name)}${xk[m.id] ? ` (x${xk[m.id]})` : ''}`).join(', ')}</small>` : ''}</div>`;
      { const ns = Meta.gunShards(gun); if (ns) h += `<div class="bn-sig on"><b><img src="ui/items/shard.webp" alt="" width="22" height="22">Psiloshards ${ns} of ${SHARD_GUN_MAX}</b><span>+${Math.round(Meta.shardDmg(gun) * 100)}% damage with this gun</span></div>`; }   // (NOTES 363)
      // two elements on this gun (fitted, or in its hybrid): what they set off together (NOTES 144)
      const els = [...new Set(fitted.filter(Boolean).concat(Meta.hybridsOf(gun).flatMap((Hy) => [Hy.a, Hy.b])).map((id) => (GUN_MODS.find((m) => m.id === id) || {}).el).filter(Boolean))];
      if (els.length >= 2) {
        const fus = Meta.machineOn('fusion'), cru = Meta.machineOn('crucible'), cards = [];
        if (els.length >= 3) for (const T of TRIOS) if (T.els.every((e) => els.includes(e))) cards.push({ R: T, els: T.els, off: !cru || Meta.upgradeLocked(T.name), why: !cru ? `Unlocks when you clear level ${UNLOCK_AT.crucible}` : `Needs the ${T.need} deed` });
        for (let i = 0; i < els.length; i++) for (let j = i + 1; j < els.length; j++) { const D = duoOf(els[i], els[j]); if (D) cards.push({ R: D, els: [D.a, D.b], off: !fus, why: `Works once level ${UNLOCK_AT.fusion} is cleared` }); }
        for (const c of cards) h += `<div class="bn-sig${c.off ? '' : ' on'}"><b>${c.els.map((e) => modArt(e, { glow: false })).join('')}${esc(c.R.name)}</b><span>${esc(c.R.desc)}${c.off ? ` ${esc(c.why)}.` : ''}</span></div>`;
      }
    } else { likes = new Map(); h += '<div class="bn-sig on"><b>Spell mods</b><span>Each one improves one of the Mage’s spells. They only drop while you play as the Mage.</span></div>'; }
    h += `</div>${sp ? '' : xpBallRow({ gun })}</div></div>`;
    let sheetH = '';
    // ---- the sheet: the mod you picked up, in words, and what you can do with it
    { const id = msel, M = id && all.find((m) => m.id === id);
      let q = '<div class="bn-sheet gkpaper">';
      if (!M) q += '<p class="bn-none">No mods yet. Any enemy can drop one. Elites and bosses drop more.</p>';
      else if (isKey(id)) { const on = kid === id, kn = keyNote(id, W), home = Meta.keyHome(id, gun);
        q += `<header>${modArt(id, { glow: false })}<div><h2 class="gkf">${esc(M.name)}</h2><small>Keystone${home ? `. Equipped on ${esc(home)}` : ''}</small></div></header><p>${esc(modLine(id, 1, W))}</p>${kn ? `<p class="bad">Doesn’t work on this gun. ${esc(kn)}</p>` : ''}<footer><button class="gkb ${on ? '' : 'red'}" data-key="${id}" ${keyOpen ? '' : 'disabled'}>${on ? 'Remove' : keyOpen ? (home ? 'Move here' : 'Equip') : `Unlocks at gun level ${KEY_AT}`}</button></footer>`; }
      else { const lv = Meta.modLevel(id), on = fitted.includes(id), max = lv >= MOD_MAX, c = modCostOf(id, lv), can = !max && Meta.spores() >= c, spare = Meta.modSpare(id), home = !me && !on ? Meta.modHome(id, gun) : null, nouse = me ? '' : modNote(id, W), full = !on && fitted.filter(Boolean).length + o0 >= cap;
        q += `<header>${modArt(id, { glow: false })}<div><h2 class="gkf">${esc(M.name)}</h2><small>Rank ${lv} of ${MOD_MAX}${home ? `. Now on ${esc(home)}` : ''}</small><div class="rk">${Array.from({ length: MOD_MAX }, (_, k) => `<i class="${k < lv ? 'f' : ''}"></i>`).join('')}</div></div></header>`;
        q += `<p>${esc(modLine(id, lv, W))}</p>${max ? '' : `<p class="nx">Next rank: ${esc(modLine(id, lv + 1, W))}</p>`}${likes.has(id) ? `<p class="lk">This gun gets more from it${likes.get(id) > 1 ? ` (x${likes.get(id)})` : ''}.</p>` : ''}${nouse ? `<p class="bad">Does nothing on this gun. ${esc(nouse)}</p>` : ''}`;
        q += `<footer><button class="gkb ${on ? '' : 'red'}" data-fit="${id}" ${full ? 'disabled' : ''} title="${home ? `A mod can only be on one gun at a time. Equipping it here removes it from ${esc(home)}.` : ''}">${on ? 'Remove' : full ? 'No free slot' : home ? 'Move here' : nouse ? 'Equip anyway' : 'Equip'}</button><button class="gkb green" data-up="${id}" ${can ? '' : 'disabled'}>${max ? 'Max rank' : `Rank up ${ukSpore(17)} ${fmt(c)}`}</button></footer>`;
        if (on && !me && Meta.canTwin(gun, id)) q += `<button class="rec" data-twin="${id}" title="Your Echo Crystal lets a mod sit twice on a gun.">Equip it a second time</button>`;
        if (spare) q += `<button class="rec" data-rec="${id}">Recycle a spare copy for ${RECYCLE} spores (${spare} spare)</button>`; }
      q += '</div>'; sheetH = q; }
    // ---- the shelves: a jar for every mod, by kind; the ones on this gun first
    h += '<div class="bn-side">';
    const fams = sp ? ['Spell'] : FAMS_GUN, tabs = sp ? [] : fams.concat(['Keystone']);
    if (!tabs.includes(famSel)) famSel = '';
    h += `<div class="fchips">${tabs.length ? ['', ...tabs].map((F) => `<button class="${famSel === F ? 'on' : ''}" data-fam="${F}">${F || 'All'}</button>`).join('') : ''}${owned.length ? `<em>${sp ? 'Drag a mod onto a slot' : 'Drag a mod onto a slot or a gun'}</em>` : ''}<span>${owned.length} of ${LIST.length} found</span></div>`;
    let lost = 0; const deep = [0, 0, 0, 0, 0], jars = [];   // (NOTES 390) what is left to find, by where it starts to drop
    const rank = (M) => (fitted.includes(M.id) ? 0 : owns(M.id) ? (me || !modNote(M.id, W) ? (likes.has(M.id) ? 1 : 2) + (!me && Meta.modHome(M.id, gun) ? 0.5 : 0) : 3) : Meta.modFound(M.id) ? 4 : 5);
    const jar = (M, key) => { const lv = Meta.modLevel(M.id), on = key ? kid === M.id : fitted.includes(M.id), nouse = lv && !me && (key ? keyNote(M.id, W) : modNote(M.id, W)), found = lv || Meta.modFound(M.id), at = lv && !me && !on ? (key ? Meta.keyHome(M.id, gun) : Meta.modHome(M.id, gun)) : null;   /* (NOTES 442) the gun that has it now */
      return `<button class="jr ${on ? 'on' : ''} ${lv ? '' : 'none'} ${msel === M.id ? 'sel' : ''} ${key ? 'ky' : ''} ${nouse ? 'nouse' : ''}" ${lv ? `data-sel="${M.id}"` : 'disabled'} title="${lv ? `${at ? `On ${esc(at)}. ` : ''}${esc(modLine(M.id, lv, W))}` : found ? 'You own none now. Find another copy.' : 'Not found yet'}"><span class="gl">${found ? modArt(M.id, { glow: false }) : '<em>?</em>'}</span><b>${found ? esc(M.name) : '???'}</b>${lv ? (key ? '<small>Keystone</small>' : `<small><i style="width:${100 * lv / MOD_MAX}%"></i></small>`) : '<small class="no"></small>'}${on ? '<u class="eq">On</u>' : likes.has(M.id) && lv ? '<u class="lk" title="This gun gets more from it">+</u>' : ''}${at ? `<u class="at">${pic(at) || 'In use'}</u>` : ''}${lv && !key ? `<u class="lv">${lv}</u>` : ''}</button>`; };
    if (famSel !== 'Keystone') for (const M of LIST.filter((q) => fams.includes(MOD_FAMILY(q.id)) && (!famSel || MOD_FAMILY(q.id) === famSel)).sort((a, b) => rank(a) - rank(b))) { if (!owns(M.id) && !Meta.modFound(M.id)) { lost++; deep[modRegion(M.id)]++; } jars.push(jar(M, false)); }
    if (!me && (!famSel || famSel === 'Keystone')) for (const M of KEY_MODS.slice().sort((a, b) => (owns(b.id) ? 1 : 0) - (owns(a.id) ? 1 : 0))) jars.push(jar(M, true));
    h += `<div class="jrs">${jars.join('')}`;
    if (lost) h += `<p class="left">${lost} more to find. ${sp ? `They drop while you play the ${esc(K.name)}.` : 'Any enemy can drop one. Elites and bosses drop more.'} Where: ${deep.map((n, r) => (n ? `${n} ${r === 0 ? 'on any level' : r === 4 ? 'in the Rot' : `from ${REGION_NAME[r]} down`}` : '')).filter(Boolean).join(', ')}.</p>`;
    h += `</div>${sheetH}</div></div></div></div>`;
    void W; morph(el, h); if (flashXp) { const n = el.querySelector('.stage .nm'); if (n) n.classList.add('xpfl', flashXp); flashXp = ''; }   // (NOTES 325) a click keeps your place
  }
  // ---- (NOTES 471) dragging: take a mod or a keystone from its jar or out of its socket and let go of it over a socket, over the gun, over a
  // gun on the rack, or over the shelves to put it back. The places that would take it light up; a full socket under it says it will swap
  let drag = null, dropped = 0; const isK = (id) => KEY_MODS.some((m) => m.id === id), MARKS = ['mb-from', 'mb-can', 'mb-hot', 'mb-swap', 'mb-full'];
  function endDrag() { const D = drag; drag = null; if (!D) return null; for (const [n, f] of D.L) removeEventListener(n, f, true); cancelAnimationFrame(D.raf || 0); document.body.classList.remove('mb-dragging'); if (D.g) D.g.remove(); el.classList.remove('dr', 'dr-bad'); el.querySelectorAll(MARKS.map((c) => '.' + c).join(',')).forEach((q) => q.classList.remove(...MARKS)); return D; }
  function lift(D) {
    const spell = gun[0] === '@', W = spell ? null : DATA.weapons.find((w) => w.name === gun); D.key = isK(D.id); D.on = D.key ? (Meta.keyOn(gun) === D.id ? 0 : -1) : (spell ? Meta.spellModsOn(mcls) : Meta.modsOn(gun)).indexOf(D.id);
    if (msel !== D.id) { msel = D.id; render(); D.b = el.querySelector(D.sock < 0 ? `.jr[data-sel="${D.id}"]` : `.bsk[data-sk="${D.key ? 'k' : D.sock}"]`) || D.b; }   /* the sheet says what it is while you carry it */
    D.g = document.createElement('div'); D.g.className = 'mb-drag' + (D.key ? ' ky' : ''); D.g.innerHTML = modArt(D.id, { glow: false }); document.body.appendChild(D.g); document.body.classList.add('mb-dragging'); el.classList.add('dr'); if (!spell && (D.key ? keyNote(D.id, W) : modNote(D.id, W))) el.classList.add('dr-bad');
    D.b.classList.add('mb-from'); for (const q of el.querySelectorAll('.bsk[data-sk]')) if (aim(D, q)) q.classList.add('mb-can');
    for (const q of el.querySelectorAll('.rlist .it[data-gun]')) { const g = q.dataset.gun; if (g !== gun && g[0] !== '@') q.classList.add(roomOn(g, D) ? 'mb-can' : 'mb-full'); } sound('S_UIMove');
  }
  const roomOn = (g, D) => (D.key ? Meta.gunLevelInfo(g).level >= KEY_AT : Meta.modsOn(g).includes(D.id) || Meta.modsOn(g).length < Meta.modRoom(g));
  // what letting go over this socket does: which one it goes in, and whether something is in the way
  function aim(D, q) {
    if ((q.dataset.sk === 'k') !== D.key) return null; if (D.key) return D.on < 0 ? { k: 'sock', i: 0, q, swap: q.classList.contains('full') } : null; const i = +q.dataset.sk, E = gun[0] === '@' ? Meta.spellModsOn(mcls) : Meta.modsOn(gun);
    if (i >= E.length) { if (D.on >= 0 && !(D.sock < 0 && gun[0] !== '@' && Meta.canTwin(gun, D.id))) return null; return { k: 'sock', i: E.length, q: el.querySelector(`.bsk[data-sk="${E.length}"]`) || q }; } return i === (D.sock >= 0 ? D.sock : D.on) ? null : { k: 'sock', i, q, swap: true };
  }
  function over(D) {
    const t = document.elementFromPoint(D.x, D.y); if (!t || !el.contains(t)) return null; const s = t.closest('.bsk'), it = t.closest('.rlist .it[data-gun]');
    if (s && s.dataset.sk !== undefined) { const A = aim(D, s); if (A) return A; }
    if (it) { const g = it.dataset.gun; return g === gun || g[0] === '@' ? null : { k: 'gun', g, q: it, no: !roomOn(g, D) }; }
    if (t.closest('.bn-gun') && D.on < 0) { const s0 = el.querySelector(D.key ? '.bsk.key.empty[data-sk]' : '.bsk.empty[data-sk]'); return s0 ? aim(D, s0) : null; }
    const sh = t.closest('.bn-side'); return sh && D.sock >= 0 ? { k: 'shelf', q: el.querySelector('.jrs') } : null;
  }
  function track(D) { D.g.style.left = D.x + 'px'; D.g.style.top = D.y + 'px'; const T = over(D), was = D.to; D.to = T; if ((was && was.q) === (T && T.q)) return; if (was && was.q) was.q.classList.remove('mb-hot', 'mb-swap'); if (T && T.q) { T.q.classList.add('mb-hot'); if (T.swap) T.q.classList.add('mb-swap'); if (!T.no) sound('S_UIMove'); } }
  function letGo(D) {
    const T = D.to, id = D.id, spell = gun[0] === '@'; if (!T) { render(); return; } let ok = false, off = false;
    if (T.k === 'sock') ok = D.key ? Meta.setKey(gun, id) : spell ? Meta.placeSpellMod(mcls, id, T.i, D.sock) : Meta.placeMod(gun, id, T.i, D.sock);
    else if (T.k === 'gun') { if (!T.no) ok = D.key ? Meta.keyOn(T.g) === id || Meta.setKey(T.g, id) : Meta.modsOn(T.g).includes(id) || Meta.toggleMod(T.g, id); }
    else { off = true; ok = D.key ? Meta.setKey(gun, id) : spell ? Meta.toggleSpellMod(mcls, id) : Meta.toggleMod(gun, id); }
    msel = id; sound(ok ? (off ? 'S_UISelect' : 'S_Fit') : 'S_Deny'); const y = (el.querySelector('.rlist') || {}).scrollTop || 0; render(); { const r = el.querySelector('.rlist'); if (r) r.scrollTop = y; } if (ok && onChange) onChange();
    const q = T.k === 'gun' ? [...el.querySelectorAll('.rlist .it[data-gun]')].find((n) => n.dataset.gun === T.g) : T.k === 'sock' && ok ? el.querySelector(`.bsk[data-sk="${D.key ? 'k' : T.i}"]`) : null; if (q) q.classList.add(ok ? 'mb-got' : 'mb-no');
  }
  el.addEventListener('dragstart', (e) => e.preventDefault());
  el.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || drag || e.target.closest('.bsk > button')) return; const b = e.target.closest('.jr[data-sel], .bsk.full[data-sk]'); if (!b) return;
    const D = drag = { id: b.dataset.sel, b, sock: b.dataset.sk === undefined ? -1 : b.dataset.sk === 'k' ? 0 : +b.dataset.sk, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, L: [], g: null, to: null };
    const roll = () => { if (drag !== D) return; D.raf = requestAnimationFrame(roll); const r = el.querySelector('.rlist'), q = r && r.getBoundingClientRect(); if (!q || D.x < q.left || D.x > q.right) return; const v = D.y < q.top + 44 && D.y > q.top - 60 ? -1 : D.y > q.bottom - 44 && D.y < q.bottom + 60 ? 1 : 0; if (v) { const y = r.scrollTop; r.scrollTop += v * 9; if (r.scrollTop !== y) track(D); } };
    const move = (ev) => { D.x = ev.clientX; D.y = ev.clientY; if (!D.g) { if (Math.hypot(D.x - D.x0, D.y - D.y0) < 7) return; lift(D); roll(); } ev.preventDefault(); track(D); },
      up = (ev) => { const go = !!D.g; endDrag(); if (go) { dropped = performance.now(); ev.preventDefault(); letGo(D); } },
      stop = (ev) => { if (ev.type === 'blur' && ev.target !== window) return; /* (a button losing its focus is not the window losing it) */ if (ev.type === 'keydown') { if (ev.code !== 'Escape' || !D.g) return; ev.stopPropagation(); ev.preventDefault(); } dropped = performance.now(); endDrag(); };
    D.L = [['pointermove', move], ['pointerup', up], ['pointercancel', stop], ['blur', stop], ['keydown', stop]]; for (const [n, f] of D.L) addEventListener(n, f, true);
  });
  el.addEventListener('click', (e) => {
    if (performance.now() - dropped < 80) return;   /* the end of a drag, not a click */
    const t = e.target.closest('[data-a],[data-up],[data-sel],[data-fit],[data-twin],[data-gun],[data-fam],[data-xpb],[data-rec],[data-key],[data-psave],[data-pload],[data-skopen],[data-skin],[data-lo]'); if (!t) { if (e.target === el) close(); return; }
    if (t.dataset.a === 'close') { close(); return; }
    if (t.dataset.skopen) { skOpen = t.dataset.skopen === '1'; skTry = null; sound('S_UIMove'); }
    else if (t.tagName === 'BUTTON' && t.dataset.skin !== undefined) { const id = t.dataset.skin; if (Meta.setGunSkin(gun, id)) { skTry = null; sound('S_Fit'); } else { skTry = id; sound('S_UISelect'); } }
    else if (t.dataset.lo) { if (Meta.setLoadoutSlot(+t.dataset.lo, gun)) { Meta.gunSeen(gun); sound('S_Fit'); } else sound('S_Deny'); }
    else if (t.dataset.gun) { gun = t.dataset.gun; skTry = null; if (t.dataset.cls) mcls = t.dataset.cls; sound('S_UIMove'); }
    else if (t.dataset.xpb) { const to = { gun }, L0 = to.gun ? Meta.gunLevel(gun) : Meta.clsLevel(mcls); if (Meta.useXpBall(+t.dataset.xpb, to)) { const up = (to.gun ? Meta.gunLevel(gun) : Meta.clsLevel(mcls)) > L0; sound(up ? 'S_LevelUp' : 'S_Upgrade'); flashXp = up ? 'up' : 'on'; } else sound('S_Deny'); }
    else if (t.dataset.sel) { const again = msel === t.dataset.sel && e.detail >= 2; msel = t.dataset.sel; if (again && t.classList.contains('jr')) { const id = msel, ok = KEY_MODS.some((m) => m.id === id) ? Meta.setKey(gun, id) : gun === '@spells' ? Meta.toggleSpellMod(mcls, id) : Meta.toggleMod(gun, id); sound(ok ? 'S_UISelect' : 'S_Deny'); } else sound('S_UIMove'); }
    else if (t.dataset.fam !== undefined) { famSel = t.dataset.fam; sound('S_UIMove'); }
    else if (t.dataset.up) { if (Meta.upgradeMod(t.dataset.up)) sound('S_Upgrade'); else sound('S_Deny'); }
    else if (t.dataset.twin) { if (Meta.twinMod(gun, t.dataset.twin)) sound('S_UISelect'); else sound('S_Deny'); }
    else if (t.dataset.fit) { if (gun === '@spells' ? Meta.toggleSpellMod(mcls, t.dataset.fit) : Meta.toggleMod(gun, t.dataset.fit)) sound('S_UISelect'); else sound('S_Deny'); }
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
  function close() { if (!open) return; endDrag(); open = false; skOpen = false; skTry = null; el.classList.remove('on'); onClose(); }
  return { show, close, isOpen: () => open };
}
