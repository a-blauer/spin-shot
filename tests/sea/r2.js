const lg = (...a) => console.log('LOG', ...a), at = (x, y, z) => V(A.c[0] + x, z, A.c[1] + y); g.godMode = true; g.toSpawn = 0; g.spawned = 999; g.hud.helpT = 99; for (const E of g.enemies) E.dead = E.remove = true;
let px = 300, py = -6300, pz = 300; const hold = () => { P.pos.copy(at(px, py, pz)); P.vel.set(0, 0, 0); P.health = P.maxHealth; };
const cam = (x, y, z, X, Y, Z) => [A.c[0] + x, z, A.c[1] + y, A.c[0] + X, Z, A.c[1] + Y];
R.sw.dive = false; await sim(0.5, hold); const c1 = cam(700, -6000, 400, 0, -4300, 1500);
R.cue('free', 0); for (const t of [0.5, 1.0, 1.5, 1.5, 1.5, 1.5]) { await sim(t, hold); lg('h', R.B[0].h | 0, R.B[0].v | 0, R.B[0].st, 'net', R.nets[0].h | 0, R.k); await shot('t' + t, c1); }
await sim(3, hold); lg('h', R.B.map((b) => b.st + ':' + (b.h | 0)).join(' ')); await shot('later', c1);
px = 0; py = 5400; await sim(0.3, hold); R.free(1, false); const c2 = cam(-700, 4300, 700, 0, 7300, 1400); await shot('hall, 4 chains', c2); await shot('hall wide', cam(-2900, 5600, 1500, 0, 7300, 1400));
R.cue('free', 2); await sim(1.5, hold); await shot('one', c2); R.cue('free', 3); await sim(1.5, hold); await shot('two', c2); R.cue('free', 4); await sim(1.5, hold); await shot('three', c2); lg('H', R.H.tx, R.H.tz, R.H.h | 0);
R.cue('free', 5); for (const t of [1.5, 1.5, 1.5, 1.5, 1.5]) { await sim(t, hold); await shot('end ' + t, c2); } lg('fin', R.fin && R.fin.t, R.H.h | 0, R.H.st);
