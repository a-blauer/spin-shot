"""(NOTES 459) Chapter 2: the hum of the great oak, its bees let out, and the old stag's voice. Run on its own (python3 sounds_d.py):
   it writes the files and puts their trims and loop into src/audio_trim.js without touching the rest."""
import json, re, os, subprocess
from parts import *
from sounds_c import loopbed, wrap, write_loop, drip
from core import kwin
import core

def bees(d, n, lo=172, hi=262, sd=0):
    """n bees at once: each its own pitch, wandering, coming nearer and going off, and somewhere left to right."""
    out_ = np.zeros((n_(d), 2)); t = t_(d)
    for i in range(n):
        f = rng.uniform(lo, hi) * (1 + 0.035 * np.sin(2 * np.pi * rng.uniform(0.1, 0.5) * t + rng.uniform(0, 6.28)) + 0.012 * np.sin(2 * np.pi * rng.uniform(3, 7) * t + rng.uniform(0, 6.28)))
        w = osc(f, shape='saw', ph=rng.uniform(0, 1)) * 0.6 + osc(f * 2, shape='sine', ph=rng.uniform(0, 1)) * 0.4
        a = (0.35 + 0.65 * (0.5 + 0.5 * np.sin(2 * np.pi * rng.uniform(0.12, 0.45) * t + rng.uniform(0, 6.28))) ** 2) * (1 + 0.25 * osc(f * 0.5, shape='sine'))
        p = rng.uniform(-0.85, 0.85); out_[:, 0] += w * a * np.sqrt((1 - p) / 2); out_[:, 1] += w * a * np.sqrt((1 + p) / 2)
    return out_ / np.sqrt(n)

if __name__ == '__main__':
    L = 8.0
    # the room: a great deal of slow warm hum behind wood, a few nearer bees over it, honey dripping, the tree giving now and then
    seed(4590)
    def hive(d):
        far = lp(bees(d, 34, 150, 236), 620, 2); far = nrm(far); near = nrm(bp(bees(d, 7, 205, 262), 220, 2300, 1))
        air = np.stack([nrm(bp(noise(d, 'pink'), 70, 420)) for _ in range(2)], 1)
        return far * 0.9 + near * 0.2 + air * 0.32
    seed(4591); ev = lay(*[(pan(drip(rng.uniform(420, 760)), rng.uniform(-0.7, 0.7)), t, rng.uniform(0.3, 0.9) * 0.16) for t in rng.uniform(0, L, 5)], d=L + 0.5)
    seed(4592); creak = lay(*[(pan(nrm(voice(0.7, line([(0, 74), (0.5, 58), (0.7, 66)], 0.7), [(0, 'u'), (1, 'o')], 1.5, breath=0.02, jitter=0.2, rough=0.8, rough_hz=22)) * swell(0.7, 0.5, 1.6), p), t, 0.1) for t, p in ((2.2, -0.5), (6.1, 0.6))], d=L + 0.5)
    write_loop('S_AmbHive', loopbed(L, hive) + wrap(verb(ev, 1.6, 0.6, 0.02, 3800, 1300, stereo=True), L) + wrap(verb(creak, 1.8, 0.6, 0.02, 2400, 900, stereo=True), L))

    # a hive let go: they all come out past you
    seed(4595); d = 2.3; sw = bees(d, 22, 196, 330); e = line([(0, 0), (0.16, 0.7), (0.6, 1), (1.3, 0.75), (d, 0)], d); rise = line([(0, 520), (0.5, 2600), (1.2, 1700), (d, 700)], d, True)
    sw = np.stack([tv(sw[:, c], 'lp', rise, 0.9) for c in range(2)], 1) * e[:, None]
    pop = lay((nrm(boom(0.4, 150, 70, 0.08)), 0, 0.8), (squelch(0.35, 480, 1.4), 0.01, 0.55), (nrm(noise(0.3) * perc(0.3, 0.06, 0.004)), 0.0, 0.12), d=d)
    out('S_BeesOut', verb(nrm(sw) * 0.9 + np.stack([pop, pop], 1) * 0.6, 0.9, 0.22, 0.01, 4200, 1100, stereo=True), r=0.25)

    # the stag: a rutting stag's roar, long and falling, twice over; what is wrong with him is a second voice an uneven step below it
    def bellow(d, k, bad):
        f = line([(0, 118 * k), (0.12, 168 * k), (0.5 * d, 150 * k), (0.8 * d, 122 * k), (d, 84 * k)], d, True); e = line([(0, 0), (0.07, 1), (0.62 * d, 0.92), (d, 0)], d)
        a = voice(d, f, [(0, 'o'), (0.14, 'a'), (0.55, 'ae'), (0.85, 'o'), (1, 'u')], 1.44, breath=0.3, jitter=0.05, rough=0.55, rough_hz=34, sub=0.35, growl=0.3, tilt=1500)
        b = voice(d, f * 0.71, [(0, 'u'), (0.3, 'o'), (1, 'uh')], 1.8, breath=0.2, jitter=0.12, rough=0.9, rough_hz=24, sub=0.5, tilt=800)
        nz = tv(noise(d, 'pink'), 'bp', line([(0, 420), (0.2, 1300), (d, 380)], d, True), 1.3)
        return lay((a * e, 0, 1.0), (b * e, 0.02, 0.55 * bad), (nrm(nz) * e, 0, 0.3), d=d + 0.05)
    seed(4597); r = lay((bellow(1.5, 1.0, 1), 0, 1.0), (bellow(0.75, 0.86, 1), 1.42, 0.7), d=2.4); out('S_StagRoar', verb(hp(sat(r, 2.0), 60, 2), 1.4, 0.32, 0.014, 3600, 900), r=0.3)
    seed(4598); r = lay((bellow(1.35, 1.18, 0), 0, 1.0), d=1.6); out('S_StagCall', verb(hp(sat(r, 1.3), 70, 2), 2.2, 0.45, 0.02, 4200, 1200), r=0.4)

    here = os.path.dirname(os.path.abspath(__file__)); ref = json.load(open(here + '/reference_levels.json')); J = here + '/../../src/audio_trim.js'; js = open(J).read()
    def level(n):
        raw = subprocess.run(['ffmpeg', '-v', 'quiet', '-i', os.path.join(core.OUT, n + '.mp3'), '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True).stdout; return kwin(np.frombuffer(raw, dtype=np.float32).astype(float))
    for n, tgt in dict(S_AmbHive=ref['S_AmbWind'] + 1, S_BeesOut=ref['S_Wings'] + 5, S_StagRoar=ref['S_BossRoar'], S_StagCall=ref['S_BossRoar'] - 2).items():
        v = round(10 ** ((tgt - level(n)) / 20), 2); js = re.sub(r'(, )?' + n + r': [\d.]+(?=[,}])', '', js, count=1); js = js.replace('export const TRIM = {', 'export const TRIM = {%s: %s, ' % (n, v), 1); print(n, v, core.MANIFEST[n]['dur'], core.MANIFEST[n]['cen'])
    if 'S_AmbHive: [' not in js: js = js.replace('export const LOOPS = {', 'export const LOOPS = {S_AmbHive: [0.5, %s], ' % round(core.MANIFEST['S_AmbHive']['dur'] - 0.5, 3), 1)
    open(J, 'w').write(js)
