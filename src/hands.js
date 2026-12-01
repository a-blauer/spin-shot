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
const FING = { index: [4.7, 3.1, 2.3, 1.3], middle: [4.8, 3.1, 2.4, 1.36], ring: [4.5, 2.9, 2.3, 1.3], pinky: [3.8, 2.5, 2.1, 1.18] };
const THUMB = [3.3, 2.7, 1.5];   // proximal, distal, radius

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
  if (opt.trigger === false) fingers.unshift(['index', 0.15]);
  const knuckle = G.straight ? 74 : 110;   // where the fingers leave the palm: just behind the middle of the right side (low on the right of a stock's wrist)
  for (const [nm, t] of fingers) {
    const [p, m, d, r] = FING[nm], s = t * L, total = p + m + d;
    const pts = cutRun(run(s, knuckle + 14, r + 0.08, -1), total + 1.0);   // starts inside the palm, so the knuckle rises out of it
    parts.push({ kind: 'finger', pts, joints: along(pts, [1.0 + p, 1.0 + p + m]), r0: r, r1: r * 0.84 });
  }
  if (opt.trigger !== false) {
    // the index: from its knuckle high on the right side, along the frame, in through the guard, its tip on the trigger's face
    const [p, m, d, r] = FING.index, T = opt.trig || STD_TRIG;
    const A = around(0.15 * L, G.straight ? 62 : 94, r * 0.82), tip = [T.x + 0.95, 0.15, T.z];
    const D = add(tip, mul(nrm([-0.36, 1, 0.16]), d));
    const [Pj, D2] = twoBone(A, D, p, m, [0, 1, 0.45]);
    const tip2 = add(D2, sub(tip, D));
    const back = add(A, mul(nrm(sub(A, Pj)), 1.0));   // a short run back into the palm
    const pts = [back, A, Pj, D2, tip2];
    parts.push({ kind: 'finger', pts, joints: along(pts, [1.0, 1.0 + p, 1.0 + p + m]).slice(1), r0: r, r1: r * 0.84 });
  }
  // the thumb: its root in the ball of the thumb behind and left, forward along the left of the frame
  if (opt.thumb !== false) {
    const [p, d, r] = THUMB, s = 0.1 * L;
    const base = around(0.24 * L, G.straight ? 224 : 212, 0.4), mcp = around(s, G.straight ? 262 : 242, r + 0.05);
    const fwd = nrm(G.straight ? [1, 0.04, -0.16] : [1, 0.05, -0.06]), ip = add(mcp, mul(fwd, p)), tip = add(ip, mul(nrm([1, 0.28, -0.1]), d));
    const pts = [base, add(base, mul(sub(mcp, base), 0.5)), mcp, ip, tip];
    parts.push({ kind: 'finger', pts, joints: along(pts, [len(sub(mcp, base)), len(sub(mcp, base)) + p]), r0: r * 1.12, r1: r * 0.86 });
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
  // the wrist: out of the back of the palm, behind the grip at the middle of the hand
  const sw = 0.64 * L, wrist = G.straight ? P(L + 2.4, sec(L).f * 0.3, sec(L).w + 0.9) : P(sw, -(sec(sw).b + 3.9), 1.1), inPalm = G.straight ? P(0.8 * L, sec(0.8 * L).f * 0.15, sec(0.8 * L).w - 0.5) : P(0.56 * L, -(sec(0.56 * L).b - 0.4), 1.0);
  parts.push({ kind: 'tube', pts: [inPalm, wrist], r0: 2.5, r1: 2.9 });
  // a left hand is the mirror image; then the whole hand moves across to where the grip is
  const Y0 = G.y || 0, shift = (q) => (q.kind === 'side' ? Object.assign({}, q, { dy: Y0 }) : Object.assign({}, q, { pts: q.pts.map((p) => [p[0], p[1] + Y0, p[2]]) }));
  const out = parts.map((q) => shift(side > 0 ? q : mirrorPart(q))), w = M(wrist);
  return { parts: out, wrist: [w[0], w[1] + Y0, w[2]] };
}
function mirrorPart(q) {
  if (q.kind === 'side') { const s = q.sec; return { kind: 'side', c: q.c, sec: (t, a) => s(t, Math.PI - a), key: q.key + 'M' }; }
  return Object.assign({}, q, { pts: q.pts.map(mirror) });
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
    parts.push({ kind: 'finger', pts: fpts, joints: along(fpts, [1.2 + p, 1.2 + p + m]), r0: r, r1: r * 0.84 });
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
    parts.push({ kind: 'finger', pts, joints: along(pts, [len(sub(mcp, base)), len(sub(mcp, base)) + p]), r0: r * 1.12, r1: r * 0.86 });
  }
  // the wrist goes down and back from the heel to the cuff
  const wrist = [-2.2, yc - hw * 0.95 - 0.6, top - 5.2];
  parts.push({ kind: 'tube', pts: [add(heel, [0, 0.4, 0.4]), wrist], r0: 2.6, r1: 2.8 });
  return { parts, wrist };
}

// A fist closed round a bar (a crank's handle, a haft): `axis` is the bar's direction, the fingers wrap it from behind
// over the top, knuckles forward; the thumb closes over them. c is the bar's centre, r its radius. Returns parts.
export function fistParts(c, axis, r, up = [0, 0, 1]) {
  const ax = nrm(axis), w = nrm(sub(up, mul(ax, dot(up, ax)))), f = [ax[1] * w[2] - ax[2] * w[1], ax[2] * w[0] - ax[0] * w[2], ax[0] * w[1] - ax[1] * w[0]];
  const parts = [], rows = [['index', 2.75], ['middle', 0.9], ['ring', -0.95], ['pinky', -2.7]];
  for (const [nm, o] of rows) {
    const [p, m, d, fr] = FING[nm], R = r + fr + 0.08, pts = [];
    // start behind the bar (toward -f), go over the top (+w), down the front (+f) and back under (-w)
    for (let k = 0; k <= 300; k += 3) { const a = d2r(180 - k); pts.push(add(add(c, mul(ax, o)), add(mul(f, R * Math.cos(a)), mul(w, R * Math.sin(a))))); }
    const run = cutRun(pts, p + m + d + 1.0);
    parts.push({ kind: 'finger', pts: run, joints: along(run, [1.0 + p, 1.0 + p + m]), r0: fr, r1: fr * 0.84 });
  }
  // the back of the hand behind the bar, the thumb over the first two fingers
  const back = add(c, add(mul(f, -(r + 2.6)), mul(w, -0.6)));
  parts.push({ kind: 'palm', pts: [add(back, mul(ax, -3.2)), add(back, mul(ax, 3.2))], r0: 3.0, r1: 3.0, flat: 0.62, up: f });
  {
    const [p, d, tr] = THUMB, b0 = add(add(c, mul(ax, 3.6)), add(mul(f, -(r + 1.6)), mul(w, -(r + 0.4))));
    const mcp = add(add(c, mul(ax, 3.8)), add(mul(f, -0.4), mul(w, -(r + 1.9))));
    const ip = add(mcp, add(mul(ax, -1.4), mul(f, p * 0.9))), tip = add(ip, add(mul(ax, -1.8), mul(f, d * 0.6)));
    const pts = [b0, mcp, ip, tip];
    parts.push({ kind: 'finger', pts, joints: along(pts, [len(sub(mcp, b0)), len(sub(mcp, b0)) + p]), r0: tr * 1.1, r1: tr * 0.86 });
  }
  return { parts, wrist: add(back, mul(f, -2.4)) };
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

