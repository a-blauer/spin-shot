// (NOTES 383) The heads-up display in a fight. Everything you glance at sits in one of four corners or in one row along the
// bottom, and every message has one place and one way in:
//   announce  the middle at the top: one big thing at a time, a name and a line about it. The rest wait their turn.
//   feed      the right side, under the job in hand: small news, newest first, the same line never twice.
//   tip       the left side, over your health: how something works, one at a time.
//   cue       just under the crosshair: a word about what you did this second.
// The middle of the view is left alone. Shapes are the toy box's: rounded, inked round, bright.
import { textWide } from './textw.js';
import { underfoot, wayOut } from './danger.js';
import { sym } from './symbols.js';
import { signsOf, drawSigns, coming } from './signs.js';
import { SPELL, spellHex, cdText } from './spells.js';
import { ATTACK_LABEL } from './enemies.js';
import { DATA, RARITY_HEX, FEAT, diff, cssRGB, infNeed, INFECTION } from './data.js';
import { GRENADES } from './grenades.js';
import { sigOf, sigState } from './signatures.js';
import { Meta } from './meta.js';
import { slotSym, varSvg } from './variants.js';
import { ROMAN, attuneOf, temperOf } from './deeds.js';
import { fmtTime } from './lastboard.js';
import { LS_STEP, lsUp } from './descent.js';

export const C = { ink: '#1e150c', plate: 'rgba(24,17,9,0.74)', deep: 'rgba(24,17,9,0.9)', cream: '#fbeecf', dim: 'rgba(255,242,214,0.72)', faint: 'rgba(255,242,214,0.16)', red: '#cf3f2b', green: '#93bf3f', gold: '#f2bb3c', sky: '#62c4ff', spore: '#cdf58a' };
const HEAD = '"Fraunces", Georgia, serif', BODY = '"Nunito", Arial, sans-serif';
const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), toCss = (c) => (typeof c === 'string' ? c : cssRGB(c));
const back = (x) => { x = clamp(x, 0, 1) - 1; return 1 + 2.2 * x * x * x + 1.2 * x * x; };   // in, a touch past, and settled
const out = (x) => 1 - (1 - clamp(x, 0, 1)) ** 3;
// SHOUTED lines from the rest of the game are set in ordinary case
const KEEP = /^(ar|smg|lmg|dps|dmg|fps|xp|hp|rpg|lv|co-op)$/;
export const calm = (s) => { s = String(s).replace(/\s+-\s+/g, ', '); if (s !== s.toUpperCase() || !/[A-Z]{3}/.test(s)) return s; const small = /^(a|an|and|at|by|for|from|in|is|it|of|off|on|or|the|to|up|with|your|you|are|do|let|not|its)$/; return s.toLowerCase().split(' ').map((w, i) => (/^[ivx]+$/.test(w) && w.length < 5 || KEEP.test(w) ? w.toUpperCase() : i && small.test(w) ? w : w.charAt(0).toUpperCase() + w.slice(1).replace(/^(['’])(.)/, (m, q, c) => q + c.toUpperCase()))).join(' '); };   /* (O'Clock) */

// (NOTES 615) a picture for the display, unpacked to the side and made small once. The badge of a gun's new level unpacked its picture anew each time, in the middle of a fight, and cut a big one down in every frame it was shown
const SMALL = new Map();
export function smallPic(src, f = () => {}, px = 192) {
  const have = SMALL.get(src); if (have) { f(have); return; } const im = new Image(); im.src = src;
  (im.decode ? im.decode() : new Promise((r, n) => { im.onload = r; im.onerror = n; })).then(() => {
    const k = Math.min(1, px / Math.max(1, im.naturalWidth, im.naturalHeight)), w = Math.max(1, Math.round(im.naturalWidth * k)), h = Math.max(1, Math.round(im.naturalHeight * k)), keep = (q) => { if (SMALL.size > 30) SMALL.delete(SMALL.keys().next().value); SMALL.set(src, q); f(q); };
    const own = () => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(im, 0, 0, w, h); keep(c); };
    if (typeof createImageBitmap === 'function') createImageBitmap(im, { resizeWidth: w, resizeHeight: h, resizeQuality: 'high' }).then(keep, own); else own();
  }).catch(() => { /* the badge without a picture */ });
}

export const PLAY = {
  // ---------------------------------------------------------------- drawing
  tx(str, x, y, size, col = C.cream, align = 'left', o = {}) {
    const g = this.g, px = Math.max(size * this.S, (this.minFs || 12) * (o.small ? 0.92 : 1)), a = o.a === undefined ? 1 : o.a; if (a <= 0.003) return 0;
    const f = (g.font = `${o.head ? 900 : o.w || 800} ${px.toFixed(1)}px ${o.head ? HEAD : BODY}`); g.textAlign = align; g.textBaseline = 'alphabetic'; g.globalAlpha = a * (this.ga === undefined ? 1 : this.ga);
    if (o.ink !== 0) { g.lineJoin = 'round'; g.lineWidth = Math.max(2.5, px * (o.ink || 0.2)); g.strokeStyle = C.ink; g.strokeText(str, x, y); }
    g.fillStyle = col; g.fillText(str, x, y); g.globalAlpha = 1; return textWide(g, f, str);
  },
  tw(str, size, o = {}) { const g = this.g, px = Math.max(size * this.S, (this.minFs || 12) * (o.small ? 0.92 : 1)); const f = (g.font = `${o.head ? 900 : o.w || 800} ${px.toFixed(1)}px ${o.head ? HEAD : BODY}`); return textWide(g, f, str); },
  lines(str, maxW, size, o) { const L = []; let l = ''; for (const w of String(str).split(' ')) { const t = l ? l + ' ' + w : w; if (l && this.tw(t, size, o) > maxW) { L.push(l); l = w; } else l = t; } if (l) L.push(l); return L; },
  plate(x, y, w, h, o = {}) {   // a rounded plate, inked round; o.tab: a strip of colour down its side
    const g = this.g, S = this.S, r = (o.r === undefined ? 14 : o.r) * S; g.globalAlpha = (o.a === undefined ? 1 : o.a) * (this.ga === undefined ? 1 : this.ga);
    this.rrect(x, y, w, h, r); g.fillStyle = o.fill || C.plate; g.fill();
    if (o.tab) { g.save(); this.rrect(x, y, w, h, r); g.clip(); g.fillStyle = o.tab; if (o.tabR) g.fillRect(x + w - 7 * S, y, 7 * S, h); else g.fillRect(x, y, 7 * S, h); g.restore(); }
    if (o.line) { this.rrect(x, y, w, h, r); g.lineWidth = (o.lw || 3) * S; g.strokeStyle = o.line; g.stroke(); } g.globalAlpha = 1;
  },
  // a round-ended bar: trough, a pale trail where it just was, the fill with a light top and a dark foot
  tube(x, y, w, h, f, col, o = {}) {
    const g = this.g, S = this.S, r = h / 2; f = clamp(f, 0, 1); g.globalAlpha = (o.a === undefined ? 1 : o.a) * (this.ga === undefined ? 1 : this.ga);
    this.rrect(x - 4 * S, y - 4 * S, w + 8 * S, h + 8 * S, r + 4 * S); g.fillStyle = C.ink; g.fill(); this.rrect(x, y, w, h, r); g.fillStyle = o.trough || 'rgba(255,242,214,0.14)'; g.fill();
    g.save(); this.rrect(x, y, w, h, r); g.clip(); if (o.trail > f) { g.fillStyle = 'rgba(255,242,214,0.8)'; g.fillRect(x, y, w * o.trail, h); }
    if (f > 0) { const fw = Math.max(h * 0.9, w * f); this.rrect(x + Math.min(0, w * f - fw), y, fw, h, r); g.fillStyle = col; g.fill(); g.save(); g.clip(); g.fillStyle = 'rgba(0,0,0,0.2)'; g.fillRect(x, y + h * 0.66, w, h); g.fillStyle = 'rgba(255,255,255,0.34)'; this.rrect(x + r * 0.6, y + h * 0.16, Math.max(0, w * f - r * 1.2), h * 0.17, h); g.fill(); g.restore(); }
    if (o.over) { g.fillStyle = o.overCol || C.sky; g.fillRect(x, y, w * clamp(o.over, 0, 1), h * 0.3); }
    if (o.marks) for (const m of o.marks) { g.fillStyle = C.ink; g.fillRect(x + w * m - 1.5 * S, y, 3 * S, h); } g.restore(); g.globalAlpha = 1;
  },
  keycap(k, x, cy, s = 22, a = 1) {   // a key, its left edge at x; returns its width
    const g = this.g, S = this.S, h = Math.max(s * S, (this.minFs || 12) * 1.35), w = Math.max(h, this.tw(k, s * 0.62) + h * 0.55); g.globalAlpha = a * (this.ga === undefined ? 1 : this.ga);
    this.rrect(x, cy - h / 2 + 2.5 * S, w, h, h * 0.28); g.fillStyle = C.ink; g.fill(); this.rrect(x, cy - h / 2, w, h * 0.92, h * 0.28); g.fillStyle = C.cream; g.fill(); g.lineWidth = 2 * S; g.strokeStyle = C.ink; g.stroke(); g.globalAlpha = 1;
    this.tx(k, x + w / 2, cy + h * 0.17, s * 0.62, C.ink, 'center', { ink: 0, a }); return w;
  },
  // one ability in the row: a coloured disc with its picture, a sweep while it recharges, its key above
  medal(cx, cy, r, o) {
    const g = this.g, S = this.S, T = Math.PI * 2; g.globalAlpha = o.dead ? 0.55 : 1;
    g.beginPath(); g.arc(cx, cy + 4 * S, r + 5 * S, 0, T); g.fillStyle = 'rgba(24,17,9,0.55)'; g.fill(); g.beginPath(); g.arc(cx, cy, r + 5 * S, 0, T); g.fillStyle = C.ink; g.fill();
    g.beginPath(); g.arc(cx, cy, r, 0, T); g.fillStyle = o.col ? o.col : 'rgba(255,242,214,0.13)'; g.fill();
    if (o.col) { g.save(); g.beginPath(); g.arc(cx, cy, r, 0, T); g.clip(); g.fillStyle = 'rgba(0,0,0,0.16)'; g.beginPath(); g.arc(cx, cy - r * 0.28, r * 1.04, 0, T); g.rect(cx + r * 2, cy - r * 2, -r * 4, r * 4); g.fill('evenodd'); g.restore(); }
    if (o.draw) o.draw(cx, cy, r);
    if (o.left > 0) { g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, r + 0.5, -Math.PI / 2 + T * clamp(o.f, 0, 1), -Math.PI / 2 + T); g.closePath(); g.fillStyle = 'rgba(24,17,9,0.76)'; g.fill(); if (o.left >= 0.05) this.tx(o.left >= 3 ? `${Math.ceil(o.left)}` : o.left.toFixed(1), cx, cy + r * 0.32, 27, C.cream, 'center'); }
    else if (o.col && !o.quiet) { g.beginPath(); g.arc(cx, cy, r - 1.5 * S, 0, T); g.lineWidth = 3 * S; g.strokeStyle = 'rgba(255,255,255,0.55)'; g.stroke(); }
    if (o.pop > 0) { const q = clamp(o.pop, 0, 1); g.beginPath(); g.arc(cx, cy, r + 5 * S + out(1 - q) * 18 * S, 0, T); g.lineWidth = 5 * S * q; g.strokeStyle = 'rgba(255,240,190,0.9)'; g.stroke(); }
    if (o.flash > 0) { g.beginPath(); g.arc(cx, cy, r, 0, T); g.fillStyle = `rgba(255,252,238,${clamp(o.flash, 0, 0.9)})`; g.fill(); }
    if (o.deny) { g.beginPath(); g.arc(cx, cy, r + 2 * S, 0, T); g.lineWidth = 5 * S; g.strokeStyle = C.red; g.stroke(); }
    g.globalAlpha = 1; if (o.key) { const s = 21, w = Math.max(s * S, this.tw(o.key, s * 0.62) + s * S * 0.55); this.keycap(o.key, cx - w / 2, cy - r - 7 * S, s, o.dead ? 0.6 : 1); }
    if (o.count !== undefined) { const t = `${o.count}`, q = 13 * S; g.beginPath(); g.arc(cx + r * 0.78, cy + r * 0.74, q + 3 * S, 0, T); g.fillStyle = C.ink; g.fill(); g.beginPath(); g.arc(cx + r * 0.78, cy + r * 0.74, q, 0, T); g.fillStyle = o.count ? C.cream : '#af8b5c'; g.fill(); this.tx(t, cx + r * 0.78, cy + r * 0.74 + 6 * S, 17, C.ink, 'center', { ink: 0 }); }
  },
  // ---------------------------------------------------------------- messages: coming in
  toast(text, color = C.cream, icon = null) {
    const now = this.time, L = this.ann && this.ann[this.ann.length - 1];
    // news in the same breath as an announcement is the line under it, not a second message (but a level's title stands alone, NOTES 469)
    if (L && !L.big && !icon && !L.sub && now - L.at < 0.05 && String(text).length < 130) { L.sub = calm(text); L.life = Math.max(L.life, 2.4 + L.sub.length / 34); return; }
    text = String(text); const same = this.toasts.find((t) => t.text === text); if (same) { same.n = (same.n || 1) + 1; same.t = Math.min(same.t, 0.4); same.bump = 1; return; }
    this.toasts.push({ text, color: toCss(color), icon, t: 0, life: (icon ? 3.4 : 2.6) + Math.min(3, text.length / 28), y: null }); if (this.toasts.length > 9) this.toasts.splice(0, this.toasts.length - 9);
  },
  banner(text, color = C.cream, dur = 3, kind = '') {
    this.ann = this.ann || []; const A = this.ann, c = toCss(color);
    if (dur <= 1.45) { this.cue = { text: calm(text), color: c, t: 0, life: 1.05 }; return; }   // something you just did: a word under the crosshair
    if (A.some((b) => b.raw === text)) return; const E = { raw: text, text: calm(text), color: c, t: 0, life: kind === 'round' ? 3.2 : Math.min(3, Math.max(1.8, dur * 0.8)), at: this.time, big: kind === 'round' };
    if (kind === 'round') A.length = 0; A.push(E); if (A.length > 1 && A[0].t > 1.1) A[0].life = Math.min(A[0].life, A[0].t + 0.3); if (A.length > 4) A.splice(1, A.length - 4);
  },
  quiet() { this.toasts = []; this.ann = []; this.tipQ = []; this.cue = null; },   // nothing said, nothing waiting
  card(name, desc, col, icon, tag) { const Q = (this.tipQ = this.tipQ || []), E = { text: desc, name, col, icon, tag, t: 0 }; Q.splice(Q.length && Q[0].name ? Q.filter((q) => q.name).length : 0, 0, E); if (Q.length > 4) Q.pop(); },   // a perk or tonic just taken: shown before any tip
  tip(text) { const Q = (this.tipQ = this.tipQ || []); if (Q.some((q) => q.text === text)) return; Q.push({ text, t: 0 }); if (Q.length > 4) Q.splice(1, 1); },
  // (NOTES 393) a class or a gun has gone up a level: a small badge at the top of the screen. Its picture in a ring with the new
  // number on it, the name and what it gives beside it. Three seconds, one at a time; the same one again only updates it
  levelUp(o) {
    const Q = (this.lvQ = this.lvQ || []), same = Q.find((q) => q.key === o.key); if (same) { Object.assign(same, o); same.t = Math.min(same.t, 0.35); return; }
    const E = Object.assign({ t: 0 }, o); if (o.src) smallPic(o.src, (im) => { E.im = im; }); Q.push(E); if (Q.length > 5) Q.splice(1, 1);
  },
  drawLevelUps(dt, W, H, S, hide) {
    const Q = this.lvQ; if (!Q || !Q.length || hide || this.bossDown || this.bossIntro) return; const q = Q[0], g = this.g, life = Q.length > 1 ? 2.2 : 3.3, T = Math.PI * 2; q.t += dt; if (q.t >= life) { Q.shift(); return; }
    const a = clamp(Math.min(q.t / 0.12, (life - q.t) / 0.3), 0, 1), open = out(clamp((q.t - 0.1) / 0.34, 0, 1)), r = 38 * S, ban = this.ann && this.ann.length ? 128 * S : 0, want = Math.max((this.bossUp ? 172 : 60) * S + ban, ban && this.ann[0].bot ? this.ann[0].bot + 22 * S : 0);   /* under the banner's line too */
    this.lvY = this.lvY === undefined || q.t < 0.05 ? want : this.lvY + (want - this.lvY) * Math.min(1, dt * 10);
    const h = 66 * S, tw = Math.max(this.tw(q.name, 25, { head: true }) + this.tw(`  level ${q.level}`, 21, { head: true }), this.tw(q.line, 16)) + r + 46 * S, w = tw * open, x = W / 2 - (w + r) / 2 + r, y = this.lvY - (1 - back(q.t / 0.3)) * 34 * S, cy = y + h / 2, cx = x;
    g.save(); g.beginPath(); g.rect(x, y - 6 * S, w + 4 * S, h + 12 * S); g.clip(); this.plate(x, y, w, h, { a: a * 0.9, r: 16, fill: 'rgba(43,28,15,0.94)', line: 'rgba(24,17,9,0.9)', lw: 3 }); g.globalAlpha = a; g.fillStyle = q.col; g.fillRect(x, y + h - 4 * S, w, 4 * S); g.globalAlpha = 1;
    this.tx(q.name, x + r + 18 * S, y + 30 * S, 25, C.cream, 'left', { head: true, a, ink: 0 }); this.tx(`level ${q.level}`, x + r + 18 * S + this.tw(q.name + ' ', 25, { head: true }) + 6 * S, y + 30 * S, 21, C.gold, 'left', { head: true, a, ink: 0 }); this.tx(q.line, x + r + 18 * S, y + 52 * S, 16, q.hot ? '#c4ef8f' : C.dim, 'left', { a, ink: 0, w: 800 }); g.restore();
    // sparks thrown off the ring as it lands
    if (q.t < 0.7) for (let i = 0; i < 12; i++) { const b = i / 12 * T + 0.2, d = r + out(q.t / 0.7) * (34 + 14 * (i % 3)) * S, s = (1 - q.t / 0.7) * (i % 2 ? 5 : 7) * S; g.save(); g.translate(cx + Math.cos(b) * d, cy + Math.sin(b) * d); g.rotate(b); g.fillStyle = i % 3 ? C.gold : q.col; g.beginPath(); g.moveTo(s * 1.8, 0); g.lineTo(0, s * 0.6); g.lineTo(-s, 0); g.lineTo(0, -s * 0.6); g.fill(); g.restore(); }
    const k = back(q.t / 0.32), R = r * Math.max(0.01, k); g.globalAlpha = a; g.beginPath(); g.arc(cx, cy, R + 4 * S, 0, T); g.fillStyle = C.ink; g.fill(); g.beginPath(); g.arc(cx, cy, R, 0, T); g.fillStyle = q.col; g.fill(); g.beginPath(); g.arc(cx, cy, R - 5 * S, 0, T); g.fillStyle = q.gun ? '#e6cf9c' : '#3a2614'; g.fill();
    if (q.im && R > 8 * S) { g.save(); g.beginPath(); g.arc(cx, cy, R - 5 * S, 0, T); g.clip(); const m = (R - 5 * S) * (q.gun ? 1.75 : 2.05), kk = m / Math.max(q.im.width, q.im.height), iw = q.im.width * kk, ih = q.im.height * kk; g.drawImage(q.im, cx - iw / 2, cy - ih / 2, iw, ih); g.restore(); }
    g.globalAlpha = 1;
  },
  // ---------------------------------------------------------------- messages: on the screen
  drawBanners(dt, W, H, S, hideSmall = false, hideAll = false) {
    if (this.roundBanner !== undefined) this.roundBanner = null; const g = this.g;
    if (this.cue) { const q = this.cue; q.t += dt; const a = clamp(Math.min(q.t * 12, (q.life - q.t) * 4), 0, 1); if (q.t > q.life) this.cue = null; else if (!hideSmall) this.tx(q.text, W / 2, H / 2 + (124 - 8 * out(q.t * 5)) * S, 24, q.color, 'center', { a, head: true }); }
    const A = this.ann; if (!A || !A.length) return; if (hideAll) { A.length = 0; return; } if (hideSmall) return;
    const b = A[0]; b.t += dt; if (b.t >= b.life) { A.shift(); return; }
    // a strip of cloth pulled out from its middle, the name on it, the line about it on a plate below
    const a = clamp(Math.min(b.t / 0.12, (b.life - b.t) / 0.28), 0, 1), k = back(b.t / 0.34), size = b.big ? 58 : 38, y = (this.bossUp ? 176 : 92) * S + (b.big ? 26 * S : 0) - (1 - out(b.t / 0.3)) * 26 * S - (1 - clamp((b.life - b.t) / 0.28, 0, 1)) * 16 * S;
    let fs = size; const maxW = Math.min(W * 0.5, 980 * S); let tw = this.tw(b.text, fs, { head: true }); if (tw > maxW) { fs *= maxW / tw; tw = maxW; } const h = (b.big ? 92 : 62) * S, w = (tw + (b.big ? 110 : 76) * S) * (0.55 + 0.45 * k), x = (W - w) / 2, cy = y + h / 2;
    const dark = b.big ? C.red : b.color, cloth = (x0, y0, w0, h0) => { const n = 20 * S; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0 + w0, y0); g.lineTo(x0 + w0 - n, y0 + h0 / 2); g.lineTo(x0 + w0, y0 + h0); g.lineTo(x0, y0 + h0); g.lineTo(x0 + n, y0 + h0 / 2); g.closePath(); };
    g.globalAlpha = a; cloth(x - 5 * S, y + 1 * S, w + 10 * S, h + 8 * S); g.fillStyle = 'rgba(24,17,9,0.5)'; g.fill(); cloth(x, y, w, h); g.fillStyle = C.ink; g.fill(); g.lineJoin = 'round'; g.lineWidth = 8 * S; g.strokeStyle = C.ink; g.stroke();
    g.fillStyle = dark; g.globalAlpha = a * (b.big ? 1 : 0.9); g.fill(); g.save(); g.clip(); g.fillStyle = 'rgba(24,17,9,0.42)'; if (!b.big) g.fillRect(x, y, w, h); g.fillStyle = 'rgba(0,0,0,0.16)'; g.fillRect(x, y + h * 0.7, w, h); g.fillStyle = 'rgba(255,255,255,0.2)'; g.fillRect(x, y + 5 * S, w, 3 * S); g.fillRect(x, y + h - 8 * S, w, 3 * S); g.restore(); g.globalAlpha = 1;
    this.tx(b.text, W / 2, cy + fs * 0.33 * S, fs, C.cream, 'center', { head: true, a, ink: 0.16 });
    if (b.sub) { const L = this.lines(b.sub, 620 * S, 20), sa = a * clamp((b.t - 0.12) * 7, 0, 1), sw = Math.max(...L.map((l) => this.tw(l, 20))) + 44 * S, sh = (18 + L.length * 26) * S, sy = y + h + 12 * S; b.bot = sy + sh; this.plate((W - sw) / 2, sy, sw, sh, { a: sa, r: 12 }); L.forEach((l, i) => this.tx(l, W / 2, sy + (28 + i * 26) * S, 20, C.cream, 'center', { a: sa, ink: 0 })); }
  },
  drawToasts(dt, W, H, S, hide = false) {
    const top = Math.max(this.jobBottom || 0, 150 * S) + 22 * S, floor = H - 330 * S, right = W - 36 * S, maxW = Math.min(400 * S, W * 0.25); let y = top, shown = 0;
    for (const t of this.toasts) { const L = t.L || (t.L = null); void L;
      if (shown >= 5) break; const size = 18, ls = this.lines(calm(t.text), maxW - (t.icon ? 50 * S : 0), size), lh = Math.max(size * 1.28 * S, (this.minFs || 12) * 1.25), h = Math.max(ls.length * lh + 18 * S, t.icon ? 52 * S : 0); if (y + h > floor && shown) break;
      t.t += hide ? 0 : dt; shown++; if (hide) continue; if (t.y === null) t.y = y; t.y += (y - t.y) * (1 - Math.exp(-14 * dt)); t.bump = Math.max(0, (t.bump || 0) - dt * 4);
      const a = clamp(Math.min(t.t / 0.14, (t.life - t.t) / 0.3), 0, 1), sl = (1 - back(t.t / 0.28)) * 60 * S + (1 - clamp((t.life - t.t) / 0.3, 0, 1)) * 40 * S, n = t.n > 1 ? `  x${t.n}` : '', w = Math.max(...ls.map((l, i) => this.tw(l + (i === ls.length - 1 ? n : ''), size))) + 40 * S + (t.icon ? 50 * S : 0), x = right - w + sl;
      this.plate(x, t.y, w, h, { a, r: 11, tab: t.color, tabR: true, fill: t.bump > 0 ? 'rgba(70,52,64,0.85)' : C.plate }); if (t.icon) this.icon(t.icon, x + 30 * S, t.y + h / 2, 40 * S, a);
      ls.forEach((l, i) => this.tx(l + (i === ls.length - 1 ? n : ''), x + (t.icon ? 58 : 16) * S, t.y + 9 * S + lh * (i + 0.78), size, C.cream, 'left', { a, ink: 0 })); y += h + 8 * S; }
    this.toasts = this.toasts.filter((t) => t.t < t.life);
  },
  drawTip(dt, W, H, S, hide) {
    const Q = this.tipQ; if (!Q || !Q.length || hide) return; const T = Q[0], life = (T.name && Q.length > 1 ? 3 : 4) + T.text.length / 17, col = T.col || C.sky; T.t += dt; if (T.t >= life) { Q.shift(); return; }
    const a = clamp(Math.min(T.t * 5, (life - T.t) * 4), 0, 1), w = 420 * S, ix = T.icon ? 66 * S : 0, L = this.lines(T.text, w - 40 * S - ix, 18), lh = Math.max(24 * S, (this.minFs || 12) * 1.3), h = Math.max(L.length * lh + 50 * S, T.icon ? 92 * S : 0), x = 36 * S - (1 - back(T.t / 0.35)) * 50 * S, y = H - 200 * S - h;
    this.plate(x, y, w, h, { a, tab: col }); if (T.icon) this.icon(T.icon, x + 48 * S, y + h / 2 - 2 * S, 60 * S, a);
    this.tx(T.name || 'Tip', x + 22 * S + ix, y + 29 * S, 20, col, 'left', { head: true, a, ink: 0 }); if (T.tag) this.tx(T.tag, x + w - 16 * S, y + 28 * S, 14, col, 'right', { a, ink: 0 }); L.forEach((l, i) => this.tx(l, x + 22 * S + ix, y + 36 * S + lh * (i + 0.78), 18, C.cream, 'left', { a, ink: 0, w: 700 }));
    g_bar(this, x + 22 * S, y + h - 7 * S, w - 44 * S, 3 * S, 1 - T.t / life, col, a * 0.6);
  },
  drawPrompt(game, P, W, H, S) {
    if (P.menu || !P.focus) { this.prT = 0; return; } const t = P.focus.prompt(P); if (!t) { this.prT = 0; return; }
    this.prT = Math.min(1, (this.prT || 0) + (this.dtLast || 0.016) * 7); const [l1, l2] = t.split('\n'), parts = l1.split(/(\[[^\]]+\])/).map((q) => q.trim()).filter(Boolean), size = 23, a = this.prT, gap = 10 * S;
    const wd = parts.map((q) => (q[0] === '[' ? Math.max(30 * S, this.tw(q.slice(1, -1), 30 * 0.62) + 30 * S * 0.55) : this.tw(q, size))); let tot = wd.reduce((s, q) => s + q, 0) + gap * (parts.length - 1); if (l2) tot = Math.max(tot, this.tw(l2, 16));
    const L2 = l2 ? this.lines(l2, 640 * S, 16, { w: 700 }) : [], w = Math.min(tot, 660 * S) + 48 * S, h = (54 + L2.length * 23) * S, y = H * 0.64 - 27 * S + (1 - back(a)) * 14 * S; this.plate((W - w) / 2, y, w, h, { a, fill: C.deep, line: 'rgba(255,201,63,0.85)' });
    let px = W / 2 - (wd.reduce((s, q) => s + q, 0) + gap * (parts.length - 1)) / 2; const hex = P.focus.promptHex ? P.focus.promptHex() : null; parts.forEach((q, i) => { if (q[0] === '[') this.keycap(q.slice(1, -1), px, y + 27 * S, 30, a); else this.tx(q, px, y + 35 * S, size, hex || C.cream, 'left', { a, ink: 0 }); px += wd[i] + gap; });
    L2.forEach((l, i) => this.tx(l, W / 2, y + (64 + i * 23) * S, 16, C.dim, 'center', { a, ink: 0, w: 700 }));
  },
  drawHelp(game, W, H, S, dt) {   // the keys, for the first few levels, for the first half minute
    this.helpT = (this.helpT || 0) + dt; const P = game.player, T = 32; if (this.helpT > T || P.menu || (!game.range && (Meta.stat('dRooms') || 0) > 3)) return; const a = clamp(Math.min(this.helpT * 3, (T - this.helpT) * 1.5), 0, 1);
    const rows = [['WASD', 'Move'], ['Space', 'Jump'], ['Shift', 'Dash'], ['C', 'Slide'], ['Q', P.quickDef ? P.quickDef().name : 'Melee'], ['Hold Q', P.cls.ability || (P.meleeSpell ? P.meleeSpell().name : 'Ability')], ['R', 'Reload'], ['F', 'Use'], ['Wheel', P.maxSlots > 2 ? 'Guns 1, 2. Click: 3' : 'Swap gun'], ['Tab', 'Menu']], x = 36 * S, w = 252 * S, rh = 33 * S, h = rows.length * rh + 26 * S, y = H * 0.27;
    this.plate(x, y, w, h, { a }); rows.forEach(([k, d], i) => { const cy = y + 13 * S + rh * (i + 0.5); this.keycap(k, x + 16 * S, cy, 23, a); this.tx(d, x + 104 * S, cy + 6 * S, 18, C.cream, 'left', { a, ink: 0 }); });
  },
  // ---------------------------------------------------------------- top left: the level
  drawRound(game, W, H, S) {
    this.jobBottom = 0; const x = 36 * S, y = 30 * S, g = this.g, T = Math.PI * 2; this.roundFlash = Math.max(0, (this.roundFlash || 0) - 0.016);
    if (game.range) { this.plate(x, y, 330 * S, 74 * S, { tab: C.gold }); this.tx('Training ground', x + 22 * S, y + 33 * S, 25, C.cream, 'left', { head: true, ink: 0 }); this.keycap('M', x + 22 * S, y + 54 * S, 20); this.tx('Range menu', x + 52 * S, y + 60 * S, 16, C.dim, 'left', { ink: 0 }); return; }
    const D = game.descent, LV = D && D.level, n = Math.max(0, LV ? LV.n : D ? Math.min(5, D.room) : game.round), P = game.player, cx = x + 46 * S, cy = y + 48 * S, r = 42 * S;
    // the badge: a toadstool's cap with the number on it
    g.beginPath(); g.arc(cx, cy + 4 * S, r + 6 * S, 0, T); g.fillStyle = 'rgba(24,17,9,0.45)'; g.fill(); g.beginPath(); g.arc(cx, cy, r + 5 * S, 0, T); g.fillStyle = C.ink; g.fill(); g.beginPath(); g.arc(cx, cy, r, 0, T); g.fillStyle = this.roundFlash > 0 && Math.sin(this.time * 26) > 0 ? '#ff8a6a' : C.red; g.fill();
    g.save(); g.beginPath(); g.arc(cx, cy, r, 0, T); g.clip(); g.fillStyle = 'rgba(0,0,0,0.17)'; g.fillRect(cx - r, cy + r * 0.45, r * 2, r); g.fillStyle = 'rgba(255,242,214,0.9)'; for (const [dx, dy, q] of [[-0.78, -0.42, 0.24], [0.72, -0.62, 0.2], [0.94, 0.16, 0.2], [-0.62, 0.86, 0.22], [0.1, -0.98, 0.18], [0.52, 0.94, 0.16]]) { g.beginPath(); g.arc(cx + dx * r, cy + dy * r, q * r, 0, T); g.fill(); } g.restore();
    const num = `${n}`; this.tx(num, cx, cy + (num.length > 1 ? 15 : 18) * S, num.length > 1 ? 44 : 52, C.cream, 'center', { head: true });
    let name = '', tag = diff().name; if (game.final && (game.final.active || game.final.gate)) name = calm(game.final.active ? game.map.final.arena : game.map.final.open); else if (game.phase === 'Round') name = LV ? LV.name : `${game.remaining()} left`; else if (game.phase === 'PreGame') name = `Starts in ${Math.ceil(game.phaseTimer)}`; else if (game.phase === 'Intermission') name = D ? (LV ? 'The portal home is open' : 'Clear. Continue when you’re ready') : `Next round in ${Math.ceil(game.phaseTimer)}`; else if (game.phase === 'Casino') name = `Break ${Math.ceil(game.phaseTimer)}`;
    if (!LV && game.zones && game.zones[game.zone]) tag = `${game.zones[game.zone].name}, ${tag}`;
    const tx = cx + r + 20 * S; this.tx(name, tx, y + 34 * S, 27, C.cream, 'left', { head: true }); let tx2 = tx + this.tx(tag, tx, y + 58 * S, 17, C.dim, 'left') + 16 * S;
    if (LV) { const nm = (P.modsRun || []).length; g.beginPath(); g.arc(tx2 + 7 * S, y + 52 * S, 8 * S, 0, T); g.fillStyle = C.ink; g.fill(); g.beginPath(); g.arc(tx2 + 7 * S, y + 52 * S, 5.6 * S, 0, T); g.fillStyle = C.spore; g.fill(); this.tx(`${(P.sporesRun || 0).toLocaleString()}${nm ? `   +${nm} mod${nm > 1 ? 's' : ''}` : ''}`, tx2 + 20 * S, y + 58 * S, 17, C.spore, 'left'); }
    else if (!D) this.tx(`$${Math.floor(P.money / 10).toLocaleString()}`, tx, y + 84 * S, 24, C.gold, 'left');
    if (D && D.ls && game.phase === 'Round') { const b = Meta.stat('lastStand') || 0; this.tx(fmtTime(D.ls.t), tx, y + 92 * S, 30, C.gold, 'left', { head: true }); this.tx(`Power ${D.depth}, +${lsUp(Math.floor(D.ls.t / LS_STEP) + 1)} in ${LS_STEP - Math.floor(D.ls.t % LS_STEP)}s${b ? `.  Best ${fmtTime(b)}` : ''}`, tx, y + 114 * S, 16, C.dim, 'left'); }
    else if (D && D.endless && game.phase === 'Round') this.tx(`Endless: stage ${(D.estage || 0) + 1}, power ${D.depth}`, tx, y + 86 * S, 17, '#d8b8ff', 'left');
    else if (LV && !LV.behemoth && (game.phase === 'Round' || game.phase === 'Intermission')) this.drawProgress(game, D, tx, y + 72 * S, 270 * S, 11 * S);
    // top right: the job in hand
    const Q = (game.quest && !(game.final && game.final.active) ? game.quest.hud() : null) || (D && D.beats && LV && game.phase === 'Round' ? D.beats.hud() || (D.rule ? D.rule.panel() : null) : null);
    if (Q) { const w = 360 * S, px = W - 36 * S - w, L = this.lines(calm(Q.text), w - 44 * S, 20), Hh = Q.how ? this.lines(Q.how, w - 44 * S, 16, { w: 700 }) : [], h = (44 + L.length * 26 + Hh.length * 21 + (Q.prog ? 30 : 0)) * S; this.plate(px, y - 4 * S, w, h, { tab: C.gold });
      this.tx((calm(Q.title).toLowerCase() === calm(Q.text).toLowerCase() ? 'This level' : calm(Q.title)) + (Q.steps ? `  ${Q.step}/${Q.steps}` : ''), px + 22 * S, y + 22 * S, 16, C.gold, 'left', { ink: 0 }); let qy = y + 47 * S; for (const l of L) { this.tx(l, px + 22 * S, qy, 20, C.cream, 'left', { ink: 0 }); qy += 26 * S; } qy -= 3 * S; for (const l of Hh) { this.tx(l, px + 22 * S, qy, 16, C.dim, 'left', { ink: 0, w: 700 }); qy += 21 * S; }
      if (Q.prog) { const pw = this.tw(Q.prog, 17); this.tube(px + 24 * S, qy - 5 * S, w - 62 * S - pw, 9 * S, Q.frac, C.gold); this.tx(Q.prog, px + w - 20 * S, qy + 5 * S, 17, C.cream, 'right', { ink: 0 }); } this.jobBottom = y + h; }
  },
  // (NOTES 237, 279) how far through the level: the horde, then the event, then the finale or the boss
  // (NOTES 393) how far through the level: most of it for the horde, by how many of it are down; a bit over a tenth for the
  // set piece at the end, as it goes; the rest for the boss. They are added, because they overlap (the set piece comes in
  // while the horde is still coming): it was one after the other, so the bar leapt when an event began and then stood still
  drawProgress(game, D, x, y, w, h) {
    const key = D.level.n + ':' + (D.seq || 0); if (this._lpKey !== key) { this._lpKey = key; this._lp = 0; this._lpS = 0; }
    const guest = game.net.role === 'client', kd = guest ? game.net.netKd : [game.hordeK || 0, D.lapN], boss = !!D.level.boss, B = game.boss, Bt = D.beats, ph = Bt ? Bt.phase : 0;
    const horde = kd && kd[1] > 0 ? Math.min(1, kd[0] / kd[1]) : 0, ev = ph >= 2 ? 1 : ph === 1 ? clamp(Bt.frac(), 0, 1) : 0;
    const fin = ph >= 2 && boss && game.bossSpawned ? (B && !B.dead ? 1 - Math.max(0, B.health / B.maxHealth) : 1) : 0;
    let pr = game.phase === 'Intermission' || D.cleared ? 1 : Math.min(0.99, boss ? 0.68 * horde + 0.14 * ev + 0.18 * fin : 0.84 * horde + 0.16 * ev); pr = Math.max(this._lp, pr); this._lp = pr; this._lpS += (pr - this._lpS) * 0.12;
    this.tube(x + 4 * this.S, y, w, h, this._lpS, pr >= 1 ? C.green : boss && game.bossSpawned ? C.red : C.gold); this.tx(`${Math.floor(pr * 100)}%`, x + w + 16 * this.S, y + h * 1.02, 16, C.cream, 'left');
  },
  // (NOTES 468) what moves you on, wherever you look: a badge over it; or at the edge of the screen, with an arrow the way it lies, when it is out
  // of sight. m: { pos, up, text, kind: 'shoot' (a target, and round it what is left of the thing) or a place to go to, frac }
  goalMark(game, m) {
    const S = this.S, W = this.W, H = this.H, g = this.g, cam = game.camera, shoot = m.kind === 'shoot', d = m.pos.distanceTo(game.player.pos), q = m.pos.clone(); q.y += m.up || 0; q.applyMatrix4(cam.matrixWorldInverse);
    const f = 1 / Math.tan(cam.fov * Math.PI / 360), front = q.z < -1, rx = W / 2 - 110 * S, ry = H / 2 - 175 * S; let x = W / 2 + (q.x / -q.z) * f / cam.aspect * W / 2, y = H / 2 - (q.y / -q.z) * f * H / 2, a = null;
    if (!front || Math.abs(x - W / 2) > rx || y < 96 * S || y > H - 170 * S) { a = Math.atan2(front ? -q.y : Math.abs(q.x) * 0.25 + Math.abs(q.z) * 0.35, q.x || 1); x = W / 2 + Math.cos(a) * rx; y = H / 2 + Math.sin(a) * ry; }
    const r = (shoot ? 21 : 16) * S, near = shoot || a !== null ? 1 : clamp((d - 350) / 450, 0, 1); if (near <= 0) return; g.save(); g.globalAlpha = near; if (a === null) y += Math.sin(this.time * 3.4) * 4 * S - r;
    if (a !== null) { g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.moveTo(r + 19 * S, 0); g.lineTo(r + 3 * S, -11 * S); g.lineTo(r + 3 * S, 11 * S); g.closePath(); g.lineJoin = 'round'; g.lineWidth = 6 * S; g.strokeStyle = C.ink; g.stroke(); g.fillStyle = C.gold; g.fill(); g.restore(); }
    g.beginPath(); g.arc(x, y, r + 4 * S, 0, 7); g.fillStyle = C.ink; g.fill(); g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = shoot ? '#5a2a12' : '#4a3018'; g.fill();
    if (shoot) { g.lineWidth = 4.5 * S; g.beginPath(); g.arc(x, y, r - 1 * S, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * clamp(m.frac ?? 1, 0, 1)); g.strokeStyle = C.gold; g.stroke(); const b = 1 + 0.12 * Math.sin(this.time * 7); g.fillStyle = C.gold; g.beginPath(); g.arc(x, y, 4.4 * S * b, 0, 7); g.fill(); g.lineWidth = 2.8 * S; g.beginPath(); g.arc(x, y, 9.6 * S * b, 0, 7); g.stroke(); }
    else { g.lineWidth = 3 * S; g.strokeStyle = C.gold; g.beginPath(); g.arc(x, y, r - 1 * S, 0, 7); g.stroke(); g.fillStyle = C.gold; g.beginPath(); g.moveTo(x, y + 8.5 * S); g.lineTo(x - 7.5 * S, y - 1 * S); g.lineTo(x - 2.8 * S, y - 1 * S); g.lineTo(x - 2.8 * S, y - 8 * S); g.lineTo(x + 2.8 * S, y - 8 * S); g.lineTo(x + 2.8 * S, y - 1 * S); g.lineTo(x + 7.5 * S, y - 1 * S); g.closePath(); g.fill(); }
    const t = `${m.text}${m.text ? '  ' : ''}${Math.round(d / 100)}m`, half = this.tw(t, 19) / 2; this.tx(t, clamp(x, half + 14 * S, W - half - 14 * S), a !== null && Math.sin(a) > 0.4 ? y - r - 14 * S : y + r + 24 * S, 19, C.gold, 'center'); g.restore();
  },
  // ---------------------------------------------------------------- bottom left: you
  drawVitals(game, P, W, H, S) {
    const g = this.g, x = 36 * S, y = H - 98 * S, w = 370 * S, h = 34 * S, dt = this.dtLast || 0.016, f = clamp(P.health / P.maxHealth, 0, 1), low = f < 0.35; if (this.hpT === undefined || this.hpT < f) this.hpT = f; if ((this.hpWait = this.hpF > f + 0.001 ? 0.45 : Math.max(0, (this.hpWait || 0) - dt)) <= 0) this.hpT = Math.max(f, this.hpT - dt * 0.6); this.hpF = f; this.hpS = (this.hpS === undefined ? f : this.hpS) + (f - (this.hpS === undefined ? f : this.hpS)) * (1 - Math.exp(-18 * dt));
    const hx = x + 26 * S, bx = x + 38 * S, beat = low ? 1 + 0.12 * Math.max(0, Math.sin(this.time * 9)) : 1, seg = Math.max(1, Math.round(P.maxHealth / 50)), marks = []; for (let i = 1; i < seg; i++) marks.push(i / seg);
    this.tube(bx, y, w, h, this.hpS, low ? (Math.sin(this.time * 9) > 0 ? '#ff5a45' : C.red) : '#ef5a43', { trough: 'rgba(90,24,30,0.72)', trail: this.hpT, over: P.overshield > 0 ? P.overshield / P.maxHealth : 0 }); void marks;
    this.tx(`${Math.ceil(P.health)}`, bx + 46 * S, y + 26.5 * S, 29, C.cream, 'left'); this.tx(`/ ${Math.round(P.maxHealth)}`, bx + 52 * S + this.tw(`${Math.ceil(P.health)}`, 29), y + 25 * S, 17, 'rgba(255,242,214,0.85)', 'left'); if (P.overshield > 0.5) this.tx(`+${Math.ceil(P.overshield)}`, bx + w - 14 * S, y + 25 * S, 20, '#a8dcff', 'right');
    g.save(); g.translate(hx, y + h / 2); g.scale(beat, beat); const R = 21 * S, heart = () => { g.beginPath(); g.moveTo(0, R * 0.92); g.bezierCurveTo(-R * 1.5, -R * 0.1, -R * 0.72, -R * 1.12, 0, -R * 0.36); g.bezierCurveTo(R * 0.72, -R * 1.12, R * 1.5, -R * 0.1, 0, R * 0.92); g.closePath(); }; heart(); g.lineJoin = 'round'; g.lineWidth = 13 * S; g.strokeStyle = C.ink; g.stroke(); g.lineWidth = 5 * S; g.strokeStyle = C.cream; g.stroke(); g.fillStyle = C.red; g.fill(); g.beginPath(); g.ellipse(-R * 0.36, -R * 0.3, R * 0.2, R * 0.13, -0.6, 0, 7); g.fillStyle = 'rgba(255,255,255,0.75)'; g.fill(); g.restore();
    // (NOTES 467) nothing can touch you for a moment (just revived, or at a chest): a shield over the heart, and a ring round it that runs down
    if (P.safeT > 0.05) { this.safeMax = Math.max(this.safeMax || 0, P.safeT); const q = P.safeT / this.safeMax, cy = y - 34 * S, r = 20 * S; g.lineCap = 'round'; g.beginPath(); g.arc(hx, cy, r, 0, 7); g.lineWidth = 8 * S; g.strokeStyle = C.ink; g.stroke(); g.beginPath(); g.arc(hx, cy, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * q); g.lineWidth = 4 * S; g.strokeStyle = C.sky; g.stroke(); g.lineCap = 'butt'; sym(g, 'shield', hx, cy, 11 * S, C.sky); } else this.safeMax = 0;
    if (game.mountBar && P.safeT <= 0.05) { const M = game.mountBar, q = clamp(M.f, 0, 1), yy = y - 30 * S, l = this.tx(M.name, bx + 8 * S, yy + 13 * S, 18, C.cream, 'left'); this.tube(bx + l + 18 * S, yy, w * 0.52, 14 * S, q, q < 0.25 && Math.sin(this.time * 9) > 0 ? '#ff5a45' : C.gold); }   // (NOTES 569) how much more what you ride will take
    // dashes and jumps
    let px = bx + 8 * S; const py = y + h + 17 * S, ph = 11 * S, pip = (on, col, part) => { const wd = 34 * S; this.rrect(px - 3 * S, py - 3 * S, wd + 6 * S, ph + 6 * S, ph); g.fillStyle = C.ink; g.fill(); this.rrect(px, py, wd, ph, ph / 2); g.fillStyle = 'rgba(255,242,214,0.17)'; g.fill(); const q = on ? 1 : part || 0; if (q > 0.03) { g.save(); this.rrect(px, py, wd, ph, ph / 2); g.clip(); g.globalAlpha = on ? 1 : 0.55; g.fillStyle = col; g.fillRect(px, py, wd * q, ph); g.restore(); g.globalAlpha = 1; } px += wd + 9 * S; };
    const lab = (t) => { px += this.tx(t, px, py + ph * 0.98, 16, C.dim, 'left') + 9 * S; }; lab('Dash'); for (let i = 0; i < P.maxDash(); i++) pip(i < P.dashCharges, C.sky, i === P.dashCharges ? P.dashRecharge / P.dashCooldown() : 0); px += 12 * S; lab('Jump'); for (let i = 0; i < P.maxAirJumps(); i++) pip(i < P.airJumps || P.grounded, C.cream);
  },
  // ---------------------------------------------------------------- bottom right: the gun
  drawWeapon(game, P, W, H, S) {
    const x = W - 36 * S, y = H - 76 * S, Sl = P.slot, Wd = P.W, g = this.g; if (P.wield) return this.drawBlade(P, W - 44 * S, H - 92 * S, S); if (P.held && P.held.hud) return P.held.hud(this, x, y, S, C);
    const mag = P.magSize(Sl), low = Sl.ammo <= Math.max(2, Math.floor(mag / 4)), sg = sigOf(Wd), am = sg && sg.ammo ? sg.ammo(P, Sl, Wd, sigState(Sl)) : null;
    if (this.amW !== Wd || this.amN !== Sl.ammo) { if (this.amW === Wd && Sl.ammo < this.amN) this.amK = 1; this.amW = Wd; this.amN = Sl.ammo; } this.amK = Math.max(0, (this.amK || 0) - (this.dtLast || 0.016) * 9);
    const rs = am ? am[1] : `${Sl.reserve}`, main = am ? am[0] : `${Sl.ammo}`, rw = this.tw(rs, am ? 18 : 28), col = Sl.ammo === 0 && !am ? C.red : low && !am ? C.gold : C.cream, ms = (am ? 52 : 74) * (1 + 0.05 * this.amK), mw = this.tw(main, am ? 52 : 74);
    const n = am ? 0 : Math.min(mag, 40), pw = n ? Math.min(12 * S, (250 * S) / n) : 0, wdt = Math.max(300 * S, mw + rw + 60 * S);
    // a soft shade behind, no box
    { const gr = g.createRadialGradient(x - 90 * S, y - 20 * S, 0, x - 90 * S, y - 20 * S, 330 * S); gr.addColorStop(0, 'rgba(24,17,9,0.5)'); gr.addColorStop(1, 'rgba(24,17,9,0)'); g.fillStyle = gr; g.fillRect(x - 440 * S, y - 240 * S, 480 * S, 330 * S); } void wdt;
    this.tx(rs, x, y, am ? 18 : 28, C.dim, 'right'); if (!am) { g.fillStyle = C.dim; } this.tx(main, x - rw - 14 * S, y, ms, col, 'right', { ink: 0.15 });
    const fill = Math.round((Sl.ammo / mag) * n); for (let i = 0; i < n; i++) { const qx = x - (i + 1) * pw, q = Math.max(3 * S, pw - 4 * S); this.rrect(qx - 1.5 * S, y + 14 * S, q + 3 * S, 17 * S, q); g.fillStyle = C.ink; g.fill(); this.rrect(qx, y + 15.5 * S, q, 14 * S, q); g.fillStyle = i < fill ? (low ? C.gold : C.cream) : 'rgba(255,242,214,0.17)'; g.fill(); }
    this.tx(Wd.name, x, y - 84 * S, 28, RARITY_HEX[Wd.rarity], 'right', { head: true });
    if (!FEAT.evolve) { const I = Meta.gunLevelInfo(Wd.name), top = !I.span, lw = this.tx(`Level ${I.level}`, x, y - 62 * S, 16, top ? C.gold : C.sky, 'right'); if (!top) this.tube(x - lw - 82 * S, y - 71 * S, 66 * S, 6 * S, I.into / I.span, C.sky); }
    else { const t = Sl.mods.length; for (let i = 0; i < 3; i++) this.star(x - (10 + i * 23) * S, y - 68 * S, 9 * S, 2 - i < Sl.tier ? '#ff73d9' : null); if (game.descent && !game.range) { const need = P.evoNeed(Sl); this.tx(t >= 4 ? 'Fully evolved' : `Evolve ${ROMAN[t + 1]}: ${P.killsLeft(need - (Sl.evoK || 0))} kills`, x, y + 52 * S, 16, '#ff9cff', 'right'); const a = Meta.asc(Wd.name); if (a > 0) { const A = attuneOf(Wd.name), T = temperOf(Wd.name); void T; this.tx(`Ascended ${ROMAN[a]}`, x - 82 * S, y - 62 * S, 14, A.hex || C.gold, 'right'); } } }
    let cy = y - 122 * S; for (let i = P.maxSlots - 1; i >= 0; i--) { if (i === P.active) continue; const o = P.weapons[i]; if (o.def < 0) continue; const D = DATA.weapons[o.def], q = this.tx(D.name, x, cy, 18, C.dim, 'right'); this.wheel(x - q - 18 * S, cy - 6 * S, i); cy -= 26 * S; }
    for (const u of game.descent ? [] : Sl.mods || []) { const U = DATA.upgrades[u]; this.tx(U.name, x, cy, 15, RARITY_HEX[U.rarity], 'right'); cy -= 20 * S; }
    if (!FEAT.evolve || !game.descent) { if (P.reloading) this.tx('Reloading', x, y + 53 * S, 17, C.gold, 'right'); else if (Sl.ammo === 0 && Sl.reserve === 0 && !am) this.tx('Out of ammo', x, y + 53 * S, 18, C.red, 'right'); else if (low && !am) { const q = this.tx('Reload', x, y + 53 * S, 17, C.cream, 'right'); this.keycap('R', x - q - 32 * S, y + 47 * S, 21); } }
    if (P.deadeyeT > 0) this.tx(`Deadeye ${P.deadeyeT.toFixed(1)}`, W / 2, H / 2 + 98 * S, 20, C.gold, 'center'); if (Sl.hot > 0) this.tx('Hot mag', W / 2, H / 2 + 98 * S, 18, '#ff9a4a', 'center');
    if (sg && !P.reloading) { const st = sg.hud ? sg.hud(P, Sl, Wd, sigState(Sl)) : null; if (st) this.tx(calm(st[0]), W / 2, H / 2 + 68 * S, 18, st[1], 'center'); const br = sg.bar ? sg.bar(P, Sl, Wd, sigState(Sl)) : null;
      if (br) { const bw = 150 * S, bx = W / 2 - bw / 2, by = H / 2 + 80 * S, bh = 10 * S, hot = br.v >= br.a && br.v <= br.b; this.tube(bx, by, bw, bh, br.fill ? Math.min(1, br.v) : 0, hot ? C.gold : br.col || C.cream); this.rrect(bx + bw * br.a, by, bw * (br.b - br.a), bh, 3 * S); g.fillStyle = 'rgba(255,201,63,0.55)'; g.fill(); const qx = bx + bw * Math.min(1, br.v); this.rrect(qx - 4 * S, by - 6 * S, 8 * S, bh + 12 * S, 4 * S); g.fillStyle = C.ink; g.fill(); this.rrect(qx - 2 * S, by - 4 * S, 4 * S, bh + 8 * S, 2 * S); g.fillStyle = hot ? '#fff6c8' : C.cream; g.fill(); } }
  },
  // a mouse, and how to get the gun beside it: the wheel turned up (the first), down (the second) or clicked (the third) (NOTES 443)
  wheel(x, y, i = 0) { const g = this.g, S = this.S; this.rrect(x - 8 * S, y - 11 * S, 16 * S, 22 * S, 8 * S); g.fillStyle = C.cream; g.fill(); g.lineWidth = 2.5 * S; g.strokeStyle = C.ink; g.stroke(); if (i > 1) { this.rrect(x - 2.6 * S, y - 7.5 * S, 5.2 * S, 8.5 * S, 2.6 * S); g.fillStyle = C.red; g.fill(); g.lineWidth = 1.5 * S; g.stroke(); return; }
    const d = i ? 1 : -1, c = y - 2.5 * S; g.beginPath(); g.moveTo(x, c + d * 5 * S); g.lineTo(x + 4.6 * S, c - d * 2 * S); g.lineTo(x - 4.6 * S, c - d * 2 * S); g.closePath(); g.fillStyle = C.ink; g.fill(); },
  symImg(sym) { if (!sym) return null; const K = this.symK || (this.symK = new Map()); let im = K.get(sym); if (!im) { im = new Image(); im.src = 'data:image/svg+xml;utf8,' + encodeURIComponent(varSvg(sym).replace('<svg ', '<svg width="96" height="96" ')); K.set(sym, im); } return im.complete && im.naturalWidth ? im : null; },
  // ---------------------------------------------------------------- bottom middle: everything you can cast or throw, in one row
  drawSpells(game, P, W, H, S) {
    const B = P.spells; if (!B) return; const r = 34 * S, gap = 92 * S, cy = H - 66 * S, g = this.g, items = [];
    if (P.meleeSpell) {   // (NOTES 544) what is on hold Q: the class's ability, or its blast
      const own = !!P.cls.ability, M = P.meleeSpell(), cd = Math.max(0, (own ? P.abilityCd : P.mcd) || 0); if (cd > (this.qLast || 0) + 0.2 || !this.qMax) this.qMax = Math.max(0.1, cd); this.qLast = cd; const col = own ? P.cls.hex : M.hex, im = this.symImg(slotSym(P.cls.id, own ? 'f' : 'q', P.vari(own ? 'f' : 'q')));
      if (cd > 0) this.qWas = true; else if (this.qWas) { this.qWas = false; this.qPop = 1; } this.qPop = Math.max(0, (this.qPop || 0) - (this.dtLast || 0.016) * 2);
      items.push({ key: 'Hold Q', col, left: cd, f: 1 - cd / this.qMax, pop: this.qPop, name: own ? P.cls.ability : M.name, draw: (x, y, q) => { if (im) g.drawImage(im, x - q * 0.66, y - q * 0.66, q * 1.32, q * 1.32); else this.glyph('blast', x, y, q); } }); }
    for (let i = 0; i < 4; i++) { const k = B.slots[i], sp = k ? SPELL[k] : null, u = B.ui[i]; if (!sp) { items.push({ key: `${i + 1}`, dead: true, u }); continue; } const n = B.lvOf(k), passive = sp.kind === 'passive', left = B.left(k), im = this.spellImg(sp);
      items.push({ key: passive ? null : `${i + 1}`, col: spellHex(sp), left: left < 0.95 && passive ? 0 : left, f: B.charge(k), quiet: passive, pop: u.ready > 0 ? u.ready / 0.8 : 0, flash: u.cast > 0 ? u.cast * 1.2 : 0, deny: u.deny > 0, u, name: k === 'imbue' && P.imbue && P.imbue.el ? { fire: 'Fire', ice: 'Frost', blood: 'Blood', shock: 'Shock' }[P.imbue.el] : sp.name, two: n > 1, buff: B.buffLeft(k), draw: (x, y, q) => { if (im) g.drawImage(im, x - q * 0.66, y - q * 0.66, q * 1.32, q * 1.32); } }); }
    { const n = P.grenades.length, N = n ? GRENADES[P.grenades[n - 1]] : null; items.push({ key: 'E', col: N ? N.hex : null, dead: !N, count: n, name: N ? N.name : '', quiet: true, draw: (x, y, q) => this.glyph('bomb', x, y, q) }); }
    const nQ = P.meleeSpell ? 1 : 0, sep = 22 * S, tot = (items.length - 1) * gap + sep * (nQ + 1); let x = W / 2 - tot / 2; this.rowTop = cy - r - 40 * S;
    items.forEach((o, i) => { const u = o.u, sh = u && u.deny > 0 ? Math.sin(u.deny * 70) * 4 * S : 0; this.medal(x + sh, cy, o.dead && o.count === undefined ? r * 0.82 : r, o);
      if (o.two) { g.beginPath(); g.arc(x + r * 0.78, cy + r * 0.74, 13 * S, 0, 7); g.fillStyle = C.ink; g.fill(); g.beginPath(); g.arc(x + r * 0.78, cy + r * 0.74, 10.5 * S, 0, 7); g.fillStyle = C.gold; g.fill(); this.tx('II', x + r * 0.78, cy + r * 0.74 + 5 * S, 13, C.ink, 'center', { ink: 0 }); } if (o.buff > 0) this.tube(x - r, cy + r + 12 * S, r * 2, 6 * S, o.buff, C.gold);
      // a word over it: why nothing happened, what you just cast, and for the first seconds of a level what each one is
      const nt = u && u.noteT > 0 && u.note ? [calm(u.note), clamp(u.noteT / 0.3, 0, 1), /TARGET|EMPTY/.test(u.note) ? '#ffb0a0' : C.cream] : u && u.cast > 0 && o.name ? [o.name, clamp(u.cast / 0.25, 0, 1), C.cream] : null; if (nt) this.tx(nt[0], x, cy - r - 26 * S, 17, nt[2], 'center', { a: nt[1] }); else if (o.name && (this.helpT || 0) < 9 && !o.dead) { const L = this.lines(o.name, gap - 4 * S, 14); L.forEach((l, k) => this.tx(l, x, cy - r - (26 + (L.length - 1 - k) * 17) * S, 14, C.dim, 'center', { a: clamp((9 - (this.helpT || 0)) * 2, 0, 1), small: true })); }
      x += gap + (i === nQ - 1 || i === items.length - 2 ? sep : 0); });
    // (NOTES 503) something of this level's that you have for a while: a crown. A medal over the middle of the row, and how long you still have it
    { const Ru = game.descent && game.descent.rule, o = Ru && Ru.wornHud ? Ru.wornHud() : null; this.wornK = clamp((this.wornK || 0) + (o ? 4 : -4) * (this.dtLast || 0.016), 0, 1); if (o) this.wornO = o; if (this.wornK > 0 && this.wornO) { const q = this.wornO, k = this.wornK, X = W / 2, Y = this.rowTop - 58 * S, R = 36 * S * (0.6 + 0.4 * k), low = o && q.left < 4 ? 0.6 + 0.4 * Math.sin(this.time * 12) : 1; g.save(); g.globalAlpha = k; this.medal(X, Y, R, { key: null, col: q.col, left: 0, f: 1, draw: (x, y, r) => { g.globalAlpha = k * low; this.glyph('crown', x, y, r); } }); this.tube(X - 74 * S, Y + R + 11 * S, 148 * S, 8 * S, o ? q.f : 0, q.col); g.restore(); } }
    const I = P.inf; if (game.descent && I && !game.range && INFECTION) { const col = P.infHex(), w = 330 * S, bx = W / 2 - w / 2, y = this.rowTop - 22 * S; this.tube(bx, y, w, 8 * S, I.xp / infNeed(I.lv), col); this.tx(I.lv ? `Infection ${ROMAN[I.lv] || I.lv}` : 'Infection', bx, y - 10 * S, 16, col, 'left'); if (I.banked > 0) { const a = 0.75 + 0.25 * Math.sin(this.time * 6), q = this.tx(I.banked > 1 ? `Mutate x${I.banked}` : 'Mutate', bx + w, y - 10 * S, 18, C.cream, 'right', { a }); this.keycap('T', bx + w - q - 32 * S, y - 16 * S, 22, a); } }
  },
  glyph(k, x, y, r) {
    const g = this.g; g.fillStyle = g.strokeStyle = '#fffaf0'; g.lineCap = 'round'; g.lineJoin = 'round';
    if (k === 'bomb') { g.beginPath(); g.arc(x - r * 0.06, y + r * 0.14, r * 0.42, 0, 7); g.fill(); g.save(); g.translate(x + r * 0.22, y - r * 0.22); g.rotate(0.75); g.fillRect(-r * 0.13, -r * 0.16, r * 0.26, r * 0.22); g.restore(); g.lineWidth = r * 0.1; g.beginPath(); g.moveTo(x + r * 0.3, y - r * 0.3); g.quadraticCurveTo(x + r * 0.42, y - r * 0.62, x + r * 0.62, y - r * 0.5); g.stroke(); g.beginPath(); g.arc(x + r * 0.64, y - r * 0.5, r * 0.1, 0, 7); g.fill(); g.fillStyle = 'rgba(24,17,9,0.35)'; g.beginPath(); g.arc(x - r * 0.18, y + r * 0.02, r * 0.11, 0, 7); g.fill(); }
    else if (k === 'crown') { g.beginPath(); g.moveTo(x - r * 0.56, y + r * 0.42); g.lineTo(x - r * 0.64, y - r * 0.3); g.lineTo(x - r * 0.3, y + r * 0.04); g.lineTo(x, y - r * 0.5); g.lineTo(x + r * 0.3, y + r * 0.04); g.lineTo(x + r * 0.64, y - r * 0.3); g.lineTo(x + r * 0.56, y + r * 0.42); g.closePath(); g.fill(); for (const [a, b] of [[-0.64, -0.36], [0, -0.56], [0.64, -0.36]]) { g.beginPath(); g.arc(x + a * r, y + b * r, r * 0.11, 0, 7); g.fill(); } g.fillStyle = 'rgba(24,17,9,0.4)'; g.fillRect(x - r * 0.5, y + r * 0.2, r, r * 0.09); }
    else { g.beginPath(); g.arc(x - r * 0.42, y, r * 0.17, 0, 7); g.fill(); for (const [q, w] of [[0.42, 0.13], [0.72, 0.12], [1.02, 0.1]]) { g.lineWidth = r * w; g.beginPath(); g.arc(x - r * 0.5, y, r * q, -0.72, 0.72); g.stroke(); } }
    g.lineCap = 'butt';
  },
  // ---------------------------------------------------------------- a boss, and the big moments
  drawBoss(game, W, H, S) {
    const B = game.boss, g = this.g, dt = this.dtLast || 0.016; this.drawBossCards(W, H, S, dt); this.bossUp = false; if (!B || B.dead || B.emerging) { this.bossTrail = null; return; } this.bossUp = true;
    if (B !== this.introFor) { this.introFor = B; const fk = `${(game.descent && game.descent.level && game.descent.level.n) || 0}:${game.round || 0}`; if (this.introFight !== fk) { this.introFight = fk; this.introSeen = new Set(); }   /* (NOTES 351) one entrance a fight */
      const seen = this.introSeen.size > 0 && (B.sideGuard || this.introSeen.has(B.bossIndex)); this.introSeen.add(B.bossIndex); if (seen) B.introDone = true; if (!B.introDone && !B.splitRoot) { B.introDone = true; const D = B.boss || {}; this.bossIntro = { t: 0, name: D.name || B.displayName(), title: D.title || '', desc: D.desc || '' }; this.bossTrail = 1; this.barIn = 0; } }
    const root = B.splitRoot || (B.boss && B.boss.mech === 'split' ? B : null), pieces = root ? game.enemies.filter((O) => !O.dead && O.isBoss && O.bossIndex === B.bossIndex) : null; this.barIn = Math.min(1, (this.barIn || 0) + dt * 1.8); let f = clamp(B.health / B.maxHealth, 0, 1);
    if (pieces) { const m1 = root.hpMul ? (root.maxHealth * 0.4) / root.hpMul : root.maxHealth * 0.17, m2 = m1 * 0.55, all = root.maxHealth + 2 * m1 + 4 * m2, left = root.dead ? pieces.reduce((a, O) => a + O.health + ((O.gen || 0) < 2 ? 2 * O.maxHealth * 0.55 : 0), 0) : root.health + 2 * m1 + 4 * m2; if (this.splitFor !== root) { this.splitFor = root; this.splitF = 1; } f = this.splitF = Math.min(this.splitF, clamp(left / all, 0, 1)); }   // the whole King on one bar
    if (this.bossTrail == null || this.bossTrail < f) this.bossTrail = f; if (B.sinceHit > 0.5) this.bossTrail = Math.max(f, this.bossTrail - dt * 0.45);
    const k = back(this.barIn), w = 820 * S * (0.6 + 0.4 * k), x = (W - w) / 2, y = 66 * S, h = 24 * S, a = this.barIn, col = B.raidOpen ? C.gold : B.raidImmune ? '#8a7ab8' : B.ward > 0 ? C.sky : B.exposedT > 0 ? C.gold : B.enraged ? '#ff5a2a' : C.red, marks = B.boss && B.boss.tier ? (B.boss.stages ? [...B.boss.stages].reverse() : [1 / 3, 2 / 3]) : null, T = B.twin;
    this.tube(x, y, w, h, f, col, { a, trail: this.bossTrail, trough: 'rgba(80,22,30,0.8)', marks }); const sg = signsOf(B, game.time), cm = coming(B, sg); if (cm && f > 0) { const q = Math.min(f, Math.max(cm[0], 5 * S / w)), x1 = x + w * f; g.save(); this.rrect(x, y, w, h, h / 2); g.clip(); g.globalAlpha = a * (0.72 + 0.2 * Math.sin(game.time * 7)); g.fillStyle = cm[1]; g.fillRect(x1 - w * q, y, w * q, h); g.globalAlpha = a * 0.35; g.fillStyle = '#fff'; g.fillRect(x1 - w * q, y + h * 0.12, w * q, h * 0.22); g.restore(); } drawSigns(this, B, sg, x + 6 * S, y + h + (T ? 44 : 25) * S, S, a, dt);   // (NOTES 508) what is on it, and what that will still take off it
    const fl = this.bossAct && this.bossAct.t < 0.35 ? 1 - this.bossAct.t / 0.35 : 0; if (fl > 0) { this.rrect(x, y, w, h, h / 2); g.fillStyle = `rgba(255,255,255,${0.7 * fl})`; g.fill(); }
    const nm = (B.boss && B.boss.name) || B.displayName(), tn = T && T.boss ? T.boss.name : ''; this.tx(nm, tn || B.raidClock != null ? x + 8 * S : W / 2, y - 14 * S, 30, C.cream, tn || B.raidClock != null ? 'left' : 'center', { head: true, a });
    if (B.raidClock != null) { const c = Math.max(0, B.raidClock); this.tx(`${Math.floor(c / 60)}:${String(Math.floor(c % 60)).padStart(2, '0')}`, x + w - 8 * S, y - 14 * S, 27, B.raidClockCol || C.cream, 'right', { a }); }
    let sy = y + h + 32 * S; if (T) { this.tube(x + 30 * S, y + h + 11 * S, w - 60 * S, 11 * S, T.health / T.maxHealth, T.dead || T.finalInv > 0 || T.health < T.maxHealth * 0.02 ? '#99724b' : T.raidOpen ? C.gold : C.red, { a, trough: 'rgba(80,22,30,0.8)' }); if (B.raidClock == null) this.tx(tn, x + w - 8 * S, y - 14 * S, 24, C.cream, 'right', { head: true, a: a * 0.9 }); sy += 20 * S; }
    if (this.bossLine && (this.bossLine.t -= this.dtLast || 0.016) <= 0) this.bossLine = null;
    const say = this.bossLine ? this.bossLine.text : B.raidSay != null ? B.raidSay : B.phaseT > 0 ? (B.boss && B.boss.art === 'Siren' ? '' : B.boss && B.boss.art === 'Headless' ? ((q) => q.charAt(0) + q.slice(1).toLowerCase())(B.phaseName()) : 'It roars. Keep shooting') : B.ward > 0 ? 'Warded. Kill the wisps to break it' : B.exposedT > 0 ? 'Staggered. Hit it now' : B.bossAttack >= 0 ? ATTACK_LABEL[B.attackName()] : ''; if (say) this.tx(calm(say), W / 2, sy, 21, B.ward > 0 ? '#a8dcff' : this.bossLine || B.exposedT > 0 || B.phaseT > 0 ? C.gold : '#ffc4ae', 'center', { a });
  },
  drawBossCards(W, H, S, dt) {
    const g = this.g; if (this.bossDown) { this.bossIntro = null; this.bossAct = null; } if ((this.bossIntro || this.bossDown) && this.ann) this.ann.length = 0; const A = this.bossAct; if (A) { A.t += dt; if (A.t > 0.5) this.bossAct = null; }
    // a boss comes in: a band under its bar, up where it does not hide the fight
    const band = (t, L, top, big, small, col) => { const a = clamp(Math.min(t / 0.18, (L - t) / 0.35), 0, 1), k = out(t / 0.4), y = top, h = (small ? 124 : 96) * S; g.globalAlpha = a; const gr = g.createLinearGradient(W * (0.5 - 0.3 * k), 0, W * (0.5 + 0.3 * k), 0); gr.addColorStop(0, 'rgba(24,17,9,0)'); gr.addColorStop(0.25, 'rgba(24,17,9,0.8)'); gr.addColorStop(0.75, 'rgba(24,17,9,0.8)'); gr.addColorStop(1, 'rgba(24,17,9,0)'); g.fillStyle = gr; g.fillRect(0, y, W, h); g.globalAlpha = 1; const sc = 1 + 0.25 * (1 - out(t / 0.22)); this.tx(big, W / 2, y + (66 + 6 * sc) * S, 62 * sc, col, 'center', { head: true, a, ink: 0.14 }); if (small) this.tx(small, W / 2, y + 106 * S, 21, C.cream, 'center', { a: a * clamp((t - 0.25) * 4, 0, 1) }); };
    const I = this.bossIntro; if (I) { I.t += dt; const L = 2.9; if (I.t > L) this.bossIntro = null; else band(I.t, L, 128 * S, I.name, I.title || I.desc || '', '#ff6a50'); }
    const D = this.bossDown; if (D) { D.t += dt; const L = 2.9; if (D.t > L) this.bossDown = null; else band(D.t, L, 96 * S, 'Defeated', D.name, C.gold); }
  },
  drawElite(game, P, W, H, S) {   // (NOTES 216, 244) a champion's bar: the one last hurt, else the nearest
    const dt = this.dtLast || 0.016, now = game.time; let T = null, best = -1; for (const E of game.enemies) { if (!E.champion || E.dead || E.isBoss || E.emerging || E.burrowed) continue; if (E.hudHp !== undefined && E.health < E.hudHp - 0.5) E.hudHitT = now; E.hudHp = E.health; const d = E.pos.distanceTo(P.pos), rec = E.hudHitT !== undefined ? now - E.hudHitT : 99, sc = rec < 5 ? 10000 - rec * 100 - d * 0.01 : d < 1800 ? 5000 - d : -1; if (sc > best) { best = sc; T = E; } }
    if (!T) { this.eliteIn = Math.max(0, (this.eliteIn || 0) - dt * 3); this.eliteFor = null; return; } if (T !== this.eliteFor) { this.eliteFor = T; this.eliteTrail = clamp(T.health / T.maxHealth, 0, 1); } this.eliteIn = Math.min(1, (this.eliteIn || 0) + dt * 4); if (this.ann && this.ann.length && !this.bossUp) return;
    const f = clamp(T.health / T.maxHealth, 0, 1); this.eliteTrail = Math.max(f, (this.eliteTrail || f) - dt * 0.4); const w = 420 * S, x = (W - w) / 2, y = (this.bossUp ? 178 : 62) * S, a = this.eliteIn, nm = T.displayName ? T.displayName() : 'Champion'; this.tx(calm(nm), W / 2, y - 11 * S, 21, cssRGB(T.accent()), 'center', { head: true, a }); this.tube(x, y, w, 14 * S, f, C.red, { a, trail: this.eliteTrail, over: T.maxShield > 0 ? T.shield / T.maxShield : 0 });
  },
  drawPowerups(game, W, H, S) {
    const y = (game.descent ? this.rowTop || H - 180 * S : H) - 70 * S, P = game.player, L = []; if (game.instaKill > 0) L.push(['I_InstaKill', game.instaKill]); if (game.doublePoints > 0) L.push(['I_DoublePoints', game.doublePoints]); let x = W / 2 - ((L.length - 1) * 110 * S) / 2; for (const [ic, t] of L) { this.icon(ic, x, y, 58 * S, t < 5 && Math.sin(this.time * 12) < 0 ? 0.35 : 1); this.tx(`${Math.ceil(t)}`, x, y + 46 * S, 20, C.cream, 'center'); x += 110 * S; }
    { const J = P && P.benchJob; if (J) this.tx(J.t > 0 ? `Workbench: ${Math.ceil(J.t)}s` : 'Workbench upgrade ready', W / 2, y - 40 * S, 17, C.dim, 'center'); } if (game.fireSale) this.tx(`Half price: ${Math.ceil(game.fireSaleT || 0)}s`, W / 2, y - 64 * S, 17, '#ff9cff', 'center');
  },
  drawAway(game, W, H, S) {   // (NOTES 392) co-op: the host's game stands still
    if (!game.net.away || game.phase === 'GameOver' || game.victory) return;
    const w = Math.max(430 * S, this.tw('The fight is paused until they come back.', 18) + 58 * S), h = 86 * S, x = (W - w) / 2, y = (this.bossUp ? 340 : 262) * S, n = Math.floor(performance.now() / 500) % 4;
    this.plate(x, y, w, h, { tab: C.gold, a: 0.96 }); this.tx('Host is away' + '.'.repeat(n), x + 28 * S, y + 37 * S, 27, C.cream, 'left', { head: true, ink: 0 }); this.tx('The fight is paused until they come back.', x + 28 * S, y + 64 * S, 18, C.dim || C.cream, 'left', { ink: 0 });
  },
  drawTeam(game, W, H, S) {   // your party: names and health, under your level
    const T = game.net.team(); let y = (game.descent && game.descent.ls ? 190 : 168) * S; const x = 36 * S, w = 250 * S; if (game.net.code) { this.tx(`Lobby ${game.net.code}`, x + 4 * S, y - 10 * S, 15, C.dim, 'left', { small: true }); }
    for (const m of T) { this.plate(x, y, w, 50 * S, { r: 12, tab: m.dead ? '#99724b' : C.sky }); this.tx(m.name + (m.dead ? '  (down)' : ''), x + 20 * S, y + 23 * S, 18, m.dead ? '#bda585' : C.cream, 'left', { ink: 0 }); this.tube(x + 22 * S, y + 33 * S, w - 44 * S, 7 * S, m.dead ? 0 : m.hp, m.hp > 0.35 ? C.green : C.red); y += 58 * S; }
  },
  drawCornerShade() {},
  // (NOTES 476) you are standing where something is about to land: a soft light along the bottom of the screen, on the side the worst of it is on.
  // Orange: get out of it. Yellow: jump it
  drawDanger(game, P, W, H, dt) {
    const D = this.dgOn = P.dead || P.menu || game.victory ? null : underfoot(game), q = this.dgr || (this.dgr = { a: 0, x: 0, col: '', lip: '' }), want = D ? D.k : 0; q.a += (want - q.a) * Math.min(1, dt * (want > q.a ? 12 : 14)); if (D) { q.x += (D.x - q.x) * Math.min(1, dt * 8); q.col = D.jump ? '255,204,44' : '255,70,24'; q.lip = D.jump ? '255,244,190' : '255,190,140'; } else if (q.a < 0.05) q.x = 0; if (q.a < 0.012) return;
    const g = this.g, soft = (w, h, col, a) => { const gr = g.createRadialGradient(0, 0, 0, 0, 0, h); gr.addColorStop(0, `rgba(${col},${a.toFixed(3)})`); gr.addColorStop(0.35, `rgba(${col},${(a * 0.62).toFixed(3)})`); gr.addColorStop(0.7, `rgba(${col},${(a * 0.2).toFixed(3)})`); gr.addColorStop(1, `rgba(${col},0)`); g.save(); g.translate(W * (0.5 + 0.17 * q.x), H); g.scale(w / h, 1); g.fillStyle = gr; g.fillRect(-h, -h, h * 2, h); g.restore(); };
    soft(W * 0.6, H * (0.19 + 0.06 * q.a), q.col, 0.85 * q.a); soft(W * 0.5, H * 0.035, q.lip, 0.95 * q.a);
  },
  // (NOTES 484, 494) in a boss fight: which way to run to be out of what is about to land on you, since you are looking up at him and not at the floor. A
  // small tick by the sight, lying as on the ground, so up is straight ahead; it goes from pale to orange as the blow comes. Two of them, under the sight: jump
  drawWay(game, P, W, H, S, dt) {
    const V = P.menu || game.victory ? null : wayOut(game, this.dgOn), q = this.wy || (this.wy = { a: 0, th: 0, f: 0, left: 1, jump: false }), g = this.g, c = Math.cos(P.yaw), s = Math.sin(P.yaw);
    if (V) { const th = V.jump ? 0 : Math.atan2(V.x * c - V.z * s, -V.x * s - V.z * c); if (q.a < 0.08 || q.jump !== V.jump) q.th = th; else q.th += Math.atan2(Math.sin(th - q.th), Math.cos(th - q.th)) * Math.min(1, dt * 16); q.jump = V.jump; q.f = V.f; q.left = V.left; }
    q.a += ((V ? 1 : 0) - q.a) * Math.min(1, dt * (V ? 20 : 14)); if (q.a < 0.03) return;
    const k = clamp(q.f, 0, 1), now = q.left < 0.35, mixn = (a, b) => Math.round(a + (b - a) * k * k), col = now ? '255,120,44' : `${mixn(255, 255)},${mixn(244, 176)},${mixn(222, 92)}`, tick = (y, w, h, a) => { const T = () => { g.beginPath(); g.moveTo(-w, y + h); g.lineTo(0, y); g.lineTo(w, y + h); }; T(); g.lineWidth = 9; g.strokeStyle = `rgba(24,14,6,${(0.45 * a).toFixed(3)})`; g.stroke(); T(); g.lineWidth = 4.8; g.strokeStyle = `rgba(${col},${a.toFixed(3)})`; g.stroke(); };
    g.save(); g.globalAlpha = Math.min(1, q.a * 1.1) * (now ? 0.95 : 0.7 + 0.2 * k); g.translate(W / 2, H / 2); g.scale(S, S); g.lineJoin = g.lineCap = 'round';
    if (q.jump) { tick(62, 16, 10, 1); tick(76, 16, 10, 0.6); } else { g.scale(1, 0.8); g.rotate(q.th); tick(-86, 20, 14, 1); }
    g.restore();
  },
};
function g_bar(H, x, y, w, h, f, col, a) { const g = H.g; g.globalAlpha = a; H.rrect(x, y, w, h, h / 2); g.fillStyle = 'rgba(255,242,214,0.12)'; g.fill(); if (f > 0.01) { H.rrect(x, y, w * f, h, h / 2); g.fillStyle = col; g.fill(); } g.globalAlpha = 1; }
