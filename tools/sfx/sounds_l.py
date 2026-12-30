"""(NOTES 492) Chapter 4, Glimmer Caves. Crystal, as big as a man: how it wakes, is full, sends its light round, rings, grows, sinks and goes to pieces; the
   roots letting go of it; the bed of the place (glass that hums, drops of water that ring). And the worm in the open: his hiss, the heave before he
   spits, the spitting, his breath going in, his jaws, his going round you and over the floor.   python3 sounds_l.py, then pack.py."""
import json, re, os, subprocess
from parts import *
from sounds_c import loopbed, wrap, write_loop
from sounds_h import bloop
from sounds_i import env
from core import kwin
import core

GL = ((1, 1.0, 1.0), (2.32, 0.62, 0.55), (4.25, 0.36, 0.42), (6.63, 0.2, 0.3), (9.38, 0.12, 0.2))
def gem(f, tau, d, hard=0.6):
    """a rod of crystal, struck: hard 0 (a finger) to 1 (a hammer)"""
    s = hp(noise(0.004), 900 + 2600 * hard) * perc(0.004, 0.0009, 0.0002)
    y = modal([(f * r * rng.uniform(0.995, 1.005), tau * k, a * (1 if i == 0 else 0.35 + 0.65 * hard)) for i, (r, k, a) in enumerate(GL)], d, s); y = np.asarray(y, float); q = np.clip((len(y) - np.arange(len(y))) / (0.4 * len(y)), 0, 1); return nrm(y * q * q * (3 - 2 * q))     # (it was cut off while it still rang: a click)
def bowed(f, d, e, vib=0.004):
    """the same, stroked: it comes slowly, and shivers"""
    t = t_(d); v = 1 + vib * np.sin(2 * np.pi * 4.7 * t + rng.uniform(0, 6)); return nrm(osc(f * v) + 0.35 * osc(f * 2.32 * v) + 0.12 * osc(f * 4.25 * v)) * e
def shiver(d, n, f0, f1, t0, t1, a0=0.5, a1=0.15, tau=0.12, p=1.0):
    """many small ones, one after another from t0 to t1"""
    L = []
    for i in range(n): u = (i + rng.uniform(0, 1)) / n; f = f0 * (f1 / f0) ** u * rng.uniform(0.86, 1.16); L.append((gem(f, tau * rng.uniform(0.6, 1.4), 0.5, rng.uniform(0.3, 0.9)), t0 + (t1 - t0) * u ** p, (a0 + (a1 - a0) * u) * rng.uniform(0.5, 1.0)))
    return L
PENT = [0, 3, 5, 7, 10, 12, 15, 17, 19, 22, 24]

if __name__ == '__main__':
    # ---- the bed: a draught, glass that hums a long way off (three of them, and never quite together), and water that falls on crystal
    L = 8.0; seed(5100)
    def air(d):
        ch = []
        for c in range(2):
            w = lp(rng.standard_normal(n_(d)), 0.3, 2); w = w / (np.abs(w).max() + 1e-9)
            ch.append(nrm(lp(noise(d, 'brown'), 240)) * (0.17 + 0.06 * w) + nrm(bp(noise(d, 'pink'), 220, 700)) * (0.075 + 0.04 * w) + nrm(bp(noise(d, 'pink'), 2600, 6200)) * 0.008)
        return np.stack(ch, 1)
    t = t_(L); P = []
    for f, a, p, k in ((N(0, 110), 0.05, -0.4, 1), (N(7, 110), 0.036, 0.45, 2), (N(12, 110), 0.026, 0.1, 3), (N(15, 220), 0.011, -0.7, 2), (N(19, 220), 0.008, 0.75, 1)):     # whole numbers of turns in the length of it, so that the join is not heard
        f = round(f * L) / L; P.append((pan(np.sin(2 * np.pi * f * t) * (0.62 + 0.38 * np.sin(2 * np.pi * k * t / L + p * 9)) + 0.4 * np.sin(2 * np.pi * (f + 1 / L * k) * t), p), 0, a))
    drone = lay(*P, d=L)
    Q = [(pan(gem(N(PENT[rng.integers(3, 11)], 440), rng.uniform(0.25, 0.6), 1.4, 0.25), rng.uniform(-0.85, 0.85)), rng.uniform(0, L - 0.4), rng.uniform(0.02, 0.05)) for _ in range(11)] + [(pan(bloop(rng.uniform(700, 1500), 0.08, 1.8, 0.03), rng.uniform(-0.8, 0.8)), rng.uniform(0, L - 0.3), rng.uniform(0.04, 0.09)) for _ in range(8)]
    write_loop('S_AmbGlim', loopbed(L, air) + drone + wrap(verb(lay(*Q, d=L + 0.8), 3.2, 0.6, 0.04, 5200, 1500, stereo=True), L))

    # ---- crystal
    seed(5101); d = 1.9; out('S_GemWake', verb(lay(*shiver(d, 16, 420, 2100, 0.0, 0.95, 0.35, 0.6, 0.2, 0.8), (bowed(N(12, 220), d, env((0, 0), (0.9, 1), (d, 0), d)), 0, 0.5), (bowed(N(19, 220), d, env((0, 0), (1.1, 1), (d, 0), d)), 0, 0.3), (gem(N(24, 220), 0.6, 1.0, 0.6), 0.95, 0.8), d=d), 2.0, 0.3, 0.01, 6000, 1800), r=0.5)
    seed(5102); d = 1.5; out('S_GemFull', verb(lay((gem(N(12, 220), 0.55, d, 0.45), 0, 1.0), (gem(N(19, 220), 0.6, d - 0.14, 0.45), 0.14, 0.85), (gem(N(24, 220), 0.5, d - 0.3, 0.3), 0.3, 0.35), d=d), 2.0, 0.28, 0.01, 6000, 1800), r=0.4)
    seed(5103); d = 2.3; e = env((0, 0), (0.25, 1), (1.6, 0.75), (d, 0), d); sw = 0.55 + 0.45 * np.sin(2 * np.pi * np.cumsum(line([(0, 1.1), (d, 0.7)], d)) / SR)
    out('S_GemRound', verb(lay((bowed(N(0, 220), d, e, 0.006), 0, 0.6), (bowed(N(7, 220), d, e * sw, 0.006), 0, 0.45), (bowed(N(12, 220), d, e * (1.55 - sw) * 0.7, 0.005), 0, 0.35), (whoosh(1.9, 320, 2600, 700, 1.1, 0.42), 0, 0.55), (gem(N(12, 220), 0.7, 1.6, 0.9), 0, 0.8), (nrm(thud(74, 0.35, 0.5, 0.1)), 0, 0.5), *shiver(d, 12, 1700, 3400, 0.2, 1.7, 0.16, 0.08, 0.1), d=d), 2.4, 0.3, 0.012, 6000, 1700), r=0.5)
    seed(5104); d = 2.6; out('S_GemRing', verb(sat(lay((gem(N(-12, 220), 1.1, d, 0.8), 0, 1.0), (gem(N(0, 220), 0.9, d, 0.8), 0.004, 0.75), (gem(N(7, 220), 0.7, d, 0.7), 0.01, 0.5), (gem(N(19, 220), 0.5, d, 0.6), 0.016, 0.3), (nrm(thud(70, 0.4, 0.5, 0.12)), 0, 0.7), (nrm(hp(noise(0.08, 'white'), 2200)) * perc(0.08, 0.012), 0, 0.35), d=d), 1.3), 2.6, 0.32, 0.012, 6000, 1700), r=0.6)
    def glass(d, n, lo, hi, dur, body):
        """a pane of it as thick as a wall going: the crack, the pieces, and what falls and rings"""
        return [(nrm(hp(noise(0.12, 'white'), 1800)) * perc(0.12, 0.018), 0, 0.9), (nrm(bp(noise(0.3, 'white'), 900, 5200)) * perc(0.3, 0.05), 0.002, 0.7), (nrm(thud(body, 0.3, 0.5, 0.08)), 0, 0.9), *shiver(d, n, lo, hi, 0.004, dur, 0.55, 0.12, 0.09, 1.7), (nrm(hp(dust(dur, line([(0, 1600), (dur, 60)], dur, True), 0.0012), 2400)) * perc(dur, dur * 0.35, 0.002), 0.01, 0.5)]
    seed(5105); d = 2.3; out('S_GemBreak', verb(sat(lay(*glass(d, 46, 380, 3600, 1.6, 66), (nrm(boom(1.1, 92, 34, 0.24)), 0, 0.9), (gem(N(-5, 220), 0.6, 1.4, 1), 0, 0.5), d=d), 1.5), 1.9, 0.26, 0.01, 6000, 1600), r=0.5)
    seed(5106); d = 1.1; out('S_GemBurst', verb(sat(lay(*glass(d, 24, 700, 4600, 0.7, 104), (gem(N(7, 220), 0.25, 0.7, 1), 0, 0.5), d=d), 1.4), 1.2, 0.2, 0.008, 6500, 1700), r=0.25)
    seed(5107); d = 0.75; out('S_GemGrow', verb(lay((nrm(tv(noise(0.42, 'pink'), 'bp', line([(0, 500), (0.34, 3400), (0.42, 2600)], 0.42, True), 1.6)) * (0.4 + 0.6 * np.abs(np.sin(2 * np.pi * 26 * t_(0.42)))) * env((0, 0.2), (0.16, 1), (0.42, 0), 0.42), 0, 0.7), *shiver(d, 11, 420, 2300, 0.0, 0.24, 0.5, 0.75, 0.08), (nrm(thud(88, 0.24, 0.55, 0.07)), 0.02, 0.8), (gem(N(12, 220), 0.3, 0.5, 0.8), 0.2, 0.5), d=d), 1.5, 0.22, 0.01, 6000, 1700), r=0.2)
    seed(5108); d = 0.9; out('S_GemSink', verb(lay((nrm(scrape(0.7, 260, 1900, 34)) * env((0, 0), (0.1, 1), (0.7, 0), 0.7), 0, 0.7), *shiver(d, 9, 1500, 380, 0.0, 0.5, 0.35, 0.2, 0.08), (nrm(thud(72, 0.22, 0.5, 0.06)), 0.55, 0.5), d=d), 1.4, 0.22, 0.01, 5000, 1500), r=0.25)
    seed(5109); d = 1.5; ck = [(nrm(modal(wood(rng.uniform(180, 520), 5, 0.045), 0.16)), t0, rng.uniform(0.25, 0.9)) for t0 in np.sort(0.05 + 0.75 * rng.uniform(0, 1, 15) ** 1.2)]
    gr = nrm(bp(osc(line([(0, 92), (0.4, 170), (0.8, 118)], 0.8), shape='saw'), 180, 1500)); w = np.abs(lp(rng.standard_normal(n_(0.8)), 22, 2)); w = w / w.max()
    out('S_RootLetGo', verb(lay((gr * w * env((0, 0), (0.1, 1), (0.8, 0), 0.8), 0, 0.55), *ck, (whoosh(0.7, 260, 900, 300, 1.0, 0.5, 'brown'), 0.45, 0.5), (nrm(debris(0.9, 700, 60, 1000)), 0.5, 0.35), (nrm(thud(84, 0.25, 0.5, 0.07)), 0.86, 0.6), (gem(N(12, 220), 0.4, 0.6, 0.4), 0.84, 0.35), d=d), 1.5, 0.22, 0.012, 4600, 1300), r=0.3)

    # ---- the worm
    seed(5110); d = 1.2; w = np.abs(lp(rng.standard_normal(n_(d)), 19, 2)); w = w / w.max(); e = env((0, 0), (0.07, 1), (0.6, 0.8), (d, 0), d)
    out('S_WormHiss', verb(lay((nrm(tv(noise(d, 'white'), 'bp', line([(0, 2600), (0.25, 5200), (d, 3000)], d, True), 1.1)) * e * (0.62 + 0.38 * w), 0, 0.8), (nrm(bp(noise(d, 'pink'), 500, 1500)) * e * w, 0, 0.45), (nrm(voice(d, line([(0, 58), (0.2, 76), (d, 48)], d), [(0, 'e'), (1, 'u')], tract=1.8, breath=0.7, jitter=0.06, rough=0.8, rough_hz=24, sub=0.6, tilt=1100, growl=0.8)) * e, 0, 0.5), d=d), 1.6, 0.22, 0.014, 6000, 1400), r=0.3)
    seed(5111); d = 1.0; v = nrm(voice(d, line([(0, 44), (0.55, 92), (d, 70)], d), [(0, 'u'), (0.6, 'o'), (1, 'a')], tract=1.9, breath=0.5, jitter=0.05, rough=0.8, rough_hz=21, sub=0.8, tilt=900, growl=0.8))
    out('S_WormHeave', verb(sat(lay((v * env((0, 0), (0.55, 1), (0.8, 0.8), (d, 0), d), 0, 0.9), *[(nrm(lp(squelch(0.3, rng.uniform(150, 300), 1.4), 1400)), t0, a) for t0, a in ((0.05, 0.5), (0.22, 0.6), (0.4, 0.75), (0.58, 0.9))], (nrm(rumble(d, 46)) * env((0, 0), (0.6, 1), (d, 0), d), 0, 0.6), d=d), 1.4), 1.5, 0.2, 0.014, 3600, 1000), r=0.25)
    seed(5112); d = 0.8; out('S_WormSpit', verb(sat(lay((nrm(hp(noise(0.05, 'white'), 700)) * perc(0.05, 0.01), 0, 0.7), (nrm(thud(96, 0.22, 0.45, 0.06)), 0, 1.0), (squelch(0.3, 420, 1.6), 0.0, 0.75), (whoosh(0.5, 900, 2400, 500, 1.3, 0.25), 0.01, 0.6), *shiver(d, 8, 1500, 3000, 0.02, 0.3, 0.35, 0.15, 0.07), d=d), 1.4), 1.3, 0.2, 0.012, 5200, 1400), r=0.2)
    seed(5113); d = 2.0; rt = line([(0, 2.2), (1.3, 4.0), (d, 3.4)], d); am = 0.5 + 0.5 * np.sin(2 * np.pi * np.cumsum(rt) / SR - 1.2); e = env((0, 0), (0.3, 1), (1.6, 1), (d, 0), d); ck = [(nrm(modal(wood(rng.uniform(150, 460), 5, 0.04), 0.14)), t0, rng.uniform(0.12, 0.4)) for t0 in np.sort(rng.uniform(0.05, 1.8, 30))]
    out('S_WormCoil', verb(lay((nrm(tv(noise(d, 'pink'), 'bp', 420 + 900 * am, 0.9)) * (0.35 + 0.65 * am) * e, 0, 0.9), (nrm(rumble(d, 50)) * e, 0, 0.7), (nrm(scrape(d, 300, 2200, 44)) * e * (0.4 + 0.6 * am), 0, 0.45), *ck, d=d), 1.6, 0.22, 0.014, 4200, 1200), r=0.3)
    seed(5114); d = 2.9; w = 0.5 + 0.5 * np.sin(2 * np.pi * np.cumsum(line([(0, 7), (d, 13)], d)) / SR); e = env((0, 0), (0.5, 0.85), (2.4, 1), (2.6, 0.9), (d, 0), d)
    out('S_WormGulp', verb(sat(lay((nrm(tv(noise(d, 'pink'), 'bp', line([(0, 380), (0.6, 900), (2.5, 1500), (d, 700)], d, True), 1.4)) * e * (0.72 + 0.28 * w), 0, 1.0), (nrm(tv(noise(d, 'brown'), 'bp', line([(0, 120), (2.5, 260), (d, 140)], d, True), 1.2)) * e, 0, 0.8), (nrm(voice(d, line([(0, 40), (2.5, 62), (d, 50)], d), [(0, 'u'), (0.8, 'o'), (1, 'o')], tract=2.0, breath=0.8, jitter=0.05, rough=0.9, rough_hz=17, sub=0.7, tilt=800, growl=0.8)) * e, 0, 0.45), (nrm(hp(noise(d, 'white'), 4200)) * e * w, 0, 0.08), d=d), 1.3), 1.8, 0.22, 0.016, 4600, 1200), r=0.3)
    seed(5115); d = 0.8; out('S_WormSnap', verb(sat(lay((nrm(modal(wood(112, 5, 0.07), 0.4)), 0, 1.0), (nrm(modal(wood(236, 5, 0.045), 0.25)), 0.004, 0.8), (nrm(modal(wood(410, 5, 0.03), 0.2)), 0.016, 0.6), (click(2300, 0.04, 0.004), 0, 0.7), (nrm(thud(74, 0.3, 0.5, 0.08)), 0, 1.0), (nrm(lp(noise(0.2, 'brown'), 900)) * perc(0.2, 0.05), 0, 0.5), (nrm(debris(0.5, 900, 80, 1400)), 0.04, 0.2), d=d), 1.6), 1.3, 0.2, 0.012, 4400, 1200), r=0.2)
    seed(5116); d = 1.2; e = env((0, 0), (0.35, 1), (0.8, 0.9), (d, 0), d); ck = [(nrm(modal(wood(rng.uniform(130, 340), 5, 0.04), 0.14)), t0, rng.uniform(0.1, 0.3)) for t0 in np.sort(rng.uniform(0.1, 1.0, 9))]
    out('S_WormSlide', verb(lay((nrm(bp(noise(d, 'brown'), 90, 620)) * e, 0, 0.9), (nrm(scrape(d, 260, 1500, 26)) * e, 0, 0.5), (nrm(rumble(d, 48)) * e, 0, 0.45), *ck, d=d), 1.4, 0.2, 0.014, 3400, 1000), r=0.25)

    here = os.path.dirname(os.path.abspath(__file__)); ref = json.load(open(here + '/reference_levels.json')); J = here + '/../../src/audio_trim.js'; js = open(J).read()
    def level(n):
        raw = subprocess.run(['ffmpeg', '-v', 'quiet', '-i', os.path.join(core.OUT, n + '.mp3'), '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True).stdout; return kwin(np.frombuffer(raw, np.float32).astype(float))
    S = ref['S_Slam']
    for n, tgt in dict(S_AmbGlim=ref['S_AmbCave'] if 'S_AmbCave' in ref else ref['S_AmbWind'], S_GemWake=S - 8, S_GemFull=S - 8, S_GemRound=S - 3, S_GemRing=S - 3, S_GemBreak=S + 1, S_GemBurst=S - 2, S_GemGrow=S - 6, S_GemSink=S - 10, S_RootLetGo=S - 5, S_WormHiss=S - 5, S_WormHeave=S - 4, S_WormSpit=S - 3, S_WormCoil=S - 3, S_WormGulp=S - 3, S_WormSnap=S - 1, S_WormSlide=S - 10).items():
        v = round(10 ** ((tgt - level(n)) / 20), 2); js = re.sub(r'(, )?' + n + r': [\d.]+(?=[,}])', '', js, count=1); js = js.replace('export const TRIM = {', 'export const TRIM = {%s: %s, ' % (n, v), 1); print(n, v, end='  ')
    if 'S_AmbGlim: [' not in js: js = js.replace('export const LOOPS = {', 'export const LOOPS = {S_AmbGlim: [0.5, 8.5], ', 1)
    js = js.replace('{, ', '{'); open(J, 'w').write(js); print()
