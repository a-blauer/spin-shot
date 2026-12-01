// Thimblewick's shop signs (NOTES 143). Done the way a sign painter would:
//   - one message: the station's name, large; no second line to squint at from across the square
//   - one picture that says what is sold, in a roundel, readable from a distance before the words are
//   - two letter styles at most (the name in Fraunces Black; nothing else on most boards)
//   - a quiet keyline that follows the board's shape instead of a loud border
//   - strong contrast: cream or gilt letters on a deep painted ground, with a block shade so they stand off it
// Each board has its own silhouette and ground colour, and is cut from a plank with thickness (village_signs.js extrudes
// the outline returned here), so it reads as a real painted sign, not a sticker.
const SERIF = '"Fraunces", Georgia, serif';

// ---- the boards' outlines, in canvas pixels (W x H). Each returns a list of points, closed.
function outline(kind, W, H) {
  const P = [], arc = (cx, cy, r, a0, a1, n = 16) => { for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; P.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } };
  const m = 6;
  if (kind === 'chamfer') { const c = H * 0.16; P.push([m + c, m], [W - m - c, m], [W - m, m + c], [W - m, H - m - c], [W - m - c, H - m], [m + c, H - m], [m, H - m - c], [m, m + c]); }
  else if (kind === 'scallop') { const r = H * 0.14; arc(m, m, r, Math.PI / 2, 0, 8); arc(W - m, m, r, Math.PI, Math.PI / 2, 8); arc(W - m, H - m, r, -Math.PI / 2, -Math.PI, 8); arc(m, H - m, r, 0, -Math.PI / 2, 8); }
  else if (kind === 'pill') { const r = (H - 2 * m) / 2; arc(W - m - r, H / 2, r, -Math.PI / 2, Math.PI / 2, 20); arc(m + r, H / 2, r, Math.PI / 2, Math.PI * 1.5, 20); }
  else if (kind === 'pennant') { const n = H * 0.22; P.push([m + n, m], [W - m - n, m], [W - m, H / 2], [W - m - n, H - m], [m + n, H - m], [m, H / 2]); }
  else if (kind === 'arch') { const rise = H * 0.32; P.push([m, H - m], [m, m + rise]); for (let i = 1; i < 24; i++) { const t = i / 24; P.push([m + (W - 2 * m) * t, m + rise - Math.sin(t * Math.PI) * rise]); } P.push([W - m, m + rise], [W - m, H - m]); }
  else if (kind === 'oval') { for (let i = 0; i < 48; i++) { const a = (i / 48) * Math.PI * 2; P.push([W / 2 + Math.cos(a) * (W / 2 - m), H / 2 + Math.sin(a) * (H / 2 - m)]); } }
  else P.push([m, m], [W - m, m], [W - m, H - m], [m, H - m]);
  return P;
}
const trace = (g, P, inset = 0, W = 0, H = 0) => {   // a path along the outline, pulled in toward the middle by inset
  g.beginPath(); const cx = W / 2, cy = H / 2;
  P.forEach(([x, y], i) => { let px = x, py = y; if (inset) { const sx = (W / 2 - inset) / (W / 2), sy = (H / 2 - inset) / (H / 2); px = cx + (x - cx) * sx; py = cy + (y - cy) * sy; } if (i) g.lineTo(px, py); else g.moveTo(px, py); });
  g.closePath();
};

// ---- the ground: paint over wood, the grain still faintly there, darker toward the edges
function ground(g, P, W, H, col, seed) {
  trace(g, P, 0, W, H); g.save(); g.clip();
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, col[0]); gr.addColorStop(1, col[1]); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  g.globalAlpha = 0.07; g.strokeStyle = '#000'; g.lineWidth = 3;
  for (let i = 0; i < H / 11; i++) { const y = i * 11 + Math.sin(i * 1.7 + seed) * 3; g.beginPath(); g.moveTo(0, y); for (let k = 0; k <= 20; k++) g.lineTo((W * k) / 20, y + Math.sin(k * 0.7 + i * 0.5 + seed) * 3); g.stroke(); }
  g.globalAlpha = 1; const v = g.createRadialGradient(W / 2, H * 0.4, H * 0.2, W / 2, H / 2, W * 0.62); v.addColorStop(0, 'rgba(255,240,210,0.08)'); v.addColorStop(1, 'rgba(0,0,0,0.28)'); g.fillStyle = v; g.fillRect(0, 0, W, H);
  g.restore();
}
// the name: a block shade down and to the right, a thin dark outline, a flat (or gilt) face
function name(g, text, x, y, px, { face = '#f4e4be', gilt = false, shade = '#140a04', maxW = 9999, align = 'center', track = 0 } = {}) {
  g.save(); g.font = `900 ${px}px ${SERIF}`; g.textAlign = align; g.textBaseline = 'alphabetic'; if ('letterSpacing' in g) g.letterSpacing = track + 'px';
  const w = g.measureText(text).width, k = Math.min(1, maxW / w); g.translate(x, y); g.scale(k, 1);
  const d = Math.max(3, Math.round(px * 0.055));
  g.fillStyle = shade; g.strokeStyle = shade; g.lineJoin = 'round'; g.lineWidth = px * 0.09;
  for (let i = 1; i <= d; i++) { g.strokeText(text, i * 0.55, i); g.fillText(text, i * 0.55, i); }   // the block shade
  g.strokeText(text, 0, 0);
  if (gilt) { const gg = g.createLinearGradient(0, -px * 0.75, 0, px * 0.05); gg.addColorStop(0, '#fff3c4'); gg.addColorStop(0.45, '#f0c860'); gg.addColorStop(1, '#b07a24'); g.fillStyle = gg; } else g.fillStyle = face;
  g.fillText(text, 0, 0);
  g.restore(); if ('letterSpacing' in g) g.letterSpacing = '0px';
  return w * k;
}
// the roundel the picture sits in
function roundel(g, x, y, r, col, ring) {
  g.save(); g.fillStyle = 'rgba(0,0,0,0.35)'; g.beginPath(); g.arc(x + 3, y + 5, r + 4, 0, Math.PI * 2); g.fill();
  const rg = g.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r); rg.addColorStop(0, col[0]); rg.addColorStop(1, col[1]); g.fillStyle = rg; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
  g.lineWidth = r * 0.09; g.strokeStyle = ring; g.stroke(); g.lineWidth = 2; g.strokeStyle = 'rgba(0,0,0,0.5)'; g.beginPath(); g.arc(x, y, r * 0.86, 0, Math.PI * 2); g.stroke(); g.restore();
}

// ---- pictures: simple, bold silhouettes in two or three flat colours, each drawn in a 200 x 200 box around (0, 0)
const INK = '#1a0e06';
export const ICON = {
  records(g) {   // an open ledger with a ribbon
    g.lineJoin = 'round'; g.lineWidth = 8; g.strokeStyle = INK;
    for (const s of [-1, 1]) { g.fillStyle = '#f6ecd0'; g.beginPath(); g.moveTo(0, -30); g.quadraticCurveTo(s * 34, -44, s * 72, -34); g.lineTo(s * 72, 44); g.quadraticCurveTo(s * 34, 34, 0, 48); g.closePath(); g.fill(); g.stroke();
      g.lineWidth = 4; g.strokeStyle = 'rgba(26,14,6,0.55)'; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(s * 14, -14 + i * 15); g.lineTo(s * 58, -18 + i * 15); g.stroke(); } g.lineWidth = 8; g.strokeStyle = INK; }
    g.fillStyle = '#b8282a'; g.beginPath(); g.moveTo(-8, 40); g.lineTo(-8, 78); g.lineTo(0, 68); g.lineTo(8, 78); g.lineTo(8, 40); g.closePath(); g.fill(); g.lineWidth = 5; g.stroke();
  },
  gem(g) {
    const F = (pts, c) => { g.fillStyle = c; g.beginPath(); pts.forEach(([a, b], i) => (i ? g.lineTo(a, b) : g.moveTo(a, b))); g.closePath(); g.fill(); };
    F([[-70, -18], [-18, -18], [0, 66]], '#2fae72'); F([[-18, -18], [18, -18], [0, 66]], '#6fe8ac'); F([[18, -18], [70, -18], [0, 66]], '#1a7a4c');
    F([[-42, -50], [-18, -18], [-70, -18]], '#9af2c8'); F([[-42, -50], [42, -50], [18, -18], [-18, -18]], '#d6fff0'); F([[42, -50], [70, -18], [18, -18]], '#52cc98');
    g.lineJoin = 'round'; g.lineWidth = 8; g.strokeStyle = INK; g.beginPath(); [[-70, -18], [-42, -50], [42, -50], [70, -18], [0, 66]].forEach(([a, b], i) => (i ? g.lineTo(a, b) : g.moveTo(a, b))); g.closePath(); g.stroke();
    g.lineWidth = 3.5; g.beginPath(); g.moveTo(-70, -18); g.lineTo(70, -18); g.stroke();
  },
  clothes(g) {   // a gnome hat on a coat hanger
    g.lineJoin = 'round'; g.lineCap = 'round'; g.strokeStyle = INK;
    g.lineWidth = 9; g.beginPath(); g.moveTo(0, 10); g.lineTo(-72, 48); g.lineTo(72, 48); g.closePath(); g.stroke(); g.beginPath(); g.moveTo(0, 10); g.lineTo(0, -2); g.arc(10, -2, 10, Math.PI, Math.PI * 1.9); g.stroke();
    g.save(); g.translate(0, -10); g.fillStyle = '#d4443a'; g.beginPath(); g.moveTo(-46, 12); g.quadraticCurveTo(-10, -30, 26, -74); g.quadraticCurveTo(30, -30, 46, 12); g.closePath(); g.fill(); g.lineWidth = 7; g.stroke();
    g.fillStyle = '#f4e4be'; g.beginPath(); g.ellipse(0, 14, 52, 12, 0, 0, Math.PI * 2); g.fill(); g.stroke(); g.restore();
  },
  yard(g) {   // a target with an arrow in the gold
    [['#f6ecd0', 66], ['#c8392e', 52], ['#f6ecd0', 38], ['#c8392e', 24], ['#f2c24a', 11]].forEach(([c, r]) => { g.fillStyle = c; g.beginPath(); g.arc(0, 6, r, 0, Math.PI * 2); g.fill(); });
    g.lineWidth = 8; g.strokeStyle = INK; g.beginPath(); g.arc(0, 6, 66, 0, Math.PI * 2); g.stroke();
    g.lineCap = 'round'; g.beginPath(); g.moveTo(4, 2); g.lineTo(64, -58); g.stroke();
    g.fillStyle = '#f4e4be'; g.save(); g.translate(64, -58); g.rotate(-Math.PI / 4); g.beginPath(); g.moveTo(0, 0); g.lineTo(-12, -20); g.lineTo(6, -12); g.lineTo(20, -18); g.lineTo(12, 0); g.closePath(); g.fill(); g.lineWidth = 4; g.stroke(); g.restore();
  },
  lectern(g) {   // a book open on a lectern, a candle beside it
    g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = 8;
    g.fillStyle = '#8a5a2e'; g.beginPath(); g.moveTo(-12, 0); g.lineTo(12, 0); g.lineTo(20, 70); g.lineTo(-20, 70); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#6a4020'; g.beginPath(); g.moveTo(-62, -8); g.lineTo(62, -8); g.lineTo(52, 10); g.lineTo(-52, 10); g.closePath(); g.fill(); g.stroke();
    for (const s of [-1, 1]) { g.fillStyle = '#f6ecd0'; g.beginPath(); g.moveTo(0, -14); g.quadraticCurveTo(s * 28, -30, s * 56, -22); g.lineTo(s * 56, -6); g.quadraticCurveTo(s * 28, -14, 0, -2); g.closePath(); g.fill(); g.lineWidth = 6; g.stroke(); }
    const fl = g.createLinearGradient(0, -92, 0, -54); fl.addColorStop(0, '#fff2b0'); fl.addColorStop(1, '#f08a2a'); g.fillStyle = fl; g.save(); g.translate(56, 0); g.beginPath(); g.moveTo(0, -92); g.bezierCurveTo(12, -74, 10, -58, 0, -56); g.bezierCurveTo(-10, -58, -12, -74, 0, -92); g.fill();
    g.fillStyle = '#f6ecd0'; g.fillRect(-7, -52, 14, 32); g.lineWidth = 4; g.strokeRect(-7, -52, 14, 32); g.restore();
  },
  porch(g) {   // a hand mirror
    g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = 9;
    g.fillStyle = '#8a5a2e'; g.fillRect(-11, 22, 22, 60); g.strokeRect(-11, 22, 22, 60);
    g.fillStyle = '#c89a4a'; g.beginPath(); g.ellipse(0, -20, 52, 58, 0, 0, Math.PI * 2); g.fill(); g.stroke();
    const mg = g.createLinearGradient(-40, -70, 40, 30); mg.addColorStop(0, '#eaf4f8'); mg.addColorStop(0.5, '#ffffff'); mg.addColorStop(0.52, '#c8d8e0'); mg.addColorStop(1, '#e8f0f4'); g.fillStyle = mg; g.beginPath(); g.ellipse(0, -20, 38, 44, 0, 0, Math.PI * 2); g.fill(); g.lineWidth = 4; g.stroke();
  },
  toad(g) {   // a toadstool
    g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = 8;
    g.fillStyle = '#f6ecd0'; g.beginPath(); g.moveTo(-18, 0); g.quadraticCurveTo(-22, 44, -30, 64); g.lineTo(30, 64); g.quadraticCurveTo(22, 44, 18, 0); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#d4443a'; g.beginPath(); g.moveTo(-74, 8); g.bezierCurveTo(-74, -76, 74, -76, 74, 8); g.quadraticCurveTo(0, 22, -74, 8); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#fff6e4'; for (const [x, y, r] of [[-36, -16, 11], [-4, -44, 13], [32, -24, 10], [52, -2, 6], [-58, -2, 6]]) { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); }
  },
};

// the boards: the shape, the ground, the roundel colours, the picture, and whether the name is gilt
const BOARD = {
  records: { shape: 'chamfer', ground: ['#6a1e18', '#3e0e0a'], disc: ['#f2e2bc', '#c8ac74'], icon: 'records', gilt: true },
  jeweler: { shape: 'scallop', ground: ['#16523a', '#0a2a1c'], disc: ['#123a28', '#06180e'], icon: 'gem', gilt: true },
  clothes: { shape: 'pill', ground: ['#2e3e6a', '#182240'], disc: ['#f2e2bc', '#c8ac74'], icon: 'clothes' },
  yard: { shape: 'pennant', ground: ['#3e5a22', '#22340e'], disc: ['#2a3e14', '#141e08'], icon: 'yard' },
  lectern: { shape: 'arch', ground: ['#3a2a64', '#1a1234'], disc: ['#f2e2bc', '#c8ac74'], icon: 'lectern', gilt: true },
  porch: { shape: 'oval', ground: ['#7a4a22', '#4a2a10'], disc: ['#f2e2bc', '#c8ac74'], icon: 'porch', center: true },
  welcome: { shape: 'arch', ground: ['#6a4220', '#3e2410'], icon: 'toad', welcome: true },
};

export function paintFancy(style, o) {
  const B = BOARD[style]; if (!B) return null;
  const c = document.createElement('canvas'), W = (c.width = (o.w || 1000) * 2), H = (c.height = (o.h || 260) * 2), g = c.getContext('2d');
  const P = outline(B.shape, W, H);
  ground(g, P, W, H, B.ground, o.seed || 1);
  g.save(); trace(g, P, Math.min(W, H) * 0.075, W, H); g.lineWidth = 4; g.strokeStyle = B.gilt ? 'rgba(233,196,106,0.75)' : 'rgba(244,228,190,0.45)'; g.stroke(); g.restore();   // the keyline
  const text = o.text || '';
  if (B.welcome) {   // the village's name: centred, a toadstool at each side
    for (const sx of [W * 0.13, W * 0.87]) { g.save(); g.translate(sx, H * 0.62); g.scale(H / 420, H / 420); ICON.toad(g); g.restore(); }
    name(g, text, W / 2, H * 0.74, H * 0.4, { maxW: W * 0.62 });
  } else if (B.center) {   // the oval: the picture above the name
    g.save(); g.translate(W / 2, H * 0.34); g.scale(H / 380, H / 380); ICON[B.icon](g); g.restore();
    name(g, text, W / 2, H * 0.8, H * 0.3, { maxW: W * 0.7 });
  } else {   // the roundel at the left, the name filling the rest
    const r = H * 0.33, cx = (B.shape === 'pennant' ? H * 0.42 : H * 0.36) + r * 0.62, cy = H * (B.shape === 'arch' ? 0.58 : 0.5);
    roundel(g, cx, cy, r, B.disc, B.gilt ? '#e9c46a' : '#f4e4be');
    g.save(); g.translate(cx, cy); g.scale(r / 100, r / 100); ICON[B.icon](g); g.restore();
    const left = cx + r + H * 0.14, right = W - (B.shape === 'pennant' ? H * 0.5 : H * 0.28), px = H * 0.38;
    name(g, text, (left + right) / 2, cy + px * 0.34, px, { gilt: B.gilt, maxW: right - left });
  }
  return { canvas: c, draw: null, outline: P };
}
