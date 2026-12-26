// The village's signs, painted rather than typed: each is drawn once on a canvas (a shaped board, its own lettering in
// the village's storybook serif, trim, nails, bulbs) and hung as a quad. The casino's marquee keeps its canvas and
// chases its bulbs round the rim.
import { bakeStatic } from './bake.js';
import * as THREE from 'three';
import { G } from './render.js';
import { paintFancy, DISPLAY, SCRIPT } from './sign_art.js';
import { toonMaterial } from './render.js';
import { CLASSES } from './classes.js';
import { Meta } from './meta.js';

const SERIF = '"Fraunces", Georgia, serif', ROUND = '"Nunito", Arial, sans-serif';
export const signFontsReady = () => (document.fonts && document.fonts.load ? Promise.all(['900 80px Fraunces', 'italic 600 40px Fraunces', '800 30px Nunito', '40px "Big Shoulders Display"', '80px Sancreek', '80px Yesteryear'].map((f) => document.fonts.load(f))).catch(() => {}) : Promise.resolve());

// ---- painting helpers
const rr = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
function grain(g, x, y, w, h, base, dark, seed = 1) {
  const gr = g.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, base[0]); gr.addColorStop(0.5, base[1]); gr.addColorStop(1, base[2]); g.fillStyle = gr; g.fill();
  g.save(); g.clip(); g.globalAlpha = 0.16; g.strokeStyle = dark; g.lineWidth = 2;
  for (let i = 0; i < h / 7; i++) { const yy = y + i * 7 + Math.sin(i * 1.7 + seed) * 2; g.beginPath(); g.moveTo(x, yy); for (let k = 0; k <= 12; k++) g.lineTo(x + (w * k) / 12, yy + Math.sin(k * 0.9 + i * 0.6 + seed) * 2.5); g.stroke(); }
  g.globalAlpha = 0.22; for (let i = 0; i < 5; i++) { const cx = x + w * ((i * 0.37 + seed * 0.13) % 1), cy = y + h * ((i * 0.61 + 0.2) % 1); g.beginPath(); g.ellipse(cx, cy, 14, 6, 0, 0, Math.PI * 2); g.stroke(); }
  g.restore();
}
function nail(g, x, y) { const r = g.createRadialGradient(x - 2, y - 2, 1, x, y, 7); r.addColorStop(0, '#e8d8b0'); r.addColorStop(0.5, '#8a7a5a'); r.addColorStop(1, '#3a3020'); g.fillStyle = r; g.beginPath(); g.arc(x, y, 6, 0, Math.PI * 2); g.fill(); }
// lettering: a painted word with a soft shadow, an outline, and a gradient fill
function letter(g, text, x, y, px, { fill = ['#fff3d0', '#f0c860'], stroke = '#3a1e0c', sw = 0.12, font = `900 ${px}px ${SERIF}`, shadow = 'rgba(0,0,0,0.45)', maxW = 9999, track = 0 } = {}) {
  g.font = font; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
  if ('letterSpacing' in g) g.letterSpacing = track + 'px';
  let k = 1; const w = g.measureText(text).width; if (w > maxW) { k = maxW / w; }
  g.save(); g.translate(x, y); g.scale(k, 1);
  g.fillStyle = shadow; g.fillText(text, px * 0.03, px * 0.07);
  if (stroke) { g.lineJoin = 'round'; g.lineWidth = px * sw; g.strokeStyle = stroke; g.strokeText(text, 0, 0); }
  const gr = g.createLinearGradient(0, -px * 0.8, 0, px * 0.1); gr.addColorStop(0, fill[0]); gr.addColorStop(1, fill[1] || fill[0]); g.fillStyle = gr; g.fillText(text, 0, 0);
  g.restore(); if ('letterSpacing' in g) g.letterSpacing = '0px';
}
function toadstool(g, x, y, s) {
  g.save(); g.translate(x, y); g.scale(s, s);
  g.fillStyle = '#fbf2dc'; g.beginPath(); g.moveTo(-16, 0); g.quadraticCurveTo(-20, 44, -26, 58); g.lineTo(26, 58); g.quadraticCurveTo(20, 44, 16, 0); g.fill();
  g.strokeStyle = '#5a2a14'; g.lineWidth = 4; g.stroke();
  const cg = g.createLinearGradient(0, -60, 0, 6); cg.addColorStop(0, '#ff5a46'); cg.addColorStop(1, '#a81c14'); g.fillStyle = cg;
  g.beginPath(); g.moveTo(-70, 6); g.bezierCurveTo(-70, -70, 70, -70, 70, 6); g.quadraticCurveTo(0, 18, -70, 6); g.fill(); g.lineWidth = 5; g.stroke();
  g.fillStyle = '#fff6e4'; for (const [sx, sy, r] of [[-38, -14, 10], [-8, -38, 12], [28, -22, 9], [48, -2, 6], [-56, -2, 6], [8, -8, 6]]) { g.beginPath(); g.arc(sx, sy, r, 0, Math.PI * 2); g.fill(); }
  g.restore();
}

// ---- the boards
function paint(kind, o) {
  if (kind === 'wood' && o.style) { const F = paintFancy(o.style, o); if (F) return F; }   // each station's own sign (NOTES 140)
  const c = document.createElement('canvas'), g = c.getContext('2d'); let draw = null;
  if (kind === 'marquee') {
    c.width = 1400; c.height = 720;
    const base = document.createElement('canvas'); base.width = c.width; base.height = c.height; const b = base.getContext('2d');
    // an arched board: square shoulders, a round crown
    const shape = (gg, inset) => { const x0 = 40 + inset, x1 = 1360 - inset, y1 = 680 - inset, top = 250 + inset; gg.beginPath(); gg.moveTo(x0, y1 - 30); gg.lineTo(x0, top + 70); gg.quadraticCurveTo(x0, top, x0 + 90, top - 10); gg.bezierCurveTo(400, 70 + inset, 1000, 70 + inset, x1 - 90, top - 10); gg.quadraticCurveTo(x1, top, x1, top + 70); gg.lineTo(x1, y1 - 30); gg.quadraticCurveTo(x1, y1, x1 - 30, y1); gg.lineTo(x0 + 30, y1); gg.quadraticCurveTo(x0, y1, x0, y1 - 30); gg.closePath(); };
    shape(b, 0); const og = b.createLinearGradient(0, 80, 0, 680); og.addColorStop(0, '#6a3a1a'); og.addColorStop(1, '#3a1e0c'); b.fillStyle = og; b.fill();
    shape(b, 18); const rg = b.createLinearGradient(0, 100, 0, 660); rg.addColorStop(0, '#b8281e'); rg.addColorStop(0.6, '#8a1612'); rg.addColorStop(1, '#5e0c0a'); b.fillStyle = rg; b.fill();
    b.lineWidth = 6; b.strokeStyle = '#f0c860'; b.stroke(); shape(b, 34); b.lineWidth = 2.5; b.strokeStyle = 'rgba(240,200,96,0.7)'; b.stroke();
    // a soft sheen across the lacquer
    b.save(); shape(b, 18); b.clip(); const sh = b.createLinearGradient(0, 120, 0, 420); sh.addColorStop(0, 'rgba(255,255,255,0.18)'); sh.addColorStop(1, 'rgba(255,255,255,0)'); b.fillStyle = sh; b.fillRect(0, 0, 1400, 420); b.restore();
    toadstool(b, 700, 190, 1.25);
    letter(b, 'The Lucky', 700, 345, 88, { font: `88px ${SCRIPT}`, fill: ['#fff3d0', '#f6d88a'], stroke: '#3a0c08', sw: 0.08 });
    letter(b, 'Toadstool', 700, 540, 196, { font: `196px ${DISPLAY}`, fill: ['#fff2b8', '#e8a83a'], stroke: '#3a0c08', sw: 0.11, maxW: 1120, track: 4 });
    for (const sx of [190, 1210]) { b.fillStyle = '#f0c860'; b.font = `900 64px ${SERIF}`; b.textAlign = 'center'; b.fillText('♦', sx, 470); }
    // the bulbs round the rim: their places along the outline
    const pts = []; { const P = new Path2D(); const tmp = document.createElement('canvas').getContext('2d'); void tmp; const L = [];
      const seg = (x0, y0, x1, y1, n) => { for (let i = 0; i < n; i++) L.push([x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n]); };
      seg(66, 650, 66, 330, 7); for (let i = 0; i <= 26; i++) { const t = i / 26, x = 66 + (1334 - 66) * t, y = 320 - Math.sin(t * Math.PI) * 196 - (t < 0.08 || t > 0.92 ? 0 : 0); L.push([x, y]); } seg(1334, 330, 1334, 650, 7); seg(1334, 654, 66, 654, 24);
      void P; pts.push(...L); }
    draw = (phase) => {
      g.clearRect(0, 0, c.width, c.height); g.drawImage(base, 0, 0);
      pts.forEach(([x, y], i) => { const on = (i + phase) % 3 !== 0; const r = g.createRadialGradient(x, y, 1, x, y, on ? 20 : 9); r.addColorStop(0, on ? '#fffbe8' : '#8a6a3a'); r.addColorStop(0.35, on ? '#ffd870' : '#5a4020'); r.addColorStop(1, on ? 'rgba(255,190,80,0)' : 'rgba(60,40,20,0)'); g.fillStyle = r; g.beginPath(); g.arc(x, y, on ? 20 : 9, 0, Math.PI * 2); g.fill(); });
    };
    draw(0);
  } else if (kind === 'wood') {
    const W = o.w || 900, H = o.h || 300; c.width = W; c.height = H;
    // a plank with notched ends, hung from two rings
    const shape = (gg, i) => { const n = Math.min(40, H * 0.16); gg.beginPath(); gg.moveTo(n + i, i); gg.lineTo(W - n - i, i); gg.lineTo(W - i, H / 2); gg.lineTo(W - n - i, H - i); gg.lineTo(n + i, H - i); gg.lineTo(i, H / 2); gg.closePath(); };
    shape(g, 4); g.fillStyle = '#3a2412'; g.fill(); shape(g, 12); grain(g, 12, 12, W - 24, H - 24, o.wood || ['#a8743e', '#8a5a2e', '#6e4422'], '#3a2210', o.seed || 1);
    shape(g, 24); g.lineWidth = 3; g.strokeStyle = 'rgba(255,230,180,0.35)'; g.stroke();
    nail(g, 46, H / 2); nail(g, W - 46, H / 2);
    if (o.sub) { letter(g, o.text, W / 2, H * 0.56, H * 0.36, { fill: o.fill || ['#fff6e0', '#f2d9a0'], maxW: W - 150 }); letter(g, o.sub, W / 2, H * 0.84, H * 0.15, { font: `italic 600 ${H * 0.15}px ${SERIF}`, fill: ['#f6e2b8'], stroke: '#3a2210', sw: 0.12, maxW: W - 170 }); }
    else letter(g, o.text, W / 2, H * 0.66, H * 0.46, { fill: o.fill || ['#fff6e0', '#f2d9a0'], maxW: W - 150 });
    if (o.leaves) { for (const sx of [70, W - 70]) for (let k = 0; k < 5; k++) { g.save(); g.translate(sx + (k - 2) * 12, 18 + (k % 2) * 6); g.rotate((k - 2) * 0.4); g.fillStyle = k % 2 ? '#5c8e3a' : '#76a844'; g.beginPath(); g.ellipse(0, 0, 18, 8, 0, 0, Math.PI * 2); g.fill(); g.restore(); } }
  } else if (kind === 'spore') {
    // the Mycelarium (NOTES 113): an arched board of dark teal, a pale glowing mushroom on its crown, spores drifting
    // round it, and the bench's name. Drawn once; the spores pulse slowly (draw).
    c.width = 1400; c.height = 720;
    const base = document.createElement('canvas'); base.width = c.width; base.height = c.height; const b = base.getContext('2d');
    const shape = (gg, inset) => { const x0 = 40 + inset, x1 = 1360 - inset, y1 = 680 - inset, top = 250 + inset; gg.beginPath(); gg.moveTo(x0, y1 - 30); gg.lineTo(x0, top + 70); gg.quadraticCurveTo(x0, top, x0 + 120, top - 40); gg.quadraticCurveTo(700, 40 + inset * 1.4, x1 - 120, top - 40); gg.quadraticCurveTo(x1, top, x1, top + 70); gg.lineTo(x1, y1 - 30); gg.quadraticCurveTo(x1, y1, x1 - 30, y1); gg.lineTo(x0 + 30, y1); gg.quadraticCurveTo(x0, y1, x0, y1 - 30); gg.closePath(); };
    shape(b, 0); const og = b.createLinearGradient(0, 80, 0, 680); og.addColorStop(0, '#3a2a1a'); og.addColorStop(1, '#1e140c'); b.fillStyle = og; b.fill();
    shape(b, 18); const rg = b.createLinearGradient(0, 100, 0, 660); rg.addColorStop(0, '#1f5a52'); rg.addColorStop(0.6, '#163f3a'); rg.addColorStop(1, '#0d2824'); b.fillStyle = rg; b.fill();
    b.lineWidth = 6; b.strokeStyle = '#9affc8'; b.stroke(); shape(b, 34); b.lineWidth = 2.5; b.strokeStyle = 'rgba(154,255,200,0.55)'; b.stroke();
    // the mushroom: a pale stem, a glowing cap with darker gills under it
    b.save(); b.translate(700, 200);
    const halo = b.createRadialGradient(0, -20, 10, 0, -20, 170); halo.addColorStop(0, 'rgba(160,255,210,0.55)'); halo.addColorStop(1, 'rgba(160,255,210,0)'); b.fillStyle = halo; b.fillRect(-200, -200, 400, 320);
    b.fillStyle = '#eef7e8'; b.beginPath(); b.moveTo(-18, 0); b.quadraticCurveTo(-24, 50, -30, 66); b.lineTo(30, 66); b.quadraticCurveTo(24, 50, 18, 0); b.fill(); b.strokeStyle = '#0d2824'; b.lineWidth = 4; b.stroke();
    const cg = b.createLinearGradient(0, -80, 0, 8); cg.addColorStop(0, '#d8fff0'); cg.addColorStop(1, '#6ad9b0'); b.fillStyle = cg;
    b.beginPath(); b.moveTo(-86, 8); b.bezierCurveTo(-86, -86, 86, -86, 86, 8); b.quadraticCurveTo(0, 22, -86, 8); b.fill(); b.lineWidth = 5; b.stroke();
    b.strokeStyle = 'rgba(13,40,36,0.5)'; b.lineWidth = 2; for (let k = -5; k <= 5; k++) { b.beginPath(); b.moveTo(k * 14, 14); b.lineTo(k * 6, 4); b.stroke(); }
    b.restore();
    letter(b, 'The Mycelarium', 700, 372, 92, { font: `92px ${SCRIPT}`, fill: ['#e8fff4', '#b8f5d8'], stroke: '#0a1f1c', sw: 0.08 });
    letter(b, 'Mutation Bench', 700, 560, 170, { font: `170px ${DISPLAY}`, fill: ['#f2fff8', '#8affc1'], stroke: '#0a1f1c', sw: 0.11, maxW: 1140, track: 4 });
    // drifting spores: fixed places, each glowing a little brighter in turn
    let sd = 5; const rnd = () => ((sd = (sd * 16807) % 2147483647) / 2147483647), spores = Array.from({ length: 34 }, () => [120 + rnd() * 1160, 260 + rnd() * 380, 4 + rnd() * 7]);
    draw = (phase) => {
      g.clearRect(0, 0, c.width, c.height); g.drawImage(base, 0, 0);
      g.save(); shape(g, 18); g.clip();
      spores.forEach(([x, y, r], i) => { const on = (i + phase) % 3 === 0, rr2 = r * (on ? 2.4 : 1.6); const gr = g.createRadialGradient(x, y, 0, x, y, rr2); gr.addColorStop(0, on ? 'rgba(220,255,235,0.95)' : 'rgba(170,255,210,0.55)'); gr.addColorStop(1, 'rgba(140,255,200,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, rr2, 0, Math.PI * 2); g.fill(); });
      g.restore();
    };
    draw(0);
  } else if (kind === 'stone') {
    const W = 1100, H = 320; c.width = W; c.height = H;
    rr(g, 8, 8, W - 16, H - 16, 26); const sg = g.createLinearGradient(0, 0, 0, H); sg.addColorStop(0, '#b8b0a2'); sg.addColorStop(1, '#8a8274'); g.fillStyle = sg; g.fill();
    g.save(); g.clip(); g.globalAlpha = 0.12; for (let i = 0; i < 260; i++) { g.fillStyle = i % 2 ? '#fff' : '#2a2620'; g.fillRect((i * 97) % W, (i * 53) % H, 3 + (i % 4), 2); } g.globalAlpha = 0.5; g.fillStyle = '#5c7a3a'; for (let i = 0; i < 18; i++) { g.beginPath(); g.ellipse(20 + i * 8 + (i % 3) * 6, H - 20 - (i % 4) * 8, 18, 10, 0.3, 0, Math.PI * 2); g.fill(); g.beginPath(); g.ellipse(W - 30 - i * 7, 22 + (i % 3) * 7, 14, 8, -0.4, 0, Math.PI * 2); g.fill(); } g.restore();
    rr(g, 30, 30, W - 60, H - 60, 16); g.lineWidth = 6; g.strokeStyle = 'rgba(60,54,44,0.55)'; g.stroke(); rr(g, 34, 34, W - 60, H - 60, 16); g.lineWidth = 2; g.strokeStyle = 'rgba(255,255,255,0.35)'; g.stroke();
    // carved: a dark cut with a light lower lip
    const carve = (t, y, px, font) => { g.font = font; g.textAlign = 'center'; g.fillStyle = 'rgba(255,255,255,0.45)'; g.fillText(t, W / 2 + 2, y + 3); g.fillStyle = '#3e3830'; g.fillText(t, W / 2, y); };
    carve(o.text, 178, 120, `900 120px ${SERIF}`); carve(o.sub || '', 252, 44, `italic 600 44px ${SERIF}`);
  }
  return { canvas: c, draw };
}

// a painted sign, h cm tall, standing at a world point (three.js coordinates) and facing a direction in the ground plane
// ---- the hanging hardware and the trade figure on top (NOTES 165)
const IRON = 0x24201c;
function ironMat() { return toonMaterial({ color: IRON }); }
// a wrought-iron rail with a curl at each end and a ball finial, centred on (0, 0) in the board's plane
function rail(w, r) {
  const grp = new THREE.Group(), m = ironMat(), tube = (pts, rad) => grp.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 48, rad, 8), m));
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(r, r, w, 10), m); bar.rotation.z = Math.PI / 2; grp.add(bar);
  const spiral = (cx, cy, R0, turns, s, a0) => { const pts = []; for (let i = 0; i <= 48; i++) { const t = i / 48, a = a0 + s * t * turns * Math.PI * 2, rr = R0 * (1 - t * 0.72); pts.push(new THREE.Vector3(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, 0)); } return pts; };
  for (const s of [-1, 1]) {
    // the end of the bar curls up and back in on itself, a tighter curl under it hangs down: an S of flat iron
    const R1 = w * 0.05; tube(spiral(s * (w / 2), R1, R1, 1.15, s, -Math.PI / 2), r * 0.85);
    const R2 = w * 0.035; tube(spiral(s * (w / 2 - R2 * 0.2), -R2, R2, 1.0, -s, Math.PI / 2), r * 0.7);
    // and a small C-scroll each side of the middle, cradling the figure
    const pts = []; for (let i = 0; i <= 24; i++) { const t = i / 24, a = Math.PI * (0.1 + 1.25 * t); pts.push(new THREE.Vector3(s * (w * 0.07 + Math.cos(a) * w * 0.04 * -1), Math.sin(a) * w * 0.035 + w * 0.035, 0)); } tube(pts, r * 0.6);
  }
  return grp;
}
// a chain of oval links from y0 down to y1 at x
function chain(x, y0, y1, r) {
  const grp = new THREE.Group(), m = ironMat(), L = r * 3.2, n = Math.max(2, Math.round((y0 - y1) / (L * 0.78)));
  for (let i = 0; i < n; i++) { const k = new THREE.Mesh(new THREE.TorusGeometry(r, r * 0.3, 6, 12), m); k.scale.set(0.7, 1.25, 1); k.position.set(x, y0 - (i + 0.5) * (y0 - y1) / n, 0); if (i % 2) k.rotation.y = Math.PI / 2; grp.add(k); }
  return grp;
}
const T = (col, glow = 0) => toonMaterial({ color: col, glow });
const add = (grp, geo, col, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, glow = 0) => { const m = new THREE.Mesh(geo, T(col, glow)); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); grp.add(m); return m; };
// each shop's trade figure, standing on the rail, built about 2 units tall around (0, 1)
const EMBLEM = {
  book(g) { add(g, new THREE.BoxGeometry(1.25, 1.65, 0.42), 0x8a1e1a, 0, 0.85, 0, 0, 0.35); add(g, new THREE.BoxGeometry(1.14, 1.55, 0.36), 0xf2e6c6, 0.07, 0.85, 0, 0, 0.35); add(g, new THREE.BoxGeometry(0.16, 1.66, 0.44), 0x5e1210, -0.6, 0.85, 0.22, 0, 0.35);
    for (const y of [0.3, 1.4]) add(g, new THREE.BoxGeometry(0.17, 0.12, 0.46), 0xe0b048, -0.6, y, 0.22, 0, 0.35); add(g, new THREE.BoxGeometry(0.12, 0.5, 0.02), 0xc8a040, 0.3, -0.05, 0.25, 0, 0.35, 0.1); },
  ring(g) { add(g, new THREE.TorusGeometry(0.62, 0.15, 12, 28), 0xe9b84a, 0, 0.75, 0); const gem = add(g, new THREE.OctahedronGeometry(0.42, 0), 0x2fbf7a, 0, 1.55, 0, 0, 0.4); gem.scale.set(1, 1.25, 1); add(g, new THREE.CylinderGeometry(0.3, 0.2, 0.18, 8), 0xe9b84a, 0, 1.3, 0); },
  hat(g) { const pts = []; for (let i = 0; i <= 18; i++) { const t = i / 18; pts.push(new THREE.Vector2(0.66 * (1 - t) ** 1.1, t * 1.7)); } const c = add(g, new THREE.LatheGeometry(pts, 22), 0xc8392e, 0, 0.16, 0);
    const tip = []; for (let i = 0; i <= 12; i++) { const t = i / 12; tip.push(new THREE.Vector3(0.36 * Math.sin(t * 1.9), 1.82 + 0.28 * Math.sin(t * 1.3), 0)); } const tt = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(tip), 12, 0.07, 6), T(0xc8392e)); g.add(tt); void c;
    add(g, new THREE.CylinderGeometry(0.62, 0.66, 0.16, 22), 0x3a2a1a, 0, 0.32, 0); add(g, new THREE.BoxGeometry(0.2, 0.2, 0.05), 0xe0b048, 0, 0.32, 0.64); add(g, new THREE.TorusGeometry(0.74, 0.14, 8, 26), 0xf2e2bc, 0, 0.14, 0, Math.PI / 2); add(g, new THREE.SphereGeometry(0.13, 10, 8), 0xf2e2bc, 0.36 * Math.sin(1.9), 1.82 + 0.28 * Math.sin(1.3), 0); },
  target(g) { [[0xf2e6c6, 0.85], [0xc8392e, 0.68], [0xf2e6c6, 0.5], [0xc8392e, 0.32], [0xf2c24a, 0.15]].forEach(([c, r], i) => add(g, new THREE.CylinderGeometry(r, r, 0.12, 28), c, 0, 0.95, i * 0.012, Math.PI / 2)); add(g, new THREE.CylinderGeometry(0.88, 0.88, 0.1, 28), 0x5a3a1e, 0, 0.95, -0.05, Math.PI / 2);
    const ar = new THREE.Group(); add(ar, new THREE.CylinderGeometry(0.035, 0.035, 1.1, 6), 0x8a5a2e, 0, 0.55, 0); for (const r of [0, Math.PI / 2]) add(ar, new THREE.BoxGeometry(0.02, 0.28, 0.22), 0xf2e6c6, 0, 1.0, 0, 0, r); ar.position.set(0.1, 1.05, 0.1); ar.rotation.set(-0.9, 0, -0.55); g.add(ar); },
  openbook(g) { for (const s of [-1, 1]) { add(g, new THREE.BoxGeometry(0.82, 0.06, 1.0), 0x4a2a6a, s * 0.4, 0.62, 0, 0, 0, s * 0.22); add(g, new THREE.BoxGeometry(0.76, 0.1, 0.92), 0xf2e6c6, s * 0.38, 0.69, 0, 0, 0, s * 0.22); }
    add(g, new THREE.CylinderGeometry(0.12, 0.2, 0.55, 8), 0x6a4020, 0, 0.28, 0); add(g, new THREE.CylinderGeometry(0.09, 0.09, 0.42, 8), 0xf6ecd0, 0.72, 0.95, 0); add(g, new THREE.SphereGeometry(0.09, 8, 6), 0xffc860, 0.72, 1.24, 0, 0, 0, 0, 1).scale.set(1, 1.7, 1); },
  mirror(g) { add(g, new THREE.TorusGeometry(0.55, 0.11, 10, 28), 0xd8a848, 0, 1.15, 0); add(g, new THREE.CylinderGeometry(0.5, 0.5, 0.05, 28), 0xdbeaf0, 0, 1.15, 0, Math.PI / 2); add(g, new THREE.CylinderGeometry(0.1, 0.13, 0.75, 8), 0x8a5a2e, 0, 0.3, 0); },
  toad(g) { const st = []; for (let i = 0; i <= 10; i++) { const t = i / 10; st.push(new THREE.Vector2(0.28 + 0.1 * Math.sin(t * Math.PI) - t * 0.06, t * 0.9)); } add(g, new THREE.LatheGeometry(st, 16), 0xf6ecd0, 0, 0, 0);
    const cap = add(g, new THREE.SphereGeometry(0.9, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), 0xd4443a, 0, 0.82, 0); cap.scale.set(1, 0.72, 1);
    for (const [a, b, r] of [[0.4, 0.5, 0.13], [-0.35, 0.4, 0.11], [0.0, 0.75, 0.12], [0.6, 0.15, 0.08], [-0.62, 0.12, 0.09], [0.15, 0.35, 0.09]]) { const y = 0.82 + Math.sqrt(Math.max(0, 0.81 - a * a - 0.0)) * 0.72 * 0.98 - 0.02; add(g, new THREE.SphereGeometry(r, 8, 6), 0xfff6e4, a, Math.min(y, 0.82 + 0.72 * Math.sqrt(Math.max(0, 1 - (a * a + b * b * 0.2) / 0.81))), b * 0.8); } },
  coins(g) { for (let i = 0; i < 4; i++) add(g, new THREE.CylinderGeometry(0.42, 0.42, 0.13, 20), i % 2 ? 0xd8a840 : 0xf0c860, (i % 2) * 0.04 - 0.35, 0.07 + i * 0.14, 0); for (let i = 0; i < 6; i++) add(g, new THREE.CylinderGeometry(0.42, 0.42, 0.13, 20), i % 2 ? 0xd8a840 : 0xf0c860, 0.42 + (i % 2) * 0.03, 0.07 + i * 0.14, 0); },   // two stacks of coins
};

// (NOTES 491) the board over the Training Yard's gallery: each class's mark and your level with it, in chalk. redraw() when you come home
const MED = {}; const med = (id, then) => { if (MED[id]) return MED[id].complete && MED[id].naturalWidth ? MED[id] : (MED[id].addEventListener('load', then, { once: true }), null); const m = MED[id] = new Image(); m.addEventListener('load', then, { once: true }); m.src = `ui/cls/${id}.webp`; return null; };
function paintScore(again) {
  const c = document.createElement('canvas'), W = c.width = 1536, H = c.height = 520, g = c.getContext('2d'); let was = '';
  const draw = () => { const L = CLASSES.map((K) => [K, Meta.classOpen(K.id), Meta.clsLevel(K.id)]), pic = L.map(([K]) => med(K.id, () => { was = ''; draw(); again(); })), now = L.map(([K, op, lv], i) => K.id + op + lv + !!pic[i]).join(); if (now === was) return false; was = now;
    g.fillStyle = '#2c3833'; g.fillRect(0, 0, W, H); g.save(); let s = 9; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 46; i++) { g.globalAlpha = 0.03 + 0.04 * r(); g.fillStyle = i % 3 ? '#dfe8dc' : '#141b18'; g.save(); g.translate(r() * W, r() * H); g.rotate(-0.3 + r() * 0.5); g.beginPath(); g.ellipse(0, 0, 90 + 180 * r(), 12 + 26 * r(), 0, 0, 7); g.fill(); g.restore(); } g.restore();
    const cream = '#f4ead0', dusty = 'rgba(244,234,208,0.62)', cw = W / 7; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillStyle = cream; g.font = `900 52px ${SERIF}`; g.fillText('Your class levels', W / 2, 66);
    g.strokeStyle = dusty; g.lineCap = 'round'; for (const [x0, y0, x1, y1] of [[60, 92, W - 60, 90], ...Array.from({ length: 6 }, (_, i) => [cw * (i + 1), 122, cw * (i + 1) + 2, H - 40])]) { g.lineWidth = 4; g.beginPath(); g.moveTo(x0, y0); for (let k = 1; k <= 14; k++) g.lineTo(x0 + ((x1 - x0) * k) / 14 + (r() - 0.5) * 2.4, y0 + ((y1 - y0) * k) / 14 + (r() - 0.5) * 2.4); g.stroke(); }
    L.forEach(([K, op, lv], i) => { const x = cw * (i + 0.5); if (pic[i]) { g.save(); g.globalAlpha = op ? 1 : 0.3; if (!op) g.filter = 'grayscale(1)'; g.drawImage(pic[i], x - 78, 112, 156, 156); g.restore(); }
      g.fillStyle = op ? cream : dusty; let px = 37; g.font = `900 ${px}px ${SERIF}`; const w = g.measureText(K.name).width; if (w > cw - 22) g.font = `900 ${px = Math.floor((px * (cw - 22)) / w)}px ${SERIF}`; g.fillText(K.name, x, 316); if (op) { g.font = `900 132px ${SERIF}`; g.fillStyle = K.hex; g.fillText(String(lv), x, 452); } else { g.font = `800 34px ${ROUND}`; g.fillText('not open', x, 400); g.fillText('yet', x, 440); } });
    return true; };
  draw(); return { canvas: c, draw: null, redraw: draw };
}
export function makeSign(kind, o, at, face, h, glow = 0) {
  let tex0 = null; const P = kind === 'score' ? paintScore(() => { if (tex0) tex0.needsUpdate = true; }) : paint(kind, o), tex = new THREE.CanvasTexture(P.canvas); tex.colorSpace = THREE.NoColorSpace; tex.anisotropy = 8;
  if (P.normal) return makeBoard(P, tex, o, at, face, h);
  const mat = new THREE.ShaderMaterial({
    uniforms: { map: { value: tex }, fogColor: G.fogColor, fogParams: G.fogParams, uGlow: { value: glow }, uLit: G.litTint },
    vertexShader: 'varying vec2 vUv; varying vec3 vW; void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position,1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `uniform sampler2D map; uniform vec3 fogColor; uniform vec4 fogParams; uniform float uGlow; uniform vec4 uLit; varying vec2 vUv; varying vec3 vW;
      void main(){ vec4 t = texture2D(map, vUv); if (t.a < 0.5) discard; vec3 c = t.rgb * mix(uLit.rgb * 0.98, vec3(1.08), uGlow);
        float d = distance(vW, cameraPosition); float f = clamp(1.0 - exp(-max(d - fogParams.x, 0.0) * fogParams.y), 0.0, 1.0) * fogParams.w * (1.0 - uGlow * 0.7);
        gl_FragColor = vec4(mix(c, fogColor, f), 1.0); }`,
  });
  const back = new THREE.MeshBasicMaterial({ color: kind === 'stone' ? 0x8a8274 : kind === 'marquee' || kind === 'spore' ? 0x3a1e0c : 0x5a3a1e });
  const aspect = P.canvas.width / P.canvas.height, w = h * aspect, grp = new THREE.Group();
  const front = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); grp.add(front);
  if (P.outline) {   // a board with thickness, cut to the painted shape (NOTES 143): its edge and back are bare wood
    const k = h / P.canvas.height, sh = new THREE.Shape(P.outline.map(([x, y]) => new THREE.Vector2((x - P.canvas.width / 2) * k, (P.canvas.height / 2 - y) * k)));
    const T = Math.max(3, h * 0.07), geo = new THREE.ExtrudeGeometry(sh, { depth: T, bevelEnabled: true, bevelThickness: T * 0.25, bevelSize: T * 0.25, bevelSegments: 2, curveSegments: 4 });
    const wood = new THREE.MeshBasicMaterial({ color: 0x4a2e16 }), slab = new THREE.Mesh(geo, wood); slab.position.z = -T * 1.25 - 0.6; grp.add(slab);
    grp.userData.depth = T;
  } else { const rear = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.985, h * 0.97), back); rear.rotation.y = Math.PI; rear.position.z = -1.5; grp.add(rear); }
  tex0 = tex; if (P.redraw) grp.userData.redraw = () => { if (P.redraw()) tex.needsUpdate = true; };
  grp.position.copy(at); grp.rotation.y = Math.atan2(face.x, face.z);
  let t = 0, ph = 0;
  grp.userData.tick = P.draw ? (dt) => { t += dt; if (t > 0.16) { t = 0; ph = (ph + 1) % 3; P.draw(ph); tex.needsUpdate = true; } } : null;
  return grp;
}
// a hanging trade sign (NOTES 165): the painted board lit through its relief map, cut from a plank, hung on two chains
// from an iron rail, swinging a little; the shop's figure stands on the rail
function makeBoard(P, tex, o, at, face, h) {
  const nt = new THREE.CanvasTexture(P.normal); nt.colorSpace = THREE.NoColorSpace; nt.anisotropy = 8;
  const mat = new THREE.ShaderMaterial({
    uniforms: { map: { value: tex }, nmap: { value: nt }, fogColor: G.fogColor, fogParams: G.fogParams, sunDir: G.sunDir, litTint: G.litTint, shadowTint: G.shadowTint, uLit: { value: o.lit ? 1 : 0 } },
    vertexShader: 'varying vec2 vUv; varying vec3 vW; varying vec3 vX; varying vec3 vY; varying vec3 vZ; void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position,1.0); vW = w.xyz; vX = normalize(mat3(modelMatrix) * vec3(1,0,0)); vY = normalize(mat3(modelMatrix) * vec3(0,1,0)); vZ = normalize(mat3(modelMatrix) * vec3(0,0,1)); gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `uniform sampler2D map; uniform sampler2D nmap; uniform vec3 fogColor; uniform vec4 fogParams; uniform vec3 sunDir; uniform vec4 litTint; uniform vec4 shadowTint; uniform float uLit;
      varying vec2 vUv; varying vec3 vW; varying vec3 vX; varying vec3 vY; varying vec3 vZ;
      void main(){ vec4 t = texture2D(map, vUv); if (t.a < 0.5) discard; vec4 q = texture2D(nmap, vUv); vec2 nxy = q.xy * 2.0 - 1.0; vec3 nt = vec3(nxy, sqrt(max(0.0, 1.0 - dot(nxy, nxy)))); float gloss = q.b;
        vec3 n = normalize(vX * nt.x + vY * nt.y + vZ * nt.z);
        // the board's own light: the sun on its face (in shadow when it faces away, like the walls), and a carving light from
        // above-left-front so the relief always reads
        float face = max(uLit, smoothstep(-0.35, 0.35, dot(vZ, sunDir)));   // the title's sign is always in the light
        vec3 base = mix(t.rgb * mix(shadowTint.rgb, vec3(1.0), 0.45), t.rgb * litTint.rgb, face);
        vec3 key = normalize(-vX * 0.45 + vY * 0.75 + vZ * 0.55);
        float rel = dot(n, key) - dot(vZ, key);
        vec3 c = base * (1.0 + rel * 1.5);
        vec3 v = normalize(cameraPosition - vW), hv = normalize(key + v);
        c += gloss * vec3(1.0, 0.9, 0.62) * pow(max(dot(n, hv), 0.0), 28.0) * 0.55;   // gold leaf catches the light
        float d = distance(vW, cameraPosition); float f = clamp(1.0 - exp(-max(d - fogParams.x, 0.0) * fogParams.y), 0.0, 1.0) * fogParams.w;
        gl_FragColor = vec4(mix(c, fogColor, f), 1.0); }`,
  });
  const aspect = P.canvas.width / P.canvas.height, w = h * aspect, grp = new THREE.Group(), swing = new THREE.Group(), board = new THREE.Group();
  const front = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); board.add(front);
  const k = h / P.canvas.height, sh = new THREE.Shape(P.outline.map(([x, y]) => new THREE.Vector2((x - P.canvas.width / 2) * k, (P.canvas.height / 2 - y) * k)));
  const Td = Math.max(3, h * 0.08), geo = new THREE.ExtrudeGeometry(sh, { depth: Td, bevelEnabled: true, bevelThickness: Td * 0.25, bevelSize: Td * 0.22, bevelSegments: 2, curveSegments: 4 });
  const slab = new THREE.Mesh(geo, toonMaterial({ color: 0x3e2612 })); if (o.lit) slab.renderOrder = 1; slab.position.z = -Td * 1.25 - 0.6; board.add(slab);
  const back = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); back.rotation.y = Math.PI; back.position.z = -Td * 1.5 - 1.2; board.add(back);   // painted both sides, as hanging signs are
  // where the board's top edge is at the two chains
  const topAt = (x) => { let best = -1e9; const n = P.outline.length; for (let i = 0; i < n; i++) { const [ax, ay] = P.outline[i], [bx, by] = P.outline[(i + 1) % n]; const X0 = (ax - P.canvas.width / 2) * k, X1 = (bx - P.canvas.width / 2) * k; if ((X0 - x) * (X1 - x) <= 0 && X0 !== X1) { const t = (x - X0) / (X1 - X0), y = (P.canvas.height / 2 - (ay + (by - ay) * t)) * k; best = Math.max(best, y); } } return best > -1e9 ? best : h / 2; };
  const hang = o.hang !== false, cx = w * 0.34, railY = h / 2 + h * (o.railRise || 0.22), rr = Math.max(1, h * 0.03);
  if (hang) {
    const R = rail(w * 0.92, rr); R.position.set(0, railY, -Td * 0.7); grp.add(R);
    for (const s of [-1, 1]) { const y1 = topAt(s * cx); { const C = chain(s * cx, 0, y1 - railY + rr * 1.2, rr * 1.5); C.position.z = -Td * 0.7; swing.add(C); } const eye = new THREE.Mesh(new THREE.TorusGeometry(rr * 1.4, rr * 0.4, 6, 12), ironMat()); eye.position.set(s * cx, y1 - railY + rr * 0.8, -Td * 0.6); board.add(eye); eye.position.y -= -railY; }
    board.position.y = -railY; swing.add(board); grp.add(swing); swing.position.y = railY;
  } else grp.add(board);
  if (P.emblem && EMBLEM[P.emblem] && o.emblem !== false) {   // the shop's figure, standing on the rail (or the board's top)
    const e = new THREE.Group(); EMBLEM[P.emblem](e); const s = h * (o.emblemScale || 0.6); e.scale.setScalar(s);
    if (o.emblemOnBoard) { e.position.set(0, topAt(0) - h * 0.03, -Td * 0.7); board.add(e); } else { e.position.set(0, hang ? railY + rr : topAt(0), -Td * 0.7); grp.add(e); }   // on the board's crest, swinging with it
    e.traverse((m) => { if (m.isMesh) m.frustumCulled = false; });
  }
  grp.position.copy(at); grp.rotation.y = Math.atan2(face.x, face.z);
  let t = Math.random() * 10; const ph = Math.random() * 6;
  grp.userData.tick = hang ? (dt) => { t += dt; swing.rotation.x = Math.sin(t * 1.3 + ph) * 0.028 + Math.sin(t * 0.47 + ph * 2) * 0.012; } : null;
  grp.userData.depth = Td;
  if (hang) { swing.userData.apart = true; bakeStatic(swing); } bakeStatic(grp);   // some twenty-five pieces a sign, three or four draws
  return grp;
}
if (typeof window !== 'undefined') { window.__paintFancy = paintFancy; window.__makeSign = makeSign; }   // tests draw the signs flat
