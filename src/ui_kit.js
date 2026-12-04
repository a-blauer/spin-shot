// The village's menu kit (NOTES 118, 119): what every station window is built from, so they all look like things grown
// in Thimblewick rather than web pages. Earthy: a frame of old bark with vines and leaves along its edges and a leaf
// and toadstool cluster at each corner, a slab name board with ivy over it, a bed of moss inside, leaf-paper tags hung
// on twine, moss-green buttons, heartwood plaques. Each station passes its own accent (--acc).
const enc = (svg) => `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
// a length of vine with leaves, to repeat along an edge (120 x 28)
const VINE_H = enc(`<svg xmlns="http://www.w3.org/2000/svg" width="120" height="28" viewBox="0 0 120 28"><path d="M0 15c20-10 40 10 60 0s40-10 60 0" fill="none" stroke="#2c3f1a" stroke-width="4.4" stroke-linecap="round"/><path d="M0 15c20-10 40 10 60 0s40-10 60 0" fill="none" stroke="#5f7d34" stroke-width="2.4" stroke-linecap="round"/><path d="M30 11c-4-8 2-11 9-10-1 7-4 10-9 10z" fill="#7fa548" stroke="#2c3f1a" stroke-width="1.4"/><path d="M31 10l6-7" stroke="#2c3f1a" stroke-width=".9"/><path d="M88 18c4 8-2 11-9 10 1-7 4-10 9-10z" fill="#6a9440" stroke="#2c3f1a" stroke-width="1.4"/><path d="M87 19l-6 7" stroke="#2c3f1a" stroke-width=".9"/><path d="M52 15c2-5 7-6 8-2" fill="none" stroke="#5f7d34" stroke-width="1.4" stroke-linecap="round"/><path d="M106 12c-3-4-1-8 3-8" fill="none" stroke="#5f7d34" stroke-width="1.4" stroke-linecap="round"/><circle cx="15" cy="18" r="2.2" fill="#b8d070" stroke="#2c3f1a" stroke-width="1"/><path d="M62 14c2-9 10-10 14-5-4 6-8 7-14 5z" fill="#8ab24e" stroke="#2c3f1a" stroke-width="1.4"/><path d="M6 13c-5-6-1-11 5-11 0 6-2 9-5 11z" fill="#5f8838" stroke="#2c3f1a" stroke-width="1.3"/><circle cx="72" cy="20" r="1.8" fill="#c8dc80" stroke="#2c3f1a" stroke-width=".9"/></svg>`);
const VINE_V = enc(`<svg xmlns="http://www.w3.org/2000/svg" width="28" height="120" viewBox="0 0 28 120"><path d="M15 0c-10 20 10 40 0 60s-10 40 0 60" fill="none" stroke="#2c3f1a" stroke-width="4.4" stroke-linecap="round"/><path d="M15 0c-10 20 10 40 0 60s-10 40 0 60" fill="none" stroke="#5f7d34" stroke-width="2.4" stroke-linecap="round"/><path d="M11 30c-8 4-11-2-10-9 7 1 10 4 10 9z" fill="#7fa548" stroke="#2c3f1a" stroke-width="1.4"/><path d="M18 88c8-4 11 2 10 9-7-1-10-4-10-9z" fill="#6a9440" stroke="#2c3f1a" stroke-width="1.4"/><path d="M14 58c9-2 11 6 6 10-6-3-7-7-6-10z" fill="#8ab24e" stroke="#2c3f1a" stroke-width="1.3"/><circle cx="10" cy="104" r="2" fill="#b8d070" stroke="#2c3f1a" stroke-width="1"/></svg>`);
let injected = false;
const CSS = `
.uk-cab { --acc: #8affc1; --bark: #2b1d12; --bark2: #3b2918; --moss: #1c2a17; --leaf: #7fa548; --leafD: #3e5a22; --heart: #e2b874; --ink: #2a1b12; --parch: #ece0c0;
  position: relative; box-sizing: border-box; color: #f2e8d5; font-family: "Nunito", sans-serif;
  background: radial-gradient(120% 60% at 50% 0%, rgba(140,170,90,.08), rgba(0,0,0,0) 60%), repeating-linear-gradient(90deg, rgba(0,0,0,0) 0 5px, rgba(0,0,0,.14) 5px 7px, rgba(255,220,170,.025) 7px 13px, rgba(0,0,0,.08) 13px 14px), linear-gradient(180deg, var(--bark2), var(--bark));
  border-radius: 22px; padding: 22px 18px 18px; box-shadow: 0 0 0 3px #140c06, 0 0 0 10px #3e2a18, 0 0 0 12px #140c06, 0 26px 60px rgba(0,0,0,.7), inset 0 2px 0 rgba(255,220,170,.12); }
.uk-cab::before, .uk-cab::after { content: ""; position: absolute; left: 40px; right: 40px; height: 40px; background: ${VINE_H} repeat-x; background-size: 170px 40px; pointer-events: none; z-index: 2; filter: drop-shadow(0 3px 2px rgba(0,0,0,.45)); }
.uk-cab::before { top: -24px; } .uk-cab::after { bottom: -24px; transform: scaleY(-1); background-position: 63px 0; }
.uk-cab > .uk-side { position: absolute; top: 50px; bottom: 50px; width: 40px; background: ${VINE_V} repeat-y; background-size: 40px 170px; pointer-events: none; z-index: 2; filter: drop-shadow(3px 0 2px rgba(0,0,0,.45)); }
.uk-cab > .uk-side.l { left: -24px; } .uk-cab > .uk-side.r { right: -24px; transform: scaleX(-1); background-position: 0 71px; }
.uk-cab > .uk-br { position: absolute; width: 112px; height: 112px; pointer-events: none; z-index: 3; filter: drop-shadow(0 3px 3px rgba(0,0,0,.5)); }
.uk-cab > .uk-br.tl { left: -36px; top: -36px; } .uk-cab > .uk-br.tr { right: -36px; top: -36px; transform: scaleX(-1); }
.uk-cab > .uk-br.bl { left: -36px; bottom: -36px; transform: scaleY(-1); } .uk-cab > .uk-br.br { right: -36px; bottom: -36px; transform: scale(-1,-1); }
.uk-sign { display: inline-flex; align-items: center; gap: 12px; padding: 7px 24px 9px; border-radius: 16px 10px 18px 9px; position: relative;
  background: radial-gradient(ellipse at 30% 20%, rgba(255,230,190,.12), rgba(0,0,0,0) 60%), repeating-linear-gradient(0deg, rgba(0,0,0,0) 0 6px, rgba(0,0,0,.1) 6px 7px), linear-gradient(180deg, #7a5532, #533720);
  box-shadow: inset 0 2px 0 rgba(255,220,170,.22), inset 0 -3px 0 rgba(0,0,0,.35), 0 3px 0 #140c06; }
.uk-sign h1 { margin: 0; font-family: "Fraunces", Georgia, serif; font-weight: 900; font-size: 34px; letter-spacing: .5px; color: #f4e7c8; text-shadow: 0 -1px 0 rgba(0,0,0,.55), 0 1px 0 rgba(255,230,190,.22); line-height: 1.05; }
.uk-sign small { display: block; font-family: "Barlow Condensed", sans-serif; font-weight: 600; font-size: 15px; color: #d8c8a0; letter-spacing: .3px; }
.uk-sign > .uk-ivy { position: absolute; pointer-events: none; }
.uk-nail { width: 14px; height: 14px; flex: none; background: radial-gradient(circle at 50% 30%, #d9a86a 0 40%, rgba(0,0,0,0) 41%), radial-gradient(ellipse at 50% 75%, #7a5230 0 48%, rgba(0,0,0,0) 50%); }
.uk-btn { font-family: "Fraunces", Georgia, serif; font-weight: 700; font-size: 17px; border: 0; border-radius: 12px 9px 12px 10px; padding: 8px 14px; cursor: pointer; color: #15200c;
  background: linear-gradient(180deg, #cde69a, var(--leaf) 55%, #5f8838); box-shadow: inset 0 1px 0 #eef8d2, 0 3px 0 var(--leafD), 0 5px 8px rgba(0,0,0,.35); transition: transform .06s, filter .1s; }
.uk-btn:hover:not(:disabled) { filter: brightness(1.08); } .uk-btn:active:not(:disabled) { transform: translateY(2px); box-shadow: inset 0 1px 0 #eef8d2, 0 1px 0 var(--leafD); }
.uk-btn:disabled { background: #34281c; color: #8a7a62; box-shadow: inset 0 1px 0 rgba(255,255,255,.05); cursor: default; }
.uk-btn.ghost { background: rgba(255,240,210,.08); color: #f2e8d5; box-shadow: inset 0 0 0 1.5px rgba(180,210,140,.35); }
.uk-btn.acc { background: linear-gradient(180deg, #fff, var(--acc)); box-shadow: inset 0 1px 0 #fff, 0 3px 0 rgba(0,0,0,.45), 0 0 14px color-mix(in srgb, var(--acc) 45%, transparent); }
.uk-btn:focus-visible, .uk-cab [tabindex]:focus-visible { outline: 3px solid var(--acc); outline-offset: 2px; }
.uk-felt { background: radial-gradient(40% 30% at 20% 20%, rgba(160,200,110,.07), rgba(0,0,0,0)), radial-gradient(35% 30% at 80% 70%, rgba(160,200,110,.06), rgba(0,0,0,0)), radial-gradient(120% 90% at 50% 0%, rgba(255,255,255,.04), rgba(0,0,0,0) 60%), var(--moss);
  border-radius: 16px; box-shadow: inset 0 2px 12px rgba(0,0,0,.65), inset 0 0 0 1px rgba(0,0,0,.5), 0 0 0 2px rgba(90,120,50,.25); }
.uk-parch { background: radial-gradient(140% 100% at 30% 0%, #f8f0d8, var(--parch) 55%, #d4c494); color: var(--ink); border-radius: 6px 12px 8px 14px; box-shadow: 0 2px 0 rgba(0,0,0,.35), 0 6px 12px rgba(0,0,0,.3); }
.uk-plaque { background: repeating-linear-gradient(170deg, rgba(0,0,0,0) 0 9px, rgba(120,70,20,.12) 9px 11px), linear-gradient(180deg, #f2d6a0, var(--heart) 55%, #b88a4a); color: #2a1a08; border-radius: 14px 9px 14px 10px; box-shadow: inset 0 1px 0 #fff0d0, inset 0 -2px 0 rgba(0,0,0,.2), 0 2px 0 #140c06; }
.uk-x { width: 46px; height: 46px; border-radius: 50%; border: 0; cursor: pointer; font: 900 22px "Fraunces", serif; color: #f4e7c8;
  background: radial-gradient(circle at 50% 50%, rgba(0,0,0,0) 0 38%, rgba(0,0,0,.18) 39% 41%, rgba(0,0,0,0) 42% 60%, rgba(0,0,0,.18) 61% 63%, rgba(0,0,0,0) 64%), radial-gradient(circle at 40% 35%, #9a7048, #6a4a2a 60%, #3e2a16);
  box-shadow: 0 3px 0 #140c06, inset 0 1px 0 rgba(255,230,190,.3); text-shadow: 0 -1px 0 rgba(0,0,0,.6); }
.uk-count { display: inline-flex; align-items: center; gap: 8px; font-family: "Barlow Condensed", sans-serif; font-weight: 700; font-size: 26px; color: #f6eedc; }
.uk-count small { font-weight: 600; font-size: 15px; color: #c8c098; }
.uk-ring { position: relative; flex: none; } .uk-ring b { position: absolute; inset: 0; display: grid; place-items: center; font-family: "Fraunces", serif; font-weight: 900; color: #f6eedc; }
.uk-ring b small { display: block; font-family: "Barlow Condensed", sans-serif; font-weight: 600; font-size: 11px; color: #c8c098; text-align: center; margin-top: -6px; }
.uk-help { display: inline-grid; place-items: center; width: 20px; height: 20px; border-radius: 50%; font: 800 13px "Nunito", sans-serif; color: #1c2a10; background: #b8d080; cursor: help; flex: none; }
@media (prefers-reduced-motion: reduce) { .uk-cab * { transition: none !important; animation: none !important; } }
@media (max-width: 900px) { .uk-cab::before, .uk-cab::after, .uk-cab > .uk-side { display: none; } .uk-cab > .uk-br { width: 50px; height: 50px; } }
`;
export function ukInject() { if (injected) return; injected = true; const s = document.createElement('style'); s.textContent = CSS; document.head.appendChild(s); }
// a corner: a knot of vine, three leaves, a curl and a little toadstool; and the vines down the two sides
export const ukCorners = () => '<i class="uk-side l"></i><i class="uk-side r"></i>' + ['tl', 'tr', 'bl', 'br'].map((k) => `<svg class="uk-br ${k}" viewBox="0 0 74 74"><path d="M14 30c0-12 6-17 16-17 6 0 10 4 10 9s-4 8-8 8-6-2-6-5" fill="none" stroke="#2c3f1a" stroke-width="5" stroke-linecap="round"/><path d="M14 30c0-12 6-17 16-17 6 0 10 4 10 9s-4 8-8 8-6-2-6-5" fill="none" stroke="#5f7d34" stroke-width="2.6" stroke-linecap="round"/>
<path d="M16 34C4 32 2 20 6 12c8 6 12 14 10 22z" fill="#7fa548" stroke="#2c3f1a" stroke-width="1.8" stroke-linejoin="round"/><path d="M15 32L7 15" stroke="#2c3f1a" stroke-width="1.1"/>
<path d="M34 14C32 2 44-1 54 4c-6 8-12 12-20 10z" fill="#8ab24e" stroke="#2c3f1a" stroke-width="1.8" stroke-linejoin="round"/><path d="M35 13l16-7" stroke="#2c3f1a" stroke-width="1.1"/>
<path d="M22 22c-8-6-6-16 0-20 4 6 4 14 0 20z" fill="#6a9440" stroke="#2c3f1a" stroke-width="1.6" stroke-linejoin="round"/>
<path d="M44 33h6l1 9h-8z" fill="#efe4cc" stroke="#2c3f1a" stroke-width="1.6"/><path d="M38 34c0-7 5-11 9-11s9 4 9 11z" fill="#c84a2e" stroke="#2c3f1a" stroke-width="1.8" stroke-linejoin="round"/><circle cx="44" cy="28" r="1.6" fill="#f4ead2"/><circle cx="50" cy="30" r="1.3" fill="#f4ead2"/>
<circle cx="9" cy="44" r="2.4" fill="#b8d070" stroke="#2c3f1a" stroke-width="1"/><circle cx="26" cy="40" r="1.8" fill="#b8d070" stroke="#2c3f1a" stroke-width="1"/></svg>`).join('');
// ivy laid over a name board's corner
export const ukIvy = (side = 'l') => `<svg class="uk-ivy" viewBox="0 0 60 40" width="60" height="40" style="${side === 'l' ? 'left:-14px;top:-12px' : 'right:-14px;bottom:-14px;transform:scale(-1,-1)'}"><path d="M2 8c14 0 22 6 30 16" fill="none" stroke="#2c3f1a" stroke-width="3.6" stroke-linecap="round"/><path d="M2 8c14 0 22 6 30 16" fill="none" stroke="#5f7d34" stroke-width="1.8" stroke-linecap="round"/><path d="M12 9c-2-8 6-10 11-6-3 6-6 7-11 6z" fill="#7fa548" stroke="#2c3f1a" stroke-width="1.4"/><path d="M24 16c6-5 12 0 10 6-6 0-9-2-10-6z" fill="#6a9440" stroke="#2c3f1a" stroke-width="1.4"/><path d="M32 24c2 6-3 10-8 8 1-5 4-7 8-8z" fill="#8ab24e" stroke="#2c3f1a" stroke-width="1.4"/></svg>`;
// a padlock
export const ukLock = (c = '#b8a88a') => `<svg viewBox="0 0 24 24" width="22" height="22"><path d="M7 11V8a5 5 0 0 1 10 0v3" fill="none" stroke="${c}" stroke-width="2.4"/><rect x="4.5" y="10.5" width="15" height="11" rx="2.5" fill="${c}"/><circle cx="12" cy="15.4" r="1.7" fill="#1b1210"/><path d="M12 16.5v2.4" stroke="#1b1210" stroke-width="1.8" stroke-linecap="round"/></svg>`;
// a spore: the bench's currency, a soft glowing puffball
export const ukSpore = (s = 22) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}"><defs><radialGradient id="uks" cx=".38" cy=".35" r=".7"><stop offset="0" stop-color="#fbffe8"/><stop offset=".45" stop-color="#c8f58a"/><stop offset="1" stop-color="#4a8a3a"/></radialGradient></defs><circle cx="12" cy="12" r="10.5" fill="#8affc1" opacity=".18"/><circle cx="12" cy="12" r="7.5" fill="url(#uks)" stroke="#1b2a12" stroke-width="1.4"/><circle cx="9.5" cy="10" r="1.2" fill="#2f5a22" opacity=".5"/><circle cx="14" cy="13.5" r="1" fill="#2f5a22" opacity=".5"/><circle cx="12" cy="9" r=".8" fill="#2f5a22" opacity=".5"/></svg>`;
// a ring showing progress (0..1) with a number inside
export const ukRing = (frac, num, label, { size = 86, col = '#a8d870', top = false } = {}) => {
  const r = size / 2 - 7, C = 2 * Math.PI * r, f = Math.max(0, Math.min(1, frac));
  return `<div class="uk-ring" style="width:${size}px;height:${size}px"><svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}"><circle cx="${size / 2}" cy="${size / 2}" r="${r + 4}" fill="#1a1208"/><circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="rgba(255,255,255,.1)" stroke-width="7"/><circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${top ? '#ffcd5a' : col}" stroke-width="7" stroke-linecap="round" stroke-dasharray="${(C * f).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 ${size / 2} ${size / 2})"/></svg><b style="font-size:${Math.round(size * 0.36)}px"><span>${num}<small>${label}</small></span></b></div>`;
};
// a gnome's head and shoulders in a class's colour: hat, face, beard, coat
// (NOTES 269) a class's hand-drawn portrait (tools/icons2d/classes.py -> public/ui/cls/<id>.webp); a locked class greyed
export const clsArt = (id, size = 64, locked = false) => `<img class="clsart" src="ui/cls/${id}.webp" alt="" width="${size}" height="${size}" draggable="false" style="object-fit:contain;filter:drop-shadow(0 2px 2px rgba(0,0,0,.5))${locked ? ' grayscale(1) brightness(.55)' : ''}">`;
export const ukGnome = (hex = '#c8392e', size = 64) => `<svg viewBox="0 0 64 64" width="${size}" height="${size}"><defs><linearGradient id="ukg${hex.slice(1)}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>
<path d="M8 64c0-12 10-18 24-18s24 6 24 18z" fill="${hex}" stroke="#1b1210" stroke-width="2.2"/><path d="M8 64c0-12 10-18 24-18s24 6 24 18z" fill="#000" opacity=".25"/>
<path d="M32 2L17 30h30z" fill="${hex}" stroke="#1b1210" stroke-width="2.2" stroke-linejoin="round"/><path d="M32 2L17 30h30z" fill="url(#ukg${hex.slice(1)})"/><path d="M14 30h36" stroke="#1b1210" stroke-width="5" stroke-linecap="round"/><path d="M14 30h36" stroke="#5a3a22" stroke-width="2.6" stroke-linecap="round"/>
<circle cx="32" cy="36" r="9" fill="#f0c49a" stroke="#1b1210" stroke-width="2.2"/><circle cx="32" cy="38" r="3.4" fill="#e89a7a" stroke="#1b1210" stroke-width="1.6"/><circle cx="27.5" cy="34" r="1.4" fill="#1b1210"/><circle cx="36.5" cy="34" r="1.4" fill="#1b1210"/>
<path d="M22 40c-2 10 4 18 10 20 6-2 12-10 10-20-3 4-7 4-10 3-3 1-7 1-10-3z" fill="#f4efe4" stroke="#1b1210" stroke-width="2.2" stroke-linejoin="round"/><path d="M29 44c1 3 5 3 6 0" stroke="#1b1210" stroke-width="1.6" fill="none" stroke-linecap="round"/></svg>`;
