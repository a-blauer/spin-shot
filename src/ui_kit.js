// The village's menu kit (NOTES 118): what every station window is built from, so they all look like things in
// Thimblewick rather than web pages. A station is a piece of furniture: a cabinet frame of dark walnut with brass
// corner plates, a carved name board, felt or slate inside, parchment tags for things you can take. Each station
// passes its own accent (the Mutation Bench is spore green, the Forge ember orange, and so on).
let injected = false;
const CSS = `
.uk-cab { --acc: #8affc1; --wood: #2a1a10; --wood2: #3a2516; --brass: #d4a84a; --brassD: #7a5418; --felt: #15241c; --ink: #2a1b12; --parch: #efe2c4;
  position: relative; box-sizing: border-box; color: #f2e8d5; font-family: "Nunito", sans-serif;
  background: repeating-linear-gradient(92deg, rgba(0,0,0,0) 0 7px, rgba(0,0,0,.09) 7px 9px, rgba(255,220,170,.03) 9px 15px), linear-gradient(180deg, var(--wood2), var(--wood));
  border-radius: 16px; padding: 14px; box-shadow: 0 0 0 2px #120a06, 0 0 0 5px rgba(212,168,74,.55), 0 0 0 7px #120a06, 0 24px 60px rgba(0,0,0,.7), inset 0 2px 0 rgba(255,220,170,.18); }
.uk-cab > .uk-br { position: absolute; width: 46px; height: 46px; pointer-events: none; z-index: 2; }
.uk-cab > .uk-br.tl { left: -8px; top: -8px; } .uk-cab > .uk-br.tr { right: -8px; top: -8px; transform: scaleX(-1); }
.uk-cab > .uk-br.bl { left: -8px; bottom: -8px; transform: scaleY(-1); } .uk-cab > .uk-br.br { right: -8px; bottom: -8px; transform: scale(-1,-1); }
.uk-sign { display: inline-flex; align-items: center; gap: 12px; padding: 6px 22px 8px; border-radius: 10px; position: relative;
  background: repeating-linear-gradient(90deg, rgba(0,0,0,0) 0 11px, rgba(0,0,0,.12) 11px 12px), linear-gradient(180deg, #6a4426, #4a2c16);
  box-shadow: inset 0 2px 0 rgba(255,220,170,.25), inset 0 -3px 0 rgba(0,0,0,.35), 0 3px 0 #120a06; }
.uk-sign h1 { margin: 0; font-family: "Fraunces", Georgia, serif; font-weight: 900; font-size: 34px; letter-spacing: .5px; color: #f6e6c4; text-shadow: 0 -1px 0 rgba(0,0,0,.6), 0 1px 0 rgba(255,230,190,.25); line-height: 1.05; }
.uk-sign small { display: block; font-family: "Barlow Condensed", sans-serif; font-weight: 600; font-size: 15px; color: #d9c49a; letter-spacing: .3px; }
.uk-nail { width: 9px; height: 9px; border-radius: 50%; background: radial-gradient(circle at 35% 35%, #fff1c0, var(--brass) 45%, var(--brassD)); box-shadow: 0 1px 0 #000; flex: none; }
.uk-btn { font-family: "Fraunces", Georgia, serif; font-weight: 700; font-size: 17px; border: 0; border-radius: 10px; padding: 8px 14px; cursor: pointer; color: #1b1210;
  background: linear-gradient(180deg, #ffe7a6, var(--brass)); box-shadow: inset 0 1px 0 #fff6d8, 0 3px 0 var(--brassD), 0 5px 8px rgba(0,0,0,.35); transition: transform .06s, filter .1s; }
.uk-btn:hover:not(:disabled) { filter: brightness(1.08); } .uk-btn:active:not(:disabled) { transform: translateY(2px); box-shadow: inset 0 1px 0 #fff6d8, 0 1px 0 var(--brassD); }
.uk-btn:disabled { background: #3a2c22; color: #8a7a68; box-shadow: inset 0 1px 0 rgba(255,255,255,.05); cursor: default; }
.uk-btn.ghost { background: rgba(255,240,210,.08); color: #f2e8d5; box-shadow: inset 0 0 0 1.5px rgba(255,230,190,.35); }
.uk-btn.acc { background: linear-gradient(180deg, #fff, var(--acc)); box-shadow: inset 0 1px 0 #fff, 0 3px 0 rgba(0,0,0,.45), 0 0 14px color-mix(in srgb, var(--acc) 45%, transparent); }
.uk-btn:focus-visible, .uk-cab [tabindex]:focus-visible { outline: 3px solid var(--acc); outline-offset: 2px; }
.uk-felt { background: radial-gradient(120% 90% at 50% 0%, rgba(255,255,255,.05), rgba(0,0,0,0) 60%), var(--felt); border-radius: 12px; box-shadow: inset 0 2px 10px rgba(0,0,0,.6), inset 0 0 0 1px rgba(0,0,0,.5), 0 1px 0 rgba(255,220,170,.1); }
.uk-parch { background: radial-gradient(140% 100% at 30% 0%, #fbf3de, var(--parch) 55%, #d9c79e); color: var(--ink); border-radius: 8px; box-shadow: 0 2px 0 rgba(0,0,0,.35), 0 6px 12px rgba(0,0,0,.3); }
.uk-plaque { background: linear-gradient(180deg, #f3d98e, #c9973a 60%, #8f621e); color: #2a1a08; border-radius: 8px; box-shadow: inset 0 1px 0 #fff3c8, inset 0 -2px 0 rgba(0,0,0,.25), 0 2px 0 #120a06; }
.uk-x { width: 44px; height: 44px; border-radius: 50%; border: 0; cursor: pointer; font: 900 22px "Fraunces", serif; color: #2a1a08;
  background: radial-gradient(circle at 35% 30%, #fff1c0, var(--brass) 55%, var(--brassD)); box-shadow: 0 3px 0 #120a06, inset 0 1px 0 #fff6d8; }
.uk-count { display: inline-flex; align-items: center; gap: 8px; font-family: "Barlow Condensed", sans-serif; font-weight: 700; font-size: 26px; color: #f6eedc; }
.uk-count small { font-weight: 600; font-size: 15px; color: #c8b896; }
.uk-ring { position: relative; flex: none; } .uk-ring b { position: absolute; inset: 0; display: grid; place-items: center; font-family: "Fraunces", serif; font-weight: 900; color: #f6eedc; }
.uk-ring b small { display: block; font-family: "Barlow Condensed", sans-serif; font-weight: 600; font-size: 11px; color: #c8b896; text-align: center; margin-top: -6px; }
.uk-help { display: inline-grid; place-items: center; width: 20px; height: 20px; border-radius: 50%; font: 800 13px "Nunito", sans-serif; color: #2a1a08; background: #d9c49a; cursor: help; flex: none; }
@media (prefers-reduced-motion: reduce) { .uk-cab * { transition: none !important; animation: none !important; } }
`;
export function ukInject() { if (injected) return; injected = true; const s = document.createElement('style'); s.textContent = CSS; document.head.appendChild(s); }
// a brass corner plate with two rivets
export const ukCorners = () => ['tl', 'tr', 'bl', 'br'].map((k) => `<svg class="uk-br ${k}" viewBox="0 0 46 46"><defs><linearGradient id="ukb" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff0b8"/><stop offset=".45" stop-color="#d4a84a"/><stop offset="1" stop-color="#6a4410"/></linearGradient></defs><path d="M4 4h38c0 6-4 9-10 9H18c-3 0-5 2-5 5v14c0 6-3 10-9 10z" fill="url(#ukb)" stroke="#2a1606" stroke-width="2"/><circle cx="12" cy="11" r="2.6" fill="#5a3a10"/><circle cx="11" cy="10" r="1.2" fill="#fff4c8"/><circle cx="30" cy="9" r="2" fill="#5a3a10"/><circle cx="9" cy="30" r="2" fill="#5a3a10"/></svg>`).join('');
// a padlock
export const ukLock = (c = '#b8a88a') => `<svg viewBox="0 0 24 24" width="22" height="22"><path d="M7 11V8a5 5 0 0 1 10 0v3" fill="none" stroke="${c}" stroke-width="2.4"/><rect x="4.5" y="10.5" width="15" height="11" rx="2.5" fill="${c}"/><circle cx="12" cy="15.4" r="1.7" fill="#1b1210"/><path d="M12 16.5v2.4" stroke="#1b1210" stroke-width="1.8" stroke-linecap="round"/></svg>`;
// a spore: the bench's currency, a soft glowing puffball
export const ukSpore = (s = 22) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}"><defs><radialGradient id="uks" cx=".38" cy=".35" r=".7"><stop offset="0" stop-color="#fbffe8"/><stop offset=".45" stop-color="#c8f58a"/><stop offset="1" stop-color="#4a8a3a"/></radialGradient></defs><circle cx="12" cy="12" r="10.5" fill="#8affc1" opacity=".18"/><circle cx="12" cy="12" r="7.5" fill="url(#uks)" stroke="#1b2a12" stroke-width="1.4"/><circle cx="9.5" cy="10" r="1.2" fill="#2f5a22" opacity=".5"/><circle cx="14" cy="13.5" r="1" fill="#2f5a22" opacity=".5"/><circle cx="12" cy="9" r=".8" fill="#2f5a22" opacity=".5"/></svg>`;
// a ring showing progress (0..1) with a number inside
export const ukRing = (frac, num, label, { size = 86, col = '#7fd3ff', top = false } = {}) => {
  const r = size / 2 - 7, C = 2 * Math.PI * r, f = Math.max(0, Math.min(1, frac));
  return `<div class="uk-ring" style="width:${size}px;height:${size}px"><svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}"><circle cx="${size / 2}" cy="${size / 2}" r="${r + 4}" fill="#120a06"/><circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="rgba(255,255,255,.1)" stroke-width="7"/><circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${top ? '#ffcd5a' : col}" stroke-width="7" stroke-linecap="round" stroke-dasharray="${(C * f).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 ${size / 2} ${size / 2})"/></svg><b style="font-size:${Math.round(size * 0.36)}px"><span>${num}<small>${label}</small></span></b></div>`;
};
// a gnome's head and shoulders in a class's colour: hat, face, beard, coat
export const ukGnome = (hex = '#c8392e', size = 64) => `<svg viewBox="0 0 64 64" width="${size}" height="${size}"><defs><linearGradient id="ukg${hex.slice(1)}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>
<path d="M8 64c0-12 10-18 24-18s24 6 24 18z" fill="${hex}" stroke="#1b1210" stroke-width="2.2"/><path d="M8 64c0-12 10-18 24-18s24 6 24 18z" fill="#000" opacity=".25"/>
<path d="M32 2L17 30h30z" fill="${hex}" stroke="#1b1210" stroke-width="2.2" stroke-linejoin="round"/><path d="M32 2L17 30h30z" fill="url(#ukg${hex.slice(1)})"/><path d="M14 30h36" stroke="#1b1210" stroke-width="5" stroke-linecap="round"/><path d="M14 30h36" stroke="#5a3a22" stroke-width="2.6" stroke-linecap="round"/>
<circle cx="32" cy="36" r="9" fill="#f0c49a" stroke="#1b1210" stroke-width="2.2"/><circle cx="32" cy="38" r="3.4" fill="#e89a7a" stroke="#1b1210" stroke-width="1.6"/><circle cx="27.5" cy="34" r="1.4" fill="#1b1210"/><circle cx="36.5" cy="34" r="1.4" fill="#1b1210"/>
<path d="M22 40c-2 10 4 18 10 20 6-2 12-10 10-20-3 4-7 4-10 3-3 1-7 1-10-3z" fill="#f4efe4" stroke="#1b1210" stroke-width="2.2" stroke-linejoin="round"/><path d="M29 44c1 3 5 3 6 0" stroke="#1b1210" stroke-width="1.6" fill="none" stroke-linecap="round"/></svg>`;
