"""(NOTES 472) Chapter 3, the goods train: the wagons over the rail joints with the engine working up ahead, its whistle, the brakes going on,
   steam let go. Run on its own (python3 sounds_f.py): it writes the files and puts their trims and loop into src/audio_trim.js."""
import json, re, os, subprocess
from parts import *
from sounds_c import loopbed, wrap, write_loop
from core import kwin
import core

def clack(f, k=1.0):
    """a wheel going over a joint: iron on iron, and the weight of the wagon after it"""
    d = 0.24
    return lay((nrm(modal(plate(f, 7, 0.016, 1.0, 0.7), 0.1)), 0, 0.5), (nrm(modal(wood(f * 0.36, 4, 0.03), 0.14)), 0.002, 0.7), (nrm(boom(0.2, 118, 58, 0.045)), 0.001, 0.9), d=d) * k

def whistle(d, base, breath=0.35):
    """three pipes in one casting, a little out with each other, more breath than note at either end"""
    e = line([(0, 0), (0.05, 0.7), (0.16, 1), (d - 0.3, 0.94), (d, 0)], d); o = np.zeros(n_(d)); t = t_(d)
    for i, (r, a) in enumerate(((1.0, 1.0), (1.262, 0.8), (1.498, 0.72), (2.01, 0.28))):
        f = base * r * line([(0, 0.93), (0.13, 1.0), (d - 0.36, 1.0), (d, 0.9)], d) * (1 + 0.004 * np.sin(2 * np.pi * (5.1 + i * 0.4) * t + i))
        n = bp(noise(d, 'white'), base * r * 0.97, base * r * 1.03, 1); o += a * (osc(f, shape='sine', ph=i * 0.3) + 0.24 * osc(f * 2.0, shape='sine') + 0.09 * osc(f * 3.0, shape='sine')) * 0.8 + breath * 1.4 * a * nrm(n)
    hiss = tv(noise(d, 'white'), 'bp', line([(0, 3800), (0.12, 2600), (d - 0.3, 2400), (d, 4200)], d, True), 0.7)
    return nrm(o) * e + nrm(hiss) * 0.16 * line([(0, 1), (0.1, 0.6), (d - 0.3, 0.5), (d, 0)], d)

if __name__ == '__main__':
    L = 8.0; B = 0.8
    # the bed: two wheels, two wheels, and the next wagon's a little further off; the road under them; the engine up ahead, four beats to a turn
    seed(4720)
    def road(d):
        lo = nrm(rumble(d, 95)); ch = []
        for c in range(2): ch.append(lo * 0.4 + nrm(bp(noise(d, "pink"), 170, 760)) * 0.17 + nrm(bp(noise(d, "pink"), 1400, 5200)) * 0.05)
        return np.stack(ch, 1)
    P = []
    for i in range(int(L / B)):
        t = i * B
        for dt, k, p in ((0.0, 1.0, 0.08), (0.088, 0.86, 0.08), (0.36, 0.62, -0.3), (0.448, 0.55, -0.3)):
            P.append((pan(clack(rng.uniform(380, 430) * (1 if p > 0 else 0.86), rng.uniform(0.86, 1.0)), p), t + dt + rng.uniform(0, 0.006), k * 0.95))
    puffs = []
    for i in range(int(L / 0.2)):
        d = 0.17; n = bp(noise(d, 'pink'), 240, 1500) * perc(d, 0.05, 0.012); puffs.append((pan(nrm(n), 0.05), i * 0.2, 0.13 * (1.0 if i % 4 == 0 else 0.7)))
    seed(4721); cr = [(pan(nrm(voice(0.5, line([(0, 190), (0.25, 150), (0.5, 172)], 0.5), [(0, 'u'), (1, 'o')], 1.3, breath=0.02, jitter=0.25, rough=0.9, rough_hz=31)) * swell(0.5, 0.4, 1.4), p), t, 0.055) for t, p in ((1.3, 0.6), (3.9, -0.6), (6.6, 0.3))]
    write_loop('S_AmbTrain', loopbed(L, road) + wrap(verb(lay(*P, d=L + 0.4), 0.35, 0.14, 0.006, 4200, 1400, stereo=True), L) + wrap(verb(lay(*puffs, d=L + 0.4), 0.9, 0.4, 0.02, 3000, 1000, stereo=True), L) + wrap(lay(*cr, d=L + 0.6), L))

    seed(4724); out('S_Whistle', verb(hp(sat(whistle(1.7, 372), 1.3), 160, 2), 2.0, 0.34, 0.03, 4600, 1500), r=0.4)

    # the brakes: a long scream of iron that comes down as they bite, the joints further and further apart, and the last of the steam
    seed(4726); d = 5.0; e = line([(0, 0), (0.25, 0.8), (1.2, 1), (3.6, 0.8), (4.3, 0.25), (4.45, 0)], 4.5); f = line([(0, 2350), (1.5, 2150), (3.4, 1720), (4.5, 1180)], 4.5, True); t = t_(4.5)
    sq = sum(a * osc(f * r * (1 + 0.004 * np.sin(2 * np.pi * h * t)), shape='sine') for r, a, h in ((1, 1, 23), (1.341, 0.6, 31), (1.83, 0.34, 17), (0.502, 0.4, 11))) * (0.62 + 0.38 * np.abs(np.sin(2 * np.pi * 9 * t + 2 * np.sin(2 * np.pi * 1.7 * t)))) * e
    gr = tv(noise(4.5, 'pink'), 'bp', line([(0, 1500), (3, 760), (4.5, 300)], 4.5, True), 0.9) * e; ck = []; tt, gap = 0.1, 0.32
    while tt < 4.3: ck.append((clack(400, 1.0), tt, 0.5)); ck.append((clack(390, 0.8), tt + gap * 0.24, 0.42)); tt += gap; gap *= 1.17
    hs = hp(noise(0.9, 'white'), 1800) * line([(0, 0), (0.03, 1), (0.9, 0)], 0.9) ** 1.6
    r = lay((nrm(sq), 0, 0.42), (nrm(gr), 0, 0.42), *ck, (nrm(thud(74, 0.4, 0.6, 0.11)), 4.42, 1.0), (nrm(hs), 4.5, 0.34), d=5.4); out('S_Brake', verb(sat(r, 1.4), 1.5, 0.26, 0.02, 4200, 1300), r=0.5)

    # steam let go all at once
    seed(4728); d = 1.7; h = (nrm(hp(noise(d, 'white'), 1500)) * 0.7 + nrm(tv(noise(d, 'pink'), 'bp', line([(0, 900), (0.2, 2600), (d, 1500)], d, True), 0.8)) * 0.7) * line([(0, 0), (0.025, 1), (0.5, 0.62), (d, 0)], d)
    out('S_Steam', verb(lay((nrm(h), 0, 1.0), (nrm(boom(0.3, 130, 60, 0.07)), 0, 0.6), d=d), 0.9, 0.2, 0.01, 5200, 1500), r=0.3)

    here = os.path.dirname(os.path.abspath(__file__)); ref = json.load(open(here + '/reference_levels.json')); J = here + '/../../src/audio_trim.js'; js = open(J).read()
    def level(n):
        raw = subprocess.run(['ffmpeg', '-v', 'quiet', '-i', os.path.join(core.OUT, n + '.mp3'), '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True).stdout; return kwin(np.frombuffer(raw, dtype=np.float32).astype(float))
    for n, tgt in dict(S_AmbTrain=ref['S_AmbWind'] + 5, S_Whistle=ref['S_BossRoar'] - 3, S_Brake=ref['S_BossRoar'] - 4, S_Steam=ref['S_Slam'] - 3).items():
        v = round(10 ** ((tgt - level(n)) / 20), 2); js = re.sub(r'(, )?' + n + r': [\d.]+(?=[,}])', '', js, count=1); js = js.replace('export const TRIM = {', 'export const TRIM = {%s: %s, ' % (n, v), 1); print(n, v, core.MANIFEST[n]['dur'], core.MANIFEST[n]['cen'])
    if 'S_AmbTrain: [' not in js: js = js.replace('export const LOOPS = {', 'export const LOOPS = {S_AmbTrain: [0.5, %s], ' % round(core.MANIFEST['S_AmbTrain']['dur'] - 0.5, 3), 1)
    open(J, 'w').write(js)
