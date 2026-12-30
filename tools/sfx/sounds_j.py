"""(NOTES 482) Chapter 3, the roundhouse: a yard at sunrise; the turntable, a signal, brakes; the Hive Mind: its voice, its nerves, what it walks
   on and what it comes down with; the row it marches; and the old engines it wakes. Run on its own (python3 sounds_j.py): it writes the files
   and puts their trims and loop into src/audio_trim.js."""
import json, re, os, subprocess
from parts import *
from sounds_c import loopbed, wrap, write_loop
from sounds_h import chuff, bloop
from sounds_i import links, fireroar, sizzle, env
from core import kwin
import core

def bird(d, f0, f1, n, gap, wob=0.05):
    """a phrase: n short notes that slide"""
    P = []
    for i in range(n):
        dd = d * rng.uniform(0.7, 1.2); a, b = f0 * rng.uniform(0.92, 1.1), f1 * rng.uniform(0.92, 1.1); f = line([(0, a), (dd * 0.45, (a + b) / 2 * (1 + rng.uniform(-wob, wob) * 2)), (dd, b)], dd, True)
        P.append((osc(f, dd) * env((0, 0), (dd * 0.2, 1), (dd * 0.7, 0.7), (dd, 0), dd), i * gap * rng.uniform(0.85, 1.15), rng.uniform(0.6, 1)))
    return lay(*P, d=n * gap + d * 1.6)

if __name__ == '__main__':
    # ---- the bed: hardly any wind, a blackbird on the roof and something smaller answering it, iron that ticks as it warms, a drip off the crane
    L = 8.0; seed(4790)
    def air(d):
        ch = []
        for c in range(2):
            w = lp(rng.standard_normal(n_(d)), 0.5, 2); w = w / (np.abs(w).max() + 1e-9)
            ch.append(nrm(hp(lp(noise(d, 'brown'), 420), 60)) * (0.09 + 0.05 * w) + nrm(bp(noise(d, 'pink'), 400, 1700)) * (0.13 + 0.06 * w) + nrm(bp(noise(d, 'pink'), 2500, 9000)) * 0.03)
        return np.stack(ch, 1)
    P = [(pan(bird(0.16, 1900, 2500, 5, 0.17), -0.55), 0.5, 0.11), (pan(bird(0.12, 2600, 2100, 4, 0.13), -0.5), 1.55, 0.09), (pan(bird(0.06, 4300, 5200, 7, 0.085), 0.65), 2.7, 0.045), (pan(bird(0.18, 2100, 1700, 4, 0.2), -0.6), 4.3, 0.11), (pan(bird(0.05, 5400, 4500, 9, 0.07), 0.5), 5.7, 0.04), (pan(bird(0.14, 2300, 2800, 3, 0.18), -0.45), 6.7, 0.09)]
    P += [(pan(nrm(modal(plate(rng.uniform(900, 2100), 5, 0.05, 1.0, 0.7), 0.16)), rng.uniform(-0.7, 0.7)), rng.uniform(0, L - 0.2), rng.uniform(0.015, 0.04)) for _ in range(12)]
    P += [(pan(bloop(rng.uniform(700, 1000), 0.07, 1.7, 0.03), 0.35), t0, 0.05) for t0 in (0.9, 3.1, 5.2, 7.3)]
    write_loop('S_AmbYard', loopbed(L, air) + wrap(verb(lay(*P, d=L + 0.6), 1.9, 0.45, 0.03, 5200, 1700, stereo=True), L))

    # ---- the yard: the deck going round on its rollers; a signal let down; six wheels locked
    seed(4791); d = 1.8; e = env((0, 0), (0.18, 1), (d - 0.45, 0.95), (d, 0), d); w = lp(rng.standard_normal(n_(d)), 3, 2); w = w / (np.abs(w).max() + 1e-9)
    gr = [(nrm(modal(plate(rng.uniform(170, 230), 7, 0.05, 1.0, 0.65), 0.14)), 0.05 + i * 0.083 * (1 + 0.1 * rng.uniform(-1, 1)), rng.uniform(0.25, 0.5)) for i in range(20)]
    sq = nrm(osc(line([(0, 188), (0.5, 236), (1.2, 214), (d, 160)], d) * (1 + 0.03 * w), shape='saw')); sq = nrm(bp(sq, 300, 1900)) * (0.4 + 0.6 * np.abs(w))
    out('S_DeckTurn', verb((nrm(rumble(d, 44)) * 0.8 + nrm(bp(noise(d, 'brown'), 90, 600)) * 0.6 + sq * 0.3) * e + lay(*gr, d=d) * 0.7 * e, 1.3, 0.24, 0.01, 3800, 1000), r=0.4)
    seed(4792); d = 0.75; out('S_SignalArm', verb(lay((nrm(modal([(1480, 0.18, 1.0), (2960, 0.12, 0.5), (4440, 0.07, 0.3)], 0.4)) * env((0, 0), (0.02, 1), (0.4, 0), 0.4), 0, 0.3), (nrm(scrape(0.16, 900, 4200, 40)), 0.02, 0.45), (nrm(modal(plate(620, 8, 0.1, 1.0, 0.85), 0.4)), 0.17, 0.95), (nrm(modal(wood(210, 5, 0.05), 0.2)), 0.17, 0.6), (nrm(modal(plate(640, 7, 0.06, 1.0, 0.8), 0.25)), 0.29, 0.35), d=d), 1.1, 0.26), r=0.3)
    seed(4793); d = 2.0; e = env((0, 0), (0.12, 1), (1.3, 0.8), (d, 0), d); j = lp(rng.standard_normal(n_(d)), 14, 2); j = j / (np.abs(j).max() + 1e-9); f = line([(0, 1), (1.3, 0.93), (d, 0.78)], d)
    sq = sum(a * osc(q * f * (1 + 0.012 * j * (1 if k % 2 else -1)), shape='tri') for k, (q, a) in enumerate([(1130, 0.8), (1705, 1.0), (2540, 0.6), (3390, 0.3)])); sq = nrm(sq) * (0.45 + 0.55 * np.abs(lp(rng.standard_normal(n_(d)), 30, 2)) / 0.35).clip(0, 1.2)
    out('S_Brakes', verb((nrm(lp(sq, 4600)) * 0.55 + nrm(bp(noise(d, 'white'), 1800, 6500)) * 0.25 + nrm(rumble(d, 52)) * 0.45 * env((0, 1), (d, 0), d)) * e + lay((nrm(modal(plate(150, 9, 0.3, 1.0, 0.8), 0.7)), 1.45, 0.55), (chuff(0.45, 700), 1.5, 0.5), d=d), 1.5, 0.26, 0.01, 4600, 1200), r=0.4)

    # ---- it speaks with everybody's voice at once: a few of them, out of a boiler, not quite together
    seed(4794); d = 2.0
    def one(f, t0, path, g):
        v = voice(d - t0, line([(0, f * 0.7), (0.25, f), (1.1, f * 1.08), (d - t0, f * 0.55)], d - t0), path, tract=1.4, breath=0.25, jitter=0.03, rough=0.5, rough_hz=31, sub=0.6, tilt=1500, growl=0.4); return (nrm(v), t0, g)
    A = [(0, 'o'), (0.3, 'a'), (0.7, 'a'), (1, 'o')]; B = [(0, 'u'), (0.4, 'o'), (0.8, 'a'), (1, 'u')]
    v = lay(one(74, 0, A, 1.0), one(111, 0.04, B, 0.6), one(152, 0.07, A, 0.4), one(233, 0.1, B, 0.24), d=d); can = v + 0.5 * comb(v, 92, 0.74) + 0.3 * comb(v, 139, 0.65)
    wsp = nrm(tv(noise(d, 'white'), 'bp', line([(0, 1500), (0.5, 3400), (d, 1300)], d, True), 0.8)) * (0.6 + 0.4 * np.sin(2 * np.pi * 7.3 * t_(d)))
    out('S_MindRoar', verb(sat(nrm(can) * env((0, 0), (0.08, 1), (1.45, 0.9), (d, 0), d) + 0.24 * wsp * env((0, 0), (0.15, 1), (d, 0), d), 2.0), 1.9, 0.3, 0.02, 4200, 1000), r=0.5)

    # ---- its nerves
    seed(4795); d = 0.55; out('S_NerveUp', verb(lay((nrm(whoosh(0.42, 300, 1500, 900, 1.3, 0.6, 'pink')), 0, 0.8), (nrm(squelch(0.2, 420)), 0, 0.7), (osc(line([(0, 120), (0.35, 420)], 0.35, True), shape='tri') * env((0, 0), (0.1, 1), (0.35, 0), 0.35), 0.02, 0.3), d=d), 0.7, 0.18), r=0.15)
    seed(4796); d = 0.7; out('S_NerveHit', verb(lay((nrm(hp(noise(0.04, 'white'), 1800)) * perc(0.04, 0.007), 0, 1.0), (nrm(whoosh(0.12, 3000, 900, 500, 1.1, 0.2, 'white')), 0, 0.6), (nrm(thud(82, 0.25, 0.45, 0.08)), 0.005, 0.9), (nrm(squelch(0.24, 520)), 0.01, 0.6), (nrm(debris(0.5, 900, 60, 1200)), 0.03, 0.3), d=d), 0.8, 0.2), r=0.2)
    seed(4797); d = 2.4; hb = [(nrm(boom(0.3, 78, 44, 0.09)), t0, g) for t0, g in ((0.0, 0.8), (0.17, 0.5), (0.62, 0.9), (0.78, 0.55), (1.12, 1.0), (1.26, 0.6), (1.52, 1.1))]; sql = [(nrm(squelch(rng.uniform(0.12, 0.28), rng.uniform(240, 700))), 0.1 + 1.6 * (i / 22) ** 0.8, rng.uniform(0.25, 0.6)) for i in range(22)]
    gl = [(nrm(modal([(rng.uniform(2400, 5200), 0.12, 1.0), (rng.uniform(5200, 8200), 0.07, 0.6)], 0.25)), 1.5 + 0.5 * rng.uniform(0, 1) ** 2, rng.uniform(0.1, 0.3)) for _ in range(16)]; f = line([(0, 48), (1.5, 104), (d, 98)], d)
    out('S_BrainGrow', verb(sat(lay((nrm(tv(osc(f, shape='saw') + 0.7 * osc(f * 1.414, shape='saw'), 'lp', line([(0, 200), (1.5, 1300), (d, 500)], d, True), 1.0)) * env((0, 0), (1.45, 1), (1.7, 0.5), (d, 0), d), 0, 0.5), *hb, *sql, *gl, (nrm(hp(noise(0.25, 'white'), 2600)) * perc(0.25, 0.05), 1.5, 0.5), d=d), 1.4), 1.3, 0.24), r=0.4)

    # ---- what it walks on
    seed(4798); d = 2.9; ck = [(nrm(modal(plate(rng.uniform(240, 900), 8, rng.uniform(0.06, 0.16), 1.0, 0.8), 0.5)), 0.05 + 2.2 * (i / 26) ** 0.85, rng.uniform(0.3, 0.75)) for i in range(26)]; w = lp(rng.standard_normal(n_(d)), 6, 2); w = w / (np.abs(w).max() + 1e-9)
    gn = nrm(bp(osc(line([(0, 70), (1.2, 118), (2.2, 96), (d, 60)], d) * (1 + 0.05 * w), shape='saw'), 140, 1500)) * (0.4 + 0.6 * np.abs(w))
    out('S_RodsUp', verb(sat(lay((gn * env((0, 0), (0.3, 1), (2.2, 0.9), (d, 0), d), 0, 0.6), (nrm(rumble(d, 40)) * env((0, 0), (0.4, 1), (2.3, 1), (d, 0), d), 0, 0.5), *ck, *[(x, t0 + 0.7, a) for x, t0, a in links(1.3, 26, 700, 1500)], *[(nrm(boom(0.6, 96, 38, 0.16)), t0, 0.9) for t0 in (1.8, 2.0, 2.2)], d=d), 1.4), 1.4, 0.24, 0.01, 4200, 1100), r=0.4)
    seed(4799); d = 0.95; out('S_IronStep', verb(lay((nrm(boom(0.6, 92, 38, 0.14)), 0, 0.9), (nrm(modal(plate(196, 10, 0.17, 1.0, 0.8), 0.7)), 0, 0.8), (nrm(modal(plate(640, 7, 0.06, 1.0, 0.8), 0.3)), 0.02, 0.35), (nrm(debris(0.4, 900, 60, 900)), 0.02, 0.3), (click(2600, 0.03, 0.003), 0, 0.4), d=d), 0.9, 0.2), r=0.25)
    seed(4800); d = 1.3; r = line([(0, 9), (1.0, 62), (d, 66)], d); am = 0.5 + 0.5 * np.sin(2 * np.pi * np.cumsum(r) / SR); f = line([(0, 90), (1.0, 330), (d, 345)], d, True)
    out('S_WheelRun', verb((nrm(osc(f, shape='saw')) * 0.25 + nrm(tv(noise(d, 'pink'), 'bp', line([(0, 400), (1.0, 2300), (d, 2400)], d, True), 1.2)) * 0.9 * (0.35 + 0.65 * am) + nrm(osc(f * 4.02, shape='tri')) * 0.12) * env((0, 0), (0.7, 0.85), (1.1, 1), (d, 0), d), 0.8, 0.2), r=0.25)
    seed(4801); d = 1.05; w = lp(rng.standard_normal(n_(d)), 40, 2); w = np.abs(w) / (np.abs(w).max() + 1e-9); f = 1 + 0.02 * lp(rng.standard_normal(n_(d)), 20, 2) / 0.05 * 0.1
    out('S_Grind', verb(sat((nrm(bp(noise(d, 'white'), 2200, 7200)) * (0.4 + 0.8 * w) + nrm(osc(1240 * f, shape='saw') + 0.7 * osc(1863 * f, shape='saw')) * 0.22 * (0.5 + 0.5 * w) + nrm(bp(noise(d, 'pink'), 160, 700)) * 0.5 + nrm(hp(dust(d, 700, 0.0008), 2500)) * 0.5) * env((0, 0), (0.02, 1), (0.75, 0.9), (d, 0), d), 1.5), 0.9, 0.2, 0.006, 5200, 1400), r=0.25)
    seed(4802); d = 2.6; out('S_BoilerFall', verb(lay((nrm(boom(1.4, 72, 28, 0.32)), 0, 1.0), (nrm(modal(plate(83, 15, 0.7, 1.0, 0.85), 2.2)), 0, 1.0), (nrm(modal(plate(247, 10, 0.3, 1.0, 0.85), 1.1)), 0.008, 0.7), (nrm(hp(noise(0.3, 'white'), 700)) * perc(0.3, 0.07), 0, 0.7), (nrm(debris(1.5, 1600, 80, 700)), 0.05, 0.45), (chuff(0.7, 560), 0.12, 0.5), *[(x, t0 + 0.2, a * 0.6) for x, t0, a in links(1.1, 14, 600, 1500)], d=d), 1.9, 0.26, 0.01, 4000, 1000), r=0.6)

    # ---- a row of them in step; and an old engine that has not been asked for anything in thirty years
    seed(4803); d = 0.6; ft = [(nrm(thud(rng.uniform(72, 120), 0.16, 0.5, rng.uniform(0.03, 0.06))), 0.02 + abs(rng.normal(0, 0.012)), rng.uniform(0.3, 0.6)) for _ in range(14)] + [(nrm(scrape(0.07, 700, 3600, 50)), 0.02 + abs(rng.normal(0, 0.016)), rng.uniform(0.1, 0.25)) for _ in range(9)]
    out('S_Tramp', verb(lay(*ft, (nrm(boom(0.3, 80, 50, 0.07)), 0.02, 0.5), d=d), 1.0, 0.22), r=0.2)
    seed(4804); d = 1.6; w = lp(rng.standard_normal(n_(d)), 9, 2); w = w / (np.abs(w).max() + 1e-9); f = line([(0, 0.72), (0.22, 1), (1.15, 1.0), (d, 0.84)], d) * (1 + 0.012 * w); h = sum(osc(q * f, shape='pulse', pw=0.28) for q in (146.8, 185.0, 220.0)); fl = 0.75 + 0.25 * np.sin(2 * np.pi * 23 * t_(d) + 2 * w)
    out('S_DeadHorn', verb(sat((nrm(lp(h, 2100)) * 0.8 * fl + nrm(bp(noise(d, 'white'), 900, 4800)) * 0.4) * env((0, 0), (0.12, 1), (1.15, 0.85), (d, 0), d), 1.6), 1.7, 0.3, 0.02, 3800, 1100), r=0.4)

    here = os.path.dirname(os.path.abspath(__file__)); ref = json.load(open(here + '/reference_levels.json')); J = here + '/../../src/audio_trim.js'; js = open(J).read()
    def level(n):
        raw = subprocess.run(['ffmpeg', '-v', 'quiet', '-i', os.path.join(core.OUT, n + '.mp3'), '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True).stdout; return kwin(np.frombuffer(raw, np.float32).astype(float))
    S = ref['S_Slam']
    for n, tgt in dict(S_AmbYard=ref['S_AmbWind'] + 2, S_DeckTurn=S - 3, S_SignalArm=S - 5, S_Brakes=S - 5, S_MindRoar=ref['S_BossRoar'], S_NerveUp=S - 8, S_NerveHit=S - 2, S_BrainGrow=S, S_RodsUp=S + 1, S_IronStep=S - 1, S_WheelRun=S - 5, S_Grind=S - 5, S_BoilerFall=S + 3, S_Tramp=S - 5, S_DeadHorn=S - 3).items():
        v = round(10 ** ((tgt - level(n)) / 20), 2); js = re.sub(r'(, )?' + n + r': [\d.]+(?=[,}])', '', js, count=1); js = js.replace('export const TRIM = {', 'export const TRIM = {%s: %s, ' % (n, v), 1); print(n, v, end='  ')
    if 'S_AmbYard: [' not in js: js = js.replace('export const LOOPS = {', 'export const LOOPS = {S_AmbYard: [0.5, 8.5], ', 1)
    js = js.replace('{, ', '{'); open(J, 'w').write(js); print()
