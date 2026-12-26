"""(NOTES 506) Chapter 5, the bottom of the garden. A white morning: birds a long way off, a pigeon, bees, wind in the seed heads. Grass that is mown, panes of glass, tomatoes
   as big as cannon balls, a burning glass, a compost heap that catches fire; and a robin.   python3 sounds_p.py, then pack.py."""
import json, re, os, subprocess
from parts import *
from sounds_c import loopbed, wrap, write_loop
from sounds_h import bloop
from sounds_i import env
from sounds_m import stone, grind
from sounds_n import ring
from sounds_o import flow
from core import kwin
import core

def whistle(f0, f1, d, vib=0.0, hz=30.0, a=0.006, second=0.12):
    """one note of a bird: a sine that slides, with a little of its octave"""
    n = n_(d); t = t_(d); f = line([(0, f0), (d, f1)], d, True) * (1 + vib * np.sin(2 * np.pi * hz * t)); e = env((0, 0), (min(a, d / 3), 1), (d * 0.6, 0.8), (d, 0), d); p = 2 * np.pi * np.cumsum(f) / SR
    return (np.sin(p) + second * np.sin(2 * p)) * e
def robin(k, d=2.2, lo=3000, hi=7200):
    """a phrase of it: whistles, a trill, a warble, a thin high note, never twice the same"""
    seed(k); q, P = 0.02, []
    while q < d - 0.3:
        m = int(rng.integers(0, 5)); g = rng.uniform(0.5, 1.0)
        if m == 0: w = rng.uniform(0.08, 0.17); f = rng.uniform(lo * 1.1, hi * 0.8); P.append((whistle(f, f * rng.uniform(0.66, 0.86), w), q, g)); q += w + rng.uniform(0.02, 0.06)
        elif m == 1:
            r = int(rng.integers(5, 10)); f = rng.uniform(lo * 1.2, hi * 0.72); w = rng.uniform(0.026, 0.042)
            for i in range(r): P.append((whistle(f, f * 1.35, w * 0.8), q + i * w, g * (0.5 + 0.5 * i / r)))
            q += r * w + rng.uniform(0.03, 0.08)
        elif m == 2: w = rng.uniform(0.2, 0.36); f = rng.uniform(lo * 1.15, hi * 0.66); P.append((whistle(f, f * rng.uniform(0.85, 1.2), w, 0.13, rng.uniform(22, 34)), q, g)); q += w + rng.uniform(0.02, 0.07)
        elif m == 3: w = rng.uniform(0.12, 0.24); f = rng.uniform(hi * 0.86, hi * 1.08); P.append((whistle(f, f * 0.97, w, 0.01, 40, 0.02, 0.0), q, g * 0.45)); q += w + rng.uniform(0.02, 0.05)
        else:
            f = rng.uniform(lo, lo * 1.5)
            for i in range(3): w = rng.uniform(0.05, 0.09); P.append((whistle(f * (1 + 0.24 * i), f * (1.12 + 0.24 * i), w), q, g)); q += w + 0.012
            q += rng.uniform(0.02, 0.06)
    return nrm(lay(*P, d=d + 0.1))
def pings(d, k, lo, hi, spread, tau=(0.02, 0.09), p=1.6):
    """bits of glass: high, short, each with a note of its own"""
    return lay(*[(nrm(modal([(f, t, 1.0), (f * rng.uniform(1.5, 1.9), t * 0.7, 0.6), (f * rng.uniform(2.2, 2.9), t * 0.5, 0.4)], 0.3, noise(0.0015) * perc(0.0015, 0.0005, 0.0001))), spread * rng.uniform(0, 1) ** p, rng.uniform(0.2, 1.0)) for f, t in ((rng.uniform(lo, hi), rng.uniform(*tau)) for _ in range(k))], d=d)

if __name__ == '__main__':
    # ---- the bed
    L = 10.0; seed(5601)
    def air(d):
        ch = []
        for c in range(2): w = lp(rng.standard_normal(n_(d)), 0.22, 2); w = w / (np.abs(w).max() + 1e-9); ch.append(nrm(bp(noise(d, 'pink'), 700, 5200)) * (0.070 + 0.040 * np.maximum(0, w)) + nrm(tv(noise(d, 'pink'), 'bp', 420 + 120 * w, 1.4)) * (0.085 + 0.05 * w) + nrm(lp(noise(d, 'brown'), 150)) * 0.05)
        return np.stack(ch, 1)
    t = t_(L)
    def coo(q, p, a):
        """a wood pigeon, over the wall"""
        S = [(0, 0.24, 392, 400), (0.30, 0.52, 430, 415), (0.86, 0.36, 412, 396), (1.36, 0.20, 398, 392), (1.62, 0.34, 404, 385)]; y = lay(*[(whistle(f0, f1, d, 0.012, 7, 0.05, 0.05) + 0.12 * nrm(bp(noise(d, 'pink'), 300, 700)) * swell(d, 0.4, 1.4), s, 1.0) for s, d, f0, f1 in S], d=2.1); return (pan(y, p), q, a)
    bee = lambda q, d, p, a: (pan(nrm(lp(osc(line([(0, 176), (d * 0.5, 192), (d, 170)], d), shape='saw'), 900) * swell(d, 0.5, 2.0)), p), q, a)
    B = [(pan(robin(5610 + i, 1.0 + 0.6 * i % 1.3, 1700, 3300), p), q, a) for i, (q, p, a) in enumerate([(0.4, -0.7, 0.036), (3.3, 0.6, 0.030), (6.1, -0.2, 0.040), (8.2, 0.85, 0.026)])]
    B2 = [(pan(robin(5630 + i, 0.8, 3200, 6400), p), q, a) for i, (q, p, a) in enumerate([(2.2, 0.3, 0.018), (5.0, -0.85, 0.022), (7.4, 0.5, 0.016)])]
    write_loop('S_AmbGarden', loopbed(L, air) + wrap(verb(lay(*B, *B2, coo(1.2, 0.55, 0.050), coo(6.6, -0.5, 0.038), bee(2.6, 1.9, -0.6, 0.016), bee(7.9, 1.5, 0.4, 0.012), d=L + 1.2), 1.6, 0.5, 0.03, 5200, 900, stereo=True), L))

    # ---- the grass, the clocks
    for v in range(3):
        seed(5640 + v); d = 0.34; out('S_Mow' + ('_%d' % v if v else ''), verb(lay((nrm(tv(noise(0.16, 'white'), 'bp', line([(0, 6800), (0.16, 2100 + 300 * v)], 0.16, True), 1.1)) * perc(0.16, 0.032, 0.004), 0, 1.0), (nrm(modal(wood(620 + 90 * v, 4, 0.012), 0.12)), 0.004, 0.55), (nrm(bp(noise(0.3, 'pink'), 1300, 6500)) * swell(0.3, 0.45, 1.6), 0.03, 0.42), d=d), 0.3, 0.08, 0.004, 5200, 1500))
    seed(5645); d = 0.9; out('S_Seeds', verb(lay((nrm(tv(noise(0.7, 'white'), 'bp', line([(0, 2400), (0.25, 5200), (0.7, 3400)], 0.7, True), 0.8)) * env((0, 0), (0.04, 1), (0.2, 0.5), (0.7, 0), 0.7), 0, 1.0), *[(whistle(rng.uniform(4200, 7600), rng.uniform(4800, 8200), 0.05, 0, 30, 0.01, 0), rng.uniform(0.05, 0.6), rng.uniform(0.02, 0.07)) for _ in range(12)], d=d), 0.8, 0.2, 0.01, 6000, 1500))

    # ---- the glasshouse
    for v in range(2):
        seed(5650 + v); d = 1.1; out('S_PaneBreak' + ('_%d' % v if v else ''), verb(sat(lay((nrm(hp(noise(0.07, 'white'), 2300)) * perc(0.07, 0.010), 0, 1.0), (nrm(modal(plate(1250 + 170 * v, 9, 0.05, 1.1, 0.9), 0.4)), 0, 0.55), (nrm(thud(190, 0.10, 0.4, 0.02)), 0, 0.45), (nrm(pings(0.9, 34, 2300, 7800, 0.42)), 0.006, 0.85), d=d), 1.3), 0.9, 0.16, 0.008, 6800, 1700))
    for v in range(2):
        seed(5655 + v); d = 1.9; out('S_GlassFall' + ('_%d' % v if v else ''), verb(sat(lay((nrm(boom(0.8, 118, 44, 0.16)), 0, 1.0), (nrm(hp(noise(0.12, 'white'), 1700)) * perc(0.12, 0.022), 0, 1.0), (nrm(pings(1.3, 40, 1500, 5200, 0.12, (0.03, 0.12), 1.0)), 0, 0.9), (nrm(pings(1.6, 60, 2600, 8600, 0.95, (0.015, 0.06), 1.4)), 0.03, 0.75), (nrm(modal(plate(640, 9, 0.10, 1.1, 0.9), 0.6)), 0, 0.5), d=d), 1.5), 1.2, 0.18, 0.01, 6200, 1400))
    seed(5660); d = 0.32; out('S_TomSnap', verb(lay((nrm(modal(wood(880, 5, 0.012), 0.12)), 0, 1.0), (nrm(hp(noise(0.02, 'white'), 2600)) * perc(0.02, 0.003), 0, 0.7), (nrm(squelch(0.14, 900, 1.0)), 0.01, 0.3), (whoosh(0.26, 500, 1500, 600, 1.0, 0.6), 0.03, 0.25), d=d), 0.4, 0.1, 0.005, 5000, 1300))
    for v in range(2):
        seed(5662 + v); d = 0.95; out('S_TomSplat' + ('_%d' % v if v else ''), verb(sat(lay((nrm(boom(0.45, 150, 52, 0.09)), 0, 0.9), (nrm(squelch(0.32, 420 + 60 * v, 1.0)), 0, 1.0), (nrm(bp(noise(0.09, 'white'), 500, 3800)) * perc(0.09, 0.016), 0, 0.8), *[(bloop(rng.uniform(300, 900), rng.uniform(0.03, 0.07), rng.uniform(0.6, 1.5), 0.02), 0.08 + 0.6 * rng.uniform(0, 1) ** 1.4, rng.uniform(0.1, 0.3)) for _ in range(12)], d=d), 1.6), 0.5, 0.1, 0.006, 4200, 1200))
    seed(5666); d = 1.9; e = env((0, 0), (0.12, 0.7), (0.7, 1), (1.25, 0.4), (1.4, 0), 1.4); cr = nrm(osc(line([(0, 310), (0.35, 420), (0.8, 350), (1.4, 520)], 1.4) * (1 + 0.03 * np.sin(2 * np.pi * 13 * t_(1.4))), shape='saw')); out('S_GlassDoor', verb(sat(lay((nrm(modal(plate(520, 7, 0.05, 1.0, 0.8), 0.4)), 0, 0.7), (nrm(thud(130, 0.2, 0.5, 0.04)), 0, 0.7), (bp(cr, 600, 3600) * e, 0.05, 0.40), *[(nrm(modal([(f, 0.03, 1.0), (f * 1.7, 0.02, 0.5)], 0.16, noise(0.002) * perc(0.002, 0.0006))), q, a) for f, q, a in ((rng.uniform(1700, 3900), rng.uniform(0.02, 1.5), rng.uniform(0.08, 0.32)) for _ in range(26))], (nrm(thud(110, 0.3, 0.5, 0.06)), 1.42, 0.6), (nrm(pings(0.4, 9, 1900, 4200, 0.10)), 1.42, 0.4), d=d), 1.3), 1.4, 0.18, 0.01, 5200, 1100))

    # ---- fire
    for v in range(2):
        seed(5670 + v); d = 0.5; T = np.sort(rng.uniform(0, 0.38, 13)); out('S_Burn' + ('_%d' % v if v else ''), verb(sat(lay((nrm(bp(noise(d, 'white'), 2600, 9000)) * env((0, 0), (0.03, 1), (0.3, 0.6), (d, 0), d), 0, 0.75), *[(nrm(hp(noise(0.012, 'white'), rng.uniform(900, 2600))) * perc(0.012, rng.uniform(0.0015, 0.004)), q, rng.uniform(0.3, 1.0)) for q in T], (nrm(lp(noise(d, 'brown'), 300)) * swell(d, 0.4, 1.4), 0, 0.35), d=d), 1.4), 0.3, 0.06, 0.004, 5200, 1500))
    seed(5675); d = 4.2; T = np.sort(d * 0.9 * rng.uniform(0, 1, 120)); e = env((0, 0), (0.10, 0.5), (0.45, 1), (2.4, 0.8), (d, 0), d); m = lp(np.abs(rng.standard_normal(n_(d))), 11); m = m / m.max()
    out('S_HeapFire', verb(sat(lay((whoosh(0.8, 90, 900, 260, 1.0, 0.45, 'brown'), 0, 1.0), (nrm(boom(1.2, 92, 32, 0.28)), 0.12, 1.1), (nrm(bp(noise(d, 'brown'), 60, 520)) * (0.5 + 0.8 * m) * e, 0, 1.0), (nrm(bp(noise(d, 'pink'), 500, 4200)) * (0.35 + 0.9 * m ** 2) * e, 0, 0.42), *[(nrm(hp(noise(0.03, 'white'), rng.uniform(500, 2600))) * perc(0.03, rng.uniform(0.002, 0.007)), q, rng.uniform(0.1, 0.55) * float(np.interp(q, [0, 0.4, 2.4, d], [0.2, 1, 0.9, 0.2]))) for q in T], d=d), 1.7), 1.5, 0.16, 0.012, 4200, 1000))

    # ---- the robin, and the gate
    for v in range(3): out('S_Robin' + ('_%d' % v if v else ''), verb(robin(5680 + v, (2.1, 1.7, 2.5)[v]), 1.1, 0.22, 0.012, 7000, 1800))
    seed(5685); d = 0.9; K = 15; out('S_RobinFly', verb(lay(*[(nrm(bp(noise(0.045, 'pink'), 260, 2600)) * swell(0.045, 0.35, 1.4), 0.012 + i * 0.044 * (1 + 0.012 * i), 0.9 * (1 - 0.75 * i / K)) for i in range(K)], d=d), 0.5, 0.1, 0.006, 4600, 1200))
    seed(5688); d = 1.9; e = env((0, 0), (0.1, 0.8), (0.6, 1), (1.1, 0.5), (1.3, 0), 1.3); cr = nrm(osc(line([(0, 180), (0.4, 262), (0.9, 214), (1.3, 330)], 1.3), shape='saw') * (lp(np.abs(rng.standard_normal(n_(1.3))), 46) > 0.012)); out('S_Wicket', verb(sat(lay((nrm(modal(plate(980, 7, 0.03, 1.0, 0.8), 0.2)), 0, 0.8), (nrm(modal(wood(210, 5, 0.05), 0.4)), 0.01, 0.8), (nrm(modal(plate(760, 6, 0.03, 1.0, 0.8), 0.2)), 0.11, 0.5), (bp(cr, 300, 2400) * e, 0.18, 0.42), (nrm(modal(wood(150, 5, 0.09), 0.5)), 1.50, 0.8), (nrm(thud(90, 0.3, 0.5, 0.07)), 1.50, 0.7), d=d), 1.4), 0.9, 0.12, 0.008, 4600, 1100))

    # ---- how much of each is cut off, for the game; how many takes there are of it
    here = os.path.dirname(os.path.abspath(__file__)); ref = json.load(open(here + '/reference_levels.json')); J = here + '/../../src/audio_trim.js'; js = open(J).read()
    def level(n):
        raw = subprocess.run(['ffmpeg', '-v', 'quiet', '-i', os.path.join(core.OUT, n + '.mp3'), '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True).stdout; return kwin(np.frombuffer(raw, np.float32).astype(float))
    S = ref['S_Slam']
    for n, tgt in dict(S_AmbGarden=ref['S_AmbWind'], S_Mow=S - 14, S_Seeds=S - 15, S_PaneBreak=S - 7, S_GlassFall=S - 3, S_TomSnap=S - 13, S_TomSplat=S - 6, S_GlassDoor=S - 7, S_Burn=S - 13, S_HeapFire=S - 1, S_Robin=S - 13, S_RobinFly=S - 14, S_Wicket=S - 6).items():
        v = round(10 ** ((tgt - level(n)) / 20), 2); js = re.sub(r'(, )?' + n + r': [\d.]+(?=[,}])', '', js, count=1); js = js.replace('export const TRIM = {', 'export const TRIM = {%s: %s, ' % (n, v), 1); print(n, v, end='  ')
    if 'S_AmbGarden: [' not in js: js = js.replace('export const LOOPS = {', 'export const LOOPS = {S_AmbGarden: [0.5, 10.5], ', 1)
    for n, k in dict(S_Mow=3, S_PaneBreak=2, S_GlassFall=2, S_TomSplat=2, S_Burn=2, S_Robin=3).items():
        if re.search(r'VAR = \{[^}]*\b' + n + r':', js) is None: js = js.replace('export const VAR = {', 'export const VAR = {%s: %d, ' % (n, k), 1)
    js = js.replace('{, ', '{'); open(J, 'w').write(js); print()
