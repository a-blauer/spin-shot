"""(NOTES 505) Chapter 4, the Drowned Cistern. The hall: water falling a long way off, drops that take the whole vault to answer. A blind thing as long as a street: its hands on wet
   stone and on the vault, its tail, its belly, its jaws; its song; four dinner bells and a great one, and what that sounds like from inside somebody.   python3 sounds_o.py, then pack.py."""
import json, re, os, subprocess
from parts import *
from sounds_c import loopbed, wrap, write_loop
from sounds_h import bloop
from sounds_i import env
from sounds_m import stone, grind
from sounds_n import ring, choir
from core import kwin
import core

def splash(d=0.7, big=1.0, lo=380, hi=5200):
    """water thrown up and coming down again: a slap, a sheet of spray, drops"""
    s = nrm(tv(noise(d, 'pink'), 'bp', line([(0, hi), (d * 0.25, 2400), (d, lo)], d, True), 0.9)) * env((0, 0), (0.012, 1), (d * 0.3, 0.45), (d, 0), d)
    k = int(18 * big); dr = [(bloop(rng.uniform(500, 1900), rng.uniform(0.03, 0.08), rng.uniform(1.3, 2.0), 0.02), d * (0.25 + 0.7 * rng.uniform(0, 1)), rng.uniform(0.05, 0.2)) for _ in range(k)]
    return nrm(lay((s, 0, 1.0), (nrm(bp(noise(0.06, 'white'), 500, 5200)) * perc(0.06, 0.011), 0, 0.9), *dr, d=d))
def slap(f=120, wet=1.0):
    """a flat wet hand on stone"""
    return nrm(lay((nrm(bp(noise(0.12, 'white'), 420, 3600)) * perc(0.12, 0.017), 0, 1.0), (nrm(thud(f, 0.2, 0.5, 0.05)), 0, 0.9), (nrm(squelch(0.18, 700, 1.0)), 0.012, 0.35 * wet), d=0.34))
def flow(d, lo, hi, e, rate=26):
    """water that runs: noise that never keeps still"""
    m = lp(np.abs(rng.standard_normal(n_(d))), rate); m = m / (m.max() + 1e-9); return nrm(bp(noise(d, 'pink'), lo, hi) * (0.45 + 0.75 * m)) * e
def bell(f, d, tau=1.0, bright=5200, soft=0.0012, hum=1.0):
    """cast bronze: the hum an octave under, the third that is a little flat, the strike"""
    P = [(0.5, 2.6, 0.75 * hum), (1.0, 1.9, 1.0), (1.19, 1.5, 0.62), (1.5, 1.1, 0.42), (2.0, 0.95, 0.80), (2.52, 0.6, 0.36), (2.66, 0.55, 0.30), (3.01, 0.42, 0.42), (4.1, 0.28, 0.26), (5.4, 0.18, 0.20), (6.8, 0.12, 0.13)]
    y = modal([(f * a, tau * t, g) for a, t, g in P], d, lp(noise(0.006), bright) * perc(0.006, soft, 0.0002)); y2 = modal([(f * a * 1.0035, tau * t * 0.96, g) for a, t, g in P[:5]], d, lp(noise(0.006), bright) * perc(0.006, soft, 0.0002)); return nrm(nrm(y) + 0.6 * nrm(y2))
def links(d, k, lo=700, hi=1900, e=None):
    T = np.sort(rng.uniform(0, d - 0.1, k)); return lay(*[(ring(rng.uniform(lo, hi), 0.03, 0.12, 0.6), q, rng.uniform(0.3, 0.9) * (1 if e is None else float(np.interp(q, *e)))) for q in T], d=d)

if __name__ == '__main__':
    # ---- the bed: the last of a well falling into black water, a drip and the answer to it, a breath now and then of something large asleep
    L = 10.0; seed(5501)
    def air(d):
        ch = []
        for c in range(2): w = lp(rng.standard_normal(n_(d)), 0.25, 2); w = w / (np.abs(w).max() + 1e-9); ch.append(nrm(bp(noise(d, 'pink'), 500, 3200)) * (0.085 + 0.02 * w) + nrm(lp(noise(d, 'brown'), 170)) * (0.16 + 0.05 * w) + nrm(tv(noise(d, 'pink'), 'bp', 320 + 24 * w, 12)) * (0.03 + 0.02 * np.maximum(0, w)))
        return np.stack(ch, 1)
    t = t_(L); P = [(pan(np.sin(2 * np.pi * (round(f * L) / L) * t) * (0.6 + 0.4 * np.sin(2 * np.pi * t / L + p * 4)), p), 0, a) for f, a, p in ((N(-24, 220), 0.04, -0.2), (N(-12, 220), 0.016, 0.4), (N(-5, 220), 0.010, -0.5), (N(3, 220), 0.005, 0.6))]
    Q = [(pan(bloop(rng.uniform(560, 1500), 0.09, rng.uniform(1.5, 2.1), 0.025), rng.uniform(-0.9, 0.9)), rng.uniform(0, L - 0.4), rng.uniform(0.03, 0.09)) for _ in range(13)]
    write_loop('S_AmbCist', loopbed(L, air) + lay(*P, d=L) + wrap(verb(lay(*Q, d=L + 0.8), 5.5, 0.95, 0.07, 3800, 1000, stereo=True), L))

    # ---- the beast
    seed(5502); d = 0.95; e = env((0, 0), (0.12, 1), (0.6, 0.7), (d, 0), d); out('S_LevHiss', verb(sat(lay((nrm(tv(noise(d, 'white'), 'bp', line([(0, 1700), (0.3, 3400), (d, 1500)], d, True), 1.6)) * e, 0, 0.8), (voice(d, line([(0, 74), (0.3, 96), (d, 58)], d), [(0, 'u'), (0.4, 'uh'), (1, 'u')], 1.7, 0.9, 0.08, 0.7, 34, 0.7, 900) * e, 0, 0.75), *[(bloop(rng.uniform(150, 420), 0.09, 1.7, 0.04), rng.uniform(0.05, 0.8), rng.uniform(0.2, 0.5)) for _ in range(12)], d=d), 1.4), 1.6, 0.22, 0.012, 4200, 1100))
    seed(5503); d = 0.9; out('S_LevSnap', verb(sat(lay((nrm(modal(wood(210, 5, 0.05), 0.3)), 0, 1.0), (nrm(modal(wood(330, 5, 0.03), 0.2)), 0.006, 0.7), (slap(96), 0, 0.9), (nrm(boom(0.5, 104, 44, 0.11)), 0, 0.8), (splash(0.6, 0.8), 0.02, 0.5), d=d), 1.6), 1.4, 0.18, 0.01, 4600, 1200))
    seed(5504); d = 0.9; out('S_LevSlap', verb(sat(lay((slap(84), 0, 1.0), (nrm(boom(0.6, 92, 38, 0.14)), 0, 1.0), (splash(0.75, 1.0), 0.01, 0.7), (stone(170, 0.04, 0.3, 0.7), 0, 0.35), d=d), 1.6), 1.5, 0.18, 0.01, 4200, 1100))
    seed(5505); d = 0.42; out('S_LevStep', verb(lay((slap(74), 0, 1.0), (splash(0.34, 0.4), 0.01, 0.4), d=d), 1.3, 0.16, 0.008, 3400, 1000))
    seed(5506); d = 0.38; out('S_LevCling', verb(lay((nrm(squelch(0.2, 900, 1.0)), 0, 0.9), (nrm(osc(line([(0, 340), (0.05, 980), (0.09, 700)], 0.09, True))) * perc(0.09, 0.02, 0.003), 0.03, 0.4), (stone(420, 0.02, 0.2, 0.7), 0, 0.4), (nrm(debris(0.25, 700, 90, 2000)), 0.02, 0.2), d=d), 1.7, 0.2, 0.01, 4200, 1100))
    seed(5507); d = 1.1; out('S_LevTail', verb(lay((whoosh(0.95, 90, 620, 130, 1.0, 0.55, 'brown'), 0, 1.0), (whoosh(0.8, 300, 1700, 380, 1.3, 0.58), 0.05, 0.55), (nrm(cloth(0.8, 240, 1500)), 0.08, 0.35), d=d), 1.4, 0.18, 0.01, 3800, 1000))
    seed(5508); d = 1.5; out('S_LevCrack', verb(sat(lay((nrm(hp(noise(0.03, 'white'), 1500)) * perc(0.03, 0.003), 0, 1.3), (slap(70), 0.004, 1.0), (nrm(boom(0.9, 98, 34, 0.2)), 0, 1.1), (splash(1.0, 1.4), 0.01, 0.75), (nrm(debris(0.6, 1800, 140, 1300)), 0.02, 0.25), d=d), 1.7), 1.7, 0.2, 0.01, 4400, 1100))
    seed(5509); d = 2.3; e = env((0, 0), (0.10, 1), (1.2, 0.9), (d, 0), d); out('S_LevSlide', verb(sat(lay((flow(d, 320, 4600, e), 0, 1.0), (nrm(rumble(d, 48)) * e, 0, 0.85), (nrm(lp(noise(d, 'brown'), 260)) * e, 0, 0.6), (grind(d, 70, 700, 16, e), 0, 0.35), *[(splash(0.5, 0.6), q, 0.4) for q in np.arange(0.1, 1.6, 0.24)], d=d), 1.5), 1.6, 0.18, 0.012, 4000, 1000))
    seed(5510); d = 1.2; T = [0.02, 0.17, 0.33, 0.50, 0.68]; out('S_LevGulp', verb(sat(lay(*[(nrm(osc(line([(0, 92 + 22 * i), (0.10, 210 + 40 * i), (0.17, 120)], 0.17, True), shape='tri')) * env((0, 0), (0.03, 1), (0.17, 0), 0.17), q, 0.9 - 0.08 * i) for i, q in enumerate(T)], *[(nrm(squelch(0.16, 420 + 80 * i, 1.0)), q + 0.01, 0.4) for i, q in enumerate(T)], (voice(0.7, line([(0, 60), (0.7, 88)], 0.7), [(0, 'u'), (1, 'o')], 1.8, 0.4, 0.06, 0.6, 30, 0.9, 700) * env((0, 0), (0.2, 1), (0.7, 0), 0.7), 0.1, 0.5), d=d), 1.5), 1.3, 0.2, 0.01, 3000, 900))
    seed(5511); d = 2.1; e = env((0, 0), (0.06, 1), (1.65, 0.95), (d, 0), d); out('S_LevJet', verb(sat(lay((flow(d, 700, 8200, e, 60), 0, 1.0), (nrm(tv(noise(d, 'white'), 'bp', line([(0, 900), (0.1, 2600), (1.7, 2300), (d, 700)], d, True), 2.4)) * e, 0, 0.6), (nrm(lp(noise(d, 'brown'), 320)) * e, 0, 0.65), (nrm(rumble(d, 70)) * e, 0, 0.35), d=d), 1.5), 1.2, 0.16, 0.01, 5200, 1300))
    # the song: it comes up out of nothing, one voice, then more of them, and the glass of the water rings with it
    seed(5512); d = 2.9; e = env((0, 0), (0.6, 0.35), (2.0, 0.8), (2.7, 1), (d, 0), d); g = line([(0, 1.0), (1.4, 1.0), (2.7, 1.335), (d, 1.335)], d, True)
    sg = [osc(f * g * (1 + 0.006 * np.sin(2 * np.pi * v * t_(d) + p)), shape='sine') * env((0, 0), (s, 0), (s + 0.7, 1), (2.75, 1), (d, 0), d) for f, v, p, s in ((N(-12, 220), 4.6, 0, 0.0), (N(-5, 220), 5.1, 1, 0.3), (N(0, 220), 4.9, 2, 0.7), (N(3, 220), 5.4, 3, 1.1), (N(7, 220), 5.0, 4, 1.5), (N(12, 220), 5.7, 5, 1.9), (N(19, 220), 6.1, 2, 2.1))]
    vo = voice(d, 110 * g, [(0, 'u'), (0.5, 'o'), (0.9, 'a'), (1, 'a')], 1.55, 0.16, 0.02, 0.1, 40, 0.5, 1200) * e
    out('S_LevSong', verb(sat(lay((vo, 0, 0.8), *[(nrm(y), 0, a) for y, a in zip(sg, (0.40, 0.34, 0.30, 0.22, 0.20, 0.15, 0.10))], (nrm(tv(noise(d, 'white'), 'bp', 2093 * g, 60)) * e ** 2, 0, 0.16), (nrm(rumble(d, 55)) * e ** 2, 0, 0.4), d=d), 1.3), 2.6, 0.3, 0.015, 4600, 1200))
    seed(5513); d = 2.2; out('S_SongHit', verb(sat(lay((nrm(boom(1.3, 110, 34, 0.3)), 0, 1.2), (nrm(hp(noise(0.05, 'white'), 1800)) * perc(0.05, 0.007), 0, 0.9), (splash(1.6, 2.2, 260, 6800), 0, 0.95), *[(ring(rng.uniform(1700, 4200), rng.uniform(0.06, 0.2), 0.6, 0.6), 0.01 + 0.25 * rng.uniform(0, 1) ** 2, rng.uniform(0.08, 0.2)) for _ in range(12)], (choir(1.2, [N(0, 220), N(5, 220), N(12, 220)], 'a', env((0, 1), (0.2, 0.6), (1.2, 0), 1.2)), 0, 0.4), d=d), 1.7), 2.4, 0.26, 0.012, 4800, 1200))
    seed(5514); d = 2.1; n = n_(d); f0 = line([(0, 62), (0.2, 128), (0.55, 176), (1.05, 150), (1.6, 92), (d, 54)], d); e = env((0, 0), (0.10, 1), (1.35, 0.9), (d, 0), d)
    v1 = voice(d, f0, [(0, 'u'), (0.15, 'o'), (0.45, 'a'), (0.8, 'o'), (1, 'u')], 1.85, 0.32, 0.05, 0.55, 40, 0.9, 1500, 5.0, 0.3); v2 = voice(d, f0 * 2.02, [(0, 'o'), (0.4, 'a'), (1, 'uh')], 1.5, 0.3, 0.06, 0.5, 62, 0.0, 2200, 5.0); bub = 0.6 + 0.4 * np.sin(2 * np.pi * np.cumsum(line([(0, 9), (0.8, 15), (d, 8)], d)) / SR)
    out('S_LevRoar', verb(sat(lay((v1 * e, 0, 1.0), (v2 * e * bub, 0, 0.45), (flow(d, 300, 2600, e) * bub, 0, 0.35), (nrm(rumble(d, 52)) * e, 0, 0.45), *[(bloop(rng.uniform(130, 380), 0.10, 1.6, 0.04), rng.uniform(0.2, 1.7), rng.uniform(0.15, 0.35)) for _ in range(14)], d=d), 1.8), 2.6, 0.3, 0.015, 3600, 1000))
    seed(5515); d = 2.2; out('S_LevDrop', verb(sat(lay((nrm(boom(1.5, 92, 28, 0.36)), 0, 1.35), (slap(60), 0, 1.0), (splash(1.7, 2.6, 240, 5600), 0.005, 1.0), (nrm(thud(52, 0.5, 0.5, 0.12)), 0, 0.8), (stone(120, 0.08, 0.5, 0.9), 0.01, 0.4), d=d), 1.7), 2.0, 0.22, 0.012, 3800, 1000))

    # ---- bells and chains
    seed(5516); d = 3.0; out('S_BellSmall', verb(lay((bell(392, d, 0.62, 6500, 0.0009), 0, 1.0), (nrm(hp(noise(0.01, 'white'), 2200)) * perc(0.01, 0.0016), 0, 0.35), d=d), 2.6, 0.28, 0.015, 5200, 1300))
    seed(5517); d = 1.1; out('S_BellDull', verb(lay((lp(bell(370, d, 0.10, 1500, 0.004), 1500), 0, 1.0), (nrm(thud(150, 0.16, 0.4, 0.03)), 0, 0.4), d=d), 1.2, 0.16, 0.01, 2400, 900))
    seed(5518); d = 5.2; out('S_BellBig', verb(sat(lay((bell(123.5, d, 1.25, 3400, 0.0022, 1.25), 0, 1.0), (nrm(boom(1.4, 84, 36, 0.32)), 0, 0.6), (nrm(modal(plate(520, 8, 0.10, 1.0, 0.8), 0.5)), 0, 0.20), d=d), 1.2), 3.4, 0.3, 0.02, 4200, 1000))
    seed(5519); d = 1.3; out('S_BellSwing', verb(lay((whoosh(1.15, 80, 430, 110, 1.0, 0.5, 'brown'), 0, 1.0), (whoosh(1.0, 240, 950, 300, 1.4, 0.52), 0.05, 0.45), (links(1.1, 12, 500, 1300), 0.05, 0.22), (nrm(osc(line([(0, 131), (0.55, 112), (1.1, 126)], 1.1), shape='tri')) * swell(1.1, 0.5, 2.4), 0.05, 0.22), d=d), 1.6, 0.2, 0.012, 3400, 1000))
    seed(5520); d = 0.8; e = env((0, 0), (0.08, 1), (0.5, 0.7), (d, 0), d); out('S_BellDrag', verb(sat(lay((grind(d, 90, 1700, 30, e), 0, 0.9), (lp(bell(123.5, d, 0.22, 2200, 0.004), 2600) * e, 0, 0.7), (flow(d, 400, 3600, e), 0, 0.45), (stone(210, 0.04, 0.3, 0.9), 0, 0.5), d=d), 1.4), 1.6, 0.2, 0.01, 3800, 1000))
    seed(5521); d = 1.3; T = np.cumsum(line([(0, 0.052), (0.35, 0.020), (1, 0.017)], 1.0)[np.linspace(0, n_(1.0) - 1, 50).astype(int)]); out('S_ChainRun', verb(sat(lay(*[(ring(rng.uniform(620, 1500), 0.03, 0.12, 0.7), q, rng.uniform(0.4, 0.9)) for q in T if q < 1.1], (nrm(rumble(1.1, 80)) * env((0, 0), (0.2, 1), (1.1, 0), 1.1), 0, 0.35), (nrm(modal(plate(300, 7, 0.08, 1.0, 0.8), 0.4)), 1.08, 0.7), d=d), 1.4), 1.6, 0.2, 0.01, 4600, 1200))
    seed(5522); d = 0.22; out('S_ChainLink', verb(lay((ring(1240, 0.03, 0.12, 0.7), 0, 1.0), (ring(830, 0.03, 0.12, 0.6), 0.03, 0.5), d=d), 1.8, 0.24, 0.012, 5000, 1300))
    seed(5523); d = 1.4; out('S_HatBonk', verb(sat(lay((nrm(modal([(196, 0.09, 1.0), (412, 0.06, 0.6), (690, 0.03, 0.35)], 0.5, lp(noise(0.004), 2400) * perc(0.004, 0.0015, 0.0003))), 0, 1.2), (stone(150, 0.07, 0.5, 1), 0, 0.9), (nrm(boom(0.7, 100, 42, 0.16)), 0, 0.8), (nrm(debris(0.7, 1500, 130, 1300)), 0.02, 0.3), *[(ring(N(k, 220) * 6, 0.12, 0.4, 0.4), 0.18 + 0.09 * i, 0.12) for i, k in enumerate((7, 4, 9, 2))], d=d), 1.5), 1.4, 0.18, 0.01, 4600, 1200))
    seed(5524); d = 3.0; out('S_BellIn', verb(sat(lay((lp(bell(123.5, d, 0.8, 1300, 0.005, 1.5), 620), 0, 1.0), (nrm(boom(0.8, 90, 40, 0.2)), 0, 0.8), (nrm(squelch(0.3, 380, 1.0)), 0.02, 0.35), *[(bloop(rng.uniform(140, 340), 0.1, 1.6, 0.04), 0.06 + 0.5 * rng.uniform(0, 1), 0.3) for _ in range(6)], (voice(0.4, line([(0, 120), (0.1, 260), (0.4, 90)], 0.4), [(0, 'u'), (0.3, 'uh'), (1, 'u')], 1.7, 0.3, 0.05, 0.4, 40, 0.5) * env((0, 0), (0.04, 1), (0.4, 0), 0.4), 0.0, 0.6), d=d), 1.4), 1.4, 0.16, 0.01, 2000, 800))

    # ---- what comes down
    seed(5525); d = 1.5; T = np.sort(0.9 * rng.uniform(0, 1, 15) ** 1.5); out('S_PillarCrack', verb(sat(lay(*[(stone(rng.uniform(140, 620), rng.uniform(0.02, 0.07), 0.4, 1), q, rng.uniform(0.35, 1.0)) for q in T], (nrm(hp(noise(0.04, 'white'), 1200)) * perc(0.04, 0.006), 0, 0.9), (grind(1.2, 50, 800, 14, env((0, 0.3), (0.3, 1), (1.2, 0), 1.2)), 0, 0.5), (nrm(debris(1.2, 1200, 200, 1200)), 0, 0.3), d=d), 1.6), 1.8, 0.2, 0.012, 4200, 1100))
    seed(5526); d = 3.2; H = [0.34, 0.52, 0.80, 1.18, 1.6, 2.05]; e = env((0, 0), (0.1, 0.7), (0.5, 1), (2.2, 0.6), (d, 0), d); out('S_PillarFall', verb(sat(lay((whoosh(0.5, 120, 700, 300, 1.0, 0.8, 'brown'), 0, 0.6), *[(nrm(boom(0.9, rng.uniform(78, 104), 34, 0.2)), q, 1.2 * 0.84 ** i) for i, q in enumerate(H)], *[(stone(rng.uniform(90, 190), 0.09, 0.6, 1), q + 0.004, 0.9 * 0.84 ** i) for i, q in enumerate(H)], *[(splash(0.9, 1.2), q + 0.01, 0.6 * 0.86 ** i) for i, q in enumerate(H)], (nrm(rumble(d, 46)) * e, 0, 0.8), (nrm(debris(2.4, 2200, 150, 900)), 0.3, 0.35), d=d), 1.7), 2.4, 0.24, 0.015, 3800, 1000))
    seed(5527); d = 3.8; T = np.sort(np.r_[rng.uniform(0, 0.25, 12), 0.2 + 2.6 * rng.uniform(0, 1, 46) ** 1.3]); e = env((0, 0), (0.06, 1), (1.4, 0.8), (d, 0), d); out('S_VaultFall', verb(sat(lay(*[(stone(rng.uniform(110, 560), rng.uniform(0.03, 0.08), 0.4, 1), q, rng.uniform(0.25, 0.9) * (1 - 0.18 * q)) for q in T], *[(splash(0.7, 0.9), q, rng.uniform(0.2, 0.5)) for q in T[10::5]], (nrm(boom(1.6, 88, 28, 0.4)), 0, 1.3), (nrm(boom(1.2, 80, 30, 0.3)), 0.7, 0.8), (nrm(rumble(d, 44)) * e, 0, 0.95), (nrm(debris(3.0, 3200, 200, 800)), 0, 0.45), d=d), 1.7), 2.8, 0.26, 0.015, 3800, 1000))
    seed(5528); d = 1.0; out('S_BrickFall', verb(sat(lay((stone(170, 0.06, 0.4, 1), 0, 0.9), (stone(260, 0.04, 0.3, 1), 0.03, 0.5), (stone(215, 0.04, 0.3, 0.9), 0.09, 0.4), (nrm(boom(0.7, 96, 40, 0.15)), 0, 0.9), (splash(0.8, 1.2), 0.005, 0.75), d=d), 1.6), 1.6, 0.18, 0.01, 4200, 1100))
    seed(5529); d = 1.7; e = env((0, 0), (0.2, 1), (1.0, 0.6), (d, 0), d); cr = nrm(osc(line([(0, 78), (0.5, 112), (1.0, 84), (d, 70)], d), shape='saw') * (lp(np.abs(rng.standard_normal(n_(d))), 34) > 0.012)); out('S_GateGroan', verb(sat(lay((nrm(boom(0.9, 86, 36, 0.22)), 0, 1.0), (nrm(modal(wood(82, 6, 0.16), 0.8)), 0, 0.9), (bp(cr, 160, 1500) * e, 0.05, 0.6), (nrm(modal(plate(190, 7, 0.1, 1.0, 0.7), 0.5)), 0.01, 0.35), d=d), 1.6), 1.9, 0.2, 0.012, 3600, 1000))
    seed(5530); d = 3.0; T = np.sort(np.r_[rng.uniform(0, 0.10, 12), 0.08 + 1.2 * rng.uniform(0, 1, 26) ** 1.6]); e = env((0, 0), (0.12, 1), (1.4, 0.7), (d, 0), d); out('S_GateBreak', verb(sat(lay(*[(nrm(modal(wood(rng.uniform(110, 720), 5, 0.06), 0.3)), q, rng.uniform(0.35, 1.0)) for q in T], (nrm(hp(noise(0.14, 'white'), 800)) * perc(0.14, 0.03), 0, 0.9), (nrm(boom(1.6, 94, 28, 0.4)), 0, 1.4), (flow(d, 260, 4200, e), 0.05, 0.8), (nrm(modal(plate(210, 8, 0.2, 1.0, 0.8), 0.9)), 0.02, 0.4), (nrm(rumble(d, 46)) * e, 0, 0.6), d=d), 1.8), 2.4, 0.24, 0.015, 4200, 1100))
    seed(5531); d = 4.4; e = env((0, 0), (0.35, 1), (2.4, 0.8), (d, 0), d); gl = [(bloop(rng.uniform(170, 620), rng.uniform(0.05, 0.13), rng.uniform(1.4, 2.1), 0.03), q, rng.uniform(0.15, 0.5)) for q in np.sort(rng.uniform(1.4, 4.1, 46))]; out('S_WaterOut', verb(sat(lay((flow(d, 240, 5200, e, 18), 0, 1.0), (nrm(lp(noise(d, 'brown'), 240)) * e, 0, 0.8), (nrm(rumble(d, 42)) * e, 0, 0.6), *gl, d=d), 1.4), 2.4, 0.24, 0.015, 3800, 1000))

    # ---- how much of each is cut off, for the game
    here = os.path.dirname(os.path.abspath(__file__)); ref = json.load(open(here + '/reference_levels.json')); J = here + '/../../src/audio_trim.js'; js = open(J).read()
    def level(n):
        raw = subprocess.run(['ffmpeg', '-v', 'quiet', '-i', os.path.join(core.OUT, n + '.mp3'), '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True).stdout; return kwin(np.frombuffer(raw, np.float32).astype(float))
    S = ref['S_Slam']
    for n, tgt in dict(S_AmbCist=ref['S_AmbWater'] if 'S_AmbWater' in ref else ref['S_AmbWind'], S_LevHiss=S - 8, S_LevSnap=S - 3, S_LevSlap=S - 3, S_LevStep=S - 12, S_LevCling=S - 13, S_LevTail=S - 6, S_LevCrack=S - 1, S_LevSlide=S - 2, S_LevGulp=S - 6, S_LevJet=S - 4, S_LevSong=S - 3, S_SongHit=S, S_LevRoar=S - 1, S_LevDrop=S,
                       S_BellSmall=S - 7, S_BellDull=S - 10, S_BellBig=S - 2, S_BellSwing=S - 6, S_BellDrag=S - 9, S_ChainRun=S - 7, S_ChainLink=S - 15, S_HatBonk=S - 3, S_BellIn=S - 4, S_PillarCrack=S - 4, S_PillarFall=S, S_VaultFall=S, S_BrickFall=S - 5, S_GateGroan=S - 3, S_GateBreak=S, S_WaterOut=S - 4).items():
        v = round(10 ** ((tgt - level(n)) / 20), 2); js = re.sub(r'(, )?' + n + r': [\d.]+(?=[,}])', '', js, count=1); js = js.replace('export const TRIM = {', 'export const TRIM = {%s: %s, ' % (n, v), 1); print(n, v, end='  ')
    if 'S_AmbCist: [' not in js: js = js.replace('export const LOOPS = {', 'export const LOOPS = {S_AmbCist: [0.5, 10.5], ', 1)
    js = js.replace('{, ', '{'); open(J, 'w').write(js); print()
