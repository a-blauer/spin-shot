"""(NOTES 473) Chapter 3, Hatbox Halt: the station's hall with a town in it, the lost property (a jack-in-the-box, a gramophone, fireworks, a
   rat trap), and the Lamplighter: gas, iron and a brass snuffer. Run on its own (python3 sounds_g.py): it writes the files and puts their
   trims and loop into src/audio_trim.js."""
import json, re, os, subprocess
from parts import *
from sounds_c import loopbed, wrap, write_loop, pluck
from core import kwin
import core

def wow(x, depth, hz, d):
    """a record that is not quite in the middle: the whole of it a little sharp and a little flat, and up to speed at the start, down at the end"""
    t = t_(d); r = 1 + depth * np.sin(2 * np.pi * hz * t); r *= line([(0, 0.55), (0.22, 1.0), (d - 0.55, 1.0), (d, 0.42)], d); p = np.cumsum(r); p = p / SR
    return np.interp(p, np.arange(len(x)) / SR, x, right=0.0)

def reed(f, d, k=0.5):
    e = line([(0, 0), (0.018, 1), (max(0.05, d * 0.6), 0.75), (d, 0)], d); t = t_(d); v = 1 + 0.006 * np.sin(2 * np.pi * 5.6 * t) * np.clip(t / 0.12, 0, 1)
    return lp(osc(f * v, shape='pulse', pw=k) * 0.6 + osc(f * v * 1.003, shape='saw') * 0.35, 3000) * e

if __name__ == '__main__':
    # ---- the hall: a great deal of air under glass, an engine breathing on the next line, the big clock, and people a long way behind their doors
    L = 8.0; seed(4730)
    def air(d):
        ch = []
        for c in range(2): ch.append(nrm(lp(noise(d, 'brown'), 240)) * 0.4 + nrm(bp(noise(d, 'pink'), 260, 900)) * 0.12 * (1 + 0.3 * np.sin(2 * np.pi * t_(d) / d + c)) + nrm(bp(noise(d, 'pink'), 2400, 7000)) * 0.018)
        return np.stack(ch, 1)
    P = []
    for i in range(8):
        P.append((pan(nrm(modal(wood(620 if i % 2 else 540, 4, 0.02), 0.09)), 0.1), i * 1.0, 0.13)); P.append((pan(nrm(modal(plate(1900, 5, 0.03, 1.0, 0.6), 0.1)), 0.1), i * 1.0 + 0.004, 0.03))
    for t0, p in ((0.6, -0.6), (4.7, -0.6)):
        d = 1.9; P.append((pan(nrm(bp(noise(d, 'white'), 900, 4200)) * line([(0, 0), (0.25, 1), (1.0, 0.5), (d, 0)], d), p), t0, 0.075))
    for i in range(26):   # the murmur of a town
        f = rng.uniform(120, 260); d = rng.uniform(0.25, 0.6); v = voice(d, line([(0, f), (d * 0.4, f * rng.uniform(0.9, 1.25)), (d, f * 0.85)], d), [(0, rng.choice(list('uoae'))), (1, rng.choice(list('uoae')))], rng.uniform(1.2, 1.6), breath=0.2, jitter=0.04)
        P.append((pan(lp(nrm(v), 900) * swell(d, 0.4, 1.2), rng.uniform(-0.8, 0.8)), rng.uniform(0, L - 0.1), 0.05))
    for t0, f in ((2.4, 520), (3.0, 500), (6.6, 560)):   # a pigeon up on the girders
        d = 0.5; P.append((pan(nrm(osc(f * line([(0, 0.92), (0.2, 1.08), (d, 0.9)], d), shape='sine') * (0.6 + 0.4 * np.sin(2 * np.pi * 27 * t_(d)))) * swell(d, 0.4, 1.4), 0.5), t0, 0.05))
    write_loop('S_AmbHalt', loopbed(L, air) + wrap(verb(lay(*P, d=L + 0.6), 2.4, 0.6, 0.03, 3600, 1100, stereo=True), L))

    # ---- the jack: his spring, and what he thinks of it
    seed(4732); d = 0.75; t = t_(d); w = np.exp(-t * 4.6); b = osc(line([(0, 250), (0.05, 430), (0.3, 330), (d, 300)], d) * (1 + 0.34 * w * np.sin(2 * np.pi * 19 * t)), shape='tri') * np.exp(-t * 5.2) + 0.4 * osc(line([(0, 620), (0.06, 1050), (d, 820)], d) * (1 + 0.3 * w * np.sin(2 * np.pi * 19 * t + 0.6)), shape='sine') * np.exp(-t * 7)
    out('S_Boing', verb(lay((nrm(b), 0, 1.0), (nrm(modal(plate(760, 7, 0.05, 1.2, 0.7), 0.3)), 0, 0.35), (nrm(modal(wood(240, 4, 0.03), 0.12)), 0, 0.5), d=d), 0.5, 0.14), r=0.2)
    seed(4733); ha = []
    for i, (f, g) in enumerate(((430, 1.0), (470, 0.95), (440, 0.9), (400, 0.9), (360, 0.8), (320, 0.7))):
        dd = 0.15; v = voice(dd, line([(0, f * 1.12), (0.05, f), (dd, f * 0.82)], dd), [(0, 'a'), (1, 'a')], 1.55, breath=0.3, jitter=0.03, rough=0.25, rough_hz=60); ha.append((nrm(v) * line([(0, 0), (0.02, 1), (0.1, 0.6), (dd, 0)], dd), i * 0.145, g))
    out('S_JackLaugh', verb(lay(*ha, d=1.05), 0.6, 0.2), r=0.2)

    # ---- the gramophone: a little rag, out of a brass horn, with dust in the groove
    seed(4734); B = 0.405; D = 16 * B + 0.5; C4 = 261.626; nn = lambda s: C4 * 2 ** (s / 12); ld, ac = [], []
    tune = [(7, 0, .5), (12, .5, .5), (16, 1, .5), (12, 1.5, .5), (16, 2, 1), (14, 3, .5), (12, 3.5, .5), (11, 4, .5), (14, 4.5, .5), (17, 5, .5), (14, 5.5, .5), (17, 6, 1), (16, 7, .5), (14, 7.5, .5), (16, 8, .5), (19, 8.5, .5), (16, 9, .5), (12, 9.5, .5), (21, 10, 1), (17, 11, .5), (21, 11.5, .5), (19, 12, .5), (17, 12.5, .5), (14, 13, .5), (11, 13.5, .5), (12, 14, 1), (19, 15, .4), (24, 15.4, .6)]
    for s, b0, ln in tune: ld.append((reed(nn(s), ln * B * 0.92, 0.32), b0 * B, 1.0)); ld.append((reed(nn(s - 12), ln * B * 0.8, 0.5), b0 * B, 0.28))
    ch = [(-12, (4, 7, 12)), (-5, (4, 7, 12)), (-5, (5, 7, 11)), (-10, (5, 7, 11)), (-12, (4, 7, 12)), (-7, (5, 9, 12)), (-5, (5, 7, 11)), (-12, (4, 7, 12))]
    for k, (bass, tri) in enumerate(ch):
        for q in range(2):
            t0 = (k * 2 + q) * B; bb = nrm(pluck(nn((bass if q == 0 else bass + 7)) / 1.0, 0.4, 0.5)); ac.append((bb, t0, 0.85))
            for s in tri: ac.append((nrm(pluck(nn(s), 0.22, 0.9)), t0 + B / 2, 0.3))
        ac.append((nrm(bp(noise(0.05, 'white'), 2500, 7000)) * perc(0.05, 0.012), k * 2 * B + B, 0.2))
    m = nrm(lay(*[(a, b, c * 0.62) for a, b, c in ld], *[(a, b, c * 0.5) for a, b, c in ac], d=D)); m = wow(m, 0.0045, 1.3, D); m = eq(bp(m, 420, 3300, 2), 'peak', 1150, 1.4, 7); m = sat(m, 1.8)
    dst = nrm(hp(dust(D, 26, 0.0009), 900)) * 0.16 + nrm(bp(noise(D, 'pink'), 1500, 6000)) * 0.03; e = line([(0, 0), (0.05, 1), (D - 0.3, 1), (D, 0)], D)
    out('S_Gram', verb((m * 0.9 + dst) * e, 0.7, 0.16), r=0.3)

    # ---- the trap; a fuse; a rocket off; a latch, a cog
    seed(4736); out('S_Snap', verb(lay((nrm(modal(wood(330, 6, 0.03), 0.16)), 0, 1.0), (nrm(modal(plate(1500, 9, 0.05, 1.1, 0.9), 0.3)), 0, 0.55), (click(4200, 0.03, 0.003), 0, 0.8), (nrm(thud(120, 0.14, 0.5, 0.03)), 0.001, 0.8), (nrm(modal(plate(820, 6, 0.09, 1.0, 0.5), 0.4)), 0.03, 0.2), d=0.45), 0.3, 0.12), r=0.1)
    seed(4737); d = 0.7; out('S_Fuse', verb(nrm(hp(dust(d, 900, 0.0007), 2200)) * line([(0, 0.4), (0.1, 1), (d, 0.5)], d) + nrm(bp(noise(d, 'white'), 3000, 9000)) * 0.35 * line([(0, 0), (0.05, 1), (d, 0.3)], d), 0.3, 0.1), r=0.1)
    seed(4738); d = 0.8; f = line([(0, 900), (0.1, 1500), (d, 3100)], d, True); out('S_Fizz', verb(nrm(tv(noise(d, 'white'), 'bp', f, 1.6)) * line([(0, 0), (0.02, 1), (0.4, 0.6), (d, 0)], d) + 0.28 * osc(f * 0.72 * (1 + 0.02 * np.sin(2 * np.pi * 31 * t_(d))), shape='sine') * line([(0, 0), (0.08, 1), (d, 0)], d), 0.6, 0.18), r=0.2)
    seed(4739); out('S_Latch', lay((click(2600, 0.03, 0.004), 0, 0.9), (nrm(modal(plate(1200, 5, 0.02, 1.0, 0.7), 0.1)), 0.03, 0.7), (nrm(modal(wood(420, 3, 0.02), 0.08)), 0.031, 0.6), d=0.18), r=0.04)
    seed(4740); out('S_Tick', lay((nrm(modal(plate(2300, 4, 0.012, 1.0, 0.8), 0.05)), 0, 0.8), (nrm(modal(wood(900, 3, 0.012), 0.05)), 0, 0.6), (nrm(modal(plate(1900, 4, 0.012, 1.0, 0.8), 0.05)), 0.07, 0.5), d=0.16), r=0.03)

    # ---- the Lamplighter. His voice: a gas main and an iron pipe with the wind across it
    seed(4742); d = 2.3; t = t_(d); e = line([(0, 0), (0.18, 0.9), (0.7, 1), (1.5, 0.7), (d, 0)], d); f0 = line([(0, 62), (0.3, 88), (1.1, 80), (d, 50)], d)
    pipe = sum(a * osc(f0 * r * (1 + 0.012 * np.sin(2 * np.pi * h * t)), shape='saw') for r, a, h in ((1, 1.0, 4.1), (1.51, 0.6, 5.3), (2.02, 0.5, 3.1), (3.0, 0.25, 6.0))); pipe = tv(pipe, 'bp', line([(0, 300), (0.4, 900), (1.4, 640), (d, 260)], d, True), 0.8)
    gas = nrm(tv(noise(d, 'pink'), 'bp', line([(0, 500), (0.35, 1900), (d, 700)], d, True), 0.7)) * (0.7 + 0.3 * np.sin(2 * np.pi * 23 * t + 3 * np.sin(2 * np.pi * 2.3 * t))); screech = nrm(modal(plate(540, 9, 0.6, 1.0, 0.8), d)) * 0.4
    out('S_LampRoar', verb(sat(nrm(pipe) * e * 0.9 + gas * e * 0.7 + screech * line([(0, 0), (0.1, 1), (d, 0)], d) * 0.5, 1.7), 1.6, 0.3, 0.02, 4200, 1300), r=0.4)
    # a row of gas jets catching, one from the next
    seed(4743); d = 1.0; g = [(nrm(boom(0.35, 120, 52, 0.09)), 0.02, 0.8)]
    for i in range(7): g.append((nrm(bp(noise(0.16, 'pink'), 400, 2600)) * perc(0.16, 0.05, 0.01), 0.02 + i * 0.045, 0.5))
    out('S_Gas', verb(lay(*g, (nrm(hp(noise(d, 'white'), 2200)) * line([(0, 0), (0.06, 1), (0.3, 0.4), (d, 0)], d), 0, 0.4), d=d), 0.5, 0.14), r=0.25)
    # his foot: an iron ferrule on tile
    seed(4744); out('S_LampStep', verb(lay((nrm(modal(plate(620, 8, 0.07, 1.0, 0.7), 0.35)), 0, 0.7), (nrm(thud(86, 0.26, 0.5, 0.07)), 0, 1.0), (click(2800, 0.03, 0.004), 0, 0.5), (nrm(modal(plate(1480, 6, 0.05, 1.1, 0.6), 0.25)), 0.018, 0.25), d=0.5), 0.9, 0.2), r=0.15)
    # the brass snuffer, mouth down on a floor
    seed(4745); out('S_Snuff', verb(lay((nrm(modal([(f, 0.5 / (1 + i * 0.4), 0.8 ** i) for i, f in enumerate((212, 318, 431, 640, 905, 1290, 1770))], 1.4)), 0, 0.9), (nrm(boom(0.5, 105, 46, 0.14)), 0, 0.9), (nrm(modal(plate(980, 8, 0.05, 1.0, 0.9), 0.3)), 0, 0.4), d=1.4), 1.1, 0.22), r=0.3)

    here = os.path.dirname(os.path.abspath(__file__)); ref = json.load(open(here + '/reference_levels.json')); J = here + '/../../src/audio_trim.js'; js = open(J).read()
    def level(n):
        raw = subprocess.run(['ffmpeg', '-v', 'quiet', '-i', os.path.join(core.OUT, n + '.mp3'), '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True).stdout; return kwin(np.frombuffer(raw, np.float32).astype(float))
    for n, tgt in dict(S_AmbHalt=ref['S_AmbWind'] + 3, S_Boing=ref['S_Slam'] - 5, S_JackLaugh=ref['S_Slam'] - 6, S_Gram=ref['S_BossRoar'] - 7, S_Snap=ref['S_Slam'] - 2, S_Fuse=ref['S_Slam'] - 9, S_Fizz=ref['S_Slam'] - 6, S_Latch=ref['S_Slam'] - 9, S_Tick=ref['S_Slam'] - 12, S_LampRoar=ref['S_BossRoar'], S_Gas=ref['S_Slam'] - 3, S_LampStep=ref['S_Slam'] - 3, S_Snuff=ref['S_Slam'] + 1).items():
        v = round(10 ** ((tgt - level(n)) / 20), 2); js = re.sub(r'(, )?' + n + r': [\d.]+(?=[,}])', '', js, count=1); js = js.replace('export const TRIM = {', 'export const TRIM = {%s: %s, ' % (n, v), 1); print(n, v)
    if 'S_AmbHalt: [' not in js: js = js.replace('export const LOOPS = {', 'export const LOOPS = {S_AmbHalt: [0.5, 8.5], ', 1)
    open(J, 'w').write(js)
