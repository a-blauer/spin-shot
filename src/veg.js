// (NOTES 579) The vegetables in Granny's garden that a giant can do something about (ch6_granny.js VEG): cabbages and pumpkins as big as huts. They stand in your way until somebody treads them flat or pulls them up; then they
// grow again, because everything here does. st: 0 it stands, 1 trodden flat, 2 pulled up, 3 on its way back. Every machine keeps its own; who did what to which comes over the wire (cue 'vq').
import { V3, rnd } from './rules_journey.js';
import * as P from './props_granny.js';
import { vegR } from './ch6_granny.js';
import { lodPick } from './lod.js';
const BACK = 24, LEAF = [[[0.43, 0.66, 0.24], [0.64, 0.82, 0.37], [0.30, 0.54, 0.20]], [[0.31, 0.54, 0.38], [0.53, 0.74, 0.52], [0.66, 0.84, 0.56]], [[0.48, 0.23, 0.40], [0.66, 0.38, 0.55], [0.86, 0.72, 0.82]]], PULP = [[0.91, 0.48, 0.12], [0.96, 0.62, 0.22], [0.98, 0.80, 0.44]];
export class Veg {
  constructor(Ru, list) {
    this.R = Ru; this.L = list.map((q, i) => { const [what, x, y, s, yaw, k] = q, G = Ru.group(x, y, 0, yaw), z = Ru.gh(x, y) - 8; G.position.y = z; { const m = Ru.piece(what ? P.pumpkin(k) : P.cabbage(k), G, 0, 0, 0, 0, s); if (m.geometry.userData.lod) m.onBeforeRender = lodPick; } const r = vegR(q), H = what ? 560 : 540, d = [[1, 0.42], [0.42, 1], [0.76, 0.76]].map(([a, b]) => Ru.solid(x, y, r * a, r * b, H * s, -40)); Ru.shut(x, y, r * 0.74, r * 0.74); return { i, what, x, y, s, k, r, G, d, z, st: 0, t: 0, w: 0, wv: 0, at: Ru.w(x, y) }; });
  }
  hard(v, on) { for (const b of v.d) b.enabled = on; }      // three boxes across one another: as good as round. Those who walk go round its place, whether it stands there just now or not
  // the one nearest to a place that somebody could take hold of
  near(p, far, what = 1) { let b = null, bd = far; for (const v of this.L) { if (v.st || v.what !== what) continue; const d = Math.hypot(v.at.x - p.x, v.at.z - p.z) - v.r; if (d < bd) { bd = d; b = v; } } return b; }
  under(x, z, r) { return this.L.filter((v) => !v.st && Math.hypot(v.at.x - x, v.at.z - z) < v.r * 0.8 + r); }
  cols(v) { return v.what ? PULP : LEAF[v.k % 3]; }
  squash(v, live = true) {
    if (v.st) return; v.st = 1; v.t = 0; this.hard(v, false); if (!live) return; const Ru = this.R, p = v.at.clone().add(V3(0, 120, 0)); Ru.loud(v.what ? 'S_PumpSquash' : 'S_CabSquash', p, 1.1, rnd(0.92, 1.08)); Ru.chips(p, v.what ? 16 : 14, this.cols(v), 620, 46); if (v.what) for (let i = 0; i < 5; i++) Ru.g.fx.add({ pos: p.clone().add(V3(rnd(-90, 90), rnd(0, 90), rnd(-90, 90))), vel: V3(rnd(-420, 420), rnd(260, 620), rnd(-420, 420)), gravity: 1500, life: rnd(0.4, 0.8), size0: rnd(60, 110), size1: 30, c0: [0.98, 0.66, 0.26, 0.9], c1: [0.92, 0.46, 0.12, 0], tex: 'FX_Drop' });
  }
  pull(v, live = true) { if (v.st === 2) return; v.st = 2; v.t = 0; this.hard(v, false); v.G.visible = false; if (!live) return; const p = v.at.clone().add(V3(0, 40, 0)); this.R.loud('S_VegPull', p, 1.1, 1); this.R.g.fx.dust(p, [0.42, 0.28, 0.18], 300); this.R.chips(p, 14, [[0.40, 0.26, 0.17], [0.31, 0.19, 0.12], [0.36, 0.50, 0.22]], 520, 30); }
  // shot, or run into: it gives a little
  shake(v, k = 1) { v.wv += 2.2 * k; }
  tick(dt) {
    const Ru = this.R, Ps = Ru.players(); for (const v of this.L) {
      v.t += dt; const G = v.G; if (v.st === 0) { if (Math.abs(v.w) + Math.abs(v.wv) > 1e-3) { v.wv += (-v.w * 260 - v.wv * 7) * dt; v.w += v.wv * dt; G.scale.set(1 + v.w * 0.10, 1 - v.w * 0.12, 1 + v.w * 0.10); } continue; }
      if (v.st === 1) { const u = Math.min(1, v.t / 0.13), e = u * u, b = v.t < 0.5 ? 0.06 * Math.sin(v.t * 30) * Math.exp(-v.t * 7) : 0, h = v.what ? 0.15 : 0.20; G.scale.set(1 + 0.42 * e, 1 - (1 - h) * e + b, 1 + 0.42 * e); }
      if (v.st < 3) { if (v.t > BACK && !Ps.some((p) => Math.hypot(p.x - v.at.x, p.z - v.at.z) < v.r + 260)) { v.st = 3; v.t = 0; v.from = v.st0 = G.visible ? 1 : 0; G.visible = true; if (Ps.some((p) => p.distanceTo(v.at) < 3600)) Ru.loud('S_VegGrow', v.at, 0.9, rnd(0.94, 1.08)); } }
      else { const u = Math.min(1, v.t / 0.85), k = 1 + (Math.pow(2, -8 * u) * -1) * Math.cos(u * 11), a = v.from ? 0.20 : 0.03; G.scale.set(v.from ? 1.42 + (1 - 1.42) * k : a + (1 - a) * k, a + (1 - a) * k, v.from ? 1.42 + (1 - 1.42) * k : a + (1 - a) * k); if (v.t > 0.3 && !v.d[0].enabled && !Ps.some((p) => Math.hypot(p.x - v.at.x, p.z - v.at.z) < v.r + 60)) this.hard(v, true); if (u >= 1 && v.d[0].enabled) { v.st = 0; G.scale.set(1, 1, 1); v.w = v.wv = 0; } }
    }
  }
}
