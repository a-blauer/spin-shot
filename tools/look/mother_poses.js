// what the Mother Mold can be asked to do in the studio (mother.js): frame(o, t, dt) puts numbers in M.T
import * as THREE from 'three';
const V3 = (x, y, z) => new THREE.Vector3(x, y, z), ss = (t) => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); }, lerp = (a, b, t) => a + (b - a) * t;
export const studio = (scene, M) => ({
  start() {}, after() {},
  frame(o, t = 0) {
    M.rest(); const T = M.T; T.look = V3(0, 150, 1800); T.yaw = 0; T.hip.set(0, 435, 0); T.feet = 'root'; const d = (x, y, z) => M.dir(x, y, z), w = (x, y, z) => M.own(x, y, z);
    if (o.pose === 'stand') { T.hip.set(0, 400, 0); T.feet = 'walk'; }
    if (o.pose === 'roar') { T.lean = -0.16; T.hunch = 0.16; T.jaw = 1; T.ribs = 1; T.nod = -0.42; T.heat = 1; T.lid = 1.1; for (const e of [1, -1]) M.hand(e > 0 ? 0 : 1, w(e * 760, 120, 120), d(e * 0.5, 0.75, 0.4), d(e * 0.2, 0.3, -1), 0.05, { s: 1.1, hz: 2.5 }); }
    if (o.pose === 'walk') { const v = o.v || 500; T.hip.set(0, 390, v * t); T.feet = 'walk'; T.lean = 0.3; T.look = V3(0, 150, v * t + 1800); T.hz = 4; }
    if (o.pose === 'air') { T.hip.set(0, 900, 0); T.feet = 'air'; T.lean = 0.4; }
    if (o.pose === 'reach') { T.lean = 0.45; for (const e of [1, -1]) M.hand(e > 0 ? 0 : 1, w(e * 260, -420, 560), d(-e * 0.1, -0.2, 1), d(0, 1, 0.1), 0.1, { s: 0.8 }); }
    if (o.pose === 'fists') for (const e of [1, -1]) M.hand(e > 0 ? 0 : 1, w(e * 420, -100, 420), d(-e * 0.2, 0.2, 1), d(e * 0.3, 1, 0), 1, {});
    void ss; void lerp;
  },
});
