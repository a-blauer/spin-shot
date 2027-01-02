// Boot: fonts, atlases, audio, world build, input (pointer lock + keyboard), fixed-ish game loop.
import './fast.js';
import { underfoot, wayOut } from './danger.js';
import { modNote } from './modfit.js';
import { Turret } from './turret.js';
import { TitleFilm } from './title_film.js';
import { VILLAGE_IDX } from './map_descent.js';
import { CLASSES, rollBuff, rollGunMod } from './classes.js';
import { MELEE, rollMelee } from './melee.js';
import { FEAT } from './data.js';
import { DATA, MUTATORS, setMutators, mutators, mutXp, DIFFS, RARITY_HEX, RAR_ORDER, RAR_INK, gunMl, difficulty, setDifficulty, zombieCount, maxAlive, zombieHealth, setHorde, ENEMY_CREATURES } from './data.js';
import { preloadGunSounds } from './gunsound.js';
import { buildCharacter, animateCharacter, fitHeld, poseHeld, poseShow, poseArm, holdBar, compactCharacter, compactSteps, dropCharacter } from './character.js';
import { loadJewels, fingerPlan } from './jewels3d.js';
import { levelJewels, jewelPic, JEWEL, jewelLines, TIERS } from './jewels.js';
import { jewelSigns } from './jewel_signs.js';
import { cosDropPool } from './cos_drops.js';
import { gunsLeft, gunsAll, gunsShut } from './gun_drops.js';
import { XPB, BIND_FROM, gunDamage, GUN_DMG, modOf, dropPool, SLOT_AT, slotCap, KEY_AT, modCostOf, GUN_MAX, GUN_XP } from './mods.js';
import { COSMETICS, DEFAULT_LOOK, SLOTS, SLOT_NAMES, needText, PAGES, SHAPES, bodyStatLines, DEFAULT_SHAPE, FACE_PRESETS, parseLook } from './cosmetics.js';
import { Net } from './net.js';
import { run, soon, soonTick } from './soon.js';
import { makeVillageUI } from './village_ui.js';
import { makeAbilityPreview } from './ability_preview.js';
import { morph } from './morph.js';
import { COS_SHEETS } from './cos_sheet.js';
import { GK_TABS } from './gk.js';
import { makeCraft } from './craft.js';
import { makePress } from './press.js';
import { makeChestUI } from './chestui.js';
import * as THREE from 'three';
import { loadAtlas, loadCreaturePack, Atlas, G as UNI, toonMaterial } from './render.js';
import { shapeId, World, geoLook } from './world.js';
import { MAPS } from './maps.js';
import { setParts } from './puppet.js';
import { loadBlight, loadBlightBoss } from './blight.js';
import { loadFolk, folkAhead, folkIn } from './folk.js';
import { folkOf } from './descent.js';
import { Body3D, bodies3dInit, bodies3dBegin, bodies3dEnd, bodyAhead } from './body3d.js';
import { SunShadow } from './shadow.js';
import { GpuClock } from './gpuclock.js';
import { Audio, packsOf } from './audio.js';
import { Hud } from './hud.js';
import { Game } from './game.js';
import { MACHINES, machine, ASC, ROMAN, temperOf, attuneOf } from './deeds.js';
import { coreSvg, rollPart, FAMILIES, famIndex } from './cores.js';
import { TRAINING } from './trainer.js';
import { TREES } from './talents.js';
import { Range } from './range.js';
import { makeModBench } from './mods_ui.js';
import { LEVELS, REGIONS } from './descent.js';
import { curtain } from './curtain.js';
import { warmLevel, warmIdle, told } from './warm.js';
import { levels, levelOf, LEVEL_LINE, favOf } from './levels.js';
import { LIVE_BOSSES } from './dest.js';
import { ruleOf } from './rules.js';
import { modArt, MOD_HUE } from './mod_art.js';
import { makeRangeUI, rangeSplash } from './range_ui.js';
import { lobbyTheme, menusTheme } from './lobby_theme.js';
import { levelDoneInit } from './level_done.js';
import { tabTick } from './tabscreen.js';
import { ukCorners, ukIvy, ukLock, ukGnome, ukRing, clsArt, ukSpore } from './ui_kit.js';
import { makeShell, UZ, TAB_ICONS } from './menu_shell.js';
import { cosSource } from './cos_drops.js';
import { masteryList } from './mastery.js';
import { perksOf } from './perks.js';   // (NOTES 568)
import { perkArt, PERK_CSS } from './perk_signs.js';
import { skinOf } from './gunskins.js';
import { GUNS_OUT, CP_PER_LV } from './meta.js';
import MAP_PINS from './map_pins.json';
import { showUnlock, unlockShowing } from './unlock_fx.js';
import { VARIANTS, varSvg } from './variants.js'; import { SPELL, CLASS_SPELLS } from './spells.js';
import { Meta, UNLOCK_AT, CLASS_AT, UNLOCK_NAMES, GNOMES, STARTERS, ACHIEVEMENTS, GROUPS, SKINS, WORLD, MEDALS, MEDAL_HEX, HEIRLOOM_ROUND, CLASS_META, CLASS_MAX_LEVEL, CLASS_LEVELS, CLASS_LEVEL_NAMES } from './meta.js';
import { lbTop, lbCached, lbOn, fmtTime, lbInit, lbSubmit } from './lastboard.js';
import { fetchAhead, rigsBusy } from './rigged.js';
lbInit();   // (NOTES 353) the Last Stand's board
if (/[?&]test/.test(location.search)) window.__lb = { lbSubmit, lbTop };   // (NOTES 354) for checking the board

THREE.ColorManagement.enabled = false;
const params = new URLSearchParams(location.search);
if (params.has('grade')) { const v = params.get('grade').split(',').map(Number); UNI.grade.value.set(...[0, 1, 2, 3].map((i) => (isFinite(v[i]) ? v[i] : UNI.grade.value.getComponent(i)))); }   // test: ?grade=air,sat,knee,on
const TEST = params.has('test');
const URLMAP = params.has('map') ? +params.get('map') : -1;
const RANGE = !!window.POLYSHOT_RANGE || params.has('range');   // the training ground page (range.js) sets this before the game loads   // ?map=1 builds that map straight away (tests)
Meta.load(); Meta.setUnlockAll(TEST);
if (TEST) import('./signatures.js').then((m) => { window.__sig = m; });
if (TEST) window.__trn = TRAINING;
if (TEST) import('./turret.js').then((m) => { window.__T = m; });
if (TEST) import('./casthand.js').then((m) => { window.__SHAPE = m.SHAPE; });
if (TEST) import('./spellrun.js').then((m) => { window.__prop = m.castThing; });
if (TEST) { window.__DATA = DATA; window.__cosPool = cosDropPool; window.__modCostOf = modCostOf; }
if (TEST) import('./mods.js').then((m) => { window.__mods = m; });
if (TEST) window.__rollPart = rollPart;
if (TEST) window.__openLobby = () => openLobby();
if (TEST) window.__beginRun = () => beginRun();   /* playtest bot */
if (TEST) window.__onVillage = (k, a) => onVillage(k, a);   // (NOTES 271) open a village window from a test
if (TEST) window.__meta = { Meta, ACHIEVEMENTS, CLASS_META, WORLD, SKINS, STARTERS, MELEE, VARIANTS, rollBuff, rollGunMod, rollMelee };

const glCanvas = document.getElementById('gl');
const hudCanvas = document.getElementById('hud');
const title = document.getElementById('title');
const loading = document.getElementById('loading');
const status = (t) => { if (loading && t) loading.textContent = t; };   // only a failure writes here now
// (NOTES 206) the loading screen's bar: 0..1. It only ever moves forward within one load.
const loadFill = document.getElementById('loadfill'), loadPct = document.getElementById('loadpct');
let loadP = 0;
const progress = (p, reset) => { loadP = reset ? p : Math.max(loadP, p); if (loadFill) loadFill.style.transform = 'scaleX(' + Math.max(0.03, loadP).toFixed(3) + ')'; if (loadPct) loadPct.textContent = Math.round(loadP * 100) + '%'; };
const paint = () => new Promise((r) => requestAnimationFrame(() => setTimeout(r, 0)));   // let the bar draw before the next heavy step

// (NOTES 616) three.js asks the card after each new program whether it went well, three questions, and for each the game waits until the card has done everything else it was told: a fifth of the time behind the loading screen. Only the
// tests need to know (not with &fast)
const openCard = (o) => { const R = new THREE.WebGLRenderer(o); R.debug.checkShaderErrors = /[?&](test|check)\b/.test(location.search) && !/[?&]fast\b/.test(location.search); return R; };
const renderer = openCard({ canvas: glCanvas, antialias: false /* (NOTES 543) the picture is smoothed in its own target (post.js); four samples a dot of the canvas as well were a hundred megabytes for nothing */, powerPreference: 'high-performance', reversedDepthBuffer: true });   // float depth with a reversed range: far surfaces keep their precision, so layered map pieces stop fighting
// (NOTES 614) three.js puts what it draws in order with a difference of two distances; each such number, two thousand in every picture, was thrown away again. This says only which comes first
{ const less = (a, b) => (a < b ? -1 : 1);
  renderer.setOpaqueSort((a, b) => (a.groupOrder !== b.groupOrder ? less(a.groupOrder, b.groupOrder) : a.renderOrder !== b.renderOrder ? less(a.renderOrder, b.renderOrder) : a.material.id !== b.material.id ? less(a.material.id, b.material.id) : a.materialVariant !== b.materialVariant ? less(a.materialVariant, b.materialVariant) : a.z !== b.z ? less(a.z, b.z) : less(a.id, b.id)));
  renderer.setTransparentSort((a, b) => (a.groupOrder !== b.groupOrder ? less(a.groupOrder, b.groupOrder) : a.renderOrder !== b.renderOrder ? less(a.renderOrder, b.renderOrder) : a.z !== b.z ? less(b.z, a.z) : less(a.id, b.id))); }
renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, TEST ? 1 : 1.5));
if (TEST) window.__renderer = renderer;   // test-only: draw-call and triangle counts
if (TEST) window.__way = () => wayOut(game, underfoot(game));   // (NOTES 484) which way the arrow at the sight points, for the bots
const hud = new Hud(hudCanvas);
const audio = new Audio('audio/');
let game = null;
let mode = 'title';
let lockFailed = false;
let lockFails = 0, lockRetry = 0;
function requestLock() {
  if (TEST || lockFailed || ('ontouchstart' in window && matchMedia('(pointer: coarse)').matches)) return;
  if (!glCanvas.requestPointerLock) { lockFailed = true; return; }
  if (document.pointerLockElement) return;
  // Browsers refuse a new lock for about a second after Esc releases one. A refusal is never treated as permanent:
  // try again shortly, and any click in the game grabs the mouse too. Only give up if it never works at all.
  const again = () => { lockFails++; if (lockFails >= 8) { lockFailed = true; hud.toast('The mouse can’t be locked here. Open the game in its own tab to aim properly.', '#ffcd5a'); return; } clearTimeout(lockRetry); lockRetry = setTimeout(() => { if (mode === 'play' && !document.pointerLockElement) requestLock(); }, 1300); };
  try {
    const p = glCanvas.requestPointerLock({ unadjustedMovement: true });
    if (p && p.catch) p.catch(() => { try { const q = glCanvas.requestPointerLock(); if (q && q.catch) q.catch(again); } catch (e) { again(); } });
  } catch (e) { again(); }
}
document.addEventListener('pointerlockchange', () => { if (document.pointerLockElement) lockFails = 0; });

// ------------------------------------------------------------------ input
const keys = new Set();
let qDownAt = 0, qFired = false; const Q_HOLD = 200;   // ms Q must be held for the empowered melee
const edges = { quick: 0, mutate: 0, grenade: 0, jump: 0, slide: 0, slideUp: 0, dash: 0, grapple: 0, reload: 0, interact: 0, barricade: 0, melee: 0, wield: 0, back: 0, next: 0, prev: 0, gun1: 0, gun2: 0, gun3: 0, firePressed: 0, aimPressed: 0, ping: 0, choice: [0, 0, 0, 0] };
let mouseL = false, mouseR = false, lookX = 0, lookY = 0;
let settings = {};
try { settings = JSON.parse(localStorage.getItem('dmh-settings') || '{}') || {}; } catch (e) { settings = {}; }
const sens = () => settings.sens || 0.11;
const BIND = {
  KeyW: 'fwd', ArrowUp: 'fwd', KeyS: 'back_', ArrowDown: 'back_', KeyA: 'left', KeyD: 'right',   // the left and right arrows work the radio
};
function onKey(e, down) {
  const c = e.code;
  // Ctrl is slide and R is reload, so Ctrl+R comes up in play all the time: during a run it must not reload the page.
  // (On the title screen it still does, and F5 always does.)
  const inRun = mode === 'play' || mode === 'paused';
  if (['Tab', 'Space', 'ControlLeft', 'KeyC', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'F3', 'Slash', 'Quote'].includes(c) || ((e.ctrlKey || e.metaKey) && (c !== 'KeyR' || inRun))) e.preventDefault();
  if (down) {
    if (e.repeat) return;
    keys.add(c);
    switch (c) {
      case 'Space': edges.jump = 1; break;
      case 'ArrowRight': if (mode === 'play') audio.radio.press(true); break;    // radio: next song
      case 'ArrowLeft': if (mode === 'play') audio.radio.press(false); break;    // radio: this song again from the top
      case 'KeyC': case 'ControlLeft': edges.slide = 1; if (c === 'ControlLeft' && !ctrlTipped && !fsOn() && mode === 'play' && game) { ctrlTipped = true; game.hud.toast('Ctrl+W closes the browser tab. Slide with C instead, or turn on Fullscreen in Settings.', [1, 0.85, 0.5]); } break;   // (NOTES 296) once a session
      case 'ShiftLeft': case 'ShiftRight': edges.dash = 1; break;
      case 'KeyR': edges.reload = 1; break;
      case 'KeyF': edges.interact = 1; break;   // use and talk (NOTES 151: was E)
      case 'KeyG': edges.ping = 1; break;
      case 'KeyB': edges.barricade = 1; break;
      case 'KeyQ': qDownAt = performance.now(); qFired = false; break;   // Q: tap for the quick melee, hold for the class's empowered melee (NOTES 190)
      case 'KeyX': edges.wield = 1; break;
      case 'KeyE': edges.grenade = 1; break;   // grenade (NOTES 151: was V)
      case 'KeyV': edges.quick = 1; break;   // the class's quick melee (NOTES 151)
      case 'KeyT': edges.mutate = 1; break;   // Infection: take a mutation you have earned (player.openMutation)
      case 'Tab': if (mode === 'play' && hubOK() && !vui.isOpen?.()) { hubGo('gate'); break; } edges.back = 1; break;
      case 'Digit1': edges.choice[0] = 1; break;
      case 'Digit2': edges.choice[1] = 1; break;
      case 'Digit3': edges.choice[2] = 1; break;
      case 'Digit4': edges.choice[3] = 1; break;
      case 'Slash': case 'KeyH': if (game && game.player.menu) game.player.menuHelp = !game.player.menuHelp; break;
      case 'Enter': if (game && game.victory) { game.victory = false; if (game.levelDone) restartRun(true); break; } if (game && game.player.dead && !game.coopDown && game.time - (game.deathTime || 0) > 1) restartRun(); break;
      case 'F3': hud.showFps = !hud.showFps; break;
      case 'BracketLeft': settings.sens = Math.max(0.02, sens() - 0.01); hud.toast(`Mouse sensitivity ${settings.sens.toFixed(2)}`); saveSettings(); break;
      case 'BracketRight': settings.sens = Math.min(0.5, sens() + 0.01); hud.toast(`Mouse sensitivity ${settings.sens.toFixed(2)}`); saveSettings(); break;
      default: break;
    }
  } else {
    keys.delete(c);
    if (c === 'KeyC' || c === 'ControlLeft') edges.slideUp = 1;
    if (c === 'KeyQ') { if (!qFired && qDownAt) edges.quick = 1; qDownAt = 0; }   // let go before the hold: the quick melee
  }
}
function saveSettings() { try { localStorage.setItem('dmh-settings', JSON.stringify(settings)); } catch (e) { /* storage unavailable */ } }
addEventListener('keydown', (e) => onKey(e, true));
// a second net for anything that still tries to leave mid-run (a browser that will not let the page stop Ctrl+R, a closed tab)
addEventListener('beforeunload', (e) => { if (!TEST && game && ((mode === 'play' || mode === 'paused') && !game.victory || Net.role)) { e.preventDefault(); e.returnValue = ''; } });   // (NOTES 296) in a level at any point (dead and watching too), and anywhere in a co-op session: Ctrl+W asks first
addEventListener('keyup', (e) => onKey(e, false));
addEventListener('blur', () => { keys.clear(); mouseL = mouseR = false; });
glCanvas.addEventListener('contextmenu', (e) => e.preventDefault());
hudCanvas.addEventListener('contextmenu', (e) => e.preventDefault());
addEventListener('mousedown', (e) => {
  if (mode !== 'play') return;
  if (!TEST && !TOUCH && !lockFailed && !document.pointerLockElement) { requestLock(); return; }   // this click takes the mouse back; it does not fire
  if (e.button === 0) { mouseL = true; edges.firePressed = 1; }
  if (e.button === 2) { mouseR = true; edges.aimPressed = 1; }
  if (e.button === 1) { e.preventDefault(); wheelDown = performance.now(); const P = game && game.player, S = P && P.maxSlots > 2 && P.weapons[2]; if (S && S.def >= 0) edges.gun3 = 1; else edges.ping = 1; }   // (NOTES 443) the wheel clicked: your third gun, if you carry three (G pings)
});
addEventListener('mouseup', (e) => { if (e.button === 0) mouseL = false; if (e.button === 2) mouseR = false; });
addEventListener('mousemove', (e) => {
  if (mode !== 'play' || TOUCH || (!document.pointerLockElement && !TEST && !lockFailed)) return;
  lookX += e.movementX || 0; lookY += e.movementY || 0;
});
let wheelDown = -1e4;   // pressing the wheel often turns it a notch: that does not count
addEventListener('wheel', (e) => { if (mode !== 'play') return; if (e.ctrlKey || e.metaKey) e.preventDefault();   // sliding (Ctrl) while switching guns must not zoom the page
  if (performance.now() - wheelDown < 180) return; if (e.deltaY > 0) edges.gun2 = 1; else if (e.deltaY < 0) edges.gun1 = 1; }, { passive: false });   // (NOTES 393) up: your first gun, down: your second

function readInput() {
  if (qDownAt && !qFired && keys.has('KeyQ') && performance.now() - qDownAt >= Q_HOLD) { edges.melee = 1; qFired = true; }
  const In = {
    fwd: Math.max(-1, Math.min(1, (keys.has('KeyW') || keys.has('ArrowUp') ? 1 : 0) - (keys.has('KeyS') || keys.has('ArrowDown') ? 1 : 0) + stick.y)),
    right: Math.max(-1, Math.min(1, (keys.has('KeyD') ? 1 : 0) - (keys.has('KeyA') ? 1 : 0) + stick.x)),
    sprint: false,
    slideHeld: keys.has('KeyC') || keys.has('ControlLeft'), jumpHeld: keys.has('Space') || touchJump,
    fire: mouseL || touchFire, aim: mouseR || touchAim, both: touchFire,
    lookX: lookX * sens(), lookY: lookY * sens(),
    jump: edges.jump, slide: edges.slide, slideUp: edges.slideUp, dash: edges.dash, grapple: edges.grapple, reload: edges.reload,
    useHeld: keys.has('KeyF'), ping: edges.ping,
    mutate: edges.mutate, interact: edges.interact, barricade: edges.barricade, melee: edges.melee, quick: edges.quick, wield: FEAT.melee ? edges.wield : 0, grenade: edges.grenade, back: edges.back, next: edges.next, prev: edges.prev, gun1: edges.gun1, gun2: edges.gun2, gun3: edges.gun3, firePressed: edges.firePressed, aimPressed: edges.aimPressed, choice: edges.choice.slice(),
  };
  if (window.__dmhInput) Object.assign(In, window.__dmhInput(In) || {});
  lookX = lookY = 0;
  for (const k of Object.keys(edges)) if (k !== 'choice') edges[k] = 0;
  edges.choice = [0, 0, 0, 0];
  return In;
}

// ------------------------------------------------------------------ boot
async function boot() {
  progress(0.05, true);
  try { await Promise.all([document.fonts.load('40px "Big Shoulders Display"'), document.fonts.load('600 20px "Barlow Condensed"'), document.fonts.load('700 20px "Barlow Condensed"')]); } catch (e) { /* fallback fonts */ }
  progress(0.1);
  await loadAtlas(''); progress(0.28);
  const jw = loadJewels(); setParts(await (await fetch('parts.json')).json()); progress(0.38);
  await Promise.all([loadBlight(), jw]); progress(0.5);   // the Blight's sculpted creatures join the parts table
  for (const b of DATA.bosses) if (b.model && b.model.startsWith('B_') && LIVE_BOSSES.has(b.name)) loadBlightBoss(b.model);   // the bosses come down in the background
  const img = new Image(); img.src = Atlas.blobUrl.fx; await img.decode().catch(() => {});
  hud.setAtlas(img, Atlas.meta);
  const DESCENT_MAP = Math.max(0, MAPS.findIndex((M) => M.mode === 'descent')), map0 = TEST && !RANGE && URLMAP >= 0 && MAPS[URLMAP] ? URLMAP : DESCENT_MAP;   // the game is the Valley (the village and its levels). The old survival maps are retired (CONTENT.md): only a test build can still load one, with ?test&map=N
  await loadCreaturePack(MAPS[map0].pack); progress(0.62); await paint();
  game = new Game(renderer, audio, hud, map0);
  game.settings = Object.assign(game.settings, settings); game.gunThumb = (n) => modelThumb('gun', n);
  game.onLoad = async (p) => { progress(0.62 + 0.36 * p); await paint(); };
  await game.build();
  window.__dmh = game;
  window.__diffTest = { setDifficulty, zombieCount, maxAlive, zombieHealth };
  window.__roll = (r, st, c) => import('./classes.js').then((k) => k.rollBuff(r, st, c));
  window.__gs1 = (n) => import('./gunsound.js').then((m) => m.gunSound(game.audio, n, 1, false));
  window.__gsWith = (a, n, v, q, p) => import('./gunsound.js').then((m) => m.gunSound(a, n, v, q, p));
  resize();
  if (!RANGE && !TEST) titleScene();
  progress(1); if (!TEST) await paint();
  document.body.classList.add('ready'); progBadge();
  if (RANGE) startRange();
  if (TEST) start();
}
// The training ground: the Descent's first room with its rules handed to range.js, a menu on M, and a damage meter
let rangeUI = null;
function startRange() {
  Meta.setPractice(true);   // (NOTES 324) the Training Ground counts toward nothing
  game.descent.enter(1);
  game.range = new Range(game);
  game.hud.quiet(); game.tip = () => {};   // the room's welcome and the run's tips don't belong here
  game.range.equip(Math.max(0, DATA.weapons.findIndex((w) => w.name === 'Copperhead')));
  rangeUI = makeRangeUI({ game, thumb: (name) => modelThumb('gun', name),
    onOpen: () => { mode = 'craft'; keys.clear(); mouseL = mouseR = false; if (document.pointerLockElement) document.exitPointerLock(); },
    onClose: () => { if (mode === 'craft') { mode = 'play'; keys.clear(); mouseL = mouseR = false; requestLock(); } } });
  window.__range = game.range; window.__rangeUI = rangeUI;
  title.style.display = 'none';
  if (!TEST) rangeSplash(() => start());
}
function start() {
  endTitle();
  audio.unlock();
  preloadGunSounds(audio);
  audio.preload(['S_AimIn', 'S_AimOut', 'S_ShellDrop', 'S_HullDrop', 'S_ShellIn', 'S_Rack', 'S_HitFlesh', 'S_HitFlesh2', 'S_HitMarker', 'S_Kill', 'S_Step0', 'S_Step1', 'S_Step2', 'S_Step3', 'S_Jump', 'S_Land', 'S_Groan0', 'S_Groan1', 'S_EnemyDie', 'S_Coin', 'S_Explosion', 'S_RoundStart', 'S_Swing', 'S_SwingBig', 'S_Blade', 'S_Blunt', 'S_Zap', 'S_Part', 'S_Gib', 'S_Hurt', 'S_Enter', 'S_Clear']);
  title.style.display = 'none';
  mode = 'play'; applySettings();
  if (TOUCH) { document.getElementById('touch').style.display = 'block'; lockFailed = true; }
  if (game) game.vm.hidden = false;
  if (settings.fullscreen && !fsOn() && !TEST && !window.gnomeApp) setFullscreen(true, true);   // the player chose fullscreen: go back to it with each run
  requestLock();
}
// ---- progress screen (achievements, gun levels, cosmetics) on the title card
// ---- small pictures for rewards: buff icons cut from the icon sheet, guns and blades rendered from their models
const esc = (t) => String(t).replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
const iconCache = new Map();
function iconURL(name) {
  if (iconCache.has(name)) return iconCache.get(name);
  let url = '';
  try {
    const I = hud.icons, m = I && I.meta[name];
    if (m) { const cv = document.createElement('canvas'); cv.width = cv.height = 128; const W = I.img.width, H = I.img.height; cv.getContext('2d').drawImage(I.img, m.u0 * W, m.v0 * H, (m.u1 - m.u0) * W, (m.v1 - m.v0) * H, 0, 0, 128, 128); url = cv.toDataURL('image/png'); }
  } catch (e) { url = ''; }
  iconCache.set(name, url); return url;
}
let thR = null, thVM = null;
// (NOTES 303, 568) a gun made legendary: the screen says so, big, with the gun in its finish and the perk it has. It does not take the mouse; it fades by itself.
let legEl = null, legT = 0;
function showLegend(G) {
  if (!G) return;
  if (!legEl) { legEl = document.createElement('div'); legEl.id = 'legwin'; document.body.appendChild(legEl);
    const st = document.createElement('style'); st.textContent = PERK_CSS + `
#legwin { position: fixed; inset: 0; z-index: 60; pointer-events: none; display: grid; place-items: center; opacity: 0; transition: opacity .5s; background: radial-gradient(ellipse at 50% 48%, rgba(52,26,4,.94), rgba(8,5,2,.9) 62%, rgba(0,0,0,.82)); }
#legwin.on { opacity: 1; }
#legwin .lw { position: relative; display: flex; flex-direction: column; align-items: center; gap: 6px; text-align: center; transform: scale(.9); transition: transform .6s cubic-bezier(.2,1.6,.4,1); }
#legwin.on .lw { transform: scale(1); }
#legwin .rays { position: absolute; left: 50%; top: 46%; width: 760px; height: 760px; margin: -380px 0 0 -380px; border-radius: 50%; background: repeating-conic-gradient(from 0deg, rgba(255,200,90,.32) 0 8deg, rgba(255,200,90,0) 8deg 20deg); -webkit-mask: radial-gradient(circle, #000 18%, transparent 68%); mask: radial-gradient(circle, #000 18%, transparent 68%); animation: legspin 14s linear infinite; }
@keyframes legspin { to { transform: rotate(360deg); } }
#legwin small { position: relative; font: 900 22px "Fraunces", serif; color: #ffd76a; letter-spacing: 3px; text-shadow: 0 0 18px rgba(255,170,40,.8); }
#legwin img { position: relative; width: 520px; max-width: 80vw; filter: drop-shadow(0 0 24px rgba(255,190,70,.75)) drop-shadow(0 8px 8px rgba(0,0,0,.7)); animation: legbob 2.4s ease-in-out infinite; }
@keyframes legbob { 50% { transform: translateY(-8px) rotate(-1.5deg); } }
#legwin h2 { position: relative; margin: 0; font: 900 54px "Fraunces", serif; color: #fff2c8; text-shadow: 0 0 22px rgba(255,170,40,.9), 0 3px 0 #5a3008; }
#legwin p { position: relative; margin: 0; max-width: 560px; font: 700 18px "Nunito", sans-serif; color: #f4e7c8; text-shadow: 0 2px 4px #000; }
#legwin .lperk { position: relative; display: flex; align-items: center; gap: 14px; max-width: 620px; margin-top: 6px; text-align: left; font: 700 18px "Nunito", sans-serif; color: #f4e7c8; text-shadow: 0 2px 4px #000; } #legwin .lperk b { display: block; font: 900 24px "Fraunces", serif; color: #ffd76a; } #legwin .lperk .pk { --z: 74px; }
@media (prefers-reduced-motion: reduce) { #legwin .rays, #legwin img { animation: none; } }`; document.head.appendChild(st); }
  const nm = 'Legendary ' + G.gun, K = perksOf(G.gun)[Meta.gunPerk(G.gun)]; let img = ''; try { img = modelThumb('gun', nm); } catch (e) { /* no picture */ }
  legEl.innerHTML = `<div class="lw"><div class="rays"></div>${img ? `<img src="${img}" alt="">` : ''}<h2>${esc2(nm)}</h2>${K ? `<div class="lperk">${perkArt(K)}<span><b>${esc2(K.name)}</b>${esc2(K.text)}</span></div>` : ''}</div>`;
  legEl.classList.remove('on'); void legEl.offsetWidth; legEl.classList.add('on');
  if (game) { game.audio.play('S_Jackpot', 1, 1); game.audio.play('S_PowerUp', 0.8, 0.8); game.hitstop = Math.max(game.hitstop || 0, 0.15); }
  clearTimeout(legT); legT = setTimeout(() => legEl.classList.remove('on'), 4200);
}
if (TEST) { window.__showLegend = (g) => showLegend(g); window.__modelThumb = (...a) => modelThumb(...a); }
// (NOTES 553) the guns' pictures were made beforehand (tools/bake_guns.py -> ui/guns.json): each was drawn in the game, from the whole model, the first time it was wanted: forty times as you stood about in town, and in the middle of a fight when a gun was found
let gunPics = null, gunAsk = false;
function gunPicsAhead() { if (!gunAsk) { gunAsk = true; fetch('ui/guns.json').then((r) => r.json()).then((j) => { gunPics = j; }).catch(() => { gunPics = {}; }); } return !!gunPics; }
const gunPic = (name) => ((TEST && window.__thumbFresh) || !gunPicsAhead() ? '' : gunPics[name] || '');
setTimeout(gunPicsAhead, 1200);
function thumbR() { if (!thR) { thR = openCard({ canvas: document.createElement('canvas'), antialias: true, alpha: true, preserveDrawingBuffer: true }); thR.setPixelRatio(1); thR.setSize(420, 230, false); thR.setClearColor(0x000000, 0); } return thR; }
function modelThumb(kind, name, skin0) {
  const skin = kind !== 'gun' ? '' : skin0 === undefined ? Meta.gunSkin(name) : skin0, key = kind + ':' + name + (skin ? ':' + skin : ''); if (iconCache.has(key)) return iconCache.get(key);   // (NOTES 432) as you have it painted, unless a skin is asked for
  if (kind === 'gun' && (!skin || skin === 'gold')) { const q = gunPic(skin ? name + '|gold' : name); if (q) { iconCache.set(key, q); return q; } }      // (NOTES 615: the gilded ones are there too; at level 30 a gun turns to gold in the middle of a fight, and its picture was drawn then)
  let url = '';
  try {
    const TW = 420, TH = 230;
    thumbR();
    const sc = new THREE.Scene(), box = new THREE.Box3(); let obj;
    if (kind === 'gun') {
      const def = game.data.weapons.findIndex((w) => w.name === name); if (def < 0) throw new Error('no gun');
      obj = game.vm.constructor.displayModel(game, def, 0, null, false, true, skin);      // the wall-buy display piece: the gun alone, no hands
    } else {
      const W = MELEE.find((m) => m.name === name); if (!W) throw new Error('no blade');
      if (!thVM) thVM = new game.vm.constructor(game);
      thVM.meleeBuild(W); obj = thVM.mtool.children[0]; obj.removeFromParent(); obj.position.set(0, 0, 0); obj.rotation.set(-Math.PI / 2, 0, 0);   // the weapon without the fists, laid on its side
    }
    sc.add(obj); obj.updateMatrixWorld(true); box.setFromObject(obj);
    const ctr = box.getCenter(new THREE.Vector3()), dir = (kind === 'gun' ? new THREE.Vector3(1, 0.22, 0.38) : new THREE.Vector3(1, 0.15, 0.3)).normalize();
    const far = box.getSize(new THREE.Vector3()).length() + 20, cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, far * 2); cam.position.copy(ctr).addScaledVector(dir, far); cam.up.set(0, 1, 0); cam.lookAt(ctr); cam.updateMatrixWorld(true);
    // fit the box: its corners measured along the camera's right and up
    const R = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 0), U = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 1); let hw = 1, hh = 1;
    for (let i = 0; i < 8; i++) { const p = new THREE.Vector3(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z).sub(ctr); hw = Math.max(hw, Math.abs(p.dot(R))); hh = Math.max(hh, Math.abs(p.dot(U))); }
    const k = Math.max(hw / (TW / TH), hh) * 1.12; cam.left = -k * TW / TH; cam.right = k * TW / TH; cam.top = k; cam.bottom = -k; cam.updateProjectionMatrix();
    thR.setSize(TW, TH, false); studio.on(Math.atan2(dir.x, dir.z) - 0.2); UNI.litTint.value.set(1.08, 1.0, 0.88, 1.2); thR.render(sc, cam); studio.off(); url = thR.domElement.toDataURL('image/png');
  } catch (e) { url = ''; }
  iconCache.set(key, url); return url;
}
// (NOTES 416) the gun on the mod bench: the real model, lit from the lamp over the bench, turning slowly; drag it to look at it yourself.
// Drawn by the thumbnails' renderer and copied to the page's own canvas, only while the bench is open.
const gunTT = { name: '', sc: null, cam: null, r: [1, 1, 1], yaw: 0, pitch: 0.16, t: 0, drag: null, idle: 9, bad: '' };
function tickBenchGun(dt) {
  if (!modBench.isOpen() || !game || !game.vm) return; const cv = document.querySelector('#mb canvas[data-gun3d]'); if (!cv) return;
  const G = gunTT, gname = cv.dataset.gun3d, skin = cv.dataset.skin === undefined ? Meta.gunSkin(gname) : cv.dataset.skin, name = gname + '|' + skin; if (G.bad === name) return; game.vm.constructor.skinClock(dt);
  if (!cv._tt) { cv._tt = 1; cv.addEventListener('pointerdown', (e) => { G.drag = [e.clientX, e.clientY, G.yaw, G.pitch]; cv.setPointerCapture(e.pointerId); });
    cv.addEventListener('pointermove', (e) => { if (!G.drag) return; G.yaw = G.drag[2] + (e.clientX - G.drag[0]) * 0.008; G.pitch = Math.max(-0.5, Math.min(0.9, G.drag[3] + (e.clientY - G.drag[1]) * 0.005)); G.idle = 0; });
    const up = () => { G.drag = null; }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); }
  try {
    if (G.name !== name) {
      const def = DATA.weapons.findIndex((w) => w.name === gname); if (def < 0) throw new Error('no gun');
      const obj = game.vm.constructor.displayModel(game, def, 0, null, false, true, skin); G.sc = new THREE.Scene(); G.piv = new THREE.Group(); G.sc.add(G.piv); G.piv.add(obj); obj.updateMatrixWorld(true);
      const b = new THREE.Box3().setFromObject(obj), c = b.getCenter(new THREE.Vector3()), z = b.getSize(new THREE.Vector3()); obj.position.sub(c); G.r = [z.x / 2, z.y / 2, z.z / 2];
      G.cam = G.cam || new THREE.PerspectiveCamera(16, 2, 1, 4000); if (G.name.split('|')[0] !== gname) { G.yaw = 0; G.pitch = 0.16; G.t = 0; G.idle = 9; } G.name = name;   // a new skin on the same gun leaves it lying as it is
    }
    const pr = Math.min(devicePixelRatio || 1, 2) * UZ.z, W = Math.max(8, Math.min(1800, Math.round(cv.clientWidth * pr))), H = Math.max(8, Math.min(900, Math.round(cv.clientHeight * pr))); if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
    if (!thumbR()) return;
    if (!G.drag) { G.idle += dt; if (G.idle > 4) { G.t += dt; const want = Math.sin(G.t * 0.45) * 0.42; G.yaw += (want - G.yaw) * Math.min(1, dt * 1.6); G.pitch += (0.16 - G.pitch) * Math.min(1, dt * 1.6); } }
    // big enough to fill the bench side-on, whatever its shape; it never grows past the frame as it turns
    const [x, y, z] = G.r, cam = G.cam, asp = W / H, t = Math.tan(8 * Math.PI / 180), half = Math.max((y * 1.02 + x * 0.25) * 1.16, Math.hypot(z, x * 0.6) * 1.1 / asp), D = half / t + x;
    cam.aspect = asp; cam.position.set(Math.cos(G.pitch) * D, Math.sin(G.pitch) * D, 0); cam.lookAt(0, 0, 0); cam.updateProjectionMatrix(); cam.updateMatrixWorld(true); G.piv.rotation.y = G.yaw + 0.12;
    sizeTo(thR, W, H, 1); studio.on(Math.PI / 2 - 0.2); UNI.litTint.value.set(1.12, 1.0, 0.84, 1.22); UNI.shadowTint.value.set(0.74, 0.6, 0.5, 1.05);
    thR.render(G.sc, cam); studio.off(); const g = cv.getContext('2d'); g.clearRect(0, 0, W, H); g.drawImage(thR.domElement, 0, 0);
  } catch (e) { studio.off(); G.bad = name; console.warn(e); cv.outerHTML = `<img src="${modelThumb('gun', gname)}" alt="">`; }
}
const hexOf = (n) => '#' + n.toString(16).padStart(6, '0');
const kindOf = (name) => { const u = game && game.data.upgrades.find((x) => x.name === name); return u ? (u.gun ? 'workbench modifier' : u.cls ? 'class buff' : 'buff') : 'buff'; };
// a reward, spelled out: what it is as well as what it is called
function rewardLine(R) {
  const out = [];
  if (R.starter) out.push(`${R.starter} as a starting gun`);
  if (R.machine) out.push(`${(MACHINES.find((m) => m.id === R.machine) || {}).name} (machine)`);
  (R.parts || []).forEach((u) => out.push(`${u} (part)`));
  (R.guns || []).forEach((g) => out.push(`${g} (gun)`)); if (R.xpb) out.push(XPB[R.xpb].name);
  (R.blades || []).forEach((b2) => out.push(`${b2} (blade)`));
  (R.upgrades || []).forEach((u) => out.push(`${u} (${kindOf(u)})`));
  if (R.heirloom) out.push(`${R.heirloom} (heirloom)`);
  if (R.cos) for (const c of R.cos) { const [sl, id] = c.split(':'), I = (COSMETICS[sl] || []).find((i) => i.id === id); if (I) out.push(`${I.name} (${(SLOT_NAMES[sl] || sl).toLowerCase()})`); }
  for (const k of R.skins || []) out.push(`${skinOf(k).name} (gun skin)`); if (R.spores) out.push(`${R.spores.toLocaleString()} spores`);
  return out.join(', ');
}
// what a claimed reward puts on the popup: one card per thing, with a picture
function rewardCards(M) {
  const R = M.reward, out = [], ups = game.data.upgrades, guns = game.data.weapons;
  const gun = (name, starter) => { const W = guns.find((w) => w.name === name) || {}; out.push({ cat: 'Guns', img: modelThumb('gun', name), wide: true, name, col: RARITY_HEX[W.rarity] || '#f2e8d5', kind: starter ? 'Starting gun' : `${W.cls || 'Gun'}`, desc: (W.desc || '') + (starter ? ' Pick it as your starting gun in the lobby.' : ' You can pick it in your loadout now.') }); };
  if (R.starter) gun(R.starter, true);
  if (R.machine && !LEVELS) { const D = MACHINES.find((m) => m.id === R.machine) || {}; out.push({ name: D.name, col: '#9affc0', kind: 'Machine', desc: D.text }); }
  (R.guns || []).forEach((g) => gun(g, false)); if (R.xpb) { const B = XPB[R.xpb]; out.push({ cat: 'XP balls', img: `ui/items/xp${R.xpb}.webp`, name: B.name, col: B.hue, kind: 'XP ball', desc: `${B.xp} XP for a gun, a class or a piece of jewelry.` }); }
  // a rank opens a group of parts (by its lock name: each part in it gets a card); a challenge opens a trio
  if (!LEVELS) (R.parts || []).flatMap((n) => { const L = FAMILIES.filter((f) => f.lock === n || f.name === n).map((f) => f.name); return L.length ? L : [n]; }).forEach((n) => { const F = FAMILIES.find((f) => f.name === n), U = F ? ups[famIndex(F.key, 1)] : (ups.find((x) => x.core && x.name === n) || {}); out.push({ img: 'data:image/svg+xml;utf8,' + encodeURIComponent(coreSvg(U, U.hex || '#fff').replace('style="', 'style="background:#14100e;')), name: n, col: U.hex || '#f2e8d5', kind: F ? 'Gun part family' : U.kind === 'combo' ? 'Trio (with the Crucible)' : 'Gun part', desc: F ? `${F.short}. Now drops in the Descent.` : U.desc || '' }); });
  if (!LEVELS) (R.blades || []).forEach((n) => { const W = MELEE.find((m) => m.name === n) || {}; out.push({ img: modelThumb('blade', n), wide: true, name: n, col: RARITY_HEX[W.rarity] || '#f2e8d5', kind: `${W.rarity || ''} blade`, desc: (W.desc || '') + ' Now in the mystery box.' }); });
  if (!LEVELS) (R.upgrades || []).forEach((n) => { const i = ups.findIndex((u) => u.name === n), U = ups[i] || {}, k = kindOf(n); out.push({ img: iconURL('U_' + i), name: n, col: RARITY_HEX[U.rarity] || '#f2e8d5', kind: `${U.rarity || ''} ${k}`, desc: (U.desc || '') + (k === 'workbench modifier' ? ' Now turns up at the workbench.' : ' Now turns up in chests.') }); });
  if (R.heirloom && !LEVELS) { const i = ups.findIndex((u) => u.name === R.heirloom), U = ups[i] || {}; out.push({ img: iconURL('U_' + i), name: R.heirloom, col: '#ffcd5a', kind: 'Heirloom', desc: (U.desc || '') + ' Pick it in the lobby to start every run with it.' }); }
  if (R.cos) for (const c of R.cos) { const [sl, id] = c.split(':'), I = (COSMETICS[sl] || []).find((i) => i.id === id); if (I) out.push({ cat: 'Clothes', cos: c, sw: [I.a, I.b, I.c].filter((x) => x !== undefined), name: I.name, col: '#ffcd5a', kind: cap1(SLOT_NAMES[sl] || sl), desc: 'A new item for your gnome.' }); }
  for (const k of R.skins || []) { const K = skinOf(k), g = Meta.masteredGuns()[0] || Meta.loadout()[0]; out.push({ cat: 'Gun skins', img: modelThumb('gun', g, k), wide: true, name: K.name, col: '#ffcd5a', kind: 'Gun skin', desc: `${K.text} Works on any gun at level ${GUN_MAX}. Equip it in the Mods tab.` }); }
  if (R.spores) out.push({ cat: 'Spores', spores: R.spores, html: ukSpore(58), name: `${R.spores.toLocaleString()} spores`, col: '#c8e070', kind: 'Spores', desc: 'Added to your mods.' });
  return out;
}
const claimEl = document.createElement('div'); claimEl.id = 'claim'; document.body.appendChild(claimEl);
claimEl.addEventListener('click', (e) => e.stopPropagation());
function showClaim(list) {
  if (!list.length) return;
  const card = (C, from, how = '') => { if (C.html) return `<div class="citem" style="border-color:${C.col}"><div class="cimg">${C.html}</div><div class="ctxt"><b style="color:${C.col}">${esc(C.name)}</b><em>${esc(C.kind)}${from ? `, from ${esc(from)}` : ''}</em><p>${esc(C.desc)}</p></div></div>`;
    let s = `<div class="citem${C.wide ? ' wide' : ''}" style="border-color:${C.col}">`;
    if (C.cos) s += `<div class="cimg cpic"><img class="lth" data-k="${esc(C.cos)}" alt=""></div>`;   // the piece itself, on your gnome (NOTES 176)
    else s += C.sw ? `<div class="cimg csw">${C.sw.map((x) => `<i style="background:${hexOf(x)}"></i>`).join('')}</div>` : C.img ? `<div class="cimg"><img src="${C.img}" alt=""></div>` : '';
    return s + `<div class="ctxt"><b style="color:${C.col}">${esc(C.name)}</b><em>${esc(C.kind)}${from ? `, from ${esc(from)}` : ''}</em>${C.cos && !how ? '' : `<p>${esc(C.cos ? how : C.desc)}</p>`}${C.skin ? `<button class="gkb green cequip" data-skin="${C.skin}">Equip now</button>` : ''}</div>${C.cos ? `<button class="gkb green cwear" data-k="${esc(C.cos)}">Equip</button>` : ''}</div>`;
  };
  // what each brings, by kind (NOTES 175): guns, then clothes, then the rest; (NOTES 432) all the spores on one card
  const CATS = ['Guns', 'Clothes', 'Gun skins', 'XP balls', 'Town', 'Other', 'Spores'], all0 = list.flatMap((M) => rewardCards(M).map((C) => ({ C, M }))), paid = all0.filter((x) => x.C.spores), all = all0.filter((x) => !x.C.spores);
  if (paid.length) { const n = paid.reduce((a, x) => a + x.C.spores, 0); all.push({ C: Object.assign({}, paid[0].C, { name: `${n.toLocaleString()} spores`, spores: n }), M: paid.length > 1 ? { title: `${paid.length} challenges` } : paid[0].M }); }
  if (!all.length) return;
  const one = list.filter((M) => rewardCards(M).length).length === 1, M0 = all[0].M;
  const groups = CATS.map((c) => [c, all.filter((x) => (x.C.cat || 'Other') === c)]).filter(([, L]) => L.length);
  const body = '<div class="cbody">' + groups.map(([c, L]) => `<div class="cgrp">${groups.length > 1 || !one ? `<h4>${c}<span>${L.length}</span></h4>` : ''}<div class="citems">${L.map((x) => card(x.C, one ? '' : x.M.title, one ? '' : x.M.how)).join('')}</div></div>`).join('') + '</div>';
  let h = one
    ? `<div class="cbox uk-cab">${ukCorners()}<div class="ck">Unlocked</div><h3>${esc(M0.title)}</h3><div class="chow">${esc(M0.how && M0.how !== M0.title ? M0.how : 'Done')}</div>${body}`
    : `<div class="cbox many uk-cab">${ukCorners()}<div class="ck">Unlocked</div><h3>${all.length} new unlocks</h3><div class="chow">You have all of it now.</div>${body}`;
  h += '<div class="cfoot"><button id="cok" class="gkb red">Continue</button></div></div>';
  claimEl.innerHTML = h; claimEl.style.display = 'flex'; claimEl.scrollTop = 0; cosThumbs(claimEl);
  audio.play('S_LevelUp', 0.7);
  const held = mode === 'play'; if (held) panelIn();   // free the mouse so Continue can be clicked (NOTES 138)
  claimEl.querySelector('#cok').onclick = () => { claimEl.style.display = 'none'; if (held && mode === 'craft' && !hubAt && !vmode && !vui.isOpen?.()) { mode = 'play'; keys.clear(); mouseL = mouseR = false; requestLock(); } };
  claimEl.querySelectorAll('.cwear').forEach((el) => { const [sl, id] = el.dataset.k.split(':'), on = () => { claimEl.querySelectorAll(`.cwear[data-k^="${sl}:"]`).forEach((o) => { const w = Meta.look()[sl] === o.dataset.k.split(':')[1]; o.disabled = w; o.textContent = w ? 'Equipped' : 'Wear it'; }); }; on(); el.onclick = () => { Meta.setLook(sl, id); audio.play('S_Fit', 0.6); on(); vui.refresh(); }; });   // (NOTES 481)
  claimEl.querySelectorAll('.cequip').forEach((el) => { el.onclick = () => { Meta.setSkin(el.dataset.skin); if (game) game.vm.setWeapon(game.vm.weaponDef, game.vm.weaponTier, false); el.textContent = 'EQUIPPED'; el.disabled = true; vui.refresh(); }; });
}
// the title's footer: your rank, and whether rewards are waiting at the Hall of Records in town
function progBadge() {
  const n = Meta.claimable().length;
  // the title card's footer: where you stand, at a glance
  let f = document.querySelector('#title .tfoot'); const T = document.getElementById('title');
  if (!f && T) { f = document.createElement('div'); f.className = 'tfoot'; T.appendChild(f); }
  if (f) { const ML = Meta.masteryLevel(), N = nextMaster(); f.innerHTML = `<i>${ML}</i><div><b>Mastery level</b><u><s style="width:${N ? Math.round(100 * N[2]) : 100}%"></s></u><span>${N ? `${esc(N[0])}, level ${N[1]} of ${GUN_MAX}` : 'All your guns are at max level'}${n ? `. ${n} reward${n > 1 ? 's' : ''} waiting in town` : ''}</span></div>`; f.style.display = Meta.created() ? '' : 'none'; }
  { const b = document.getElementById('playbtn'); if (b && LEVELS) { const L = levelOf(Math.min(levels().length, Meta.levelsCleared() + 1)); b.innerHTML = `Play<small>${Meta.created() ? `Level ${L.n}, ${esc(L.name)}` : 'Make your gnome'}</small>`; } }   // what is next, on the button
}

// ---- the Hall of Records: Penwick's window in town (a village window, drawn by vui). On the left, your rank, what the
// next one brings and anything waiting to be claimed; on the right, one page at a time: ranks, challenges, medals,
// classes, the guns and your record. Every card says what it takes, how far along you are, and what it pays.
const RTABS = [['hall', 'Trophies'], ['challenges', 'Challenges'], ['mastery', 'Mastery'], ['arsenal', 'Guns'], ['classes', 'Classes'], ['record', 'Numbers']];   // (no Medals: those were the old Survival maps)
// tests: one gun alone from eight sides on one sheet, and its parts that touch nothing else (NOTES 177)
function gunSheet(name, S = 380) { const SW = 560, SH = 330;
  const def = game.data.weapons.findIndex((w) => w.name === name), obj = game.vm.constructor.displayModel(game, def, 0, null, false, true);
  if (!gunSheet.R) { gunSheet.R = openCard({ canvas: document.createElement('canvas'), antialias: true, alpha: true, preserveDrawingBuffer: true }); gunSheet.R.setPixelRatio(1); gunSheet.R.setSize(SW, SH, false); }
  const Rr = gunSheet.R; Rr.setClearColor(0x6a7480, 1);
  const sc = new THREE.Scene(); sc.add(obj); obj.updateMatrixWorld(true); const box = new THREE.Box3().setFromObject(obj), ctr = box.getCenter(new THREE.Vector3()), far = box.getSize(new THREE.Vector3()).length() + 20;
  const DIRS = [[0, 0, 1, 'muzzle'], [0, 0, -1, 'butt'], [1, 0, 0, 'right side'], [-1, 0, 0, 'left side'], [0.001, 1, 0, 'top'], [0.001, -1, 0, 'under'], [1, 0.5, 1, '3/4 a'], [-1, 0.5, -1, '3/4 b'], [1, -0.6, -1, '3/4 under a'], [-1, -0.6, 1, '3/4 under b'], [1, 0.4, -1, '3/4 c'], [-1, 0.4, 1, '3/4 d']];
  const cv = document.createElement('canvas'); cv.width = SW * 4; cv.height = SH * 3; const g = cv.getContext('2d');
  DIRS.forEach((D, i) => {
    const dir = new THREE.Vector3(D[0], D[1], D[2]).normalize(), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, far * 2); cam.position.copy(ctr).addScaledVector(dir, far); cam.lookAt(ctr); cam.updateMatrixWorld(true);
    const Rv = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 0), Uv = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 1); let hw = 1, hh = 1;
    for (let q = 0; q < 8; q++) { const p = new THREE.Vector3(q & 1 ? box.max.x : box.min.x, q & 2 ? box.max.y : box.min.y, q & 4 ? box.max.z : box.min.z).sub(ctr); hw = Math.max(hw, Math.abs(p.dot(Rv))); hh = Math.max(hh, Math.abs(p.dot(Uv))); }
    const k = Math.max(hw / (SW / SH), hh, i < 2 ? 12 : 0) * 1.08; cam.left = -k * SW / SH; cam.right = k * SW / SH; cam.top = k; cam.bottom = -k; cam.updateProjectionMatrix();
    Rr.render(sc, cam); g.drawImage(Rr.domElement, (i % 4) * SW, Math.floor(i / 4) * SH); g.fillStyle = '#fff'; g.font = '14px sans-serif'; g.fillText(name + '  ' + D[3], (i % 4) * SW + 6, Math.floor(i / 4) * SH + 16);
  });
  // floating parts: meshes whose vertices come within 0.35 of no other mesh's surface box... measured vertex to vertex
  const M = []; obj.traverse((o) => { if (o.isMesh && o.visible && o.geometry.attributes.position) { const P = o.geometry.attributes.position, pts = [], v = new THREE.Vector3(); const st = Math.max(1, Math.floor(P.count / 400)); for (let i = 0; i < P.count; i += st) { v.fromBufferAttribute(P, i).applyMatrix4(o.matrixWorld); pts.push(v.x, v.y, v.z); } M.push({ o, pts, b: new THREE.Box3().setFromObject(o) }); } });
  const par = M.map((_, i) => i), find = (i) => (par[i] === i ? i : (par[i] = find(par[i])));
  for (let i = 0; i < M.length; i++) for (let j = i + 1; j < M.length; j++) { if (find(i) === find(j)) continue; const A = M[i], B = M[j]; if (!A.b.clone().expandByScalar(0.3).intersectsBox(B.b)) continue;
    // touching: a vertex of one within 0.7 of a vertex of the other, or inside the other's own box (a pin through a plate, a rod in a block)
    const inB = (pts, b) => { for (let k = 0; k < pts.length; k += 3) if (pts[k] >= b.min.x && pts[k] <= b.max.x && pts[k + 1] >= b.min.y && pts[k + 1] <= b.max.y && pts[k + 2] >= b.min.z && pts[k + 2] <= b.max.z) return true; return false; };
    const nearV = (p, q) => { for (let a = 0; a < p.length; a += 3) for (let c = 0; c < q.length; c += 3) { const dx = p[a] - q[c], dy = p[a + 1] - q[c + 1], dz = p[a + 2] - q[c + 2]; if (dx * dx + dy * dy + dz * dz < 0.49) return true; } return false; };
    const eA = A.b.clone().expandByScalar(0.15), eB = B.b.clone().expandByScalar(0.15);
    if (inB(A.pts, eB) || inB(B.pts, eA) || nearV(A.pts, B.pts)) par[find(i)] = find(j); }
  const groups = {}; M.forEach((m, i) => { (groups[find(i)] = groups[find(i)] || []).push(m); });
  const G = Object.values(groups).sort((a, b) => b.length - a.length), loose = G.slice(1).map((L) => { const b = new THREE.Box3(); L.forEach((m) => b.union(m.b)); const c = b.getCenter(new THREE.Vector3()), z = b.getSize(new THREE.Vector3()); return { n: L.length, at: [c.x, c.y, c.z].map((x) => +x.toFixed(1)), size: [z.x, z.y, z.z].map((x) => +x.toFixed(1)), name: L[0].o.name || L[0].o.parent?.name || '' }; });
  return { url: cv.toDataURL('image/png'), meshes: M.length, loose, box: [box.min, box.max].map((v) => [v.x, v.y, v.z].map((x) => +x.toFixed(1))) };
}
if (TEST) { window.__cosShot = cosPic; window.__cosPics = () => Object.keys(COSMETICS).filter((k) => COS_FRAME[k] && (k === 'hatcol' || !COSMETICS[k].every((J) => J.c !== undefined && J.a === undefined))).flatMap((k) => COSMETICS[k].map((I) => k + ':' + I.id)); window.__gunTurn = gunSheet; window.__modelThumb = modelThumb; window.__cosT = (r) => cosThumbs(r); window.__jw = { JEWEL, fingerPlan }; window.__charKit = { buildCharacter, animateCharacter, fitHeld, poseHeld, poseShow, poseArm, holdBar, compactCharacter }; }   // tests draw a gun's picture on its own
let recTab = 'hall', chFilter = 'open';   // (NOTES 292) challenges: open (waiting and in progress), done, or all
const MAP_CLEAR = (m) => ACHIEVEMENTS.find((x) => x.stat === 'clear_' + m.id);
const tabOf = (key) => (/^ml\d/.test(key) ? 'mastery' : key[0] === 'c' ? 'classes' : key[0] === 'h' ? 'maps' : ACHIEVEMENTS.some((A) => 'a:' + A.id === key && /^clear_/.test(A.stat)) ? 'maps' : 'challenges');
// what a reward is, as little coloured chips: the thing's name, and what kind of thing it is
function rewardChips(R) {
  if (!R) return '';
  const out = [], chip = (name, kind, col) => out.push(`<s class="rch" style="--c:${col}"><i></i>${esc(name)}<em>${esc(kind)}</em></s>`), guns = game ? game.data.weapons : DATA.weapons;
  if (R.starter) chip(R.starter, 'starting gun', '#9fe0ff');
  if (R.machine && !LEVELS) chip((MACHINES.find((m) => m.id === R.machine) || {}).name || R.machine, 'machine', '#9affc0');
  if (!LEVELS) (R.parts || []).flatMap((n) => { const L = FAMILIES.filter((f) => f.lock === n || f.name === n).map((f) => f.name); return L.length ? L : [n]; }).forEach((u) => { const F = FAMILIES.find((f) => f.name === u); chip(u, 'part', F ? F.hex : '#ffcd5a'); });
  (R.guns || []).forEach((g) => { const W = guns.find((w) => w.name === g) || {}; chip(g, 'gun', RARITY_HEX[W.rarity] || '#f2e8d5'); }); if (R.xpb) chip(XPB[R.xpb].name, `${XPB[R.xpb].xp} XP`, XPB[R.xpb].hue);
  if (!LEVELS) (R.blades || []).forEach((b2) => { const W = MELEE.find((m) => m.name === b2) || {}; chip(b2, 'blade', RARITY_HEX[W.rarity] || '#f2e8d5'); });
  if (!LEVELS) (R.upgrades || []).forEach((u) => chip(u, kindOf(u), '#c9bba9'));
  if (R.heirloom && !LEVELS) chip(R.heirloom, 'heirloom', '#ffcd5a');
  if (R.cos) for (const c of R.cos) { const [sl, id] = c.split(':'), I = (COSMETICS[sl] || []).find((x) => x.id === id); if (I) chip(I.name, (SLOT_NAMES[sl] || sl).toLowerCase(), '#f6b8d0'); }
  for (const k of R.skins || []) chip(skinOf(k).name, 'gun skin', '#ffcd5a'); if (R.spores) chip(R.spores.toLocaleString(), 'spores', '#a8c850');
  return out.join('');
}
const cap1 = (t) => { t = String(t).toLowerCase(); return t.charAt(0).toUpperCase() + t.slice(1); };   // HAT TIP -> Hat tip
const chNum = (A) => { const pr = A.per || 1; return `${Math.floor(Math.min(A.need, Meta.stat(A.stat)) / pr).toLocaleString()} / ${Math.ceil(A.need / pr).toLocaleString()}`; };   // a challenge's count, in what it shows (some count in parts)
const pct = (v, n) => Math.round(Math.max(0, Math.min(1, n > 0 ? v / n : 1)) * 100);
// one card: a title (and a number on the right), what it takes, how far along, what it pays, and claim or claimed
function recCard({ key = '', st = '', title, num = '', desc = '', bar = null, chips = '', extra = '', cls = '', lead = '' }) {
  let h = `<div class="rc ${st} ${cls}">${lead}${lead ? '<div class="rc-in">' : ''}<div class="rc-t"><b>${title}</b>${num ? `<span>${num}</span>` : ''}</div>`;
  if (desc) h += `<div class="rc-d">${desc}</div>`;
  if (bar !== null) h += `<div class="rc-bar"><i style="width:${bar}%"></i></div>`;
  h += extra;
  if (chips) h += `<div class="rc-rw">${chips}</div>`;
  if (st === 'ready' && key) h += `<button class="rc-claim sm" data-claim="${key}">Claim</button>`;
  return h + (lead ? '</div>' : '') + '</div>';
}
// what a reward is, as pictures where it has one (a gun's model, a piece of clothing's colour chip) and chips for the rest
function rewardPics(R) {
  if (!R) return '';
  const guns = (R.guns || []).map((g) => { const W = DATA.weapons.find((w) => w.name === g) || {}; return `<span class="rpic" style="--c:${RARITY_HEX[W.rarity] || '#f2e8d5'}"><img src="${modelThumb('gun', g)}" alt=""><em>${esc(g)}</em></span>`; }).join('');
  const rest = rewardChips(Object.assign({}, R, { guns: [] }));
  return guns || rest ? `<div class="rc-rw">${guns}${rest}</div>` : '';
}
// a reward on a line of its own inside a card (a map has two: its round and its clear)
function recRow(key, lead) {
  const M = Meta.milestone(key); if (!M) return ''; const st = Meta.stateOf(key);
  return `<div class="rc-row ${st}"><u>${esc(lead)}</u><div class="rc-rw">${rewardChips(M.reward)}</div>${st === 'claimed' ? '<em>Claimed</em>' : ''}</div>`;
}
// (NOTES 432) one thing a mastery level gives: a piece of clothing on your gnome, or a skin on a gun of yours
function mastItem({ cos, skin, gun, drop }) {
  if (drop) { const W = DATA.weapons.find((w) => w.name === drop), own = Meta.hasGun(drop); return W ? `<figure class="gn"><div class="ms-p"><img src="${modelThumb('gun', drop)}" alt=""></div><figcaption><b>${esc(drop)}</b><small><i class="rrw" style="color:${RARITY_HEX[W.rarity]}">${W.rarity} gun</i><br>${own ? 'You own it' : 'Can drop now'}</small></figcaption></figure>` : ''; }   // (NOTES 479, 483)
  if (cos) { const [sl, id] = cos.split(':'), I = (COSMETICS[sl] || []).find((q) => q.id === id); return I ? `<figure><div class="ms-p">${COS_FRAME[sl] ? `<img class="lth" data-k="${cos}" alt="">` : `<u style="background:${hexOf(I.c ?? I.a ?? 0x8a8a8a)}"></u>`}</div><figcaption><b>${esc(I.name)}</b><small>${cap1(SLOT_NAMES[sl] || sl)}</small></figcaption></figure>` : ''; }
  const K = skinOf(skin); return K ? `<figure class="gn"><div class="ms-p"><img src="${modelThumb('gun', gun, skin)}" alt=""></div><figcaption><b>${esc(K.name)}</b><small>Gun skin</small></figcaption></figure>` : '';
}
// the gun nearest to its top level: [name, level, how far 0..1]
function nextMaster() { let b = null; for (const g of Meta.ownedGuns()) { const x = Meta.gunXp(g); if (Meta.gunLevel(g) < GUN_MAX && (!b || x > b[3])) b = [g, Meta.gunLevel(g), Math.min(1, x / GUN_XP[GUN_MAX]), x]; } return b; }
function recordsHTML() {
  const ML = Meta.masteryLevel(), ready = Meta.claimable(), per = {}; for (const M of ready) per[tabOf(M.key)] = (per[tabOf(M.key)] || 0) + 1;
  const weapons = game ? game.data.weapons : DATA.weapons;
  let h = '<div class="hall">';
  // ---- the right: the pages
  const tabN = { mastery: ML ? `${ML}` : '', challenges: (() => { const L = ACHIEVEMENTS.filter((A) => !/^clear_/.test(A.stat)); return `${L.filter((A) => Meta.stat(A.stat) >= A.need).length}/${L.length}`; })(), maps: `${WORLD.filter((m) => Meta.medal(m.id)).length}/${WORLD.length}`, arsenal: `${Meta.ownedGuns().length}/${gunsAll()}`, classes: `${CLASSES.filter((K) => Meta.classOpen(K.id)).length}/${CLASSES.length}` };
  h += `<nav class="hl-tabs">${RTABS.map(([id, label]) => `<button class="hltab ${recTab === id ? 'on' : ''}" data-rt="${id}">${label}${tabN[id] ? `<i>${tabN[id]}</i>` : ''}${per[id] ? `<b class="rdot">${per[id]}</b>` : ''}</button>`).join('')}</nav>`;
  if (recTab === 'hall') {   // (NOTES 404) the wall itself: your rank, every boss of the valley you have put on it, what is waiting and what is nearly done
    const done = Meta.levelsCleared(), F = levels().filter((v) => v.boss || v.behemoth || v.last), N = (k) => Meta.stat(k).toLocaleString();
    h += `<div class="hl-wall vp-scroll"><section class="gkwood hl-rank"><div class="hl-medal"><b class="gkf">${ML}</b></div><h2 class="gkf">Mastery level</h2>${(() => { const N = nextMaster(), M = Meta.nextMastery(); return `${N ? `<div class="rc-bar"><i style="width:${Math.round(N[2] * 100)}%"></i></div><small>${esc(N[0])} is closest, at level ${N[1]} of ${GUN_MAX}</small>` : ''}${M ? `<div class="hl-next"><small>Mastery level ${M.n} gives</small><div class="hl-give rows">${M.guns.map((g) => mastItem({ drop: g })).join('')}${M.cos.map((c) => mastItem({ cos: c })).join('')}${M.skins.map((k) => mastItem({ skin: k, gun: Meta.loadout()[0] })).join('')}</div></div>` : ''}`; })()}<p>Get a gun to level ${GUN_MAX} to gain a mastery level.</p></section>`;
    h += `<section class="hl-shelves">${[0, 5, 10, 15, 20].map((i) => F.slice(i, i + 5)).filter((q) => q.length).map((q) => `<div class="hl-shelf">${q.map((v) => { const got = v.n <= done; return `<div class="hl-tro ${got ? 'got' : ''} ${v.behemoth ? 'beh' : ''}" title="${got ? 'Beaten' : `Level ${v.n}, not cleared yet`}"><div class="hl-pic"><img src="ui/levels/${v.key}.webp" alt="">${got ? '' : `<span>${ukLock('#d8c8a4')}</span>`}</div><b>${esc(got || v.n <= done + 1 ? v.foe || v.foeBoss || (v.last ? 'The Last Stand' : v.name) : '???')}</b><small>Level ${v.n}</small></div>`; }).join('')}</div>`).join('')}`;
    h += `<div class="hl-plates">${[['Kills', N('kills')], ['Levels cleared', N('lvClears')], ['Headshots', N('headshots')], ['Bosses killed', N('bosses')], ['Last Stand best', N('lastStandK')]].map(([k, v]) => `<div><b class="gkf">${v}</b><span>${k}</span></div>`).join('')}</div></section>`;
    h += '<aside class="hl-side">';
    if (ready.length) h += `<div class="gkpaper hl-ready"><h3 class="gkf">${ready.length === 1 ? 'A reward is waiting' : `${ready.length} rewards are waiting`}</h3><ul>${ready.slice(0, 4).map((M) => `<li>${esc(M.title)}</li>`).join('')}${ready.length > 4 ? `<li class="dim">and ${ready.length - 4} more</li>` : ''}</ul><button class="gkb red" id="rclaimall">${ready.length > 1 ? 'Claim all' : 'Claim'}</button></div>`;
    { const L = ACHIEVEMENTS.filter((A) => !/^clear_/.test(A.stat) && Meta.stateOf('a:' + A.id) === 'locked').map((A) => [A, Math.min(1, Meta.stat(A.stat) / A.need)]).sort((a, b) => b[1] - a[1]).slice(0, ready.length ? 3 : 4);
      if (L.length) h += `<div class="gkpaper hl-near"><h3 class="gkf">Almost done</h3>${L.map(([A, f]) => `<div class="rn" data-goch="${A.id}"><div class="rn-t"><b>${esc(A.name)}</b><span>${chNum(A)}</span></div><small>${esc(A.desc)}</small><div class="rc-bar"><i style="width:${Math.round(f * 100)}%"></i></div></div>`).join('')}</div>`; }
    return h + '</aside></div></div>';
  }
  h += '<div class="gkwood hl-page"><div class="vp-scroll"><div class="rgrid t-' + recTab + '">';
  if (recTab === 'mastery') {   // (NOTES 432) a road of mastery levels: what each gives, on your gnome and on your gun
    const G = Meta.masteredGuns().length;
    h += `<p class="rnote">Every gun you get to level ${GUN_MAX} gives you one mastery level${G ? `. You have ${G === 1 ? 'one' : G}` : ''}. Rarer guns are stronger, and each one only starts dropping at a certain mastery level. You can wear new clothes right away. Gun skins work on any gun at level ${GUN_MAX}. Equip them in the Mods tab.</p>`;
    const gun = Meta.masteredGuns().find((g) => !g.startsWith('Legendary')) || Meta.loadout()[0], nx = Meta.nextMastery();
    h += `<div class="msl got"><div class="msl-m"><b class="gkf">${GUN_MAX}</b><small>Gun level</small></div><div class="msl-g">${mastItem({ skin: 'gold', gun })}</div><i class="rl-ok">✓</i></div>`;
    for (const M of masteryList()) { const got = M.n <= ML;
      h += `<div class="msl ${got ? 'got' : ''} ${nx && nx.n === M.n ? 'next' : ''}"><div class="msl-m"><b class="gkf">${M.n}</b><small>${got ? 'Yours' : `${M.n - ML} to go`}</small></div><div class="msl-g">${M.guns.map((g) => mastItem({ drop: g })).join('')}${M.cos.map((c) => mastItem({ cos: c })).join('')}${M.skins.map((k) => mastItem({ skin: k, gun })).join('')}</div>${got ? '<i class="rl-ok">✓</i>' : ''}</div>`; }
  } else if (recTab === 'challenges') {   // (NOTES 292) a filter, then each group: waiting first, then nearest done
    const ALL = ACHIEVEMENTS.filter((A) => !/^clear_/.test(A.stat)), stOf = (A) => Meta.stateOf('a:' + A.id), nR = ALL.filter((A) => stOf(A) === 'ready').length, nD = ALL.filter((A) => stOf(A) === 'claimed').length;
    const F = [['open', 'To do', ALL.length - nD], ['ready', 'Ready to claim', nR], ['done', 'Done', nD], ['all', 'All', ALL.length]];
    if (chFilter === 'ready' && !nR) chFilter = 'open';
    h += `<div class="chf">${F.filter(([id, , n]) => id !== 'ready' || n).map(([id, label, n]) => `<button class="chf-b ${chFilter === id ? 'on' : ''} ${id === 'ready' ? 'gold' : ''}" data-chf="${id}">${label}<i>${n}</i></button>`).join('')}</div>`;
    const keep = (A) => { const st = stOf(A); return chFilter === 'all' || (chFilter === 'open' ? st !== 'claimed' : chFilter === 'ready' ? st === 'ready' : st === 'claimed'); };
    let shown = 0;
    GROUPS.forEach((G, gi) => {
      const L = ALL.filter((A) => A.group === gi && keep(A)); if (!L.length) return;
      const ord = (A) => { const st = stOf(A); return st === 'ready' ? -1 : st === 'claimed' ? 2 : 1 - Math.min(1, Meta.stat(A.stat) / A.need); };
      L.sort((x, y) => ord(x) - ord(y)); shown += L.length;
      const GA = ALL.filter((A) => A.group === gi);
      h += `<h4>${esc(G)}<span>${GA.filter((A) => stOf(A) !== 'locked').length} of ${GA.length} done</span></h4>`;
      for (const A of L) {
        const v = Math.min(A.need, Meta.stat(A.stat)), st = stOf(A), M = Meta.milestone('a:' + A.id);
        const pics = A.cos || [''], medal = `<div class="chpics">${pics.map((c, i) => `<div class="chpic ${st}">${c ? `<img class="lth" data-k="${c}" alt="">` : ''}${st === 'claimed' && i === pics.length - 1 ? '<i>✓</i>' : ''}</div>`).join('')}</div>`;   // (NOTES 481, 608) what it gives, on your own gnome: two pictures, one over the other, where it gives two
        const bar = st === 'claimed' ? '' : `<div class="chbar"><div class="rc-bar"><i style="width:${pct(v, A.need)}%"></i></div><span>${chNum(A)}</span></div>`;
        h += recCard({ key: 'a:' + A.id, st, cls: 'ch', lead: medal, title: esc(A.name), num: st === 'claimed' ? 'Done' : st === 'ready' ? 'Ready' : '', desc: esc(A.desc), extra: bar, chips: M ? rewardChips(M.reward) : '' });
      }
    });
    if (!shown) h += `<p class="rnote">${chFilter === 'done' ? 'None done yet. Check the To do tab.' : 'You’ve finished every challenge.'}</p>`;
  } else if (recTab === 'maps') {
    h += `<p class="rnote">Survival maps are the side mode. Reach round ${HEIRLOOM_ROUND} on each, and clear it on Hard and Nightmare for the silver and gold medals.</p>`;
    WORLD.forEach((m) => {
      const MP = MAPS.find((x) => x.id === m.id), med = Meta.medal(m.id), best = Meta.bestRoundOn(m.id), A = MAP_CLEAR(m);
      const pips = `<span class="meds">${MEDALS.map((n, d) => `<i title="${esc(n)}" style="${med > d ? `background:${MEDAL_HEX[d]};border-color:${MEDAL_HEX[d]}` : ''}"></i>`).join('')}</span>`;
      h += recCard({ st: med ? 'claimed done' : '', title: esc(m.name), num: pips, desc: `Best round ${best}${med ? `. Cleared on ${DIFFS[med - 1].name}.` : ''}`, bar: pct(Math.min(best, 20), 20), extra: recRow('h:' + m.id, `Round ${HEIRLOOM_ROUND}`) + (A ? recRow('a:' + A.id, 'Clear') : '') });
    });
  } else if (recTab === 'classes') {   // (NOTES 292) every class, the Gunner too; a locked one says how it opens
    h += `<p class="rnote">A class levels up while you play it, up to level ${CLASS_MAX_LEVEL}. Each level gives ${CP_PER_LV} class points${Meta.gnomeHome('trainer') ? ' to spend at the Training Yard.' : '. The Training Yard opens when you clear level 1. You keep the points until then.'}</p>`;
    for (const CL of CLASSES) {
      const open = Meta.classOpen(CL.id), art = `<div class="clsl">${clsArt(CL.id, 58, !open)}</div>`;
      if (!open) { h += recCard({ st: 'locked', cls: 'cls', lead: art, title: `<span style="color:#9a8f86">${esc(CL.name)}</span>`, desc: `Clear level ${Meta.classAt(CL.id)} to unlock it.` }); continue; }
      const VV = VARIANTS[CL.id], TT = VV ? null : TREES[CL.id], T = TT ? TT.flatMap((B) => B.tiers.flat()) : TRAINING[CL.id] || [], LI = Meta.clsLevelInfo(CL.id);
      const got = VV ? Object.keys(Meta.varState(CL.id).own).length : TT ? T.reduce((a, n) => a + Meta.talentRank(CL.id, n.id), 0) : T.filter((L) => Meta.trained(CL.id, L.id)).length;
      const all = VV ? VV.reduce((a, q) => a + q.vars.length + q.alts.length, 0) : TT ? T.reduce((a, n) => a + n.max, 0) : T.length, cp = Meta.cp(CL.id);
      const lvl = `<div class="chbar"><div class="rc-bar"><i style="width:${pct(LI.span ? LI.into : 1, LI.span || 1)}%"></i></div><span>${LI.span ? `To level ${LI.level + 1}` : 'Max level'}</span></div>`;
      const tal = all ? `<div class="clsrow"><span>${VV ? 'Variants' : TT ? 'Talents' : 'Lessons'} <b>${got} / ${all}</b></span>${cp ? `<span class="cpts">${cp.toLocaleString()} points to spend</span>` : ''}</div>` : '';
      h += recCard({ st: Meta.cls() === CL.id ? 'cur' : '', cls: 'cls', lead: art, title: `<span style="color:${CL.hex}">${esc(CL.name)}</span>`, num: `Level ${LI.level} / ${CLASS_MAX_LEVEL}`, desc: Meta.cls() === CL.id ? 'Playing now' : '', extra: lvl + tal });
    }
  } else if (recTab === 'arsenal') {
    h += `<p class="rnote">Guns level up when you get kills with them, up to level 30. Each level adds ${Math.round(GUN_DMG * 100)}% damage (+${Math.round(gunDamage(30) * 100)}% at 30). More mod slots unlock at levels 8, 16 and 24. At level 30, you can unlock the gun’s special effect at the Lectern.</p>`;
    const sect = (title, L, note = '') => { if (!L.length) return; h += `<h4>${title}<span>${L.length}</span></h4>${note ? `<p class="recnote">${note}</p>` : ''}`; for (const W of L) h += gunCard(W); };
    const gunCard = (W) => {
      const state = Meta.gunState(W.name), I = Meta.gunLevelInfo(W.name), lvl = I.level, top = !I.span;
      const asc = LEVELS ? (Meta.gunEvolved(W.name) ? '<span class="rc-own">Evolved</span>' : '') : `<span class="ascd">${[0, 1, 2].map((d) => `<i class="${Meta.ascHas(W.name, d) ? 'on' : ''}" title="${esc(DIFFS[d].name)}"></i>`).join('')}</span>`;
      return recCard({ cls: 'gun', lead: `<div class="gthumb" style="--c:${RARITY_HEX[W.rarity] || '#f2e8d5'}"><img src="${modelThumb('gun', W.name)}" alt="">${state === 'locked' ? `<span>${ukLock('#c8b896')}</span>` : `<i>${lvl}</i>`}</div>`, st: state === 'locked' ? 'locked' : top ? 'done' : '', title: `<span style="color:${state === 'locked' ? '#9a8f86' : RARITY_HEX[W.rarity] || '#f2e8d5'}">${esc(W.name)}</span>`, num: asc, desc: state === 'locked' ? `<i class="rrw" style="color:${RAR_INK[W.rarity]}">${W.rarity}</i> ${gunMl(W) > Meta.masteryLevel() ? `Drops from mastery level ${gunMl(W)}` : esc(W.cls || '')}` : `<i class="rrw" style="color:${RAR_INK[W.rarity]}">${W.rarity}</i> Level ${lvl} / 30   +${Math.round(gunDamage(lvl) * 100)}% damage`, bar: null, extra: (state === 'locked' ? '' : `<div class="chbar"><div class="rc-bar"><i style="width:${pct(top ? 1 : I.into, top ? 1 : I.span)}%"></i></div><span>${top ? 'Max level' : `To level ${lvl + 1}`}</span></div>`) });
    };
    const G = weapons.filter((W) => !W.cash && !GUNS_OUT.has(W.name));
    sect('Yours', G.filter((W) => Meta.gunState(W.name) === 'owned')); { const no = G.filter((W) => !W.legend && Meta.gunState(W.name) === 'locked').sort((a, b) => gunMl(a) - gunMl(b) || RAR_ORDER.indexOf(a.rarity) - RAR_ORDER.indexOf(b.rarity)), ml = Meta.masteryLevel();   /* (NOTES 479) */
      sect('Can drop now', no.filter((W) => gunMl(W) <= ml), 'These can drop on any level, but they’re rare. Bosses and champions have the best chance.');
      for (const r of RAR_ORDER) { const L = no.filter((W) => W.rarity === r && gunMl(W) > ml); sect(`${r} guns`, L, L.length ? `Each gun unlocks at a certain mastery level. You’re at level ${ml}. Each gun you get to level ${GUN_MAX} adds one.` : ''); } } sect('Legendary guns', G.filter((W) => W.legend && Meta.gunState(W.name) !== 'owned'), '5 psiloshards turn a gun into its legendary version, at the Lectern.');
  } else {
    const T = (k) => Meta.stat(k).toLocaleString();   // (NOTES 292) grouped; the old Survival numbers are gone
    const SEC = [['The levels', [['Highest level cleared', 'lvCleared'], ['Levels cleared', 'lvClears'], ['Behemoths beaten', 'behemoths'], ['Best Endless stage', 'endlessBest']]],
      ['Fighting', [['Kills', 'kills'], ['Headshots', 'headshots'], ['Kills in the air', 'airKills'], ['Elites killed', 'eliteKills'], ['Champions killed', 'champs'], ['Bosses killed', 'bosses']]],
      ['Collecting', [['Mastery level', 'masteryLv'], ['Spores earned', 'sporesEarned'], ['Legendary guns', 'legends'], ['Element reactions', 'reacts']]]];
    for (const [title, cells] of SEC) h += `<h4>${title}</h4><div class="rstats">${cells.map(([k, v]) => `<div><b>${T(v)}</b><span>${k}</span></div>`).join('')}</div>`;
  }
  return h + '</div></div></div></div>';
}
function recordsWire(el, rerender) {
  el.querySelectorAll('[data-rt]').forEach((t) => { t.onclick = (e) => { e.stopPropagation(); recTab = t.dataset.rt; rerender(); const sc = el.querySelector('.vp-scroll'); if (sc) sc.scrollTop = 0; audio.play('S_UISelect', 0.5); }; });
  el.querySelectorAll('[data-chf]').forEach((b) => { b.onclick = (e) => { e.stopPropagation(); chFilter = b.dataset.chf; rerender(); const sc = el.querySelector('.vp-scroll'); if (sc) sc.scrollTop = 0; audio.play('S_UISelect', 0.5); }; });
  el.querySelectorAll('[data-goch]').forEach((b) => { b.onclick = (e) => { e.stopPropagation(); recTab = 'challenges'; chFilter = 'open'; rerender(); audio.play('S_UISelect', 0.5); }; });
  cosThumbs(el);
  if (recTab === 'mastery') { const sc = el.querySelector('.vp-scroll'), nx = el.querySelector('.msl.next'); if (sc && nx && !sc.scrollTop) sc.scrollTop = Math.max(0, (nx.getBoundingClientRect().top - sc.getBoundingClientRect().top) / UZ.z - 200); }   // open on the level you are working toward
  el.querySelectorAll('.rc-claim').forEach((b) => { b.onclick = (e) => { e.stopPropagation(); const M = Meta.claim(b.dataset.claim); if (M) { showClaim([M]); rerender(); } }; });
  const all = el.querySelector('#rclaimall'); if (all) all.onclick = (e) => { e.stopPropagation(); const L = Meta.claimAll(); if (L.length) showClaim(L); rerender(); };
}
// ---- character locker: live 3D preview plus every cosmetic by slot
const locker = document.getElementById('locker');
let lockCanvas = null, lockR = null, lockScene = null, lockCam = null, lockChar = null, lockPage = 'hat', lockT = 0, lockSpin = 0.5, lockZoom = 0;
const LW = 420, LH = 580;
// One preview canvas and one WebGL context for the life of the page (the locker and the workbench share it). Making a
// new context per redraw makes browsers (phones especially) throw away the oldest one, which is the game's own renderer.
// (NOTES 537) a renderer's picture is only made anew when its size is another one: setting it, even to the same, throws the picture away, and two of the menus did so in every frame
function sizeTo(R, w, h, pr = 1) { if (R._w === w && R._h === h && R._pr === pr && R.domElement.width === Math.floor(w * pr) && R.domElement.height === Math.floor(h * pr)) return; R._w = w; R._h = h; R._pr = pr; R.setPixelRatio(pr); R.setSize(w, h, false); }
function ensureLock() {
  if (lockCanvas) return;
  lockCanvas = document.createElement('canvas'); lockCanvas.id = 'lcanvas'; lockCanvas.width = LW; lockCanvas.height = LH;
  try {
    lockR = openCard({ canvas: lockCanvas, antialias: true, alpha: true }); lockR.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); lockR.setSize(LW, LH, false);
    lockScene = new THREE.Scene(); lockCam = new THREE.PerspectiveCamera(30, LW / LH, 10, 3000); lockCam.position.set(0, 130, 640); lockCam.lookAt(0, 112, 0);
    const fl = new THREE.Mesh(new THREE.CircleGeometry(58, 40), new THREE.MeshBasicMaterial({ color: 0x1a0d05, transparent: true, opacity: 0.34, depthWrite: false })); fl.rotation.x = -Math.PI / 2; fl.position.y = 0.5; lockScene.add(fl); lockerRebuild();
  } catch (err) { lockR = null; }
}
// ---- a little picture of each piece in the wardrobe: a gnome wearing it, framed on the part it goes on. (NOTES 537) They are made beforehand (tools/bake_cos.py: public/ui/cos/*.webp, src/cos_sheet.js says where each
// lies) and are the same for everybody. They used to be drawn in the game, on your own gnome as he was dressed at that moment: so at every change of clothes every picture in the list was drawn again, three figures
// to a picture. A piece that is not on a sheet yet is still drawn here, once.
let cosR = null; const cosCache = new Map(); let cosQ = [];
const COS_FRAME = { hat: [34, 230, 0.45], hatcol: [34, 230, 0.45], hatpat: [34, 230, 0.45], hattip: [40, 230, 0.6], hair: [4, 190, 2.3], haircol: [0, 190, 0.5], nose: [-10, 140, 0.35], blush: [-10, 140, 0.35], tone: [-10, 160, 0.35],
  beard: [-22, 170, 0.35], stache: [-12, 140, 0.35], face: [-6, 140, 0.3], neck: [-20, 145, 0.3], outfit: [-62, 250, 0.6], shoulder: [-28, 250, 0.7], waist: [-88, 200, 0.4], back: [-60, 250, Math.PI - 0.55], gloves: [-80, 230, 0.12], legs: ['legs', 220, 0.4], boots: ['feet', 160, 0.62] };
const BLANK = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
const cosSheet = new Map(); for (const [url, cols, rows, list] of COS_SHEETS) list.split(' ').forEach((k, i) => cosSheet.set(k, [url, cols, rows, i % cols, Math.floor(i / cols)]));
// the picture itself: drawn once small with the piece and once without; what differs is the piece, and the picture is cut square round that (NOTES 402)
function cosPic(slot, id, TW = 224) {
  const N = 112;
  if (!cosR) { cosR = openCard({ canvas: document.createElement('canvas'), antialias: true, alpha: true, preserveDrawingBuffer: true }); cosR.setPixelRatio(1); cosR.setClearColor(0x000000, 0); }
  const lookOf = (v) => { const look = Object.assign({}, DEFAULT_LOOK, { [slot]: v }); look.shape = Object.assign({}, DEFAULT_SHAPE); if (slot === 'outfit' || slot === 'neck' || slot === 'waist') { look.beard = 'none'; if (slot === 'neck') look.stache = 'none'; } if (slot === 'hattip' && !['gnome', 'straight', 'curl', 'stocking', 'wizard', 'halo', 'clockwork', 'moonhat'].includes(look.hat)) look.hat = 'gnome'; return look; };   // a long beard hides the shirt and the collar in a small picture
  const L = COSMETICS[slot] || [], I = L.find((J) => J.id === id), F = (I && I.tf) || COS_FRAME[slot] || [0, 220, 0.4], bare = L.find((J) => J.id === 'none' && id !== 'none') || L.find((J) => J.id !== id && J.id !== 'none');
  const draw = (v, cam, px) => { const c3 = buildCharacter(v === '' ? Object.assign(lookOf('own'), { hat: 'straight' }) : lookOf(v), { hands: handsFor(slot) }), sc = new THREE.Scene(); c3.userData.rig.seed = 0; animateCharacter(c3, 0, 0, { preview: true, rest: true }); if (LPOSE[slot]) poseShow(c3, LPOSE[slot], 1, 0, 0); c3.rotation.y = F[2]; sc.add(c3); cosR.setSize(px, px, false); studio.on(0.2); cosR.render(sc, cam); studio.off(); facePx = c3.userData.rig.headY; c3.traverse((o) => { if (o.isMesh) o.geometry.dispose(); }); }; let facePx = 130;
  const cam = new THREE.PerspectiveCamera(24, 1, 10, 3000); cam.position.set(0, 150, 760); cam.lookAt(0, 128, 0); const gl = cosR.getContext(), A = new Uint8Array(N * N * 4), Bb = new Uint8Array(N * N * 4), read = (to) => gl.readPixels(0, 0, N, N, gl.RGBA, gl.UNSIGNED_BYTE, to);
  draw(id, cam, N); read(A); let x0 = N, x1 = -1, y0 = N, y1 = -1;
  if (bare) {   // (NOTES 478) what changed most is the piece: the shade it throws on the rest of him is not. Of a pair of gloves, one is enough
    draw(slot === 'hatcol' ? '' : bare.id, cam, N); read(Bb);   /* (a color goes on the hat: the hat it is, then) */ const Dd = new Uint16Array(N * N), xm = slot === 'gloves' ? N / 2 : N; let mx = 0; for (let k = 0; k < N * N; k++) { if (k % N >= xm) continue; const o = k * 4; if (A[o + 3] > 20 || id === 'none') { Dd[k] = Math.abs(A[o] - Bb[o]) + Math.abs(A[o + 1] - Bb[o + 1]) + Math.abs(A[o + 2] - Bb[o + 2]) + Math.abs(A[o + 3] - Bb[o + 3]); mx = Math.max(mx, Dd[k]); } }
    const lim = Math.max(42, mx * 0.3); for (let k = 0; k < N * N; k++) if (Dd[k] > lim) { const x = k % N, y = (k / N) | 0; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  }
  if (x1 < x0) { x0 = N * 0.32; x1 = N * 0.68; y0 = N * 0.55; y1 = N * 0.9; }
  if (slot === 'face') { const c = cam.position.clone().set(0, (facePx || 130) - 3, 24).project(cam), h = N * 0.08; x0 = (c.x + 1) / 2 * N - h; x1 = x0 + h * 2 - 1; y0 = (c.y + 1) / 2 * N - h; y1 = y0 + h * 2 - 1; }   // a pair of spectacles moves the hat a hair: the face it is, then
  const side = Math.max(N * 0.2, Math.max(x1 - x0 + 1, y1 - y0 + 1) * (['hat', 'hair', 'beard', 'outfit', 'back', 'shoulder', 'hattip'].includes(slot) ? 1.18 : 1.5)), mx = (x0 + x1 + 1) / 2, my = N - (y0 + y1 + 1) / 2;
  cam.setViewOffset(N, N, mx - side / 2, my - side / 2, side, side); draw(id, cam, TW); return cosR.domElement.toDataURL('image/png');
}
// the next one to draw: what is on the screen now before what is further down the page; what no page shows any more is let go (NOTES 481)
function cosNext() {
  for (let i = 0; i < cosQ.length; i++) { const el = document.querySelector(`img.lth[data-k="${cosQ[i][0]}:${cosQ[i][1]}"]`); const r = el && el.getBoundingClientRect(); if (!el || (!r.width && !el.offsetParent)) { cosQ.splice(i--, 1); continue; } if (r.width && r.bottom > 0 && r.top < innerHeight) return cosQ.splice(i, 1)[0]; }
  return cosQ.shift();
}
function cosThumbDraw() {
  if (!cosQ.length) return; const t0 = performance.now();
  while (cosQ.length && performance.now() - t0 < 14) {
    const next = cosNext(); if (!next) break; const [slot, id, key] = next; if (cosCache.has(key)) continue; let url = ''; try { url = cosPic(slot, id); } catch (e) { console.warn('picture', key, e); } cosCache.set(key, url);
    if (url) document.querySelectorAll(`img.lth[data-k="${key}"]`).forEach((el) => { el.src = url; el.classList.add('in'); });
  }
  if (cosQ.length) requestAnimationFrame(cosThumbDraw);
}
function cosThumbs(root = locker) {
  const had = cosQ.length, Q = new Set(cosQ.map((q) => q[2]));   // (NOTES 481) what another page is still waiting for stays in the queue
  root.querySelectorAll('img.lth').forEach((el) => {
    const key = el.dataset.k; if (el._k === key) return; const [slot, id] = key.split(':'), S = cosSheet.get(key), u = S ? '' : cosCache.get(key);
    if (S) { const [url, cols, rows, x, y] = S; el._k = key; el.src = BLANK; el.style.setProperty('background', `url(${url}) ${cols > 1 ? x / (cols - 1) * 100 : 0}% ${rows > 1 ? y / (rows - 1) * 100 : 0}% / ${cols * 100}% ${rows * 100}% no-repeat, var(--bg, none)`, 'important');   /* (--bg: the tile behind it, from the page's style) */ el.classList.add('in'); }
    else if (u) { el._k = key; el.src = u; el.classList.add('in'); } else if (!Q.has(key)) { Q.add(key); cosQ.push([slot, id, key]); }
  });
  if (cosQ.length && !had) requestAnimationFrame(cosThumbDraw);
}
// (NOTES 387) a gnome in the menus holds a gun you own: the first one in your loadout
const gunFor = (name = Meta.loadout()[0]) => { const def = DATA.weapons.findIndex((w) => w.name === name); try { return def < 0 || !game ? null : game.vm.constructor.displayModel(game, def, 0); } catch (e) { return null; } };
function holdMine(ch, name, M = gunFor(name)) { if (M) try { fitHeld(ch, M); } catch (e) { /* no gun, then */ } }
// a gnome at ease with a gun: a pistol is held in one hand, and the other hangs open (NOTES 510)
function* atEaseSteps(look, name) { const M = gunFor(name), h = M && M.userData.hold, c = buildCharacter(look, h && h.pistol && !h.twin ? { hands: [null, 'rest'] } : {}); yield; const ch = yield* compactSteps(c, true); holdMine(ch, name, M); return ch; }
function atEase(look, name) { return run(atEaseSteps(look, name)); }
const TUCK = ['neck', 'outfit', 'waist', 'legs', 'gloves'];   // pages where a long beard would hang over the piece: it is drawn short there (left off for the neck), and the page says so
// (NOTES 478) what each page of the wardrobe looks at: [the middle of the picture, how much of the gnome is in it, which way he
// is turned, how far above it the camera stands, how far out to his side the piece is and how far in front (NOTES 488: a pet and
// the tip of a hat are looked at from near, where they are)]. A page that is not here shows all of him.
const LVIEW = (() => {
  const b = (R) => R.hipY || 62, hat = (R) => { const lo = R.headY + 4, hi = Math.max(lo + 60, R.topY || 220); return [(lo + hi) / 2, Math.max(R.hatSpan || 0, (hi - lo) * 1.5 + 24), 0.5, 0.06]; };
  return { hat, hatc: hat, hattip: (R) => (R.tip ? [R.tip.y - 6, 112, 0.5, 0.06, R.tip.x, R.tip.z] : [(R.topY || 220) - 26, 128, 0.6, 0.1]), face: (R) => [R.headY - 2, 118, 0.34, 0], neck: (R) => [b(R) + 40, 138, 0.3, 0.1], shoulder: (R) => (R.side ? [b(R) + 62, 112, 0.55, 0.1, -40] : [b(R) + 46, 168, 0.62, 0.16]), back: (R) => (R.backTop ? [b(R) + R.backTop / 2 - 14, R.backTop + 44, Math.PI - 0.5, 0.04] : [b(R) + 30, 216, Math.PI - 0.5, 0.06]), outfit: (R) => [b(R) + 16, 190, 0.42, 0],
    gloves: (R) => [b(R) + 47, 130, 0.1, 0], waist: (R) => [b(R) + 2, 128, 0.36, 0.12], legs: (R) => [b(R) * 0.62, 122, 0.45, 0.12], boots: () => [17, 122, 0.56, 0.3], skin: (R) => [R.headY - 2, 128, 0.3, 0], beard: (R) => [R.headY - 26, 170, 0.3, 0], hair: (R) => [R.headY + 2, 176, 1.15, 0.08] };
})();
const LPOSE = { gloves: 'hands', boots: 'toe' }, handsFor = (page) => (LPOSE[page] === 'hands' ? ['show', 'show'] : ['rest', 'rest']); let lockFar = false, lockAt = null, lockTurn = null, lockShow = 0, lockNewT = 9, lockWas = '';   // all of him; where the camera is; the turn it is going to; how far into the pose; since a piece went on
const lockLook = (page) => { const f = !lockFar && LVIEW[page]; lockTurn = f && lockChar ? f(lockChar.userData.rig)[2] : 0.5; lockSpin = ((lockSpin + Math.PI) % 6.2832 + 6.2832) % 6.2832 - Math.PI; if (lockTurn - lockSpin > Math.PI) lockSpin += 6.2832; else if (lockSpin - lockTurn > Math.PI) lockSpin -= 6.2832; };
const tucked = (look) => !lockFar && TUCK.includes(lockPage) && !['none', 'short'].includes(look.beard);
// (NOTES 537) the figure takes a tenth of a second to put together: only when it is another one than what stands there, without the coarser copies of itself that only a crowd needs, and after the click has been seen (lockerLater)
let lockIs = '';
const lockerLater = () => { lockDirty = true; lockDirtyT = 0.02; };
function lockerRebuild() {
  if (!lockScene) return; let look = lockTry ? Object.assign({}, Meta.look(), { [lockTry[0]]: lockTry[1] }) : Meta.look();
  if (tucked(look)) look = lockPage === 'neck' ? Object.assign({}, look, { beard: 'none' }) : Object.assign({}, look, { shape: Object.assign({}, DEFAULT_SHAPE, look.shape, { beardL: Math.min(-1.45, look.shape.beardL), beardW: Math.min(-0.4, look.shape.beardW) }) });
  const armed = (lockFar || !LVIEW[lockPage]) && !creating, hands = armed ? null : handsFor(lockPage), is = JSON.stringify([look, armed ? [Meta.loadout()[0], Meta.gunSkin(Meta.loadout()[0])] : hands]); if (lockChar && is === lockIs) return; lockIs = is;
  const was = lockChar; lockChar = armed ? atEase(look) : compactCharacter(buildCharacter(look, { hands }), true); lockScene.add(lockChar); if (was) dropCharacter(was);
}
// The character creator. A page of the body's sliders (three of them change how you play, and say so as you drag), then
// pages for the face, the hair and what is worn. The figure on the left is the real one, rebuilt on every change.
const hx6 = (n) => '#' + (n || 0).toString(16).padStart(6, '0');
function lockerStats() {
  const L = bodyStatLines(Meta.look()), all = [...L.arms, ...L.legs, ...L.weight];
  const el = locker.querySelector('#lstats'); if (el) el.innerHTML = all.length ? all.map(([t, ok]) => `<span class="${ok ? 'up' : 'dn'}">${t}</span>`).join('') : '<span class="nil">Average build. No bonuses and no drawbacks.</span>';
  for (const k of ['arms', 'legs', 'weight']) { const e = locker.querySelector(`#lfx-${k}`); if (e) e.innerHTML = L[k].length ? L[k].map(([t, ok]) => `<span class="${ok ? 'up' : 'dn'}">${t}</span>`).join('') : '<span class="nil">No effect at the middle.</span>'; }
}
// (NOTES 385) one page for everything about your looks: the slots down the left (each showing what you have on), every
// piece for the slot you pick on the right, your gnome beside them. A piece you own goes on at a click; one you have not
// found is tried on the figure only, with where it turns up.
const WARD = [['hat', 'Hat', ['hat']], ['hatc', 'Hat color', ['hatcol', 'hatpat']], ['hattip', 'Hat tip', ['hattip']], ['face', 'Face gear', ['face']], ['neck', 'Neck', ['neck']], ['shoulder', 'Shoulders', ['shoulder']], ['back', 'Back', ['back']], ['outfit', 'Outfit', ['outfit']], ['gloves', 'Gloves', ['gloves']], ['waist', 'Waist', ['waist']], ['legs', 'Pants', ['legs']], ['boots', 'Boots', ['boots']],
  ['build', 'Build', []], ['skin', 'Face', ['nose', 'tone', 'blush']], ['beard', 'Beard', ['beard', 'stache']], ['hair', 'Hair', ['hair', 'haircol']]];
const WARD_SHAPES = { build: ['arms', 'legs', 'weight', 'head'], hat: ['hatH', 'hatF', 'brim'], skin: ['nose'], beard: ['beardL', 'beardW'] };
let lockDirty = false, lockDirtyT = 0, lockTall = 0, lockTry = null, lockMine = false;   // a piece being tried on that is not yours; only show what is
const cosFrom = (slot, id) => { const I0 = (COSMETICS[slot] || []).find((q) => q.id === id); if (I0 && I0.ml) return [`Mastery ${I0.ml}`, `Unlocks at mastery level ${I0.ml}: get ${I0.ml} gun${I0.ml > 1 ? 's' : ''} to level ${GUN_MAX}. You’re at ${Meta.masteryLevel()}.`];   /* (NOTES 433) */ const S = cosSource(slot, id); return S.kind === 'reward' ? [I0 && I0.ch ? 'Challenge' : 'Reward', `A reward for ${S.from}.`] : ['Any level', 'Drops on any level. Elites and bosses drop the most.']; };
const wardSeen = () => { const P = WARD.find(([id]) => id === lockPage); if (P) Meta.cosSee(P[2].flatMap((sl) => COSMETICS[sl].map((I) => sl + ':' + I.id))); };
function renderLocker() {
  const [have, total] = Meta.cosCount(), look = Meta.look(), sh = look.shape;
  const PG = creating ? [['cls', 'Your class', []], ...WARD] : WARD; if (!PG.some(([id]) => id === lockPage)) lockPage = 'hat';
  menusTheme(); locker.classList.add('uk-cab'); locker.classList.toggle('crt', !!creating);
  const T = lockTry && COSMETICS[lockTry[0]].find((I) => I.id === lockTry[1]);
  let h = `<div class="ph"><div class="uk-sign"><div><h1>${creating ? 'Make your gnome' : 'Wardrobe'}</h1><small>${creating ? 'You can change all of this later in the wardrobe.' : `${have} of ${total} pieces found`}</small></div></div><div class="grow"></div>${creating ? '' : `<button id="lmine" class="alt">${lockMine ? 'Show every piece' : 'Show only mine'}</button>`}<button id="lrand" class="alt">Random look</button><button id="lclose">${creating ? 'Start playing' : 'Done'}</button></div>`;
  h += `<div class="ward"><div class="wfig"><canvas id="lcanvas" width="${LW}" height="${LH}"></canvas>${tucked(look) ? '<p class="wnote">Your beard is hidden here so you can see the item.</p>' : ''}${LVIEW[lockPage] ? `<button id="lfar">${lockFar ? 'Look closer' : 'Whole gnome'}</button>` : ''}${T ? `<div class="wtry"><b>${T.name}</b><span>${T.ml ? '' : 'Not found yet. '}${cosFrom(...lockTry)[1]}</span><button id="lback" class="alt">Back to my look</button></div>` : `<div class="lbody">${COSMETICS.body.map((I) => `<button class="${(look.body || 'm') === I.id ? 'on' : ''}" data-body="${I.id}">${I.name}</button>`).join('')}</div><label class="lnamebox"><span>Your gnome's name</span><input id="lnameIn" maxlength="16" placeholder="Name your gnome" value="${esc2(myName() === 'Player' && creating ? '' : myName())}"></label>`}</div>`;
  const swatch = (slot) => COSMETICS[slot].every((J) => J.c !== undefined && J.a === undefined), sw = (I, k = '') => { const a = I.c ?? I.a, b = I.b ?? I.c ?? I.a; return a === undefined ? '' : `<span class="wsw ${k}"><i style="background:${hx6(a)}"></i><i style="background:${hx6(b)}"></i></span>`; };
  h += '<div class="wpanel gkwood"><div class="wslots">'; PG.forEach(([id, name, slots], k) => {
    if (id === 'cls') { const K = CLASSES.find((c) => c.id === Meta.startCls()) || CLASSES[0]; h += `<h3>Start here</h3><button class="wsl ${id === lockPage ? 'on' : ''}" data-page="cls"><span class="wpic">${clsArt(K.id, 31)}</span><span class="wn"><b>${name}</b><small>${K.name}</small></span></button>`; return; }
    if (id === 'hat') h += '<h3>Clothes</h3>'; if (id === 'build') h += '<h3>Your gnome</h3>';
    const sl = slots[0], on = sl && COSMETICS[sl].find((I) => I.id === look[sl]), nw = slots.some((q) => COSMETICS[q].some((I) => Meta.cosNew(q, I.id) && Meta.cosOwned(q, I.id)));
    h += `<button class="wsl ${id === lockPage ? 'on' : ''}" data-page="${id}">${!sl ? '<span class="wpic">↕</span>' : on && on.id !== 'none' && !swatch(sl) && COS_FRAME[sl] ? `<span class="wpic"><img class="lth" data-k="${sl}:${on.id}" alt=""></span>` : on && on.id !== 'none' ? `<span class="wpic">${sw(on)}</span>` : '<span class="wpic no"></span>'}<span class="wn"><b>${name}</b><small>${on ? on.name : 'Size and shape'}</small></span>${nw && !creating ? '<em>New</em>' : ''}</button>`; });
  h += '</div><div class="lscroll">';
  const slider = (K) => { const v = Math.round(sh[K.id] * 10); return `<div class="lsl"><div class="lsn"><b>${K.name}</b><i id="lsv-${K.id}"></i></div><div class="lsr"><span>${K.lo}</span><input type="range" min="-10" max="10" step="1" value="${v}" data-shape="${K.id}"><span>${K.hi}</span></div></div>`; };
  if (lockPage === 'cls') h += `<div class="lsec"><h3>Pick your class<i>You unlock the others by clearing levels.</i></h3><div class="ccls">${CLASSES.map((K) => `<button class="ccl ${K.id === Meta.startCls() ? 'sel' : ''}" data-start="${K.id}" style="--cc:${K.hex}">${clsArt(K.id, 62)}<div><b>${esc2(K.name)}</b><p>${esc2(K.blurb)}</p></div>${K.id === Meta.startCls() ? '<em>Picked</em>' : ''}</button>`).join('')}</div></div>`;
  const [, pname, slots] = PG.find(([id]) => id === lockPage), SH = (WARD_SHAPES[lockPage] || []).map((id) => SHAPES.find((K) => K.id === id)).filter(Boolean);
  if (SH.length) h += `<div class="lsl2">${SH.map(slider).join('')}</div>${lockPage === 'build' ? '<button id="lreset" class="alt">Reset every slider</button>' : ''}`;
  for (const slot of slots) {
    const L = COSMETICS[slot], own = L.filter((I) => Meta.cosOwned(slot, I.id)), rest = creating || lockMine ? [] : L.filter((I) => !own.includes(I)), S = swatch(slot), cur = lockTry && lockTry[0] === slot ? lockTry[1] : look[slot];
    h += `<div class="lsec"><h3>${slots.length > 1 ? cap1(SLOT_NAMES[slot]) : pname}<i>${own.length === L.length ? 'All found' : `${own.length} of ${L.length} found`}</i></h3><div class="wgrid${S ? ' sw' : ''}">`;
    for (const I of own.concat(rest)) { const mine = own.includes(I), pic = !S && COS_FRAME[slot], nw = mine && Meta.cosNew(slot, I.id);
      h += `<div class="wit ${mine ? '' : 'far'} ${cur === I.id ? 'sel' : ''}" data-slot="${slot}" data-id="${I.id}">${pic ? `<img class="lth" data-k="${slot}:${I.id}" alt="">` : sw(I, 'big')}<b>${I.name}</b>${mine ? (look[slot] === I.id ? '<span class="won">Wearing</span>' : nw ? '<span class="wnew">New</span>' : '') : `<span>${cosFrom(slot, I.id)[0]}</span>`}</div>`; }
    h += '</div></div>';
  }
  h += '</div></div></div>';
  morph(locker, h);   // (NOTES 537) only what is different: the list used to be written anew at every click, and all its pictures with it
  lockerStats();
  { const N = locker.querySelector('#lnameIn'); if (N) { const keep = () => { const v = N.value.replace(/[^\w .\-']/g, '').slice(0, 16).trim(); try { localStorage.setItem('dmh-name', v || 'Player'); } catch (err) { /* private mode */ } if (!Net.active || Net.role) Net.name = v || 'Player'; };   // (NOTES 271) the name, here and in the lobby, the same one
      N.oninput = keep; N.onchange = () => { keep(); Net.refreshPresence(); }; N.onkeydown = N.onkeyup = N.onpointerdown = (e) => e.stopPropagation(); } }   /* (NOTES 553) set, not added: the field stays when the page is drawn again, and each drawing hung another set on it */
  locker.querySelector('#lclose').onclick = (e) => { e.stopPropagation(); locker.style.display = 'none'; if (creating) { creating = false; Meta.setCreated(); if (game) { game.player.setBody(Meta.look()); goVillage(); } return; }   // first time: on into town (NOTES 137)
    Net.refreshPresence(); if (game && game.round === 0) game.player.setBody(Meta.look()); renderLobby(); if (vmode === 'wardrobe') { vmode = ''; panelOut(); } };
  locker.querySelectorAll('.wsl').forEach((el) => { el.onclick = (e) => { e.stopPropagation(); wardSeen(); lockTry = null; lockPage = el.dataset.page; lockerLater(); lockLook(lockPage); lockNewT = 0; const sc = locker.querySelector('.lscroll'); if (sc) sc.scrollTop = 0; audio.play('S_UISelect', 0.4); renderLocker(); }; });
  locker.querySelectorAll('[data-body]').forEach((el) => { el.onclick = (e) => { e.stopPropagation(); Meta.setBody(el.dataset.body); lockTry = null; audio.play('S_Fit', 0.6); lockerLater(); renderLocker(); }; });
  locker.querySelectorAll('[data-start]').forEach((el) => { el.onclick = (e) => { e.stopPropagation(); Meta.setStartCls(el.dataset.start); audio.play('S_Fit', 0.6); renderLocker(); }; });
  { const b = locker.querySelector('#lmine'); if (b) b.onclick = (e) => { e.stopPropagation(); lockMine = !lockMine; renderLocker(); }; const w = locker.querySelector('#lfar'); if (w) w.onclick = (e) => { e.stopPropagation(); lockFar = !lockFar; lockerLater(); lockLook(lockFar ? '' : lockPage); audio.play('S_UISelect', 0.4); renderLocker(); }; const k = locker.querySelector('#lback'); if (k) k.onclick = (e) => { e.stopPropagation(); lockTry = null; lockerLater(); renderLocker(); }; }
  cosThumbs();
  locker.querySelectorAll('.wit').forEach((el) => { el.onclick = (e) => { e.stopPropagation(); const { slot, id } = el.dataset; if (Meta.cosOwned(slot, id)) { lockTry = null; Meta.setLook(slot, id); audio.play('S_Fit', 0.6); } else { lockTry = [slot, id]; audio.play('S_UISelect', 0.4); } lockerLater(); lockLook(lockPage); lockNewT = 0; renderLocker(); }; });
  locker.querySelectorAll('input[data-shape]').forEach((el) => {
    const say = () => { const v = +el.value, K = SHAPES.find((q) => q.id === el.dataset.shape), o = locker.querySelector(`#lsv-${K.id}`); if (o) o.textContent = K.zero === -1 ? (v > -10 ? `${(v + 10) * 5}%` : '') : v === 0 ? '' : `${v > 0 ? K.hi : K.lo} ${Math.abs(v) * 10}%`; };
    say();
    el.oninput = (e) => { e.stopPropagation(); Meta.setShape(el.dataset.shape, +el.value / 10); say(); lockDirty = true; lockerStats(); };
    el.onkeydown = el.onpointerdown = (e) => e.stopPropagation();
  });
  { const b = locker.querySelector('#lreset'); if (b) b.onclick = (e) => { e.stopPropagation(); Meta.setShapes(DEFAULT_SHAPE); lockerLater(); renderLocker(); }; }
  locker.querySelector('#lrand').onclick = (e) => {
    e.stopPropagation();
    const pick = (slot) => { const L = COSMETICS[slot].filter((I) => Meta.cosUnlocked(slot, I.id)); return L[Math.floor(Math.random() * L.length)].id; }, o = {};
    for (const P of PAGES) for (const slot of P.slots) o[slot] = pick(slot);
    for (const slot of ['face', 'neck', 'shoulder', 'back']) if (Math.random() < 0.6) o[slot] = 'none';
    if ((Meta.look().body || 'm') === 'f') { if (Math.random() < 0.85) o.beard = 'none'; if (Math.random() < 0.9) o.stache = 'none'; }   // (NOTES 434)
    if (o.beard === 'none' && o.hair === 'none') o.hair = 'braids';
    Meta.setLooks(o);
    const S0 = Meta.shape(), r = () => Math.round((Math.random() * 2 - 1) * 7) / 10;
    Meta.setShapes(Object.assign({}, S0, { hatH: r(), hatF: r(), brim: r(), nose: r(), beardL: r(), beardW: r(), head: Math.round((Math.random() * 2 - 1) * 4) / 10 }));   // the three that change how you play are left as you set them
    lockerLater(); renderLocker();
  };
  // One preview canvas and one WebGL context for the life of the page. Making a new context per redraw makes
  // browsers (phones especially) throw away the oldest one, which is the game's own renderer.
  ensureLock(); lockCanvas.id = 'lcanvas'; lockCanvas._sig = '';
  const cv = lockCanvas, was = locker.querySelector('#lcanvas'); if (was !== cv) was.replaceWith(cv);
  let drag = null;
  cv.onpointerdown = (e) => { drag = e.clientX; cv.setPointerCapture(e.pointerId); };
  cv.onpointermove = (e) => { if (drag !== null) { lockTurn = null; lockSpin += (e.clientX - drag) * 0.012; drag = e.clientX; } };
  cv.onpointerup = () => { drag = null; };
}
const PED = [0.2407, 0.885];   // where the round stand is in the dressing room's picture (tools/menu_art scenes.py ward), as shares of it
function tickLocker(dt) {
  if (locker.style.display !== 'block' || !lockR || !lockChar) return;
  // (NOTES 402) a slider asks for a new figure on every step of a drag: one is built at a time, with room to draw between
  lockDirtyT -= dt; if (lockDirty && lockDirtyT <= 0) { lockDirty = false; const t0 = performance.now(); lockerRebuild(); lockDirtyT = Math.min(0.12, (performance.now() - t0) / 1000 * 1.5); }
  // it stands on the round stand in the picture behind, whatever the shape of the window, drawn at the screen's own sharpness
  const vw = innerWidth, vh = innerHeight, cov = Math.max(vw / 1920, vh / 1080), px = vw / 2 + (PED[0] - 0.5) * 1920 * cov, py = vh / 2 + (PED[1] - 0.5) * 1080 * cov, room = Math.round((creating ? 60 : 96) * UZ.z), top = 0, H = vh, W = Math.round(Math.min(H * 0.95, px * 2)), pr = Math.min(devicePixelRatio || 1, 2);
  { const st = lockCanvas.style, sig = [W, H, px, top, pr, UZ.z].join(); if (sig !== lockCanvas._sig || lockCanvas.width !== Math.floor(W * pr)) { lockCanvas._sig = sig; lockR.setPixelRatio(pr); lockR.setSize(W, H, false); st.width = W / UZ.z + 'px'; st.height = H / UZ.z + 'px'; st.left = (px - W / 2) / UZ.z + 'px'; st.top = top / UZ.z + 'px'; lockCam.aspect = W / H; lockCam.updateProjectionMatrix(); } }
  lockT += dt; lockChar.rotation.y = lockSpin + Math.sin(lockT * 0.4) * (lockFar || !LVIEW[lockPage] ? 0.12 : 0.05);
  { const held = lockChar.userData.rig.held; animateCharacter(lockChar, lockT, 0, { preview: true, rest: !held }); if (held) poseHeld(lockChar, 0, 0, true);
    const P = lockFar ? null : LPOSE[lockPage]; lockNewT += dt; lockShow += ((P ? 1 : 0) - lockShow) * Math.min(1, dt * 5); if (P) lockWas = P; const c = (lockNewT - 0.35) % 8, sm = (v) => { const q = Math.max(0, Math.min(1, v)); return q * q * (3 - 2 * q); };   // the hands turn over as new gloves go on, and again now and then
    if (lockWas) poseShow(lockChar, lockWas, lockShow, lockT, lockNewT < 0.35 ? 0 : sm(c / 0.7) - sm((c - 1.7) / 0.7)); }
  // (NOTES 478) the camera goes to the piece the page is about and he turns it to you; it keeps its distance while a slider moves
  const R = lockChar.userData.rig, tall = Math.max(262, (R.topY || 220) + 14), VW = !lockFar && LVIEW[lockPage] ? LVIEW[lockPage](R) : null, ease = Math.min(1, dt * 6);
  lockZoom += ((VW ? 1 : 0) - lockZoom) * ease; lockTall = lockTall ? lockTall + (tall - lockTall) * Math.min(1, dt * 2.5) : tall;
  if (VW) { if (!lockAt || lockZoom < 0.03 + ease) lockAt = VW.slice(); else for (const n of [0, 1, 3, 4, 5]) lockAt[n] = (lockAt[n] || 0) + ((VW[n] || 0) - (lockAt[n] || 0)) * ease; }
  if (lockTurn !== null) { lockSpin += (lockTurn - lockSpin) * Math.min(1, dt * 5); if (Math.abs(lockTurn - lockSpin) < 0.01) lockTurn = null; }
  const [fy, span, , up] = lockAt || [130, 190, 0, 0], z = lockZoom, f = Math.tan(15 * Math.PI / 180), u0 = lockTall / Math.max(200, py - room - 10), u1 = span / (vh - room), sy = room + (vh - room) * 0.43, u = u0 + (u1 - u0) * z, dist = u * H / 2 / f, ty0 = (py - top - H / 2) * u0, ty1 = ty0 + (fy - (H / 2 - sy) * u1 - ty0) * z;   // u: the gnome's units to a pixel
  let sink = 0; { // the room comes closer with it: the picture behind grows about the same spot, the stand staying under his boots
    const bg = creating ? locker : document.getElementById('shell'), k = 1 + (Math.min(2.1, u0 / u1) - 1) * z, a = Math.min(fy, 60), atY = sy + (fy - a) / u1, wasY = py - a / u0, w = 1920 * cov * k, h = 1080 * cov * k, x = px - ((px - vw / 2) / (1920 * cov) + 0.5) * w, y = (wasY + (atY - wasY) * z) - ((wasY - vh / 2) / (1080 * cov) + 0.5) * h, y1 = Math.min(0, Math.max(vh - h, y)), v = `${w.toFixed(1)}px ${h.toFixed(1)}px|${x.toFixed(1)}px ${y1.toFixed(1)}px`;
    sink = Math.max(-0.2 * vh, Math.min(0.2 * vh, y1 - y)) * 0.7 * z * Math.max(0, Math.min(1, (60 - fy) / 15));   // (NOTES 488) the picture ends before the stand has come all the way up: then he goes down to it, to about its middle
    if (bg && bg._bz !== v) { bg._bz = v; const [q, p] = v.split('|'); if (z < 0.004) { bg.style.removeProperty('background-size'); bg.style.removeProperty('background-position'); } else { bg.style.setProperty('background-size', q, 'important'); bg.style.setProperty('background-position', p, 'important'); } } }
  { const ty = ty1 + sink * u, lift = 26 * (1 - z) + up * dist * z, sx = 0.62 * (lockAt ? (lockAt[4] || 0) * Math.cos(lockChar.rotation.y) + (lockAt[5] || 0) * Math.sin(lockChar.rotation.y) : 0) * z; lockCam.position.set(sx, ty + lift, Math.sqrt(Math.max(1, dist * dist - lift * lift))); lockCam.lookAt(sx, ty, 0); }
  studio.on(0.35); UNI.litTint.value.set(1.05, 0.97, 0.86, 1.1); lockR.render(lockScene, lockCam); studio.off();   // its own light, whatever the title or the town is doing
}
locker.addEventListener('click', (e) => e.stopPropagation());
// test hook: contact sheet of every piece in a slot on one base model
window.__charSheet = (base, slot, view, cols0) => {
  const V = { head: [0, 166, 260, 164, 0.45], face: [0, 160, 175, 160, 0.3], torso: [0, 130, 320, 130, 0.5], legs: [0, 45, 320, 40, 0.5], back: [0, 135, 440, 130, 2.6], full: [0, 125, 640, 115, 0.5], side: [0, 162, 260, 160, 1.45], rear: [0, 160, 270, 158, 2.75] }[view];
  const items = COSMETICS[slot], cw = 240, ch = 300, cols = cols0 || Math.min(8, items.length), out = document.createElement('canvas'); out.width = cw * cols; out.height = ch * Math.ceil(items.length / cols);
  const g = out.getContext('2d'); g.fillStyle = '#3a2430'; g.fillRect(0, 0, out.width, out.height);
  ensureLock(); lockR.setSize(cw, ch, false); const cam = new THREE.PerspectiveCamera(30, cw / ch, 10, 3000); cam.position.set(V[0], V[1], V[2]); cam.lookAt(0, V[3], 0);
  const sc = new THREE.Scene();
  items.forEach((I, i) => {
    const look = Object.assign({}, Meta.look(), base || {}, { [slot]: I.id }), ch3 = compactCharacter(buildCharacter(look)); ch3.rotation.y = V[4]; animateCharacter(ch3, 0, 0, { preview: true }); sc.add(ch3);
    lockR.render(sc, cam); g.drawImage(lockCanvas, (i % cols) * cw, Math.floor(i / cols) * ch, cw, ch); sc.remove(ch3);
    g.fillStyle = '#ffcd5a'; g.font = '16px sans-serif'; g.fillText(I.name, (i % cols) * cw + 6, Math.floor(i / cols) * ch + 18);
  });
  lockR.setSize(LW, LH, false);
  return out.toDataURL('image/jpeg', 0.85);
};
// (NOTES 542) the same little picture as CSS, for a card outside the wardrobe: a piece just found, the recap. '' when it is on no sheet. Nothing is drawn for it: your own gnome was built and drawn in the middle of a fight, most of a second's work
window.__cosAt = (slot, id) => cosSheet.get(slot + ':' + id) || null;
window.__cosBg = (slot, id) => { const S = cosSheet.get(slot + ':' + id); if (!S) return ''; const [url, cols, rows, x, y] = S; return `url(${url}) ${cols > 1 ? (x / (cols - 1) * 100).toFixed(3) : 0}% ${rows > 1 ? (y / (rows - 1) * 100).toFixed(3) : 0}% / ${cols * 100}% ${rows * 100}% no-repeat`; };
// (NOTES 245) a picture of one piece of clothing as it looks on your own gnome, framed on the part of the body it goes on:
// shown in the middle of the screen when you pick the piece up (loot.js)
window.__cosPic = (slot, id) => {
  try {
    const page = { hatcol: 'hatc', hatpat: 'hatc', nose: 'skin', blush: 'skin', tone: 'skin', stache: 'beard', haircol: 'hair' }[slot] || slot, cw = 320, ch = 380; ensureLock(); lockR.setSize(cw, ch, false);
    const look = Object.assign({}, Meta.look(), ['outfit', 'neck', 'waist'].includes(slot) && !['none', 'short'].includes(Meta.look().beard) ? (slot === 'neck' ? { beard: 'none', stache: 'none' } : { beard: 'short' }) : {}, { [slot]: id });
    const sc = new THREE.Scene(), c3 = compactCharacter(buildCharacter(look)), V = LVIEW[page] ? LVIEW[page](c3.userData.rig) : [115, 330, 0.5, 0.03], dist = V[1] * 0.5 / Math.tan(Math.PI / 12); animateCharacter(c3, 0, 0, { preview: true, rest: true }); if (LPOSE[slot]) poseShow(c3, LPOSE[slot], 1, 0, 0); c3.rotation.y = V[2]; sc.add(c3);
    const cam = new THREE.PerspectiveCamera(30, cw / ch, 10, 3000); cam.position.set(0, V[0] + V[3] * dist, dist * Math.sqrt(1 - V[3] * V[3])); cam.lookAt(0, V[0], 0);
    lockR.render(sc, cam); const out = document.createElement('canvas'); out.width = cw; out.height = ch; out.getContext('2d').drawImage(lockCanvas, 0, 0, cw, ch);
    lockR.setSize(LW, LH, false); return out.toDataURL('image/png');
  } catch (e) { return null; }
};
// a sheet of whole looks: [{ label, look, yaw, view }]
window.__lookSheet = (list, cols = 6, cw = 240, ch = 320) => {
  const out = document.createElement('canvas'); out.width = cw * cols; out.height = ch * Math.ceil(list.length / cols);
  const g = out.getContext('2d'); g.fillStyle = (list[0] && list[0].bg) || '#3a2430'; g.fillRect(0, 0, out.width, out.height);
  ensureLock(); lockR.setSize(cw, ch, false); const sc = new THREE.Scene();
  list.forEach((Q, i) => {
    const look = Object.assign({}, Meta.look(), Q.look || {}); look.shape = Object.assign({}, DEFAULT_SHAPE, (Q.look || {}).shape);
    const c3 = compactCharacter(buildCharacter(look)); if (Q.post && window.__proto) window.__proto(c3, Q.post, look); c3.rotation.y = Q.yaw === undefined ? 0.5 : Q.yaw; animateCharacter(c3, Q.t || 0, Q.speed || 0, { preview: !Q.aim }); sc.add(c3);
    const V = Q.view || [0, 125, 700, 112]; const cam = new THREE.PerspectiveCamera(30, cw / ch, 10, 3000); cam.position.set(V[0], V[1], V[2]); cam.lookAt(0, V[3], 0);
    if (Q.lit) { studio.on(Q.yaw === undefined ? 0.35 : Q.yaw); UNI.litTint.value.set(1.05, 0.97, 0.86, 1.1); } lockR.render(sc, cam); if (Q.lit) studio.off(); g.drawImage(lockCanvas, (i % cols) * cw, Math.floor(i / cols) * ch, cw, ch); sc.remove(c3);
    g.fillStyle = '#ffcd5a'; g.font = '15px sans-serif'; g.fillText(Q.label || '', (i % cols) * cw + 6, Math.floor(i / cols) * ch + 18);
  });
  lockR.setSize(LW, LH, false);
  return out.toDataURL('image/jpeg', 0.85);
};
// test hook: pieces as the wardrobe shows them, with its own cameras and poses. list: [{ label, look, page, yaw: turned further by, turn: palms up 0..1, k: closer (under 1), dy, t, walk }]
window.__wardSheet = (list, cols = 4, cw = 400, ch = 400) => {
  const out = document.createElement('canvas'); out.width = cw * cols; out.height = ch * Math.ceil(list.length / cols);
  const g = out.getContext('2d'); g.fillStyle = (list[0] && list[0].bg) || '#6b5a48'; g.fillRect(0, 0, out.width, out.height); ensureLock(); lockR.setSize(cw, ch, false); const sc = new THREE.Scene();
  list.forEach((Q, i) => {
    let look = Object.assign({}, Meta.look(), Q.look || {}); look.shape = Object.assign({}, DEFAULT_SHAPE, (Q.look || {}).shape);
    if (['neck', 'outfit', 'waist', 'legs'].includes(Q.page) && !Q.beard) look = Object.assign({}, look, Q.page === 'neck' ? { beard: 'none' } : { beard: 'short' });
    const c3 = Q.gun && Q.carry ? atEase(look, Q.gun) : compactCharacter(buildCharacter(look, { hands: Q.hands })), R = c3.userData.rig; R.seed = 0; const V = (LVIEW[Q.page] ? LVIEW[Q.page](R) : [115, 300, 0.5, 0.03]).slice(); animateCharacter(c3, Q.t || 0, Q.walk || 0, { preview: true, rest: true });
    if (Q.gun) { if (!Q.carry) holdMine(c3, Q.gun); poseHeld(c3, 0, 0, !!Q.carry); } else if (LPOSE[Q.page]) poseShow(c3, LPOSE[Q.page], 1, Q.t || 0, Q.turn || 0); c3.rotation.y = V[2] + (Q.yaw || 0); sc.add(c3);
    const dist = V[1] * (Q.k || 1) * 0.5 / Math.tan(Math.PI / 12), lift = (Q.up === undefined ? V[3] : Q.up) * dist, y = V[0] + (Q.dy || 0), cam = new THREE.PerspectiveCamera(30, cw / ch, 10, 3000); const sx = (Q.dx || 0) + 0.62 * ((V[4] || 0) * Math.cos(c3.rotation.y) + (V[5] || 0) * Math.sin(c3.rotation.y)); cam.position.set(sx, y + lift, Math.sqrt(dist * dist - lift * lift)); cam.lookAt(sx, y, 0);
    studio.on(0.35); UNI.litTint.value.set(1.05, 0.97, 0.86, 1.1); lockR.render(sc, cam); studio.off(); g.drawImage(lockCanvas, (i % cols) * cw, Math.floor(i / cols) * ch, cw, ch); sc.remove(c3);
    g.fillStyle = '#ffcd5a'; g.font = '15px sans-serif'; g.fillText(Q.label || '', (i % cols) * cw + 6, Math.floor(i / cols) * ch + 18);
  });
  lockR.setSize(LW, LH, false); return out.toDataURL('image/jpeg', 0.9);
};
// test hook: heads framed the way the NOSE AND BEARD page frames them. list: [{ label, look, yaw, dist, dy }]
window.__buildChar = buildCharacter; window.__COS = () => COSMETICS;
window.__faceSheet = (list, cols = 6, cw = 260, ch = 260) => {
  const out = document.createElement('canvas'); out.width = cw * cols; out.height = ch * Math.ceil(list.length / cols);
  const g = out.getContext('2d'); g.fillStyle = '#3a2430'; g.fillRect(0, 0, out.width, out.height);
  ensureLock(); lockR.setSize(cw, ch, false); const sc = new THREE.Scene();
  list.forEach((Q, i) => {
    const look = Object.assign({}, Meta.look(), Q.look || {}); look.shape = Object.assign({}, DEFAULT_SHAPE, (Q.look || {}).shape);
    const c3 = compactCharacter(buildCharacter(look)); c3.rotation.y = Q.yaw || 0; animateCharacter(c3, 0, 0, { preview: true }); if (Q.noArms) { const R = c3.userData.rig; R.armL.visible = R.armR.visible = false; if (R.gun) R.gun.visible = false; } sc.add(c3);
    const hy = (c3.userData.rig.headY || 130) + 6 + (Q.dy || 0), cam = new THREE.PerspectiveCamera(30, cw / ch, 10, 3000); cam.position.set(Q.dx || 0, hy + (Q.up || 0), Q.dist || 300); cam.lookAt(Q.dx || 0, hy, 0);
    lockR.render(sc, cam); g.drawImage(lockCanvas, (i % cols) * cw, Math.floor(i / cols) * ch, cw, ch); sc.remove(c3);
    g.fillStyle = '#ffcd5a'; g.font = '15px sans-serif'; g.fillText(Q.label || '', (i % cols) * cw + 6, Math.floor(i / cols) * ch + 18);
  });
  lockR.setSize(LW, LH, false);
  return out.toDataURL('image/jpeg', 0.85);
};
// test hook: where sculpted shapes stand. prefix: the start of the shape key ('banner', 'tree'). -> [{ key, chunk, p: [x, y, z] }]
window.__shapeSpots = (prefix) => {
  const out = [], G = game.world.constructor.PRIM_GEOS;
  for (const [key, list] of game.world.inst) { const [id, , ch] = key.split('|').map(Number), sk = G[id].userData.shape; if (!sk || !sk.startsWith(prefix)) continue; for (const it of list) { const v = new THREE.Vector3().setFromMatrixPosition(it.m); out.push({ key: sk, chunk: ch, p: [Math.round(v.x), Math.round(v.y), Math.round(v.z)] }); } }
  return out;
};
// test hook: views of the world. list: [{ chunk, at: [x, y, z], look: [x, y, z], fov, label }] (three.js coordinates)
window.__worldSheet = (list, cols = 2, cw = 640, ch = 400) => {
  const out = document.createElement('canvas'); out.width = cw * cols; out.height = ch * Math.ceil(list.length / cols);
  const g = out.getContext('2d'); ensureLock(); lockR.setSize(cw, ch, false);
  list.forEach((Q, i) => {
    if (Q.chunk !== undefined && game.world.showChunk) game.world.showChunk(Q.chunk);
    const cam = new THREE.PerspectiveCamera(Q.fov || 50, cw / ch, 5, 40000); cam.position.set(...Q.at); cam.lookAt(...Q.look);
    lockR.render(game.scene, cam); g.drawImage(lockCanvas, (i % cols) * cw, Math.floor(i / cols) * ch, cw, ch);
    g.fillStyle = '#ffcd5a'; g.font = '15px sans-serif'; g.fillText(Q.label || '', (i % cols) * cw + 6, Math.floor(i / cols) * ch + 18);
  });
  lockR.setSize(LW, LH, false);
  return out.toDataURL('image/jpeg', 0.86);
};
// test hook: neutral studio light for the sheets: the sun over the camera's left shoulder, no room tint, no lamps. on(yaw) / off()
const studio = { kept: null, on(yaw = 0) { if (!this.kept) this.kept = { s: UNI.sunDir.value.clone(), g: UNI.grade.value.clone(), l: UNI.lx.value.clone(), a: UNI.litTint.value.clone(), b: UNI.shadowTint.value.clone(), t: UNI.spriteTint.value.clone(), f: UNI.fogParams.value.clone(), c: UNI.fogColor.value.clone() };
    UNI.sunDir.value.set(Math.sin(yaw - 0.75), 0.95, Math.cos(yaw - 0.75)).normalize(); UNI.grade.value.w = 0; UNI.lx.value.set(0, 0, 1, 0); UNI.litTint.value.set(1, 0.98, 0.94, 1.07); UNI.shadowTint.value.set(0.56, 0.6, 0.76, 0.86); UNI.spriteTint.value.setRGB(1, 1, 1); UNI.fogParams.value.set(1e9, 0, 0, 0); UNI.fogColor.value.setHex(0x3e7a78); },
  off() { const K = this.kept; if (!K) return; UNI.sunDir.value.copy(K.s); UNI.grade.value.copy(K.g); UNI.lx.value.copy(K.l); UNI.litTint.value.copy(K.a); UNI.shadowTint.value.copy(K.b); UNI.spriteTint.value.copy(K.t); UNI.fogParams.value.copy(K.f); UNI.fogColor.value.copy(K.c); this.kept = null; } };
window.__studio = studio; window.__loadBoss = loadBlightBoss; window.__loadFolk = loadFolk; if (TEST) import('./map_descent.js').then((m) => { window.__ARENAS = m.ARENAS; });
// test hook: creatures and bosses as the game draws them, on their own (the gallery, NOTES 364). list: [{ name, yaw, pitch, strain, scale, zoom, walk, windup, lunge, far, label }]
window.__bodySheet = (list, cols = 4, cw = 420, ch = 420, bg = 0x6a665c) => {
  const out = document.createElement('canvas'); out.width = cw * cols; out.height = ch * Math.ceil(list.length / cols);
  const g = out.getContext('2d'); ensureLock(); lockR.setPixelRatio(1); lockR.setSize(cw, ch, false);
  const sc = new THREE.Scene(); bodies3dInit(sc); const nil = new Proxy(function () {}, { get: (t, k) => (k === Symbol.toPrimitive ? () => 0 : nil), apply: () => nil });
  list.forEach((Q, i) => {
    const P = new Body3D(Q.name, Q.scale || 1, [1, 1, 1], [1, 1, 1], 0); if (P.setStrain) P.setStrain(Q.strain || 0); P.yaw3 = 0; P.seed = 0.3; P.amp = 1; P.walk = Q.phase || 0;
    if (Q.act && P.actor) P.actor.set({ n: Q.act[0], t: Q.act[1] }); const S = { vel: new THREE.Vector3(0, 0, Q.walk ? 200 : 0), grounded: true, faceToward: new THREE.Vector3(0, 0, 1e4), windup: Q.windup || 0, speedRef: 200 }, feet = new THREE.Vector3(0, 0, 0);
    for (let k = 0; k < (Q.ticks || 24); k++) P.tick(1 / 60, feet, S); P.yaw3 = 0; if (Q.hand) P.hand = Q.hand; if (Q.lunge) P.lunge = Q.lunge; if (Q.wound !== undefined) P.windup = Q.wound; if (Q.hurt) P.hurtT = Q.hurt; if (Q.phase !== undefined) P.walk = Q.phase; if (Q.dead) { P.dying = true; P.deathT = Q.dead; P.fall = Q.fall || 1; P.hurtT = 0; }
    P.visible = true; bodies3dBegin(null); try { P.draw(nil, nil, nil, false); } catch (e) { console.error('bodySheet', e.stack); } bodies3dEnd();
    const H = (P.heightCm || 200) * (Q.hk || 1), yaw = Q.yaw || 0, pitch = Q.pitch === undefined ? 0.12 : Q.pitch, r = H * 0.62 * (Q.zoom || 1), d = Q.far ? 1e4 : r / Math.tan((30 * Math.PI) / 360) * 1.08;
    const ly = H * (Q.ly === undefined ? 0.5 : Q.ly), cam = new THREE.PerspectiveCamera(30, cw / ch, 5, 60000);
    cam.position.set(Math.sin(yaw) * Math.cos(pitch) * d, ly + Math.sin(pitch) * d, Math.cos(yaw) * Math.cos(pitch) * d); cam.lookAt(0, ly, 0);
    studio.on(yaw); lockR.setClearColor(bg, 1); lockR.render(sc, cam); g.drawImage(lockCanvas, (i % cols) * cw, Math.floor(i / cols) * ch, cw, ch);
    g.fillStyle = '#ffe9a0'; g.font = '14px sans-serif'; g.fillText(Q.label || Q.name, (i % cols) * cw + 5, Math.floor(i / cols) * ch + 16);
  });
  studio.off(); lockR.setSize(LW, LH, false); bodies3dInit(game.scene);
  return out.toDataURL('image/jpeg', 0.9);
};
// test hook: sculpted props on their own, as the world draws them. list: [{ shape: [key, build], yaw, pitch, label, zoom }]
// (props from village_props.js / village_shapes.js are on window.__vprops / window.__vshapes in test builds)
window.__shapeSheet = (list, cols = 4, cw = 360, ch = 300) => {
  const out = document.createElement('canvas'); out.width = cw * cols; out.height = ch * Math.ceil(list.length / cols);
  const g = out.getContext('2d'); g.fillStyle = '#6a7a5a'; g.fillRect(0, 0, out.width, out.height);
  ensureLock(); lockR.setSize(cw, ch, false);
  list.forEach((Q, i) => {
    const sc = new THREE.Scene(), id = shapeId(Q.shape[0], Q.shape[1]), geo = World.PRIM_GEOS[id], U = geo.userData, m = new THREE.Mesh(geo, toonMaterial({ vcol: true, double: true, leaf: !!U.leaf, ...geoLook(geo) }));
    sc.add(m); if (Q.lit) sc.add(new THREE.Mesh(World.PRIM_GEOS[shapeId(Q.lit[0], Q.lit[1])], new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }))); geo.computeBoundingBox(); const b = geo.boundingBox, c = b.getCenter(new THREE.Vector3()), r = b.getSize(new THREE.Vector3()).length() * 0.5 * (Q.zoom || 1);
    const yaw = Q.yaw === undefined ? 0.7 : Q.yaw, pitch = Q.pitch === undefined ? 0.35 : Q.pitch, d = r / Math.tan((28 * Math.PI) / 360) * 1.05;
    const cam = new THREE.PerspectiveCamera(28, cw / ch, 1, Math.max(20000, d * 3)); cam.position.set(c.x + Math.cos(yaw) * Math.cos(pitch) * d, c.y + Math.sin(pitch) * d, c.z + Math.sin(yaw) * Math.cos(pitch) * d); cam.lookAt(c);
    lockR.setClearColor(0x6a7a5a, 1); lockR.render(sc, cam); g.drawImage(lockCanvas, (i % cols) * cw, Math.floor(i / cols) * ch, cw, ch);
    g.fillStyle = '#fff2c0'; g.font = '14px sans-serif'; g.fillText(Q.label || Q.shape[0], (i % cols) * cw + 5, Math.floor(i / cols) * ch + 16);
  });
  lockR.setSize(LW, LH, false);
  return out.toDataURL('image/jpeg', 0.9);
};
if (TEST) import('./render.js').then((m) => { window.__UNI = m.UNI || m.G; }), import('./world.js').then((m) => { window.__world = m; }), import('./props_wing.js').then((m) => { window.__wingProps = m; }), import('./dest.js').then((m) => { window.__AIR = m.AIR; }), import('./spells.js').then((m) => { window.__classSpells = m.CLASS_SPELLS; });   // (NOTES 525) stills want the stain as it is after a while, not as it is on the first picture
if (TEST) import('./props_emblem.js').then((m) => { window.__emprops = m; });
if (TEST) window.__lookOf = (n) => { const g = World.PRIM_GEOS.find((q) => q.userData.shape === n); return g ? geoLook(g) : {}; };
if (TEST) { import('./guard.js').then((m) => { window.__soft = (n) => m.softShape({ userData: { shape: n } }); }); import('./props_castle.js').then((m) => { window.__cprops = m; }); import('./props_reed.js').then((m) => { window.__rprops = m; }); import('./props_knot.js').then((m) => { window.__knprops = m; }); import('./props_malt.js').then((m) => { window.__maltprops = m; }); import('./props_gaffer.js').then((m) => { window.__gaprops = m; }); import('./props_engine.js').then((m) => { window.__enprops = m; }); import('./props_paint.js').then((m) => { window.__paprops = m; }); import('./props_smith.js').then((m) => { window.__smprops = m; }); import('./props_cinder.js').then((m) => { window.__cinprops = m; }); import('./props_brew.js').then((m) => { window.__brewprops = m; }); import('./props_bough.js').then((m) => { window.__bprops = m; }); import('./props_oak.js').then((m) => { window.__oprops = m; }); import('./props_crown.js').then((m) => { window.__crprops = m; }); import('./props_train.js').then((m) => { window.__trprops = m; }); import('./props_raider.js').then((m) => { window.__zprops = m; }); import('./props_lost.js').then((m) => { window.__lprops = m; }); import('./props_station.js').then((m) => { window.__stprops = m; }); import('./props_lamp.js').then((m) => { window.__lampprops = m; }); import('./props_ward.js').then((m) => { window.__wdprops = m; }); import('./terrakit.js').then((m) => { window.__tkprops = m; }); import('./props_keep.js').then((m) => { window.__kprops = m; }); import('./props_wild.js').then((m) => { window.__wwprops = m; }); window.__shapeTris = (q) => { const g = World.PRIM_GEOS[shapeId(q[0], q[1])]; return g.index.count / 3; }; import('./levels.js').then((m) => { window.__levels = m.levels; });  import('./props_boot.js').then((m) => { window.__btprops = m; }); import('./props_round.js').then((m) => { window.__rdprops = m; }); import('./props_hive.js').then((m) => { window.__hvprops = m; }); }
if (TEST) { import('./props_graft.js').then((m) => { window.__gfprops = m; }); import('./props_yard.js').then((m) => { window.__yardprops = m; }); import('./village_props.js').then((m) => { window.__vprops = m; }); import('./village_shapes.js').then((m) => { window.__vshapes = m; }); }
if (TEST) { import('./dest_props.js').then((m) => { window.__dprops = m; }); import('./dest_props_wood.js').then((m) => { window.__wprops = m; }); import('./station_shapes.js').then((m) => { window.__sprops = m; }); import('./dest_props_works.js').then((m) => { window.__wkprops = m; }); import('./dest_props_town.js').then((m) => { window.__tcprops = m; }); import('./dest_props_abbey.js').then((m) => { window.__abprops = m; }); import('./dest_props_mill.js').then((m) => { window.__mbprops = m; }); import('./dest_props_hold.js').then((m) => { window.__hdprops = m; }); import('./dest_props_garden.js').then((m) => { window.__wgprops = m; }); import('./dest_props_inn.js').then((m) => { window.__inprops = m; }); import('./props_jaw.js').then((m) => { window.__jawprops = m; }); import('./props_shaft.js').then((m) => { window.__sfprops = m; }); import('./props_deep.js').then((m) => { window.__dpprops = m; }); import('./props_glim.js').then((m) => { window.__gmprops = m; }); import('./props_kings.js').then((m) => { window.__kgprops = m; }); import('./props_tomb.js').then((m) => { window.__tmprops = m; }); import('./props_cistern.js').then((m) => { window.__ctprops = m; }); import('./props_wing.js').then((m) => { window.__wingprops = m; }); import('./props_whole.js').then((m) => { window.__whprops = m; }); import('./props_hoard.js').then((m) => { window.__hoprops = m; }); import('./props_dragon.js').then((m) => { window.__drprops = m; }); import('./props_ribs.js').then((m) => { window.__rbprops = m; }); import('./props_heart.js').then((m) => { window.__htprops = m; }); import('./jawshape.js').then((m) => { window.__jawshape = m; }); import('./props_vale.js').then((m) => { window.__valeprops = m; }); import('./props_home.js').then((m) => { window.__homeprops = m; }); import('./props_ward.js').then((m) => { window.__wdprops = m; }); import('./props_keep.js').then((m) => { window.__kpprops = m; }); import('./propkit.js').then((m) => { window.__propkit = m; }); import('./props_castle.js').then((m) => { window.__csprops = m; }); import('./village_shapes.js').then((m) => { window.__vshapes = m; }); }
// test hook: a sheet of guns as the workbench shows them, with parts fitted. list: [{ def, cores, yaw, pitch, label }]
window.__gunSheet = (list, cols = 6, cw = 320, ch = 210) => {
  const out = document.createElement('canvas'); out.width = cw * cols; out.height = ch * Math.ceil(list.length / cols);
  const g = out.getContext('2d'); g.fillStyle = '#5a4a52'; g.fillRect(0, 0, out.width, out.height);
  ensureLock(); lockR.setSize(cw, ch, false); const sc = new THREE.Scene();
  list.forEach((Q, i) => {
    const m = game.vm.constructor.displayModel(game, Q.def, Q.tier || 0, Q.cores || [], false, true), piv = new THREE.Group(); piv.add(m); sc.add(piv);
    const b = new THREE.Box3().setFromObject(m); if (Q.rear) { b.min.z = b.max.z - (b.max.z - b.min.z) * Q.rear; }   // rear: frame only the back fraction of the gun (stock and grip)
    const c = b.getCenter(new THREE.Vector3()); m.position.sub(c); piv.rotation.set(Q.pitch || 0, Q.yaw === undefined ? -Math.PI / 2 : Q.yaw, 0);
    const s = b.getSize(new THREE.Vector3()), r = Math.max(s.z, s.y * (cw / ch), s.x) * 0.56 + 1.5, cam = new THREE.OrthographicCamera(-r, r, r * ch / cw, -r * ch / cw, -500, 500); cam.position.set(0, 0, 100); cam.lookAt(0, 0, 0);
    lockR.render(sc, cam); g.drawImage(lockCanvas, (i % cols) * cw, Math.floor(i / cols) * ch, cw, ch); sc.remove(piv);
    g.fillStyle = '#ffcd5a'; g.font = '14px sans-serif'; g.fillText(Q.label || game.data.weapons[Q.def].name, (i % cols) * cw + 5, Math.floor(i / cols) * ch + 15);
  });
  lockR.setSize(LW, LH, false);
  return out.toDataURL('image/jpeg', 0.88);
};
// test hook: pieces of a gun model that touch nothing else (floating). Builds the model, reads every mesh as an oriented
// box (from its geometry's bounds), joins any two whose boxes meet (with a small tolerance), and reports every mesh that
// is not joined to the biggest group. [{ name, at: [x, y, z] in gun units, size, color }]
window.__THREE = THREE;
// test hook: things set against a sculpted stock or grip that do not touch its real surface (or are sunk out of sight in it).
// For each sculpted piece, the widest it reaches either side at each (x, z), from its own vertices; every other piece within
// its length and height whose inner face sits more than `gap` off that (over its whole footprint) is reported.
window.__sculptGapScan = (def, tier = 0, gap = 0.25) => {
  const VM = game.vm.constructor, vm = new VM(game); vm.weaponDef = def; vm.weaponTier = tier; vm.coresOverride = []; vm.noMerge = true; vm.build();
  const G = vm.gun; G.updateWorldMatrix(true, true); const inv = new THREE.Matrix4().copy(G.matrixWorld).invert(), v = new THREE.Vector3(), M = new THREE.Matrix4(), out = [];
  const shown = (o) => { for (let p = o; p && p !== G.parent; p = p.parent) if (!p.visible) return false; return true; };
  const meshes = vm.parts.slice(0, vm.gunPartCount).filter((o) => o.isMesh && shown(o) && o.geometry);
  const toGun = (o, x, y, z) => { M.multiplyMatrices(inv, o.matrixWorld); v.set(x, y, z).applyMatrix4(M); return [-v.z, v.x, v.y]; };
  // every plain piece's box in gun units, to tell what is held on by something other than the sculpted piece
  const boxOf = (O) => { if (!O.geometry.boundingBox) O.geometry.computeBoundingBox(); const bb = O.geometry.boundingBox, c = []; for (let i = 0; i < 8; i++) c.push(toGun(O, i & 1 ? bb.max.x : bb.min.x, i & 2 ? bb.max.y : bb.min.y, i & 4 ? bb.max.z : bb.min.z)); return [0, 1, 2].map((k) => [Math.min(...c.map((q) => q[k])), Math.max(...c.map((q) => q[k]))]); };
  const plain = meshes.filter((o) => !o.geometry.userData.sculpt), boxes = new Map(plain.map((o) => [o, boxOf(o)]));
  const touchesOther = (O) => { const a = boxes.get(O); for (const [P, b] of boxes) { if (P === O) continue; if ([0, 1, 2].every((k) => a[k][0] <= b[k][1] + 0.08 && b[k][0] <= a[k][1] + 0.08)) return true; } return false; };
  for (const S of meshes.filter((o) => /^(stk|grip)/.test(o.geometry.userData.sculpt || ''))) {
    const P = S.geometry.attributes.position, bins = new Map(), B = 0.6; let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
    for (let i = 0; i < P.count; i++) { const [x, y, z] = toGun(S, P.getX(i), P.getY(i), P.getZ(i)); x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z);
      const k = Math.round(x / B) + ',' + Math.round(z / B), e = bins.get(k) || [0, 0]; if (y > 0) e[0] = Math.max(e[0], y); else e[1] = Math.max(e[1], -y); bins.set(k, e); }
    for (const O of meshes) {
      if (O === S || O.geometry.userData.sculpt) continue;
      if (!O.geometry.boundingBox) O.geometry.computeBoundingBox(); const bb = O.geometry.boundingBox, c = [];
      for (let i = 0; i < 8; i++) c.push(toGun(O, i & 1 ? bb.max.x : bb.min.x, i & 2 ? bb.max.y : bb.min.y, i & 4 ? bb.max.z : bb.min.z));
      const ax = Math.min(...c.map((q) => q[0])), bx = Math.max(...c.map((q) => q[0])), ay = Math.min(...c.map((q) => q[1])), by = Math.max(...c.map((q) => q[1])), az = Math.min(...c.map((q) => q[2])), bz = Math.max(...c.map((q) => q[2]));
      if (bx < x0 || ax > x1 || bz < z0 || az > z1 || (ay < 0.2 && by > -0.2)) continue;   // not alongside it, or through the middle of it
      const side = ay > 0 ? 0 : 1, inner = side === 0 ? ay : -by, outer = side === 0 ? by : -ay; let best = 1e9, reach = 0;
      for (let x = Math.max(ax, x0); x <= Math.min(bx, x1) + 1e-6; x += B / 2) for (let z = Math.max(az, z0); z <= Math.min(bz, z1) + 1e-6; z += B / 2) { const e = bins.get(Math.round(x / B) + ',' + Math.round(z / B)); if (!e) continue; reach = Math.max(reach, e[side]); best = Math.min(best, inner - e[side]); }
      if (best === 1e9) continue;
      if (best > gap && !touchesOther(O)) out.push({ what: 'floats ' + best.toFixed(2), on: S.geometry.userData.sculpt.slice(0, 4), at: [((ax + bx) / 2).toFixed(1), ((ay + by) / 2).toFixed(1), ((az + bz) / 2).toFixed(1)], size: [(bx - ax).toFixed(1), (by - ay).toFixed(1), (bz - az).toFixed(1)] });
      else if (outer < reach - 0.05 && bx - ax < 30) out.push({ what: 'sunk', on: S.geometry.userData.sculpt.slice(0, 4), at: [((ax + bx) / 2).toFixed(1), ((ay + by) / 2).toFixed(1), ((az + bz) / 2).toFixed(1)] });
    }
  }
  return out;
};
window.__floatScan = (def, tier = 0, tol = 0.35) => {
  const VM = game.vm.constructor, vm = new VM(game); vm.weaponDef = def; vm.weaponTier = tier; vm.coresOverride = []; vm.noMerge = true; vm.build();
  const g = vm.gun; g.updateWorldMatrix(true, true);
  const shown = (o) => { for (let p = o; p && p !== g.parent; p = p.parent) if (!p.visible) return false; return true; };
  const ms = vm.parts.slice(0, vm.gunPartCount).filter((o) => o.isMesh && shown(o) && o.geometry);
  const inv = new THREE.Matrix4().copy(g.matrixWorld).invert(), sc = new THREE.Vector3().setFromMatrixColumn(g.matrixWorld, 0).length();
  const box = ms.map((m) => {
    if (!m.geometry.boundingBox) m.geometry.computeBoundingBox(); const bb = m.geometry.boundingBox, M = new THREE.Matrix4().multiplyMatrices(inv, m.matrixWorld);
    const c = bb.getCenter(new THREE.Vector3()).applyMatrix4(M), ax = [], h = [], half = bb.getSize(new THREE.Vector3()).multiplyScalar(0.5);
    for (let k = 0; k < 3; k++) { const v = new THREE.Vector3().setFromMatrixColumn(M, k); const L = v.length(); ax.push(L > 1e-9 ? v.divideScalar(L) : new THREE.Vector3(k === 0, k === 1, k === 2)); h.push([half.x, half.y, half.z][k] * L + tol); }
    return { c, ax, h };
  });
  const sep = (A, Bx) => {   // separating axis test for two oriented boxes
    const T = Bx.c.clone().sub(A.c), axes = [...A.ax, ...Bx.ax]; for (const a of A.ax) for (const b of Bx.ax) { const x = a.clone().cross(b); if (x.lengthSq() > 1e-8) axes.push(x.normalize()); }
    for (const L of axes) { let ra = 0, rb = 0; for (let k = 0; k < 3; k++) { ra += A.h[k] * Math.abs(A.ax[k].dot(L)); rb += Bx.h[k] * Math.abs(Bx.ax[k].dot(L)); } if (Math.abs(T.dot(L)) > ra + rb) return true; }
    return false;
  };
  const par = ms.map((_, i) => i), find = (i) => (par[i] === i ? i : (par[i] = find(par[i])));
  for (let i = 0; i < ms.length; i++) for (let j = i + 1; j < ms.length; j++) if (find(i) !== find(j) && !sep(box[i], box[j])) par[find(i)] = find(j);
  const cnt = {}; for (let i = 0; i < ms.length; i++) { const r = find(i); cnt[r] = (cnt[r] || 0) + 1; }
  const main = +Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a])[0];
  const out = []; for (let i = 0; i < ms.length; i++) if (find(i) !== main) { const b = box[i], c = b.c; out.push({ at: [+(-c.z / sc * sc).toFixed(1), +c.x.toFixed(1), +c.y.toFixed(1)], size: b.h.map((v) => +(v - tol).toFixed(1)), color: '#' + (ms[i].material.uniforms && ms[i].material.uniforms.uColor ? ms[i].material.uniforms.uColor.value.getHexString() : '?'), geo: ms[i].geometry.type.replace('Geometry', '') }); }
  vm.clear && vm.clear();
  return out;
};
window.__build = buildCharacter; window.__THREE = THREE;
window.__locker = () => { locker.style.display = 'block'; renderLocker(); };

// ---- lobby: every run starts here. Character, loadout, map, and inviting friends by lobby code.
const lobby = document.getElementById('lobby');
let partyOpen = false, lobbyBusy = false, lobbyMsg = '', lobbyTimer = 0, lobbySig = '', gateStep = 'run', gSheet = -1;
const esc2 = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
function myName() { let v = 'Player'; try { v = localStorage.getItem('dmh-name') || 'Player'; } catch (e) { /* private mode */ } return v; }
function openLobby() { title.style.display = 'none'; lobby.style.display = 'block'; lobbyMsg = ''; renderLobby(); }
const lobbyInfo = {};   // why a locked choice is locked, shown on the line under its group after you click it
function closeLobby() { lobby.style.display = 'none'; if (vmode === 'gate') { vmode = ''; panelOut(); } else { if (Net.active) Net.leave(); title.style.display = 'flex'; progBadge(); } }
function renderLobby() {
  if (lobby.style.display !== 'block') return;
  lobbyTheme(); lobby.classList.add('uk-cab');   // the earthy kit (lobby_theme.js, NOTES 121)
  const nmEl = lobby.querySelector('#lname'), cdEl = lobby.querySelector('#lcode'), focus = document.activeElement && document.activeElement.id;
  const nameV = nmEl ? nmEl.value : myName(), codeV = cdEl ? cdEl.value : '';
  const L = Meta.look(), client = Net.role === 'client', hosting = Net.role === 'host';
  // ---- the lobby: who is playing on the left, the run on the right, one line of detail per choice, and the
  // summary and START pinned to the bottom. Options are chips; only the chosen one is described.
  const chip = (attr, sel, locked, name, sub, extra = '') => `<div class="lbpick chip ${sel ? 'sel' : ''} ${locked ? 'locked' : ''}" ${attr} ${extra}><b>${name}</b>${sub ? `<span>${sub}</span>` : ''}</div>`;
  const group = (label, body, detail, note = '') => `<div class="lbg"><div class="lbgl">${label}${note ? `<i>${note}</i>` : ''}</div><div class="lbgc"><div class="chips">${body}</div>${detail ? `<div class="lbdesc">${detail}</div>` : ''}</div></div>`;
  const partyBtn = () => { const n = Net.active ? Net.lobbyList().length : 0; return `<button id="lbparty" class="lbstart alt ${partyOpen ? 'on' : ''}">${n > 1 ? `Party of ${n}` : hosting ? `Lobby ${esc2(Net.code)}` : 'Play with friends'}</button>`; };
  const info = (k) => (lobbyInfo[k] ? `<span class="warn">${esc2(lobbyInfo[k])}</span>` : '');
  let h = `${ukCorners()}<div class="lbh"><div class="uk-sign">${ukIvy('l')}<span class="uk-nail"></span><div><h1>${client ? 'Get ready' : 'Your loadout'}</h1>${client ? '' : `<small>For level ${Meta.levelPick()}, ${esc2(levelOf(Meta.levelPick()).name)}</small>`}</div><span class="uk-nail"></span>${ukIvy('r')}</div><div class="grow"></div><span class="lbrank">Mastery level ${Meta.masteryLevel()}</span><button id="lbback">Back to the village</button></div><div class="lbwrap"><aside class="${partyOpen ? 'open' : ''}">`;
  // party
  h += '<section><button id="lbpx" class="alt">Close</button><h3>Party</h3><canvas id="lbline" width="536" height="400"></canvas>';
  const list = Net.active ? Net.lobbyList() : [{ name: nameV, host: true, me: true }];
  for (const p of list) h += `<div class="lbrow ${p.me ? 'me' : ''}"><b>${esc2(p.name)}</b><span>${p.host ? 'Host' : p.rdy ? '<em class="rdy">Ready</em>' : Net.active ? '<em class="nrdy">Choosing</em>' : ''}${p.me ? (p.host ? ' - you' : ' - you') : ''}</span></div>`;
  if (!Net.active) {
    h += `<label class="lbl">Your name <input id="lname" maxlength="16" value="${esc2(nameV)}"></label>`;
    if (Net.lobby) h += `<button id="lbinvite" class="wide">Invite friends</button><div class="lbor">or join a friend</div><div class="lbjoin"><input id="lcode" maxlength="8" placeholder="Code" autocapitalize="characters" autocomplete="off" value="${esc2(codeV)}"><button id="lbjoin" class="alt">Join</button></div>`;
    else h += `<p class="dim">${Net.tried ? 'You can’t play with friends in this view.' : 'Connecting...'}</p>`;
  } else if (hosting) h += `<div class="lbcode"><span>Lobby code</span><b>${esc2(Net.code)}</b></div><p class="dim">Friends can press Play, type this code and press Join.</p><button id="lbleave" class="wide alt">Close lobby</button>`;
  else h += `<div class="lbcode"><span>Lobby code</span><b>${esc2(Net.code)}</b></div><button id="lbleave" class="wide alt">Leave lobby</button>`;
  h += `<p class="msg">${esc2(lobbyMsg)}</p></section>`;
  h += '</aside><main>';
  const Kr = client ? null : Meta.contractRules(), Kc = client ? null : Meta.contract(), daily = !!Kr, dsc0 = Math.max(0, MAPS.findIndex((M) => M.mode === 'descent'));   // a contract sets the run
  const hm = client ? Net.hostMap() : -1, curMap = client ? (MAPS[hm] ? hm : game.mapId) : Kr ? (Kr.mode === 'descent' ? dsc0 : Kr.map) : (MAPS[Meta.map()] ? Meta.map() : Math.max(0, MAPS.findIndex((M) => M.mode === 'descent')));
  const curDf = client ? difficulty() : Kr ? Kr.diff : Meta.difficulty(), ups = game ? game.data.upgrades : [];
  // ---- two steps. The host (or a solo player) sets the run first, then everyone does their loadout; guests only ever
  // see the loadout, with the host's choices shown, and say when they are ready. The host goes down when all are.
  const step = client ? 'loadout' : gateStep;
  if (hosting) Net.setRunInfo({ map: curMap, df: curDf, ct: Kc ? Kc.title : '' });
  const HI = client ? Net.hostRunInfo() : null;
  if (step === 'run' && LEVELS) {
    // ---- the levels (levels.js): down the valley a region at a time; each opens when the one before it is cleared
    const done = Meta.levelsCleared(), pick = Meta.levelPick(), L = levels(), cur = (fetchAhead(levelOf(pick).key), levelOf(pick)), opens = Object.keys(UNLOCK_AT).filter((k) => UNLOCK_AT[k] === cur.n), opensCls = Meta.classesAt(cur.n);
    // the picked level, large, then a postcard for every level down the valley (photos: public/ui/levels/<key>.webp)
    const lvPic = (v) => `ui/levels/${v.key}.webp`;
    h += `<section class="lvfeat"><div class="ph" style="background:center/cover no-repeat url(${lvPic(cur)})"><img src="ui/places/${cur.key}.webp" alt=""></div><div class="lvinfo"><div class="rg">Chapter ${cur.region + 1}: ${esc2(REGIONS[cur.region].name)}</div><h2>${esc2(cur.name)}</h2>`;
    h += `<div class="tags"><i>Level ${cur.n}</i><i>Power ${cur.power}</i>${cur.boss ? '<i class="boss">Boss</i>' : ''}${cur.behemoth ? '<i class="boss">Behemoth</i>' : ''}${cur.last ? '<i class="boss">Last Stand</i>' : ''}${cur.rank ? `<i class="${Meta.rankOk(cur) ? 'done' : 'boss'}">Mastery ${cur.rank}</i>` : ''}${cur.n <= done ? '<i class="done">Cleared</i>' : ''}</div>`;
    const shut = !Meta.rankOk(cur); if (shut) h += `<p class="lvrank"><b>You need mastery level ${cur.rank} for this level.</b> You have ${Meta.masteryLevel()}. Every gun you get to level 30 gives you one mastery level.</p>`;   // (NOTES 569, 585) first, so that it is seen without scrolling
    h += `<p>${esc2(LEVEL_LINE[cur.key] || '')}</p>`;
    { const Ru = !shut && ruleOf(cur.key); if (Ru) h += `<p class="rnote"><b>${esc2(Ru.name)}.</b> ${esc2(Ru.line)}${Ru.goal ? ` <b>Goal:</b> ${esc2(Ru.goal[1].charAt(0).toLowerCase() + Ru.goal[1].slice(1))}.` : ''}</p>`; }   // (NOTES 377)
    if (cur.last) { const kind = lsKind(), b = Meta.stat(kind === 'group' ? 'lastStandGroupK' : 'lastStandK') || 0; h += `<div class="lsb"><div class="lstabs"><button class="${kind === 'solo' ? 'on' : ''}" data-lskind="solo">Solo</button><button class="${kind === 'group' ? 'on' : ''}" data-lskind="group">Group</button></div><h5 class="lshead"><span>Kills</span><span>Time</span></h5><ol id="lsbl">${lsRows(lbCached(kind) || undefined)}</ol><span class="lbendtxt">${b ? `Your best ${kind === 'group' ? 'in a group' : 'alone'}: ${b.toLocaleString()} kills.` : `You haven’t played it ${kind === 'group' ? 'in a group' : 'alone'} yet.`} Last 5 minutes to clear it.</span></div>`; }   // (NOTES 353, 356)
    if (endlessOk(cur)) h += `<div class="lbend"><button class="lbendless${endlessOn ? ' on' : ''}" data-endless>${endlessOn ? 'Endless: on' : 'Endless: off'}</button><span class="lbendtxt">Enemies never stop coming and keep getting stronger. You can leave at any time.</span></div>`;   // (NOTES 270)
    h += '</div>';   // the give cards sit under this, beside the picture on a wide screen (NOTES 143)
    // what the level gives (NOTES 142): what its first clear unlocks, what only drops here, and what every run here pays
    { const cleared = cur.n <= done, AG = ACHIEVEMENTS.find((A) => A.lv === cur.n && (!cur.behemoth || cur.far)), guns = (AG && AG.guns) || [], ball = AG && AG.xpb, nx = cur.n < L.length ? levelOf(cur.n + 1) : null;
      const JL = cur.behemoth ? [] : levelJewels(cur.n);
      const row = (img, name, sub, got, signs = '') => `<div class="lgrow ${got ? 'got' : ''}">${img}<div><b>${esc2(name)}</b>${signs}${sub ? `<span>${esc2(sub)}</span>` : ''}</div>${got ? '<i class="ok">✓</i>' : ''}</div>`;
      h += '<section class="lvgive">';
      // first clear
      h += `<div class="lgcard first"><h4>${cleared ? 'Unlocked by clearing this level' : 'Clear this level to unlock'}</h4>`;
      for (const k of opens) h += row(`<span class="lgic town">${TAB_ICONS[{ trainer: 'trainer', lectern: 'lectern', showcase: 'records' }[k] || 'mods']}</span>`, UNLOCK_NAMES[k], 'opens in town', cleared);
      for (const k of opensCls) h += row(`<span class="lgic pic">${clsArt(k, 44)}</span>`, UNLOCK_NAMES[k], 'a new class to play', cleared);
      for (const gname of guns) { const W = DATA.weapons.find((w) => w.name === gname) || {}; h += row(`<img class="lggun" src="${modelThumb('gun', gname)}" alt="">`, gname, `${W.cls || ''}`.trim(), Meta.hasGun(gname)); }
      for (const c of (AG && AG.cos) || []) { const [sl, id] = c.split(':'), I = (COSMETICS[sl] || []).find((q) => q.id === id); if (I) h += row(`<img class="lth lgitem" data-k="${esc2(c)}" alt="">`, I.name, `${cap1(SLOT_NAMES[sl] || sl)}, a prize to wear`, cleared); }      // (NOTES 580) what there is to wear for it
      if (ball) h += row(`<img class="lgitem" src="ui/items/xp${ball}.webp" alt="">`, XPB[ball].name, `${XPB[ball].xp} XP for a gun, class or jewelry`, cleared);
      if (nx) h += row(`<img class="lgpic" src="${lvPic(nx)}" alt="">`, `Level ${nx.n}: ${nx.name}`, nx.rank ? `the next level, needs mastery level ${nx.rank}` : 'the next level', cleared);
      if (!opens.length && !opensCls.length && !guns.length && !ball && !nx) h += '<p class="lgnone">This is the last level for now.</p>';
      h += '</div>';
      // found more often here
      if (JL.length) { h += '<div class="lgcard here"><h4>Found here</h4>';
      for (const Q of JL) h += row(jewelPic(Q.id, 'lgitem'), Q.name, `${TIERS[Q.t].name} ${Q.k === 'neck' ? 'earring' : 'ring'}, drops more often here`, !!Meta.jewelOf(Q.id), jewelSigns({ b: Q.id }, 'lgs'));
      h += '</div>'; }
      // every run
      h += `<div class="lgcard every"><h4>Every run here</h4>${row(`<span class="lgic pic">${ukSpore(40)}</span>`, 'Spores', 'from every kill, more from elites', false)}${row(`<span class="lgic pic">${modArt('split', { glow: false })}</span>`, 'Mods', 'sometimes, mostly from elites and bosses', false)}${row('<img class="lgitem" src="ui/items/xp1.webp" alt="">', 'XP balls', cur.power >= 8 ? '100, 300 or 750 XP for a gun, class or jewelry' : '100 or 300 XP for a gun, class or jewelry', false)}${(() => { const all = cosDropPool(), n = all.filter((k) => Meta.cosOwned(...k.split(':'))).length; return row(`<span class="lgic cl">${TAB_ICONS.wardrobe}</span>`, 'Clothes', n < all.length ? `a rare drop, ${n} of ${all.length} found` : 'you’ve found all of them', n >= all.length); })()}${(() => { const n = gunsLeft().length, all = gunsAll(), sh = gunsShut(), got = all - n - sh.length; return row(`<img class="lggun" style="filter:brightness(0) opacity(.55)" src="${modelThumb('gun', gunsLeft()[0] || 'Copperhead')}" alt="">`, 'A new gun', n ? `a very rare drop, ${got} of ${all} found` : sh.length ? `${got} of ${all} found, the next drops from mastery level ${Math.min(...sh.map(gunMl))}` : 'you’ve found every gun', !n && !sh.length); })()}${cur.boss ? row('<span class="lgic bs">☠</span>', 'A boss', 'at the end of the level', false) : ''}</div>`;
      { const pool = dropPool(Meta.cls(), cur.region), have = pool.filter((m) => Meta.modLevel(m.id)).length, F = favOf(cur, pool.map((m) => m.id));   /* (NOTES 276) the mods this level favours */
        if (F.length) h += `<div class="lgcard fav"><h4>Mods found more often here</h4><div class="lgmods">${F.map((id) => `<span class="${Meta.modLevel(id) ? 'got' : ''}">${modArt(id, { glow: false })}${esc2(modOf(id).name)}</span>`).join('')}</div><p class="lgnote">${have >= pool.length ? `You already own every mod from this level, so the guaranteed drop is ${cur.power >= 14 ? 'a Large XP Ball' : 'an XP Ball'}.` : `Twice as likely to drop here, until you get one in this run. You own ${have} of the ${pool.length} mods from this level.`}</p></div>`; }
      h += '</section>'; }
    h += '</section>';
    const feat = h.slice(h.lastIndexOf('<section class="lvfeat">')); h = h.slice(0, h.length - feat.length);   /* the map of levels on the left, the picked one beside it */
    // (NOTES 401) the whole valley as a model on the table: a token to press on every level, cloud over what is still to come
    const bo = (n) => (n > 35 ? 2 : n > 25 ? 1 : 0), last = L[L.length - 1].n, more = last > 25, sheet = !more ? 0 : gSheet < 0 ? bo(pick) : gSheet, BL = L.filter((v) => bo(v.n) === sheet), nextB = done === 25 || done === 35 ? bo(done + 1) : -1;   /* (NOTES 569, 605) three boards: the valley, the realms beyond it, and the moor where it is always night */
    h += `<section class="gmap${more ? ' two' : ''}">${more ? `<div class="gtabs">${[['Levels 1–25', 'The Valley'], [`Levels 26–${Math.min(last, 35)}`, last > 30 ? 'Other Realms' : 'Goblin Hills'], ...(last > 35 ? [[last > 36 ? `Levels 36–${last}` : 'Level 36', 'Gravemoor']] : [])].map(([t, u], k) => `<button class="gtab${k === sheet ? ' on' : k === nextB ? ' call' : ''}" data-sheet="${k}"><b>${t}</b><small>${u}</small></button>`).join('')}</div>` : ''}<div class="gboard"><img class="gland" src="ui/scene/map${sheet ? sheet + 1 : ''}.webp" alt="">`;
    for (let r = 0; r < REGIONS.length; r++) { const inR = BL.filter((v) => v.region === r); if (inR.length > 1 || (inR.length && MAP_PINS['r' + r])) { const [a, b] = [MAP_PINS[inR[0].n], MAP_PINS[(inR[1] || inR[0]).n]], S = MAP_PINS['r' + r] || [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 2.8]; h += `<div class="greg${inR[0].n > done + 1 ? ' far' : ''}" style="left:${S[0]}%;top:${S[1]}%"><small>Chapter ${r + 1}</small>${esc2(REGIONS[r].name).replace(' of ', ' of<br>')}</div>`; } }   // (NOTES 455) a sign on the road between a chapter's first two places
    for (const v of BL) { const at = MAP_PINS[v.n] || [50, 50], lk = v.n > done + 1; if (lk) h += `<div class="gcloud" style="left:${at[0]}%;top:${at[1]}%;animation-delay:-${v.n * 1.7}s"></div>`; }
    for (const v of BL) { const at = MAP_PINS[v.n] || [50, 50], lk = v.n > done + 1, rk = !lk && !Meta.rankOk(v), ok = v.n <= done, st = lk || rk ? 'shut' : v.n === done + 1 ? 'next' : v.behemoth ? 'beh' : v.boss ? 'boss' : 'done';
      h += `<button class="gpin ${st} ${v.n === pick ? 'sel' : ''} ${lk ? 'locked' : ''}" data-lvl="${v.n}" style="left:${at[0]}%;top:${at[1]}%" title="${lk ? `Clear level ${v.n - 1} to open it.` : rk ? `You need mastery level ${v.rank}. You have ${Meta.masteryLevel()}.` : v.behemoth ? 'A Behemoth fight' : v.boss ? 'A boss at the end' : ''}">${v.n}${ok ? '<i class="ok"><svg viewBox="0 0 24 24"><path d="M5 12l5 5 9-10" fill="none" stroke="#4e7a1c" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round"/></svg></i>' : ''}${lk || rk ? ukLock('#d8ccb0') : ''}<b>${esc2(v.name)}${rk ? `<small>Mastery ${v.rank}</small>` : ''}</b></button>`; }
    h += '</div></section>';
    h += feat;
    { const K = CLASSES.find((c) => c.id === Meta.cls()) || CLASSES[0], G = Meta.loadout().concat(Meta.loadoutSize() === 1 ? [Meta.gunNow('Intervention')] : []), wait = Net.active ? Net.lobbyList().filter((p) => !p.host && !p.rdy).map((p) => p.name) : [];   // (NOTES 385) what you are taking, one click from changing it, and Play
      const sock = (g) => { const on = Meta.modsOn(g), hy = Meta.hybridsOf(g), open = Meta.gunSlots(g); return `<div class="gm">${hy.map((q) => `<i>${modArt(q.a, { glow: false })}</i>`).join('')}${on.map((id) => `<i>${modArt(id, { glow: false })}</i>`).join('')}${Array.from({ length: Math.max(0, open - on.length - hy.length) }, () => '<i class="no"></i>').join('')}</div>`; };
      h += `</main></div><div class="lbfoot"><div class="gbelt${G.length > 2 ? ' g3' : ''}" style="--g:${G.length}"><div data-kit title="Change your class">${clsArt(K.id, 86)}<div class="gi"><small>Your class</small><b>${esc2(K.name)}</b><span class="lv">Level ${Meta.clsLevel(K.id)}</span></div></div>${G.map((g, k) => `<div data-kit data-kslot="${k}" title="Change this gun">${game ? `<img class="gun" src="${modelThumb('gun', g)}" alt="">` : ''}<div class="gi${/^Legendary /.test(g) ? ' leg' : ''}"><small>${/^Legendary /.test(g) ? 'Legendary' : `Gun ${k + 1}`}, level ${Meta.gunLevelInfo(g).level}</small><b>${esc2(g.replace(/^Legendary /, ''))}</b>${sock(g)}</div></div>`).join('')}</div><div class="gbtns"><button id="lbnext" class="lbstart alt">Change loadout</button>${partyBtn()}</div><button id="lbstart" class="lbstart" ${wait.length || !Meta.rankOk(cur) ? 'disabled' : ''}>${!Meta.rankOk(cur) ? `Needs mastery ${cur.rank}` : wait.length ? `Waiting for ${esc2(wait.join(', '))}` : `Play level ${cur.n}`}</button></div>`; }
  } else if (step === 'run') {
    const dsc = MAPS.findIndex((M) => M.mode === 'descent'), isD = curMap === dsc; if (!isD) window.__survMap = curMap;
    h += '<section><h3>The run</h3>';
    h += group('GAME TYPE', chip(`data-map="${dsc}"`, isD, daily, 'The Valley', `5 rooms and the raid  -  best room ${Math.min(5, Math.ceil(Meta.bestRoundOn('descent') / 3))}`) + chip(`data-map="${window.__survMap || 0}"`, !isD, daily, 'Survival', 'one map, endless rounds'),
      isD ? esc2(MAPS[dsc].blurb) : 'Hold one map round after round, and work its task to open the way to the last boss.', daily ? 'set by your contract' : '');
    if (!isD) h += group('MAP', MAPS.map((M, i) => (M.mode ? '' : chip(`data-map="${i}"`, curMap === i, daily, esc2(M.name), `best ${Meta.bestRoundOn(M.id)}${MEDALS.map((n, d) => `<i class="med" title="${n}" style="${Meta.medal(M.id) > d ? `background:${MEDAL_HEX[d]};border-color:${MEDAL_HEX[d]}` : ''}"></i>`).join('')}`))).join(''),
      `${esc2(MAPS[curMap].blurb)} <span class="dim2">${MAPS[curMap].rounds} rounds.</span>`, daily ? 'set by your contract' : '');
    h += group('DIFFICULTY', DIFFS.map((D, i) => chip(`data-df="${i}"`, curDf === i, daily, D.name, '')).join(''), esc2(DIFFS[curDf].desc), daily ? 'set by your contract' : '');
    h += '</section><section><h3>The lectern</h3>';
    { const pg = Meta.pages(), read = MUTATORS.filter((M, i) => (pg >> i) & 1);
      if (!Meta.gnomeHome('lectern')) h += group('Nobody reading', chip('', true, false, 'A plain run', 'no pages'), 'The Lectern stands empty. Mother Inkcap, who reads from it, is still lost.');
      else if (!read.length) h += group('No pages read', chip('', true, false, 'A plain run', 'no pages'), 'At the Lectern in the square, Mother Inkcap can make your run harder in one way for bigger rewards.');
      else h += group(`${read.length} page${read.length > 1 ? 's' : ''} read`, read.map((M) => chip('', true, true, M.name, M.boon)).join(''), `<span class="dim2">${read.map((M) => `${M.name}: ${M.desc} Pays ${M.boon}.`).join(' ')}</span>`); }
    h += '</section>';
    if (isD) { const nd = MACHINES.filter((D) => machine(D.id)).length;
      // the prize: pick what the last boss holds this run
      { const opts = Meta.prizeOptions(), cur = Meta.prizeFor(curDf), pk = Meta.prizePick(), K = (P) => P.kind + ':' + P.id;
        const what = (P) => { if (P.kind === 'gnome') { const G = GNOMES.find((q) => q.id === P.id); return `${G.name}, ${G.title}: opens ${G.opens}. ${G.text}`; } const M = MACHINES.find((q) => q.id === P.id); return M ? `${M.name}: ${M.short || M.text}` : ''; };
        const nm = (P) => (P.kind === 'gnome' ? GNOMES.find((q) => q.id === P.id).name : (MACHINES.find((q) => q.id === P.id) || {}).name || P.id);
        h += '<section><h3>The prize</h3>';
        if (!opts.length) h += group('Nothing lost', chip('', true, false, 'A hoard of gold', '600 gold'), 'Every gnome and every machine is home. The last boss sits on a hoard of gold.');
        else h += group('Last boss holds', opts.map((P) => chip(`data-prize="${K(P)}"`, cur.kind === P.kind && cur.id === P.id, P.hard && curDf < 1, esc2(nm(P)), P.kind === 'gnome' ? (P.hard ? 'gnome · Hard+' : 'gnome') : P.hard ? 'machine · Hard+' : 'machine')).join(''),
          esc2(cur.kind === 'hoard' ? 'Nothing it can hold on this difficulty: a hoard of gold.' : what(cur)) + (pk && !Meta.prizeOk(pk, curDf) ? `<br><span class="gold">${esc2(nm(pk))} is only held on Hard or Nightmare. On ${DIFFS[curDf].name} it holds ${esc2(cur.kind === 'hoard' ? 'gold' : nm(cur))} instead.</span>` : '') + '<br><span class="dim2">Beat the last boss of a level to bring it home. The Wizard and the Crucible are held only on Hard or harder.</span>');
        h += '</section>'; }
      h += '<section><h3>The valley</h3>' + group('MACHINES', MACHINES.map((D) => { const ok = machine(D.id), r = Meta.machineHow(D.id); return chip(`data-deed="${D.id}"`, ok, !ok, esc2(D.name), ok ? 'Home' : 'Not found', `data-why="${esc2(r + '. ' + D.text)}" data-grp="d"`); }).join(''),
        info('d') || (nd ? `<ul class="lbkit">${MACHINES.filter((D) => machine(D.id)).map((D) => `<li><b>${esc2(D.name)}:</b> ${esc2(D.short)}</li>`).join('')}</ul>` : 'Machines are helpers that turn up on the levels. The last boss of a level holds one, or a lost gnome of Thimblewick: beat it to bring them home.')) + '</section>'; }
    h += `</main></div><div class="lbfoot"><div class="lbsum"><b>${esc2(MAPS[curMap].name)}</b><span>${DIFFS[curDf].name}</span>${Kc ? `<span class="gold">contract: ${esc2(Kc.title)}</span>` : ''}</div><button id="lbnext" class="lbstart">NEXT: LOADOUT</button></div>`;
  } else {
    // the run as it stands (the host's, for a guest)
    const rm = client ? (HI && MAPS[HI.map] ? HI.map : curMap) : curMap, rd = client ? (HI ? HI.df : null) : curDf, rc = client ? (HI ? HI.ct : '') : (Kc ? Kc.title : '');
    if (LEVELS && client) { const lv = levelOf(client && HI && HI.lvl ? HI.lvl : Meta.levelPick()); fetchAhead(lv.key);   // the level picked at the first step
      h += `<section><h3>The level</h3><div class="lbg"><div class="lbgl">${client ? 'Host’s choice' : 'Going to'}</div><div class="lbgc"><div class="chips">${chip('', true, false, `Level ${lv.n}: ${esc2(lv.name)}`, `Power ${lv.power}${lv.boss ? '  -  boss at the end' : ''}`)}</div></div></div></section>`; }
    else if (!LEVELS) h += `<section><h3>The run</h3><div class="lbg"><div class="lbgl">${client ? 'HOST’S CHOICE' : 'SET'}</div><div class="lbgc"><div class="chips">${chip('', true, false, esc2(MAPS[rm].name), rd !== null && rd !== undefined ? DIFFS[rd].name : '')}${rc ? chip('', true, false, esc2(rc), 'contract') : ''}</div></div></div></section>`;
    const C = CLASSES.find((c) => c.id === Meta.cls()) || CLASSES[0], lv = Meta.clsLevel(C.id), n = Meta.clsRounds(C.id);
    h += `<section class="lbcls${(C.passive || '').length > 120 ? ' long' : ''}">`;
    h += group('Class', CLASSES.map((K) => { return chip(`data-cls="${K.id}"`, Meta.cls() === K.id, !Meta.classOpen(K.id), `${clsArt(K.id, 52, !Meta.classOpen(K.id))}<em style="color:${K.hex}">${K.name}</em>`, Meta.classOpen(K.id) ? `Lv ${Meta.clsLevel(K.id)}` : Meta.classAt(K.id) ? `Clear level ${Meta.classAt(K.id)}` : 'Not open yet'); }).join(''),
      `<div class="lbabs">${(VARIANTS[C.id] || []).slice().sort((a, b) => (a.key > '4' ? 0 : 1) - (b.key > '4' ? 0 : 1)).map((sl) => { const p = Meta.varPick(C.id, sl.key), V = p && sl.vars.find((x) => x.id === p), sp = SPELL[sl.spell || ((CLASS_SPELLS[C.id] || [])[+sl.key - 1] || [])[0]], ok = lv >= sl.at; return `<div class="lbab${ok ? '' : ' shut'}" title="${esc2(V ? V.text : sl.base || (sp && sp.s1) || '')}"><u>${sl.key > '4' ? 'Hold Q' : sl.key}</u><i>${varSvg((V && V.sym) || sl.sym || (sp && sp.sym) || '', '#3a1c08')}</i><b>${esc2(V ? V.name : sl.name)}</b>${ok ? '' : `<small>Level ${sl.at}</small>`}</div>`; }).join('')}</div><p class="lbpas">${esc2(C.passive || C.blurb)}</p>${(() => { const cp = Meta.cp(C.id); return cp ? `<p class="lbcp">${cp.toLocaleString()} class points to spend</p>` : ''; })()}${(() => { const sf = Math.round(100 * Meta.jewelMods().reduce((t, [k, v]) => t + (k === 'SpellPower' ? v : 0), 0));   /* (NOTES 319) one plain number */
        return sf ? `<p class="lbsp"><b>+${sf}% spell damage</b> from your jewelry.</p>` : ''; })()}`);
    const own = Meta.ownedGuns(), pick = Meta.loadout(), cap = Meta.loadoutSize();   // (NOTES 293) your guns, then each slot with what is fitted on its gun
    if (gunSlotSel >= cap) gunSlotSel = 0;
    const Wof = (nm) => (game ? game.data.weapons : DATA.weapons).find((w) => w.name === nm) || {};
    const tiles = own.filter((nm) => cap > 1 || nm !== Meta.gunNow('Intervention')).sort((a, b) => Meta.gunNew(b) - Meta.gunNew(a)).map((nm) => {   // the sniper brings its own Intervention
 const W = Wof(nm), k = pick.indexOf(nm), n = Meta.modsOn(nm).length; return `<div class="lbgun ${k >= 0 ? 'in' : ''} ${W.legend ? 'leg' : ''}" data-w="${esc2(nm)}" style="--rc:${RARITY_HEX[W.rarity] || '#c9bba9'}">${game ? `<img src="${modelThumb('gun', nm)}" alt="">` : ''}${k >= 0 ? `<i class="pk">${k + 1}</i>` : ''}${Meta.gunNew(nm) ? '<em class="gnew">New</em>' : ''}<b>${esc2(nm.replace(/^Legendary /, ''))}</b><span>Lv ${Meta.gunLevelInfo(nm).level}  <i class="rrw">${W.rarity}</i> ${esc2(W.cls || '')}</span>${n ? `<u>${n} mod${n > 1 ? 's' : ''}</u>` : ''}</div>`; }).join('');
    const slotCard = (nm, i, fixed) => {
      const W = Wof(nm), lv = Meta.gunLevelInfo(nm).level, fit = Meta.modsOn(nm), open = Meta.gunSlots(nm), capS = slotCap(W.rarity), Hys = Meta.hybridsOf(nm), nh = Hys.length, K = Meta.keyOn(nm), socks = [];
      for (const Hy of Hys) socks.push(`<div class="lbsock full hyb" style="--h:#e8d070">${modArt(Hy.a, { glow: false })}<div><b>Hybrid, level ${Hy.lv}</b><span>${esc2((modOf(Hy.a) || {}).name || Hy.a)} + ${esc2((modOf(Hy.b) || {}).name || Hy.b)}, bound</span></div></div>`);   // (NOTES 301, 313) in the first slots for good
      for (let s2 = nh; s2 < capS; s2++) { const id = fit[s2 - nh], M = id && modOf(id); socks.push(M ? `<div class="lbsock full" style="--h:${MOD_HUE[id] || '#8affc1'}">${modArt(id, { glow: false })}<div><b>${esc2(M.name)}</b><span title="Rank ${Meta.modLevel(id)}">${Meta.modLevel(id)}</span></div></div>` : s2 < open ? '<div class="lbsock empty"><div><b>Empty</b><span>No mod fitted</span></div></div>' : ''); }
      const shut = SLOT_AT.slice(open, capS);   // the slots still shut, as one line
      if (shut.length) socks.push(`<div class="lbsock shut">${ukLock('#8a7a60')}<div><b>${shut.length} more slot${shut.length > 1 ? 's' : ''}</b><span>At gun level ${shut.join(shut.length > 2 ? ', ' : ' and ').replace(/, (\d+)$/, ' and $1')}</span></div></div>`);
      if (K || lv >= KEY_AT) socks.push(`<div class="lbsock ${K ? 'full kst' : 'empty'}" style="--h:#e8d070">${K ? modArt(K, { glow: false }) : ''}<div><b>${K ? esc2((modOf(K) || {}).name || K) : 'No keystone'}</b><span>${K ? 'Keystone' : ''}</span></div></div>`);
      const more = [Meta.gunEvolved(nm) ? '<span class="lbx evo">Evolved</span>' : '', (() => { const Pk = W.legend && perksOf(nm)[Meta.gunPerk(nm)]; return Pk ? `<span class="lbx leg" title="${esc2(Pk.text)}">Perk: ${esc2(Pk.name)}</span>` : ''; })()].filter(Boolean).join('');
      return `<div class="lbslot ${fixed ? 'fixed' : i === gunSlotSel ? 'on' : ''}" ${fixed ? '' : `data-slot="${i}"`} style="--rc:${RARITY_HEX[W.rarity] || '#c9bba9'}"><div class="lbsh"><em>${fixed ? 'The sniper brings it' : `Slot ${i + 1}${cap > 1 ? `, ${['scroll up', 'scroll down', 'click the wheel'][i] || ''}` : ''}`}${more}</em>${game ? `<img src="${modelThumb('gun', nm)}" alt="">` : ''}<div><b>${esc2(nm)}</b><span><i class="rrw">${W.rarity}</i> ${esc2(W.cls || '')}, level ${lv}, +${Math.round(gunDamage(lv) * 100)}% damage</span></div></div><div class="lbsocks">${socks.join('')}</div></div>`;
    };
    const slots = pick.map((nm, i) => slotCard(nm, i, false)).join('') + (cap === 1 ? slotCard(Meta.gunNow('Intervention'), 1, true) : '');
    const hint = own.length <= cap ? 'You’re taking every gun you own.' : cap === 1 ? 'Click a gun to take it with you. The Intervention always comes along.' : 'Click a gun to put it in the highlighted slot. Click a slot to choose where the next gun goes.';
    h += '</section><section class="lbgunsec">';
    h += `<div class="lbg"><div class="lbgl">Guns<i>${pick.length} of ${cap} picked</i></div><div class="lbgc"><div class="lbguns">${tiles}</div><div class="lbdesc">${hint} <span class="dim2">${own.length} of ${gunsAll()} guns found.${(() => { const L = gunsShut(); if (!L.length) return ''; const m = Math.min(...L.map(gunMl)), w = L.find((q) => gunMl(q) === m); return ` The next, ${w.name}, drops from mastery level ${m} (you are at ${Meta.masteryLevel()}).`; })()}</span></div></div></div></section><section class="lbtake"><h3>Your loadout<button id="lbmods" class="alt">Change mods</button></h3><div class="lbslots n${cap === 1 ? 2 : cap}">${slots}</div></section>`;
    const L = Net.active ? Net.lobbyList() : [], waiting = L.filter((p) => !p.host && !p.rdy).map((p) => p.name);
    const sum = `<div class="lbsum"><b>${esc2(C.name)}</b>${pick.map((g) => `<span>${esc2(g)}</span>`).join('')}${cap === 1 ? '<span>Intervention</span>' : ''}</div>`;
    if (client) h += `</main></div><div class="lbfoot">${sum}${partyBtn()}<button id="lbready" class="lbstart ${Net.ready ? 'on' : ''}">${Net.ready ? 'Ready. Click to change' : 'I’m ready'}</button></div>`;
    else h += `</main></div><div class="lbfoot">${sum}${partyBtn()}<button id="lbprev" class="lbstart alt">${LEVELS ? 'Change level' : 'Run settings'}</button><button id="lbstart" class="lbstart" ${waiting.length ? 'disabled' : ''}>${waiting.length ? `Waiting for ${esc2(waiting.join(', '))}` : LEVELS ? `Play level ${Meta.levelPick()}` : 'Play'}</button></div>`;
  }
  lobby.classList.toggle('lv', step === 'run' && !!LEVELS); lobby.classList.toggle('lo', step !== 'run'); morph(lobby, h); cosThumbs(lobby);   // (NOTES 537)
  const q = (id) => lobby.querySelector(id);
  q('#lbback').onclick = (e) => { e.stopPropagation(); closeLobby(); };
  const saveName = () => { const n = q('#lname'); if (n) { try { localStorage.setItem('dmh-name', n.value || 'Player'); } catch (err) { /* private mode */ } } return myName(); };
  for (const id of ['#lname', '#lcode']) { const el = q(id); if (el) { el.onkeydown = el.onkeyup = (e) => e.stopPropagation(); if (focus === id.slice(1)) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); } } }
  if (q('#lname')) q('#lname').onchange = saveName;
  if (q('#lbinvite')) q('#lbinvite').onclick = async (e) => { e.stopPropagation(); if (lobbyBusy) return; lobbyBusy = true; lobbyMsg = 'Opening your lobby...'; const n = saveName(); renderLobby(); try { await Net.host(n); lobbyMsg = ''; } catch (err) { lobbyMsg = 'Couldn’t open a lobby right now.'; } lobbyBusy = false; renderLobby(); };
  if (q('#lbjoin')) q('#lbjoin').onclick = async (e) => { e.stopPropagation(); if (lobbyBusy) return; lobbyBusy = true; const n = saveName(), code = q('#lcode').value; lobbyMsg = 'Joining...'; renderLobby(); try { await Net.join(code, n); lobbyMsg = ''; } catch (err) { lobbyMsg = err && err.message === 'code' ? 'Enter your friend’s lobby code.' : 'No lobby has that code.'; } lobbyBusy = false; renderLobby(); };
  if (q('#lbleave')) q('#lbleave').onclick = (e) => { e.stopPropagation(); Net.leave(); lobbyMsg = ''; renderLobby(); };
  if (q('#lbcustom')) q('#lbcustom').onclick = (e) => { e.stopPropagation(); locker.style.display = 'block'; renderLocker(); };
  lobby.querySelectorAll('.lbpick[data-drop]').forEach((el) => { el.onclick = (e) => { e.stopPropagation(); Meta.takeContract(''); renderLobby(); }; });
  lobby.querySelectorAll('[data-sheet]').forEach((el) => { el.onclick = (e) => { e.stopPropagation(); if (gSheet === +el.dataset.sheet) return; gSheet = +el.dataset.sheet; audio.play('S_UISelect', 0.5, 0.9); renderLobby(); }; });
  lobby.querySelectorAll('[data-lvl]').forEach((el) => { el.onclick = (e) => { e.stopPropagation(); if (el.classList.contains('locked')) { audio.play('S_Deny', 0.5); return; } audio.play('S_UISelect', 0.5); Meta.setLevelPick(+el.dataset.lvl); renderLobby(); }; });
  if (lobby.querySelector('#lsbl')) lbTop(10, lsKind(), Net.name).then((L) => { const el = lobby.querySelector('#lsbl'); if (el) el.innerHTML = lsRows(L === null && !lbOn() ? null : L || []); });   // (NOTES 353)
  lobby.querySelectorAll('[data-lskind]').forEach((el) => { el.onclick = (e) => { e.stopPropagation(); lsPick = el.dataset.lskind; renderLobby(); }; });   // (NOTES 356) solo or group board
  lobby.querySelectorAll('[data-endless]').forEach((el) => { el.onclick = (e) => { e.stopPropagation(); endlessOn = !endlessOn; renderLobby(); }; });
  lobby.querySelectorAll('.lbpick[data-cls]').forEach((el) => { el.onclick = (e) => { e.stopPropagation(); if (!Meta.classOpen(el.dataset.cls)) { lobbyMsg = Meta.classAt(el.dataset.cls) ? `Clear level ${Meta.classAt(el.dataset.cls)} to unlock this class.` : 'This class isn’t unlocked yet.'; renderLobby(); return; } Meta.setCls(el.dataset.cls); renderLobby(); }; });
  lobby.querySelectorAll('.lbpick[data-map]').forEach((el) => { el.onclick = (e) => { e.stopPropagation(); if (el.classList.contains('locked')) return; Meta.setMap(+el.dataset.map); Net.setMap(+el.dataset.map); renderLobby(); }; });
  lobby.querySelectorAll('.lbpick.locked[data-why]').forEach((el) => { if (el._why) return; el._why = 1; el.addEventListener('click', (e) => { if (!el.dataset.why || !el.classList.contains('locked')) return; e.stopPropagation(); lobbyInfo[el.dataset.grp] = `${el.querySelector('b').textContent}: ${el.dataset.why}`; renderLobby(); }, true); });
  lobby.querySelectorAll('.lbpick[data-mu]').forEach((el) => { el.onclick = (e) => { e.stopPropagation(); if (Meta.dailyOn()) return; Meta.toggleMut(+el.dataset.mu); renderLobby(); }; });
  lobby.querySelectorAll('.lbpick[data-daily]').forEach((el) => { el.onclick = (e) => { e.stopPropagation(); Meta.setDaily(!Meta.dailyOn()); Net.setMap(Meta.map()); renderLobby(); }; });
  lobby.querySelectorAll('.lbpick[data-prize]').forEach((el) => { el.onclick = (e) => { e.stopPropagation(); Meta.setPrizePick(el.dataset.prize); renderLobby(); }; });
  lobby.querySelectorAll('.lbpick[data-df]').forEach((el) => { el.onclick = (e) => { e.stopPropagation(); if (el.classList.contains('locked')) return; Meta.setDifficulty(+el.dataset.df); renderLobby(); }; });
  lobby.querySelectorAll('.lbpick[data-heir]').forEach((el) => { el.onclick = (e) => { e.stopPropagation(); if (el.classList.contains('locked')) return; delete lobbyInfo.h; Meta.setHeirloom(el.dataset.heir); renderLobby(); }; });
  lobby.querySelectorAll('.lbgun[data-w]').forEach((el) => { el.onclick = (e) => { e.stopPropagation(); Meta.gunSeen(el.dataset.w); Meta.setLoadoutSlot(gunSlotSel, el.dataset.w); if (Net.role === 'client' && Net.ready) Net.setReady(false); audio.play('S_UISelect', 0.5); renderLobby(); }; });   // (NOTES 293) into the highlighted slot; a gun already in the other slot swaps places
  lobby.querySelectorAll('.lbslot[data-slot]').forEach((el) => { el.onclick = (e) => { e.stopPropagation(); gunSlotSel = +el.dataset.slot; audio.play('S_UISelect', 0.4); renderLobby(); }; });
  lobby.querySelectorAll('[data-kit]').forEach((el) => { el.onclick = (e) => { e.stopPropagation(); if (el.dataset.kslot) gunSlotSel = +el.dataset.kslot; gateStep = 'loadout'; renderLobby(); }; });
  for (const id of ['#lbparty', '#lbpx']) if (q(id)) q(id).onclick = (e) => { e.stopPropagation(); partyOpen = !partyOpen; renderLobby(); };
  if (q('#lbmods')) q('#lbmods').onclick = (e) => { e.stopPropagation(); if (hubAt) hubGo('mods'); };
  if (q('#lbnext')) q('#lbnext').onclick = (e) => { e.stopPropagation(); gateStep = 'loadout'; renderLobby(); };
  if (q('#lbprev')) q('#lbprev').onclick = (e) => { e.stopPropagation(); gateStep = 'run'; renderLobby(); };
  if (q('#lbready')) q('#lbready').onclick = (e) => { e.stopPropagation(); Net.setReady(!Net.ready); Net.refreshPresence(); renderLobby(); };
  if (q('#lbstart')) q('#lbstart').onclick = (e) => { e.stopPropagation(); if (Net.role === 'host' && !Net.allReady()) return; if (LEVELS && Net.role !== 'client' && !Meta.rankOk(levelOf(Meta.levelPick()))) { audio.play('S_Deny', 0.5); return; } saveName(); if (!Net.active) Net.name = myName(); beginRun(); };
}
// (NOTES 270) Endless: a level the whole party has already cleared can be played with no end; never a Behemoth level
let endlessOn = false, gunSlotSel = 0;   // gunSlotSel (NOTES 293): the loadout slot the next gun picked goes into
const endlessOk = (L) => !!L && !L.behemoth && !L.last && L.n <= Net.partyCleared();   // (NOTES 353) the Last Stand is always endless
// (NOTES 353) the Last Stand's board in the level panel: the cached rows at once, the fresh ones when they come
let lsPick = '';   // (NOTES 356) the board the player picked in the panel; until then, solo alone and group in a party
const lsKind = () => lsPick || (Net.active && Net.team().length ? 'group' : 'solo');
const lsRows = (L) => (L === null ? '<li class="dim">Couldn’t load the leaderboard.</li>' : !L ? '<li class="dim">Loading...</li>' : !L.length ? '<li class="dim">No scores yet. Be the first!</li>' : L.slice(0, 10).map((r) => (r.names
  ? `<li class="${r.me ? 'me' : ''}"><b>${esc2(r.names.join(', '))}</b><em>${(r.k || 0).toLocaleString()}<small>${fmtTime(r.t)}</small></em></li>`   /* (NOTES 356) the names and the time */
  : `<li class="${r.me ? 'me' : ''}"><b>${esc2(r.name)}</b><span>${esc2(r.cls || '')}</span><em>${(r.k || 0).toLocaleString()}<small>${fmtTime(r.t)}</small></em></li>`   /* (NOTES 357) kills, and the time beside */)).join(''));
let beginning = false;
// (NOTES 534) a level behind its loading screen: it is set up (that has just been done), what the card needs is made, and everything is looked at once, all the way round, before the picture opens. Nothing goes on in it meanwhile
let holdOn = false, loadN = 0;
// (NOTES 535) in town, what comes next is made ready in quiet moments: the level's picture is fetched, and programs are made one by one (warm.js). (NOTES 553) Not the level itself: that was a fraction of a second's work once and is up to one and a half now, and each level picked on the map stopped the page for it, menu and all. It is built behind its loading screen
let handT = 0; for (const e of ['pointermove', 'pointerdown', 'wheel', 'keydown', 'keyup', 'touchmove']) addEventListener(e, () => { handT = performance.now(); }, { passive: true, capture: true });
function ahead(dt) {
  const HI = Net.role === 'client' ? Net.hostRunInfo() : null, L = levelOf(HI && HI.lvl ? HI.lvl : Meta.levelPick()); if (!L) return; curtain.near(L.key);
  // (NOTES 606) only while you stand about or read a menu, or look at the title: each is a moment's work for the graphics card, and they used to come seven a second as you walked off into town
  if (mode === 'craft' ? performance.now() - handT < 250 : performance.now() - handT < 500 || (mode === 'play' && (keys.size || mouseL || mouseR || Math.hypot(game.player.vel.x, game.player.vel.z) > 20))) return;
  warmIdle(game, dt, L.arena);
}
// (NOTES 537) the menus' own things are made ready while you look at the title or stand about in town, one small job at a time: the rooms behind the pages, the pictures of the guns you own, the wardrobe's figure and its
// pictures. The first time a menu opens it is all there; it used to be made at that moment, with the town still being drawn behind it
let mJobs = null, mRest = 0.5, mKeep = [], lockAsked = false;
// (NOTES 553) the figure's own card has programs of its own: asked for, and once they are there one picture is drawn, so the first page with a gnome on it does not stand still for them
function lockAhead() { if (!lockR || !lockScene) return true; if (!lockAsked) { lockAsked = true; lockR.compile(lockScene, lockCam); return false; } if (!lockR.info.programs.every((p) => p.isReady())) return false; lockR.render(lockScene, lockCam); return true; }
// (NOTES 606) and you yourself, as you stand on the Play page: dressed bit by bit beforehand, not in one go when the page opens
function lineAhead() { if (!lockR || lineChars[0]) return; const look = Meta.lookStr(); soon(atEaseSteps(parseLook(look)), (ch) => { if (lineChars[0]) { dropCharacter(ch); return; } if (!lineScene) { lineScene = new THREE.Scene(); lineCam = new THREE.PerspectiveCamera(24, 2.4, 10, 6000); } lineScene.add(ch); lineChars[0] = { ch, look }; lineW = 1; lockR.compile(lineScene, lineCam); }); }
function menusAhead(dt) {
  if ((mRest -= dt) > 0 || !game || !game.built) return; const busy = mode === 'title' ? performance.now() - handT < 250 : performance.now() - handT < 400 || keys.size || Math.hypot(game.player.vel.x, game.player.vel.z) > 20; if (busy) { mRest = 0.1; return; }
  if (!mJobs) {
    const pic = (u) => () => { const im = new Image(); im.src = u; mKeep.push(im); if (im.decode) im.decode().catch(() => { /* not there */ }); }, gun = (n) => () => modelThumb('gun', n), L = Meta.loadout(), own = Meta.ownedGuns();
    mJobs = [ensureLock, lockAhead, lineAhead, gunPicsAhead, ...L.map(gun), ...[...new Set(Object.values(GK_TABS)), 'map', ...(Meta.levelsCleared() >= 25 ? ['map2'] : []), ...(Meta.levelsCleared() >= 35 && levels().length > 35 ? ['map3'] : [])].map((k) => pic(`ui/scene/${k}.webp`)), ...COS_SHEETS.map((q) => pic(q[0])), ...own.filter((n) => !L.includes(n)).map(gun)];
  }
  const j = mJobs.shift(); if (!j) { mRest = 3; return; } mRest = mode === 'title' ? 0.35 : 0.2; try { if (j() === false) mJobs.unshift(j); } catch (e) { console.warn('menus', e); }
}
async function loadLevel() {
  if ((TEST && !window.__curtain) || !game || !game.descent || !LEVELS || RANGE) return; const my = ++loadN, G = game, P = G.player, t0 = performance.now(); holdOn = true; curtain.show(G.descent.level);
  try {
    curtain.set(0.22); await paint(); const idle = { fwd: 0, right: 0, sprint: false, slideHeld: false, fire: false, aim: false, lookX: 0, lookY: 0, jump: 0, slide: 0, slideUp: 0, dash: 0, grapple: 0, reload: 0, interact: 0, back: 0, next: 0, prev: 0, gun1: 0, gun2: 0, gun3: 0, firePressed: 0, ping: 0, choice: [0, 0, 0, 0] };
    try { G.audio.ahead(packsOf(G.descent.level && G.descent.level.key)); } catch (e) { console.warn('sounds', e); }      // (NOTES 614)
    { const L = folkOf(G.descent); if (L.length) { await Promise.all(L.map(loadFolk)); if (my !== loadN) return; } }      // (NOTES 569) the folk who live here, a file for each lot of them
    { const D = G.descent, Q = [...((D.rule && D.rule.soonQ) || []), ...((D.raid && D.raid.soonQ) || [])], R = new Set(Object.values(D.roster || {}).flat().filter((i) => i >= 0)); for (const o of [D.rule, D.raid]) if (o && o.soonQ) o.soonQ.length = 0;   // (NOTES 542) what else would be made while you play: the level's own gnomes, and each sort of creature that comes here
      for (const i of R) Q.push(() => bodyAhead(ENEMY_CREATURES[i])); for (const n of folkIn(folkOf(G.descent))) Q.push(() => folkAhead(n)); let tq = performance.now(); for (const f of Q) { try { f(); } catch (e) { console.warn('ahead', e); } if (performance.now() - tq > 50) { await paint(); if (my !== loadN) return; tq = performance.now(); } } }
    { const t1 = performance.now(); while (rigsBusy() && performance.now() - t1 < 20000) { await new Promise((q) => setTimeout(q, 40)); if (my !== loadN) return; } }   // (NOTES 550) every body the level has asked for
    if (G.env) G.env.at = true; for (let i = 0; i < 3; i++) G.step(1 / 60, { ...idle, choice: [0, 0, 0, 0] });
    try { P.handsReady(); } catch (e) { console.warn('hands', e); } await paint(); if (my !== loadN) return;   // (NOTES 590) the hands on every gun you carry, here and not at the first swap
    const w = await warmLevel(G, (k) => curtain.set(0.26 + 0.54 * k)); if (my !== loadN) return; const yaw = P.yaw, pitch = P.pitch;
    SunShadow.pace = 400;   // (all that the wide shadows are cast by, made in one go)
    { const Ru = G.descent && G.descent.rule, J = Ru && Ru.loadJobs ? Ru.loadJobs() : []; let n = 0; for (const f of J) { try { f(); } catch (e) { console.warn('loadJobs', e); } curtain.set(0.8 + 0.04 * ++n / J.length); await paint(); if (my !== loadN) return; } }   // (NOTES 609) what a level has to do before anybody sees it (the pictures in the mirrors)
    for (let k = 1; k <= 4; k++) { P.yaw = yaw + k * Math.PI / 2; P.pitch = 0; P.updateCamera(0.016); G.render(); curtain.set(0.84 + 0.04 * k); await paint(); if (my !== loadN) return; } P.yaw = yaw; P.pitch = pitch; P.updateCamera(0.016); G.render(); await paint();
    // (NOTES 616) a run on the spot: everything that goes on in a picture, forty times, in no time at all (a twentieth of a second). The browser makes its code fast only once it has run a while, and the first second of every level
    // stuttered because of that. Then until the card has drawn it all
    if (!window.__noRun) { const t2 = performance.now(); let n = 0; G.audio.still = true; try { for (; n < 40 && performance.now() - t2 < 600; n++) { G.step(0.001, { ...idle, choice: [0, 0, 0, 0] }); if (n % 2) G.render(); if (n % 8 === 7) { await paint(); if (my !== loadN) return; } } } finally { G.audio.still = false; } await told(G.renderer, 2000); if (my !== loadN) return; await paint(); w.run = [n, Math.round(performance.now() - t2)]; }
    window.__loaded = { ...w, all: performance.now() - t0 };
  } catch (e) { console.error(e); } finally { SunShadow.pace = 0; if (my === loadN) { holdOn = false; last = performance.now(); P.invuln = Math.max(P.invuln || 0, 2.5); G.hud.hurtWhite = 0; G.hud.roundFlash = 0; keys.clear(); lookX = lookY = 0; curtain.hide(); } }
}
async function beginRun() {
  if (beginning) return;
  if (LEVELS && (!TEST || window.__curtain) && !RANGE) {   // the loading screen first, then the work
    beginning = true; const n = loadN; curtain.show(Net.role === 'client' ? null : levelOf(Meta.levelPick())); await paint(); await paint(); beginning = false;
    const t0 = performance.now(), look = setInterval(() => { if (loadN !== n || !curtain.on) { clearInterval(look); return; } if (mode === 'title' || performance.now() - t0 > (Net.role === 'client' ? 40000 : 12000)) { clearInterval(look); curtain.hide(); } }, 500);   // (nobody came to fetch us)
  }
  // the map is chosen in the lobby (the host's choice in co-op); if it is not the one standing, build it now
  const K = Net.role !== 'client' ? Meta.contractRules() : null, DSC = Math.max(0, MAPS.findIndex((M) => M.mode === 'descent'));
  const hm = Net.role === 'client' ? Net.hostMap() : K ? (K.mode === 'descent' ? DSC : K.map) : Meta.map(), want = MAPS[hm] ? hm : DSC;
  hubOff(); vui.close(); vmode = ''; if (game.village) game.village.leave();
  if (want !== game.mapId && game.round === 0) { beginning = true; lobby.style.display = 'none'; await rebuildGame(want); beginning = false; }
  if (Net.role !== 'client') { setDifficulty(LEVELS ? 0 : K ? K.diff : Meta.difficulty()); setMutators(LEVELS ? 0 : K ? K.muts : Meta.pages(), 0); }   // levels: one difficulty, the level's power does the rest
  if (LEVELS && game.descent && Net.role !== 'client') { game.descent.setLevel(Meta.levelPick()); game.descent.endless = endlessOn && endlessOk(levelOf(Meta.levelPick())); }   // (NOTES 270) checked again at the start: the party may have changed
  // the Descent: through the Way Down and straight into the first room (a guest follows the host down)
  if (game.descent && (game.phase === 'Village' || game.phase === 'PreGame') && Net.role !== 'client') { game.phase = 'PreGame'; game.phaseTimer = 0.01; }
  if (game.round === 0) { game.player.setBody(Meta.look()); game.player.setClass(Meta.cls()); }
  lobby.style.display = 'none'; locker.style.display = 'none';
  // the guns you chose at the Way Down: the first in your hands, the second on your back (a sniper brings the Intervention as well)
  const P = game.player, picks = Meta.loadout().map((n) => game.data.weapons.findIndex((w) => w.name === n)).filter((i) => i >= 0);
  if (game.round === 0 && !game.metaRun && picks.length) {
    P.weapons[0].def = picks[0]; P.weapons[0].tier = 0; P.recompute(); /* (NOTES 544) the mods of this gun, not of the one that was there before: its first magazine was as big as that one's */ P.refillAll(); game.vm.setWeapon(picks[0], 0, false);
    for (const d of picks.slice(1)) if (!P.weapons.some((S) => S.def === d)) { const first = P.active; P.giveWeapon(d); P.switchTo(first); game.vm.setWeapon(P.weapons[first].def, 0, false); }
  }
  // a fresh run: start the renown tally
  if (game.round === 0 && !game.metaRun) {
    game.metaRun = true; Meta.beginRun();
    // what each class carries in from the start: the sniper has a sniper rifle on the back as well as the starting gun,
    // and the brawler brings a katana instead of a knife
    if (P.cls.id === 'sniper') { const si = game.data.weapons.findIndex((w) => w.name === Meta.gunNow('Intervention')), first = P.active; if (si > 0 && !P.weapons.some((S) => S.def === si)) { P.giveWeapon(si); P.switchTo(first); game.vm.setWeapon(P.weapons[first].def, 0, false); } }
    if (P.cls.id === 'brawler') { const ki = MELEE.findIndex((m) => /katana/i.test(m.name)); if (ki >= 0) P.meleeDef = ki; }
  }
  if (Net.role === 'client') Net.setReady(false);
  game.touch = TOUCH;
  if (Net.role === 'client' && game.round === 0) { const a = Math.random() * 6.28; P.pos.x += Math.cos(a) * 130; P.pos.z += Math.sin(a) * 130; }   // don't spawn inside the host
  start();
}
// The party, standing in a row at the top of the lobby, each as they look right now. It is drawn with the character
// screen's renderer (one preview context for the page) and copied onto the lobby's own canvas.
let lineScene = null, lineCam = null, lineT = 0, lineW = 0, lineCv = null, lineN = 0; const lineChars = [];
function tickLineup(dt) {
  const cv = lobby.querySelector('#lbline');
  if (!cv || lobby.style.display !== 'block' || locker.style.display === 'block') return;
  ensureLock(); if (!lockR) return;
  if (!lineScene) { lineScene = new THREE.Scene(); lineCam = new THREE.PerspectiveCamera(24, cv.width / cv.height, 10, 6000); }
  const list = (Net.active ? Net.lobbyList() : [{ name: (lobby.querySelector('#lname') || {}).value || Net.name || 'Player', me: true, look: Meta.lookStr() }]).slice(0, 4);
  const n = list.length, gap = 170, fresh = lineCv !== cv || lineN !== n; lineCv = cv; lineN = n;
  list.forEach((p, i) => {
    const look = p.look || Meta.lookStr(), C = lineChars[i];
    if (C && C.look !== look && !p.me) {   // (NOTES 591) a friend at his wardrobe: when he has settled on something, and a bit of it in each picture
      if (C.next !== look) { C.next = look; C.nextAt = performance.now(); if (C.job) { C.job.off = true; C.job = null; } }
      if (!C.job && performance.now() - C.nextAt > 700) { const J = C.job = soon(atEaseSteps(parseLook(look), 'Lawman'), (ch) => { if (lineChars[i] !== C) { dropCharacter(ch); return; } dropCharacter(C.ch); lineScene.add(ch); C.ch = ch; C.look = look; C.job = null; C.next = null; lineW = 1; }, () => { C.look = look; C.job = null; }); void J; }
    } else if (!C || C.look !== look) { if (C) { if (C.job) C.job.off = true; dropCharacter(C.ch); } /* (NOTES 553) and its shapes with it: they were left on the card at each change of clothes */ const ch = atEase(parseLook(look), p.me ? undefined : 'Lawman'); lineScene.add(ch); lineChars[i] = { ch, look }; lineW = 1; }
    const ch = lineChars[i].ch; ch.position.set((i - (n - 1) / 2) * gap, 0, 0); ch.visible = true; lineChars[i].name = p.name; lineChars[i].me = p.me;
  });
  for (let i = n; i < lineChars.length; i++) if (lineChars[i]) lineChars[i].ch.visible = false;
  lineT += dt; if ((lineW += dt) < 0.03 && !fresh) return; lineW = 0;   // (NOTES 537) thirty pictures a second are plenty for gnomes who stand about, and leave the machine to the page
  for (let i = 0; i < n; i++) { const ch = lineChars[i].ch; ch.rotation.y = Math.sin(lineT * 0.5 + i * 1.7) * 0.35; animateCharacter(ch, lineT + i * 0.8, 0, { preview: true }); poseHeld(ch, 0, 0, true); }
  const tall = Math.max(...lineChars.slice(0, n).map((c) => (c.ch.userData.rig && c.ch.userData.rig.topY) || 220)) + 20, span = (n - 1) * gap + 180;
  const dist = Math.max(tall * 2.4, span * 1.9 / (cv.width / cv.height));
  lineCam.position.set(0, tall * 0.52, dist); lineCam.lookAt(0, tall * 0.46, 0); lineCam.aspect = cv.width / cv.height; lineCam.updateProjectionMatrix();
  sizeTo(lockR, cv.width, cv.height, 1); lockR.render(lineScene, lineCam);
  const x = cv.getContext('2d'); x.clearRect(0, 0, cv.width, cv.height); x.drawImage(lockCanvas, 0, 0, cv.width, cv.height);
  // names under the feet
  x.textAlign = 'center'; x.font = '900 26px "Nunito", sans-serif';
  for (let i = 0; i < n; i++) {
    const v = new THREE.Vector3((i - (n - 1) / 2) * gap, -6, 0).project(lineCam), sx = (v.x * 0.5 + 0.5) * cv.width, sy = Math.min(cv.height - 10, (-v.y * 0.5 + 0.5) * cv.height + 34);
    x.fillStyle = '#1e150c'; const t = String(lineChars[i].name || '').slice(0, 14), w = x.measureText(t).width + 18; x.beginPath(); x.roundRect(sx - w / 2, sy - 27, w, 36, 12); x.fill();
    x.fillStyle = lineChars[i].me ? '#ffcd5a' : '#f2e8d5'; x.fillText(t, sx, sy);
  }
}
function tickLobby(dt) {
  tickLineup(dt);
  if (lobby.style.display !== 'block') return;
  lobbyTimer -= dt; if (lobbyTimer > 0) return; lobbyTimer = 0.4;
  if (Net.role === 'client') {
    if (Net.hostStarted()) { beginRun(); return; }
    if (!Net.hostHere()) { Net.leave(); lobbyMsg = 'The host closed the lobby.'; renderLobby(); return; }
  }
  const sig = Net.hostMap() + '|' + Net.role + '|' + (Net.active ? Net.lobbyList().map((p) => p.name + (p.rdy ? '+' : '')).join(',') : '') + '|' + !!Net.lobby + '|' + Net.tried + '|' + JSON.stringify(Net.hostRunInfo());
  if (sig !== lobbySig) { lobbySig = sig; renderLobby(); }
}
lobby.addEventListener('click', (e) => e.stopPropagation());
Net.init().then(() => { Net.tried = true; });
// ---- the title: a film behind the name and the menu (NOTES 581, title_film.js). The town stands behind it, unseen: it is drawn a few times under the loading screen, so that Play finds
// everything on the graphics card, and then not at all
const film = new TitleFilm(title); let titleWarm = 0;
function titleScene() {
  if (!game || !game.villageRT) return;
  try { game.player.setBody(Meta.look()); game.villageRT.enter(); game.vm.hidden = true; } catch (e) { console.warn('title scene', e); }
  titleWarm = TEST && !window.__curtain ? 4 : 0; film.start(); setTimeout(() => { if (mode === 'title' && game && game.built) readyTown(false); }, 700);
}
// (NOTES 606) The town is got ready as a level is (loadLevel): its walls are gone through once, what it is painted with is made, one of every sort is drawn and there is a look round to all four sides, so that the graphics card has all it needs. It happens
// behind the title's film, or behind the bar as you come home. It had none of that: for the first moments in town the picture stood still, again and again
let townJob = null, townGo = false; const townDone = () => !!townJob && townJob.G === game && townJob.done;
function readyTown(hold, tell) {
  const G = game, V = G && G.villageRT; if (!V || !V.A || RANGE || (TEST && !window.__curtain)) return Promise.resolve(); if (townJob && townJob.G === G && !townJob.off) { if (tell) townJob.tell = tell; return townJob.p; }
  const J = (townJob = { G, done: false, off: false, tell: tell || (() => {}), look: '', wait: false }), P = G.player, gone = () => game !== G || townJob !== J || !V.on || (!hold && mode !== 'title'); if (hold) holdOn = true;
  J.p = (async () => {
    try {
      if (!V.on) { P.setBody(Meta.look()); V.enter(); } P.setClass(Meta.cls()); G.vm.hidden = true; J.look = Meta.lookStr() + '|' + Meta.cls(); if (G.env) G.env.at = true; await paint(); if (gone()) return;
      const idle = { fwd: 0, right: 0, sprint: false, slideHeld: false, fire: false, aim: false, lookX: 0, lookY: 0, jump: 0, slide: 0, slideUp: 0, dash: 0, grapple: 0, reload: 0, interact: 0, back: 0, next: 0, prev: 0, gun1: 0, gun2: 0, gun3: 0, firePressed: 0, ping: 0 };
      audio.hush = true; audio.music = () => {}; try { for (let i = 0; i < 3; i++) G.step(1 / 60, { ...idle, choice: [0, 0, 0, 0] }); } finally { audio.hush = false; delete audio.music; } J.tell(0.1); await paint(); if (gone()) return;
      if (!hold) try { ensureLock(); lockAhead(); } catch (e) { console.warn('lock', e); }   // (the wardrobe's figure has a card of its own to ask for: here, not in town)
      const w = await warmLevel(G, (k) => J.tell(0.1 + 0.6 * k), true, hold || townGo ? 60 : 5); if (gone()) return; const yaw = P.yaw, pitch = P.pitch; SunShadow.pace = 400;
      for (let k = 1; k <= 5; k++) { P.yaw = yaw + k * Math.PI / 2; P.pitch = 0; P.updateCamera(0.016); G.render(); SunShadow.still = Math.max(SunShadow.still || 0, 0.5); J.tell(0.7 + 0.06 * k); await paint(); if (gone()) return; } P.yaw = yaw; P.pitch = pitch; P.updateCamera(0.016); G.render(); J.done = true; window.__town = w;
    } catch (e) { console.error(e); } finally { SunShadow.pace = 0; if (hold) { holdOn = false; last = performance.now(); } if (!J.done) J.off = true; }
  })();
  return J.p;
}
function endTitle() { film.stop(); if (game && game.village && game.village.on) game.world.showChunk(VILLAGE_IDX); }
// one of the four looks over the town that nobody sees
function titleCam(dt) {
  const V = game && game.villageRT; if (!V || !V.on) return false; const S = [[130, -3380, 240, 0, -100, 240], [-180, -1690, 340, 0, 0, 190], [-375, -125, 280, -1620, -560, 180], [375, -1560, 340, 1350, -3000, 150]][titleWarm & 3], [x, z] = V.w(S[0], S[1]), [tx, tz] = V.w(S[3], S[4]);
  const C = game.camera; C.position.set(x, S[2], z); C.lookAt(tx, S[5], tz); C.updateMatrixWorld(); try { V.tick(dt); game.fx.update(dt); } catch (err) { /* the town keeps still */ } return true;
}
if (TEST) window.__creator = () => { creating = true; lockPage = 'cls'; locker.style.display = 'block'; renderLocker(); };
let creating = false;   // the first PLAY makes your gnome first (NOTES 137)
// ---- playing with friends, from the pause and settings menu (NOTES 137): host a lobby and share its code, or join one.
// Friends who join follow the host: when the host goes through the Way Down, they come too.
let partyMsg = '', partyBusy = false;
function renderParty() {
  const el = pauseEl.querySelector('#pparty'); if (!el) return;
  const a = document.activeElement; if (a && el.contains(a) && a.tagName === 'INPUT') return;   // do not wipe what is being typed
  const e2 = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  let h = '<h3 class="psec">Play with friends</h3>';
  if (!Net.lobby) h += `<p class="pdim">${Net.tried ? 'Playing with friends is not available in this view.' : 'Connecting...'}</p>`;
  else if (!Net.active) h += `<div class="pprow"><label>Your name <input id="ppname" maxlength="16" value="${e2(myName())}"></label></div><div class="pprow"><button id="ppinvite">Invite friends</button><span>Opens a lobby and gives you a code to share.</span></div><div class="pprow"><input id="ppcode" maxlength="8" placeholder="Code" autocapitalize="characters" autocomplete="off"><button id="ppjoin">Join</button><span>Type a friend's code.</span></div>`;
  else h += `<div class="ppcode"><span>Lobby code</span><b>${e2(Net.code)}</b></div><div class="pplist">${Net.lobbyList().map((q) => `<div><b>${e2(q.name)}</b><i>${q.host ? 'Host' : ''}${q.me ? (q.host ? ', you' : 'You') : ''}</i></div>`).join('')}</div><div class="pprow"><button id="ppleave">${Net.role === 'host' ? 'CLOSE LOBBY' : 'LEAVE LOBBY'}</button><span>${Net.role === 'host' ? 'Friends type this code under Play with friends and press JOIN.' : 'You go down with the host.'}</span></div>`;
  if (partyMsg) h += `<p class="pmsg">${e2(partyMsg)}</p>`;
  morph(el, h);   // (NOTES 537)
  const q = (s) => el.querySelector(s), stop = (x) => { if (x) x.onkeydown = x.onkeyup = (e) => e.stopPropagation(); };
  stop(q('#ppname')); stop(q('#ppcode'));
  const nm = () => { const n = q('#ppname'); if (n) { try { localStorage.setItem('dmh-name', n.value || 'Player'); } catch (err) { /* private mode */ } } return myName(); };
  if (q('#ppname')) q('#ppname').onchange = nm;
  if (q('#ppinvite')) q('#ppinvite').onclick = async (e) => { e.stopPropagation(); if (partyBusy) return; partyBusy = true; partyMsg = 'Opening your lobby...'; const n = nm(); renderParty(); try { await Net.host(n); partyMsg = ''; } catch (err) { partyMsg = 'Could not open a lobby right now.'; } partyBusy = false; renderParty(); };
  if (q('#ppjoin')) q('#ppjoin').onclick = async (e) => { e.stopPropagation(); if (partyBusy) return; partyBusy = true; const n = nm(), code = q('#ppcode').value; partyMsg = 'Joining...'; renderParty(); try { await Net.join(code, n); partyMsg = 'Joined. You go down with the host.'; } catch (err) { partyMsg = err && err.message === 'code' ? 'Enter the lobby code your friend sees.' : 'No lobby found with that code.'; } partyBusy = false; renderParty(); };
  if (q('#ppleave')) q('#ppleave').onclick = (e) => { e.stopPropagation(); Net.leave(); partyMsg = ''; renderParty(); };
}
setInterval(() => { if (pauseEl.style.display === 'flex') renderParty(); }, 1000);   // the party list changes as friends come and go
document.getElementById('playbtn').addEventListener('click', (e) => { e.stopPropagation(); if (!game) return; if (!Meta.created()) { creating = true; lockPage = 'cls'; locker.style.display = 'block'; renderLocker(); return; } goVillage(); });
if (window.gnomeApp) { const b = document.createElement('button'); b.id = 'quitbtn'; b.textContent = 'Quit game'; b.addEventListener('click', (e) => { e.stopPropagation(); Meta.save(); window.gnomeApp.quit(); }); document.querySelector('#title .menu').appendChild(b); }
document.getElementById('setbtn').addEventListener('click', (e) => { e.stopPropagation(); pauseEl.classList.add('menu'); renderParty(); pauseEl.querySelector('h2').textContent = 'SETTINGS'; pauseEl.querySelector('#presume').textContent = 'DONE'; pauseEl.style.display = 'flex'; });
// (the CHARACTER button is gone from the title: the wardrobe is in town, and the first PLAY makes your gnome, NOTES 137)
hudCanvas.addEventListener('click', () => {
  if (!game) return;
  if (game.player.dead && !game.coopDown && game.time - (game.deathTime || 0) > 2) { restartRun(); return; }
});
document.addEventListener('pointerlockchange', () => {
  if (TEST || lockFailed) return;
  if (!document.pointerLockElement && mode === 'play' && !game.player.dead && !TOUCH) { if (hubOK()) hubGo('settings'); else setPaused(true); }
});

// ---- fullscreen with the keyboard held. A page cannot stop Ctrl+W (close the tab), Ctrl+Tab, Ctrl+T or Ctrl+N: the
// browser takes those before the page hears of them. In a fullscreen the page itself asked for, Chromium browsers
// (Chrome, Edge, Opera) let it hold named keys with every modifier, so sliding on Ctrl while moving forward, opening the
// upgrade list or reloading is safe. Esc is not held: it still leaves fullscreen and frees the mouse.
const LOCK_KEYS = ['KeyG', 'KeyW', 'KeyA', 'KeyS', 'KeyD', 'KeyR', 'KeyT', 'KeyN', 'KeyQ', 'KeyE', 'KeyF', 'KeyX', 'KeyV', 'KeyC', 'KeyB', 'KeyH', 'KeyP', 'Tab', 'Space', 'Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5', 'Digit6', 'Digit7', 'Digit8', 'Digit9', 'F3', 'PageUp', 'PageDown'];
const APP = window.gnomeApp || null;   // (NOTES 604) the program for Windows: its own window goes full screen, and there is a way to quit
const fsOn = () => (APP ? APP.full() : !!document.fullscreenElement);
let ctrlTipped = false;
const canHoldKeys = () => !!(navigator.keyboard && navigator.keyboard.lock);
function holdKeys() {
  try { if (canHoldKeys()) { if (fsOn()) navigator.keyboard.lock(LOCK_KEYS).catch(() => {}); else navigator.keyboard.unlock(); } } catch (e) { /* not allowed here */ }
  const b = document.getElementById('pfull'); if (b) b.textContent = 'Fullscreen: ' + (fsOn() ? 'ON' : 'OFF');
}
async function setFullscreen(on, quiet) {
  if (APP) { APP.setFull(on); setTimeout(holdKeys, 350); return; }
  try {
    if (on && !fsOn()) await document.documentElement.requestFullscreen({ navigationUI: 'hide' });
    else if (!on && fsOn()) await document.exitFullscreen();
  } catch (e) { if (!quiet) hud.toast('Fullscreen isn’t available here', '#ffcd5a'); }
  holdKeys();
}
document.addEventListener('fullscreenchange', holdKeys);

// ---- pause / settings panel
const pauseEl = document.getElementById('pause');
function applySettings() {
  if (game) { game.settings.fov = settings.fov || 100; game.settings.shake = settings.shake ?? 1; game.settings.glow = settings.glow ?? 1; game.settings.shadows = settings.shadows ?? 1; }
  audio.setMasterVol(settings.volume ?? 0.8); audio.setSfxVol(settings.sfx ?? 1); audio.setMusicVol(settings.music ?? 0.5);
  try { applyPerf(); } catch (e) { /* called before the governor exists: it applies itself on the first frame */ }
}
function setPaused(p) {
  pauseEl.classList.remove('menu'); pauseEl.querySelector('h2').textContent = 'Paused'; pauseEl.querySelector('#presume').textContent = 'Resume';
  if (p) { mode = 'paused'; keys.clear(); mouseL = mouseR = false; stick.x = stick.y = 0; touchFire = false; }
  else { mode = 'play'; if (settings.fullscreen && !fsOn() && !APP) setFullscreen(true, true); requestLock(); }
  pauseEl.style.display = p ? 'flex' : 'none';
  pauseEl.classList.toggle('town', !!(p && game && game.villageRT && game.villageRT.on));   // Reset Progress shows in town too, never mid-level
  if (p) renderParty();
}
const SLIDERS = [['sens', 'Mouse sensitivity', 0.02, 0.5, 0.01, 0.11], ['fov', 'Field of view', 80, 120, 1, 100], ['volume', 'Master volume', 0, 1, 0.05, 0.8], ['sfx', 'Sound effects', 0, 1, 0.05, 1], ['music', 'Music', 0, 1, 0.05, 0.5], ['shake', 'Screen shake', 0, 1.5, 0.1, 1], ['glow', 'Light glow', 0, 1.5, 0.1, 1], ['shadows', 'Sun shadows', 0, 1, 1, 1], ['perf', 'Performance', 0, 2, 1, 0]];
const SET_GROUPS = [['Controls', ['sens', 'fov']], ['Sound', ['volume', 'sfx', 'music']], ['Picture', ['glow', 'shadows', 'shake', 'perf']]];
const fmtSet = (k, v) => { v = parseFloat(v); if (k === 'shadows') return v >= 0.5 ? 'On' : 'Off'; if (k === 'perf') return ['Auto', 'Best graphics', 'Fastest'][Math.round(v)] || 'Auto'; return k === 'fov' ? `${Math.round(v)}°` : k === 'sens' ? (v * 100).toFixed(0) : `${Math.round(v * 100)}%`; };
const sliderHtml = (k) => { const [, label, mn, mx, st] = SLIDERS.find((s) => s[0] === k); return `<label><span>${label}</span><input type="range" data-k="${k}" min="${mn}" max="${mx}" step="${st}"><b></b></label>`; };
levelDoneInit(() => game, () => { if (game && game.victory) { game.victory = false; if (game.levelDone) restartRun(true); } }, () => { if (mode === 'play' || mode === 'paused') { setPaused(false); panelIn(); } });   // (NOTES 477) the recap: the mouse is yours again, to scroll it and to press its button
menusTheme(); pauseEl.innerHTML = '<div class="pbox uk-cab">' + ukCorners() + '<div class="phd"><h2>Paused</h2><div class="ptabs"><button data-pt="set" class="on">Settings</button><button data-pt="party">Friends</button><button data-pt="music">Music</button></div></div>'
  // three pages (NOTES 141): the settings, playing with friends, and music. Same controls as before, laid out in cards
  + '<div class="pcols"><div class="ppane set">'
  + '<div class="pgrid">' + SET_GROUPS.map(([t, ks]) => `<div class="pcard"><h3 class="psec">${t}</h3>` + ks.map(sliderHtml).join('') + '</div>').join('')
  + `<div class="pcard"><h3 class="psec">Screen and tips</h3><div class="pfs"><button id="pfull">Fullscreen: off</button><span>${window.gnomeApp ? 'F11 does the same.' : canHoldKeys() ? 'Also stops Ctrl+W from closing the tab while you slide.' : 'Slide with C. In this browser, Ctrl+W can close the tab.'}</span></div><div class="pfs"><button id="ptips">Show tips again</button><span>Show every tip again.</span></div></div></div>`
  + '<div class="pcard preset-row"><h3 class="psec">Progress</h3><div class="pfs"><button id="preset" class="danger">Reset progress</button><span>Erases all progress. Settings stay.</span></div><div class="pfs"><button id="psaveout">Back up save</button><button id="psavein">Restore save</button><input id="psavefile" type="file" accept=".json,application/json" hidden><span id="psaven">Your progress is saved in this browser. Clearing site data erases it, so keep a backup.</span></div></div>'
  + '</div><div class="ppane party"><div class="pcard"><div id="pparty"></div></div></div>'
  + '<div class="ppane music"><div class="pcard pradio"><div class="prh"><h3 class="psec">Radio</h3><span id="prn"></span><button id="pradd">Add songs</button><button id="prclr">Clear</button><input id="prfile" type="file" multiple accept="audio/*,.mp3,.ogg,.wav,.m4a,.flac" hidden></div><div id="prlist"></div><p>← restarts the song, → skips. Songs stay in this browser. In co-op, everyone hears the host’s radio.</p></div>'
  + `<div class="pcard"><h3 class="psec">Menu song</h3><div class="pfs"><button id="pmenu">Choose file</button><button id="pmenuclr">Clear</button><span id="pmenun"></span><input id="pmenufile" type="file" accept="audio/*,.mp3,.ogg,.wav,.m4a,.flac" hidden></div></div></div></div>`
  + '<div class="pbtns"><button id="presume">Resume</button><button id="prestart">Back to the village</button><button id="pquit">Quit to title</button></div></div>';
pauseEl.dataset.tab = 'set';
pauseEl.querySelectorAll('.ptabs [data-pt]').forEach((b) => { b.onclick = (e) => { e.stopPropagation(); pauseEl.dataset.tab = b.dataset.pt; pauseEl.querySelectorAll('.ptabs [data-pt]').forEach((x) => x.classList.toggle('on', x === b)); if (b.dataset.pt === 'party') renderParty(); }; });
{ // starting over: unlocks, gun levels, cosmetics, your character, the Descent's deeds and ascensions all go. Your
  // name and settings stay. Two presses: the first arms it for six seconds.
  { const out = pauseEl.querySelector('#psaveout'), inn = pauseEl.querySelector('#psavein'), f = pauseEl.querySelector('#psavefile'), note = pauseEl.querySelector('#psaven');   // (NOTES 300)
    out.onclick = (e) => { e.stopPropagation(); try { const blob = new Blob([Meta.exportSave()], { type: 'application/json' }), a = document.createElement('a'), d = new Date(); a.href = URL.createObjectURL(blob); a.download = `gnomes-with-guns-save-${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}.json`; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); note.textContent = 'Backup saved to your downloads.'; } catch (err) { note.textContent = 'This page couldn’t save the file.'; } };
    let pend = null;
    inn.onclick = (e) => { e.stopPropagation(); if (pend) { const err = Meta.importSave(pend); pend = null; if (err) { note.textContent = err; inn.textContent = 'Restore save'; return; } try { location.reload(); } catch (x) { note.textContent = 'Restored. Reload the page to use it.'; } return; } f.click(); };
    f.onchange = () => { const F = f.files && f.files[0]; f.value = ''; if (!F) return; F.text().then((t) => { let ok = false; try { const o = JSON.parse(t); ok = o && o.game === 'gnomes-with-guns'; } catch (x) { /* not json */ } if (!ok) { note.textContent = 'That file isn’t a Gnomes with Guns save.'; return; } pend = t; inn.textContent = 'Press again to replace my progress'; note.textContent = `${F.name}: the backup will replace all of your current progress.`; }); };
  }
  const b = pauseEl.querySelector('#preset'); let armed = 0;
  b.onclick = (e) => { e.stopPropagation(); if (!armed) { armed = setTimeout(() => { armed = 0; b.textContent = 'Reset progress'; }, 6000); b.textContent = 'Press again to erase everything'; return; }
    clearTimeout(armed); armed = 0; Meta.reset(); try { location.reload(); } catch (err) { /* not allowed here: carry on with the fresh save */ } progBadge(); };
}
pauseEl.querySelectorAll('input[type=range]').forEach((el) => {
  const def = SLIDERS.find((s) => s[0] === el.dataset.k)[5];
  el.value = settings[el.dataset.k] ?? def; el.nextElementSibling.textContent = fmtSet(el.dataset.k, el.value);
  el.oninput = () => { settings[el.dataset.k] = parseFloat(el.value); el.nextElementSibling.textContent = fmtSet(el.dataset.k, el.value); applySettings(); saveSettings(); };
});
{ // the radio's shelf
  const R = audio.radio, n = pauseEl.querySelector('#prn'), list = pauseEl.querySelector('#prlist'), file = pauseEl.querySelector('#prfile');
  const draw = () => { n.textContent = R.tracks.length ? `${R.tracks.length} song${R.tracks.length > 1 ? 's' : ''}` : 'empty'; list.textContent = ''; for (const T of R.tracks) { const d = document.createElement('div'); d.textContent = T.title; if (R.cur >= 0 && R.tracks[R.cur] === T) d.className = 'on'; list.appendChild(d); } };
  R.onChange = draw; draw();
  pauseEl.querySelector('#pradd').onclick = () => file.click();
  file.onchange = async () => { n.textContent = 'loading\u2026'; await R.addFiles([...file.files]); file.value = ''; draw(); };
  pauseEl.querySelector('#prclr').onclick = () => { R.clear(); };
  // the main-menu song: chosen once, kept in this browser, played whenever the title screen or the lobby is up
  const mAudio = document.createElement('audio'); mAudio.loop = true; let mUrl = '', mFor = null;
  const BUILT_IN = { url: 'menu_song.mp3', title: 'Lucky You' };   // the game's own menu song; a file the player picks takes its place
  const mName = pauseEl.querySelector('#pmenun'), mFile = pauseEl.querySelector('#pmenufile');
  const mSync = () => {
    const S = R.menuSong || BUILT_IN; mName.textContent = R.menuSong ? R.menuSong.title : 'Lucky You (built in)  -  pick a file to use your own';
    const want = !!S && title.style.display !== 'none' && document.body.classList.contains('ready') && !document.hidden;   // the title screen only: the village and the Way Down have their own music
    if (S !== mFor) { mAudio.pause(); mGain = 0; if (mUrl) URL.revokeObjectURL(mUrl); mUrl = S && S.data ? URL.createObjectURL(new Blob([S.data], { type: S.type || 'audio/mpeg' })) : ''; mAudio.src = S && S.url ? S.url : mUrl; mFor = S || null; }
    mWant = want;
    if (want && mAudio.paused) { mGain = 0; mAudio.volume = 0; if (S === BUILT_IN) { try { mAudio.currentTime = film.songStart(); } catch (e) { /* not known yet how long it is */ } } mAudio.play().catch(() => { /* waits for the first click */ }); }
  };
  // the song never cuts: it swells in over a second and a half when a menu comes up and falls away as the game takes over
  let mWant = false, mGain = 0, mLast = performance.now();
  setInterval(() => {
    const now = performance.now(), dt = Math.min(0.2, (now - mLast) / 1000); mLast = now; film.follow(mFor === BUILT_IN ? mAudio : null);
    if (mAudio.paused && !mWant) { mGain = 0; return; }
    mGain = mWant ? Math.min(1, mGain + dt / 1.6) : Math.max(0, mGain - dt / 1.1);
    const e = mGain * mGain * (3 - 2 * mGain);
    mAudio.volume = Math.max(0, Math.min(1, (audio.musicVol ?? 0.5) * 0.4 * e));
    if (!mWant && mGain <= 0 && !mAudio.paused) mAudio.pause();
  }, 40);
  setInterval(mSync, 200); window.addEventListener('pointerdown', mSync); R.ready.then(mSync); window.__menuSong = () => ({ t: +mAudio.currentTime.toFixed(3), paused: mAudio.paused, vol: +mAudio.volume.toFixed(2) });   /* tests */
  pauseEl.querySelector('#pmenu').onclick = () => mFile.click();
  mFile.onchange = async () => { mName.textContent = 'loading\u2026'; await R.setMenu(mFile.files[0]); mFile.value = ''; mSync(); };
  pauseEl.querySelector('#pmenuclr').onclick = async () => { await R.clearMenu(); mSync(); };
  new MutationObserver(() => { if (pauseEl.style.display !== 'none') draw(); }).observe(pauseEl, { attributes: true, attributeFilter: ['style'] });
}
pauseEl.querySelector('#ptips').onclick = (e) => { Meta.tipsReset(); Meta.save(); e.target.textContent = 'TIPS WILL SHOW AGAIN'; };
pauseEl.querySelector('#presume').onclick = () => { if (pauseEl.classList.contains('menu')) { pauseEl.classList.remove('menu'); pauseEl.style.display = 'none'; } else setPaused(false); };
addEventListener('keydown', (e) => { if (e.code === 'Escape' && pauseEl.classList.contains('menu') && pauseEl.style.display === 'flex') { e.preventDefault(); e.stopPropagation(); pauseEl.querySelector('#presume').click(); } });   // Settings on the title: Escape closes them
pauseEl.querySelector('#pfull').onclick = () => { const on = !fsOn(); settings.fullscreen = on; saveSettings(); setFullscreen(on); };
pauseEl.querySelector('#pquit').onclick = () => { hubOff(); pauseEl.style.display = 'none'; restartRun('title'); };
pauseEl.querySelector('#prestart').onclick = () => { pauseEl.style.display = 'none'; restartRun(); };   // home to the village
addEventListener('keydown', (e) => { if (e.code === 'KeyP' && game && mode === 'play' && !game.player.dead) { if (document.pointerLockElement) document.exitPointerLock(); setPaused(true); } });

// ---- a fresh game on the same renderer, audio and assets (a restart, or a different map)
async function rebuildGame(mapId) {
  title.style.display = 'flex'; progBadge(); document.body.classList.remove('ready'); progress(0.1, true);
  await loadCreaturePack(MAPS[mapId].pack); progress(0.4); await paint();
  hud.quiet(); hud.floaters = []; hud.helpT = 99;
  game = new Game(renderer, audio, hud, mapId);
  game.settings = Object.assign(game.settings, settings); game.gunThumb = (n) => modelThumb('gun', n);
  game.onLoad = async (p) => { progress(0.4 + 0.58 * p); await paint(); };
  await game.build();
  window.__dmh = game;
  progress(1); document.body.classList.add('ready'); title.style.display = 'none';
}
let restarting = false;
// (NOTES 362) A game left behind kept everything it had put on the GPU: about 60 meshes and 5 textures a trip home,
// so a long session grew until the tab gave out. This frees them. Anything the new game shares (a model, the creature
// atlas) is simply sent to the GPU again the next time it is drawn.
function disposeGame(G) {
  if (!G || G === game) return; const seen = new Set();
  const kill = (o) => { if (!o || seen.has(o) || typeof o.dispose !== 'function') return; seen.add(o); try { o.dispose(); } catch (e) { /* already gone */ } };
  const mat = (m) => { if (!m || seen.has(m)) return; for (const k in m) { const v = m[k]; if (v && v.isTexture) kill(v); }
    if (m.uniforms) for (const u of Object.values(m.uniforms)) { const v = u && u.value; if (v && v.isTexture) kill(v); else if (Array.isArray(v)) v.forEach((x) => x && x.isTexture && kill(x)); }
    kill(m); };
  for (const sc of [G.scene, G.vm && G.vm.scene]) { if (!sc) continue;
    const walk = (o) => { if (o.userData.kept) return; /* (NOTES 553) goes along into the next town (village.js) */ kill(o.geometry); if (Array.isArray(o.material)) o.material.forEach(mat); else mat(o.material); if (o.isInstancedMesh || o.isBatchedMesh) kill(o); if (o.skeleton) kill(o.skeleton); for (const c of o.children) walk(c); }; walk(sc);
    if (sc.background && sc.background.isTexture) kill(sc.background); if (sc.environment && sc.environment.isTexture) kill(sc.environment); }
  const B = G.bloom; if (B) { for (const t of [B.A, B.B, B.C, B.D, B.E]) kill(t); for (const m of [B.bright, B.blur, B.mix, B.copy]) mat(m); kill(B.quad && B.quad.geometry); }
  if (G.turf) G.turf.dispose(); if (B && B.F) kill(B.F);
  try { renderer.renderLists.dispose(); } catch (e) { /* nothing cached */ }
}
async function restartRun(toMenu) {
  if (restarting) return; restarting = true;
  if (game && game.pickups && game.descent && !(game.villageRT && game.villageRT.on)) { try { game.pickups.collectLoot(); } catch (e) { /* the run is over either way */ } }   // leaving a level any way at all: the loot still lying there is yours
  if (toMenu === 'title' && Net.active) Net.leave();   // home to the village keeps the party together; the title ends it
  hubOff(); vui.close(); vmode = ''; locker.style.display = 'none'; lobby.style.display = 'none';
  mode = 'title'; title.style.display = 'flex'; progBadge(); document.body.classList.remove('ready'); progress(0.1, true);
  await paint();
  hud.quiet(); hud.floaters = []; hud.helpT = 99;
  const DSC = Math.max(0, MAPS.findIndex((M) => M.mode === 'descent'));
  if (MAPS[DSC].pack) await loadCreaturePack(MAPS[DSC].pack);
  progress(0.4); await paint();
  const oldGame = game; try { const D0 = oldGame && oldGame.descent; if (D0 && D0.rule) { D0.rule.dispose(); D0.rule = null; } } catch (e) { console.warn('level', e); }   // (NOTES 553) the level puts its own things away: one that had hung something on the map, which all games share, was kept in memory for good, and the whole game with it
  game = new Game(renderer, audio, hud, DSC);
  game.settings = Object.assign(game.settings, settings); game.gunThumb = (n) => modelThumb('gun', n);
  game.onLoad = async (p) => { progress(0.4 + 0.4 * p); await paint(); };
  await game.build();
  window.__dmh = game;
  disposeGame(oldGame);   // (NOTES 362) the last level's meshes and textures leave the GPU
  if (toMenu !== 'title') await readyTown(true, (k) => progress(0.82 + 0.18 * k));
  progress(1); document.body.classList.add('ready'); restarting = false;
  if (toMenu === 'title') { if (TOUCH) document.getElementById('touch').style.display = 'none'; if (document.pointerLockElement) document.exitPointerLock(); audio.music('off'); titleScene(); return; }
  enterVillage();
}
// ---- Thimblewick: PLAY puts you in the village (built into the Descent's map); runs start at the Way Down
let vmode = '';   // which village window has the mouse: 'gate', 'wardrobe', or '' (the shop, board and casino are vui's)
function panelIn() { mode = 'craft'; keys.clear(); mouseL = mouseR = false; stick.x = stick.y = 0; touchFire = false; if (document.pointerLockElement) document.exitPointerLock(); }
function panelOut() { if (hubSwitch) return; hubAt = ''; shell.hide(); if (mode === 'craft') { mode = 'play'; keys.clear(); mouseL = mouseR = false; requestLock(); } if (game && game.villageRT && game.villageRT.on) autoUnlock(250); }
function enterVillage() {
  if (!game || !game.villageRT) return;
  if (townDone() && game.villageRT.on && townJob.look === Meta.lookStr() + '|' + Meta.cls()) game.villageRT.spawn(); else { game.player.setBody(Meta.look()); game.player.setClass(Meta.cls()); game.villageRT.enter(); }
  title.style.display = 'none'; lobby.style.display = 'none'; locker.style.display = 'none';
  start(); game.vm.hidden = true;
  autoUnlock(600);
  if (LEVELS && levels().length > 25 && Meta.levelsCleared() >= 25 && !Meta.tipSeen('dwarves')) { Meta.tipMark('dwarves'); Meta.newsPut('dwarves'); }   // (NOTES 569)
  const notes = Meta.takeNotes();   // (NOTES 274) a one-off message (a change to the game) comes before the usual tips
  if (notes.length) hud.tip(notes.join(' '));
  else if (!Meta.tipSeen('village1')) { Meta.tipMark('village1'); hud.tip('Welcome to Thimblewick. Press Tab for the menu, or walk up to a shop and press F.'); Meta.tipMark('records1'); }
  else if (!Meta.tipSeen('records1')) { Meta.tipMark('records1'); hud.tip('Penwick’s Hall of Records shows your mastery level, your challenges and their rewards.'); }
  else if (!Meta.tipSeen('town1')) { Meta.tipMark('town1'); hud.tip('Clearing levels opens more places in town: the Training Yard, the Jeweler, the Lectern and others.'); }
}
// (NOTES 407) what opened with the last level, shown once you are back in town with nothing else in front of you
let newsT = 0;
function newsTick(dt) {
  if (!game || !game.villageRT || !game.villageRT.on || mode !== 'play' || hubAt || unlockShowing() || !Meta.news().length || document.hidden) { newsT = 0; return; }
  if ((newsT += dt) < 1.1) return; newsT = 0; const id = Meta.newsTake(), K = CLASSES.find((c) => c.id === id);
  if (!K && !['trainer', 'forge', 'lectern', 'dwarves'].includes(id)) return;
  panelIn(); showUnlock(id, { cls: K, play: (n, v, p) => audio.play(n, v, p), pick: (c) => { Meta.setCls(c); if (game.round === 0) { game.player.setClass(c); } hud.toast(`You’re playing the ${K.name} now.`, K.hex); }, go: (k) => { if (id === 'dwarves') Meta.setLevelPick(26);   /* (NOTES 585) straight to the other board */ mode = 'play'; onVillage(k); }, done: (went) => { if (went && !K) return; if (mode === 'craft') { mode = 'play'; keys.clear(); requestLock(); autoUnlock(250); } } });
}
if (TEST) { window.__goVillage = () => goVillage(); window.__restart = (q) => restartRun(q); }
if (TEST) window.__news = (id) => { Meta.newsPut(id); newsT = 9; };
async function goVillage() {
  const DSC = Math.max(0, MAPS.findIndex((M) => M.mode === 'descent'));
  if (!game || game.mapId !== DSC || game.metaRun || game.round > 0 || game.phase === 'GameOver') { await restartRun(false); return; }
  if (townGo) return; if (!townDone() && !RANGE && game.villageRT && game.villageRT.A && (!TEST || window.__curtain)) {   // (NOTES 606) pressed before it is ready: the bar, until it is
    townGo = true; document.body.classList.remove('ready'); progress(0.3, true); try { await readyTown(false, (k) => progress(0.3 + 0.7 * k)); } finally { townGo = false; document.body.classList.add('ready'); } if (mode !== 'title') return;
  }
  enterVillage();
}
const modBench = makeModBench({ onOpen: () => panelIn(), onClose: () => panelOut(), thumb: (n) => (game ? modelThumb('gun', n) : ''), sheet: (n) => (game && game.player && game.player.benchSheet ? game.player.benchSheet(n) : null), sound: (n) => { try { audio.play(n, 0.7); } catch (e) { /* no sound yet */ } } });
if (TEST) window.__modNote = modNote;
if (TEST) import('./variants.js').then((m) => { window.__VARS = m.VARIANTS; });
if (TEST) window.__modBench = modBench;
if (TEST) window.__Turret = Turret;
// anything unlocked is given at once, with the popup (NOTES 127): on coming home, on opening a window, on closing one
addEventListener('keydown', (e) => { if (claimEl.style.display !== 'flex') return; if (e.code === 'Enter' || e.code === 'Space' || e.code === 'KeyF' || e.code === 'Escape') { e.preventDefault(); e.stopPropagation(); const b = claimEl.querySelector('#cok'); if (b) b.click(); } }, true);   // the unlock card closes from the keyboard too
function autoUnlock(delay = 0) { const got = []; for (let k = 0; k < 12; k++) { const L = Meta.claimAll(); if (!L.length) break; got.push(...L); } if (got.length) setTimeout(() => showClaim(got), delay); return got.length; }   // renown from one can reach a rank: keep going
function onVillage(kind, arg) {
  autoUnlock();
  if (kind === 'records') { const R = Meta.claimable(); recTab = 'hall'; }   // open on the page with something waiting
  if (kind === 'shop') kind = 'wardrobe';   // the clothes stall and your own wardrobe are the same page
  if (HUB.some(([id]) => id === kind)) hubGo(kind); else vui.show(kind, arg);
}
// (NOTES 385) the village's one menu (menu_shell.js): every window under one row of tabs
const HUB = [['gate', 'Play'], ['mods', 'Mods'], ['trainer', 'Training', 'trainer'], ['gunshop', 'Jeweler', 'forge'], ['lectern', 'Lectern', 'lectern'], ['wardrobe', 'Wardrobe'], ['records', 'Records'], ['settings', 'Settings']];
let hubAt = '', hubSwitch = false;
const shell = makeShell({
  tabs: () => HUB.map(([id, name, need]) => ({ id, name, shut: need && !Meta.gnomeHome(need) ? `Unlocks when you clear level ${UNLOCK_AT[need]}.` : '', n: id === 'records' ? Meta.claimable().length : id === 'wardrobe' ? Object.keys(COSMETICS).reduce((a, s) => a + COSMETICS[s].filter((I) => Meta.cosNew(s, I.id) && Meta.cosOwned(s, I.id)).length, 0) : 0 })),
  go: (id) => { onVillage(id); try { audio.play('S_UISelect', 0.6); } catch (e) { /* no sound yet */ } }, close: () => { const k = hubAt; hubAt = ''; hubHide(k); panelOut(); }, purse: () => Meta.spores().toLocaleString(), busy: () => claimEl.style.display === 'flex' || (legEl && legEl.style.display === 'flex'),
});
function hubHide(k) {
  hubSwitch = true; abPrev.stop();
  if (k === 'gate') lobby.style.display = 'none';
  else if (k === 'wardrobe') { wardSeen(); if (lockTry) { lockTry = null; lockerRebuild(); } locker.style.display = 'none'; Net.refreshPresence(); if (game && game.round === 0) game.player.setBody(Meta.look()); }
  else if (k === 'mods') modBench.close();
  else if (k === 'settings') { pauseEl.style.display = 'none'; pauseEl.classList.remove('hub'); }
  else if (k) vui.close();
  vmode = ''; hubSwitch = false;
}
function hubGo(kind) {
  if (hubAt === kind) return; claimEl.style.display = 'none';   /* (NOTES 585) the page of new things does not stay standing behind the next one */ if (hubAt) hubHide(hubAt); else if (vui.isOpen()) { hubSwitch = true; vui.close(); hubSwitch = false; } hubAt = kind; panelIn(); shell.show(kind);
  if (kind === 'wardrobe') { vmode = 'wardrobe'; ensureLock(); lockFar = false; if (lockChar) lockerLater(); else lockerRebuild(); lockZoom = 0; lockAt = null; lockSpin = 0.5; lockLook(lockPage); lockNewT = 0; locker.style.display = 'block'; renderLocker(); }
  else if (kind === 'gate') { vmode = 'gate'; lobbyMsg = ''; gateStep = 'run'; gSheet = -1; if (LEVELS && Net.role !== 'client' && Meta.levelsCleared() >= 25 && levels().length > 25 && !Meta.tipSeen('board2')) { Meta.tipMark('board2'); Meta.setLevelPick(Math.max(26, Meta.levelPick())); } if (LEVELS && Net.role !== 'client' && Meta.levelsCleared() >= 35 && levels().length > 35 && !Meta.tipSeen('board3')) { Meta.tipMark('board3'); Meta.setLevelPick(Math.max(36, Meta.levelPick())); }   /* (NOTES 585) the first time there is more than the valley, the map opens on it */ lobby.style.display = 'block'; renderLobby(); requestAnimationFrame(() => { const sel = lobby.querySelector('.lvc.sel'), box = sel && sel.closest('.lvpick'); if (box) box.scrollTop += (sel.getBoundingClientRect().top - box.getBoundingClientRect().top) / UZ.z - box.clientHeight * 0.35; }); }   // open on the level that is next
  else if (kind === 'mods') { let was = Meta.loadout().join(); modBench.show(() => { if (game) game.player.recompute(); const now = Meta.loadout().join(); if (now !== was) { was = now; if (Net.role === 'client' && Net.ready) Net.setReady(false); } }); }   // the Mutation Bench (mods_ui.js)
  else if (kind === 'settings') { setPaused(true); mode = 'craft'; pauseEl.classList.add('hub'); pauseEl.querySelector('h2').textContent = 'Settings'; }
  else vui.show(kind);
}
function hubOff() { abPrev.stop(); if (hubAt) hubHide(hubAt); hubAt = ''; shell.hide(); }
const hubOK = () => !!(game && game.villageRT && game.villageRT.on);

// ---- touch controls: left thumb moves, right thumb looks, buttons for everything else
const TOUCH = !TEST && ('ontouchstart' in window) && matchMedia('(pointer: coarse)').matches;
const stick = { x: 0, y: 0 };
let touchFire = false, touchAim = false, touchJump = false;
if (TOUCH) {
  const T = document.getElementById('touch');
  const btn = (id, label, cls, down, up) => { const b = document.createElement('div'); b.className = 'tb ' + cls; b.textContent = label; b.id = id; T.appendChild(b);
    b.addEventListener('touchstart', (e) => { e.preventDefault(); e.stopPropagation(); down(); b.classList.add('on'); }, { passive: false });
    b.addEventListener('touchend', (e) => { e.preventDefault(); e.stopPropagation(); if (up) up(); b.classList.remove('on'); }, { passive: false }); return b; };
  btn('tfire', 'FIRE', 'big', () => { touchFire = true; edges.firePressed = 1; }, () => { touchFire = false; });
  btn('tjump', 'JUMP', '', () => { edges.jump = 1; touchJump = true; }, () => { touchJump = false; });
  btn('tdash', 'DASH', '', () => { edges.dash = 1; });
  btn('tslide', 'SLIDE', '', () => { edges.slide = 1; }, () => { edges.slideUp = 1; });
  btn('taim', 'AIM', '', () => { touchAim = !touchAim; });
  btn('treload', 'RELOAD', 'sm', () => { edges.reload = 1; });
  btn('tuse', 'USE', 'sm', () => { edges.interact = 1; });
  btn('tmelee', 'MELEE', '', () => { edges.melee = 1; });
  btn('tgren', 'NADE', 'sm', () => { edges.grenade = 1; });
  btn('tswap', 'SWAP', 'sm', () => { edges.next = 1; });
  btn('ttab', 'TAB', 'sm', () => { edges.back = 1; });
  btn('tinfo', '?', 'sm', () => { if (game && game.player.menu) game.player.menuHelp = !game.player.menuHelp; });
  btn('tpause', 'II', 'sm', () => { if (mode === 'play') setPaused(true); });
  for (let i = 0; i < 4; i++) btn('tc' + i, String(i + 1), 'sm num', () => { edges.choice[i] = 1; });
  let moveId = null, lookId = null, mo = null, lo = null;
  T.addEventListener('touchstart', (e) => { if (game && game.victory) { game.victory = false; if (game.levelDone) restartRun(true); } else if (game && game.player.dead && !game.coopDown && game.time - (game.deathTime || 0) > 2) { restartRun(); return; } for (const t of e.changedTouches) { if (t.clientX < innerWidth * 0.45 && moveId === null) { moveId = t.identifier; mo = [t.clientX, t.clientY]; } else if (lookId === null) { lookId = t.identifier; lo = [t.clientX, t.clientY]; } } e.preventDefault(); }, { passive: false });
  T.addEventListener('touchmove', (e) => { for (const t of e.changedTouches) {
    if (t.identifier === moveId) { stick.x = Math.max(-1, Math.min(1, (t.clientX - mo[0]) / 60)); stick.y = Math.max(-1, Math.min(1, -(t.clientY - mo[1]) / 60)); }
    else if (t.identifier === lookId) { lookX += (t.clientX - lo[0]) * 2.2; lookY += (t.clientY - lo[1]) * 2.2; lo = [t.clientX, t.clientY]; } } e.preventDefault(); }, { passive: false });
  const end = (e) => { for (const t of e.changedTouches) { if (t.identifier === moveId) { moveId = null; stick.x = stick.y = 0; } if (t.identifier === lookId) lookId = null; } };
  T.addEventListener('touchend', end); T.addEventListener('touchcancel', end);
}

// (NOTES 210) The quality governor. On Auto it watches the real frame rate while you play: under 45 a second for a few
// seconds and it steps the picture down one notch (sharpness first, then how often shadows are redrawn, then shadows,
// then glow); a steady 57+ for a while and it steps back up. A step up that is undone at once is not tried again.
// 'Best looking' holds notch 0, 'Fastest' holds the last.
const PERF = { lv: TOUCH ? 1 : 0, slow: 0, fast: 0, ema: 0, floor: 0, upAt: -99, t: 0, js: 0 };      // js: how long the processor is busy with a picture
const PERF_PR = [1.5, 1.25, 1.0, 1.0, 0.8];
// (NOTES 606) On an ordinary screen (one dot to a dot) none of the first notches drew any fewer dots: on a wide one of five million the picture had to lose its glow and its grass before it got any quicker. A little less sharp comes first now, which is hardly
// seen on a screen that size. "Fastest" is what it was
// (NOTES 614) and that now goes by itself, from one moment to the next (dotTick): only the last two notches still make the canvas smaller
const PERF_MUL = [1, 1, 1, 0.85, 0.75];
function perfLevel() { const m = Math.round(settings.perf || 0); return m === 1 ? 0 : m === 2 ? 4 : PERF.lv; }
function applyPerf() {
  const lv = perfLevel(), dp = window.devicePixelRatio || 1, auto = Math.round(settings.perf || 0) === 0, pr = TEST && !window.__perfTest ? Math.min(dp, 1) : auto ? Math.min(dp, PERF_PR[0]) * PERF_MUL[lv] : Math.min(dp, PERF_PR[lv]);
  if (Math.abs(renderer.getPixelRatio() - pr) > 0.01) { renderer.setPixelRatio(pr); resize(); }
  if (game) game.perfLv = lv;
}
// (NOTES 614) How many dots are drawn follows how long the graphics card takes for a picture: when a fight fills the screen it draws a few less for that moment (post.js draws into a smaller window of the same target and brings the
// edges back), and all of them again as soon as there is room. It was done by making the canvas and all its targets smaller, after two and a half slow seconds, and that alone stopped the game for a tenth of a second, twice: down and up again.
// Where the card cannot be asked for its time, the time from picture to picture has to do, and now and then a step up is tried
const CLK = new GpuClock(renderer.getContext()), DOTS = [1, 0.94, 0.88, 0.83, 0.78, 0.73, 0.68], DOT = { i: 0, gpu: 0, wait: 0, ok: 0, hold: 0, was: 0 }, DOT_MS = 14.3;
const costAt = (i) => 0.35 + 0.65 * DOTS[i] * DOTS[i];      // (about a third of the card's work does not depend on how many dots there are)
function dotTick(raw, gpu) {
  if (Math.round(settings.perf || 0) !== 0 || (TEST && !window.__perfTest)) { DOT.i = 0; DOT.gpu = 0; if (game && game.bloom) game.bloom.s = 1; return; }
  const last = innerWidth * innerHeight * renderer.getPixelRatio() ** 2 > 3.2e6 ? DOTS.length - 1 : 3, asked = !!CLK.ext; let g = gpu;
  if (!asked) g = PERF.js > raw * 0.7 ? -1 : raw * 1000 * 0.9;      // (the processor is what it waits for: that says nothing about the card)
  if (g > 0 && g < 400) DOT.gpu = DOT.gpu > 0 ? DOT.gpu + (g - DOT.gpu) * (g > DOT.gpu ? 0.3 : 0.07) : g; DOT.wait -= raw; DOT.hold -= raw;
  if (DOT.gpu > DOT_MS * (asked ? 1 : 1.18) && DOT.i < last && DOT.wait <= 0) { const from = costAt(DOT.i); let to = DOT.i + 1; while (to < last && to < DOT.i + 3 && DOT.gpu * costAt(to) / from > DOT_MS * 0.97) to++; if (!asked && DOT.t - DOT.was < 4) DOT.hold = 40; DOT.gpu *= costAt(to) / from; DOT.i = to; DOT.wait = 0.25; DOT.ok = 0; }
  else if (DOT.i > 0 && (asked ? DOT.gpu * costAt(DOT.i - 1) / costAt(DOT.i) < DOT_MS * 0.87 : DOT.hold <= 0 && DOT.gpu < 16)) { if ((DOT.ok += raw) > (asked ? 1.2 : 6) && DOT.wait <= 0) { DOT.gpu *= costAt(DOT.i - 1) / costAt(DOT.i); DOT.i--; DOT.ok = asked ? 0.6 : 0; DOT.wait = 0.3; DOT.was = DOT.t; } } else DOT.ok = 0;
  DOT.t = (DOT.t || 0) + raw; if (DOT.i > last) DOT.i = last; if (game && game.bloom) game.bloom.s = DOTS[DOT.i];
}
function perfTick(raw) {
  const gpu = CLK.ext ? CLK.read() : -1;
  if ((TEST && !window.__perfTest) || mode !== 'play' || document.hidden || raw > 0.25 || raw <= 0) return;
  dotTick(raw, gpu);
  PERF.t += raw; PERF.ema = PERF.ema ? PERF.ema * 0.95 + raw * 0.05 : raw;
  if (game && game.perfLv === undefined) applyPerf();
  if (Math.round(settings.perf || 0) !== 0) return;
  const fps = 1 / PERF.ema;
  const most = PERF.js > PERF.ema * 0.8 ? 1 : DOT.i < (innerWidth * innerHeight * renderer.getPixelRatio() ** 2 > 3.2e6 ? DOTS.length - 1 : 3) ? 0 : 4;      // (first the dots: NOTES 614)
    // (the processor is what holds it up: fewer dots would only make it less sharp)
  if (fps < 50) { PERF.slow = Math.min(2.6, PERF.slow + raw); PERF.fast = 0; } else if (fps > 57) { PERF.fast += raw; PERF.slow = Math.max(0, PERF.slow - raw); } else { PERF.fast = 0; PERF.slow = Math.max(0, PERF.slow - raw); }
  if (PERF.slow > 2.5 && PERF.lv < most) { if (PERF.t - PERF.upAt < 20) { PERF.floor = PERF.lv + 1; PERF.upAt = -99; } PERF.lv++; PERF.slow = 0; PERF.fast = 0; applyPerf(); }
  else if (PERF.fast > 25 && PERF.lv > PERF.floor) { PERF.lv--; PERF.fast = 0; PERF.upAt = PERF.t; applyPerf(); }
}
if (TEST) { window.__perf = PERF; window.__perfTick = perfTick; window.__dot = DOT; window.__dotTick = dotTick; window.__clk = CLK; }
function resize() {
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w, h, false);
  glCanvas.style.width = w + 'px'; glCanvas.style.height = h + 'px';
}
addEventListener('resize', resize);

// the Descent's workbench window: the game goes on underneath (co-op does not stop), but you are not steering
const craft = makeCraft({
  game: () => game, audio, preview: () => { ensureLock(); return lockR ? { R: lockR, canvas: lockCanvas } : null; },
  entered: () => { mode = 'craft'; keys.clear(); mouseL = mouseR = false; stick.x = stick.y = 0; touchFire = false; if (document.pointerLockElement) document.exitPointerLock(); },
  left: () => { if (mode === 'craft') { mode = 'play'; keys.clear(); mouseL = mouseR = false; requestLock(); } },
});
window.__craft = craft;
// the Compressor's own screen: the same footing as the workbench (the game goes on, you are not steering)
const press = makePress({
  game: () => game, audio,
  entered: () => { mode = 'craft'; keys.clear(); mouseL = mouseR = false; stick.x = stick.y = 0; touchFire = false; if (document.pointerLockElement) document.exitPointerLock(); },
  left: () => { if (mode === 'craft') { mode = 'play'; keys.clear(); mouseL = mouseR = false; requestLock(); } },
});
window.__press = press;
// the room chest's screen: three run items, take one (the game goes on underneath, as with the workbench)
const chestUI = makeChestUI({
  game: () => game, audio,
  entered: () => { mode = 'craft'; keys.clear(); mouseL = mouseR = false; stick.x = stick.y = 0; touchFire = false; if (document.pointerLockElement) document.exitPointerLock(); },
  left: () => { if (mode === 'craft') { mode = 'play'; keys.clear(); mouseL = mouseR = false; requestLock(); } },
});
window.__chest = chestUI;
const abPrev = makeAbilityPreview({ game: () => game, audio, renderer, gl: glCanvas, resize: () => resize() });   // (NOTES 417) the Training Yard's moving picture
if (TEST) window.__abPrev = abPrev;
const vui = makeVillageUI({
  ability: abPrev,
  changed: () => { if (game) game.player.recompute(); },   // a Lectern hybrid or evolve takes effect at once (NOTES 126)
  legend: (g) => showLegend({ gun: g }),   // (NOTES 568)
  audio, preview: () => { ensureLock(); return lockR ? { R: lockR, canvas: lockCanvas } : null; }, thumb: (k, n) => modelThumb(k, n), cosThumbs: (root) => cosThumbs(root), cosPic: (slot) => !!COS_FRAME[slot] && !COSMETICS[slot].every((J) => J.c !== undefined && J.a === undefined),
  entered: panelIn, left: panelOut, toast: (t, c) => hud.toast(t, c), looked: () => { Net.refreshPresence(); if (game) game.player.setBody(Meta.look()); },
  records: { html: recordsHTML, wire: recordsWire },
  rangeGuns: () => game.villageRT.rangeGuns(), rangeEquip: (n) => game.villageRT.rangeEquip(n),   // (NOTES 324) the Firing Range's gun rack
  rigs: () => game.villageRT.rigs, seat: (k, i) => game.villageRT.seat(k, i), broadcast: (cz) => game.villageRT.broadcast(cz), me: () => (Net.active ? Net.name : myName()),
});
window.__vui = vui; window.__setPaused = setPaused; window.__titleScene = () => { mode = 'title'; title.style.display = 'flex'; titleScene(); }; window.__metaOff = () => Meta.setUnlockAll(false); window.__levelFav = favOf; window.__dropPool = dropPool;   /* (NOTES 276) tests */ window.__Meta = Meta; window.__village = { onVillage, enterVillage, goVillage };
let last = performance.now(), fpsAcc = 0, fpsN = 0, villT = 0;
let ROW = null;
function frame(now) {
  requestAnimationFrame(frame); const a = performance.now(); ROW = CLK.row(now - (frame.at || now), now); frame.at = now; { const D = game && game.descent, t = D && game.village && game.village.on ? null : D; CLK.watch(t || null, !!t && mode === 'play' && game.phase === 'Round' && !holdOn && !document.hidden, game ? game.hordeK | 0 : 0, game ? game.spawned | 0 : 0); } try { beat(now); } finally { const d = performance.now() - a; ROW.js = d; PERF.js += (d - PERF.js * 1000) / 1000 * 0.05; }
}
function beat(now) {
  soonTick(holdOn ? 9 : 3);   // (NOTES 591) work that has time: a bit of it in each picture
  if (holdOn) { last = now; return; }   // (NOTES 534) a level behind its loading screen: neither run nor drawn, and no reason to turn the graphics down
  // (NOTES 542) never a step backwards. The browser's time for a picture is when it was begun, which can lie before the moment the loading screen went: the Behemoths' springs then counted their own steps down from less than none and never came to the end, and the page stood still for good
  const since = Math.max(0.001, (now - last) / 1000); let dt = Math.min(0.05, since);
  perfTick(since); newsTick(Math.min(0.1, since));
  last = now;
  if (game && !game.built) return;   // (NOTES 206) a game still being built behind the loading screen is not run or drawn
  if (game && !game.onArrive) game.onArrive = loadLevel;
  abPrev.sync(hubAt === 'trainer' && mode === 'craft' && !document.hidden);
  tickLocker(dt); tickLobby(dt); craft.tick(dt); vui.tick(dt); tickBenchGun(dt);
  if (rangeUI && mode !== 'title') rangeUI.tick(dt);
  if (game && !game.openCraft) game.openCraft = (blade) => craft.show(blade);
  if (game && !game.openPress) game.openPress = () => press.show();
  if (game && !game.chestOpen) game.chestOpen = () => chestUI.isOpen();
  if (game && !game.openChest) game.openChest = (list, cb, have) => chestUI.show(list, cb, have);
  if (game && !game.onVillage) game.onVillage = onVillage;
  // a guest in the village goes down when the host does
  if (game && game.village && game.village.on && Net.role === 'client' && !beginning) { villT = (villT || 0) - dt; if (villT <= 0) { villT = 0.4; if (Net.hostStarted()) beginRun(); } }
  if (mode === 'craft' && craft.isOpen() && (!game || game.player.dead || !game.descent)) craft.close();
  if (mode === 'craft' && press.isOpen() && (!game || game.player.dead || !game.descent)) press.close();
  if (mode === 'craft' && chestUI.isOpen() && (!game || game.player.dead || !game.descent)) chestUI.close();
  hud.needMouse = mode === 'play' && !TEST && !TOUCH && !lockFailed && !document.pointerLockElement;
  if (window.__dmhFixedDt) dt = window.__dmhFixedDt;
  fpsAcc += dt; fpsN++; if (fpsAcc > 0.5) { hud.fps = fpsN / fpsAcc; fpsAcc = 0; fpsN = 0; }
  if (!game) { hud.draw(null, dt, 'title'); return; }
  if (LEVELS && (!TEST || window.__curtain) && !RANGE && game.village && game.village.on && (mode === 'play' || mode === 'craft' || (mode === 'title' && townDone()))) ahead(dt);
  if ((!TEST || window.__curtain) && !RANGE && (mode === 'title' || (game.village && game.village.on && mode === 'play'))) menusAhead(dt);
  if (mode === 'play') {
    const In = readInput();
    const t0 = performance.now(); if (!window.__dmhHold) { try { game.step(dt, In); } catch (e) { if (!window.__dmhErr) { window.__dmhErr = true; console.error(e); } } } ROW.st = performance.now() - t0;
  } else if (mode === 'craft') {
    keys.clear(); mouseL = mouseR = false; lookX = lookY = 0;
    // (NOTES 545) what the Training Yard's picture plays counts for nothing, but only while it plays: it was on for as long as the page was up, and every XP ball was refused
    let In = readInput(); const pv = abPrev.on, was = Meta.practice(); if (pv) { Meta.setPractice(true); try { In = abPrev.input(dt); } catch (e) { console.error(e); } abPrev.hush(true); }
    if (!window.__dmhHold) { try { game.step(dt, In); } catch (e) { if (!window.__dmhErr) { window.__dmhErr = true; console.error(e); } } } if (pv) Meta.setPractice(was);
  } else if (mode === 'title') {
    game.vm.hidden = true; film.cover(creating); if (film.on && titleWarm <= 0) return;   // (NOTES 581) the film plays by itself
    titleWarm--; if (!titleCam(dt)) { game.player.yaw += dt * 0.05; game.player.updateCamera(dt); }
    game.env.update(dt, game.camera.position, game.zone);
  }
  if (holdOn) return;   // (just arrived: loadLevel draws it when all that it needs is there)
  if (hubAt && mode === 'craft' && !abPrev.on) return;   // (NOTES 537) the town's menu covers the whole window with a picture of its own: the town behind it was drawn all the same, sixty times a second, and that was most of what made the menus drag
  if (abPrev.on) { abPrev.hush(false); abPrev.size(UZ.z); }
  const t1 = performance.now(); CLK.begin(ROW); try { game.render(); } finally { CLK.end(); } const t2 = performance.now(); ROW.dr = t2 - t1; if (abPrev.on) abPrev.blit(); hud.timing = hud.showFps ? CLK.said(game.bloom ? game.bloom.s * renderer.getPixelRatio() : 1) : null;
  hud.draw(game, mode === 'play' || mode === 'paused' || mode === 'craft' ? dt : 0, mode); ROW.hu = performance.now() - t2;
  { const L = game.descent && game.descent.level; tabTick(game, dt, mode, L && REGIONS[L.region] ? `Chapter ${L.region + 1}: ${REGIONS[L.region].name}` : '', LEVELS ? (L && game.descent.nightmare ? 'Nightmare' : '') : DIFFS[difficulty()].name); }   // (NOTES 556)
}
requestAnimationFrame(frame);
boot().catch((e) => { console.error(e); status('Failed to load: ' + e.message); });

// ------------------------------------------------------------------ test hooks (headless play-testing)
window.__setMode = (m) => { if (TEST) mode = m; };
window.__setHorde = (v) => setHorde(v);
window.__readInput = () => (TEST ? readInput() : null);   // tests: what the keys held right now come to (the hold-Q check, NOTES 196)
window.__sim = (n, inp = {}, dt = 1 / 60) => { if (!window.__soonSlow) soonTick(1e9);   /* (a test that holds the clock wants its teammates dressed at once) */
  const base = { fwd: 0, right: 0, sprint: false, slideHeld: false, fire: false, aim: false, lookX: 0, lookY: 0, jump: 0, slide: 0, slideUp: 0, dash: 0, grapple: 0, reload: 0, interact: 0, back: 0, next: 0, prev: 0, gun1: 0, gun2: 0, gun3: 0, firePressed: 0, ping: 0, choice: [0, 0, 0, 0] };
  const t0 = performance.now();
  for (let i = 0; i < n; i++) {
    const In = Object.assign({}, base, typeof inp === 'function' ? inp(i) : inp);
    if (i > 0 && typeof inp !== 'function') { for (const k of ['jump', 'slide', 'slideUp', 'dash', 'grapple', 'reload', 'interact', 'back', 'next', 'prev', 'firePressed']) In[k] = 0; In.choice = [0, 0, 0, 0]; }
    game.step(dt, In);
    hud.time += dt;
  }
  return performance.now() - t0;
};
