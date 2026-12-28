// (NOTES 467) Signs in place of words over a fight: what a hit did, or what has come over something, as one small picture beside the number or
// on its own. hud.floater asks symOf() about every word it is handed; a word that is not known here is not put up at all.
const TAU = Math.PI * 2, INK = '#24170e';
const poly = (g, P) => { g.beginPath(); P.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); };
const star = (n, a, b, turn = -Math.PI / 2) => Array.from({ length: n * 2 }, (_, i) => { const q = turn + i * Math.PI / n, r = i % 2 ? b : a; return [Math.cos(q) * r, Math.sin(q) * r]; });
const shield = (g) => { g.beginPath(); g.moveTo(0, -1); g.quadraticCurveTo(0.45, -0.7, 0.86, -0.72); g.quadraticCurveTo(0.95, 0.35, 0, 1.02); g.quadraticCurveTo(-0.95, 0.35, -0.86, -0.72); g.quadraticCurveTo(-0.45, -0.7, 0, -1); g.closePath(); };
// each: g is moved so that the sign is one unit from its middle to its rim. f: its colour. Filled ones get the ink round them
const DRAW = {
  crit: (g) => { const P = []; for (let i = 0; i < 16; i++) { const a = -Math.PI / 2 + i * Math.PI / 8, r = i % 2 ? 0.34 : i % 4 ? 0.62 : 1.12; P.push([Math.cos(a) * r, Math.sin(a) * r]); } poly(g, P); },
  shield, block: shield,
  star: (g) => poly(g, star(5, 1.05, 0.46)),
  bolt: (g) => poly(g, [[0.28, -1.05], [-0.62, 0.16], [-0.06, 0.16], [-0.3, 1.05], [0.66, -0.24], [0.1, -0.24]]),
  heart: (g) => { g.beginPath(); g.moveTo(0, 0.95); g.bezierCurveTo(-1.5, -0.1, -0.75, -1.15, 0, -0.42); g.bezierCurveTo(0.75, -1.15, 1.5, -0.1, 0, 0.95); g.closePath(); },
  flame: (g) => { g.beginPath(); g.moveTo(0.06, -1.1); g.bezierCurveTo(0.12, -0.5, 0.86, -0.2, 0.74, 0.42); g.bezierCurveTo(0.64, 0.98, -0.64, 1.1, -0.74, 0.36); g.bezierCurveTo(-0.78, -0.02, -0.44, -0.16, -0.36, -0.5); g.bezierCurveTo(-0.14, -0.34, 0.02, -0.6, 0.06, -1.1); g.closePath(); },
  drop: (g) => { g.beginPath(); g.moveTo(0, -1.12); g.bezierCurveTo(0.2, -0.5, 0.78, -0.1, 0.78, 0.36); g.bezierCurveTo(0.78, 0.82, 0.42, 1.06, 0, 1.06); g.bezierCurveTo(-0.42, 1.06, -0.78, 0.82, -0.78, 0.36); g.bezierCurveTo(-0.78, -0.1, -0.2, -0.5, 0, -1.12); g.closePath(); },
  venom: (g) => DRAW.drop(g),
  weak: (g) => shield(g),
  ammo: (g) => { g.beginPath(); g.moveTo(-0.42, 0.95); g.lineTo(-0.42, -0.2); g.quadraticCurveTo(-0.4, -0.85, 0, -1.05); g.quadraticCurveTo(0.4, -0.85, 0.42, -0.2); g.lineTo(0.42, 0.95); g.closePath(); },
  skull: (g) => { g.beginPath(); g.arc(0, -0.16, 0.86, Math.PI * 0.8, Math.PI * 2.2); g.lineTo(0.42, 0.5); g.lineTo(0.42, 0.94); g.lineTo(-0.42, 0.94); g.lineTo(-0.42, 0.5); g.closePath(); },
};
const LINE = {
  stun: (g) => { g.beginPath(); for (let i = 0; i <= 44; i++) { const a = i / 44 * TAU * 1.9, r = 0.14 + 0.86 * i / 44; i ? g.lineTo(Math.cos(a) * r, Math.sin(a) * r) : g.moveTo(Math.cos(a) * r, Math.sin(a) * r); } },
  snow: (g) => { g.beginPath(); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 - Math.PI / 2, c = Math.cos(a), s = Math.sin(a); g.moveTo(0, 0); g.lineTo(c, s); for (const e of [-1, 1]) { const b = a + e * 0.62; g.moveTo(c * 0.56, s * 0.56); g.lineTo(c * 0.56 + Math.cos(b) * 0.38, s * 0.56 + Math.sin(b) * 0.38); } } },
  link: (g) => { g.beginPath(); for (const e of [-1, 1]) { g.moveTo(e * 0.42 + 0.5, 0); g.ellipse(e * 0.42, 0, 0.56, 0.42, 0, 0, TAU); } },
};
export function sym(g, kind, x, y, r, color = '#ffd23c', a = 1) {
  const F = DRAW[kind], L = LINE[kind]; if (!F && !L) return; g.save(); g.globalAlpha = a; g.translate(x, y); g.scale(r, r); g.lineJoin = g.lineCap = 'round';
  if (F) { F(g); g.lineWidth = 0.42; g.strokeStyle = INK; g.stroke(); g.fillStyle = color; g.fill(); if (kind === 'shield') { g.beginPath(); g.moveTo(-0.5, -0.12); g.lineTo(0.5, -0.12); g.lineWidth = 0.2; g.strokeStyle = 'rgba(36,23,14,0.7)'; g.stroke(); } if (kind === 'drop') { g.beginPath(); g.arc(-0.26, 0.42, 0.28, 2.2, 3.9); g.lineWidth = 0.16; g.strokeStyle = 'rgba(255,255,255,0.75)'; g.stroke(); } if (kind === 'venom') { g.fillStyle = INK; for (const e of [-1, 1]) { g.beginPath(); g.ellipse(e * 0.29, 0.22, 0.17, 0.21, 0, 0, TAU); g.fill(); } for (const e of [-1, 0, 1]) { g.beginPath(); g.ellipse(e * 0.2, 0.68, 0.065, 0.15, 0, 0, TAU); g.fill(); } } if (kind === 'weak') { g.beginPath(); g.moveTo(0.08, -0.9); g.lineTo(-0.2, -0.3); g.lineTo(0.18, 0.02); g.lineTo(-0.1, 0.6); g.lineWidth = 0.2; g.strokeStyle = INK; g.stroke(); } if (kind === 'skull') { g.fillStyle = INK; for (const e of [-1, 1]) { g.beginPath(); g.arc(e * 0.36, -0.1, 0.22, 0, TAU); g.fill(); } } if (kind === 'ammo') { g.beginPath(); g.moveTo(-0.42, 0.3); g.lineTo(0.42, 0.3); g.lineWidth = 0.14; g.strokeStyle = 'rgba(36,23,14,0.7)'; g.stroke(); } }
  else { L(g); g.lineWidth = 0.56; g.strokeStyle = INK; g.stroke(); L(g); g.lineWidth = 0.26; g.strokeStyle = color; g.stroke(); }
  g.restore();
}
// the words there are, and the sign each has become. line: a boss's word that tells you what to do about what it has begun: it stands under
// its bar. '' : not put up (you see it or hear it happen)
const OF = {
  crit: ['THE HEART', 'THE THROAT', 'HIS HEART', 'WEAK POINT', 'HOLLOW POINT', 'GOLDEN ROUND', 'GOLD ROUND', 'SIX GOLD ROUNDS', 'GOLD BULLET', '6 GOLD BULLETS', 'CRIT READY', 'DOUBLE CRIT', 'TRUE LINE', 'LONG SHOT', 'CLEAN KILL', 'DASH STRIKE', 'PARRY', 'DEATH FROM ABOVE', 'SIXTH CHAMBER', 'EAGLE EYE', 'PAYBACK', 'STRIKE', 'CRACK', 'HEADS'],
  shield: ['ARMORED', 'THICK HIDE', 'THICK MOSS', 'BRACED', 'ARMOURED  -  MAKE IT MISS A CHARGE', 'IMMUNE', 'WARDED', 'SHE IS DOWN'],
  block: ['BLOCKED', 'REFLECTED', 'ABSORBED', 'DEFLECTED', 'DODGED', 'EVADED', 'LAST STAND', 'BARRED'],
  skull: ['EXECUTED', 'CULLED'], stun: ['STUNNED', 'DAZED', 'MUGGED'], snow: ['FROZEN', 'FROSTBITTEN'], heart: ['SECOND WIND'], bolt: ['OVERCHARGED', 'SWARMED'],
  flame: ['SCALDED', 'BARREL HOT', 'STRIKE A MATCH', 'IGNITE', 'FULL STEAM', 'FULL POWER', 'VENT', 'HOT CATCH'], link: ['TIED', 'PINNED', 'HOOKED', 'HOOK'], ammo: ['RELOADED', 'TAPED MAG', 'LAST ROUND', 'BOLT BACK', 'RICOCHET', 'LAND TO FIRE AGAIN', 'TOPPED OFF'],
  star: ['JACKPOT', 'MULTIBALL', 'GRAND FINALE', 'FINALE', 'ABRACADABRA', '52 PICKUP', 'DING!', 'GOT ONE', 'SNOWBALL', 'WANTED', 'WEAK', 'WEAKENED', 'GOLD', 'SLAM'],
  line: ['SHOOT THE PODS', 'FIND THE GAP', 'GET TO THE LIGHT', 'SHOOT THE KNOTS', 'THE WATER PULLS', 'IT IS WATCHING'],
  '': ['DODGE', 'ROARS', 'EGGS', 'MENDING', 'STUCK FAST', 'CHOKED', 'CUT LOOSE', 'HE IS GRAFTED TO THE FLOOR', 'BRAMBLES', 'RIFTS', 'MARKED', 'OUT OF THE GROUND', 'STARVED', 'FED', 'THE GATE SPLITS', 'THE GATE IS GONE', 'A PLATE CRACKS OFF', 'THE LAST PLATE IS GONE', 'COOLING  -  HIT IT NOW', 'IN STEP', 'PERFECT BURST', 'BITTEN'],
};
const KNOWN = new Map(); for (const [k, L] of Object.entries(OF)) for (const w of L) KNOWN.set(w, k);
// { kind, num } for a word (num: the figure it carries, if any), or null when nothing is to be put up
export function symOf(text) {
  const t = String(text).trim(); let k = KNOWN.get(t); if (k !== undefined) return k ? { kind: k, num: '' } : null;
  const m = t.match(/^([A-Z][A-Z !']*[A-Z!])\s*(?:-\s*)?((?:[x+]?\s?\$?[\d.,]+%?).*)?$/); if (!m) return null; k = KNOWN.get(m[1].trim()); if (k === undefined) k = [...KNOWN.keys()].find((w) => m[1].startsWith(w)) !== undefined ? KNOWN.get([...KNOWN.keys()].find((w) => m[1].startsWith(w))) : undefined;
  return k ? { kind: k, num: (m[2] || '').replace(/\s+[A-Z ]+$/, '').trim() } : null;
}
export const words = () => [...KNOWN.keys()];
