// Mod art (NOTES 118): one hand-drawn illustration per mod, as an SVG string on a 96-unit square. Each sits in a
// glowing specimen jar tinted by its family: handling amber, damage red, crit gold, projectile teal, effects violet,
// healing and the body green, and the elements their own colours. Ink lines, soft gradients, a highlight or two.
const INK = '#1b1210';
export const MOD_HUE = {
  rate: '#ffb347', reload: '#ffb347', mag: '#ffb347',
  dmg: '#ff5a4a', crit: '#ffd24d', critx: '#ffd24d',
  split: '#5fd6ff', bounce: '#5fd6ff', pierce: '#5fd6ff', size: '#5fd6ff', speed: '#5fd6ff',
  range: '#c08bff', dur: '#c08bff', heal: '#7dff8a',
  fire: '#ff7a1a', ice: '#7fd8ff', blood: '#e0303a', shock: '#9a8cff', eldmg: '#ff9ad0',
  vit: '#7dff8a', shield: '#7fc8ff', armor: '#c9b48a', move: '#8affc1', evade: '#b8f0ff',
};
export const MOD_FAMILY = (id) => ({ rate: 'Handling', reload: 'Handling', mag: 'Handling', dmg: 'Damage', crit: 'Damage', critx: 'Damage', split: 'Projectile', bounce: 'Projectile', pierce: 'Projectile', size: 'Projectile', speed: 'Projectile', range: 'Effect', dur: 'Effect', heal: 'Effect', fire: 'Element', ice: 'Element', blood: 'Element', shock: 'Element', eldmg: 'Element', vit: 'Body', shield: 'Body', armor: 'Body', move: 'Body', evade: 'Body' }[id] || 'Mod');

const st = (w = 2.6) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
// a cartridge: brass case and a copper tip, pointing right, its base at (0,0), length L, width W
const round = (L = 30, W = 10, tip = 'url(#mCu)', cas = 'url(#mBr)') => `<path d="M0 ${-W / 2}h${L * 0.58}c${L * 0.28} 0 ${L * 0.42} ${W * 0.3} ${L * 0.42} ${W / 2}s${-L * 0.14} ${W / 2} ${-L * 0.42} ${W / 2}H0z" fill="${tip}" ${st(2.2)}/><path d="M0 ${-W / 2}h${L * 0.58}v${W}H0z" fill="${cas}" ${st(2.2)}/><path d="M${L * 0.1} ${-W / 2 + 1.6}h${L * 0.4}" stroke="#fff6c8" stroke-width="1.6" stroke-linecap="round" opacity=".7"/>`;
const at = (x, y, r = 0, s = 1) => `transform="translate(${x} ${y}) rotate(${r}) scale(${s})"`;
const gnome = (fill = '#3a2a22') => `<path d="M0-30l-9 21h18z" fill="#c8392e" ${st(2.2)}/><circle cy="-5" r="7" fill="#f0c49a" ${st(2.2)}/><path d="M-7-2c-2 9 2 16 7 18 5-2 9-9 7-18-4 3-10 3-14 0z" fill="#f2ece0" ${st(2.2)}/><path d="M-10 14c0-8 4-11 10-11s10 3 10 11v10h-20z" fill="${fill}" ${st(2.2)}/>`;

const ART = {
  // ---------------------------------------------------------------- handling
  rate: () => `<g ${at(48, 50)}><path d="M-34-6a35 35 0 0 1 22-26M34 6a35 35 0 0 1-22 26M-26 22a35 35 0 0 1-8-14M26-22a35 35 0 0 1 8 14" fill="none" stroke="#ffe0a0" stroke-width="3.5" stroke-linecap="round" opacity=".9"/>
    <circle r="25" fill="url(#mSteel)" ${st()}/>${[0, 60, 120, 180, 240, 300].map((a) => `<circle cx="${(15 * Math.cos(a * Math.PI / 180)).toFixed(1)}" cy="${(15 * Math.sin(a * Math.PI / 180)).toFixed(1)}" r="6.2" fill="#2a1d16" ${st(2)}/><circle cx="${(15 * Math.cos(a * Math.PI / 180) - 1.5).toFixed(1)}" cy="${(15 * Math.sin(a * Math.PI / 180) - 1.5).toFixed(1)}" r="3.4" fill="url(#mBr)"/>`).join('')}
    <circle r="5" fill="#8a7a6a" ${st(2)}/><path d="M-17-14a22 22 0 0 1 12-7" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".55"/></g>`,
  reload: () => `<g ${at(48, 49)}><path d="M-28 10a30 30 0 0 1 46-34" fill="none" stroke="#ffe0a0" stroke-width="5" stroke-linecap="round"/><path d="M14-34l10 9-13 4z" fill="#ffe0a0" ${st(2)}/>
    <path d="M28-10a30 30 0 0 1-46 34" fill="none" stroke="#ffe0a0" stroke-width="5" stroke-linecap="round"/><path d="M-14 34l-10-9 13-4z" fill="#ffe0a0" ${st(2)}/>
    <g transform="rotate(-14)"><path d="M-11-22h20l4 42h-22z" fill="url(#mSteel)" ${st()}/><path d="M-9-22h16v-6h-16z" fill="url(#mBr)" ${st(2)}/><path d="M-6-27h10" stroke="#fff6c8" stroke-width="1.6" stroke-linecap="round"/><path d="M-7-12h15M-6-2h15M-5 8h15" stroke="${INK}" stroke-width="1.6" opacity=".5"/></g></g>`,
  mag: () => `<g ${at(48, 50, -8)}><path d="M-13-36h24l3 36h-28z" fill="url(#mSteel)" ${st()}/><path d="M-12 0h28l4 34h-30z" fill="#e8a33a" ${st()}/><path d="M-10 12h28M-9 22h28" stroke="${INK}" stroke-width="1.8" opacity=".45"/>
    ${[-30, -35, -40].map((y, i) => `<g ${at(-12 + i * 1.5, y, 0, 0.8)}>${round(28, 9)}</g>`).join('')}<path d="M-9-30v26" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".45"/>
    <path d="M20-6l10-2M22 4l10 0M21 14l9 3" stroke="#ffe0a0" stroke-width="3" stroke-linecap="round"/></g>`,
  // ---------------------------------------------------------------- damage
  dmg: () => `<g ${at(50, 50)}><path d="M14-26l6 12 13-5-6 12 12 7-14 3 2 14-11-8-8 11-2-14-14 2 9-11-11-8 14-2-3-14z" fill="#ffcf5a" ${st(2.2)}/><path d="M12-10l3 6 6-2-3 6 5 3-6 1 1 6-5-3-4 5-1-6-6 1 4-5-5-4 6-1-1-6z" fill="#fff3c4"/>
    <g ${at(-36, 4, -18)}><path d="M0-11h22c14 0 24 5 24 11s-10 11-24 11H0z" fill="url(#mSteel)" ${st()}/><path d="M0-11h22v22H0z" fill="#9a4a3a" ${st()}/><path d="M4-7h16" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".5"/></g>
    <path d="M-40 22l-8 4M-36 30l-7 7M-28 34l-3 9" stroke="#ffb09a" stroke-width="3" stroke-linecap="round"/></g>`,
  crit: () => `<g ${at(48, 48)}><path d="M-38 0c12-18 25-24 38-24s26 6 38 24c-12 18-25 24-38 24S-26 18-38 0z" fill="#f6eedd" ${st()}/><circle r="16" fill="url(#mGold)" ${st()}/><circle r="7" fill="${INK}"/><circle cx="-5" cy="-6" r="3.4" fill="#fff"/>
    <path d="M0-40v14M0 26v14M-46 0h10M36 0h10" stroke="#ff4a3a" stroke-width="3.6" stroke-linecap="round"/><circle r="22" fill="none" stroke="#ff4a3a" stroke-width="2.6" stroke-dasharray="6 5"/></g>`,
  critx: () => `<g ${at(48, 50)}><path d="M0-34l10 22 24 2-18 16 6 24-22-12-22 12 6-24-18-16 24-2z" fill="url(#mGold)" ${st()}/><path d="M0-34l-3 20 8 9-7 10 4 15" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/><path d="M5-5l14 4M-7 5l-13 6" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
    <path d="M-30-30l6 6M30-30l-6 6M-38 2h8M38 2h-8" stroke="#fff3c4" stroke-width="3.2" stroke-linecap="round"/><text x="22" y="40" font-family="Fraunces,Georgia,serif" font-weight="900" font-size="20" fill="#fff3c4" stroke="${INK}" stroke-width="1.6" paint-order="stroke">x2</text></g>`,
  // ---------------------------------------------------------------- projectiles
  split: () => `<g ${at(14, 50)}><g ${at(0, 0)}>${round(26, 10)}</g><path d="M30 0c10 0 14-6 20-16M30 0h22M30 0c10 0 14 6 20 16" fill="none" stroke="#bff0ff" stroke-width="3" stroke-dasharray="4 4" stroke-linecap="round"/>
    <g ${at(52, -22, -28, 0.8)}>${round(26, 10)}</g><g ${at(54, 0, 0, 0.8)}>${round(26, 10)}</g><g ${at(52, 22, 28, 0.8)}>${round(26, 10)}</g><circle cx="30" r="4" fill="#fff" ${st(1.6)}/></g>`,
  bounce: () => `<g><path d="M70 14h12v68H70z" fill="url(#mSteel)" ${st()}/><circle cx="76" cy="22" r="2" fill="${INK}"/><circle cx="76" cy="74" r="2" fill="${INK}"/>
    <path d="M10 70L68 40 22 18" fill="none" stroke="#bff0ff" stroke-width="3" stroke-dasharray="5 5" stroke-linecap="round"/><path d="M62 34l8 6-9 5M66 30l-2-6M66 50l-1 7" stroke="#fff3c4" stroke-width="2.8" stroke-linecap="round"/>
    <g ${at(30, 30, 206, 0.85)}>${round(26, 10)}</g></g>`,
  pierce: () => `<g>${[24, 44, 64].map((x) => `<path d="M${x - 5} 18h10v60h-10z" fill="#c58a4e" ${st()}/><path d="M${x - 3} 24v48" stroke="#8a5a2e" stroke-width="1.4"/><circle cx="${x}" cy="48" r="4.6" fill="${INK}"/>`).join('')}
    <path d="M6 48h80" stroke="#bff0ff" stroke-width="3" stroke-dasharray="5 4" stroke-linecap="round"/><g ${at(70, 48)}>${round(24, 9)}</g><path d="M30 40l-6-5M50 56l-5 6M48 40l4-6" stroke="#f0d0a0" stroke-width="2.4" stroke-linecap="round"/></g>`,
  size: () => `<g><circle cx="26" cy="58" r="9" fill="url(#mSteel)" ${st()}/><circle cx="62" cy="44" r="24" fill="url(#mSteel)" ${st()}/><path d="M50 30a16 16 0 0 1 12-6" stroke="#fff" stroke-width="3" stroke-linecap="round" fill="none" opacity=".6"/><path d="M22 54a5 5 0 0 1 4-3" stroke="#fff" stroke-width="2" stroke-linecap="round" fill="none" opacity=".6"/>
    <path d="M30 76c10 6 26 6 38-2" fill="none" stroke="#bff0ff" stroke-width="3.4" stroke-linecap="round"/><path d="M70 66l0 10-10 1" fill="none" stroke="#bff0ff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></g>`,
  speed: () => `<g><path d="M6 36h30M10 48h34M4 60h28M16 72h20M14 26h18" stroke="#bff0ff" stroke-width="3.6" stroke-linecap="round"/><g ${at(46, 48, 0, 1.25)}>${round(30, 12)}</g><path d="M38 34c-6 8-6 20 0 28" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round" opacity=".7"/></g>`,
  // ---------------------------------------------------------------- effects
  range: () => `<g ${at(48, 50)}><circle r="38" fill="none" stroke="#dcc0ff" stroke-width="2.6" stroke-dasharray="3 6" stroke-linecap="round"/><circle r="27" fill="none" stroke="#dcc0ff" stroke-width="3.4" opacity=".85"/><circle r="15" fill="#ffd27a" ${st()}/><path d="M0-15l4 8 9-1-6 7 4 8-8-4-7 6 1-9-8-4 9-2z" fill="#fff3c4"/>
    <path d="M30-30l8-8M-30 30l-8 8M30 30l8 8M-30-30l-8-8" stroke="#dcc0ff" stroke-width="3.4" stroke-linecap="round"/><path d="M38-38h-7M38-38v7M-38 38h7M-38 38v-7M38 38h-7M38 38v-7M-38-38h7M-38-38v7" stroke="#dcc0ff" stroke-width="3.4" stroke-linecap="round"/></g>`,
  dur: () => `<g ${at(48, 49)}><path d="M-20-36h40M-20 36h40" stroke="#8a5a2e" stroke-width="7" stroke-linecap="round"/><path d="M-20-36h40M-20 36h40" ${st(2)} fill="none"/>
    <path d="M-16-32c0 16 14 22 14 32s-14 16-14 32h32c0-16-14-22-14-32s14-16 14-32z" fill="#e9f4ff" fill-opacity=".55" ${st()}/><path d="M-11-26h22c-2 8-9 12-11 16-2-4-9-8-11-16z" fill="#c08bff"/><path d="M-12 30c2-8 9-12 12-18 3 6 10 10 12 18z" fill="#c08bff"/>
    <circle cx="0" cy="2" r="1.8" fill="#fff"/><circle cx="0" cy="9" r="1.5" fill="#fff"/><path d="M-12-28c-1 10 6 16 8 22" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round" opacity=".7"/></g>`,
  heal: () => `<g ${at(48, 52)}><path d="M0 30C-30 10-36-6-30-18c6-10 20-10 30 2 10-12 24-12 30-2 6 12 0 28-30 48z" fill="#ff6a6a" ${st()}/><path d="M-22-14c4-6 10-6 14-2" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".6"/>
    <path d="M-6-2h12M0-8v12" stroke="#fff" stroke-width="5" stroke-linecap="round"/><path d="M8-18c4-14 14-20 24-18-2 10-10 16-22 18z" fill="#7dff8a" ${st(2.2)}/><path d="M10-18c6-6 12-10 18-12" stroke="${INK}" stroke-width="1.6" fill="none"/></g>`,
  // ---------------------------------------------------------------- elements
  fire: () => `<g ${at(48, 54)}><path d="M0 34c-20 0-30-12-30-26 0-16 12-24 14-40 8 8 10 16 8 24 6-4 8-12 8-20 14 10 30 24 30 38 0 14-10 24-30 24z" fill="#ff7a1a" ${st()}/><path d="M0 34c-12 0-18-8-18-16 0-10 8-14 10-24 6 6 6 12 4 18 6-2 10-8 10-14 8 8 14 14 14 22 0 8-8 14-20 14z" fill="#ffc23a"/><path d="M1 34c-6 0-9-4-9-8 0-6 5-8 7-13 4 4 6 8 6 12 2-1 4-3 4-6 3 3 3 6 3 8 0 4-5 7-11 7z" fill="#fff3c4"/></g>`,
  ice: () => `<g ${at(48, 48)}>${[0, 60, 120].map((r) => `<g transform="rotate(${r})"><path d="M0-38V38" stroke="${INK}" stroke-width="8" stroke-linecap="round"/><path d="M0-38V38" stroke="#bff0ff" stroke-width="4" stroke-linecap="round"/><path d="M-9-30L0-22 9-30M-9 30L0 22 9 30M-7-16L0-10 7-16M-7 16L0 10 7 16" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><path d="M-9-30L0-22 9-30M-9 30L0 22 9 30M-7-16L0-10 7-16M-7 16L0 10 7 16" fill="none" stroke="#e8fbff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></g>`).join('')}<path d="M0-10l9 5v10l-9 5-9-5V-5z" fill="#7fd8ff" ${st(2.2)}/></g>`,
  blood: () => `<g ${at(48, 50)}><path d="M0-38c10 16 26 30 26 46a26 26 0 0 1-52 0c0-16 16-30 26-46z" fill="#e0303a" ${st()}/><path d="M-14 8c0-10 6-18 12-26" stroke="#ffb0b0" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M-18 24l6-4 4 6 6-5 4 6 6-5 4 5 6-4" fill="none" stroke="#7a0e16" stroke-width="2.6" stroke-linejoin="round"/>
    <path d="M30-30l4-4M36-20l6-2M-34-26l-5-4" stroke="#ff6a74" stroke-width="3.4" stroke-linecap="round"/></g>`,
  shock: () => `<g ${at(48, 48)}><path d="M-30 30c-10-10 4-14-6-24s4-14-6-24" fill="none" stroke="#cfc6ff" stroke-width="2.6" stroke-linecap="round" opacity=".8"/><path d="M30-30c10 10-4 14 6 24s-4 14 6 24" fill="none" stroke="#cfc6ff" stroke-width="2.6" stroke-linecap="round" opacity=".8"/>
    <path d="M8-40L-18 6h16l-8 34L26-8H10l10-32z" fill="#ffe14a" ${st()}/><path d="M6-34l-14 28" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".8"/></g>`,
  eldmg: () => `<g ${at(48, 48)}><circle r="34" fill="#2a1d24" ${st()}/><path d="M0 0V-34A34 34 0 0 1 34 0z" fill="#ff7a1a"/><path d="M0 0H34A34 34 0 0 1 0 34z" fill="#7fd8ff"/><path d="M0 0V34A34 34 0 0 1-34 0z" fill="#e0303a"/><path d="M0 0H-34A34 34 0 0 1 0-34z" fill="#9a8cff"/>
    <circle r="34" fill="none" ${st()}/><path d="M0-34V34M-34 0H34" ${st(2.4)}/><circle r="12" fill="#fff3c4" ${st()}/><path d="M-5 0h10M0-5v10" stroke="${INK}" stroke-width="3" stroke-linecap="round"/><path d="M-24-20a30 30 0 0 1 14-10" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".55"/></g>`,
  // ---------------------------------------------------------------- the body
  vit: () => `<g ${at(48, 50)}><path d="M-8 6h16l3 30h-22z" fill="#f2ece0" ${st()}/><path d="M0 12C-34-4-40-20-32-30c8-10 22-8 32 4 10-12 24-14 32-4 8 10 2 26-32 42z" fill="#e0303a" ${st()}/>
    <circle cx="-16" cy="-16" r="4" fill="#fff"/><circle cx="14" cy="-20" r="3" fill="#fff"/><circle cx="2" cy="-6" r="3.4" fill="#fff"/><circle cx="20" cy="-6" r="2.4" fill="#fff"/><path d="M-26-24c3-5 8-6 12-4" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".55"/></g>`,
  shield: () => `<g ${at(48, 54)}><path d="M-38 24a38 38 0 0 1 76 0z" fill="#7fc8ff" fill-opacity=".35" ${st()}/>${[[-22, 6], [0, -2], [22, 6], [-11, -18], [11, -18], [-30, 20], [30, 20]].map(([x, y]) => `<path d="M${x} ${y - 7}l6 3.5v7l-6 3.5-6-3.5v-7z" fill="none" stroke="#dff2ff" stroke-width="1.8" opacity=".85"/>`).join('')}
    <g ${at(0, 22, 0, 0.62)}>${gnome('#3a6aa8')}</g><path d="M-42 24h84" ${st(3)}/><path d="M-26-10a34 34 0 0 1 16-14" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".7"/></g>`,
  armor: () => `<g ${at(48, 50)}><path d="M-30-30l16-6c4 6 10 8 14 8s10-2 14-8l16 6-4 22 8 6-6 34H-26l-6-34 8-6z" fill="url(#mSteel)" ${st()}/><path d="M0-28V38" stroke="${INK}" stroke-width="2"/><path d="M-22 0c8 4 36 4 44 0M-20 14c8 4 32 4 40 0" fill="none" stroke="${INK}" stroke-width="1.8" opacity=".6"/>
    ${[[-22, -22], [22, -22], [-20, 30], [20, 30], [-8, 6], [8, 6]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.6" fill="url(#mBr)" ${st(1.4)}/>`).join('')}<path d="M-24-24l-2 16" stroke="#fff" stroke-width="2.6" stroke-linecap="round" opacity=".6"/></g>`,
  move: () => `<g ${at(46, 52)}><path d="M-22-30h18v32c8 2 22 4 28 10 4 4 2 10-4 10h-44z" fill="#8a5a2e" ${st()}/><path d="M-22 14h46" ${st(2)}/><path d="M-24 18h48" stroke="#4a2e1a" stroke-width="5" stroke-linecap="round"/>
    <path d="M-4-22c10-14 26-18 40-14-6 4-8 8-8 8 6 0 10 2 12 4-8 2-12 4-14 8 4 2 6 4 6 6-12 2-24-2-36-6z" fill="#f2ece0" ${st(2.2)}/><path d="M4-20c8-6 16-8 24-8M2-14c8-2 16-2 22 0" stroke="${INK}" stroke-width="1.6" fill="none"/>
    <path d="M-40-8h10M-42 4h12M-38 16h6" stroke="#bfffe0" stroke-width="3.2" stroke-linecap="round"/></g>`,
  evade: () => `<g ${at(58, 56, 0, 1.22)}><g ${at(-26, 0)} opacity=".28">${gnome('#b8f0ff')}</g><g ${at(-13, 0)} opacity=".5">${gnome('#b8f0ff')}</g><g>${gnome('#3a6a5a')}</g>
    <path d="M-44-24h30" stroke="#ff6a5a" stroke-width="3" stroke-dasharray="4 4" stroke-linecap="round"/><path d="M-12-30l8 6-8 6" fill="none" stroke="#ff6a5a" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="M22-24h12" stroke="#ff6a5a" stroke-width="3" stroke-linecap="round" opacity=".6"/></g>`,
};

const DEFS = `<defs><linearGradient id="mBr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe28a"/><stop offset=".55" stop-color="#d49a2e"/><stop offset="1" stop-color="#8a5a18"/></linearGradient>
<linearGradient id="mCu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffb08a"/><stop offset=".6" stop-color="#c0603a"/><stop offset="1" stop-color="#7a3018"/></linearGradient>
<linearGradient id="mSteel" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e6e2da"/><stop offset=".5" stop-color="#9a9488"/><stop offset="1" stop-color="#5a544c"/></linearGradient>
<radialGradient id="mGold" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#fff3c4"/><stop offset=".5" stop-color="#ffcd3a"/><stop offset="1" stop-color="#b8780e"/></radialGradient></defs>`;

// the art alone (for slots and cards), or with its glowing jar backdrop: glow=true
export function modArt(id, { glow = true } = {}) {
  const hue = MOD_HUE[id] || '#8affc1', f = ART[id];
  const bg = glow ? `<radialGradient id="g_${id}" cx=".5" cy=".55" r=".55"><stop offset="0" stop-color="${hue}" stop-opacity=".55"/><stop offset=".6" stop-color="${hue}" stop-opacity=".14"/><stop offset="1" stop-color="${hue}" stop-opacity="0"/></radialGradient><circle cx="48" cy="50" r="46" fill="url(#g_${id})"/>` : '';
  return `<svg class="modart" viewBox="0 0 96 96" xmlns="http://www.w3.org/2000/svg">${DEFS}${bg}${f ? f() : ''}</svg>`;
}
