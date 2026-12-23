// First-person hands, built from their bones and fitted to what they hold.
// A hand is a palm that wraps the back of what it holds, four fingers that curl round it in three joints each, and a
// thumb on the far side. Everything here is in gun coordinates (x forward, y right, z up), the same as guns.js, and is
// made as smooth swept bodies (sculptGeo), so the hands read as gloved hands rather than a stack of rods.
import { sweepPath, sweepSide, sculptGeo } from './guns.js';
import * as SD from './sdf.js';

const d2r = (d) => (d * Math.PI) / 180;
const clamp01 = (x) => Math.max(0, Math.min(1, x));
const sstep = (e0, e1, x) => { const t = clamp01((x - e0) / (e1 - e0)); return t * t * (3 - 2 * t); };
const sp = (v) => Math.sign(v) * Math.pow(Math.abs(v), 2 / 3);   // the grips are swept as squarish ovals (exponent 3)
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const len = (a) => Math.hypot(a[0], a[1], a[2]);
const nrm = (a) => mul(a, 1 / (len(a) || 1));
const mirror = (p) => [p[0], -p[1], p[2]];
const key = (pts) => pts.map((p) => p.map((v) => v.toFixed(2)).join(',')).join(';');

// The standard pistol grip every gun was first drawn around (guns.js grip(-2, 3.8, .., 11.4, 14, 5.4, 4)) and the
// trigger in front of it (guard(0.6, 3.6)).
export const STD_GRIP = { x: -2, z: 3.8, len: 11.4, rake: 14, th: 5.4, w: 4 };
export const STD_TRIG = { x: 4.2, z: 2.0 };

// Finger sizes [proximal, middle, distal] and radius at the knuckle. A gnome's gloved hand: short, thick fingers.
const FING = { index: [3.9, 2.6, 2.1, 1.55], middle: [4.0, 2.7, 2.2, 1.62], ring: [3.8, 2.5, 2.1, 1.55], pinky: [3.1, 2.1, 1.9, 1.38] };   // (NOTES 187: shorter and thicker, a gnome's stubby fingers; they were long thin sticks)
const THUMB = [3.3, 2.7, 1.8];   // proximal, distal, radius

// a finger (or thumb): one smooth tube through its joints, a little fuller at each knuckle, narrowing to a round tip
function fingerGeo(pts, joints, r0, r1) {
  const r = (t) => { let k = r0 + (r1 - r0) * t; for (const j of joints) k *= 1 + 0.08 * Math.exp(-(((t - j) / 0.05) ** 2)); return k; };
  return sculptGeo('hf' + key(pts) + '|' + joints.map((j) => j.toFixed(3)).join(',') + '|' + r0 + '|' + r1, () => sweepPath(pts, r, 14));
}
// joints at the cumulative lengths along a dense run of points: returns the fractions of the run's length
const along = (pts, marks) => { let T = 0; for (let i = 1; i < pts.length; i++) T += len(sub(pts[i], pts[i - 1])); return marks.map((m) => m / T); };
// keep a dense run up to arc length S (cutting the last step to land on it)
function cutRun(pts, S) {
  const out = [pts[0]]; let acc = 0;
  for (let i = 1; i < pts.length; i++) {
    const d = len(sub(pts[i], pts[i - 1]));
    if (acc + d >= S) { out.push(add(pts[i - 1], mul(sub(pts[i], pts[i - 1]), (S - acc) / d))); return out; }
    acc += d; out.push(pts[i]);
  }
  return out;
}
// Two bones from a fixed root A to a fixed end D: where the middle joint goes, bent toward `hint`. If D is out of reach
// the chain points straight at it and stops short (returned as the new end).
function twoBone(A, D, l1, l2, hint) {
  let e = sub(D, A), d = len(e); e = mul(e, 1 / d);
  if (d > l1 + l2 - 0.05) { d = l1 + l2 - 0.05; D = add(A, mul(e, d)); }
  const ca = (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), sa = Math.sqrt(Math.max(0, 1 - ca * ca));
  const h = nrm(sub(hint, mul(e, dot(hint, e))));
  return [add(A, add(mul(e, l1 * ca), mul(h, l1 * sa))), D];
}

// A grip seen as a frame: s runs down its length from the top, a forward from its centre line, b across to the right.
function gripFrame(G) {
  const r = d2r(G.rake), X0 = G.x, Z0 = G.z + 0.8, X1 = G.x - Math.tan(r) * G.len, Z1 = G.z - G.len;
  const L = Math.hypot(X1 - X0, Z1 - Z0), u = [(X1 - X0) / L, (Z1 - Z0) / L], n = [-u[1], u[0]];
  const P = (s, a, b) => [X0 + u[0] * s + n[0] * a, b, Z0 + u[1] * s + n[1] * a];
  // the grip's own section at s, as guns.js sweeps it: front (with its three finger grooves), back (with its swell), half width
  const sec = (s) => {
    const t = s / L;
    if (G.straight) { const th = G.th + ((G.th1 || G.th) - G.th) * Math.max(0, Math.min(1, t)); return { f: th / 2, b: th / 2, w: G.w / 2 }; }   // a stock's wrist: plain, deepening toward the butt
    const g = t > 0.26 && t < 0.92 ? 0.5 - 0.5 * Math.cos(((t - 0.26) / 0.66) * Math.PI * 6) : 0, swell = Math.sin(Math.PI * Math.min(1, t * 1.05));
    return { f: (G.th / 2) * (1 - 0.1 * g), b: (G.th / 2) * (1 + 0.12 * swell), w: G.w / 2 };
  };
  // a point d off the grip's surface at station s and wrap angle phi (0 the front strap, 90 the right side, 180 the back, 270 the left)
  const around = (s, phi, d) => { const S = sec(s), c = Math.cos(d2r(phi)), sn = Math.sin(d2r(phi)); return P(s, (c >= 0 ? S.f : S.b) * sp(c) + d * c, S.w * sp(sn) + d * sn); };
  // a dense run round the grip at station s from phi0, in steps toward dir (-1: from the right side round the front)
  const run = (s, phi0, d, dir, span = 300) => { const out = []; for (let k = 0; k <= span; k += 2) out.push(around(s, phi0 + dir * k, d)); return out; };
  return { L, u, n, P, sec, around, run, X0, Z0 };
}

// ------------------------------------------------------------------------------------------------ the shooting hand
// The right hand on a pistol grip: the palm along the right side and round the back strap, the web high under the
// frame, middle, ring and little fingers in the three grooves round the front strap with their tips on the left side,
// the thumb forward along the left of the frame, the index finger through the guard with its tip on the trigger.
// The wrist sits behind the grip at the height of the middle of the hand, and the forearm runs back from it.
// opt: { grip, trig, side: 1 right hand / -1 left hand (mirrored), trigger: false to wrap the index finger too }
export function gripHandParts(opt = {}) {
  const G = opt.grip || STD_GRIP, F = gripFrame(G), { L, around, run, sec, P } = F, side = opt.side || 1, M = side < 0 ? mirror : (p) => p;
  const parts = [];   // { geo builder args } in gun coordinates, mirrored at the end for a left hand
  const fingers = [['middle', 0.37], ['ring', 0.59], ['pinky', 0.81]];
  if (opt.trigger === false || opt.open) fingers.unshift(['index', 0.15]);
  const knuckle = G.straight ? 36 : 56;   // where the fingers leave the palm: at the front of the right side, so they go straight round the front strap (NOTES 187: they left from behind the middle and lay flat along the side first)
  // an open hand (NOTES 420): each finger leaves the palm where it does round a grip, but reaches out and curls only a little
  const openRun = (s, phi, d, S, nm) => {
    const A = around(s, phi, d), B = around(s, phi - 10, d), t0 = nrm(sub(B, A)), t1 = nrm(sub(t0, mul(nrm(sub(A, around(s, phi, d - 1))), dot(t0, nrm(sub(A, around(s, phi, d - 1))))))), n = mul(nrm(sub(A, around(s, phi, d - 1))), -1);
    const fan = { index: 0.2, middle: 0.06, ring: -0.08, pinky: -0.24 }[nm] || 0, curl = { index: 62, middle: 74, ring: 84, pinky: 92 }[nm] || 75, out = [A], N = 26; let p = A;
    for (let k = 1; k <= N; k++) { const u = k / N, a = d2r(-14 + (curl + 14) * u * (0.55 + 0.45 * u)), h = nrm([t1[0] * Math.cos(a) + n[0] * Math.sin(a), t1[1] * Math.cos(a) + n[1] * Math.sin(a), t1[2] * Math.cos(a) + n[2] * Math.sin(a) + fan]); p = add(p, mul(h, S / N)); out.push(p); }
    return out;
  };
  for (const [nm, t] of fingers) {
    const [p, m, d, r] = FING[nm], s = t * L, total = p + m + d;
    const pts = opt.open ? openRun(s, knuckle + 14, r + 0.08, total + 1.0, nm) : cutRun(run(s, knuckle + 14, r + 0.08, -1), total + 1.0);   // starts inside the palm, so the knuckle rises out of it
    parts.push({ kind: 'finger', pts, joints: along(pts, [1.0 + p, 1.0 + p + m]), r0: r, r1: r * 0.84, nm });
  }
  if (opt.trigger !== false && !opt.open) {
    // the index: from its knuckle high on the right side, along the frame, in through the guard, its tip on the trigger's face
    const [p, m, d, r] = FING.index, T = opt.trig || STD_TRIG;
    const A = around(0.15 * L, G.straight ? 40 : 64, r * 0.82), tip = [T.x + 0.95, 0.15, T.z];
    const D = add(tip, mul(nrm([-0.36, 1, 0.16]), d));
    const [Pj, D2] = twoBone(A, D, p, m, [0, 1, 0.45]);
    const tip2 = add(D2, sub(tip, D));
    const back = add(A, mul(nrm(sub(A, Pj)), 1.0));   // a short run back into the palm
    const pts = [back, A, Pj, D2, tip2];
    parts.push({ kind: 'finger', pts, joints: along(pts, [1.0, 1.0 + p, 1.0 + p + m]).slice(1), r0: r, r1: r * 0.84, nm: 'index' });
  }
  // the thumb: its root in the ball of the thumb behind and left, forward along the left of the frame
  if (opt.thumb !== false) {
    const [p, d, r0t] = THUMB, r = r0t * (G.straight ? 0.84 : 1), s = 0.1 * L;   // slimmer where it lies over the top of a stock, under the sight line
    const base = around(0.24 * L, G.straight ? 104 : 212, 0.4), mcp = around(s, G.straight ? 96 : 242, r + 0.05);   // on a stock's wrist the thumb lies forward along the right side, below the top: the sights stay clear (NOTES 187, 188)
    const fwd = nrm(G.straight ? [1, 0.04, -0.16] : [1, 0.05, -0.06]), ip = add(mcp, mul(fwd, p)), tip = add(ip, mul(nrm([1, 0.28, -0.1]), d));
    if (opt.open) { const m2 = add(base, [0.9, -0.7, 2.6]), i2 = add(m2, mul(nrm([0.62, -0.42, 0.72]), p)); mcp.splice(0, 3, ...m2); ip.splice(0, 3, ...i2); tip.splice(0, 3, ...add(i2, mul(nrm([0.85, -0.16, 0.6]), d))); }   // the thumb stands away from the palm
    const pts = [base, add(base, mul(sub(mcp, base), 0.5)), mcp, ip, tip];
    parts.push({ kind: 'finger', pts, joints: along(pts, [len(sub(mcp, base)), len(sub(mcp, base)) + p]), r0: r * 1.12, r1: r * 0.86, thumb: 1 });
  }
  // the palm and the back of the hand, as one body swept down the grip: thick over the right side behind the knuckles
  // and across the back strap, the ball of the thumb on the left behind the web, and inside the grip everywhere else
  {
    const s0 = 0.12 * L, s1 = 0.95 * L, span = opt.palmSpan || (G.straight ? [-6, -55] : [-6, -126]);   // on a stock's wrist the palm is on the right side, the thumb crosses the top
    const c = (t) => { const s = s0 + (s1 - s0) * t; return [F.X0 + F.u[0] * s, F.Z0 + F.u[1] * s]; };
    const sec2 = (t, ang) => {
      const s = s0 + (s1 - s0) * t, S = sec(s), a = (((ang * 180) / Math.PI + 540) % 360) - 180;   // 0 right, 90 front, +-180 left, -90 back
      const k0 = 90 - knuckle, win = (G.straight ? sstep(k0 + 4, k0 - 26, a) : sstep(k0 + 6, k0 - 44, a)) * sstep(span[1] - 26, span[1], a), body = 2.3 * sstep(0, 0.16, t) * sstep(1, 0.84, t);   // rising gently from the knuckles, so they stand out of the back of the hand
      const thenar = opt.thenar === false ? 0 : G.straight ? 1.15 * Math.exp(-(((a + 128) / 26) ** 2)) * Math.exp(-(((t - 0.12) / 0.12) ** 2)) : 1.9 * Math.exp(-(((a + 142) / 30) ** 2)) * Math.exp(-(((t - 0.16) / 0.17) ** 2));
      const off = body * win + thenar * (1 - 0.4 * win) - 0.35;
      return [S.w + off, (Math.sin(ang) > 0 ? S.f : S.b) + off];
    };
    parts.push({ kind: 'side', c, sec: sec2, key: 'palm' + JSON.stringify(G) + span + (opt.thenar === false ? 'n' : '') });
  }
  // The same hand as solid pads (NOTES 187), for the one-piece mesh (handMesh): the back of the hand over the
  // metacarpals behind the knuckles, the heel of the palm on the back strap, the ball of the thumb. Each lies on the
  // grip's own surface (around) and faces out from it.
  {
    const out = (s, phi) => nrm(sub(around(s, phi, 1.5), around(s, phi, 0.5)));
    const K = knuckle, pad = (s0, s1, phi, d, r0, flat) => parts.push({ kind: 'palm', solid: 1, pts: [around(s0 * L, phi, d), around(s1 * L, phi, d)], r0, r1: r0, flat, up: out((s0 + s1) / 2 * L, phi) });
    // the back of the hand and the heel: a shell of pads side by side from just behind the knuckles round to the back strap
    // (on a stock's wrist the palm is on the right side only: nothing over the top, where the sights are)
    if (G.straight) for (const phi of [K + 8, K + 30, K + 50]) pad(0.22, 0.84, phi, 0.5, 2.0, 0.6);   // (NOTES 188: the hand is seated low, wrapping the wrist from underneath; nothing of it stands above the stock when aiming)
    else for (const phi of [80, 108, 138, 168, 192]) pad(0.2, 0.85, phi, 0.9, 2.2, 0.72);
    if (opt.thenar !== false && !G.straight) pad(0.14, 0.52, 226, 0.9, 2.5, 0.74);   // the ball of the thumb
  }
  // (the bones of the palm are added below, once the wrist is known)
  // the wrist: out of the back of the palm, behind the grip at the middle of the hand
  const sw = 0.64 * L, wrist = G.straight ? P(L + 2.4, sec(L).f * 1.25, sec(L).w + 0.7) : P(sw, -(sec(sw).b + 3.9), 1.1), inPalm = G.straight ? P(0.8 * L, sec(0.8 * L).f * 0.75, sec(0.8 * L).w - 0.5) : P(0.56 * L, -(sec(0.56 * L).b - 0.4), 1.0);
  parts.push({ kind: 'tube', pts: [inPalm, wrist], r0: 2.5, r1: 2.9, flat: 0.74, up: [0, 1, 0] });   // (flat, up: the wrist's oval in the one-piece mesh)
  // The bones of the palm (NOTES 187, the user: the fingers did not look attached to the palm): from the wrist a
  // metacarpal runs to the root of every finger and of the thumb, over the grip's surface, so each finger grows out of
  // the palm and the palm out of the wrist whatever the grip's size.
  {
    const st = [['index', 0.15], ['middle', 0.37], ['ring', 0.59], ['pinky', 0.81]];
    for (const [nm, t] of st) { const r = FING[nm][3], s = t * L, sm = s * 0.55 + 0.56 * L * 0.45;
      parts.push({ kind: 'meta', solid: 1, pts: G.straight ? [inPalm, around(sm, knuckle + 30, 0.9), around(s, knuckle + 8, r * 0.9)] : [inPalm, around(sm, 150, 1.1), around(sm * 0.5 + s * 0.5, 104, 1.2), around(s, knuckle + 8, r * 0.9)], r0: 2.0, r1: r * 1.06 }); }
    if (opt.thumb !== false) parts.push({ kind: 'meta', solid: 1, pts: G.straight ? [inPalm, around(0.24 * L, 104, 0.4)] : [inPalm, around(0.36 * L, 196, 1.0), around(0.24 * L, 212, 0.4)], r0: 2.0, r1: 2.0 });
  }
  // a left hand is the mirror image; then the whole hand moves across to where the grip is
  const Y0 = G.y || 0, shift = (q) => (q.kind === 'side' ? Object.assign({}, q, { dy: Y0 }) : Object.assign({}, q, { pts: q.pts.map((p) => [p[0], p[1] + Y0, p[2]]) }));
  const out = parts.map((q) => shift(side > 0 ? q : mirrorPart(q))), w = M(wrist);
  return { parts: out, wrist: [w[0], w[1] + Y0, w[2]] };
}
function mirrorPart(q) {
  if (q.kind === 'side') { const s = q.sec; return { kind: 'side', c: q.c, sec: (t, a) => s(t, Math.PI - a), key: q.key + 'M' }; }
  return Object.assign({}, q, { pts: q.pts.map(mirror) }, q.up ? { up: mirror(q.up) } : {});
}

// ------------------------------------------------------------------------------------------------ the off hand
// The left hand under a handguard: the palm up beneath it, the fingers round its far side, the thumb laid forward
// along its near side. `held` is the section of the gun at the hand ({ yR, yL, zB, zT }, relative to the hand's
// point), measured from the gun's own model so the fingers meet whatever is there.
export function cupHandParts(held) {
  const H = held || { yR: 2.5, yL: -2.5, zB: 0.2, zT: 5 }, parts = [];
  const yc = (H.yR + H.yL) / 2, hw = Math.max(1.6, (H.yR - H.yL) / 2), hh = Math.max(1.6, Math.min(4.5, (H.zT - H.zB) / 2)), zc = H.zB + hh;
  // index at the front (beside the thumb), little finger at the back
  const rows = [['index', 3.3], ['middle', 1.05], ['ring', -1.15], ['pinky', -3.15]];
  for (const [nm, x] of rows) {
    const [p, m, d, r] = FING[nm], total = p + m + d, R = [hw + r + 0.1, hh + r + 0.1];
    // round the far side from below, starting under the palm's edge
    const pts = []; for (let k = -120; k <= 150; k += 3) { const a = d2r(k); pts.push([x, yc + R[0] * sp(Math.cos(a)), zc + R[1] * sp(Math.sin(a))]); }
    const run = pts;
    // start where the palm's knuckle edge is (bottom, just right of centre)
    let i0 = 0; for (let i = 0; i < run.length; i++) if (run[i][1] >= yc + hw * 0.35) { i0 = i; break; }
    const fpts = cutRun(run.slice(Math.max(0, i0 - 3)), total + 1.2);
    parts.push({ kind: 'finger', pts: fpts, joints: along(fpts, [1.2 + p, 1.2 + p + m]), r0: r, r1: r * 0.84, nm });
  }
  // the palm: a broad pad under the handguard, from the heel on the near side to the knuckles under the far side
  const top = H.zB - 0.05, pr = 1.35;   // pr: how far the ball of the thumb sits below the palm's face
  const heel = [0.1, yc - hw * 0.75, top - 3.5 * 0.34 - 0.25], knuck = [0.15, yc + hw * 0.55, top - 4.6 * 0.34];
  parts.push({ kind: 'palm', pts: [heel, knuck], r0: 3.5, r1: 4.6, flat: 0.34 });
  // the thumb: from the ball of the thumb at the front of the heel, forward along the near side
  {
    const [p, d, r] = THUMB, base = [1.8, yc - hw * 0.55, top - pr - 0.4], mcp = [2.9, yc - hw - r * 0.85, H.zB + 0.5];
    const ip = add(mcp, mul(nrm([1, 0.02, 0.18]), p)), tip = add(ip, mul(nrm([1, 0.2, 0.1]), d));
    const pts = [base, mcp, ip, tip];
    parts.push({ kind: 'finger', pts, joints: along(pts, [len(sub(mcp, base)), len(sub(mcp, base)) + p]), r0: r * 1.12, r1: r * 0.86, thumb: 1 });
  }
  for (const q of parts.slice()) if (q.kind === 'finger') parts.push({ kind: 'meta', solid: 1, pts: [add(heel, [0, 0, -0.4]), q.pts[0]], r0: 1.9, r1: q.thumb ? 1.9 : q.r0 * 1.04 });   // the bones of the palm (NOTES 187)
  // the wrist goes down and back from the heel to the cuff
  const wrist = [-2.2, yc - hw * 0.95 - 0.6, top - 5.2];
  parts.push({ kind: 'tube', pts: [add(heel, [0, 0.4, 0.4]), wrist], r0: 2.6, r1: 2.8 });
  return { parts, wrist };
}

// A fist closed round a bar (a crank's handle, a haft): `axis` is the bar's direction, the fingers wrap it from behind
// over the top, knuckles forward; the thumb closes over them. c is the bar's centre, r its radius. Returns parts.
export function fistParts(c, axis, r, up = [0, 0, 1]) {
  // (NOTES 194) The hand is laid out as a hand is: the knuckles up-and-behind the bar, the back of the hand running
  // down behind it to the heel, the wrist BELOW the heel (toward -w), and the forearm carrying on from the wrist in
  // the line of the hand, a little extended as a gripping wrist is. It used to leave through the back of the hand.
  const ax = nrm(axis), w = nrm(sub(up, mul(ax, dot(up, ax)))), f = [ax[1] * w[2] - ax[2] * w[1], ax[2] * w[0] - ax[0] * w[2], ax[0] * w[1] - ax[1] * w[0]];
  const at = (a, fw, uw) => add(add(c, mul(ax, a)), add(mul(f, fw), mul(w, uw)));
  const parts = [], rows = [['index', 2.75], ['middle', 0.9], ['ring', -0.95], ['pinky', -2.7]];
  for (const [nm, o] of rows) {
    const [p, m, d, fr] = FING[nm], R = r + fr + 0.08, pts = [];
    // from the knuckle (up and behind the bar), over the top (+w), down the front (+f) and back under (-w)
    for (let k = 0; k <= 300; k += 3) { const a = d2r(152 - k); pts.push(add(add(c, mul(ax, o)), add(mul(f, R * Math.cos(a)), mul(w, R * Math.sin(a))))); }
    const run = cutRun(pts, p + m + d + 0.3);
    parts.push({ kind: 'finger', pts: run, joints: along(run, [0.3 + p, 0.3 + p + m]), r0: fr, r1: fr * 0.84, nm });
  }
  const carp = at(0.2, -(r + 2.0), -(r + 2.9)), wrist = at(0.1, -(r + 2.5), -(r + 5.6));
  // the back of the hand: two flat slabs side by side from the knuckles down to the heel
  for (const o of [-1.7, 1.6]) parts.push({ kind: 'palm', pts: [at(o, -(r + 1.5), r * 0.55), at(o * 0.8, -(r + 1.9), -(r + 2.6))], r0: 2.25, r1: 2.25, flat: 0.7, up: f });
  {
    const [p, d, tr] = THUMB, b0 = add(carp, add(mul(ax, 2.3), mul(f, 0.9)));
    const mcp = at(3.5, -0.2 * r - 0.2, -(r + 2.0));
    const ip = add(mcp, add(mul(ax, -0.9), add(mul(f, p * 0.85), mul(w, 0.5)))), tip = add(ip, add(mul(ax, -0.8), add(mul(f, d * 0.45), mul(w, d * 0.75))));
    const pts = [b0, mcp, ip, tip];
    parts.push({ kind: 'finger', pts, joints: along(pts, [len(sub(mcp, b0)), len(sub(mcp, b0)) + p]), r0: tr * 1.1, r1: tr * 0.86, thumb: 1 });
  }
  for (const q of parts.slice()) if (q.kind === 'finger') parts.push({ kind: 'meta', solid: 1, pts: [carp, q.pts[0]], r0: 1.7, r1: q.thumb ? 1.7 : q.r0 * 0.9 });   // the bones of the palm (NOTES 187)
  parts.push({ kind: 'tube', solid: 1, pts: [carp, wrist], r0: 2.5, r1: 2.7, flat: 0.8, up: f });
  return { parts, wrist, arm: nrm(add(mul(w, -0.95), mul(f, -0.31))) };
}

// A hand over the end of a short round thing (a speedloader), the way a jar lid is taken: the palm behind its tail
// facing forward, the fingers and thumb reaching forward round its rim, the thumb underneath, the back of the hand
// toward the eye, the wrist out to the left (NOTES 192). The thing lies along +X with its tail at the origin; r its radius.
export function clawParts(r) {
  const parts = [], dir = (a) => [0, Math.sin(d2r(a)), Math.cos(d2r(a))], at = (x, a, R) => add([x, 0, 0], mul(dir(a), R));
  const back = [-3.0, -0.9, -0.3];
  for (const [nm, a] of [['index', 118], ['middle', 62], ['ring', 8], ['pinky', -44]]) {
    const fr = FING[nm][3], k = nm === 'pinky' ? 0.8 : 1;
    const pts = [at(-2.2, a, r + 0.2), at(-0.7, a, r + fr + 0.9), at(1.2 * k, a, r + fr + 0.55), at(2.8 * k, a, r + fr + 0.1), at(3.9 * k, a, r + fr - 0.25)];
    parts.push({ kind: 'finger', pts, joints: along(pts, [2.5, 4.6 * k]), r0: fr, r1: fr * 0.84, nm });
  }
  { const tr = THUMB[2], a = 206, pts = [at(-2.4, a - 20, r + 0.1), at(-0.9, a, r + tr + 0.8), at(1.0, a, r + tr + 0.4), at(2.6, a, r + tr - 0.1)];
    parts.push({ kind: 'finger', pts, joints: along(pts, [2.2, 4.0]), r0: tr * 1.1, r1: tr * 0.86, thumb: 1 }); }
  parts.push({ kind: 'palm', pts: [[-2.7, -0.3, -1.5], [-2.7, 0.5, 1.7]], r0: 2.9, r1: 2.9, flat: 0.6, up: [1, 0, 0] });
  for (const q of parts.slice()) if (q.kind === 'finger') parts.push({ kind: 'meta', solid: 1, pts: [back, q.pts[0]], r0: 1.9, r1: q.thumb ? 1.9 : q.r0 * 1.04 });
  const wrist = [-3.5, -4.5, -2.1];
  parts.push({ kind: 'tube', solid: 1, pts: [back, wrist], r0: 2.5, r1: 2.8, flat: 0.74, up: [1, 0, 0] });
  return { parts, wrist, arm: nrm([-16, -60, -50]) };
}

// The off hand over the shooting hand on a pistol (a two-handed hold): the left palm fills the left of the grip over
// the right hand's fingertips, its fingers lie over the right hand's fingers round the front, its thumb forward along
// the left of the frame. It is a left hand round the grip as the right hand leaves it (thicker at the front by the
// right fingers, wider by the knuckles and fingertips), a little lower. G is the gun's grip; o moves it to the hand.
export function overHandParts(G, o) {
  const E = { x: G.x + 1.35 - o.x, y: -o.y, z: G.z - 1.8 - o.z, len: G.len, rake: G.rake, th: G.th + 2.8, w: G.w + 2.6 };
  return gripHandParts({ grip: E, side: -1, trigger: false, palmSpan: [-6, -70], thenar: false });
}
// A left hand on a pistol (the second of a pair) or on an upright fore grip: the right hand's grip, mirrored.
export function leftGripParts(G, o, T = null) {
  const E = Object.assign({}, G, { x: G.x - o.x, y: (G.y || 0) - o.y, z: G.z - o.z });
  return gripHandParts({ grip: E, trig: T ? { x: T.x - o.x, z: T.z - o.z } : null, side: -1, trigger: !!T });
}

// A long gun with no pistol grip is held by the wrist of its stock, the slim neck behind the receiver: the palm on its
// right side and over the top, the fingers under it, the thumb over the top and forward along the tang. The wrist is
// described as a grip lying almost flat along the stock (its "front" is then the underside). St: guns.js stock().
export function stockGrip(St) {
  const top = (u) => St.zTop - 0.8 * Math.min(1, u / 0.38), bot = (u) => St.zTop - St.wrist - (1 + 0.6 * St.drop) * Math.min(1, u / 0.42);
  const c = (u) => [St.x - St.len * u, (top(u) + bot(u)) / 2], Lh = 10.2;
  const [x0, z0] = c(0.02), [x1, z1] = c(0.4), rake = (Math.atan2(x0 - x1, z0 - z1) * 180) / Math.PI;   // from straight down, leaning back
  const u1 = 0.02 + (Lh * Math.sin(d2r(rake))) / St.len;
  return { x: x0, z: z0 - 0.8, len: Lh * Math.cos(d2r(rake)), rake, th: (top(0.03) - bot(0.03)) * 0.98, th1: (top(u1) - bot(u1)) * 0.98, w: St.w * 0.94, straight: true };
}

// geometry for a part (gun coordinates in, viewmodel geometry out)
export function partGeo(q) {
  if (q.solid) return null;
  if (q.kind === 'finger') return fingerGeo(q.pts, q.joints, q.r0, q.r1);
  if (q.kind === 'tube') return sculptGeo('ht' + key(q.pts) + q.r0 + '|' + q.r1, () => sweepPath(q.pts, (t) => q.r0 + (q.r1 - q.r0) * t, 14));
  if (q.kind === 'palm') {
    // a flattened pad along pts: flat (0..1) is its thickness against its width; `up` the direction its face looks
    const up = q.up || [0, 0, 1], T = nrm(sub(q.pts[1], q.pts[0])), N = nrm(sub(up, mul(T, dot(up, T))));
    const B = [T[1] * N[2] - T[2] * N[1], T[2] * N[0] - T[0] * N[2], T[0] * N[1] - T[1] * N[0]];
    return sculptGeo('hp' + key(q.pts) + q.r0 + '|' + q.r1 + '|' + q.flat + '|' + up.join(','), () => {
      const pos = [], idx = [], Mn = 16, S = 24, Lq = len(sub(q.pts[1], q.pts[0]));
      for (let i = 0; i <= Mn; i++) {
        const t = i / Mn, cap = Math.min(0.5, q.r1 / Lq), e = t < cap ? Math.sqrt(Math.max(0, 1 - ((cap - t) / cap) ** 2)) : t > 1 - cap ? Math.sqrt(Math.max(0, 1 - ((t - 1 + cap) / cap) ** 2)) : 1;
        const r = Math.max(0.03, (q.r0 + (q.r1 - q.r0) * t) * e), P0 = add(q.pts[0], mul(sub(q.pts[1], q.pts[0]), t));
        for (let j = 0; j < S; j++) { const a = (j / S) * Math.PI * 2, P1 = add(P0, add(mul(N, Math.sin(a) * r * q.flat), mul(B, Math.cos(a) * r))); pos.push(P1[0], P1[1], P1[2]); }
      }
      for (let i = 0; i < Mn; i++) for (let j = 0; j < S; j++) { const a = i * S + j, b = i * S + ((j + 1) % S); idx.push(a, b, a + S, b, b + S, a + S); }
      const mid = add(q.pts[0], mul(sub(q.pts[1], q.pts[0]), 0.5));
      return { pos, idx, check: () => { const m = Math.floor(Mn / 2) * S; return [m, [pos[m * 3] - mid[0], pos[m * 3 + 1] - mid[1], pos[m * 3 + 2] - mid[2]]]; } };
    });
  }
  if (q.kind === 'side') return sculptGeo('hs' + q.key, () => sweepSide(q.c, q.sec, 3, 36, 40));
  return null;
}
export const handVec = { add, sub, mul, nrm, len };

// One whole hand (NOTES 158, the user: fingers properly attached to the palm, not separate shapes). The parts above are
// melted into one signed-distance field (sdf.js: each finger a run of capsules, the palm an oriented flattened pad,
// blended into each other) and meshed with surface nets, so the fingers grow out of the palm. Parts of kind 'side' (the
// palm swept round a gun's grip) are not melted: those hands keep their sculpted pieces.
const orientEll = (p, a, b, r0, flat, up) => {   // a flattened capsule-like pad from a to b, radius r0, its thickness r0*flat along `up`
  const T = nrm(sub(b, a)), N = nrm(sub(up, mul(T, dot(up, T)))), B = [T[1] * N[2] - T[2] * N[1], T[2] * N[0] - T[0] * N[2], T[0] * N[1] - T[1] * N[0]];
  const m = mul(add(a, b), 0.5), d = sub(p, m), L = len(sub(b, a)) / 2 + r0;
  return SD.ell([dot(d, T), dot(d, N), dot(d, B)], [0, 0, 0], [L, r0 * flat, r0]);
};
export function solidHand(parts, key, h = 0.17, blend = 0.9) {
  return sculptGeo('hsolid' + key, () => {
    const runs = parts.map((q) => q.kind === 'palm' ? q : Object.assign({}, q, { pts: q.pts.filter((_, i, A) => i % 3 === 0 || i === A.length - 1) }));
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const q of runs) for (const p of q.pts) for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], p[k] - 4.5); hi[k] = Math.max(hi[k], p[k] + 4.5); }
    const C0 = [1, 1, 1];
    const f = (p) => {
      SD.reset();
      for (const q of runs) {
        if (q.kind === 'palm') SD.U(orientEll(p, q.pts[0], q.pts[1], q.r0, q.flat || 0.6, q.up || [0, 0, 1]), C0, blend);
        else { let d = 1e9; for (let i = 0; i < q.pts.length - 1; i++) { const t0 = i / (q.pts.length - 1), t1 = (i + 1) / (q.pts.length - 1); d = Math.min(d, SD.cap(p, q.pts[i], q.pts[i + 1], q.r0 + (q.r1 - q.r0) * t0, q.r0 + (q.r1 - q.r0) * t1)); } SD.U(d, C0, q.kind === 'finger' ? blend * 0.7 : blend); }
      }
      return SD.getD();
    };
    const M = SD.mesh(f, lo, hi, h, 0.02), pos = Array.from(M.pos), idx = Array.from(M.idx);
    let top = 0; for (let i = 0; i < pos.length / 3; i++) if (pos[i * 3 + 2] > pos[top * 3 + 2]) top = i;   // the highest point: its normal points up
    return { pos, idx, check: () => [top, [0, 0, 1]] };
  });
}


// ---- One whole hand on a gun (NOTES 187, the user: the hands on the guns were a pile of separate sausages, not a
// hand). Every hand made above (round a grip, cupped under a handguard, a fist on a bar) is meshed as one body: each
// finger a chain of capsules through its joints, fuller at the knuckles and narrowing to a round tip; the fingers are
// kept apart from each other (a crease between neighbours) and melted into the palm's pads where they leave it, so the
// knuckles rise out of the back of the hand and there is webbing at their roots; the wrist is a flattened oval. Parts
// of kind 'side' (the old swept palm) are left out: the pads take their place. mitt: one padded glove, fingers together.
const smin = (a, b, k) => { const h = Math.max(0, Math.min(1, 0.5 + 0.5 * (b - a) / k)); return b + (a - b) * h - k * h * (1 - h); };
const resample = (pts, step) => { const out = [pts[0]]; let last = pts[0]; for (let i = 1; i < pts.length; i++) if (len(sub(pts[i], last)) >= step || i === pts.length - 1) { out.push(pts[i]); last = pts[i]; } return out; };
// opt.arm { w, dir }: the wrist and the way the forearm leaves it (toward the elbow). The hand's own wrist then runs a
// little way along the forearm at the forearm's size, so the hand meets the arm in one line (the sleeve's cuff goes over it).
export function handMesh(parts, key2, { h = 0.33, mitt = false, arm = null } = {}) {
  return sculptGeo('hmeshI' + key2 + (mitt ? 'M' : '') + (arm ? 'a' + arm.dir.map((v) => v.toFixed(2)).join(',') + (arm.reach == null ? '' : 'r' + arm.reach) : ''), () => {
    const chains = [], pads = [], lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9], PAD = 3.2;
    const grow = (p) => { for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], p[k] - PAD); hi[k] = Math.max(hi[k], p[k] + PAD); } };
    const chain = (pts0, radOf, group) => { const pts = resample(pts0, 0.7), cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + len(sub(pts[i], pts[i - 1])));
      const T = cum[cum.length - 1] || 1, rad = cum.map((c) => radOf(c / T, c)); let c = [0, 0, 0]; for (const p of pts) { c = add(c, p); grow(p); } c = mul(c, 1 / pts.length); let R = 0; for (let i = 0; i < pts.length; i++) R = Math.max(R, len(sub(pts[i], c)) + rad[i]);
      chains.push({ pts, rad, c, R: R + 0.6, group, T }); };
    for (const q of parts) {
      if (q.kind === 'side') continue;
      if (q.kind === 'palm' || (q.kind === 'tube' && q.flat)) {
        const a = q.pts[0], b = q.pts[q.pts.length - 1], m = mul(add(a, b), 0.5), r0 = q.kind === 'tube' ? (q.r0 + q.r1) / 2 : q.r0; grow(a); grow(b);
        pads.push({ a, b, r0: r0 * (mitt ? 1.08 : 1), flat: q.flat || 0.6, up: q.up || [0, 0, 1], c: m, R: len(sub(b, a)) / 2 + r0 + 0.6 });
        continue;
      }
      if (q.kind === 'meta' || q.kind === 'tube') { chain(q.pts, (t) => q.r0 + (q.r1 - q.r0) * t, q.kind === 'meta' ? 'M' : 'P'); continue; }
      const J = q.joints || [], fat = mitt ? 1.22 : 1;
      chain(q.pts, (t, c) => { let k = (q.r0 + (q.r1 - q.r0) * t) * fat; for (const j of J) k *= 1 + 0.025 * Math.exp(-(((t - j) / 0.07) ** 2)); return k * (1 + 0.03 * Math.exp(-(((c - 1.1) / 0.9) ** 2))); }, 'F'); chains[chains.length - 1].J = J;   // fuller at each joint and at the knuckle
    }
    if (arm) { const d = nrm(arm.dir), w = arm.w; const rc = arm.reach == null ? 2.2 : arm.reach; chain([add(w, mul(d, -2.6)), w, add(w, mul(d, rc))], (t) => 2.5 + 0.6 * t * rc / 2.2, 'P'); }
    const kF = mitt ? 2.4 : 0.16, kP = 1.5, kFP = mitt ? 1.8 : 0.95;
    // (written out flat, with nothing allocated per call: this runs a few hundred thousand times per hand)
    const CH = chains.map((F) => ({ n: F.pts.length, x: Float64Array.from(F.pts.map((p) => p[0])), y: Float64Array.from(F.pts.map((p) => p[1])), z: Float64Array.from(F.pts.map((p) => p[2])), r: Float64Array.from(F.rad), cx: F.c[0], cy: F.c[1], cz: F.c[2], R: F.R, P: F.group === 'P', M: F.group === 'M' }));
    const f0 = (px, py, pz) => {
      let dF = 1e9, dP = 1e9, dM = 1e9, far = 1e9;   // dM: the bones of the palm all start at one point, so they are joined by a plain minimum (blended together they raised a pimple there, NOTES 196)
      for (let q = 0; q < CH.length; q++) {
        const F = CH[q], ex = px - F.cx, ey = py - F.cy, ez = pz - F.cz, db = Math.sqrt(ex * ex + ey * ey + ez * ez) - F.R; if (db > 1.6) { if (db + 0.6 < far) far = db + 0.6; continue; }
        let d = 1e9; const X = F.x, Y = F.y, Z = F.z, Rr = F.r;
        for (let i = 0; i < F.n - 1; i++) { const bx = X[i + 1] - X[i], by = Y[i + 1] - Y[i], bz = Z[i + 1] - Z[i], ax = px - X[i], ay = py - Y[i], az = pz - Z[i]; let t = (ax * bx + ay * by + az * bz) / (bx * bx + by * by + bz * bz); t = t < 0 ? 0 : t > 1 ? 1 : t; const ux = ax - bx * t, uy = ay - by * t, uz = az - bz * t, dd = Math.sqrt(ux * ux + uy * uy + uz * uz) - (Rr[i] + (Rr[i + 1] - Rr[i]) * t); if (dd < d) d = dd; }
        if (F.M) { if (d < dM) dM = d; } else if (F.P) dP = dP === 1e9 ? d : smin(d, dP, kP); else dF = dF === 1e9 ? d : smin(d, dF, kF);
      }
      for (let q = 0; q < pads.length; q++) {
        const Q = pads[q], ex = px - Q.c[0], ey = py - Q.c[1], ez = pz - Q.c[2], db = Math.sqrt(ex * ex + ey * ey + ez * ez) - Q.R; if (db > 1.6) { if (db + 0.6 < far) far = db + 0.6; continue; }
        const d = orientEll([px, py, pz], Q.a, Q.b, Q.r0, Q.flat, Q.up); dP = dP === 1e9 ? d : smin(d, dP, kP);
      }
      if (dM < 1e9) dP = dP === 1e9 ? dM : smin(dM, dP, kP);
      const d = dF === 1e9 ? dP : dP === 1e9 ? dF : smin(dF, dP, kFP);
      return d < far ? d : far;
    };
    // Surface nets over a grid (as sdf.js mesh, without its lighting pass: the mesh's normals are worked out from its
    // faces afterwards). Most of the box is empty air: the field is asked once per block of cells, and in full only in
    // blocks near the surface.
    const nx = Math.ceil((hi[0] - lo[0]) / h) + 1, ny = Math.ceil((hi[1] - lo[1]) / h) + 1, nz = Math.ceil((hi[2] - lo[2]) / h) + 1, Fv = new Float32Array(nx * ny * nz), I = (i, j, k) => i + nx * (j + ny * k);
    const BS = 5, reach = BS * h * 0.9 + h;
    for (let k0 = 0; k0 < nz; k0 += BS) for (let j0 = 0; j0 < ny; j0 += BS) for (let i0 = 0; i0 < nx; i0 += BS) {
      const c = f0(lo[0] + (i0 + BS / 2) * h, lo[1] + (j0 + BS / 2) * h, lo[2] + (k0 + BS / 2) * h), farB = Math.abs(c) > reach + 1.7;
      for (let k = k0; k < Math.min(nz, k0 + BS); k++) for (let j = j0; j < Math.min(ny, j0 + BS); j++) for (let i = i0; i < Math.min(nx, i0 + BS); i++) Fv[I(i, j, k)] = farB ? c : f0(lo[0] + i * h, lo[1] + j * h, lo[2] + k * h);
    }
    const vid = new Int32Array(nx * ny * nz).fill(-1), pos = [], idx = [];
    const E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]], co = [[0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0], [0, 0, 1], [1, 0, 1], [0, 1, 1], [1, 1, 1]], v = new Float32Array(8);
    for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
      let inn = 0; for (let c = 0; c < 8; c++) { v[c] = Fv[I(i + co[c][0], j + co[c][1], k + co[c][2])]; if (v[c] < 0) inn++; } if (inn === 0 || inn === 8) continue;
      let sx = 0, sy = 0, sz = 0, n = 0;
      for (const [a, b] of E) { if ((v[a] < 0) === (v[b] < 0)) continue; const t = v[a] / (v[a] - v[b]); sx += co[a][0] + (co[b][0] - co[a][0]) * t; sy += co[a][1] + (co[b][1] - co[a][1]) * t; sz += co[a][2] + (co[b][2] - co[a][2]) * t; n++; }
      vid[I(i, j, k)] = pos.length / 3; pos.push(lo[0] + (i + sx / n) * h, lo[1] + (j + sy / n) * h, lo[2] + (k + sz / n) * h);
    }
    const quad = (a, b, c, d, flip) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; if (flip) idx.push(a, d, c, a, c, b); else idx.push(a, b, c, a, c, d); };
    for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
      const sN = Fv[I(i, j, k)] < 0;
      if (sN !== (Fv[I(i + 1, j, k)] < 0)) quad(vid[I(i, j - 1, k - 1)], vid[I(i, j, k - 1)], vid[I(i, j, k)], vid[I(i, j - 1, k)], sN);
      if (sN !== (Fv[I(i, j + 1, k)] < 0)) quad(vid[I(i - 1, j, k - 1)], vid[I(i - 1, j, k)], vid[I(i, j, k)], vid[I(i, j, k - 1)], sN);
      if (sN !== (Fv[I(i, j, k + 1)] < 0)) quad(vid[I(i - 1, j - 1, k)], vid[I(i, j - 1, k)], vid[I(i, j, k)], vid[I(i - 1, j, k)], sN);
    }
    let top = 0; for (let i = 0; i < pos.length / 3; i++) if (pos[i * 3 + 2] > pos[top * 3 + 2]) top = i;
    // (NOTES 367) how much light gets to each spot: a look outward at two distances (what the field gives there against open
    // air), and a crease or two in the skin over each joint
    const shade = (nrm, n) => { const ao = new Float32Array(n), Fs = chains.filter((F) => F.J && F.J.length);
      for (let i = 0; i < n; i++) { const x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2], nx1 = -nrm[i * 3 + 2], ny1 = nrm[i * 3], nz1 = nrm[i * 3 + 1];   // the normals are in the view model's axes
        const a = f0(x + nx1 * 0.7, y + ny1 * 0.7, z + nz1 * 0.7) / 0.7, b = Math.min(1.8, f0(x + nx1 * 1.8, y + ny1 * 1.8, z + nz1 * 1.8)) / 1.8; let o = Math.min(0.8, Math.max(0, 0.96 - a) * 0.75 + Math.max(0, 0.94 - b) * 0.45);
        if (!mitt) { let best = 1e9, fF = null, ft = 0; for (const F of Fs) { if (Math.hypot(x - F.c[0], y - F.c[1], z - F.c[2]) > F.R + 0.8) continue; for (let q = 0; q < F.pts.length; q++) { const p = F.pts[q], d = Math.hypot(x - p[0], y - p[1], z - p[2]) - F.rad[q]; if (d < best) { best = d; fF = F; ft = q; } } }
          if (fF && best < 0.3) { const p = fF.pts[ft], q = fF.pts[Math.min(fF.pts.length - 1, ft + 1)], r = fF.pts[Math.max(0, ft - 1)], L = Math.hypot(q[0] - r[0], q[1] - r[1], q[2] - r[2]) || 1, c = (ft / (fF.pts.length - 1)) * fF.T + ((x - p[0]) * (q[0] - r[0]) + (y - p[1]) * (q[1] - r[1]) + (z - p[2]) * (q[2] - r[2])) / L;
            for (const j of fF.J) for (const [w, k] of [[0, 0.26], [0.62, 0.15], [-0.62, 0.15]]) o += k * Math.exp(-(((c - j * fF.T - w) / 0.2) ** 2)); } }
        ao[i] = Math.min(0.85, o); }
      return ao; };
    return { pos, idx, check: () => [top, [0, 0, 1]], shade };
  });
}
// a key for a hand's parts (what handMesh caches on)
export const handKey = (parts) => { let hsh = 0; const eat = (v) => { hsh = (Math.imul(hsh, 31) + Math.round(v * 50)) | 0; }; for (const q of parts) { if (q.kind === 'side') continue; for (const pt of q.pts) for (const v of pt) eat(v); eat(q.r0 || 0); eat(q.r1 || 0); } return parts.length + ':' + (hsh >>> 0).toString(36); };

// What a glove adds to a fitted hand (NOTES 187): for each finger but the thumb, the stretch of it between two
// distances from its root (a ring of brass knuckles, a turn of hand wrap), a little proud of the finger; and the line
// through the fingers at one distance (the bar that joins the rings). Each is a part for partGeo.
export function fingerBands(parts, a0, a1, lift = 0.26) {
  const out = [], mids = [];
  for (const q of parts) {
    if (q.kind !== 'finger' || q.thumb) continue;
    const run = [], P = q.pts; let acc = 0;
    for (let i = 1; i < P.length; i++) { const d = len(sub(P[i], P[i - 1])); if (acc + d >= a0 && acc <= a1) { if (!run.length) run.push(add(P[i - 1], mul(sub(P[i], P[i - 1]), Math.max(0, (a0 - acc) / d)))); run.push(acc + d > a1 ? add(P[i - 1], mul(sub(P[i], P[i - 1]), (a1 - acc) / d)) : P[i]); } acc += d; }
    if (run.length < 2) continue;
    out.push({ kind: 'tube', pts: run, r0: q.r0 * 1.14 + lift, r1: q.r0 * 1.14 + lift }); mids.push(run[Math.floor(run.length / 2)]);
  }
  if (mids.length > 1) { mids.sort((u, v) => (u[2] - v[2]) || (u[0] - v[0])); out.push({ kind: 'tube', pts: mids, r0: 0.7, r1: 0.7, bar: 1 }); }
  return out;
}

// (NOTES 410) where a ring sits on each finger, d along it from where it starts: { index: { p, out, root, r }, ... }. out is
// the way the back of the finger faces (away from what it is curled round), root the way back to the knuckle.
export function ringSpots(parts, d = 2.3) {
  const S = {}; for (const q of parts) { if (q.kind !== 'finger' || !q.nm) continue; const P = q.pts, L = P.map((_, i) => (i ? len(sub(P[i], P[i - 1])) : 0)), T = L.reduce((a, b) => a + b, 0);
    const at = (s) => { let acc = 0; for (let i = 1; i < P.length; i++) { if (acc + L[i] >= s) return add(P[i - 1], mul(sub(P[i], P[i - 1]), (s - acc) / (L[i] || 1))); acc += L[i]; } return P[P.length - 1]; };
    const D = Math.min(d, T * 0.4), p = at(D), a = at(Math.max(0, D - 0.7)), b = at(D + 0.7), root = nrm(sub(a, b)); let c = [0, 0, 0]; for (let k = 0; k <= 8; k++) c = add(c, mul(at(T * k / 8), 1 / 9)); let out = sub(p, c); out = nrm(sub(out, mul(root, dot(out, root)))); S[q.nm] = { p, out, root, r: q.r0 }; }
  return S;
}
