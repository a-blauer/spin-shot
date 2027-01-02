// Sulfur-style HUD drawn on a 2D canvas: chunky condensed type with dark outlines, bone-white and saloon-gold
// panels with clipped corners. Crosshair with spread/kick, hit markers, damage arcs, floating numbers,
// banners, toasts, boss bar, power-up timers, casino menus (with live slot reels), inventory and death card.
import { textWide } from './textw.js';
import { BUILDS, TIERS } from './builds.js';
import { SPELL, spellHex, spellSvg, cdText } from './spells.js';
import { ATTACK_LABEL } from './enemies.js';
import { TONICS, infNeed, INFECTION, FEAT } from './data.js';
import { levels, levelOf } from './levels.js';
const INF_ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV'];
import { cash } from './data.js';
import { diff } from './data.js';
import { GRENADES } from './grenades.js';
import * as THREE from 'three';
import { coreSvg } from './cores.js';
import { sigOf, sigState } from './signatures.js';
import { DATA, RARITY_HEX, SYMBOLS, luckMult, cssRGB, SUITS, SUIT_HEX, SUIT_BONUS } from './data.js';

import { MELEE, MELEE_CODE, isMelee } from './melee.js';
import { Meta, GNOMES, MACHINE_NEEDS, MACHINE_NAMES, UNLOCK_NAMES } from './meta.js';
import { MODS } from './mods.js';
import { ROMAN, attuneOf, temperOf, ASC, MACHINES, machine } from './deeds.js';
import { fmtTime, lbOn } from './lastboard.js';
import { PLAY, C, calm, smallPic } from './hud_play.js';
import { sym, symOf } from './symbols.js';
const CALM = new Map(), quietCase = (s) => { s = String(s); let c = CALM.get(s); if (c === undefined) { if (CALM.size > 3000) CALM.clear(); c = s !== s.toUpperCase() || !/[A-Z]{3}/.test(s) ? s : calm(s); CALM.set(s, c); } return c; };   // nothing on the screen shouts
const WD = (c) => (isMelee(c) ? MELEE[c - MELEE_CODE] : DATA.weapons[c]);
const BONE = '#f2e8d5', GOLD = '#ffcd5a', BLOOD = '#e0342c', INK = '#140d12', PANEL = 'rgba(38,27,16,0.94)';
const F_BIG = '"Big Shoulders Display", Impact, "Arial Narrow", sans-serif';
const F_TXT = '"Barlow Condensed", "Arial Narrow", Arial, sans-serif';
// the village's own type: a soft storybook serif and a rounded sans (every HUD line drawn there uses these instead)
const F_VIL = '"Fraunces", Georgia, serif', F_VTXT = '"Nunito", Arial, sans-serif';
const toCss = (c) => (typeof c === 'string' ? c : cssRGB(c));
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const _v = new THREE.Vector3();
// world point to screen; true when it is behind the eye. (Depth is reversed now, so the projected z no longer says it:
// ask the camera's own frame instead, where everything in front has a negative z.)
const _cv = new THREE.Vector3();
function projectB(v, cam) { _cv.copy(v).applyMatrix4(cam.matrixWorldInverse); const b = _cv.z > -1; if (b) { _cv.negate(); _cv.z = Math.min(_cv.z, -1); v.copy(_cv).applyMatrix4(cam.matrixWorld); } v.project(cam); return b; }   // behind: mirrored through the eye, so x and y land where the old projection put them

export class Hud {
  constructor(canvas) {
    this.cv = canvas;
    this.g = canvas.getContext('2d');
    this.toasts = []; this.banners = []; this.floaters = [];
    this.roundFlash = 0; this.fps = 0; this.showFps = false;
    this.icons = null;
    this.time = 0;
    this.reel = [0, 0, 0];
  }
  // (NOTES 616) The display's small pictures (the skull over the sight at every kill, the blood on the lens when you are hit) were taken out of the big sheet of all effects, 2048 by 4096, whenever they were drawn. The browser keeps such a
  // sheet unpacked only for a while, and unpacked it anew, 32 MB, in the middle of the picture: the first kill after a pause, the next hit. Each is cut out once, as the game starts, and is a small picture of its own from then on
  setAtlas(img, meta) { this.icons = { img, meta }; this.cuts = new Map(); this.cutAhead(Object.keys(meta).filter((k) => /^(I_|FX_Blood_)/.test(k) && meta[k].atlas === 'fx')); }
  cut(name) { const have = this.cuts.get(name); if (have) return have; const { img, meta } = this.icons; return meta[name] && img.width > 0 ? this.cutFrom(img, name, meta[name]) : null; }
  cutFrom(I, name, m) {
    const W = I.width, H = I.height, w = (m.u1 - m.u0) * W, h = (m.v1 - m.v0) * H, k = Math.min(1, 256 / Math.max(w, h)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w * k)); c.height = Math.max(1, Math.round(h * k));
    const g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high'; g.drawImage(I, m.u0 * W, m.v0 * H, w, h, 0, 0, c.width, c.height); this.cuts.set(name, c); if (typeof createImageBitmap === 'function') createImageBitmap(c).then((b) => this.cuts.set(name, b), () => { /* the canvas will do */ }); return c;
  }
  async cutAhead(names) { let big = this.icons.img; try { big = await createImageBitmap(big); } catch (e) { /* out of the picture itself, then */ } for (const n of names) this.cutFrom(big, n, this.icons.meta[n]); if (big.close) big.close(); }
  // taking damage: blood hits the lens, the frame flashes and the edges close in
  hurt(strength) {
    this.hurtFx = this.hurtFx || [];
    const n = 2 + Math.round(strength * 3);
    for (let i = 0; i < n; i++) {
      const edge = Math.random() * 4 | 0, r = Math.random();
      const x = edge === 0 ? 0.04 + Math.random() * 0.14 : edge === 1 ? 0.82 + Math.random() * 0.14 : r, y = edge === 2 ? 0.05 + Math.random() * 0.16 : edge === 3 ? 0.78 + Math.random() * 0.16 : Math.random();
      this.hurtFx.push({ x, y, s: 0.12 + Math.random() * 0.16 + strength * 0.08, k: Math.random() * 4 | 0, rot: Math.random() * 6.28, t: 0, life: 2.2 + Math.random() * 1.2 });
    }
    if (this.hurtFx.length > 14) this.hurtFx.splice(0, this.hurtFx.length - 14);
    this.hurtWhite = 0.1;
  }
  // "you got this, and here is what it does": a card per upgrade, a few seconds each
  // a perk or a tonic taken: what it does, on the left with the tips, out of the way of the fight
  gotUpgrade(i, stack, tag) { const U = DATA.upgrades[i]; this.card(U.name + (stack > 1 ? `  x${stack}` : ''), U.desc, RARITY_HEX[U.rarity], 'U_' + i, tag || U.rarity); }
  gotTonic(i, level) { this.card(TONICS[i].name, `${TONICS[i].desc}.  Level ${level}.`, '#ffb359', 'TN_' + i, 'Tonic'); }
  floater(pos, text, color, scale = 1, icon = '') {
    // (NOTES 467) no words over a fight: a word is a sign (symbols.js), or stands under the boss's bar, or is not put up at all
    let life = 0.9; if (typeof text === 'string' && /[A-Z]{2}/.test(text)) {
      const q = symOf(text); if (!q) return; if (q.kind === 'line') { this.bossLine = { text: calm(text), t: 3 }; return; } icon = q.kind; text = q.num; scale *= 0.92; life = 0.8;
      if (this.floaters.some((f) => f.alone && f.icon === icon && f.t < 0.5)) return;   // the same sign, already up and still fresh
      this.floaters.push({ pos: pos.clone(), text, color: toCss(color), scale, t: 0, life, dx: (Math.random() - 0.5) * 30, icon, alone: true }); if (this.floaters.length > 45) this.floaters.shift(); return;
    }
    this.floaters.push({ pos: pos.clone(), text, color: toCss(color), scale, t: 0, life, dx: (Math.random() - 0.5) * 30, icon });
    if (this.floaters.length > 45) this.floaters.shift();
  }

  // ------------------------------------------------------------------ primitives
  fs(size) { return Math.max(size, this.minFs || 12); }
  text(str, x, y, size, color = BONE, align = 'left', font = F_TXT, weight = 700, outline = 0.18, alpha = 1) {
    const g = this.g; str = quietCase(str);
    if (this.vfont) { if (font === F_BIG) { font = F_VIL; weight = 900; size *= 0.8; } else if (font === F_TXT) { font = F_VTXT; weight = Math.max(700, weight); size *= 0.9; } outline *= 0.55; }
    size = this.fs(size);
    const f = (g.font = `${font === F_BIG ? '' : weight + ' '}${Math.round(size)}px ${font}`);
    g.textAlign = align; g.textBaseline = 'alphabetic';
    g.globalAlpha = alpha;
    if (outline > 0) { g.lineJoin = 'round'; g.lineWidth = Math.max(2, size * outline); g.strokeStyle = INK; g.strokeText(str, x, y); }
    g.fillStyle = color; g.fillText(str, x, y);
    g.globalAlpha = 1;
    return textWide(g, f, str);
  }
  panel(x, y, w, h, border = GOLD, fill = PANEL, notch = 10) {   // (NOTES 383) a rounded plate, inked round, with its colour as a line inside
    const g = this.g, S = this.S || 1, r = Math.min(18 * S, h / 3); void notch;
    this.rrect(x, y + 4 * S, w, h, r); g.fillStyle = 'rgba(24,17,9,0.45)'; g.fill(); this.rrect(x, y, w, h, r); g.fillStyle = fill; g.fill(); g.lineWidth = 4 * S; g.strokeStyle = '#1e150c'; g.stroke();
    if (border) { this.rrect(x + 3 * S, y + 3 * S, w - 6 * S, h - 6 * S, r - 2 * S); g.lineWidth = 2 * S; g.strokeStyle = border; g.stroke(); }
  }
  bar(x, y, w, h, frac, color, back = 'rgba(0,0,0,0.55)', segs = 0) { const m = []; for (let i = 1; i < segs; i++) m.push(i / segs); this.tube(x, y, w, h, frac, color, { trough: back, marks: m }); }
  measure(str, size, font = F_TXT, weight = 700) {
    const g = this.g; str = quietCase(str);
    // measured in the font it will be drawn in: up in the village the HUD's fonts are swapped (see text()), and a box
    // sized for the other font is too small for this one
    if (this.vfont) { if (font === F_BIG) { font = F_VIL; weight = 900; size *= 0.8; } else if (font === F_TXT) { font = F_VTXT; weight = Math.max(700, weight); size *= 0.9; } }
    size = this.fs(size);
    const f = (g.font = `${font === F_BIG ? '' : weight + ' '}${Math.round(size)}px ${font}`); return textWide(g, f, str);
  }
  rrect(x, y, w, h, r) {
    const g = this.g; r = Math.min(r, w / 2, h / 2);
    g.beginPath(); g.moveTo(x + r, y); g.lineTo(x + w - r, y); g.quadraticCurveTo(x + w, y, x + w, y + r); g.lineTo(x + w, y + h - r);
    g.quadraticCurveTo(x + w, y + h, x + w - r, y + h); g.lineTo(x + r, y + h); g.quadraticCurveTo(x, y + h, x, y + h - r); g.lineTo(x, y + r); g.quadraticCurveTo(x, y, x + r, y); g.closePath();
  }
  // keycap badge, vertically centred on cy; returns its width
  key(k, x, cy, h, fill = BONE, alpha = 1) {
    const g = this.g; h = Math.max(h, this.fs(0) * 1.5);
    const fsz = h * 0.6, tw = this.measure(k, fsz, F_BIG);
    const w = Math.max(h, tw + h * 0.55);
    g.globalAlpha = alpha;
    this.rrect(x, cy - h / 2 + h * 0.08, w, h, h * 0.18); g.fillStyle = INK; g.fill();
    this.rrect(x, cy - h / 2, w, h * 0.92, h * 0.18); g.fillStyle = fill; g.fill();
    g.globalAlpha = 1;
    this.text(k, x + w / 2, cy + fsz * 0.34, fsz, INK, 'center', F_BIG, 400, 0, alpha);
    return w;
  }
  // a row of "[Key] label" hints, e.g. "[F] Play again   [Tab] Leave"
  hints(str, x, cy, size, align = 'center', alpha = 0.9, hex = null) {
    const parts = str.split(/(\[[^\]]+\])/).map((t) => t.trim()).filter(Boolean);
    const H = this.fs(size) * 1.35, gap = size * 0.45;
    const widths = parts.map((t) => (t[0] === '[' ? Math.max(H, this.measure(t.slice(1, -1), H * 0.6, F_BIG) + H * 0.55) : this.measure(t, size, F_TXT, 700)));
    let total = 0; parts.forEach((t, i) => { total += widths[i] + (i < parts.length - 1 ? (t[0] === '[' ? gap : gap * 3.2) : 0); });
    let px = align === 'center' ? x - total / 2 : align === 'right' ? x - total : x;
    parts.forEach((t, i) => {
      if (t[0] === '[') px += this.key(t.slice(1, -1), px, cy, H, BONE, alpha) + gap;
      else { this.text(t, px, cy + this.fs(size) * 0.36, size, hex || `rgba(242,232,213,${alpha})`, 'left', F_TXT, 700, 0.12); px += widths[i] + gap * 3.2; }
    });
    return total;
  }
  star(cx, cy, r, fill) {
    const g = this.g;
    g.beginPath();
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; g.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); }
    g.closePath();
    g.lineJoin = 'round'; g.lineWidth = Math.max(2, r * 0.45); g.strokeStyle = INK; g.stroke();
    if (fill) { g.fillStyle = fill; g.fill(); } else { g.lineWidth = Math.max(1, r * 0.18); g.strokeStyle = 'rgba(242,232,213,0.45)'; g.stroke(); }
  }
  // set marks drawn as flat shapes (never a font glyph): 0 Iron (a bullet), 1 Blood (a drop), 2 Gold (a nugget), 3 Wind (a feathered chevron)
  suit(kind, cx, cy, r, col) {
    const g = this.g; g.fillStyle = col; g.beginPath();
    if (kind === 0) { g.moveTo(cx - r * 0.5, cy + r); g.lineTo(cx - r * 0.5, cy - r * 0.2); g.quadraticCurveTo(cx - r * 0.5, cy - r, cx, cy - r * 1.05); g.quadraticCurveTo(cx + r * 0.5, cy - r, cx + r * 0.5, cy - r * 0.2); g.lineTo(cx + r * 0.5, cy + r); g.closePath(); g.fill(); g.fillStyle = 'rgba(0,0,0,0.45)'; g.fillRect(cx - r * 0.5, cy + r * 0.35, r, r * 0.22); return; }
    if (kind === 1) { g.moveTo(cx, cy - r * 1.05); g.bezierCurveTo(cx + r * 0.2, cy - r * 0.3, cx + r * 0.85, cy + r * 0.1, cx + r * 0.7, cy + r * 0.5); g.arc(cx, cy + r * 0.35, r * 0.72, 0.2, Math.PI - 0.2); g.bezierCurveTo(cx - r * 0.85, cy + r * 0.1, cx - r * 0.2, cy - r * 0.3, cx, cy - r * 1.05); g.fill(); return; }
    if (kind === 2) { g.moveTo(cx - r * 0.9, cy + r * 0.2); g.lineTo(cx - r * 0.45, cy - r * 0.75); g.lineTo(cx + r * 0.4, cy - r * 0.85); g.lineTo(cx + r * 0.95, cy - r * 0.05); g.lineTo(cx + r * 0.5, cy + r * 0.8); g.lineTo(cx - r * 0.5, cy + r * 0.85); g.closePath(); g.fill(); g.fillStyle = 'rgba(255,255,255,0.35)'; g.beginPath(); g.moveTo(cx - r * 0.45, cy - r * 0.75); g.lineTo(cx + r * 0.4, cy - r * 0.85); g.lineTo(cx, cy - r * 0.1); g.closePath(); g.fill(); return; }
    if (kind === 3) { for (const o of [-0.55, 0.25]) { g.beginPath(); g.moveTo(cx - r * 0.8, cy + (o - 0.35) * r); g.lineTo(cx + r * 0.2, cy + (o - 0.35) * r); g.lineTo(cx + r * 0.9, cy + o * r); g.lineTo(cx + r * 0.2, cy + (o + 0.35) * r); g.lineTo(cx - r * 0.8, cy + (o + 0.35) * r); g.lineTo(cx - r * 0.2, cy + o * r); g.closePath(); g.fill(); } return; }
    if (kind === 2) { g.moveTo(cx, cy - r); g.lineTo(cx + r * 0.72, cy); g.lineTo(cx, cy + r); g.lineTo(cx - r * 0.72, cy); g.closePath(); g.fill(); return; }
    if (kind === 3) { for (const [dx, dy] of [[0, -0.45], [-0.48, 0.15], [0.48, 0.15]]) { g.moveTo(cx + dx * r + r * 0.42, cy + dy * r); g.arc(cx + dx * r, cy + dy * r, r * 0.42, 0, Math.PI * 2); } g.fill(); }
    else {
      const f = kind === 1 ? 1 : -1;   // heart, or the same shape flipped for a spade
      g.moveTo(cx, cy + f * r * 0.95); g.bezierCurveTo(cx - r * 1.5, cy - f * r * 0.1, cx - r * 0.6, cy - f * r * 1.2, cx, cy - f * r * 0.35);
      g.bezierCurveTo(cx + r * 0.6, cy - f * r * 1.2, cx + r * 1.5, cy - f * r * 0.1, cx, cy + f * r * 0.95); g.fill();
    }
    if (kind !== 1) { g.beginPath(); g.moveTo(cx, cy + r * 0.1); g.lineTo(cx + r * 0.32, cy + r); g.lineTo(cx - r * 0.32, cy + r); g.closePath(); g.fill(); }
  }
  playingCard(c, x, y, w, h, hidden) {
    const g = this.g;
    this.rrect(x, y + 4, w, h, w * 0.12); g.fillStyle = INK; g.fill();
    this.rrect(x, y, w, h, w * 0.12); g.fillStyle = hidden ? '#8e1c24' : '#f4ecdc'; g.fill();
    if (hidden) { this.rrect(x + w * 0.12, y + w * 0.12, w * 0.76, h - w * 0.24, w * 0.08); g.strokeStyle = GOLD; g.lineWidth = Math.max(2, w * 0.04); g.stroke(); return; }
    const red = c.s === 1 || c.s === 2, col = red ? '#c8212a' : '#1d1418';
    const rank = { 1: 'A', 11: 'J', 12: 'Q', 13: 'K' }[c.r] || String(c.r);
    this.text(rank, x + w * 0.5, y + h * 0.46, h * 0.42, col, 'center', F_BIG, 400, 0);
    this.suit(c.s, x + w * 0.5, y + h * 0.72, h * 0.14, col);
  }
  chip(str, x, cy, size, color, fill = 'rgba(0,0,0,0.45)', align = 'left') {
    const g = this.g, tw = this.measure(str, size, F_TXT, 700), padX = size * 0.5, h = this.fs(size) * 1.45;
    const x0 = align === 'right' ? x - tw - padX * 2 : x;
    this.rrect(x0, cy - h / 2, tw + padX * 2, h, h * 0.22); g.fillStyle = fill; g.fill();
    g.lineWidth = Math.max(1, size * 0.08); g.strokeStyle = color; g.globalAlpha = 0.7; g.stroke(); g.globalAlpha = 1;
    this.text(str, x0 + padX, cy + this.fs(size) * 0.36, size, color, 'left', F_TXT, 700, 0);
    return tw + padX * 2;
  }
  icon(name, x, y, size, alpha = 1) {
    // the Descent's parts have no painted icon: a six-sided tag in the part's colour with its short name
    if (name[0] === 'U' && name[1] === '_') { const U = DATA.upgrades[+name.slice(2)]; if (U && U.core) {
      // the Descent's parts: a six-sided tag in the part's colour with its own symbol
      const g = this.g, r = size * 0.5; g.globalAlpha = alpha; g.fillStyle = U.hex; g.beginPath(); for (let k = 0; k < 6; k++) { const a = Math.PI / 6 + k * Math.PI / 3; g[k ? 'lineTo' : 'moveTo'](x + Math.cos(a) * r, y + Math.sin(a) * r); } g.closePath(); g.fill();
      if (!U.img) { U.img = new Image(); U.img.src = 'data:image/svg+xml;utf8,' + encodeURIComponent(coreSvg(U).replace('<svg ', '<svg width="96" height="96" ')); }
      if (U.img.complete && U.img.naturalWidth) g.drawImage(U.img, x - size * 0.29, y - size * 0.29, size * 0.58, size * 0.58);
      g.globalAlpha = 1; return; } }
    if (!this.icons) return;
    const q = this.cut(name); if (!q) return;
    this.g.globalAlpha = alpha; this.g.drawImage(q, x - size / 2, y - size / 2, size, size); this.g.globalAlpha = 1;
  }
  wrap(str, maxW, size, font = F_TXT, weight = 600) {
    // measured in the font it will be drawn in (in the village the fonts are swapped, NOTES 139), so lines stay in their box
    const words = str.split(' '), out = []; let line = '';
    for (const w of words) { const t = line ? line + ' ' + w : w; if (this.measure(t, size, font, weight) > maxW && line) { out.push(line); line = w; } else line = t; }
    if (line) out.push(line);
    return out;
  }

  // ------------------------------------------------------------------ frame
  draw(game, dt, mode) {
    const cv = this.cv, g = this.g;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const W = Math.floor(cv.clientWidth * dpr), H = Math.floor(cv.clientHeight * dpr);
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, W, H);
    const S = Math.max(Math.min(W / 1920, H / 1080), 0.52 * dpr);   /* a small window: no smaller than can be read */
    this.S = S; this.W = W; this.H = H; this.minFs = 11.5 * dpr; this.mode = mode;
    this.time += dt; this.dtLast = dt;
    if (mode === 'title' || !game || !game.player) { this.twoLayers(false); return; }
    const P = game.player;

    this.vfont = true;   // (NOTES 383) one set of type everywhere: Fraunces for names, Nunito for the rest
    if (game.village && game.village.on) { this.twoLayers(false); this.drawVillage(game, P, W, H, S, dt, mode); if (this.showFps) this.clockText(game); return; }
    const busy = !!P.menu || P.showInventory || mode === 'craft' || mode === 'paused', two = this.twoLayers(mode === 'play' && !busy && !P.dead && !P.chop && !game.victory);
    this.drawVignette(game, P);
    if (!P.dead && !two) this.drawCornerShade(W, H, S);
    if (!P.dead) this.drawAimShade(game);
    { const tc = !P.dead && P.spells ? P.spells.tint() : null; if (tc) this.drawTint(tc); }   // a spell's timed effect: Frenzy, Stone Skin...
    if (game.vm.scoped && !P.dead) this.drawScope(W, H, S);
    this.drawDanger(game, P, W, H, dt);
    if (!P.dead) this.drawEnemyBars(game, P);
    if (this.needMouse && !P.dead) this.pill('Click to play', W / 2, H * 0.62, S);
    if (game.net && game.net.active) { if (!two) this.drawTeam(game, W, H, S); this.drawAway(game, W, H, S); }
    this.drawFloaters(game, dt);
    this.drawCoop(game);
    if (!P.inMenu() && !P.dead && !two) this.drawBuilds(P, H, S, game.round <= 1 ? 350 * S : 0);
    if (!two) this.drawTip(dt, W, H, S, busy || P.dead);
    if (!P.dead) {
      this.drawCasinoMarker(game);
      this.drawStragglers(game);
      this.drawCrosshair(game, P, W, H, S);
      this.drawDamageArcs(game, P, W, H, S);
      this.drawWay(game, P, W, H, S, dt);
      if (!two) { this.drawVitals(game, P, W, H, S); this.drawWeapon(game, P, W, H, S); this.drawRound(game, W, H, S); }
      if (!two || this.bossIntro) this.drawBoss(game, W, H, S);      // (his name coming up is a big thing that moves)
      if (!two) { this.drawElite(game, P, W, H, S); this.drawPowerups(game, W, H, S); if (game.descent) this.drawSpells(game, P, W, H, S); }
      this.drawPrompt(game, P, W, H, S);
      if (!two) this.drawHelp(game, W, H, S, dt);
      if (P.menu) this.drawMenu(game, P, W, H, S);
      else if (P.showInventory && !(game.descent && game.descent.level && !game.range)) this.drawInventory(game, P, W, H, S);   // (NOTES 556) in a level it is a window (tabscreen.js)
    }
    this.drawBanners(dt, W, H, S, busy || !!game.victory, busy); this.drawLevelUps(dt, W, H, S, busy || !!game.victory || P.dead);
    if (!two) this.drawToasts(dt, W, H, S, busy);
    if (P.chop && !P.dead) this.drawChopper(game, P, W, H, S);
    if (P.dead) this.drawDeath(game, P, W, H, S);
    else if (game.victory) this.drawVictory(game, P, W, H, S);
    if (mode === 'paused' && !P.dead) { this.g.fillStyle = 'rgba(10,6,10,0.62)'; this.g.fillRect(0, 0, W, H); }
    if (two) this.drawPanels(game, P, W, H, S, dt); else if (this.showFps) this.clockText(game);
  }
  // (NOTES 615) Two layers while you play. What moves with every picture (the crosshair, the numbers, the marks over things) is drawn in every picture. The panels along the edges are most of the work, a thousand curves and sixty texts,
  // and hardly change: they lie on a layer of their own over it and are drawn anew some thirty times a second. All of it was drawn for every picture, on a wide screen a hundred times a second, by the same graphics card that has the game
  // to draw, and it left so much behind in the browser's memory that it had to be swept up every half minute. In menus, when you are down and after a win there is one layer, as there was.
  twoLayers(on) {
    if (!on || this.single || !this.cv.parentNode) { if (this.twoOn) { this.twoOn = false; this.cvB.style.display = 'none'; } return false; }
    if (!this.cvB) { const c = this.cvB = document.createElement('canvas'); c.id = 'hud2'; c.style.pointerEvents = 'none'; this.cv.after(c); this.gB = c.getContext('2d'); }
    if (!this.twoOn) { this.twoOn = true; this.cvB.style.display = ''; this.panelT = 1; } return true;
  }
  drawPanels(game, P, W, H, S, dt) {
    this.panelT += dt; const c = this.cvB, g = this.gB, fresh = c.width !== W || c.height !== H; if (this.panelT < 0.024 && !fresh) return; if (fresh) { c.width = W; c.height = H; }
    const d = Math.min(0.1, this.panelT), g0 = this.g, d0 = this.dtLast; this.panelT = 0; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); this.g = g; this.dtLast = d;
    try {
      this.drawCornerShade(W, H, S); if (game.net && game.net.active) this.drawTeam(game, W, H, S); if (!P.inMenu()) this.drawBuilds(P, H, S, game.round <= 1 ? 350 * S : 0); this.drawTip(d, W, H, S, false);
      this.drawVitals(game, P, W, H, S); this.drawWeapon(game, P, W, H, S); this.drawRound(game, W, H, S); if (!this.bossIntro) this.drawBoss(game, W, H, S); this.drawElite(game, P, W, H, S); this.drawPowerups(game, W, H, S);
      if (game.descent) this.drawSpells(game, P, W, H, S); this.drawHelp(game, W, H, S, d); this.drawToasts(d, W, H, S, false); if (this.showFps) this.clockText(game);
    } finally { this.g = g0; this.dtLast = d0; }
  }

  // (NOTES 614, 615) F3: what it is that takes the time; the last ten seconds, and the worst of the whole level, which can be read at the end of it and in town. On the right, where nothing else is written
  clockText(game) {
    const S = this.S, W = this.W, T = this.timing, L = [`${this.fps.toFixed(0)} fps`]; if (T) {
      L.push(`Processor ${T.js.toFixed(1)} ms, graphics card ${T.gpu >= 0 ? T.gpu.toFixed(1) + ' ms' : 'not known'}`, `Sharpness ${Math.round(T.scale * 100)}% of ${Math.round(innerWidth * (devicePixelRatio || 1))} × ${Math.round(innerHeight * (devicePixelRatio || 1))}`, `Last 10 seconds: ${T.slow} slow ${T.slow === 1 ? 'frame' : 'frames'}, slowest ${T.worst.toFixed(0)} ms${T.worst > 20 && T.why ? ' (' + T.why + ')' : ''}`); const B = T.bad; if (game.audio && game.audio.ctx && !game.audio.vo) L.push('Sounds: one by one');   /* (NOTES 616) the one player of all recordings is not there */
      if (B) {
        L.push(`${game.village && game.village.on ? 'Last level' : 'This level'}: ${B.n} ${B.n === 1 ? 'hitch' : 'hitches'}`); for (const [k, v] of Object.entries(B.by).sort((x, y) => y[1] - x[1])) L.push(`${v} × ${k}`); if (B.L.length) L.push('The longest:');
        for (const q of B.L) L.push(`${Math.floor(q.t / 60)}:${String(Math.floor(q.t % 60)).padStart(2, '0')}   ${q.ms.toFixed(0)} ms, ${q.why}${q.k ? ', ' + q.k + ' killed' : ''}${q.s ? ', ' + q.s + ' spawned' : ''}`);
      }
    }
    let w = 0; for (const t of L) w = Math.max(w, this.tw(t, 16)); const y = this.H * 0.44, g = this.g; g.fillStyle = 'rgba(16,11,8,0.72)'; g.fillRect(W - w - 30 * S, y - 22 * S, w + 30 * S, (L.length * 21 + 16) * S); L.forEach((t, i) => this.text(t, W - 14 * S, y + i * 21 * S, 16 * S, '#9f9', 'right'));
  }
  // ---- the village: no fight here. Where you are, your purse, the contract you have taken, a dot to aim with and the
  // prompt for whatever you are standing at
  keyRow(L, cx, cy) { const S = this.S, wk = L.map(([k, d]) => [Math.max(24 * S, this.tw(k, 15) + 14 * S, (this.minFs || 12) * 1.35), this.tw(d, 17)]); let x = cx - (wk.reduce((s, [a, b]) => s + a + b + 8 * S, 0) + (L.length - 1) * 24 * S) / 2; L.forEach(([k, d], i) => { const w = this.keycap(k, x, cy, 24); this.tx(d, x + w + 8 * S, cy + 6 * S, 17, C.cream); x += w + wk[i][1] + 32 * S; }); }
  pill(t, x, y, S) { const w = this.tw(t, 24) + 56 * S; this.plate(x - w / 2, y, w, 54 * S, { fill: C.deep, line: C.gold, r: 27 }); this.tx(t, x, y + 35 * S, 24, C.cream, 'center', { ink: 0 }); }
  drawVillage(game, P, W, H, S, dt, mode) {
    const g = this.g, busy = mode === 'craft' || mode === 'paused';
    if (this.needMouse) this.pill('Click to look around', W / 2, H * 0.62, S);
    if (game.net && game.net.active) { this.drawTeam(game, W, H, S); this.drawAway(game, W, H, S); }
    if (!busy) {
      this.tx('Thimblewick', 36 * S, 68 * S, 42, C.cream, 'left', { head: true });
      const c = Meta.contract(); if (c) this.tx(`Contract: ${c.title}`, 38 * S, 98 * S, 18, '#bfe8ff');
      const gold = Meta.gold().toLocaleString(), w = this.tw(gold, 32) + 84 * S, x = W - 36 * S - w, y = 28 * S, h = 56 * S;   // the purse: spores (NOTES 133)
      this.plate(x, y, w, h, { fill: C.deep, line: C.spore, r: 28 });
      g.beginPath(); g.arc(x + 32 * S, y + h / 2, 14 * S, 0, Math.PI * 2); g.fillStyle = C.spore; g.fill(); g.fillStyle = '#7fa548'; for (const [dx, dy, r] of [[-5, -4, 4], [5, -2, 3.5], [-1, 6, 3]]) { g.beginPath(); g.arc(x + (32 + dx) * S, y + h / 2 + dy * S, r * S, 0, Math.PI * 2); g.fill(); }
      this.tx(gold, x + w - 24 * S, y + 39 * S, 32, C.spore, 'right', { ink: 0 });
      const RG = game.village.rng && game.village.rng.on;
      if (RG) this.drawRangeHud(game, P, W, H, S, dt);   // (NOTES 323) the Firing Range: your gun, its sights and the damage count
      else { g.fillStyle = 'rgba(255,255,255,0.8)'; g.beginPath(); g.arc(W / 2, H / 2, 3 * S, 0, Math.PI * 2); g.fill(); }   // a small dot in the middle
      this.drawPrompt(game, P, W, H, S);
      this.keyRow(RG ? [['Left click', 'Shoot'], ['Right click', 'Aim'], ['R', 'Reload'], ['Wheel', 'Change gun']] : [['WASD', 'Walk'], ['Space', 'Jump'], ['Shift', 'Dash'], ['F', 'Use'], ['Tab', 'Menu']], W / 2, H - 38 * S);
    }
    this.drawTip(dt, W, H, S, busy);
    this.drawBanners(dt, W, H, S, busy, busy);
    this.drawToasts(dt, W, H, S, busy);
    if (mode === 'paused') { g.fillStyle = 'rgba(10,6,10,0.62)'; g.fillRect(0, 0, W, H); }
  }

  // (NOTES 323) the Firing Range in the village: the gun's own sights and ammo, the numbers off the dummies, and a board
  // with what you are dealing now, on average since your first hit, and the best second
  drawRangeHud(game, P, W, H, S, dt) {
    const M = game.village.rng.meter, fmt = (v) => Math.round(v).toLocaleString();
    if (game.vm.scoped) this.drawScope(W, H, S);
    this.drawFloaters(game, dt);
    this.drawCrosshair(game, P, W, H, S);
    this.drawWeapon(game, P, W, H, S);
    const x = 40 * S, y = 130 * S, w = 330 * S, h = 150 * S;
    this.plate(x, y, w, h, { tab: C.gold });
    this.text('Firing Range', x + 18 * S, y + 32 * S, 20 * S, '#ffd27a', 'left', F_TXT, 700, 0.12);
    const on = M.fightOn(), last = !on && M.prev;
    const rows = on || !M.prev ? [['Damage a second now', fmt(M.now())], ['Average since first hit', fmt(M.avg())], ['Total', fmt(M.total)]] : [['Last average', fmt(M.prev.avg)], ['Best second', fmt(M.prev.peak)], ['Total', fmt(M.prev.total)]];
    rows.forEach(([k, v], i) => { this.text(k, x + 18 * S, y + (66 + i * 30) * S, 16 * S, 'rgba(255,244,220,0.8)', 'left', F_TXT, 700, 0.06); this.text(v, x + w - 18 * S, y + (66 + i * 30) * S, 20 * S, '#fff4dc', 'right', F_BIG, 400, 0.04); });
    if (!on && !last) this.text('Shoot a dummy to start', x + 18 * S, y + h + 24 * S, 15 * S, 'rgba(255,244,220,0.6)', 'left', F_TXT, 700, 0.06);
  }

  drawVignette(game, P) {
    const g = this.g, W = this.W, H = this.H;
    if (game.net && game.net.spec && P.dead && !P.downed) { this.hurtFx = []; return; }   // spectating: a clean lens
    if (this.hurtFx && this.hurtFx.length && this.icons) {
      const dt = Math.min(0.1, this.dtLast || 0);   /* (NOTES 613) by the clock: counted in frames, the splats stayed three times as long at 20 FPS */
      for (const f of this.hurtFx) {
        f.t += dt;
        const q = this.cut('FX_Blood_' + f.k); if (!q) continue;
        const a = Math.min(1, (f.life - f.t) / 0.9), sz = f.s * H * (1 + Math.min(1, f.t * 8) * 0.15);
        g.save(); g.globalAlpha = Math.max(0, a) * 0.85; g.translate(f.x * W, f.y * H + f.t * f.t * 6 * this.S); g.rotate(f.rot);
        g.drawImage(q, -sz / 2, -sz / 2, sz, sz); g.restore();
      }
      this.hurtFx = this.hurtFx.filter((f) => f.t < f.life);
    }
    if (this.hurtWhite > 0) { g.fillStyle = `rgba(255,230,220,${this.hurtWhite * 2.2})`; g.fillRect(0, 0, W, H); this.hurtWhite -= Math.min(0.1, this.dtLast || 0); }
    if (this.lightsOut > 0) { g.fillStyle = `rgba(4,3,6,${Math.min(0.88, this.lightsOut * 1.6)})`; g.fillRect(0, 0, W, H); this.lightsOut -= Math.min(0.1, this.dtLast || 0); }   // the Lamplighter puts the lights out
    const low = P.health < P.maxHealth * 0.35 ? (1 - P.health / (P.maxHealth * 0.35)) * (0.55 + 0.25 * Math.sin(this.time * 6)) : 0;
    const a = clamp(P.hurtFlash * 0.75 + low * 0.6, 0, 0.9);
    if (a > 0.01) {
      const grad = g.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, H * 0.85);
      grad.addColorStop(0, 'rgba(160,10,20,0)'); grad.addColorStop(1, `rgba(150,8,18,${a})`);
      g.fillStyle = grad; g.fillRect(0, 0, W, H);
    }
    if (game.instaKill > 0 || game.doublePoints > 0) {
      const c = game.instaKill > 0 ? '200,30,30' : '255,200,40';
      const grad = g.createRadialGradient(W / 2, H / 2, H * 0.45, W / 2, H / 2, H * 0.9);
      grad.addColorStop(0, `rgba(${c},0)`); grad.addColorStop(1, `rgba(${c},0.18)`);
      g.fillStyle = grad; g.fillRect(0, 0, W, H);
    }
    if (P.dashT > 0 || Math.hypot(P.vel.x, P.vel.z) > 1300) {
      const sp = clamp((Math.hypot(P.vel.x, P.vel.z) - 1100) / 1200, 0, 0.5) + (P.dashT > 0 ? 0.35 : 0);
      g.strokeStyle = `rgba(255,255,255,${0.12 * sp})`; g.lineWidth = 2;
      for (let i = 0; i < 24; i++) {
        const a = (i / 24) * Math.PI * 2 + this.time * 0.7, r0 = H * (0.42 + 0.05 * Math.sin(i * 7.3 + this.time * 9)), r1 = H * 0.9;
        g.beginPath(); g.moveTo(W / 2 + Math.cos(a) * r0, H / 2 + Math.sin(a) * r0); g.lineTo(W / 2 + Math.cos(a) * r1, H / 2 + Math.sin(a) * r1); g.stroke();
      }
    }
  }
  // down the sights the edges of the view darken a little, so the eye goes to the middle (a scope has its own)
  drawAimShade(game) {
    const a = game.vm.aimA || 0; if (a < 0.02 || game.vm.scoped || game.vm.wield) return;
    const g = this.g, W = this.W, H = this.H, R = Math.hypot(W, H) / 2;
    const gr = g.createRadialGradient(W / 2, H / 2, R * 0.36, W / 2, H / 2, R);
    gr.addColorStop(0, 'rgba(10,7,12,0)'); gr.addColorStop(1, `rgba(10,7,12,${(0.45 * a).toFixed(3)})`);
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
  }
  // the Descent's spells: four slots along the bottom on keys 1 to 4. Each shows its spell on a medallion in the rarity's
  // colour, a dark sweep and the seconds left while it cools down, II at full power, PASSIVE under the ones that go by
  // themselves, a bar while its timed effect lasts, and a word above it when a key press did nothing (and why)
  spellImg(sp) { if (sp.img === undefined) { sp.img = null; smallPic('data:image/svg+xml;utf8,' + encodeURIComponent(spellSvg(sp).replace('<svg ', '<svg width="160" height="160" ')), (im) => { sp.img = im; }, 160); } return sp.img; }
  drawTint(c) {
    const g = this.g, W = this.W, H = this.H, R = Math.hypot(W, H) / 2, a = 0.26 + 0.1 * Math.sin(this.time * 9);
    const gr = g.createRadialGradient(W / 2, H / 2, R * 0.45, W / 2, H / 2, R);
    gr.addColorStop(0, `rgba(${c[0]},${c[1]},${c[2]},0)`); gr.addColorStop(1, `rgba(${c[0]},${c[1]},${c[2]},${a.toFixed(3)})`);
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
  }
  drawScope(W, H, S) {
    const g = this.g, r = H * 0.46;
    g.fillStyle = '#07050a';
    g.beginPath(); g.rect(0, 0, W, H); g.arc(W / 2, H / 2, r, 0, Math.PI * 2, true); g.fill();
    g.strokeStyle = '#07050a'; g.lineWidth = 3 * S;
    g.beginPath(); g.moveTo(W / 2 - r, H / 2); g.lineTo(W / 2 - 14 * S, H / 2); g.moveTo(W / 2 + 14 * S, H / 2); g.lineTo(W / 2 + r, H / 2);
    g.moveTo(W / 2, H / 2 + 14 * S); g.lineTo(W / 2, H / 2 + r); g.moveTo(W / 2, H / 2 - r); g.lineTo(W / 2, H / 2 - 14 * S); g.stroke();
    g.fillStyle = BLOOD; g.beginPath(); g.arc(W / 2, H / 2, 3 * S, 0, Math.PI * 2); g.fill();
    g.strokeStyle = 'rgba(0,0,0,0.6)'; g.lineWidth = 18 * S; g.beginPath(); g.arc(W / 2, H / 2, r - 9 * S, 0, Math.PI * 2); g.stroke();
  }
  // (NOTES 551) High Noon: a clock round the crosshair, whose hours light up one by one until it is twelve. k: how far it is; fl: the moment it is
  drawNoon(cx, cy, S, k, fl) {
    const g = this.g, R = 62 * S * (1 + 0.10 * fl); g.save(); g.translate(cx, cy); g.lineCap = 'round';
    for (const [w, c] of [[7 * S, 'rgba(34,18,4,0.55)'], [3.2 * S, `rgba(255,${Math.round(204 + 40 * fl)},${Math.round(84 + 130 * fl)},0.95)`]]) { g.lineWidth = w; g.strokeStyle = c; g.beginPath(); g.arc(0, 0, R, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.max(0.001, k)); g.stroke(); }
    for (let i = 1; i <= 12; i++) { const a = i / 12 * Math.PI * 2, x = Math.sin(a), y = -Math.cos(a), on = k >= i / 12 - 0.004, q = i % 3 === 0, r0 = R - (q ? 17 : 12) * S, r1 = R - 6 * S; for (const [w, c] of [[(q ? 7.5 : 6) * S, 'rgba(34,18,4,0.55)'], [(q ? 4 : 2.8) * S, on ? '#ffe9a8' : 'rgba(255,214,110,0.32)']]) { g.lineWidth = w; g.strokeStyle = c; g.beginPath(); g.moveTo(x * r0, y * r0); g.lineTo(x * r1, y * r1); g.stroke(); } }
    g.restore();
  }
  // (NOTES 607) time stands still: thirteen strokes round the crosshair, and they go out one by one. t: how much of it is left, T: how long it is
  drawStill(cx, cy, S, t, T, age) {
    const g = this.g, N = 13, left = t / T * N, pop = Math.max(0, 1 - age / 0.22), R = (66 + 16 * pop) * S, low = t < 1 ? 0.5 + 0.5 * Math.sin(t * 19) : 0; g.save(); g.translate(cx, cy); g.lineCap = 'round';
    for (let i = 0; i < N; i++) { const a = (i + 0.5) / N * Math.PI * 2, x = Math.sin(a), y = -Math.cos(a), f = Math.max(0, Math.min(1, left - (N - 1 - i))), q = f > 0 && f < 1, r0 = R - (f > 0 ? 18 : 11) * S, r1 = R; for (const [w, c] of [[9 * S, `rgba(10,18,36,${f > 0 ? 0.62 : 0.34})`], [4.8 * S, f > 0 ? `rgba(${Math.round(190 + 65 * low)},${Math.round(232 - 40 * low)},${Math.round(255 - 130 * low)},${q ? 0.35 + 0.6 * f : 0.96})` : 'rgba(150,176,214,0.22)']]) { g.lineWidth = w; g.strokeStyle = c; g.beginPath(); g.moveTo(x * r0, y * r0); g.lineTo(x * r1, y * r1); g.stroke(); } }
    g.restore();
  }
  drawCrosshair(game, P, W, H, S) {
    const g = this.g, cx = W / 2, cy = H / 2;
    if (game.halt && game.halt.on) this.drawStill(cx, cy, S, game.halt.t, game.halt.T, game.halt.T - game.halt.t);
    if (P.noonK > 0) this.drawNoon(cx, cy, S, P.noonK, P.noonFl || 0);
    if (game.vm.scoped) return;
    const ads = game.vm.aimA;
    const spreadPx = Math.tan(P.spreadDeg() * Math.PI / 180) / Math.tan(P.fov * Math.PI / 360) * (W / 2);
    const gap = (6 + spreadPx + P.crossKick * 9) * S / Math.max(S, 0.0001) * (S > 0 ? 1 : 1);
    const O = game.vm.optic, oa = O && !P.wield ? clamp((ads - 0.7) / 0.25, 0, 1) : 0;   // looking through an optic: its own reticle takes over
    const noSight = game.vm.feel && (game.vm.feel.cant || game.vm.feel.twin);   // nothing to sight down: the crosshair stays
    const len = 10 * S, a = noSight ? 1 : (1 - ads * 0.85) * (1 - oa);
    g.globalAlpha = a;
    const tick = (x0, y0, x1, y1) => { g.strokeStyle = INK; g.lineWidth = 5 * S; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); g.strokeStyle = BONE; g.lineWidth = 2.4 * S; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); };
    const G2 = Math.max(gap, 5 * S);
    tick(cx - G2 - len, cy, cx - G2, cy); tick(cx + G2, cy, cx + G2 + len, cy); tick(cx, cy + G2, cx, cy + G2 + len);
    if (P.W.cls !== 'Shotgun') tick(cx, cy - G2 - len, cx, cy - G2);
    g.globalAlpha = 1 - oa;
    g.fillStyle = INK; g.fillRect(cx - 2.5 * S, cy - 2.5 * S, 5 * S, 5 * S); g.fillStyle = BONE; g.fillRect(cx - 1.4 * S, cy - 1.4 * S, 2.8 * S, 2.8 * S);
    if (oa > 0) {
      const col = '#' + O.col.toString(16).padStart(6, '0');
      g.globalAlpha = oa * 0.22; g.fillStyle = col; g.beginPath(); g.arc(cx, cy, 9 * S, 0, Math.PI * 2); g.fill();
      g.globalAlpha = oa;
      if (O.ret === 'cross') {
        const r0 = 7 * S, r1 = 38 * S;
        for (const [w, c] of [[4 * S, 'rgba(0,0,0,0.55)'], [1.9 * S, col]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(cx - r1, cy); g.lineTo(cx - r0, cy); g.moveTo(cx + r0, cy); g.lineTo(cx + r1, cy); g.moveTo(cx, cy + r0); g.lineTo(cx, cy + r1); g.stroke(); }
        g.fillStyle = 'rgba(0,0,0,0.55)'; g.beginPath(); g.arc(cx, cy, 2.9 * S, 0, Math.PI * 2); g.fill();
        g.fillStyle = col; g.beginPath(); g.arc(cx, cy, 1.9 * S, 0, Math.PI * 2); g.fill();
      } else {
        for (const [w, c] of [[3.6 * S, 'rgba(0,0,0,0.4)'], [1.7 * S, col]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(cx, cy, 15 * S, 0, Math.PI * 2); g.stroke(); }   // holo ring and dot
        g.fillStyle = col; g.beginPath(); g.arc(cx, cy, 3 * S, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#fff'; g.globalAlpha = oa * 0.8; g.beginPath(); g.arc(cx, cy, 1.2 * S, 0, Math.PI * 2); g.fill();
      }
    }
    g.globalAlpha = 1;
    if (P.reloading) {
      const f = 1 - P.reloadT / Math.max(P.reloadDur, 0.01);
      g.strokeStyle = 'rgba(0,0,0,0.5)'; g.lineWidth = 5 * S; g.beginPath(); g.arc(cx, cy, 26 * S, 0, Math.PI * 2); g.stroke();
      g.strokeStyle = GOLD; g.lineWidth = 3 * S; g.beginPath(); g.arc(cx, cy, 26 * S, -Math.PI / 2, -Math.PI / 2 + f * Math.PI * 2); g.stroke();
      if (P.stat('ActiveReload') > 0 && !P.arFail) { g.strokeStyle = '#7dff8a'; g.lineWidth = 7 * S; g.beginPath(); g.arc(cx, cy, 26 * S, -Math.PI / 2 + 0.42 * Math.PI * 2, -Math.PI / 2 + 0.62 * Math.PI * 2); g.stroke(); this.hints('[R]', cx, cy + 50 * S, 16 * S, 'center', 0.9); }
    }
    if (P.hitMarker > 0) {
      const k = P.hitMarker / 0.18, s = (9 + 6 * (1 - k)) * S * P.hitScale, o = 6 * S;
      const col = P.hitKill ? BLOOD : P.hitHead ? '#ffb347' : BONE;
      g.globalAlpha = clamp(k * 1.5, 0, 1);
      const x = (sx, sy) => { g.beginPath(); g.moveTo(cx + sx * o, cy + sy * o); g.lineTo(cx + sx * (o + s), cy + sy * (o + s)); g.stroke(); };
      g.strokeStyle = INK; g.lineWidth = 6 * S; x(1, 1); x(-1, 1); x(1, -1); x(-1, -1);
      g.strokeStyle = col; g.lineWidth = 3 * S; x(1, 1); x(-1, 1); x(1, -1); x(-1, -1);
      g.globalAlpha = 1;
    }
    if (P.killPulse > 0) {
      g.globalAlpha = P.killPulse * 0.8;
      this.icon('I_Skull', cx, cy - 46 * S - (1 - P.killPulse) * 12 * S, 30 * S * (1 + (1 - P.killPulse) * 0.3));
      g.globalAlpha = 1;
    }
  }
  drawDamageArcs(game, P, W, H, S) {
    const g = this.g, cx = W / 2, cy = H / 2;
    for (const d of P.damageInd) {
      const to = d.at.clone().sub(P.pos);
      const ang = Math.atan2(to.x, to.z);                 // world yaw toward source
      const fwd = Math.atan2(-Math.sin(P.yaw), -Math.cos(P.yaw));
      let rel = ang - fwd; // positive = to the left? convert to screen angle: 0 = up
      const sx = to.x * Math.cos(P.yaw) - to.z * Math.sin(P.yaw);           // right component
      const sz = -to.x * Math.sin(P.yaw) - to.z * Math.cos(P.yaw);          // forward component
      rel = Math.atan2(sx, sz);
      const a = -Math.PI / 2 + rel, r = 120 * S;
      g.globalAlpha = clamp(d.t / 1.4, 0, 1) * (0.5 + d.s * 0.5);
      g.strokeStyle = BLOOD; g.lineWidth = 10 * S;
      g.beginPath(); g.arc(cx, cy, r, a - 0.32, a + 0.32); g.stroke();
      g.fillStyle = BLOOD;
      g.beginPath(); g.moveTo(cx + Math.cos(a) * (r + 22 * S), cy + Math.sin(a) * (r + 22 * S)); g.lineTo(cx + Math.cos(a - 0.12) * (r + 6 * S), cy + Math.sin(a - 0.12) * (r + 6 * S)); g.lineTo(cx + Math.cos(a + 0.12) * (r + 6 * S), cy + Math.sin(a + 0.12) * (r + 6 * S)); g.fill();
      g.globalAlpha = 1;
    }
  }
  // the blade is in hand: its name, how far it reaches, the swing chain, and the gun waiting on the belt
  drawBlade(P, x, y, S) {
    const g = this.g, MW = MELEE[P.meleeDef || 0], t = P.meleeTier || 0;
    this.text(`${(P.meleeRange() / 100).toFixed(1)} M`, x, y, 62 * S, BONE, 'right', F_BIG, 400, 0.1);
    this.text('REACH', x - this.measure(`${(P.meleeRange() / 100).toFixed(1)} M`, 62 * S, F_BIG) - 12 * S, y - 4 * S, 18 * S, '#bdb3a2', 'right', F_TXT, 700, 0.12);
    for (let i = 0; i < 3; i++) { g.fillStyle = INK; g.fillRect(x - (i + 1) * 46 * S - 1, y + 14 * S, 44 * S, 16 * S); g.fillStyle = P.meleeComboT > 0 && (2 - i) <= P.meleeCombo ? ((2 - i) === 2 ? '#ffb347' : BONE) : 'rgba(255,255,255,0.14)'; g.fillRect(x - (i + 1) * 46 * S + 1, y + 16 * S, 40 * S, 12 * S); }
    this.text(MW.name.toUpperCase() + (t ? ` +${t}` : ''), x, y - 104 * S, 34 * S, RARITY_HEX[MW.rarity], 'right', F_BIG, 400, 0.12);
    this.text(`${Math.round(MW.dmg * P.meleePower())} DAMAGE   HITS ${Math.round(P.meleeCleave())}`, x, y - 75 * S, 18 * S, 'rgba(242,232,213,0.8)', 'right', F_TXT, 700, 0.12);
    this.hints('[Fire] Swing   [Aim] Hold to wind up   [X] Gun', x, y + 50 * S, 18 * S, 'right');
    if (P.flow > 0) this.text(`FLOW x${P.flow}`, x - 150 * S, y + 28 * S, 20 * S, '#7fe3ff', 'right', F_BIG, 400, 0.12);
    if (P.meleeCharge > 0) { const cw = 220 * S, cx = this.W / 2 - cw / 2, cy = this.H * 0.6; g.fillStyle = INK; g.fillRect(cx - 2, cy - 2, cw + 4, 10 * S + 4); g.fillStyle = P.meleeCharge >= 1 ? '#ffd24d' : BONE; g.fillRect(cx, cy, cw * P.meleeCharge, 10 * S); }
    { const n = P.grenades.length, N = n ? GRENADES[P.grenades[n - 1]] : null, label = N ? `${N.name.toUpperCase()}  x${n}` : 'NO GRENADES';
      this.text(label, x, y - 270 * S, 22 * S, N ? N.hex : 'rgba(255,255,255,0.35)', 'right', F_BIG, 400, 0.1);
      this.key('E', x - this.measure(label, 22 * S, F_BIG) - 38 * S, y - 278 * S, 22 * S); }
    let cy = y - 146 * S;
    for (let i = P.maxSlots - 1; i >= 0; i--) { const o = P.weapons[i]; if (o.def < 0) continue; const D = DATA.weapons[o.def]; this.text(`${i + 1}  ${D.name.toUpperCase()}   ${o.ammo} / ${o.reserve}`, x, cy, 18 * S, 'rgba(242,232,213,0.7)', 'right', F_TXT, 700, 0.1); cy -= 24 * S; }
  }
  // when only a handful of enemies are left, point at each one
  drawStragglers(game) {
    const L = game.stragglers(); if (!L.length || L.length > 4) return;
    const S = this.S, W = this.W, H = this.H, g = this.g, m = 54 * S;
    for (const E of L) {
      _v.set(E.pos.x, E.pos.y + E.half + 40, E.pos.z);
      const d = _v.distanceTo(game.player.pos);
      const _bh = projectB(_v, game.camera);
      let x = (_v.x * 0.5 + 0.5) * W, y = (-_v.y * 0.5 + 0.5) * H;
      const behind = _bh; if (behind) { x = W - x; y = H - m - 130 * S; }
      const on = !behind && x > m && x < W - m && y > m + 70 * S && y < H - m - 130 * S;
      x = clamp(x, m, W - m); y = clamp(y, m + 70 * S, H - m - 130 * S);
      const r = (on ? 9 : 13) * S, bob = on ? Math.sin(this.time * 6) * 3 * S : 0;
      g.fillStyle = INK; g.beginPath(); g.moveTo(x, y + r + 4 * S + bob); g.lineTo(x - r - 3 * S, y - r * 0.6 - 3 * S + bob); g.lineTo(x + r + 3 * S, y - r * 0.6 - 3 * S + bob); g.closePath(); g.fill();
      g.fillStyle = '#ff4d40'; g.beginPath(); g.moveTo(x, y + r + bob); g.lineTo(x - r, y - r * 0.6 + bob); g.lineTo(x + r, y - r * 0.6 + bob); g.closePath(); g.fill();
      if (!on) this.text(`${Math.round(d / 100)}m`, x, y + r + 22 * S, 15 * S, BONE, 'center', F_TXT, 700);
    }
  }
  drawCasinoMarker(game) {
    const gate = game.final && game.final.gate;
    if (game.final && game.final.active) return;
    const box = game.box;
    if (!gate && (!box || game.player.pos.distanceTo(box.pos) < 700)) return;
    const S = this.S, W = this.W, H = this.H;
    _v.set(0, 380, 0);
    if (gate) _v.set(gate.x, gate.y + 300, gate.z); else _v.set(box.pos.x, box.pos.y + 260, box.pos.z);
    const d = _v.distanceTo(game.player.pos);
    const _bh = projectB(_v, game.camera);
    let x = (_v.x * 0.5 + 0.5) * W, y = (-_v.y * 0.5 + 0.5) * H;
    const behind = _bh;
    if (behind) { x = W - x; y = H - 40 * S; }
    const m = 60 * S;
    x = clamp(x, m, W - m); y = clamp(y, m + 80 * S, H - m - 120 * S);
    const bob = Math.sin(this.time * 4) * 5 * S;
    this.icon('I_Card', x, y + bob, 52 * S);
    this.text(game.final && game.final.gate ? 'CRYPT' : 'BOX', x, y + 46 * S + bob, 18 * S, GOLD, 'center', F_BIG);
    this.text(`${Math.round(d / 100)}m`, x, y + 66 * S + bob, 15 * S, BONE, 'center', F_TXT, 600);
  }
  // things in the world that teammates need to find: pings, and anyone who is down
  // the builds you are feeding: family, rank and how many buffs it holds, down the left edge
  drawBuilds(P, H, S, ox = 0) {
    if (!P.build) return; const L = Object.keys(BUILDS).filter((b) => P.build[b] > 0).sort((a, b) => P.build[b] - P.build[a]); if (!L.length) return;
    let y = H * 0.36;
    for (const b of L) {
      const n = P.build[b], r = (P.buildRank && P.buildRank[b]) || 0, next = TIERS[r], on = r > 0;
      this.g.globalAlpha = on ? 1 : 0.55;
      this.text(`${b.toUpperCase()}${r ? ' ' + 'I'.repeat(r) : ''}`, ox + 22 * S, y, 15 * S, on ? BUILDS[b].hex : '#b8b0a4', 'left', F_TXT, 700);
      this.text(next ? `${n}/${next}` : `${n}`, ox + 150 * S, y, 13 * S, '#d9cfbd', 'left', F_TXT, 500);
      this.g.globalAlpha = 1; y += 20 * S;
    }
  }
  drawCoop(game) {
    const S = this.S, W = this.W, H = this.H, P = game.player, g = this.g;
    const mark = (pos, lift, label, sub, col, big) => {
      _v.copy(pos); _v.y += lift; const d = Math.round(pos.distanceTo(P.pos) / 100);
      const _bh = projectB(_v, game.camera); if (_bh) return;
      const x = clamp((_v.x * 0.5 + 0.5) * W, 60 * S, W - 60 * S), y = clamp((-_v.y * 0.5 + 0.5) * H, 70 * S, H - 160 * S), r = (big ? 13 : 9) * S;
      g.save(); g.translate(x, y); g.rotate(Math.PI / 4); g.fillStyle = col; g.strokeStyle = 'rgba(10,6,10,0.85)'; g.lineWidth = 3 * S; g.fillRect(-r, -r, r * 2, r * 2); g.strokeRect(-r, -r, r * 2, r * 2); g.restore();
      this.text(`${label}${label ? '  ' : ''}${d}m`, x, y - r - 12 * S, (big ? 20 : 17) * S, col, 'center', F_TXT, 700, 0.06);
      if (sub) this.text(sub, x, y + r + 24 * S, 16 * S, BONE, 'center', F_TXT, 700, 0.06);
    };
    { const Ru = game.descent && game.descent.rule, m = Ru && Ru.mark && game.phase === 'Round' ? Ru.mark() : null; if (m) this.goalMark(game, m); }   // (NOTES 446) what to find
    for (const p of game.pings || []) { const a = p.t > 6 ? 7 - p.t : 1; g.globalAlpha = a; mark(p.pos, 40, p.name, '', toCss(p.col), false); g.globalAlpha = 1; }
    if (!game.net.active) return;
    for (const G of game.net.ghosts.values()) if (G.down && G.fresh) mark(G.pos, 60, `${G.name} is down`, G.rp > 0.02 ? `reviving ${Math.round(G.rp * 100)}%` : `${Math.ceil(G.bleed)}s`, '#ff5a4d', true);
    const T = game.net.reviveTarget;
    if (T && !P.dead && !P.menu) {
      const y = H * 0.62, w = 300 * S;
      this.text(`Reviving ${T.name} up. Stay close.`, W / 2, y, 22 * S, '#7fe0ff', 'center', F_BIG, 400, 0.06);
      this.tube(W / 2 - w / 2, y + 18 * S, w, 12 * S, T.rp || 0, C.sky);
    }
  }
  drawFloaters(game, dt) {
    const S = this.S, W = this.W, H = this.H;
    for (const f of this.floaters) {
      f.t += dt;
      _v.copy(f.pos); _v.y += f.t * 90;
      const _bh = projectB(_v, game.camera);
      if (_bh) continue;
      const k = f.t / f.life;
      const pop = k < 0.12 ? 1 + (0.12 - k) * 5 : 1;
      const x = (_v.x * 0.5 + 0.5) * W + f.dx * S * k, y = (-_v.y * 0.5 + 0.5) * H;
      const sz = 30 * S * f.scale * pop, a = clamp((1 - k) * 2, 0, 1); let tx = x;
      if (f.icon) { const r = (f.alone ? 15 : 11.5) * S * f.scale * pop, w = f.text ? this.measure(f.text, sz, F_BIG, 400) : 0; sym(this.g, f.icon, w ? x - w / 2 - 3 * S : x, y - sz * 0.33, r, f.color, a); if (w) tx = x + r + 3 * S; }
      if (f.text) this.text(f.text, tx, y, sz, f.color, 'center', F_BIG, 400, 0.16, a);
    }
    this.floaters = this.floaters.filter((f) => f.t < f.life);
  }
  drawEnemyBars(game, P) {
    const S = this.S, W = this.W, H = this.H, g = this.g;
    for (const E of game.enemies) {
      if (E.dead || E.isBoss || E.burrowed) continue;
      const d = E.pos.distanceTo(P.pos);
      if (!(E.sinceHit < 3 || (E.elite && d < 2500))) continue;
      _v.set(E.pos.x, E.pos.y - E.feetOffset + E.puppet.heightCm + 30, E.pos.z);
      const _bh = projectB(_v, game.camera);
      if (_bh || Math.abs(_v.x) > 1.1 || Math.abs(_v.y) > 1.1) continue;
      const sx = (_v.x * 0.5 + 0.5) * W, sy = (-_v.y * 0.5 + 0.5) * H;
      const k = clamp(1600 / Math.max(d, 1), 0.5, 1.4);
      const bw = 70 * k * S, bh = 7 * k * S;
      const acc = E.elite ? cssRGB(E.accent()) : '#d93326';
      const x0 = sx - bw / 2, e = Math.max(1.5, 2.5 * S * k), hp = clamp(E.health / E.maxHealth, 0, 1), sh = E.shield > 0 && E.maxShield > 0 ? E.shield / E.maxShield : 0;
      this.rrect(x0 - e, sy - e, bw + 2 * e, bh + 2 * e, bh); g.fillStyle = C.ink; g.fill();
      if (hp > 0) { this.rrect(x0, sy, Math.max(bh, bw * hp), bh, bh / 2); g.fillStyle = acc; g.fill(); }
      if (sh > 0) { this.rrect(x0, sy, Math.max(bh, bw * sh), bh * 0.5, bh / 2); g.fillStyle = C.sky; g.fill(); }
    }
  }
  // lay out one menu entry at width iw; returns { h, draw(x, y) }
  menuItem(it, iw, S, P) {
    const g = this.g;
    if (it.kind === 'info') {
      const L = this.wrap(it.text, iw, 20 * S);
      const lh = this.fs(20 * S) * 1.35;
      return { h: L.length * lh + 8 * S, draw: (x, y) => { L.forEach((l, i) => this.text(l, x, y + (i + 0.8) * lh, 20 * S, toCss(it.color), 'left', F_TXT, 600, 0.08)); } };
    }
    if (it.kind === 'result') {
      const h = 60 * S;
      return { h: h + 12 * S, draw: (x, y) => {
        this.rrect(x, y, iw, h, 8 * S); g.fillStyle = 'rgba(0,0,0,0.4)'; g.fill(); g.lineWidth = 2 * S; g.strokeStyle = toCss(it.color); g.globalAlpha = 0.6; g.stroke(); g.globalAlpha = 1;
        let size = 34 * S; const tw = this.measure(it.text, size, F_BIG); if (tw > iw - 30 * S) size *= (iw - 30 * S) / tw;
        this.text(it.text, x + iw / 2, y + h / 2 + this.fs(size) * 0.36, size, toCss(it.color), 'center', F_BIG, 400, 0.1);
      } };
    }
    if (it.kind === 'wheel') {
      const R = 150 * S;
      return { h: R * 2 + 44 * S, draw: (x, y) => {
        const M = P.menu, n = M.wheel.length, cx = x + iw / 2, cy = y + R + 26 * S, a = Math.PI * 2 / n;
        g.beginPath(); g.arc(cx, cy, R + 8 * S, 0, Math.PI * 2); g.fillStyle = GOLD; g.fill();
        for (let i = 0; i < n; i++) {
          // wedge i sits under the pointer (straight up) when M.ang is inside [i*a, (i+1)*a)
          const a0 = -Math.PI / 2 + i * a - M.ang, w = M.wheel[i];
          g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, R, a0, a0 + a); g.closePath();
          g.fillStyle = w < 0 ? '#3a0c12' : i % 2 ? '#2a1a22' : '#1c1218'; g.fill();
          g.save(); g.translate(cx, cy); g.rotate(a0 + a / 2);
          g.fillStyle = w < 0 ? '#ff4d40' : RARITY_HEX[WD(w).rarity]; g.fillRect(R - 12 * S, -R * Math.tan(a / 2) * 0.86, 12 * S, R * Math.tan(a / 2) * 1.72);
          const nm = w < 0 ? 'BUST' : WD(w).name.toUpperCase(); let fs = 17 * S; const tw = this.measure(nm, fs, F_BIG); if (tw > R * 0.62) fs *= (R * 0.62) / tw;
          this.text(nm, R * 0.9 - 14 * S, this.fs(fs) * 0.35, fs, w < 0 ? '#ff4d40' : RARITY_HEX[WD(w).rarity], 'right', F_BIG, 400, 0);
          g.restore();
        }
        g.beginPath(); g.arc(cx, cy, 16 * S, 0, Math.PI * 2); g.fillStyle = GOLD; g.fill();
        g.beginPath(); g.moveTo(cx, cy - R + 22 * S); g.lineTo(cx - 14 * S, cy - R - 12 * S); g.lineTo(cx + 14 * S, cy - R - 12 * S); g.closePath(); g.fillStyle = BONE; g.fill(); g.lineWidth = 3 * S; g.strokeStyle = INK; g.stroke();
      } };
    }
    if (it.kind === 'cards') {
      const ch = 104 * S, cw = 74 * S;
      return { h: ch + 44 * S, draw: (x, y) => {
        this.text(it.label, x, y + 22 * S, 18 * S, 'rgba(242,232,213,0.8)', 'left', F_TXT, 700, 0.08);
        it.cards.forEach((c, i) => this.playingCard(c, x + i * (cw + 10 * S), y + 32 * S, cw, ch, i === it.hide));
      } };
    }
    if (it.kind === 'stats') {
      return { h: 58 * S, draw: (x, y) => {
        const cw = iw / it.items.length;
        it.items.forEach(([k, v], i) => {
          this.text(k, x + i * cw, y + 18 * S, 14 * S, 'rgba(242,232,213,0.6)', 'left', F_TXT, 700, 0.08);
          this.text(v, x + i * cw, y + 48 * S, 30 * S, BONE, 'left', F_BIG, 400, 0.1);
        });
      } };
    }
    if (it.kind === 'pay') {
      const cols = 2, rh = this.fs(19 * S) * 1.55, rows = Math.ceil(it.rows.length / cols);
      return { h: rows * rh + 46 * S, draw: (x, y) => {
        this.text('PAYTABLE', x, y + 24 * S, 15 * S, 'rgba(255,205,90,0.85)', 'left', F_TXT, 700, 0.08);
        g.fillStyle = 'rgba(255,205,90,0.3)'; g.fillRect(x + 80 * S, y + 18 * S, iw - 80 * S, 2 * S);
        const cw = iw / cols;
        it.rows.forEach(([a, b, c], i) => {
          const cx = x + (i % cols) * cw, cy = y + 38 * S + Math.floor(i / cols) * rh + rh * 0.62;
          this.text(a, cx, cy, 19 * S, BONE, 'left', F_TXT, 700, 0.08);
          this.text(b, cx + cw - 30 * S, cy, 19 * S, c, 'right', F_TXT, 700, 0.08);
          g.fillStyle = 'rgba(242,232,213,0.12)'; g.fillRect(cx, cy + 8 * S, cw - 30 * S, 1);
        });
      } };
    }
    // option card
    const kh = 40 * S, nameSize = 28 * S, descSize = 18 * S, priceSize = 32 * S;
    const priceStr = it.price !== undefined ? `$${cash(it.price)}` : '';
    const pw = priceStr ? this.measure(priceStr, priceSize, F_BIG) + 30 * S : 0;
    const ic = it.icon ? 58 * S : 0;
    const left = 24 * S + kh * 1.6 + (ic ? ic + 8 * S : 0);
    const descL = it.desc ? this.wrap(it.desc + (it.note ? `  (${it.note})` : ''), iw - left - pw - 20 * S, descSize) : [];
    const dlh = this.fs(descSize) * 1.32;
    // the build bar: pips for what you hold, one more for this buff, and in plain words what that does
    const B = it.build, bSize = 15 * S, blh = this.fs(bSize) * 1.35; let bLines = [];
    if (B) {
      const head = !B.target ? `${B.name}: fully awake` : B.wakes ? `WAKES ${B.name} ${B.rankName}` : B.owned ? `${B.name}  ${B.n + 1} of ${B.target}` : `Starts ${B.name}  (1 of ${B.target})`;
      bLines.push({ head, pips: B.target ? [B.n, B.target] : null });
      if (B.power) for (const l of this.wrap((B.wakes ? '' : `At ${B.target}: `) + B.power, iw - left - pw - 30 * S, bSize)) bLines.push({ text: l, bright: B.wakes });
      for (const c of B.combos) for (const l of this.wrap('+ ' + c, iw - left - pw - 30 * S, bSize)) bLines.push({ text: l, combo: true });
    }
    const bh = bLines.length ? bLines.length * blh + 14 * S : 0;
    const h = Math.max(ic ? 74 * S : 62 * S, 50 * S + descL.length * dlh + (descL.length ? 6 * S : 0)) + bh;
    return { h: h + 10 * S, draw: (x, y) => {
      const afford = it.price === undefined || P.money >= it.price;
      const a = it.disabled ? 0.45 : 1;
      g.globalAlpha = a;
      this.rrect(x, y, iw, h, 8 * S); g.fillStyle = 'rgba(255,255,255,0.05)'; g.fill();
      g.fillStyle = toCss(it.tagColor || it.color); g.fillRect(x, y + 8 * S, 4 * S, h - 16 * S);
      g.globalAlpha = 1;
      this.key(it.key, x + 18 * S, y + (ic ? h / 2 : 31 * S), kh, it.disabled ? 'rgba(242,232,213,0.5)' : BONE, a);
      if (ic) this.icon(it.icon, x + 24 * S + kh * 1.45 + ic / 2, y + h / 2, ic, a);
      const nw = this.text(it.name, x + left, y + 40 * S, nameSize, toCss(it.color), 'left', F_BIG, 400, 0.1, a);
      let tgx = x + left + nw + 14 * S;
      if (it.suit) { this.suit(SUITS.indexOf(it.suit), tgx + 9 * S, y + 30 * S, 10 * S, SUIT_HEX[it.suit]); tgx += 26 * S; }
      if (it.tag) this.chip(it.tag, tgx, y + 30 * S, 14 * S, toCss(it.tagColor || it.color));
      descL.forEach((l, i) => this.text(l, x + left, y + 50 * S + (i + 0.8) * dlh, descSize, '#cdc3b2', 'left', F_TXT, 600, 0.06, a));
      if (bLines.length) {
        let by = y + h - bh + 4 * S; const bx = x + left;
        g.fillStyle = B.hex; g.globalAlpha = B.wakes ? 0.22 : B.owned ? 0.12 : 0.05; this.rrect(bx - 10 * S, by - 2 * S, iw - left - pw - 4 * S, bh - 6 * S, 6 * S); g.fill(); g.globalAlpha = 1;
        g.fillStyle = B.hex; g.fillRect(bx - 10 * S, by - 2 * S, 3 * S, bh - 6 * S);
        for (const L of bLines) {
          const ty = by + blh * 0.78;
          if (L.head) {
            const tw = this.text(L.head, bx, ty, bSize, B.hex, 'left', F_TXT, 800, 0.06);
            if (L.pips) { let px = bx + tw + 14 * S; const r = 5 * S; for (let k = 0; k < L.pips[1]; k++) { g.beginPath(); g.arc(px + r, ty - r * 0.9, r, 0, Math.PI * 2); if (k < L.pips[0]) { g.fillStyle = B.hex; g.fill(); } else if (k === L.pips[0]) { g.fillStyle = '#ffffff'; g.fill(); g.lineWidth = 2 * S; g.strokeStyle = B.hex; g.stroke(); } else { g.lineWidth = 1.5 * S; g.strokeStyle = 'rgba(255,255,255,0.3)'; g.stroke(); } px += r * 2 + 5 * S; } if (B.owned && !B.wakes) this.text('in your build', px + 8 * S, ty, 13 * S, '#d9cfbd', 'left', F_TXT, 500); }
          } else this.text(L.text, bx, ty, bSize, L.combo ? '#ffffff' : L.bright ? '#fff4d0' : '#b5ab9a', 'left', F_TXT, L.combo || L.bright ? 700 : 500, 0.06);
          by += blh;
        }
      }
      if (priceStr) this.text(priceStr, x + iw - 18 * S, y + h / 2 + this.fs(priceSize) * 0.36, priceSize, afford ? GOLD : '#c0463c', 'right', F_BIG, 400, 0.1, a);
    } };
  }
  drawMenu(game, P, W, H, S) {
    const M = P.menuText(); if (!M) return;
    const g = this.g;
    const w = Math.min(900 * S, W - 40 * S), x = (W - w) / 2, pad = 36 * S, iw = w - pad * 2;
    const reels = P.menu.type === 'Slots';
    const items = (M.showHelp ? M.help : M.lines).map((it) => this.menuItem(it, iw, S, P));
    const headH = 88 * S;
    const showReels = reels && !M.showHelp;
    const h = headH + 22 * S + (showReels ? 178 * S : 0) + items.reduce((a, i) => a + i.h, 0) + 66 * S;
    const y = Math.max(16 * S, (H - h) / 2 - 20 * S);
    g.fillStyle = 'rgba(8,4,8,0.4)'; g.fillRect(0, 0, W, H);
    this.panel(x, y, w, h, GOLD, 'rgba(20,10,16,0.95)', 18 * S);
    const grd = g.createLinearGradient(0, y, 0, y + headH);
    grd.addColorStop(0, 'rgba(200,33,27,0.55)'); grd.addColorStop(1, 'rgba(120,14,20,0.35)');
    this.panel(x + 4 * S, y + 4 * S, w - 8 * S, headH - 4 * S, null, grd, 15 * S);
    g.fillStyle = GOLD; g.fillRect(x + 4 * S, y + headH, w - 8 * S, 2 * S);
    const tw = this.text(M.title, x + pad, y + headH * 0.72, 52 * S, GOLD, 'left', F_BIG, 400, 0.08);
    // "?" badge: opens the explanation for this station
    const qx = x + pad + tw + 30 * S, qy = y + headH * 0.5, qr = Math.max(17 * S, this.fs(0) * 0.9);
    g.beginPath(); g.arc(qx, qy, qr, 0, Math.PI * 2); g.fillStyle = M.showHelp ? GOLD : 'rgba(0,0,0,0.45)'; g.fill(); g.lineWidth = 2 * S; g.strokeStyle = GOLD; g.stroke();
    this.text('?', qx, qy + qr * 0.42, qr * 1.25, M.showHelp ? INK : GOLD, 'center', F_BIG, 400, 0);
    if (!game.descent) this.chip(`$${Math.floor(P.money / 10).toLocaleString()}`, x + w - pad, y + headH * 0.5, 18 * S, GOLD, 'rgba(0,0,0,0.45)', 'right');
    let cy = y + headH + 22 * S;
    if (showReels) { this.drawReels(P, W / 2, cy + 80 * S, S); cy += 178 * S; }
    for (const it of items) { it.draw(x + pad, cy); cy += it.h; }
    g.fillStyle = 'rgba(255,205,90,0.25)'; g.fillRect(x + pad, y + h - 58 * S, iw, 1.5 * S);
    const foot = M.showHelp ? '[?] Back' : `${M.footer}${M.footer ? '   ' : ''}[?] Info`;
    this.hints(foot, W / 2, y + h - 30 * S, 19 * S, 'center');
  }
  drawReels(P, cx, cy, S) {
    const M = P.menu, g = this.g;
    const sym = ['CHERRY', 'BELL', 'BAR', '7', 'CROWN', 'CLOVER', 'SKULL'];
    const cols = ['#d8202e', '#c98a10', '#1d1418', '#d8202e', '#c07a10', '#2e9a3a', '#3a3036'];
    const rw = 164 * S, rh = 132 * S, gap = 18 * S;
    const total = rw * 3 + gap * 2;
    // cabinet bezel
    this.rrect(cx - total / 2 - 18 * S, cy - rh / 2 - 16 * S, total + 36 * S, rh + 32 * S, 14 * S);
    g.fillStyle = '#2a0c12'; g.fill(); g.lineWidth = 3 * S; g.strokeStyle = GOLD; g.stroke();
    for (let i = 0; i < 3; i++) {
      const x = cx + (i - 1) * (rw + gap) - rw / 2, y = cy - rh / 2;
      let s, nextS = 0, spinning = false, off = 0;
      if (M.stage === 0) s = (Math.floor(this.time * 0.5) + i * 2) % 7;
      else if (M.stage === 1) { const r = P.slotReel(i); s = r.sym; nextS = r.next; spinning = r.spinning; off = -r.frac * rh; }
      else s = M.reels[i];
      g.save(); g.beginPath(); g.rect(x, y, rw, rh); g.clip();
      g.fillStyle = '#f4ecdc'; g.fillRect(x, y, rw, rh);
      const drawSym = (k, oy) => {
        if (k === 5) this.icon('I_Clover', x + rw / 2, cy + oy, 82 * S);
        else if (k === 6) this.icon('I_Skull', x + rw / 2, cy + oy, 82 * S);
        else {
          let size = (k === 3 ? 96 : 50) * S; const tw = this.measure(sym[k], size, F_BIG); if (tw > rw - 24 * S) size *= (rw - 24 * S) / tw;
          this.text(sym[k], x + rw / 2, cy + oy + this.fs(size) * 0.36, size, cols[k], 'center', F_BIG, 400, 0);
        }
      };
      drawSym(s, off);
      if (spinning) drawSym(nextS, off + rh);
      // drum shading: dark at the top and bottom edges
      const sh = g.createLinearGradient(0, y, 0, y + rh);
      sh.addColorStop(0, 'rgba(40,20,20,0.55)'); sh.addColorStop(0.22, 'rgba(40,20,20,0)'); sh.addColorStop(0.78, 'rgba(40,20,20,0)'); sh.addColorStop(1, 'rgba(40,20,20,0.55)');
      g.fillStyle = sh; g.fillRect(x, y, rw, rh);
      g.restore();
      g.lineWidth = 3 * S; g.strokeStyle = INK; g.strokeRect(x, y, rw, rh);
    }
    // payline
    g.fillStyle = 'rgba(200,33,27,0.85)';
    g.fillRect(cx - total / 2 - 18 * S, cy - 1.5 * S, 14 * S, 3 * S); g.fillRect(cx + total / 2 + 4 * S, cy - 1.5 * S, 14 * S, 3 * S);
  }
  // who is doing the work this run: kills and damage for everyone in the game, the best first
  drawLeaderboard(game, P, x, y, w, S) {
    const g = this.g, me = { name: (game.net && game.net.name) || 'You', kills: P.kills | 0, dmg: P.dmgAll || 0, me: true, dead: P.dead };
    const rows = [me]; if (game.net && game.net.ghosts) for (const G of game.net.ghosts.values()) if (G.fresh) rows.push({ name: G.name || 'Player', kills: G.kills | 0, dmg: G.dmg || 0, dead: G.dead });
    rows.sort((a, b) => b.dmg - a.dmg || b.kills - a.kills);
    const rh = 46 * S, h = 86 * S + rows.length * rh + 14 * S, top = rows[0].dmg || 1;
    this.panel(x, y, w, h, GOLD, 'rgba(20,10,16,0.95)', 14 * S);
    const px = x + 20 * S, rx = x + w - 20 * S;
    this.text('THIS RUN', px, y + 40 * S, 26 * S, GOLD, 'left', F_BIG, 400, 0.12);
    this.text('KILLS', rx - 96 * S, y + 68 * S, 13 * S, 'rgba(242,232,213,0.6)', 'right', F_TXT, 700, 0.08);
    this.text('DAMAGE', rx, y + 68 * S, 13 * S, 'rgba(242,232,213,0.6)', 'right', F_TXT, 700, 0.08);
    g.fillStyle = GOLD; g.fillRect(px, y + 76 * S, w - 40 * S, 2 * S);
    const fmt = (n) => n >= 1e6 ? (n / 1e6).toFixed(1) + 'M' : n >= 1e4 ? Math.round(n / 1000) + 'k' : Math.round(n).toLocaleString();
    rows.forEach((r, i) => {
      const ry = y + 86 * S + i * rh;
      if (r.me) { g.fillStyle = 'rgba(255,205,90,0.1)'; g.fillRect(px - 8 * S, ry, w - 24 * S, rh - 4 * S); }
      g.fillStyle = 'rgba(255,255,255,0.08)'; g.fillRect(px, ry + rh - 10 * S, (w - 40 * S), 3 * S);
      g.fillStyle = r.me ? GOLD : 'rgba(242,232,213,0.6)'; g.fillRect(px, ry + rh - 10 * S, (w - 40 * S) * clamp(r.dmg / top, 0, 1), 3 * S);   // share of the top damage
      this.text(`${i + 1}`, px, ry + 26 * S, 18 * S, 'rgba(242,232,213,0.5)', 'left', F_BIG, 400, 0.1);
      let nm = String(r.name).toUpperCase(); while (nm.length > 3 && this.measure(nm, 20 * S, F_BIG) > w - 210 * S) nm = nm.slice(0, -1);
      this.text(nm, px + 24 * S, ry + 26 * S, 20 * S, r.dead ? 'rgba(242,232,213,0.4)' : r.me ? GOLD : BONE, 'left', F_BIG, 400, 0.1);
      this.text(`${r.kills}`, rx - 96 * S, ry + 26 * S, 20 * S, BONE, 'right', F_BIG, 400, 0.1);
      this.text(fmt(r.dmg), rx, ry + 26 * S, 20 * S, BONE, 'right', F_BIG, 400, 0.1);
    });
  }
  drawInventory(game, P, W, H, S) {
    const g = this.g;
    const LB = 300 * S, gap = 16 * S, wAll = Math.min(1400 * S, W - 60 * S - LB - gap), xAll = (W - wAll - LB - gap) / 2, y = 90 * S, h = H - 200 * S, pad = 30 * S, lw = 400 * S;
    g.fillStyle = 'rgba(8,4,8,0.4)'; g.fillRect(0, 0, W, H);
    this.panel(xAll, y, wAll, h, GOLD, 'rgba(20,10,16,0.95)', 18 * S);
    this.drawLeaderboard(game, P, xAll + wAll + gap, y, LB, S);
    // left column: who you are and what you are carrying
    { const lx = xAll + pad, rx = lx + lw - 20 * S; let ly = y + 62 * S;
      this.text(P.cls.name.toUpperCase(), lx, ly, 40 * S, GOLD, 'left', F_BIG, 400, 0.08); ly += 22 * S;
      g.fillStyle = GOLD; g.fillRect(lx, ly, lw - 20 * S, 2 * S); ly += 30 * S;
      const pc = (v) => `${v >= 0 ? '+' : ''}${Math.round(v * 100)}%`, st = (n) => P.stat(n);
      const rows = [['Health', `${Math.ceil(P.health)} / ${Math.round(P.maxHealth)}`], ['Move speed', `${Math.round(P.maxWalk)}`], ['Damage', pc(st('Damage'))], ['Fire rate', pc(st('FireRate'))], ['Reload speed', pc(st('ReloadSpeed'))],
        ['Crit chance', pc(st('CritChance'))], ['Crit damage', pc(st('CritDamage'))], ['Headshot damage', pc(st('HeadshotDamage'))], ['Armor', pc(st('Armor'))], ['Health regen', `${(+st('HealthRegen')).toFixed(1)} /s`], ].concat(game.descent ? [['Spell damage', `+${Math.round(P.spellBonus() * 100)}%`], ['Dodge chance', pc(st('Evasion'))], ['Shield', `${Math.round(st('ShieldRegen'))}`]] : [['Money gain', pc(st('MoneyGain'))], ['Luck', `${Math.round(P.luck)}`]]);   // (NOTES 135)
      for (const [k, v] of rows) { this.text(k, lx, ly, 17 * S, 'rgba(242,232,213,0.7)', 'left', F_TXT, 600, 0.04); this.text(v, rx, ly, 18 * S, BONE, 'right', F_TXT, 700, 0.04); ly += 25 * S; }
      ly += 22 * S; this.text('WEAPONS', lx, ly, 28 * S, GOLD, 'left', F_BIG, 400, 0.08); ly += 12 * S; g.fillStyle = GOLD; g.fillRect(lx, ly, lw - 20 * S, 2 * S); ly += 32 * S;
      P.weapons.forEach((Sl, i) => {
        if (Sl.def < 0) return; const Wd = DATA.weapons[Sl.def], col = RARITY_HEX[Wd.rarity];
        this.text(`${i + 1}`, lx, ly, 16 * S, 'rgba(242,232,213,0.5)', 'left', F_TXT, 700); this.text(Wd.name.toUpperCase(), lx + 22 * S, ly, 22 * S, col, 'left', F_BIG, 400, 0.08);
        if (game && game.descent) { const I = Meta.gunLevelInfo(Wd.name), ev = Meta.gunEvolved(Wd.name); this.text(`LV ${I.level}${ev ? '  EVOLVED' : ''}`, rx, ly, 16 * S, ev ? '#ffd24d' : '#9ad0ff', 'right', F_TXT, 700); }   // a gun's level, not old stars (NOTES 135)
        else { const t = Math.min(3, Sl.tier), ew = t < 3 ? this.text('\u2605'.repeat(3 - t), rx, ly, 16 * S, 'rgba(242,232,213,0.18)', 'right', F_TXT, 700) : 0, fw = t ? this.text('\u2605'.repeat(t), rx - ew, ly, 16 * S, GOLD, 'right', F_TXT, 700) : 0; this.text(Wd.cls, rx - ew - fw - 8 * S, ly, 15 * S, 'rgba(242,232,213,0.75)', 'right', F_TXT, 700, 0.06); } ly += 22 * S;
        if (game && game.descent) { const L = Meta.modsOn(Wd.name).map((id) => (MODS.find((m) => m.id === id) || {}).name).filter(Boolean); { const nh = Meta.hybridsOf(Wd.name).length; if (nh) L.unshift(nh > 1 ? `${nh} hybrids` : 'Hybrid'); } this.text(L.length ? L.join(', ') : 'No mods fitted', lx + 22 * S, ly, 14 * S, L.length ? '#8affc1' : 'rgba(242,232,213,0.4)', 'left', F_TXT, 700, 0.04); ly += 20 * S; }   // its mods (NOTES 135)
        else if (Sl.cores && (Sl.cores.length || (Sl.packs && Sl.packs.length) || (Sl.tunes && Sl.tunes.length))) {   // the Descent: its parts (kind and level), its pressed pairs, then its elements
          let px = lx + 22 * S;
          for (const u of Sl.cores.concat(...(Sl.packs || []), Sl.tunes || [])) { const U = DATA.upgrades[u]; if (!U) continue; const w = this.text(U.name, px, ly, 15 * S, U.hex || BONE, 'left', F_TXT, 700, 0.06); px += w + 14 * S; if (px > rx - 90 * S) { px = lx + 22 * S; ly += 18 * S; } }
          ly += 20 * S;
        } else if (!Sl.mods.length || (game && game.descent)) { this.text(game && game.descent ? 'No parts yet' : 'No workbench upgrades', lx + 22 * S, ly, 14 * S, 'rgba(242,232,213,0.4)', 'left', F_TXT, 600); ly += 20 * S; }
        if (!(game && game.descent)) for (const u of Sl.mods) { const U = DATA.upgrades[u]; this.text(U.name, lx + 22 * S, ly, 15 * S, RARITY_HEX[U.rarity], 'left', F_TXT, 700, 0.06); ly += 18 * S; for (const l of this.wrap(U.desc, lw - 46 * S, 13 * S).slice(0, 2)) { this.text(l, lx + 22 * S, ly, 13 * S, '#b5ab9a', 'left', F_TXT, 600); ly += 16 * S; } ly += 2 * S; }
        ly += 12 * S;
      });
      if (FEAT.melee) { const Md = MELEE[P.meleeDef || 0]; this.text('Q', lx, ly, 16 * S, 'rgba(242,232,213,0.5)', 'left', F_TXT, 700); this.text(Md.name.toUpperCase(), lx + 22 * S, ly, 22 * S, RARITY_HEX[Md.rarity] || BONE, 'left', F_BIG, 400, 0.08); this.text(P.meleeTier > 0 ? `Honed x${P.meleeTier}` : 'Blade', rx, ly, 15 * S, 'rgba(242,232,213,0.75)', 'right', F_TXT, 700, 0.06); }
      g.fillStyle = 'rgba(214,170,80,0.35)'; g.fillRect(lx + lw - 2 * S, y + 24 * S, 2 * S, h - 80 * S);
    }
    const x = xAll + lw + 14 * S, w = wAll - lw - 14 * S;
    this.text(game.descent ? 'SPELLS' : 'UPGRADES', x + pad, y + 62 * S, 52 * S, GOLD, 'left', F_BIG, 400, 0.08);
    let cx = x + w - pad;
    for (const [lab, val, col] of [['POWER', Math.round(P.power()), BONE], ['HEADSHOTS', P.headshots, BONE], ['KILLS', P.kills, BONE]]) {
      const vw = this.text(`${val}`, cx, y + 60 * S, 30 * S, col, 'right', F_BIG, 400, 0.1);
      const lw = this.text(lab, cx, y + 26 * S, 13 * S, 'rgba(242,232,213,0.6)', 'right', F_TXT, 700, 0.06);
      cx -= Math.max(vw, lw) + 40 * S;
    }
    g.fillStyle = GOLD; g.fillRect(x + pad, y + 84 * S, w - pad * 2, 2 * S);
    // suit sets: count toward the next bonus at 3 / 6 / 9 (not in the Descent, which has no buffs)
    if (!game.descent) { let sx = x + pad; const sy = y + 110 * S;
      SUITS.forEach((k, i) => {
        const n = (P.suitCounts || {})[k] || 0, t = (P.suitTiers || {})[k] || 0;
        this.suit(i, sx + 11 * S, sy, 12 * S, SUIT_HEX[k]);
        const tw = this.text(`${n}/${Math.min(9, (t + 1) * 3)}  ${SUIT_BONUS[k]}${t > 1 ? ' x' + t : ''}`, sx + 30 * S, sy + 7 * S, 16 * S, t > 0 ? SUIT_HEX[k] : 'rgba(242,232,213,0.55)', 'left', F_TXT, 700, 0.08);
        sx += tw + 62 * S;
      }); }
    if (game.descent) { this.drawSpellList(P, x + pad, y + 120 * S, w - pad * 2, y + h - 56 * S, S); this.hints('[Tab] Close', W / 2, y + h - 28 * S, 18 * S); return; }
    const list = P.upgradeOrder;
    if (!list.length) this.text('No upgrades yet. Chests and the workbench give them.', x + pad, y + 172 * S, 20 * S, '#bdb3a2', 'left', F_TXT, 600);
    const top = y + 136 * S, bottom = y + h - 56 * S;
    let cols = 3, cardH = 74 * S;
    const rows = () => Math.ceil(list.length / cols);
    while (rows() * (cardH + 10 * S) > bottom - top && cols < 5) cols++;
    if (rows() * (cardH + 10 * S) > bottom - top) cardH = (bottom - top) / rows() - 10 * S;
    const cw = (w - pad * 2 - (cols - 1) * 12 * S) / cols;
    list.forEach((u, i) => {
      const U = DATA.upgrades[u], col = RARITY_HEX[U.rarity];
      const bx = x + pad + (i % cols) * (cw + 12 * S), by = top + Math.floor(i / cols) * (cardH + 10 * S);
      this.rrect(bx, by, cw, cardH, 8 * S); g.fillStyle = 'rgba(255,255,255,0.05)'; g.fill();
      g.fillStyle = col; g.fillRect(bx, by + 6 * S, 4 * S, cardH - 12 * S);
      const ns = cols > 3 ? 19 * S : 21 * S;
      const isz = Math.min(cardH - 14 * S, 56 * S); this.icon(`U_${u}`, bx + 12 * S + isz / 2, by + cardH / 2, isz);
      const tx0 = bx + 20 * S + isz;
      this.suit(SUITS.indexOf(U.suit), bx + cw - 16 * S, by + 16 * S, 8 * S, SUIT_HEX[U.suit]);
      const nw = this.text(U.name, tx0, by + 28 * S, ns, col, 'left', F_TXT, 700, 0.1);
      if (P.upgradeStacks[u] > 1) this.chip(`x${P.upgradeStacks[u]}`, tx0 + 8 * S + nw, by + 21 * S, 14 * S, col);
      const dl = this.wrap(U.desc, cw - 34 * S - isz, 16 * S);
      const lh = this.fs(16 * S) * 1.25, maxL = Math.max(1, Math.floor((cardH - 36 * S) / lh));
      dl.slice(0, maxL).forEach((l, k) => this.text(k === maxL - 1 && dl.length > maxL ? l + '...' : l, tx0, by + 34 * S + (k + 0.85) * lh, 16 * S, '#c9bfae', 'left', F_TXT, 600, 0.05));
    });
    this.hints('[Tab] Close', W / 2, y + h - 28 * S, 18 * S);
  }
  // the Tab screen's list of your spells: what each one does at the stage you have it, and its cooldown
  drawSpellList(P, x, top, w, bottom, S) {
    const g = this.g, B = P.spells; if (!B) return;
    if (!B.keys().length) { this.text('No spells yet. Every room you clear has a chest: take one of its three. Keys 1 to 4 cast them.', x, top + 40 * S, 20 * S, '#bdb3a2', 'left', F_TXT, 600); return; }
    const gap = 12 * S, ch = Math.min(104 * S, (bottom - top) / 4 - gap);
    B.slots.forEach((k, i) => {
      const by = top + i * (ch + gap); this.rrect(x, by, w, ch, 8 * S); g.fillStyle = 'rgba(255,255,255,0.05)'; g.fill();
      this.key(`${i + 1}`, x + 10 * S, by + ch / 2, 28 * S);
      if (!k) { this.text('Empty', x + 64 * S, by + ch / 2 + 7 * S, 20 * S, 'rgba(242,232,213,0.45)', 'left', F_TXT, 600); return; }
      const sp = SPELL[k], n = B.lvOf(k), col = spellHex(sp);
      g.fillStyle = col; g.fillRect(x, by + 6 * S, 4 * S, ch - 12 * S);
      const r = Math.min(ch * 0.36, 32 * S), cx = x + 62 * S + r, cy = by + ch / 2;
      g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.fillStyle = col; g.fill(); const im = this.spellImg(sp); if (im) g.drawImage(im, cx - r * 0.66, cy - r * 0.66, r * 1.32, r * 1.32);
      const tx = cx + r + 16 * S, nw = this.text(sp.name, tx, by + 30 * S, 23 * S, col, 'left', F_TXT, 700, 0.1);
      let cxp = tx + nw + 10 * S; cxp += this.chip(sp.kind === 'passive' ? 'PASSIVE' : 'ACTIVE', cxp, by + 23 * S, 13 * S, sp.kind === 'passive' ? '#bfe3ff' : 'rgba(242,232,213,0.85)') + 8 * S;
      cxp += this.chip(`${cdText(B.maxCd(k))} COOLDOWN`, cxp, by + 23 * S, 13 * S, 'rgba(242,232,213,0.85)') + 8 * S;
      this.chip(n > 1 ? 'FULL POWER' : 'STAGE 1', cxp, by + 23 * S, 13 * S, n > 1 ? '#ffd36a' : 'rgba(242,232,213,0.6)');
      const desc = `${sp.s1}  Full power: ${sp.s2}`;
      const dl = this.wrap(desc, w - (tx - x) - 16 * S, 17 * S), lh = this.fs(17 * S) * 1.25, maxL = Math.max(1, Math.floor((ch - 40 * S) / lh));
      dl.slice(0, maxL).forEach((l, q) => this.text(q === maxL - 1 && dl.length > maxL ? l + '...' : l, tx, by + 38 * S + (q + 0.85) * lh, 17 * S, '#d6ccbb', 'left', F_TXT, 600, 0.05));
    });
  }
  // (NOTES 223) the gunship's sight: dark corners, a bracketed cross, the time left, and what to press
  drawChopper(game, P, W, H, S) {
    // (NOTES 224) a gunsight, not just a cross: a green wash with scan lines, a frame with corner readouts, a heading tape,
    // a box on every enemy in view, the reticle (it spreads while the gun runs), and the time left as a bar.
    const g = this.g, C = P.chop, k = Math.min(1, C.t / 0.55) * (C.t > C.T ? Math.max(0, 1 - (C.t - C.T) / 0.45) : 1); if (k <= 0.02) return;
    const cx = W / 2, cy = H / 2, GR = 'rgba(190,255,180,0.92)', DIM = 'rgba(190,255,180,0.45)';
    g.save(); g.globalAlpha = k; g.fillStyle = 'rgba(20,60,24,0.2)'; g.fillRect(0, 0, W, H);
    g.fillStyle = 'rgba(0,0,0,0.1)'; for (let y = (game.time * 40) % (6 * S); y < H; y += 6 * S) g.fillRect(0, y, W, 2 * S);
    const v = g.createRadialGradient(cx, cy, H * 0.36, cx, cy, H * 0.82); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(2,8,3,0.86)'); g.fillStyle = v; g.fillRect(0, 0, W, H);
    // enemies in view
    g.lineWidth = 2 * S; g.strokeStyle = GR; const q = this._cv || (this._cv = game.camera.position.clone());
    for (const E of game.enemies) { if (E.dead || E.burrowed) continue; q.copy(E.pos).project(game.camera); if (q.z > 1 || Math.abs(q.x) > 1 || Math.abs(q.y) > 1) continue; const x = cx + q.x * W / 2, y = cy - q.y * H / 2, r = (E.isBoss ? 30 : 15) * S, b = r * 0.45;
      g.beginPath(); for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { g.moveTo(x + sx * r, y + sy * (r - b)); g.lineTo(x + sx * r, y + sy * r); g.lineTo(x + sx * (r - b), y + sy * r); } g.stroke(); }
    // frame
    const m = 70 * S, L = 46 * S; g.strokeStyle = DIM; g.lineWidth = 3 * S; g.beginPath(); for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const x = cx + sx * (W / 2 - m), y = cy + sy * (H / 2 - m); g.moveTo(x, y - sy * L); g.lineTo(x, y); g.lineTo(x - sx * L, y); } g.stroke();
    // heading tape along the top
    const hd = ((-P.yaw * 180 / Math.PI) % 360 + 360) % 360, ty = m + 26 * S; g.lineWidth = 2 * S; g.beginPath(); for (let d = -40; d <= 40; d += 5) { const a = Math.round(hd / 5) * 5 + d, x = cx + (a - hd) * 7 * S; g.moveTo(x, ty); g.lineTo(x, ty + (a % 15 === 0 ? 14 : 7) * S); if (((a % 360) + 360) % 360 % 45 === 0) this.text(['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'][(((a % 360) + 360) % 360) / 45], x, ty - 8 * S, 15 * S, GR, 'center'); } g.stroke();
    g.fillStyle = GR; g.beginPath(); g.moveTo(cx, ty + 20 * S); g.lineTo(cx - 6 * S, ty + 30 * S); g.lineTo(cx + 6 * S, ty + 30 * S); g.fill();
    // reticle
    const sp = (C.heat || 0) * 8 * S + (C.z > 0.04 ? 3 * S : 0), r = 78 * S + sp, b = 20 * S; g.strokeStyle = GR; g.lineWidth = 2.5 * S; g.beginPath();
    for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { g.moveTo(cx + sx * r, cy + sy * (r - b)); g.lineTo(cx + sx * r, cy + sy * r); g.lineTo(cx + sx * (r - b), cy + sy * r); }
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { g.moveTo(cx + dx * (10 * S + sp), cy + dy * (10 * S + sp)); g.lineTo(cx + dx * (40 * S + sp), cy + dy * (40 * S + sp)); } g.stroke();
    g.beginPath(); g.arc(cx, cy, 2.5 * S, 0, Math.PI * 2); g.fill(); g.lineWidth = 1.5 * S; g.strokeStyle = DIM; g.beginPath(); g.arc(cx, cy, 150 * S, 0, Math.PI * 2); g.stroke();
    // readouts
    const left = Math.max(0, C.T - C.t), lx = m + 16 * S, rx = W - m - 16 * S, by = H - m - 14 * S;
    this.text('CHOPPER GUNNER', lx, m + 34 * S, 24 * S, GR, 'left', F_BIG, 400, 0.06); this.text('25MM  ' + ((C.heat || 0) > 0.6 ? 'FIRING' : 'READY'), lx, m + 60 * S, 16 * S, GR, 'left');
    this.text('ALT 1050', rx, m + 34 * S, 16 * S, GR, 'right'); this.text('HDG ' + String(Math.round(hd)).padStart(3, '0'), rx, m + 56 * S, 16 * S, GR, 'right');
    const w = 360 * S, x0 = cx - w / 2, y0 = H * 0.76; g.fillStyle = 'rgba(8,20,8,0.75)'; g.fillRect(x0, y0, w, 12 * S); g.fillStyle = left < 2 ? '#ffd24a' : '#c8f7b8'; g.fillRect(x0, y0, w * left / C.T, 12 * S); g.strokeStyle = DIM; g.lineWidth = 1.5 * S; g.strokeRect(x0, y0, w, 12 * S);
    this.text(left.toFixed(1), cx, y0 - 12 * S, 30 * S, GR, 'center', F_BIG, 400, 0.06); this.text('HOLD FIRE TO SHOOT', cx, y0 + 38 * S, 18 * S, GR, 'center');
    g.restore();
  }
  drawDeath(game, P, W, H, S) {
    const g = this.g;
    { const sp = game.net && game.net.spec;   // (NOTES 214) dead with a teammate up: you are watching them, so no red curtain
      if (sp && !P.downed) {
        const w = 460 * S, x = W / 2 - w / 2, y = 26 * S;
        this.plate(x, y, w, 78 * S, { fill: C.deep, line: C.gold });
        this.text(`Watching ${sp.name}`, W / 2, y + 32 * S, 26 * S, '#f2e8d5', 'center', F_BIG, 400, 0.06);
        this.tube(x + 30 * S, y + 42 * S, w - 60 * S, 6 * S, sp.hp || 0, C.green);
        this.text(game.touch ? 'Tap fire for the next teammate' : 'Click or jump for the next teammate', W / 2, y + 66 * S, 15 * S, 'rgba(242,232,213,0.75)', 'center', F_TXT, 600, 0.04);
        return;
      } }
    const t = game.time - (game.deathTime || game.time);
    g.fillStyle = `rgba(48,18,10,${clamp(t * 0.6, 0, 0.82)})`; g.fillRect(0, 0, W, H);
    if (t < 0.8) return;
    const a = clamp((t - 0.8) * 2, 0, 1);
    const cy = H * 0.38; let hintY = cy + 388 * S;
    this.text(game.coopDown ? 'You are down' : 'You died', W / 2, cy, 140 * S, '#ff5a45', 'center', F_BIG, 400, 0.06, a);
    { const LS = game.descent && game.descent.ls; if (LS && LS.over && !game.coopDown) {   // (NOTES 353) the Last Stand: how long you lasted above, the board below the run's numbers
      this.text(`You survived ${fmtTime(LS.t)}`, W / 2, cy - 158 * S, 56 * S, '#ffcf6a', 'center', F_BIG, 400, 0.06, a);
      this.text(`${(LS.kills || 0).toLocaleString()} kills${LS.kind === 'group' ? ' together' : ''}, ${LS.newBest ? (LS.prev ? `a new best (before: ${LS.prev.toLocaleString()})` : 'your first score') : `your best: ${LS.best.toLocaleString()}`}`, W / 2, cy - 122 * S, 22 * S, LS.newBest ? '#9affc0' : '#e8dcbc', 'center', F_TXT, 800, 0.12, a);
      const L = LS.board, x0 = W / 2 - 230 * S; let y = cy + 362 * S;
      if (a > 0.5) { this.text(L ? (LS.kind === 'group' ? 'Group leaderboard' : 'Solo leaderboard') : lbOn() ? 'Leaderboard loading' : 'Couldn’t load the leaderboard', W / 2, y, 20 * S, GOLD, 'center', F_BIG, 400, 0.12); y += 28 * S;
        if (L) { if (!L.length) this.text('No scores yet.', W / 2, y, 18 * S, BONE, 'center', F_TXT, 700);
          const mi = L.findIndex((r) => r.me), rows = L.slice(0, 5).map((r, i) => [i, r]); if (mi >= 5) rows.push([mi, L[mi]]);
          for (const [i, r] of rows) { const c = r.me ? '#9affc0' : BONE; this.text(`${i + 1}`, x0, y, 18 * S, c, 'right', F_TXT, 800); this.text(r.names ? r.names.join(', ').slice(0, 60) : `${r.name}${r.cls ? `  -  ${r.cls}` : ''}`, x0 + 16 * S, y, 18 * S, c, 'left', F_TXT, 700); this.text(`${(r.k || 0).toLocaleString()} KILLS`, x0 + 400 * S, y, 18 * S, c, 'right', F_TXT, 800); this.text(fmtTime(r.t), x0 + 470 * S, y, 16 * S, r.me ? c : 'rgba(242,232,213,0.6)', 'right', F_TXT, 700);   /* (NOTES 357) */ y += 23 * S; } }
        hintY = Math.min(H - 24 * S, Math.max(hintY, y + 26 * S)); }   /* (NOTES 360) the Enter hint sits under the board */
    } }
    if (P.downed) {
      const y = H * 0.86, w = 360 * S;
      this.text(P.reviveP > 0.02 ? 'A teammate is reviving you' : `Bleeding out: ${Math.ceil(P.bleed)}`, W / 2, y, 30 * S, P.reviveP > 0.02 ? '#7fe0ff' : '#ff8a80', 'center', F_BIG, 400, 0.08);
      this.tube(W / 2 - w / 2, y + 18 * S, w, 14 * S, P.reviveP > 0.02 ? P.reviveP : P.bleed / 30, P.reviveP > 0.02 ? C.sky : C.red);
    }
      if (a > 0.5 && !P.downed) this.drawLeaderboard(game, P, W - 440 * S, H * 0.2, 400 * S, S);   // (NOTES 212) the run's leaderboard, when it is over for you
      // what did the damage this run, and what landed in the last few seconds
    { const R = P.damageReport().slice(0, 6), x = 40 * S; let y = H * 0.2;
      if (R.length && a > 0.5 && W > 1700 * S) {
        const n = Math.min(7, (P.dmgRecent || []).filter((d) => game.deathTime - d.t < 8).length); this.plate(x - 14 * S, y - 40 * S, 30 * S + 62 * S + Math.max(300 * S, ...R.map((r) => this.measure(`${r.who}, ${r.total} over ${r.hits} hits, biggest ${r.max}`, 19 * S, F_TXT, 600))), (76 + R.length * 26 + 46 + n * 26) * S, { fill: C.deep });
        this.text('Damage taken', x, y, 20 * S, GOLD, 'left', F_BIG, 400, 0.1); y += 30 * S;
        for (const r of R) { this.text(`${r.pct}%`, x + 50 * S, y, 19 * S, BONE, 'right', F_TXT, 700); this.text(`${r.who}, ${r.total} over ${r.hits} hit${r.hits > 1 ? 's' : ''}, biggest ${r.max}`, x + 62 * S, y, 19 * S, 'rgba(242,232,213,0.85)', 'left', F_TXT, 600); y += 26 * S; }
        y += 16 * S; this.text('Last 8 seconds', x, y, 20 * S, '#ff5a4d', 'left', F_BIG, 400, 0.1); y += 30 * S;
        const last = (P.dmgRecent || []).filter((d) => game.deathTime - d.t < 8).slice(-7);
        for (const d of last) { this.text(`-${Math.round(d.dmg)}`, x + 50 * S, y, 19 * S, '#ff8a80', 'right', F_TXT, 700); this.text(`${d.who}   ${(game.deathTime - d.t).toFixed(1)}s before`, x + 62 * S, y, 19 * S, 'rgba(242,232,213,0.85)', 'left', F_TXT, 600); y += 26 * S; }
      } }
    const survived = Math.max(0, game.round - 1);
    const LVL = game.descent && game.descent.level;
    const stats = LVL ? [['Level', LVL.n], ['Kills', P.kills], ['Headshots', P.headshots], ['Spores', `+${(P.sporesRun || 0).toLocaleString()}`], ['New mods', (P.modsRun || []).length]] : game.descent ? [['ROOM', Math.min(5, game.descent.room)], ['KILLS', P.kills], ['HEADSHOTS', P.headshots], ['UPGRADES', P.upgradeOrder.length], ['PARTS', Object.values(P.coreInv || {}).reduce((a, b) => a + b, 0) + P.weapons.reduce((a, w) => a + ((w.cores && w.cores.length) || 0) + 2 * ((w.packs && w.packs.length) || 0), 0)]] : [['ROUND', game.round], ['KILLS', P.kills], ['HEADSHOTS', P.headshots], ['UPGRADES', P.upgradeOrder.length], ['PURSE', `$${cash(P.money)}`]];
    const cw = 170 * S, total = cw * stats.length, x0 = W / 2 - total / 2;
    g.globalAlpha = a; this.panel(x0 - 20 * S, cy + 96 * S, total + 40 * S, 110 * S, 'rgba(255,205,90,0.7)', 'rgba(20,10,16,0.8)', 12 * S); g.globalAlpha = 1;
    stats.forEach(([k, v], i) => {
      const sx = x0 + cw * (i + 0.5);
      this.text(k, sx, cy + 132 * S, 15 * S, 'rgba(242,232,213,0.65)', 'center', F_TXT, 700, 0.06, a);
      this.text(`${v}`, sx, cy + 182 * S, 40 * S, i === 5 ? GOLD : BONE, 'center', F_BIG, 400, 0.1, a);
    });
    this.drawRenown(W, S, cy + 250 * S, a);
    if (t > 2) {
      g.globalAlpha = 0.6 + 0.4 * Math.sin(this.time * 4);
      this.hints('[Enter] Back to the village', W / 2, hintY, 24 * S);
      g.globalAlpha = 1;
    }
  }
  // what the run was worth: class points and anything it unlocked (the ranks that stood here are gone, NOTES 432)
  drawRenown(W, S, y, a = 1) {
    const R = Meta.runSummary();
    if (R.cp) this.text(`${Meta.cls().toUpperCase()} POINTS  +${R.cp}`, W / 2, y, 24 * S, '#ffb070', 'center', F_TXT, 700, 0.1, a);
    if (R.unlocked.length) { const show = R.unlocked.slice(0, 3).join('   |   '); this.text(`Earned: ${show}${R.unlocked.length > 3 ? `   +${R.unlocked.length - 3} more` : ''}`, W / 2, y + 40 * S, 18 * S, '#7dff8a', 'center', F_TXT, 700, 0.1, a); }
  }
  drawVictory(game, P, W, H, S) {
    const g = this.g;
    g.fillStyle = 'rgba(20,10,4,0.78)'; g.fillRect(0, 0, W, H);
    if (game.descent && game.descent.level && game.levelDone) return;   // a level: the clear screen is a window now (level_done.js)
    if (game.descent) return this.drawDescentWon(game, P, W, H, S);
    const cy = H * 0.36;
    this.text('LEVEL COMPLETE', W / 2, cy, 140 * S, GOLD, 'center', F_BIG, 400, 0.06);
    this.text((game.map.final?.win || ""), W / 2, cy + 56 * S, 28 * S, BONE, 'center', F_TXT, 700, 0.1);
    const stats = game.descent ? [['ROOM', Math.min(5, game.descent.room)], ['KILLS', P.kills], ['HEADSHOTS', P.headshots], ['UPGRADES', P.upgradeOrder.length], ['PARTS', Object.values(P.coreInv || {}).reduce((a, b) => a + b, 0) + P.weapons.reduce((a, w) => a + ((w.cores && w.cores.length) || 0) + 2 * ((w.packs && w.packs.length) || 0), 0)]] : [['ROUND', game.round], ['KILLS', P.kills], ['HEADSHOTS', P.headshots], ['UPGRADES', P.upgradeOrder.length], ['PURSE', `$${cash(P.money)}`]];
    const cw = 170 * S, total = cw * stats.length, x0 = W / 2 - total / 2;
    this.panel(x0 - 20 * S, cy + 96 * S, total + 40 * S, 110 * S, GOLD, 'rgba(20,10,16,0.85)', 12 * S);
    stats.forEach(([k, v], i) => { const sx = x0 + cw * (i + 0.5); this.text(k, sx, cy + 132 * S, 15 * S, 'rgba(242,232,213,0.65)', 'center', F_TXT, 700, 0.06); this.text(`${v}`, sx, cy + 182 * S, 40 * S, i === 5 ? GOLD : BONE, 'center', F_BIG, 400, 0.1); });
    this.drawRenown(W, S, cy + 250 * S, 1);
    this.hints('[Enter] Back to the village', W / 2, cy + 388 * S, 24 * S);
  }
  // The Descent, won: who carried it, and which gun was marked for it
  drawDescentWon(game, P, W, H, S) {
    const g = this.g, D = game.descent; if (!D.result) D.reward();
    const R = D.result, pz = D.prize, LV = D.level, home = !LV && D.rescued && pz && pz.kind !== 'hoard', cy = H * (home || LV ? 0.11 : 0.2), EV = '#ff8cff';
    this.text(LV ? `LEVEL ${LV.n} CLEAR` : 'ALL CLEAR', W / 2, cy, 110 * S, GOLD, 'center', F_BIG, 400, 0.06);
    this.text(`${LV ? LV.name.toUpperCase() : R.diff.toUpperCase()}   -   ${P.kills} KILLS   -   ${P.headshots} HEADSHOTS`, W / 2, cy + 46 * S, 22 * S, BONE, 'center', F_TXT, 700, 0.1);
    // what the last boss held, and is now home: the first thing on the page
    let top = cy + 84 * S;
    if (LV) {   // a level (NOTES 111): what clearing it opened
      const GR = '#9affc0', qw = 860 * S, qx = W / 2 - qw / 2, qh = 150 * S, op = D.opened || [], nx = LV.n < levels().length ? levelOf(LV.n + 1) : null;
      this.panel(qx, top, qw, qh, GR, 'rgba(10,26,18,0.94)', 12 * S);
      this.text(op.length ? 'OPENED IN THIMBLEWICK' : nx ? 'THE NEXT LEVEL IS OPEN' : 'THE LAST LEVEL', W / 2, top + 36 * S, 22 * S, GR, 'center', F_TXT, 800, 0.3);
      this.text((op.length ? op.map((k) => UNLOCK_NAMES[k]).join('  &  ') : nx ? `Level ${nx.n}: ${nx.name}` : 'The valley is yours').toUpperCase(), W / 2, top + 92 * S, 48 * S, BONE, 'center', F_BIG, 400, 0.06);
      this.text(op.length && nx ? `Level ${nx.n}, ${nx.name}, is open too.` : nx ? `Power ${nx.power}${nx.boss ? ', and a boss at the end' : ''}.` : 'Every level is cleared.', W / 2, top + 128 * S, 19 * S, '#d8ccb8', 'center', F_TXT, 600, 0.04);
      { const nm = (P.modsRun || []).length; this.text(`+${(P.sporesRun || 0).toLocaleString()} SPORES${nm ? `   -   ${nm} NEW MUTATION MOD${nm > 1 ? 'S' : ''}` : ''}   -   SPEND THEM AT THE MUTATION BENCH`, W / 2, top + qh + 30 * S, 22 * S, '#c8f5a0', 'center', F_TXT, 800, 0.12); }
      top += qh + 54 * S;
    }
    if (home) {
      const GR = '#9affc0', t = (performance.now() / 1000) % 100, qw = 860 * S, qx = W / 2 - qw / 2, qh = (pz.kind === 'gnome' ? 192 : 168) * S;
      const isG = pz.kind === 'gnome', G = isG ? GNOMES.find((q) => q.id === pz.id) : null, M = isG ? null : MACHINES.find((q) => q.id === pz.id);
      g.save(); g.shadowColor = GR; g.shadowBlur = (18 + Math.sin(t * 3) * 8) * S; this.panel(qx, top, qw, qh, GR, 'rgba(10,26,18,0.94)', 12 * S); g.restore();
      this.text(isG ? 'RESCUED  -  HOME TO THIMBLEWICK' : 'NEW MACHINE FOUND', W / 2, top + 36 * S, 22 * S, GR, 'center', F_TXT, 800, 0.3);
      this.text((isG ? `${G.name}, ${G.title}` : M ? M.name : Meta.prizeName(pz)).toUpperCase(), W / 2, top + 92 * S, 52 * S, BONE, 'center', F_BIG, 400, 0.06);
      this.text(isG ? `${G.opens} is open in Thimblewick.` : M ? M.short || M.text : '', W / 2, top + 130 * S, 20 * S, '#d8ccb8', 'center', F_TXT, 600, 0.04);
      if (isG) { const w = G.text.split(' '), half = Math.ceil(w.length / 2), two = G.text.length > 80;   // long: two lines
        if (two) { this.text(w.slice(0, half).join(' '), W / 2, top + 156 * S, 16 * S, '#9a9080', 'center', F_TXT, 600, 0.04); this.text(w.slice(half).join(' '), W / 2, top + 176 * S, 16 * S, '#9a9080', 'center', F_TXT, 600, 0.04); }
        else this.text(G.text, W / 2, top + 156 * S, 17 * S, '#9a9080', 'center', F_TXT, 600, 0.04); }
      else if (M && MACHINE_NEEDS[M.id]) this.text(`An upgrade to ${MACHINE_NAMES[MACHINE_NEEDS[M.id]]}: it takes its place from your next level.`, W / 2, top + 156 * S, 17 * S, '#9a9080', 'center', F_TXT, 600, 0.04);
      else this.text('It turns up on every level from your next one.', W / 2, top + 156 * S, 17 * S, '#9a9080', 'center', F_TXT, 600, 0.04);
      top += qh + 24 * S;
    }
    // the ascension
    const pw = 860 * S, px = W / 2 - pw / 2, py = top, ph = (R.asc && R.ap ? 290 : 250) * S;
    this.panel(px, py, pw, ph, R.asc ? EV : 'rgba(255,205,90,0.6)', 'rgba(20,10,16,0.9)', 12 * S);
    if (R.asc) {
      const L = R.level, A = ASC[L - 1];
      this.text('ASCENDED', W / 2, py + 44 * S, 26 * S, EV, 'center', F_TXT, 700, 0.3);
      this.text(R.asc.toUpperCase(), W / 2, py + 112 * S, 72 * S, BONE, 'center', F_BIG, 400, 0.06);
      for (let k = 0; k < 3; k++) { const sx = W / 2 + (k - 1) * 54 * S, sy = py + 150 * S, r = 15 * S; g.save(); g.translate(sx, sy); g.rotate(Math.PI / 4); g.fillStyle = k < L ? EV : 'rgba(255,255,255,0.12)'; g.fillRect(-r, -r, 2 * r, 2 * r); g.restore(); }
      this.text(`${ROMAN[L]}  ${A.name.toUpperCase()}`, W / 2, py + 200 * S, 24 * S, GOLD, 'center', F_BIG, 400, 0.12);
      this.text(A.text, W / 2, py + 228 * S, 19 * S, BONE, 'center', F_TXT, 600, 0.06);
      if (R.ap) this.text(`+${R.ap} ASCENSION POINT${R.ap > 1 ? 'S' : ''}   -   ${Meta.ap()} to spend at the Forge`, W / 2, py + 266 * S, 20 * S, EV, 'center', F_TXT, 700, 0.12);
    } else {
      this.text('NO NEW ASCENSION', W / 2, py + 70 * S, 40 * S, GOLD, 'center', F_BIG, 400, 0.1);
      this.text(R.already ? `The guns that carried this run already wear their ${R.diff} mark.` : 'No gun did enough of the work to be marked.', W / 2, py + 118 * S, 20 * S, BONE, 'center', F_TXT, 600, 0.06);
      this.text('A gun is marked once on each difficulty: carry a different gun, or go down on a harder one.', W / 2, py + 148 * S, 18 * S, '#bdb3a2', 'center', F_TXT, 600, 0.06);
    }
    // who did the work
    let ty = py + ph + 44 * S;
    this.text(D.level ? 'DAMAGE THIS LEVEL' : 'DAMAGE THIS RUN', W / 2, ty, 16 * S, 'rgba(242,232,213,0.65)', 'center', F_TXT, 700, 0.2); ty += 12 * S;
    for (const q of R.top) { const bw = 520 * S, bx = W / 2 - bw / 2; ty += 34 * S; g.fillStyle = 'rgba(255,255,255,0.1)'; g.fillRect(bx, ty - 16 * S, bw, 22 * S); g.fillStyle = q.name === R.asc ? EV : 'rgba(255,205,90,0.75)'; g.fillRect(bx, ty - 16 * S, bw * q.share, 22 * S); this.text(q.name.toUpperCase(), bx - 14 * S, ty + 2 * S, 18 * S, BONE, 'right', F_TXT, 700, 0.06); this.text(`${Math.round(q.share * 100)}%`, bx + bw + 14 * S, ty + 2 * S, 18 * S, BONE, 'left', F_TXT, 700, 0.06); }
    // deeds earned on the way
    const nd = MACHINES.filter((d) => machine(d.id)).length; ty += 50 * S;
    this.text(`MACHINES  ${nd} / ${MACHINES.length}`, W / 2, ty, 18 * S, '#9affc0', 'center', F_TXT, 700, 0.15);
    if (pz && D.rescued && pz.kind === 'hoard') this.text('The last boss’s hoard: 600 gold', W / 2, ty + 26 * S, 17 * S, '#bdb3a2', 'center', F_TXT, 600, 0.06);
    this.hints('[Enter] Back to the village', W / 2, ty + 78 * S, 24 * S);
  }
}
Object.assign(Hud.prototype, PLAY);   // the fight's display (hud_play.js, NOTES 383)
