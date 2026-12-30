"""(NOTES 509) Chapter 5, under the wing. Wind, and leather as wide as a valley: it hums over the roofs, it creaks where it hangs from the bone, it fills like a sail and takes everything
   along. A scrap of it on your own back; whirlwinds; parasols of mould that go like a puffball; mills of wood.   python3 sounds_r.py, then pack.py."""
import json, re, os, subprocess
from parts import *
from sounds_c import loopbed, wrap, write_loop, cyc
from sounds_i import env
from sounds_n import bone
from sounds_q import groan
from core import kwin
import core

def leather(d, f=0.5, e=None, rate=17):
    """hide in the wind: it beats against the air, rate times a second, never quite evenly"""
    e = perc(d, d * 0.3, 0.01) if e is None else e; ph = 2 * np.pi * np.cumsum(rate * (1 + 0.25 * lp(rng.standard_normal(n_(d)), 3) * 20)) / SR; g = np.maximum(0, np.sin(ph)) ** 2
    return nrm((nrm(bp(noise(d, 'pink'), 180 * f + 60, 1500 * f + 300)) + 0.5 * nrm(bp(noise(d, 'white'), 900, 3600)) * g) * (0.35 + 0.65 * g) * e)
def creak(d, f0, f1, e, rough=0.7, q=3.0):
    """hide under load, or a wooden axle: it holds, and gives, and holds"""
    n = n_(d); f = line([(0, f0), (d * 0.5, f1), (d, f0 * 0.9)], d) * (1 + 0.03 * lp(rng.standard_normal(n), 9) * 7); x = osc(f, shape='saw'); x = nrm(bp(x, 260, 2600)) * 0.6 + nrm(tv(x, 'bp', f * 6.5, q)) * 0.8; m = lp((np.abs(rng.standard_normal(n)) > 1.2) * 1.0, 40); m = m / (m.max() + 1e-9)
    return nrm(x * (1 - rough + rough * m) * e)
def gust(d, f0, f1, e, q=1.0): return nrm(tv(noise(d, 'pink'), 'bp', line([(0, f0), (d * 0.45, f1), (d, f0 * 0.9)], d), q) * e)

# what is too low for a small speaker to give: as much of the sound as this is to lie above 250 Hz
TOP = dict(S_WingFill=0.48, S_WingRise=0.48, S_WingCreak=0.55, S_SkinRip=0.55, S_Thud2=0.42)
_out = out
def out(n, x, **k): q = TOP.get(re.sub(r'_\d$', '', n)); _out(n, top_share(hp(x, 50), q) if q else x, **k)

if __name__ == '__main__':
    A = lambda name, v: name + ('_%d' % v if v else '')
    # ---- the bed: wind that goes by overhead, on the other side of a skin; the skin gives a little; far off a mill's wood, and the wooden chimes at the kitemakers' door
    L = 12.0; seed(6001)
    def air(d):
        ch = []
        for c in range(2): w = lp(rng.standard_normal(n_(d)), 0.22, 2); w = w / (np.abs(w).max() + 1e-9); ch.append(nrm(tv(noise(d, 'pink'), 'bp', 210 + 70 * w, 0.9)) * (0.17 + 0.09 * np.maximum(0, w)) + nrm(bp(noise(d, 'pink'), 620, 2600)) * (0.026 + 0.030 * np.maximum(0, w)))
        return np.stack(ch, 1)
    P = [(pan(creak(1.7, 74, 96, swell(1.7, 0.5, 1.4), 0.75), p), q, a) for q, p, a in [(1.2, -0.6, 0.030), (6.4, 0.7, 0.026), (9.6, -0.2, 0.020)]]
    for q, semi, p, a in [(0.7, 0, -0.5, 0.036), (1.02, 7, -0.45, 0.028), (3.9, 3, 0.55, 0.032), (4.2, 10, 0.5, 0.024), (4.62, 0, 0.6, 0.026), (7.7, 5, -0.2, 0.030), (8.05, 12, -0.25, 0.020), (10.9, 7, 0.35, 0.028)]: P.append((pan(nrm(modal(wood(N(semi + 12), 3, 0.16), 0.6)), p), q, a))
    for q, p in [(2.7, 0.8), (5.5, 0.8), (8.3, 0.8), (11.1, 0.8)]: P.append((pan(nrm(modal(wood(210, 4, 0.05), 0.3)), p), q, 0.022)); P.append((pan(creak(0.42, 240, 330, swell(0.42, 0.4, 1.2), 0.6), p), q + 0.16, 0.012))
    write_loop('S_AmbWing', loopbed(L, air) + wrap(verb(lay(*P, d=L), 2.0, 0.42, 0.03, 3600, 900, stereo=True), L))

    # ---- on your back
    for v in range(2): seed(6010 + v); d = 0.62; out(A('S_GlideOpen', v), verb(sat(lay((gust(0.34, 260, 900 + 120 * v, swell(0.34, 0.35, 1.6)), 0, 0.7), (nrm(bp(noise(0.09, 'white'), 700, 4200)) * perc(0.09, 0.012, 0.0006), 0.085, 1.0), (nrm(thud(170 + 20 * v, 0.16, 0.5, 0.035, 0.3)), 0.085, 0.8), (bone(620 + 80 * v, 0.1), 0.055, 0.35), (leather(0.44, 0.9, perc(0.44, 0.13, 0.02), 21), 0.12, 0.5), d=d), 1.4), 0.4, 0.1, 0.006, 5200, 1400))
    for v in range(2): seed(6014 + v); d = 0.42; out(A('S_GlideShut', v), verb(lay((gust(0.22, 760, 260, perc(0.22, 0.07, 0.02)), 0, 0.7), (nrm(bp(noise(0.06, 'white'), 500, 2600)) * perc(0.06, 0.012), 0.05, 0.6), (nrm(bp(noise(0.05, 'white'), 450, 2200)) * perc(0.05, 0.010), 0.13, 0.5), (nrm(thud(140, 0.12, 0.5, 0.03, 0.2)), 0.13, 0.6), d=d), 0.3, 0.08, 0.005, 4600, 1300))
    # the air that goes by it: every one of them swells and goes, so that one can be laid over the next (one every 0.85 s)
    for v in range(3): seed(6018 + v); d = 1.7; h = np.sin(np.pi * t_(d) / d) ** 2; out(A('S_GlideAir', v), lay((nrm(tv(noise(d, 'pink'), 'bp', 760 + 90 * np.sin(2 * np.pi * 1.2 * t_(d) + v), 0.8)) * h, 0, 1.0), (nrm(bp(noise(d, 'pink'), 1700, 5200)) * h, 0, 0.30), (leather(d, 0.8, h, 17 + v), 0, 0.42), d=d), a=0.02, r=0.02)

    # ---- the whirlwinds (one every 0.9 s, each over the next)
    for v in range(3):
        seed(6024 + v); d = 1.8; h = np.sin(np.pi * t_(d) / d) ** 2; w = np.sin(2 * np.pi * 1.67 * t_(d) + v * 2.1)
        out(A('S_Whirl', v), lay((nrm(tv(noise(d, 'pink'), 'bp', 430 + 170 * w, 1.7)) * h * (0.72 + 0.28 * w), 0, 1.0), (nrm(tv(noise(d, 'pink'), 'bp', 1250 + 420 * np.sin(2 * np.pi * 1.67 * t_(d) + v * 2.1 + 1.3), 4.0)) * h, 0, 0.42), (nrm(bp(noise(d, 'brown'), 80, 260)) * h, 0, 0.55), (nrm(hp(dust(d, 60, 0.0012), 1400)) * h, 0, 0.20), d=d), a=0.02, r=0.02)
    # something heavy that comes down in the grass out of the air
    for v in range(3): seed(6030 + v); d = 0.5; out(A('S_Thud2', v), verb(sat(lay((nrm(boom(0.34, 132 - 9 * v, 54, 0.07, 0.003)), 0, 1.0), (nrm(thud(96 + 12 * v, 0.24, 0.45, 0.05, 0.7)), 0, 0.8), (nrm(bp(noise(0.24, 'pink'), 700, 4400)) * perc(0.24, 0.045, 0.002), 0.004, 0.40), (nrm(bp(noise(0.16, 'brown'), 220, 900)) * perc(0.16, 0.04), 0, 0.6), d=d), 1.8), 0.4, 0.09, 0.006, 3600, 1100))

    # ---- the parasols: the cap goes like a puffball, and the dust comes out of it
    for v in range(3):
        seed(6036 + v); d = 0.62; f = line([(0, 330 + 60 * v), (0.028, 760 + 90 * v), (0.09, 420 + 40 * v)], 0.09, True)
        out(A('S_ParaPop', v), verb(lay((nrm(osc(f) * perc(0.09, 0.024, 0.002)), 0, 0.9), (nrm(bp(noise(0.05, 'white'), 900, 5200)) * perc(0.05, 0.007), 0, 0.7), (nrm(thud(210, 0.1, 0.5, 0.022, 0.3)), 0.002, 0.6), (nrm(tv(noise(0.52, 'pink'), 'bp', line([(0, 2600), (0.52, 900)], 0.52, True), 1.1)) * perc(0.52, 0.13, 0.02), 0.012, 0.46), d=d), 0.5, 0.12, 0.006, 5400, 1500))

    # ---- a curtain of it comes off: a few threads, then all of it along the ground, and it slaps up against the bone
    seed(6042); d = 2.7; r = line([(0, 24), (0.25, 60), (0.9, 420), (1.35, 700), (1.7, 90), (d, 8)], d); k = (rng.uniform(0, 1, n_(d)) < r / SR) * rng.uniform(0.3, 1, n_(d)); tear = nrm(bp(signal.lfilter([1], [1, -np.exp(-1 / (0.0016 * SR))], k), 500, 5200)); e = env((0, 0.5), (0.25, 0.6), (1.3, 1), (1.7, 0.4), (d, 0), d)
    out('S_SkinRip', verb(sat(lay((tear * e, 0, 1.0), (nrm(tv(noise(d, 'pink'), 'bp', line([(0, 500), (1.3, 1900), (d, 400)], d), 1.0)) * env((0, 0), (0.2, 0.2), (1.25, 0.9), (1.75, 0.3), (d, 0), d), 0, 0.75), (groan(1.6, 82, 128, swell(1.6, 0.8, 1.6)), 0, 0.5), (nrm(boom(0.8, 118, 44, 0.16)), 1.46, 1.0), (nrm(bp(noise(0.14, 'white'), 400, 3400)) * perc(0.14, 0.022), 1.46, 0.8), (leather(1.1, 0.8, perc(1.1, 0.32, 0.03), 11), 1.52, 0.7), d=d), 1.6), 1.3, 0.24, 0.014, 4600, 1200))

    # ---- the whole of it: it goes down slowly before it fills (1.7 s) ...
    for v in range(2): seed(6046 + v); d = 1.9; e = env((0, 0), (0.3, 0.6), (1.2, 1), (1.7, 0.5), (d, 0), d); out(A('S_WingCreak', v), verb(lay((groan(d, 66 + 6 * v, 96, e), 0, 1.0), (creak(d, 92, 136 + 14 * v, e, 0.8), 0, 0.7), (creak(d, 210, 300, e, 0.85, 4.0), 0, 0.30), (gust(d, 240, 620, env((0, 0), (1.5, 0.9), (d, 0), d)), 0, 0.6), d=d), 1.4, 0.26, 0.016, 3400, 1000))
    # ... and fills: a sail as wide as a valley
    for v in range(2): seed(6050 + v); d = 2.6; out(A('S_WingFill', v), verb(sat(lay((nrm(boom(1.0, 104, 38, 0.24, 0.006)), 0.02, 1.0), (nrm(bp(noise(0.16, 'white'), 260, 2800)) * perc(0.16, 0.030, 0.002), 0.02, 0.9), (nrm(thud(150, 0.3, 0.4, 0.07, 0.6)), 0.02, 0.7), (gust(2.0, 300, 1500 + 200 * v, env((0, 0), (0.18, 1), (0.8, 0.5), (2.0, 0), 2.0)), 0.03, 0.85), (leather(1.6, 0.7, perc(1.6, 0.42, 0.05), 9 + v), 0.10, 0.6), d=d), 1.9), 1.5, 0.26, 0.016, 4200, 1100))
    # the end: bones that have not carried anything for a year; then all the air of the valley goes up behind it; then she holds it, and it hums
    seed(6056); d = 7.4; w1 = env((0, 0), (0.5, 0.7), (1.9, 1), (2.6, 0.2), (3.2, 0), 3.2); w2 = env((0, 0), (0.9, 0.25), (3.1, 1), (4.6, 0.45), (6.4, 0.16), (d, 0), d)
    out('S_WingRise', verb(sat(lay((groan(3.2, 52, 88, w1), 0, 0.9), (creak(3.2, 88, 150, w1, 0.8), 0, 0.55), (nrm(tv(noise(d, 'pink'), 'bp', line([(0, 180), (2.0, 320), (3.3, 1500), (4.6, 700), (d, 320)], d), 0.9)) * w2, 0, 1.0), (nrm(bp(noise(d, 'brown'), 50, 240)) * w2, 0, 0.7),
        *[(nrm(boom(0.9, 96 - 6 * i, 38, 0.22, 0.02)), 2.95 + 1.35 * i, (1.0, 0.6, 0.35)[i]) for i in range(3)], *[(leather(1.3, 0.75, swell(1.3, 0.3, 1.4), 7 + i), 2.9 + 1.35 * i, (0.75, 0.5, 0.35)[i]) for i in range(3)], *[(nrm(modal(wood(N(s) / 2, 3, 0.5), 1.4)), 0.35 + 0.42 * i, 0.16) for i, s in enumerate((0, -2, 3, 5))], d=d), 1.5), 2.2, 0.32, 0.02, 4200, 1100))

    # ---- a mill goes round: the axle, a peg that knocks, the cloth
    for v in range(2): seed(6062 + v); d = 1.2; out(A('S_Mill', v), verb(lay((creak(0.55, 190 + 24 * v, 262, swell(0.55, 0.5, 1.3), 0.7), 0.02, 0.6), (nrm(modal(wood(236 + 20 * v, 5, 0.05), 0.3)), 0.50, 1.0), (nrm(modal(wood(178, 5, 0.06), 0.3)), 0.63, 0.7), (gust(0.7, 300, 760, swell(0.7, 0.5, 1.5)), 0.42, 0.55), d=d), 0.8, 0.2, 0.01, 4200, 1200))

    # ---- how much of each is cut off, for the game; how many takes there are of it
    here = os.path.dirname(os.path.abspath(__file__)); ref = json.load(open(here + '/reference_levels.json')); J = here + '/../../src/audio_trim.js'; js = open(J).read()
    def level(n):
        raw = subprocess.run(['ffmpeg', '-v', 'quiet', '-i', os.path.join(core.OUT, n + '.mp3'), '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True).stdout; return kwin(np.frombuffer(raw, np.float32).astype(float))
    S = ref['S_Slam']
    LV = dict(S_AmbWing=ref['S_AmbWind'], S_GlideOpen=S - 10, S_GlideShut=S - 14, S_GlideAir=S - 13, S_Whirl=S - 9, S_Thud2=S - 7, S_ParaPop=S - 8, S_SkinRip=S - 1, S_WingCreak=S - 5, S_WingFill=S - 1, S_WingRise=S - 1, S_Mill=S - 14)
    for n, tgt in LV.items():
        v = round(10 ** ((tgt - level(n)) / 20), 2); js = re.sub(r'(, )?' + n + r': [\d.]+(?=[,}])', '', js, count=1); js = js.replace('export const TRIM = {', 'export const TRIM = {%s: %s, ' % (n, v), 1); print(n, v, end='  ')
    if 'S_AmbWing: [' not in js: js = js.replace('export const LOOPS = {', 'export const LOOPS = {S_AmbWing: [0.5, 12.5], ', 1)
    for n, k in dict(S_GlideOpen=2, S_GlideShut=2, S_GlideAir=3, S_Whirl=3, S_Thud2=3, S_ParaPop=3, S_WingCreak=2, S_WingFill=2, S_Mill=2).items():
        if re.search(r'VAR = \{[^}]*\b' + n + r':', js) is None: js = js.replace('export const VAR = {', 'export const VAR = {%s: %d, ' % (n, k), 1)
    js = js.replace('{, ', '{'); open(J, 'w').write(js); print()
