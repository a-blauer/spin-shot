// Thimblewick's shop signs, third pass (NOTES 165; the user: too simple, amateur). Made the way a sign painter and a
// joiner would make a hanging trade sign:
//   - a shaped board (a crest, an arch, a scalloped tablet...) with a raised moulded frame and a gilt bead inside it
//   - a brushed paint ground with the grain under it, worn at the edges, a little grime toward the bottom
//   - the name in Tuscan wood type (Sancreek) laid in gold leaf: burnished bands across the face, a fine dark outline and
//     a two-tone block shade so the letters stand off the board; small words ("The", "Hall of") in a brush script
//     (Yesteryear) above the name, between two painted rules
//   - gilt scrollwork in the corners
//   - everything raised is also drawn into a height map, turned into a normal map, so the letters, frame and scrolls
//     catch the light like carving (village_signs.js lights it)
// The picture of what is sold is no longer painted in a roundel: it stands on top of the sign in 3D (village_signs.js).
const SERIF = '"Fraunces", Georgia, serif';
export const DISPLAY = '"Sancreek", "Fraunces", Georgia, serif', SCRIPT = '"Yesteryear", "Fraunces", Georgia, cursive';

// ---- the boards' outlines, in canvas pixels (W x H). Each returns a list of points, closed.
function outline(kind, W, H) {
  const P = [], arc = (cx, cy, r, a0, a1, n = 16) => { for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; P.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } };
  const m = 6, sm = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  if (kind === 'crest') {   // a raised crest in the middle of the top, scrolled ears at the corners, the bottom swelling down a little
    const c = H * 0.24, N = 40;
    for (let i = 0; i <= N; i++) { const t = i / N, u = Math.abs(t - 0.5) * 2; P.push([m + (W - 2 * m) * t, m + c * sm(0.16, 0.44, u) - H * 0.07 * sm(0.86, 1, u)]); }
    for (let i = N; i >= 0; i--) { const t = i / N; P.push([m + (W - 2 * m) * t, H - m - H * 0.06 * (1 - Math.sin(t * Math.PI))]); }
  }
  else if (kind === 'chamfer') { const c = H * 0.16; P.push([m + c, m], [W - m - c, m], [W - m, m + c], [W - m, H - m - c], [W - m - c, H - m], [m + c, H - m], [m, H - m - c], [m, m + c]); }
  else if (kind === 'scallop') { const r = H * 0.14; arc(m, m, r, Math.PI / 2, 0, 8); arc(W - m, m, r, Math.PI, Math.PI / 2, 8); arc(W - m, H - m, r, -Math.PI / 2, -Math.PI, 8); arc(m, H - m, r, 0, -Math.PI / 2, 8); }
  else if (kind === 'pill') { const r = (H - 2 * m) / 2; arc(W - m - r, H / 2, r, -Math.PI / 2, Math.PI / 2, 20); arc(m + r, H / 2, r, Math.PI / 2, Math.PI * 1.5, 20); }
  else if (kind === 'pennant') { const n = H * 0.22; P.push([m + n, m], [W - m - n, m], [W - m, H / 2], [W - m - n, H - m], [m + n, H - m], [m, H / 2]); }
  else if (kind === 'arch') { const rise = H * 0.3; P.push([m, H - m], [m, m + rise]); for (let i = 1; i < 32; i++) { const t = i / 32; P.push([m + (W - 2 * m) * t, m + rise - Math.sin(t * Math.PI) * rise]); } P.push([W - m, m + rise], [W - m, H - m]); }
  else if (kind === 'oval') { for (let i = 0; i < 56; i++) { const a = (i / 56) * Math.PI * 2; P.push([W / 2 + Math.cos(a) * (W / 2 - m), H / 2 + Math.sin(a) * (H / 2 - m)]); } }
  else P.push([m, m], [W - m, m], [W - m, H - m], [m, H - m]);
  return P;
}
// the outline pulled in toward its middle by d pixels on every side (good enough for these convex-ish boards)
const inset = (P, W, H, d) => P.map(([x, y]) => [W / 2 + (x - W / 2) * (W / 2 - d) / (W / 2), H / 2 + (y - H / 2) * (H / 2 - d) / (H / 2)]);
const path = (g, P) => { g.beginPath(); P.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); };
let SEED = 1; const rnd = () => ((SEED = (SEED * 16807) % 2147483647) / 2147483647);

// ---- the ground: paint brushed on over wood, darker toward the edges, worn at the rim, grimy at the foot
function ground(g, P, W, H, col) {
  path(g, P); g.save(); g.clip();
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, col[0]); gr.addColorStop(1, col[1]); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  g.globalAlpha = 0.06; g.strokeStyle = '#000'; g.lineWidth = 3;   // the grain under the paint
  for (let i = 0; i < H / 13; i++) { const y = i * 13 + rnd() * 4; g.beginPath(); g.moveTo(0, y); for (let k = 0; k <= 24; k++) g.lineTo((W * k) / 24, y + Math.sin(k * 0.8 + i * 0.7) * 3); g.stroke(); }
  for (let i = 0; i < 260; i++) {   // brush strokes, a little lighter or darker than the ground
    const y = rnd() * H, x = rnd() * W, L = W * (0.06 + rnd() * 0.3); g.globalAlpha = 0.035 + rnd() * 0.05; g.strokeStyle = rnd() < 0.5 ? '#fff' : '#000'; g.lineWidth = 2 + rnd() * 7;
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + L / 2, y + (rnd() - 0.5) * 6, x + L, y + (rnd() - 0.5) * 4); g.stroke();
  }
  g.globalAlpha = 1;
  const v = g.createRadialGradient(W / 2, H * 0.42, H * 0.25, W / 2, H / 2, W * 0.6); v.addColorStop(0, 'rgba(255,240,210,0.07)'); v.addColorStop(1, 'rgba(0,0,0,0.32)'); g.fillStyle = v; g.fillRect(0, 0, W, H);
  const dirt = g.createLinearGradient(0, H * 0.7, 0, H); dirt.addColorStop(0, 'rgba(40,24,10,0)'); dirt.addColorStop(1, 'rgba(40,24,10,0.3)'); g.fillStyle = dirt; g.fillRect(0, 0, W, H);
  g.restore();
}
// the moulded frame: a band in its own colour with a light top edge and a dark lower edge, then a gilt bead inside
function frame(g, h, P, W, H, F, col) {
  const a = inset(P, W, H, F * 0.25), b = inset(P, W, H, F), c = inset(P, W, H, F * 1.28);
  g.save(); path(g, a); g.lineWidth = F * 0.9; g.strokeStyle = 'rgba(0,0,0,0.35)'; g.stroke();
  path(g, a); path(g, b); g.restore();
  g.save(); g.beginPath(); a.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); [...b].reverse().forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath();
  const fg = g.createLinearGradient(0, 0, 0, H); fg.addColorStop(0, col[0]); fg.addColorStop(1, col[1]); g.fillStyle = fg; g.fill('evenodd'); g.restore();
  g.save(); path(g, a); g.lineWidth = 3; g.strokeStyle = 'rgba(255,240,210,0.35)'; g.stroke(); path(g, b); g.lineWidth = 4; g.strokeStyle = 'rgba(0,0,0,0.55)'; g.stroke(); g.restore();
  g.save(); path(g, c); g.lineWidth = F * 0.16; g.strokeStyle = gold(g, H); g.stroke(); path(g, c); g.lineWidth = 2; g.strokeStyle = 'rgba(40,20,4,0.6)'; g.stroke(); g.restore();
  // in the height map: the band raised and rounded, the bead a little higher
  h.save(); h.beginPath(); a.forEach(([x, y], i) => (i ? h.lineTo(x, y) : h.moveTo(x, y))); h.closePath(); [...b].reverse().forEach(([x, y], i) => (i ? h.lineTo(x, y) : h.moveTo(x, y))); h.closePath();
  h.fillStyle = '#a0a0a0'; h.fill('evenodd'); path(h, inset(P, W, H, F * 0.62)); h.lineWidth = F * 0.32; h.strokeStyle = '#c4c4c4'; h.stroke(); path(h, c); h.lineWidth = F * 0.16; h.strokeStyle = '#d8d8d8'; h.stroke(); h.restore();
  return c;
}
// gold leaf: bands of light and dark across the face, as burnished leaf catches the sky and the ground
function gold(g, H, y0 = 0, y1 = H) {
  const gg = g.createLinearGradient(0, y0, 0, y1);
  [[0, '#fff7cf'], [0.22, '#f7d777'], [0.42, '#c38b2c'], [0.55, '#f0c860'], [0.7, '#fff0b0'], [0.86, '#b77a22'], [1, '#6e4410']].forEach(([t, c]) => gg.addColorStop(t, c));
  return gg;
}
// the wear: little chips at the rim where the paint is off and the wood shows
function wear(g, P, W, H, F) {
  const a = inset(P, W, H, F * 0.25);
  for (let i = 0; i < 26; i++) {
    const k = Math.floor(rnd() * a.length), [x, y] = a[k], r = 4 + rnd() * 10; g.fillStyle = rnd() < 0.5 ? 'rgba(150,104,58,0.8)' : 'rgba(110,72,36,0.8)';
    g.beginPath(); for (let j = 0; j < 6; j++) { const t = (j / 6) * Math.PI * 2, rr = r * (0.5 + rnd() * 0.6); j ? g.lineTo(x + Math.cos(t) * rr, y + Math.sin(t) * rr * 0.6) : g.moveTo(x + Math.cos(t) * rr, y + Math.sin(t) * rr * 0.6); } g.closePath(); g.fill();
  }
}
// a gilt scroll: a stem curling into a spiral, a leaf off it (drawn into a 100-unit box, mirrored by sx)
function scroll(g, h, x, y, s, sx, sy, H) {
  const draw = (G2, w0, col) => { G2.save(); G2.translate(x, y); G2.scale(s * sx, s * sy); G2.lineCap = 'round'; G2.lineJoin = 'round'; G2.strokeStyle = col; G2.lineWidth = w0;
    // a C-scroll standing upright: curls in at the top and the bottom, a leaf off the back
    G2.beginPath(); G2.moveTo(30, -40); G2.bezierCurveTo(18, -52, 2, -44, 6, -30); G2.bezierCurveTo(10, -14, 0, 14, 6, 30); G2.bezierCurveTo(2, 44, 18, 52, 30, 40); G2.bezierCurveTo(36, 32, 26, 24, 20, 32); G2.stroke();
    G2.beginPath(); G2.moveTo(30, -40); G2.bezierCurveTo(34, -32, 26, -24, 20, -32); G2.stroke();
    G2.beginPath(); G2.moveTo(7, 0); G2.bezierCurveTo(20, -6, 34, -2, 40, 8); G2.bezierCurveTo(28, 10, 16, 8, 7, 0); G2.stroke();
    G2.restore(); };
  draw(g, 15, 'rgba(30,14,4,0.75)'); draw(g, 9, gold(g, H, y - 40 * s, y + 60 * s)); draw(h, 11, '#b0b0b0');
}
// a gilt sprig: a stem sweeping in toward the name, leaves along it, a curl at its tip (drawn in a 120-unit run, mirrored by sx)
function sprig(g, h, x, y, s, sx, H) {
  const draw = (G2, w0, col, leafCol) => { G2.save(); G2.translate(x, y); G2.scale(s * sx, s); G2.lineCap = 'round'; G2.lineJoin = 'round'; G2.strokeStyle = col; G2.lineWidth = w0;
    G2.beginPath(); G2.moveTo(0, 6); G2.bezierCurveTo(30, -10, 70, -12, 104, 0); G2.bezierCurveTo(116, 6, 114, 18, 104, 18); G2.bezierCurveTo(96, 18, 96, 8, 104, 8); G2.stroke();
    G2.fillStyle = leafCol; for (const [lx, ly, a, up] of [[24, -2, -0.5, -1], [48, -8, -0.3, -1], [72, -9, -0.15, -1], [36, 2, 0.5, 1], [60, -2, 0.35, 1]]) { G2.save(); G2.translate(lx, ly); G2.rotate(a + up * 0.6); G2.beginPath(); G2.ellipse(0, up * 9, 5.5, 11, 0, 0, Math.PI * 2); G2.fill(); G2.stroke(); G2.restore(); }
    G2.restore(); };
  draw(g, 9, 'rgba(30,14,4,0.75)', 'rgba(30,14,4,0.75)'); draw(g, 4.5, gold(g, H, y - 30 * s, y + 30 * s), gold(g, H, y - 30 * s, y + 30 * s)); draw(h, 6, '#b0b0b0', '#a8a8a8');
}
// the name: a two-tone block shade down and to the right, a dark outline, a gilt (or cream) face with burnished bands
function word(g, h, gl, text, x, y, px, { font = DISPLAY, gilt = true, face = ['#fbf0d4', '#e6cf9c'], shade = ['#3a160a', '#140804'], maxW = 9999, arc = 0, track = 0, raise = '#cfcfcf' } = {}) {
  g.save(); g.font = `${px}px ${font}`; g.textBaseline = 'alphabetic'; g.textAlign = 'left';
  const chars = [...text], ws = chars.map((ch) => g.measureText(ch).width + track), tot = ws.reduce((a, b) => a + b, 0) - track, k = Math.min(1, maxW / tot);
  const place = (fn) => { let u = -tot / 2; chars.forEach((ch, i) => { const cx = u + ws[i] / 2; u += ws[i]; const a = arc ? cx / arc : 0; fn(ch, x + (arc ? Math.sin(a) * arc : cx) * k, y - (arc ? (1 - Math.cos(a)) * arc : 0), a, ws[i] - track); }); };
  const each = (G2, fn) => place((ch, cx, cy, a, w) => { G2.save(); G2.translate(cx, cy); G2.rotate(a); G2.scale(k, 1); G2.font = `${px}px ${font}`; G2.textAlign = 'center'; G2.textBaseline = 'alphabetic'; fn(G2, ch); G2.restore(); });
  const d = Math.max(4, Math.round(px * 0.075));
  each(g, (G2, ch) => { G2.lineJoin = 'round'; for (let i = d; i >= 1; i--) { const t = i / d; G2.fillStyle = t > 0.5 ? shade[1] : shade[0]; G2.strokeStyle = G2.fillStyle; G2.lineWidth = px * 0.06; G2.strokeText(ch, i * 0.55, i); G2.fillText(ch, i * 0.55, i); } G2.lineWidth = px * 0.07; G2.strokeStyle = shade[1]; G2.strokeText(ch, 0, 0); });
  each(g, (G2, ch) => { G2.fillStyle = gilt ? gold(G2, px, -px * 0.78, px * 0.06) : (() => { const fg = G2.createLinearGradient(0, -px * 0.78, 0, 0); fg.addColorStop(0, face[0]); fg.addColorStop(1, face[1]); return fg; })(); G2.fillText(ch, 0, 0);
    if (gilt) { G2.globalAlpha = 0.5; G2.lineWidth = Math.max(1.5, px * 0.012); G2.strokeStyle = '#fffbe6'; G2.strokeText(ch, -px * 0.006, -px * 0.01); G2.globalAlpha = 1; } });
  each(h, (G2, ch) => { G2.fillStyle = raise; G2.fillText(ch, 0, 0); });
  if (gilt && gl) each(gl, (G2, ch) => { G2.fillStyle = '#fff'; G2.fillText(ch, 0, 0); });
  g.restore();
  return tot * k;
}
// a small word in brush script between two painted rules
function lead(g, h, text, x, y, px, col, W) {
  g.save(); g.font = `${px}px ${SCRIPT}`; g.textAlign = 'center'; const w = g.measureText(text).width;
  g.fillStyle = 'rgba(0,0,0,0.55)'; g.fillText(text, x + px * 0.04, y + px * 0.06); g.fillStyle = col; g.fillText(text, x, y);
  g.strokeStyle = col; g.lineCap = 'round'; g.lineWidth = Math.max(3, px * 0.07);
  for (const s of [-1, 1]) { const x0 = x + s * (w / 2 + px * 0.35), x1 = x + s * Math.min(w / 2 + px * 1.7, W * 0.3); g.beginPath(); g.moveTo(x0, y - px * 0.28); g.lineTo(x1, y - px * 0.28); g.stroke(); g.beginPath(); g.arc(x1 + s * px * 0.12, y - px * 0.28, px * 0.07, 0, Math.PI * 2); g.fillStyle = col; g.fill(); }
  h.save(); h.font = `${px}px ${SCRIPT}`; h.textAlign = 'center'; h.fillStyle = '#9a9a9a'; h.fillText(text, x, y); h.restore();
  g.restore();
}

// ---- the relief: the height map turned into a normal map (x, y in red and green, gloss in blue; z is rebuilt in the shader)
function normals(hc, glc, strength) {
  const W = hc.width, H = hc.height, hd = hc.getContext('2d').getImageData(0, 0, W, H).data, gd = glc.getContext('2d').getImageData(0, 0, W, H).data;
  const out = document.createElement('canvas'); out.width = W; out.height = H; const og = out.getContext('2d'), im = og.createImageData(W, H), o = im.data;
  const at = (x, y) => hd[((Math.min(H - 1, Math.max(0, y)) * W) + Math.min(W - 1, Math.max(0, x))) * 4] / 255;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const dx = (at(x + 1, y - 1) + 2 * at(x + 1, y) + at(x + 1, y + 1)) - (at(x - 1, y - 1) + 2 * at(x - 1, y) + at(x - 1, y + 1));
    const dy = (at(x - 1, y + 1) + 2 * at(x, y + 1) + at(x + 1, y + 1)) - (at(x - 1, y - 1) + 2 * at(x, y - 1) + at(x + 1, y - 1));
    let nx = -dx * strength, ny = dy * strength, nz = 1; const L = Math.hypot(nx, ny, nz); nx /= L; ny /= L; nz /= L;
    const i = (y * W + x) * 4; o[i] = (nx * 0.5 + 0.5) * 255; o[i + 1] = (ny * 0.5 + 0.5) * 255; o[i + 2] = gd[i]; o[i + 3] = 255;   // gloss in blue; alpha stays solid (a canvas drops the colour of clear pixels)
  }
  og.putImageData(im, 0, 0); return out;
}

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

// the boards: shape, ground, frame, whether the name is gilt, the small word above it, and the picture that stands on top
const BOARD = {
  records: { shape: 'crest', ground: ['#6e1f18', '#3a0c08'], frame: ['#e9d9b0', '#b8a072'], gilt: true, lead: 'Hall of', name: 'Records', emblem: 'book' },
  jeweler: { shape: 'scallop', ground: ['#145238', '#08261a'], frame: ['#2a1a0e', '#140a04'], gilt: true, lead: 'The', name: 'Jeweler', emblem: 'ring' },
  clothes: { shape: 'crest', ground: ['#2c3c6c', '#151f40'], frame: ['#e9d9b0', '#b8a072'], gilt: true, name: 'Bramble & Bolt', emblem: 'hat' },
  yard: { shape: 'pennant', ground: ['#3e5c22', '#1e300c'], frame: ['#e9d9b0', '#b8a072'], gilt: false, lead: 'Training', name: 'Yard', emblem: 'target' },
  lectern: { shape: 'arch', ground: ['#3a2a66', '#191032'], frame: ['#2a1a0e', '#140a04'], gilt: true, lead: 'The', name: 'Lectern', emblem: 'openbook' },
  porch: { shape: 'oval', ground: ['#7c4a22', '#45260e'], frame: ['#e9d9b0', '#b8a072'], gilt: true, lead: 'Dressing', name: 'Porch', emblem: 'mirror' },
  welcome: { shape: 'arch', ground: ['#6a4220', '#3a2210'], frame: ['#2a1a0e', '#140a04'], gilt: true, lead: 'welcome to', name: 'Thimblewick', emblem: 'toad', wide: true },
  cashier: { shape: 'chamfer', ground: ['#6e1f18', '#3a0c08'], frame: ['#2a1a0e', '#140a04'], gilt: true, name: 'Cashier', emblem: 'coins' },
  range: { shape: 'pennant', ground: ['#7a2a1c', '#3e120a'], frame: ['#e9d9b0', '#b8a072'], gilt: true, lead: 'Firing', name: 'Range', emblem: 'target' },   // (NOTES 323)
};
for (const m of [6, 12, 16, 25]) BOARD['lane' + m] = { shape: 'chamfer', ground: ['#5a3e26', '#2e1e10'], frame: ['#2a1a0e', '#140a04'], gilt: false, name: `${m} m` };   // the lane boards at the range
export const boardOf = (style) => BOARD[style];

export function paintFancy(style, o) {
  const B = BOARD[style]; if (!B) return null;
  SEED = (o.seed || 1) * 7919 + 13;
  const W = (o.w || 1000) * 2, H = (o.h || 260) * 2 * (B.shape === 'crest' ? 1.18 : 1);
  const mk = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; };
  const c = mk(), hc = mk(), glc = mk(), g = c.getContext('2d'), h = hc.getContext('2d'), gl = glc.getContext('2d');
  const P = outline(B.shape, W, H);
  h.fillStyle = '#000'; h.fillRect(0, 0, W, H); path(h, P); h.fillStyle = '#5a5a5a'; h.fill();
  ground(g, P, W, H, B.ground);
  const F = Math.min(W, H) * 0.075, inner = frame(g, h, P, W, H, F, B.frame);
  wear(g, P, W, H, F);
  path(gl, inner); gl.lineWidth = F * 0.16; gl.strokeStyle = '#fff'; gl.stroke();
  // the space inside the frame the lettering fills
  const ys = inner.map((p) => p[1]), xs = inner.map((p) => p[0]), top = B.shape === 'crest' ? H * 0.3 : B.shape === 'arch' ? H * 0.3 : Math.min(...ys), bot = Math.max(...ys), left = Math.min(...xs), right = Math.max(...xs);
  const pad = B.shape === 'pill' || B.shape === 'oval' ? (bot - top) * 0.55 : B.shape === 'pennant' ? (bot - top) * 0.5 : F * 1.5;
  const L = B.lead || null, name = B.name || o.text || '';
  const cream = B.gilt ? '#f4e2b4' : '#fbf0d4', span = bot - top;
  const npx = span * (L ? 0.62 : 0.74), base = L ? top + span * 0.9 : top + span * 0.82;
  const arc = B.shape === 'arch' ? W * 2.4 : 0;   // only the arched boards bend their lettering, gently
  if (L) lead(g, h, L, W / 2, top + span * 0.27, span * 0.3, cream, W);
  const wordW = word(g, h, gl, name, W / 2, base, npx, { gilt: B.gilt, maxW: right - left - pad * 2, arc, track: npx * 0.02 });
  // scrolls in the corners, where there is room
  if (B.shape !== 'pill' && B.shape !== 'oval' && B.shape !== 'pennant') { const s = span / 260, nw = wordW, room = (right - left - nw) / 2 - F * 0.6; if (room > 90 * s) for (const [sx, x] of [[1, left + F * 0.55], [-1, right - F * 0.55]]) sprig(g, h, x, base - npx * 0.32, Math.min(s * 1.3, room / 120), sx, H); }
  // soften the height map so edges are rounded, then make the normals
  const hb = mk(), hbg = hb.getContext('2d'); hbg.filter = `blur(${Math.max(1.5, H * 0.004)}px)`; hbg.drawImage(hc, 0, 0);
  const nm = normals(hb, glc, 3.4);
  return { canvas: c, normal: nm, draw: null, outline: P, emblem: B.emblem, crest: B.shape === 'crest' };
}
