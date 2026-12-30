"""(NOTES 503) Chapter 4, the Catacombs. The well: air over deep water, a drip that takes its time, wind in the mouths of a thousand graves. Bones by the
   cartload; three crowns, and what each does; swords as long as a house; a censer like a bell; coffins kicked, broken, dug up; the mole, who digs, comes up,
   shouts and falls; and at the end a king who wakes, his sword out of the stone, and the water going down.   python3 sounds_n.py, then pack.py."""
import json, re, os, subprocess
from parts import *
from sounds_c import loopbed, wrap, write_loop
from sounds_h import bloop
from sounds_i import env, fireroar
from sounds_m import stone, grind
from core import kwin
import core

def ring(f, tau=0.16, d=0.5, hard=1.0):
    """a crown, a sword, a goblet: thin metal struck"""
    return nrm(modal([(f, tau, 0.7), (f * 1.52, tau * 0.9, 0.8), (f * 2.41, tau * 0.7, 1.0), (f * 3.87, tau * 0.45, 0.5 * hard), (f * 5.6, tau * 0.25, 0.3 * hard)], d, hp(noise(0.002), 2600) * perc(0.002, 0.0006, 0.0001)))
def bone(f=900, d=0.14):
    """a dry hollow knock"""
    return nrm(modal([(f, 0.014, 1), (f * 1.71, 0.010, 0.7), (f * 2.9, 0.006, 0.45), (f * 0.52, 0.018, 0.5)], d, hp(noise(0.0025), 900) * perc(0.0025, 0.0008, 0.0001)))
def shing(d, f0=2600, f1=5200, tau=0.2):
    """an edge drawn: a band of metal going up, and the ring it leaves"""
    return nrm(0.5 * tv(noise(d, 'white'), 'bp', line([(0, f0), (d * 0.4, f1), (d, f1 * 0.9)], d, True), 9) * perc(d, tau * 0.7, 0.004) + 0.6 * modal([(f0 * 0.71, tau, 0.6), (f0 * 1.13, tau * 0.8, 1), (f0 * 1.87, tau * 0.6, 0.8), (f0 * 2.6, tau * 0.4, 0.4)], d) * np.minimum(1, t_(d) / 0.01))
def choir(d, notes, vow='o', e=None):
    """a few voices a long way off on one vowel"""
    y = np.zeros(n_(d)); tt = t_(d)
    for f in notes:
        for k in range(2): y += voice(d, f * (1 + 0.004 * (k - 0.5) * 2), [(0, vow), (1, vow)], 1.05, 0.10, 0.012, 0, tilt=900) * rng.uniform(0.8, 1.0)
    return nrm(y) * (e if e is not None else 1.0)
def soil(d, rate=9, lo=160, hi=1500, e=None):
    """claws in earth, stroke after stroke"""
    n = n_(d); y = np.zeros(n); t = 0.02; k = 0
    while t < d - 0.05: s = nrm(bp(noise(0.13, 'pink'), lo * rng.uniform(0.8, 1.2), hi * rng.uniform(0.7, 1.3))) * swell(0.13, 0.3, 1.2); i = n_(t); j = min(n, i + len(s)); y[i:j] += s[:j - i] * rng.uniform(0.6, 1.0); t += 1 / rate * rng.uniform(0.85, 1.15); k += 1
    return nrm(y) * (e if e is not None else 1.0)

if __name__ == '__main__':
    # ---- the bed: a shaft of air over deep water; the wind goes over the mouths of the graves as over bottles; a drip and its answer; a chain that gives
    L = 10.0; seed(5301)
    def air(d):
        ch = []
        for c in range(2):
            w = lp(rng.standard_normal(n_(d)), 0.22, 2); w = w / (np.abs(w).max() + 1e-9); w2 = lp(rng.standard_normal(n_(d)), 0.3, 2); w2 = w2 / (np.abs(w2).max() + 1e-9)
            ch.append(nrm(lp(noise(d, 'brown'), 150)) * (0.19 + 0.07 * w) + nrm(tv(noise(d, 'pink'), 'bp', 238 + 22 * w2, 16)) * (0.05 + 0.045 * np.maximum(0, w2)) + nrm(tv(noise(d, 'pink'), 'bp', 357 + 30 * w, 18)) * (0.03 + 0.035 * np.maximum(0, w)) + nrm(bp(noise(d, 'pink'), 700, 2400)) * (0.012 + 0.008 * w2))
        return np.stack(ch, 1)
    t = t_(L); P = []
    for f, a, p in ((N(-24, 220), 0.045, -0.3), (N(-17, 220), 0.03, 0.35), (N(-12, 220), 0.016, 0.0), (N(-9, 220), 0.008, 0.6)): f = round(f * L) / L; P.append((pan(np.sin(2 * np.pi * f * t) * (0.7 + 0.3 * np.sin(2 * np.pi * t / L + p * 5)), p), 0, a))
    Q = [(pan(bloop(rng.uniform(520, 980), 0.10, 1.8, 0.03), rng.uniform(-0.8, 0.8)), rng.uniform(0, L - 0.4), rng.uniform(0.03, 0.07)) for _ in range(5)] + [(pan(stone(rng.uniform(300, 700), 0.03, 0.3, 0.3), rng.uniform(-0.9, 0.9)), rng.uniform(0, L - 0.4), rng.uniform(0.008, 0.018)) for _ in range(3)] + [(pan(ring(rng.uniform(420, 560), 0.05, 0.3, 0.3), 0.5), 6.1, 0.014), (pan(ring(rng.uniform(380, 500), 0.05, 0.3, 0.3), 0.5), 6.32, 0.010)]
    write_loop('S_AmbTomb', loopbed(L, air) + lay(*P, d=L) + wrap(verb(lay(*Q, d=L + 0.8), 5.0, 0.95, 0.09, 3200, 900, stereo=True), L))

    # ---- bones
    seed(5302); d = 0.34; out('S_BoneTap', verb(lay((bone(860), 0, 1.0), (bone(1180), 0.055, 0.5), (bone(700), 0.12, 0.34), d=d), 1.4, 0.16, 0.008, 3600, 1000))
    seed(5303); d = 2.5; T = np.sort(np.r_[rng.uniform(0, 0.12, 14), 0.1 + 1.9 * rng.uniform(0, 1, 60) ** 1.35])
    out('S_BoneFall', verb(sat(lay(*[(bone(rng.uniform(420, 1500), 0.14), q, rng.uniform(0.25, 0.9) * (1 - 0.3 * q)) for q in T], (nrm(boom(1.1, 92, 34, 0.26)), 0, 0.95), (nrm(rumble(d, 60)) * env((0, 0), (0.1, 1), (1.2, 0.7), (d, 0), d), 0, 0.55), (nrm(debris(1.8, 1900, 120, 1200)), 0.02, 0.32), (stone(120, 0.08, 0.6, 1), 0.02, 0.6), d=d), 1.5), 1.7, 0.22, 0.01, 3600, 900))

    # ---- the crowns
    seed(5304); d = 0.8; out('S_CrownTake', verb(lay((ring(1040, 0.22, 0.7), 0.05, 0.8), (ring(1560, 0.16, 0.5), 0.13, 0.5), (whoosh(0.4, 500, 2200, 1500, 2.0, 0.4), 0, 0.3), d=d), 1.6, 0.24, 0.01, 5200, 1400))
    seed(5305); d = 1.5; b = [0, 0.27, 0.45, 0.57, 0.66]; roll = [0.72 + 0.62 * (1 - (1 - k / 22) ** 1.6) for k in range(22)]
    out('S_CrownFall', verb(lay(*[(ring(rng.uniform(1180, 1320), 0.13, 0.4), q, 0.9 * 0.68 ** i) for i, q in enumerate(b)], (stone(230, 0.03, 0.3, 0.8), 0, 0.5), *[(ring(1240 + 26 * k, 0.03, 0.12, 0.5), q, 0.20 * (1 - k / 30)) for k, q in enumerate(roll)], d=d), 1.5, 0.2, 0.01, 5000, 1300))
    seed(5306); d = 1.7; e = env((0, 0), (0.05, 1), (0.5, 0.7), (d, 0), d)
    out('S_CrownOn', verb(lay(*[(tone(N(k, 220), 1.6, 0.55, 'tri', 0.02, 0.002, 0.006), 0.02 * i, a) for i, (k, a) in enumerate(((-12, 0.55), (0, 0.5), (7, 0.42), (12, 0.34), (16, 0.20)))], *[(ring(N(k, 220) * 4, 0.35, 1.1, 0.7), 0.03 + 0.05 * i, 0.20) for i, k in enumerate((0, 7, 12))], (choir(d, [N(-12, 220), N(-5, 220)], 'o', e), 0, 0.30), d=d), 1.6, 0.26, 0.012, 5200, 1500))
    seed(5307); d = 1.3; out('S_CrownOff', verb(lay(*[(ring(N(k, 220) * 4, 0.24, 0.8, 0.6), 0.10 * i, 0.42 - 0.05 * i) for i, k in enumerate((12, 7, 3, 0))], (whoosh(1.0, 2200, 900, 300, 2.0, 0.35), 0.05, 0.4), d=d), 1.6, 0.26, 0.012, 5000, 1300))
    seed(5308); d = 1.0; e = env((0, 0), (0.45, 1), (0.6, 0.9), (d, 0), d); out('S_CrownUse', verb(sat(lay((choir(d, [N(-17, 220), N(-16, 220)], 'u', e), 0, 0.7), (nrm(osc(line([(0, 180), (d, 520)], d, True), shape='tri')) * e, 0, 0.3), (whoosh(d, 300, 1900, 900, 2.4, 0.55), 0, 0.5), (ring(760, 0.3, 0.6), 0.5, 0.35), d=d), 1.4), 1.3, 0.22, 0.01, 4200, 1200))
    seed(5309); d = 0.6; out('S_ThornUp', verb(sat(lay((stone(260, 0.03, 0.3, 1), 0, 0.7), *[(shing(0.4, rng.uniform(2100, 3100), rng.uniform(4400, 6000), 0.08), 0.012 + 0.028 * i, 0.55 - 0.07 * i) for i in range(4)], (nrm(debris(0.35, 1600, 200, 1400)), 0.01, 0.3), (nrm(thud(120, 0.16, 0.5, 0.04)), 0, 0.6), d=d), 1.4), 0.9, 0.14, 0.006, 5200, 1400))
    seed(5310); d = 1.5; cr = nrm(hp(noise(0.5, 'white'), 500)) * perc(0.5, 0.05, 0.0004); zz = nrm(bp(noise(0.5, 'white'), 1800, 7000)) * (lp(np.abs(rng.standard_normal(n_(0.5))), 90) > 0.62) * perc(0.5, 0.16)
    out('S_StormHit', verb(sat(lay((cr, 0, 1.9), (nrm(hp(noise(0.05, 'white'), 2500)) * perc(0.05, 0.006), 0, 1.5), (nrm(boom(1.2, 100, 40, 0.26)), 0.004, 0.75), (nrm(tv(noise(1.3, 'brown'), 'lp', line([(0, 1400), (1.3, 160)], 1.3, True), 0.8)) * perc(1.3, 0.34), 0.01, 0.55), (zz, 0.05, 0.6), d=d), 1.8), 1.6, 0.2, 0.008, 4600, 1100))
    seed(5311); d = 0.42; out('S_SwordGo', verb(lay((shing(0.4, 2300, 3900, 0.12), 0, 0.6), (whoosh(0.36, 700, 3400, 1500, 1.8, 0.3), 0, 0.7), d=d), 0.9, 0.14, 0.006, 5600, 1500))
    seed(5312); d = 1.0; out('S_SwordHit', verb(sat(lay((ring(610, 0.26, 0.9), 0, 0.8), (ring(873, 0.2, 0.7), 0.004, 0.5), (stone(190, 0.05, 0.4, 1), 0, 0.8), (nrm(thud(96, 0.2, 0.5, 0.05)), 0, 0.7), (nrm(debris(0.4, 1400, 160, 1500)), 0.01, 0.2), d=d), 1.4), 1.2, 0.18, 0.008, 5000, 1300))
    seed(5313); d = 2.3; e = env((0, 0), (0.2, 1), (1.2, 0.8), (1.5, 0), 1.5)
    out('S_SwordLift', verb(sat(lay((stone(110, 0.08, 0.6, 1), 0, 0.7), (grind(1.5, 80, 900, 26, e), 0, 0.7), (shing(1.5, 900, 1800, 0.7) * e, 0.1, 0.5), (ring(310, 0.8, 1.6), 0.12, 0.45), (ring(233, 0.9, 1.5), 0.3, 0.4), (nrm(boom(0.7, 86, 38, 0.18)), 1.45, 0.7), (stone(140, 0.07, 0.5, 1), 1.45, 0.6), d=d), 1.4), 1.8, 0.24, 0.012, 4200, 1000))

    # ---- the censer
    def links(d, k, lo=900, hi=2100): return lay(*[(ring(rng.uniform(lo, hi), 0.03, 0.12, 0.6), rng.uniform(0, d - 0.12), rng.uniform(0.2, 0.7)) for _ in range(k)], d=d)
    seed(5314); d = 2.4; out('S_Censer', verb(lay((modal([(f * 172, t0 * 1.5, g) for f, t0, g in core.BELL], d, lp(noise(0.004), 5200) * perc(0.004, 0.0012, 0.0003)), 0, 0.9), (links(0.7, 14), 0.02, 0.18), (nrm(thud(84, 0.2, 0.5, 0.05)), 0, 0.4), d=d), 1.9, 0.24, 0.012, 4600, 1200))
    seed(5315); d = 1.5; out('S_CenserGo', verb(lay((whoosh(1.4, 110, 520, 160, 1.1, 0.48, 'brown'), 0, 1.0), (whoosh(1.2, 260, 900, 320, 1.4, 0.5), 0.1, 0.35), (links(1.3, 12, 700, 1500), 0.05, 0.16), (nrm(osc(line([(0, 205), (0.6, 168), (1.2, 196)], 1.2), shape='saw')) * swell(1.2, 0.5, 2.5) * 0.2, 0.1, 0.35), d=d), 1.6, 0.2, 0.01, 3600, 1000))

    # ---- graves and coffins
    seed(5316); d = 1.3; out('S_GraveOpen', verb(sat(lay((stone(130, 0.07, 0.5, 1), 0, 0.9), (stone(205, 0.05, 0.4, 1), 0.05, 0.6), (stone(168, 0.05, 0.4, 0.8), 0.15, 0.45), (nrm(thud(74, 0.3, 0.5, 0.08)), 0, 0.8), (nrm(debris(0.9, 2300, 160, 900)), 0.02, 0.4), (nrm(bp(noise(0.9, 'brown'), 120, 900)) * env((0, 0.3), (0.12, 1), (0.9, 0), 0.9), 0.04, 0.6), d=d), 1.5), 1.2, 0.18, 0.008, 3800, 1000))
    seed(5317); d = 1.7; e = env((0, 0), (0.12, 1), (0.8, 0.9), (1.0, 0), 1.0); out('S_LidOff', verb(sat(lay((stone(150, 0.05, 0.4, 1), 0, 0.5), (grind(1.0, 90, 1300, 30, e), 0, 1.0), (nrm(rumble(1.0, 50)) * e, 0, 0.5), (stone(96, 0.1, 0.6, 1), 1.02, 0.9), (nrm(boom(0.6, 90, 38, 0.15)), 1.02, 0.8), d=d), 1.4), 1.5, 0.2, 0.01, 3800, 1000))
    seed(5318); d = 0.9; out('S_CoffinKick', verb(sat(lay((nrm(modal(wood(118, 5, 0.09), 0.4)), 0, 1.0), (nrm(modal(wood(176, 5, 0.06), 0.3)), 0.004, 0.6), (nrm(thud(78, 0.24, 0.5, 0.06)), 0, 0.9), (scrape(0.75, 220, 2100, 50) * env((0, 0.2), (0.1, 1), (0.75, 0), 0.75), 0.06, 0.5), *[(bone(rng.uniform(600, 1100)), 0.05 + 0.07 * i, 0.22) for i in range(4)], d=d), 1.5), 1.1, 0.16, 0.008, 4200, 1100))
    seed(5319); d = 1.5; T = np.sort(np.r_[rng.uniform(0, 0.05, 5), 0.04 + 0.8 * rng.uniform(0, 1, 12) ** 1.7])
    out('S_CoffinBreak', verb(sat(lay(*[(nrm(modal(wood(rng.uniform(140, 560), 5, 0.05), 0.24)), q, rng.uniform(0.35, 0.95)) for q in T], (nrm(hp(noise(0.1, 'white'), 900)) * perc(0.1, 0.02), 0, 0.7), (nrm(boom(0.7, 94, 40, 0.16)), 0, 0.8), *[(bone(rng.uniform(600, 1400)), 0.12 + 0.6 * rng.uniform(0, 1), rng.uniform(0.2, 0.45)) for _ in range(9)], (nrm(debris(0.7, 1800, 160, 1700)), 0.01, 0.25), d=d), 1.6), 1.3, 0.18, 0.008, 4200, 1100))

    # ---- the mole
    seed(5320); d = 1.6; e = env((0, 0.2), (0.4, 0.8), (1.2, 1), (d, 0), d); out('S_MoleDig', verb(sat(lay((soil(d, 10.5, 150, 1700, e), 0, 1.0), (nrm(rumble(d, 55)) * e, 0, 0.6), (nrm(debris(1.5, 700, 900, 900)) * 1.0, 0, 0.35), *[(stone(rng.uniform(240, 460), 0.02, 0.2, 0.8), rng.uniform(0.1, 1.3), rng.uniform(0.15, 0.4)) for _ in range(6)], d=d), 1.5), 1.1, 0.16, 0.008, 3600, 1000))
    seed(5321); d = 1.5; sn = voice(0.5, line([(0, 150), (0.12, 230), (0.5, 120)], 0.5), [(0, 'u'), (0.3, 'ae'), (1, 'uh')], 1.5, 0.5, 0.05, 0.5, 60, 0.4) * env((0, 0), (0.05, 1), (0.5, 0), 0.5)
    out('S_MoleUp', verb(sat(lay((nrm(boom(0.9, 98, 36, 0.2)), 0, 1.1), (nrm(tv(noise(0.8, 'pink'), 'lp', line([(0, 3600), (0.8, 260)], 0.8, True), 0.8)) * perc(0.8, 0.17), 0, 0.9), (nrm(debris(1.3, 2600, 120, 800)), 0.02, 0.5), (sn, 0.16, 0.55), (stone(160, 0.05, 0.4, 1), 0.02, 0.6), d=d), 1.6), 1.3, 0.18, 0.008, 3800, 1000))
    seed(5322); d = 1.9; n = n_(d); f0 = line([(0, 96), (0.16, 205), (0.5, 268), (0.95, 232), (1.4, 150), (d, 84)], d); v1 = voice(d, f0, [(0, 'u'), (0.1, 'ae'), (0.45, 'a'), (0.75, 'ae'), (1, 'o')], 1.45, 0.3, 0.05, 0.55, 48, 0.8, 1900, 5.0, 0.3); v2 = voice(d, f0 * 2.96, [(0, 'i'), (0.4, 'e'), (1, 'uh')], 1.15, 0.4, 0.07, 0.6, 70, 0.0, 2600, 5.0)
    tr = 0.62 + 0.38 * np.sin(2 * np.pi * np.cumsum(line([(0, 13), (0.8, 24), (d, 15)], d)) / SR); e = env((0, 0), (0.09, 1), (1.15, 0.92), (d, 0), d)
    out('S_MoleRoar', verb(sat(lay((v1 * e, 0, 1.0), (v2 * e * tr, 0, 0.42), (nrm(tv(noise(d, 'pink'), 'bp', line([(0, 500), (0.4, 1500), (d, 420)], d, True), 1.2)) * e * tr, 0, 0.3), (nrm(rumble(d, 60)) * e, 0, 0.35), d=d), 1.8), 1.7, 0.24, 0.012, 4200, 1100))
    seed(5323); d = 0.5; out('S_MoleStep', verb(sat(lay((nrm(thud(70, 0.26, 0.5, 0.07)), 0, 1.0), (nrm(bp(noise(0.16, 'pink'), 160, 1100)) * perc(0.16, 0.04, 0.004), 0.004, 0.5), (cloth(0.3, 260, 1400), 0.05, 0.2), *[(ring(rng.uniform(2300, 3600), 0.03, 0.12, 0.5), 0.05 + 0.045 * i, 0.10) for i in range(4)], d=d), 1.3), 0.9, 0.14, 0.006, 3400, 1000))
    seed(5324); d = 2.2; out('S_MoleFall', verb(sat(lay((nrm(boom(1.4, 90, 30, 0.34)), 0, 1.3), (nrm(thud(58, 0.5, 0.5, 0.12)), 0, 0.9), (nrm(tv(noise(1.0, 'pink'), 'lp', line([(0, 2200), (1.0, 220)], 1.0, True), 0.8)) * perc(1.0, 0.18), 0, 0.7), *[(ring(rng.uniform(900, 3000), rng.uniform(0.04, 0.12), 0.35), 0.05 + 1.1 * rng.uniform(0, 1) ** 1.6, rng.uniform(0.1, 0.32)) for _ in range(14)], (nrm(boom(0.7, 78, 34, 0.15)), 0.36, 0.55), (nrm(debris(1.2, 1500, 120, 1000)), 0.02, 0.25), d=d), 1.6), 1.8, 0.24, 0.012, 3600, 950))
    seed(5325); d = 1.4; out('S_SpadeHit', verb(sat(lay((nrm(modal(plate(236, 9, 0.24, 0.8, 0.84), 1.1, hp(noise(0.004), 900) * perc(0.004, 0.001, 0.0002))), 0, 1.7), (nrm(boom(0.8, 100, 40, 0.18)), 0, 0.8), (stone(126, 0.07, 0.5, 1), 0.002, 0.8), (nrm(hp(noise(0.06, 'white'), 1300)) * perc(0.06, 0.009), 0, 0.6), (nrm(debris(0.7, 2000, 150, 1400)), 0.01, 0.3), d=d), 1.6), 1.4, 0.2, 0.008, 4400, 1100))
    seed(5326); d = 1.2; out('S_SackSwing', verb(lay((whoosh(0.95, 130, 780, 180, 1.0, 0.5, 'brown'), 0, 1.0), (whoosh(0.8, 380, 1700, 420, 1.4, 0.5), 0.05, 0.5), (cloth(0.7, 300, 1900), 0.05, 0.4), *[(ring(rng.uniform(1100, 3200), rng.uniform(0.03, 0.09), 0.25), 0.15 + 0.6 * rng.uniform(0, 1), rng.uniform(0.08, 0.26)) for _ in range(12)], d=d), 1.2, 0.18, 0.008, 4200, 1100))
    seed(5327); d = 1.4; out('S_LampLash', verb(sat(lay((whoosh(0.22, 400, 4200, 6000, 1.6, 0.85), 0, 0.7), (nrm(hp(noise(0.03, 'white'), 1600)) * perc(0.03, 0.003), 0.2, 1.2), (nrm(modal(plate(520, 8, 0.14, 0.9, 0.8), 0.7)), 0.2, 0.55), (nrm(boom(0.6, 104, 46, 0.13)), 0.2, 0.7), (choir(1.0, [N(0, 220), N(6, 220)], 'u', env((0, 0), (0.1, 1), (1.0, 0), 1.0)), 0.24, 0.4), (whoosh(0.9, 1500, 2600, 700, 3.0, 0.2), 0.22, 0.4), d=d), 1.5), 1.5, 0.22, 0.01, 4800, 1200))

    # ---- the end
    seed(5328); d = 4.6; e = env((0, 0), (0.7, 0.8), (2.8, 1), (4.0, 0.5), (d, 0), d); gl = [(bloop(rng.uniform(180, 620) * (1 + 0.5 * q / 4.2), rng.uniform(0.05, 0.14), rng.uniform(1.4, 2.2), 0.03), q, rng.uniform(0.2, 0.7)) for q in np.sort(rng.uniform(0.2, 4.2, 64))]
    suck = nrm(tv(noise(d, 'pink'), 'bp', line([(0, 260), (2.6, 420), (3.9, 1150), (d, 1500)], d, True) * (1 + 0.10 * np.sin(2 * np.pi * np.cumsum(line([(0, 2.4), (3.8, 7.5), (d, 8)], d)) / SR)), 3.2)) * e
    out('S_Drain', verb(sat(lay((nrm(rumble(d, 60)) * e, 0, 0.7), (suck, 0, 0.7), (nrm(bp(noise(d, 'pink'), 500, 3000)) * e, 0, 0.22), *gl, d=d), 1.3), 1.8, 0.24, 0.012, 3800, 1000))
    seed(5329); d = 4.0; e = env((0, 0), (0.25, 1), (2.1, 0.9), (2.5, 0), 2.5)
    out('S_SwordOut', verb(sat(lay((stone(70, 0.14, 0.9, 1), 0, 0.9), (grind(2.5, 40, 620, 15, e), 0, 1.0), (nrm(rumble(2.5, 40)) * e, 0, 0.7), (nrm(osc(line([(0, 116), (2.3, 233), (2.5, 233)], 2.5, True), shape='tri')) * e, 0, 0.28), (nrm(modal([(146.8, 1.6, 1), (220, 1.4, 0.8), (293.7, 1.2, 0.7), (440, 0.9, 0.5), (659, 0.6, 0.35), (987, 0.4, 0.2)], 1.6)), 2.36, 0.7), (shing(1.2, 1500, 2600, 0.45), 2.34, 0.4), d=d), 1.4), 2.4, 0.3, 0.016, 4200, 1000))
    seed(5330); d = 3.6; e = env((0, 0), (0.9, 1), (2.2, 0.8), (d, 0), d); out('S_KingWake', verb(lay((modal([(f * 98, t0 * 2.6, g) for f, t0, g in core.BELL], d, lp(noise(0.006), 2600) * perc(0.006, 0.002, 0.0004)), 0, 0.8), (choir(d, [N(-24, 220), N(-17, 220), N(-12, 220), N(-9, 220)], 'o', e), 0, 0.75), (nrm(boom(1.6, 80, 34, 0.4)), 0, 0.8), d=d), 2.6, 0.32, 0.018, 3800, 1000))

    # ---- how much of each is cut off, for the game
    here = os.path.dirname(os.path.abspath(__file__)); ref = json.load(open(here + '/reference_levels.json')); J = here + '/../../src/audio_trim.js'; js = open(J).read()
    def level(n):
        raw = subprocess.run(['ffmpeg', '-v', 'quiet', '-i', os.path.join(core.OUT, n + '.mp3'), '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True).stdout; return kwin(np.frombuffer(raw, np.float32).astype(float))
    S = ref['S_Slam']
    for n, tgt in dict(S_AmbTomb=ref['S_AmbCave'] if 'S_AmbCave' in ref else ref['S_AmbWind'], S_BoneTap=S - 14, S_BoneFall=S - 1, S_CrownTake=S - 9, S_CrownFall=S - 8, S_CrownOn=S - 7, S_CrownOff=S - 10, S_CrownUse=S - 6, S_ThornUp=S - 7, S_StormHit=S - 2, S_SwordGo=S - 11, S_SwordHit=S - 6, S_SwordLift=S - 3, S_Censer=S - 7,
                       S_CenserGo=S - 7, S_GraveOpen=S - 4, S_LidOff=S - 4, S_CoffinKick=S - 3, S_CoffinBreak=S - 3, S_MoleDig=S - 5, S_MoleUp=S - 1, S_MoleRoar=S - 1, S_MoleStep=S - 11, S_MoleFall=S, S_SpadeHit=S - 1, S_SackSwing=S - 5, S_LampLash=S - 3, S_Drain=S - 5, S_SwordOut=S, S_KingWake=S - 2).items():
        v = round(10 ** ((tgt - level(n)) / 20), 2); js = re.sub(r'(, )?' + n + r': [\d.]+(?=[,}])', '', js, count=1); js = js.replace('export const TRIM = {', 'export const TRIM = {%s: %s, ' % (n, v), 1); print(n, v, end='  ')
    if 'S_AmbTomb: [' not in js: js = js.replace('export const LOOPS = {', 'export const LOOPS = {S_AmbTomb: [0.5, 10.5], ', 1)
    js = js.replace('{, ', '{'); open(J, 'w').write(js); print()
