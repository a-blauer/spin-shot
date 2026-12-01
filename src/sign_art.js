// Thimblewick's shop signs (NOTES 140): each station has a sign of its own, painted at twice the old resolution.
// Not one plank style for all: a parchment scroll for the Hall of Records, a gilt frame on velvet for the Jeweler, a
// striped awning board for the clothes shop, a stencilled shield for the Training Yard, a candlelit board for the
// Lectern, a mirror oval for the Dressing Porch and a carved arch for the village's own name. Lettering is set with
// care: arched where the board arches, inline gilt, tracked small capitals for the lines under the names.
const SERIF = '"Fraunces", Georgia, serif', ROUND = '"Nunito", Arial, sans-serif', BOLD = '"Big Shoulders Display", Impact, sans-serif';

// ---- lettering
// a word with depth: a dark cast shadow, a thick outline, a gradient fill, and (inline) a thin light line inside the letters
function word(g, text, x, y, px, o = {}) {
  const { font = `900 ${px}px ${SERIF}`, fill = ['#fff3d0', '#e8b84a'], stroke = '#2a1608', sw = 0.14, shadow = 'rgba(0,0,0,0.5)', depth = 0.06, inline = null, maxW = 99999, track = 0, align = 'center' } = o;
  g.save(); g.font = font; g.textAlign = align; g.textBaseline = 'alphabetic'; if ('letterSpacing' in g) g.letterSpacing = track + 'px';
  const w = g.measureText(text).width, k = w > maxW ? maxW / w : 1; g.translate(x, y); g.scale(k, 1);
  for (let i = 1; i <= 4; i++) { g.fillStyle = shadow; g.fillText(text, px * depth * i * 0.25, px * depth * i * 0.5); }   // the cast, in steps, so the letters stand off the board
  if (stroke) { g.lineJoin = 'round'; g.lineWidth = px * sw; g.strokeStyle = stroke; g.strokeText(text, 0, 0); }
  const gr = g.createLinearGradient(0, -px * 0.78, 0, px * 0.06); fill.forEach((c, i) => gr.addColorStop(fill.length < 2 ? 0 : i / (fill.length - 1), c)); g.fillStyle = gr; g.fillText(text, 0, 0);
  if (inline) { g.lineWidth = Math.max(1.5, px * 0.025); g.strokeStyle = inline; g.globalAlpha = 0.75; g.save(); g.translate(-px * 0.012, -px * 0.02); g.strokeText(text, 0, 0); g.restore(); g.globalAlpha = 1; }
  g.restore(); if ('letterSpacing' in g) g.letterSpacing = '0px';
  return w * k;
}
// letters set on an arc (centre cx, cy; radius R; bend up when R > 0), each with the same treatment as word()
function arcWord(g, text, cx, cy, R, px, o = {}) {
  const font = o.font || `900 ${px}px ${SERIF}`; g.save(); g.font = font;
  const track = o.track || 0, ws = [...text].map((ch) => g.measureText(ch).width + track), total = ws.reduce((a, b) => a + b, 0) - track;
  const k = o.maxW && total > o.maxW ? o.maxW / total : 1; g.restore();
  let a = -total * k / 2 / R;
  [...text].forEach((ch, i) => {
    const w = ws[i] * k, mid = a + (w - track * k) / 2 / R;
    const x = cx + Math.sin(mid) * R, y = cy - Math.cos(mid) * R;
    g.save(); g.translate(x, y); g.rotate(mid); g.scale(k, 1); word(g, ch, 0, 0, px, { ...o, track: 0, maxW: 99999 }); g.restore();
    a += w / R;
  });
}
const caps = (g, text, x, y, px, col, track = 10, font = `800 ${px}px ${ROUND}`) => { g.save(); g.font = font; g.textAlign = 'center'; if ('letterSpacing' in g) g.letterSpacing = track + 'px'; g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillText(text.toUpperCase(), x + 2, y + 3); g.fillStyle = col; g.fillText(text.toUpperCase(), x, y); g.restore(); if ('letterSpacing' in g) g.letterSpacing = '0px'; };

// ---- materials
function wood(g, path, x, y, w, h, base = ['#b07a42', '#8a5a2e', '#6a4020'], seed = 1) {
  g.save(); path(); g.clip();
  const gr = g.createLinearGradient(0, y, 0, y + h); base.forEach((c, i) => gr.addColorStop(i / (base.length - 1), c)); g.fillStyle = gr; g.fillRect(x, y, w, h);
  g.globalAlpha = 0.18; g.strokeStyle = '#2a1608'; g.lineWidth = 3;
  for (let i = 0; i < h / 9; i++) { const yy = y + i * 9 + Math.sin(i * 1.3 + seed) * 3; g.beginPath(); g.moveTo(x, yy); for (let k = 0; k <= 16; k++) g.lineTo(x + (w * k) / 16, yy + Math.sin(k * 0.8 + i * 0.5 + seed) * 3); g.stroke(); }
  g.globalAlpha = 0.25; for (let i = 0; i < 6; i++) { const cx = x + w * ((i * 0.37 + seed * 0.11) % 1), cy = y + h * ((i * 0.61 + 0.2) % 1); g.beginPath(); g.ellipse(cx, cy, 26, 10, 0.1, 0, Math.PI * 2); g.stroke(); g.beginPath(); g.ellipse(cx, cy, 14, 5, 0.1, 0, Math.PI * 2); g.stroke(); }
  // light from above, worn edges
  g.globalAlpha = 1; const sh = g.createLinearGradient(0, y, 0, y + h); sh.addColorStop(0, 'rgba(255,240,210,0.18)'); sh.addColorStop(0.4, 'rgba(255,240,210,0)'); sh.addColorStop(1, 'rgba(0,0,0,0.25)'); g.fillStyle = sh; g.fillRect(x, y, w, h);
  g.restore();
}
function edge(g, path, lw, col) { g.save(); path(); g.lineWidth = lw; g.strokeStyle = col; g.lineJoin = 'round'; g.stroke(); g.restore(); }
function gold(g, x0, y0, x1, y1) { const gr = g.createLinearGradient(x0, y0, x1, y1); gr.addColorStop(0, '#fff2b0'); gr.addColorStop(0.3, '#e8b84a'); gr.addColorStop(0.55, '#9a6a1c'); gr.addColorStop(0.8, '#f2cf6a'); gr.addColorStop(1, '#8a5a14'); return gr; }
const bolt = (g, x, y, r = 9) => { const gr = g.createRadialGradient(x - r * 0.3, y - r * 0.3, 1, x, y, r); gr.addColorStop(0, '#fff0c0'); gr.addColorStop(0.5, '#a08040'); gr.addColorStop(1, '#3a2a10'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); };
function leafSprig(g, x, y, s, rot, col = ['#5c8e3a', '#86b84a']) {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
  g.strokeStyle = '#3a5a22'; g.lineWidth = 4; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(40, -10, 90, 0); g.stroke();
  for (let i = 0; i < 6; i++) { const t = 12 + i * 14, sd = i % 2 ? 1 : -1; g.save(); g.translate(t, -2 + i * 0.3); g.rotate(sd * 0.7 - 0.2); g.fillStyle = col[i % 2]; g.beginPath(); g.ellipse(10, 0, 14, 6, 0, 0, Math.PI * 2); g.fill(); g.restore(); }
  g.restore();
}
function toad(g, x, y, s) {
  g.save(); g.translate(x, y); g.scale(s, s);
  g.fillStyle = '#fbf2dc'; g.beginPath(); g.moveTo(-14, 0); g.quadraticCurveTo(-18, 40, -24, 52); g.lineTo(24, 52); g.quadraticCurveTo(18, 40, 14, 0); g.fill(); g.strokeStyle = '#4a2410'; g.lineWidth = 4; g.stroke();
  const cg = g.createLinearGradient(0, -56, 0, 6); cg.addColorStop(0, '#ff6a52'); cg.addColorStop(1, '#a01a12'); g.fillStyle = cg;
  g.beginPath(); g.moveTo(-62, 6); g.bezierCurveTo(-62, -64, 62, -64, 62, 6); g.quadraticCurveTo(0, 16, -62, 6); g.fill(); g.lineWidth = 5; g.stroke();
  g.fillStyle = '#fff6e4'; for (const [sx, sy, r] of [[-32, -12, 9], [-4, -34, 11], [26, -20, 8], [44, -2, 5], [-50, -2, 5], [8, -8, 5]]) { g.beginPath(); g.arc(sx, sy, r, 0, Math.PI * 2); g.fill(); }
  g.restore();
}

// ---- emblems
const EMB = {
  book(g, x, y, s) {   // an open ledger with a quill
    g.save(); g.translate(x, y); g.scale(s, s);
    for (const sd of [-1, 1]) { g.fillStyle = '#f6ecd0'; g.beginPath(); g.moveTo(0, 10); g.quadraticCurveTo(sd * 40, -6, sd * 78, 4); g.lineTo(sd * 78, 58); g.quadraticCurveTo(sd * 40, 48, 0, 64); g.closePath(); g.fill(); g.strokeStyle = '#5a3416'; g.lineWidth = 4; g.stroke();
      g.strokeStyle = 'rgba(90,52,22,0.5)'; g.lineWidth = 2; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(sd * 14, 20 + i * 9); g.lineTo(sd * 66, 16 + i * 9); g.stroke(); } }
    g.fillStyle = '#7a1e18'; g.fillRect(-4, 8, 8, 60);
    g.save(); g.translate(30, -20); g.rotate(0.6); const fg = g.createLinearGradient(0, -60, 0, 30); fg.addColorStop(0, '#ffffff'); fg.addColorStop(1, '#c8d0d8'); g.fillStyle = fg; g.beginPath(); g.moveTo(0, -64); g.quadraticCurveTo(18, -20, 4, 28); g.lineTo(-4, 28); g.quadraticCurveTo(-18, -20, 0, -64); g.fill(); g.strokeStyle = '#5a6068'; g.lineWidth = 2.5; g.stroke(); g.beginPath(); g.moveTo(0, -60); g.lineTo(0, 40); g.stroke(); g.restore();
    g.restore();
  },
  gem(g, x, y, s) {   // a cut gem, faceted, with a glint
    g.save(); g.translate(x, y); g.scale(s, s);
    const P = [[-60, -14], [-36, -40], [36, -40], [60, -14], [0, 52]], tops = [[-60, -14], [-36, -40], [-14, -14], [14, -14], [36, -40], [60, -14]];
    const face = (pts, c) => { g.fillStyle = c; g.beginPath(); pts.forEach(([a, b], i) => (i ? g.lineTo(a, b) : g.moveTo(a, b))); g.closePath(); g.fill(); };
    face([[-60, -14], [-14, -14], [0, 52]], '#2aa86a'); face([[-14, -14], [14, -14], [0, 52]], '#5fe0a0'); face([[14, -14], [60, -14], [0, 52]], '#16784a');
    face([[-36, -40], [-14, -14], [-60, -14]], '#8af0c0'); face([[-36, -40], [36, -40], [14, -14], [-14, -14]], '#c8ffe4'); face([[36, -40], [60, -14], [14, -14]], '#4ac890');
    g.strokeStyle = '#0a3a22'; g.lineWidth = 3.5; g.beginPath(); P.forEach(([a, b], i) => (i ? g.lineTo(a, b) : g.moveTo(a, b))); g.closePath(); g.stroke(); g.lineWidth = 1.5; g.beginPath(); tops.forEach(([a, b], i) => (i ? g.lineTo(a, b) : g.moveTo(a, b))); g.stroke();
    g.fillStyle = '#ffffff'; g.save(); g.translate(-18, -28); g.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? 3 : 14, a = (i / 8) * Math.PI * 2; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill(); g.restore();
    g.restore();
  },
  spool(g, x, y, s) {   // a cotton reel with a needle through the thread
    g.save(); g.translate(x, y); g.scale(s, s);
    g.fillStyle = '#c8392e'; g.fillRect(-28, -34, 56, 68); g.strokeStyle = 'rgba(80,10,8,0.5)'; g.lineWidth = 2; for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(-28, -30 + i * 8); g.lineTo(28, -26 + i * 8); g.stroke(); }
    for (const yy of [-44, 44]) { g.fillStyle = '#d8a868'; g.beginPath(); g.ellipse(0, yy, 44, 12, 0, 0, Math.PI * 2); g.fill(); g.strokeStyle = '#5a3416'; g.lineWidth = 4; g.stroke(); }
    g.strokeStyle = '#c8d0d8'; g.lineWidth = 5; g.beginPath(); g.moveTo(-60, 40); g.lineTo(60, -50); g.stroke(); g.fillStyle = '#c8d0d8'; g.beginPath(); g.ellipse(56, -47, 7, 3, -0.65, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#c8392e'; g.lineWidth = 3; g.beginPath(); g.moveTo(54, -44); g.bezierCurveTo(80, -10, 40, 30, 70, 56); g.stroke();
    g.restore();
  },
  target(g, x, y, s) {   // a straw target with an arrow in the gold
    g.save(); g.translate(x, y); g.scale(s, s);
    [['#f6ecd0', 58], ['#c8392e', 46], ['#f6ecd0', 34], ['#2a6ab8', 23], ['#f2c24a', 11]].forEach(([c, r]) => { g.fillStyle = c; g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.fill(); });
    g.strokeStyle = '#3a2410'; g.lineWidth = 5; g.beginPath(); g.arc(0, 0, 58, 0, Math.PI * 2); g.stroke();
    g.strokeStyle = '#5a3416'; g.lineWidth = 6; g.beginPath(); g.moveTo(4, -4); g.lineTo(70, -60); g.stroke();
    g.fillStyle = '#e8e0c8'; g.save(); g.translate(70, -60); g.rotate(-0.72); g.beginPath(); g.moveTo(0, 0); g.lineTo(22, -12); g.lineTo(26, 0); g.lineTo(22, 12); g.closePath(); g.fill(); g.restore();
    g.restore();
  },
  candle(g, x, y, s) {   // a candle with a flame and its glow
    g.save(); g.translate(x, y); g.scale(s, s);
    const hal = g.createRadialGradient(0, -52, 4, 0, -52, 80); hal.addColorStop(0, 'rgba(255,220,140,0.65)'); hal.addColorStop(1, 'rgba(255,220,140,0)'); g.fillStyle = hal; g.fillRect(-90, -140, 180, 180);
    const cg = g.createLinearGradient(-16, 0, 16, 0); cg.addColorStop(0, '#d8ccb0'); cg.addColorStop(0.5, '#fbf4e0'); cg.addColorStop(1, '#c8bca0'); g.fillStyle = cg; g.fillRect(-16, -30, 32, 76);
    g.fillStyle = '#fbf4e0'; g.beginPath(); g.ellipse(-8, -30, 9, 6, 0, 0, Math.PI); g.fill();
    g.strokeStyle = '#2a1a0a'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, -30); g.lineTo(0, -40); g.stroke();
    const fl = g.createLinearGradient(0, -82, 0, -38); fl.addColorStop(0, '#fff6c0'); fl.addColorStop(0.6, '#ffb03a'); fl.addColorStop(1, '#e85a1a'); g.fillStyle = fl; g.beginPath(); g.moveTo(0, -84); g.bezierCurveTo(16, -60, 12, -40, 0, -38); g.bezierCurveTo(-12, -40, -16, -60, 0, -84); g.fill();
    g.fillStyle = '#8a6a3a'; g.beginPath(); g.ellipse(0, 48, 38, 10, 0, 0, Math.PI * 2); g.fill();
    g.restore();
  },
  hanger(g, x, y, s) {   // a coat hanger
    g.save(); g.translate(x, y); g.scale(s, s); g.strokeStyle = '#3a2410'; g.lineWidth = 7; g.lineJoin = 'round'; g.lineCap = 'round';
    g.beginPath(); g.moveTo(0, -18); g.lineTo(0, -28); g.arc(10, -28, 10, Math.PI, Math.PI * 1.9); g.stroke();
    g.beginPath(); g.moveTo(0, -18); g.lineTo(-60, 18); g.lineTo(60, 18); g.closePath(); g.stroke(); g.restore();
  },
};

// ---- the boards
export function paintFancy(style, o) {
  const c = document.createElement('canvas'), W = (c.width = (o.w || 1000) * 2), H = (c.height = (o.h || 260) * 2), g = c.getContext('2d');
  const text = o.text || '', sub = o.sub || '';
  if (style === 'records') {   // a parchment scroll between two rolled ends, gold rules, laurels and a ledger
    const x0 = 150, x1 = W - 150, y0 = 60, y1 = H - 60;
    const body = () => { g.beginPath(); g.moveTo(x0, y0 + 30); g.bezierCurveTo(W * 0.35, y0 - 10, W * 0.65, y0 + 60, x1, y0 + 20); g.lineTo(x1, y1 - 20); g.bezierCurveTo(W * 0.65, y1 + 10, W * 0.35, y1 - 50, x0, y1 - 30); g.closePath(); };
    body(); const pg = g.createLinearGradient(0, y0, 0, y1); pg.addColorStop(0, '#f8ecc8'); pg.addColorStop(0.5, '#ecd8a8'); pg.addColorStop(1, '#d8bc84'); g.fillStyle = pg; g.fill();
    g.save(); body(); g.clip(); g.globalAlpha = 0.12; for (let i = 0; i < 400; i++) { g.fillStyle = i % 3 ? '#7a5a2a' : '#fff'; g.fillRect((i * 137) % W, (i * 71) % H, 2 + (i % 3), 2); }
    g.globalAlpha = 0.25; const bn = g.createRadialGradient(W / 2, H / 2, H * 0.2, W / 2, H / 2, W * 0.55); bn.addColorStop(0, 'rgba(0,0,0,0)'); bn.addColorStop(1, 'rgba(110,70,20,0.9)'); g.fillStyle = bn; g.fillRect(0, 0, W, H); g.restore();
    edge(g, body, 6, '#6a4418');
    for (const sx of [x0, x1]) {   // the rolled ends
      const rg = g.createLinearGradient(sx - 34, 0, sx + 34, 0); rg.addColorStop(0, '#a8844a'); rg.addColorStop(0.45, '#f6e6c0'); rg.addColorStop(1, '#8a6a34'); g.fillStyle = rg; g.beginPath(); g.ellipse(sx, H / 2, 40, H / 2 - 40, 0, 0, Math.PI * 2); g.fill(); g.strokeStyle = '#5a3a14'; g.lineWidth = 5; g.stroke();
      g.fillStyle = gold(g, sx - 30, 0, sx + 30, 0); for (const yy of [44, H - 44]) { g.beginPath(); g.ellipse(sx, yy, 34, 14, 0, 0, Math.PI * 2); g.fill(); g.stroke(); }
    }
    g.strokeStyle = gold(g, 0, 0, W, 0); g.lineWidth = 5; for (const yy of [y0 + 70, y1 - 64]) { g.beginPath(); g.moveTo(x0 + 120, yy); g.quadraticCurveTo(W / 2, yy + (yy < H / 2 ? 18 : -12), x1 - 120, yy); g.stroke(); }
    leafSprig(g, x0 + 90, H / 2 + 60, 1.1, -0.9, ['#7a8a3a', '#9aa84a']); leafSprig(g, x1 - 90, H / 2 + 60, 1.1, Math.PI + 0.9, ['#7a8a3a', '#9aa84a']);
    word(g, text, W / 2, H * 0.62, H * 0.33, { fill: ['#7a1e14', '#4a0e08'], stroke: '#f6e2b0', sw: 0.1, shadow: 'rgba(90,50,10,0.35)', depth: 0.03, maxW: W - 520 });
    if (sub) caps(g, sub, W / 2, H * 0.84, H * 0.07, '#5a3416', 12, `italic 600 ${H * 0.085}px ${SERIF}`);
  } else if (style === 'jeweler') {   // green velvet in a gilt frame with scrolled corners; a cut gem crowns it
    const fr = (i) => () => { g.beginPath(); g.roundRect ? g.roundRect(40 + i, 90 + i, W - 80 - 2 * i, H - 130 - 2 * i, 34) : g.rect(40 + i, 90 + i, W - 80 - 2 * i, H - 130 - 2 * i); };
    fr(0)(); g.fillStyle = gold(g, 0, 90, 0, H - 40); g.fill(); edge(g, fr(0), 4, '#4a2e08');
    fr(22)(); const vg = g.createRadialGradient(W / 2, H * 0.55, 40, W / 2, H * 0.55, W * 0.6); vg.addColorStop(0, '#1e6a4a'); vg.addColorStop(1, '#0a2a1c'); g.fillStyle = vg; g.fill(); edge(g, fr(22), 4, '#4a2e08');
    g.save(); fr(22)(); g.clip(); g.globalAlpha = 0.08; for (let i = 0; i < 900; i++) { g.fillStyle = '#c8ffe0'; g.fillRect((i * 173) % W, (i * 97) % H, 2, 2); } g.restore();
    edge(g, fr(36), 3, 'rgba(242,207,106,0.7)');
    for (const [cx, cy, sx, sy] of [[86, 136, 1, 1], [W - 86, 136, -1, 1], [86, H - 86, 1, -1], [W - 86, H - 86, -1, -1]]) {   // scrolled corners
      g.save(); g.translate(cx, cy); g.scale(sx, sy); g.strokeStyle = gold(g, -40, -40, 40, 40); g.lineWidth = 7; g.lineCap = 'round';
      g.beginPath(); g.arc(18, 18, 18, Math.PI, Math.PI * 2.4); g.stroke(); g.beginPath(); g.moveTo(0, 18); g.quadraticCurveTo(0, 70, 30, 80); g.stroke(); g.beginPath(); g.moveTo(18, 0); g.quadraticCurveTo(70, 0, 80, 30); g.stroke(); g.restore();
    }
    EMB.gem(g, W / 2, 92, 1.15);
    word(g, text, W / 2, H * 0.66, H * 0.3, { fill: ['#fffbe0', '#f2cf6a', '#b07a1e'], stroke: '#2a1404', sw: 0.12, inline: '#fff6d0', maxW: W - 360 });
    if (sub) caps(g, sub, W / 2, H * 0.86, H * 0.065, '#c8f5d8', 18);
    for (const sx of [W * 0.17, W * 0.83]) { g.fillStyle = '#f2cf6a'; g.save(); g.translate(sx, H * 0.57); g.rotate(Math.PI / 4); g.fillRect(-10, -10, 20, 20); g.restore(); }
  } else if (style === 'clothes') {   // a cream board under a striped scalloped awning, a reel and needle, thread underlining the name
    const board = () => { g.beginPath(); g.roundRect ? g.roundRect(40, 110, W - 80, H - 150, 40) : g.rect(40, 110, W - 80, H - 150); };
    board(); g.fillStyle = '#5a3416'; g.fill(); g.save(); g.beginPath(); g.roundRect ? g.roundRect(58, 128, W - 116, H - 186, 30) : g.rect(58, 128, W - 116, H - 186); const cg = g.createLinearGradient(0, 128, 0, H); cg.addColorStop(0, '#fff8e8'); cg.addColorStop(1, '#ecdcb8'); g.fillStyle = cg; g.fill(); g.restore();
    const n = 12, sw = (W - 60) / n;   // the awning
    for (let i = 0; i < n; i++) { g.fillStyle = i % 2 ? '#fff6e4' : '#c8392e'; g.beginPath(); g.moveTo(30 + i * sw, 30); g.lineTo(30 + (i + 1) * sw, 30); g.lineTo(30 + (i + 1) * sw, 120); g.arc(30 + (i + 0.5) * sw, 120, sw / 2, 0, Math.PI); g.closePath(); g.fill(); }
    g.strokeStyle = '#5a1a10'; g.lineWidth = 5; g.strokeRect(30, 26, W - 60, 10); g.fillStyle = '#8a2a1a'; g.fillRect(30, 22, W - 60, 14);
    EMB.spool(g, 170, H * 0.6, 1.05);
    word(g, text, W / 2 + 60, H * 0.66, H * 0.27, { fill: ['#e84a3a', '#a81c14'], stroke: '#fff8e8', sw: 0.16, shadow: 'rgba(90,30,10,0.4)', depth: 0.04, maxW: W - 460 });
    g.strokeStyle = '#c8392e'; g.lineWidth = 4; g.setLineDash([16, 10]); g.beginPath(); g.moveTo(330, H * 0.74); g.bezierCurveTo(W * 0.45, H * 0.82, W * 0.65, H * 0.7, W - 150, H * 0.76); g.stroke(); g.setLineDash([]);
    if (sub) caps(g, sub, W / 2 + 60, H * 0.88, H * 0.055, '#7a3a1a', 12);
    for (const [bx, by] of [[W - 120, H * 0.45], [W - 90, H * 0.6]]) { g.fillStyle = '#2a6ab8'; g.beginPath(); g.arc(bx, by, 18, 0, Math.PI * 2); g.fill(); g.fillStyle = '#fff'; for (const [dx, dy] of [[-5, -5], [5, -5], [-5, 5], [5, 5]]) { g.beginPath(); g.arc(bx + dx, by + dy, 3, 0, Math.PI * 2); g.fill(); } }
  } else if (style === 'yard') {   // two planks bolted across a post, stencilled like crates, a target at each end
    const plank = (y, h, rot) => { g.save(); g.translate(W / 2, y); g.rotate(rot); const p = () => { g.beginPath(); g.rect(-W / 2 + 70, -h / 2, W - 140, h); }; wood(g, p, -W / 2 + 70, -h / 2, W - 140, h, ['#c08a4e', '#9a6a36', '#744a22'], 7); edge(g, p, 5, '#3a2410'); g.restore(); };
    plank(H * 0.38, H * 0.42, -0.02); plank(H * 0.72, H * 0.36, 0.015);
    for (const [bx, by] of [[150, H * 0.3], [W - 150, H * 0.3], [150, H * 0.72], [W - 150, H * 0.74]]) bolt(g, bx, by, 12);
    EMB.target(g, 190, H * 0.5, 1.25); EMB.target(g, W - 190, H * 0.5, 1.25);
    word(g, text.toUpperCase(), W / 2, H * 0.52, H * 0.3, { font: `${H * 0.3}px ${BOLD}`, fill: ['#fff6e0', '#f2d090'], stroke: '#2a1608', sw: 0.12, track: 10, maxW: W - 560, depth: 0.04 });
    if (sub) word(g, sub, W / 2, H * 0.83, H * 0.11, { font: `italic 600 ${H * 0.11}px ${SERIF}`, fill: ['#2a1608'], stroke: null, shadow: 'rgba(255,230,180,0.35)', depth: 0.02, maxW: W - 560 });
  } else if (style === 'lectern') {   // a night-blue board with a gilt edge, a candle, stars and a crescent moon
    const b = () => { g.beginPath(); g.moveTo(60, H - 40); g.lineTo(60, 160); g.quadraticCurveTo(W / 2, 20, W - 60, 160); g.lineTo(W - 60, H - 40); g.closePath(); };
    b(); const ng = g.createLinearGradient(0, 40, 0, H); ng.addColorStop(0, '#3a2a6a'); ng.addColorStop(1, '#16102e'); g.fillStyle = ng; g.fill(); edge(g, b, 14, '#2a1608'); edge(g, b, 6, gold(g, 0, 0, W, H));
    g.fillStyle = '#fff6d0'; for (let i = 0; i < 26; i++) { const sx = 120 + ((i * 263) % (W - 240)), sy = 150 + ((i * 89) % (H - 260)), r = 2 + (i % 3); g.globalAlpha = 0.5 + (i % 4) * 0.12; g.beginPath(); g.arc(sx, sy, r, 0, Math.PI * 2); g.fill(); } g.globalAlpha = 1;
    g.save(); g.translate(W - 190, 190); g.fillStyle = '#f6e6b0'; g.beginPath(); g.arc(0, 0, 40, 0, Math.PI * 2); g.fill(); g.fillStyle = '#2c2058'; g.beginPath(); g.arc(16, -10, 36, 0, Math.PI * 2); g.fill(); g.restore();
    EMB.candle(g, 170, H * 0.62, 1.2);
    word(g, text, W / 2 + 30, H * 0.64, H * 0.3, { font: `italic 600 ${H * 0.32}px ${SERIF}`, fill: ['#fff6d0', '#e8b84a'], stroke: '#140c24', sw: 0.12, maxW: W - 460 });
    if (sub) caps(g, sub, W / 2 + 30, H * 0.85, H * 0.06, '#c8b8ff', 10);
  } else if (style === 'porch') {   // a mirror oval in a turned frame, with a hanger
    g.save(); g.translate(W / 2, H / 2); const ov = (rx, ry) => () => { g.beginPath(); g.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2); };
    ov(W / 2 - 20, H / 2 - 16)(); g.fillStyle = '#5a3416'; g.fill(); ov(W / 2 - 40, H / 2 - 34)(); const mg = g.createLinearGradient(-W / 2, -H / 2, W / 2, H / 2); mg.addColorStop(0, '#dfe8ec'); mg.addColorStop(0.45, '#f8fcff'); mg.addColorStop(0.5, '#c8d4da'); mg.addColorStop(1, '#eef4f6'); g.fillStyle = mg; g.fill();
    for (let i = 0; i < 40; i++) { const a = (i / 40) * Math.PI * 2; g.fillStyle = i % 2 ? '#8a5a2e' : '#a8743e'; g.beginPath(); g.arc(Math.cos(a) * (W / 2 - 30), Math.sin(a) * (H / 2 - 25), 11, 0, Math.PI * 2); g.fill(); }
    g.restore();
    EMB.hanger(g, W / 2, H * 0.24, 0.9);
    word(g, text, W / 2, H * 0.72, H * 0.3, { fill: ['#3a2410', '#1e1208'], stroke: '#ffffff', sw: 0.1, shadow: 'rgba(0,0,0,0.2)', depth: 0.03, maxW: W - 220 });
  } else if (style === 'welcome') {   // the village's own name: a carved arch-top board with toadstools at each foot and ivy over it
    const b = () => { g.beginPath(); g.moveTo(70, H - 30); g.lineTo(70, 190); g.quadraticCurveTo(W / 2, -40, W - 70, 190); g.lineTo(W - 70, H - 30); g.closePath(); };
    wood(g, b, 0, 0, W, H, ['#a06a36', '#7a4a22', '#5a3416'], 31); edge(g, b, 12, '#2a1608');
    g.save(); g.beginPath(); g.moveTo(110, H - 60); g.lineTo(110, 205); g.quadraticCurveTo(W / 2, 10, W - 110, 205); g.lineTo(W - 110, H - 60); g.closePath(); g.lineWidth = 4; g.strokeStyle = 'rgba(255,230,180,0.4)'; g.stroke(); g.restore();
    arcWord(g, text, W / 2, H * 0.62 + 2600, 2600, H * 0.3, { fill: ['#fff6e0', '#f2d9a0', '#d8a050'], stroke: '#2a1608', sw: 0.14, inline: '#fffbe8', maxW: W - 420 });
    if (sub) caps(g, sub, W / 2, H * 0.84, H * 0.065, '#f6e2b8', 14, `italic 600 ${H * 0.08}px ${SERIF}`);
    toad(g, 150, H - 70, 0.9); toad(g, W - 150, H - 70, 0.9);
    for (let i = 0; i < 9; i++) { const t = i / 8, x = 120 + (W - 240) * t, y = 190 - Math.sin(t * Math.PI) * 170 + 6; leafSprig(g, x, y, 0.55, (t - 0.5) * 1.6 + (i % 2 ? 0.6 : -0.6)); }
  } else return null;
  return { canvas: c, draw: null };
}
