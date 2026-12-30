"""(NOTES 475) Chapter 3, the Cinderworks: a foundry at night. The furnace's bed and its tap, iron running and cooling, chain, plate struck, the great
   bellows, the forge, pails and paint, the crane; the Gaffer's voice and what he does; and an engine that wakes. Run on its own (python3 sounds_i.py):
   it writes the files and puts their trims and loop into src/audio_trim.js."""
import json, re, os, subprocess
from parts import *
from sounds_c import loopbed, wrap, write_loop
from sounds_h import chuff, bloop
from core import kwin
import core

def env(*p): return line(list(p[:-1]), p[-1])
def links(d, n, lo=1300, hi=2300, t0=0.02, t1=None, a=(0.2, 0.45)):
    """n links of chain let go one after another"""
    t1 = d - 0.12 if t1 is None else t1
    return [(nrm(modal(plate(rng.uniform(lo, hi), 5, 0.013, 1.0, 0.8), 0.06)), t0 + (t1 - t0) * i / max(1, n - 1) + rng.uniform(-0.006, 0.006), rng.uniform(*a)) for i in range(n)]
def fireroar(d, f=420):
    x = nrm(tv(noise(d, 'brown'), 'lp', 900 + 500 * lp(rng.standard_normal(n_(d)), 6, 2) / 0.2 * 0.05, 0.7)) + 0.5 * nrm(bp(noise(d, 'pink'), f * 0.6, f * 3)); w = lp(rng.standard_normal(n_(d)), 11, 2); w = w / (np.abs(w).max() + 1e-9)
    return nrm(x * (0.75 + 0.25 * w)) + 0.22 * nrm(hp(dust(d, 160, 0.0012), 1400))
def anvil(f=640, tau=0.5): return nrm(modal([(f, tau, 0.7), (f * 2.76, tau * 0.8, 1.0), (f * 5.4, tau * 0.5, 0.6), (f * 8.9, tau * 0.3, 0.3)], 1.0))
def sizzle(d): return nrm(hp(noise(d, 'white'), 2600) * 0.8 + bp(noise(d, 'pink'), 1200, 5200)) + 0.5 * nrm(hp(dust(d, 1500, 0.0006), 2200))

if __name__ == '__main__':
    # ---- the bed: the furnace drawing, a long way up; a hammer somewhere, in no hurry; chain that moves by itself
    L = 8.0; seed(4760)
    def air(d):
        ch = []; base = nrm(osc(55.0, d, 'tri') + 0.6 * osc(110.0, d) + 0.3 * osc(165.0, d)) * 0.05
        for c in range(2):
            w = lp(rng.standard_normal(n_(d)), 0.7, 2); w = w / (np.abs(w).max() + 1e-9)
            ch.append(nrm(hp(lp(noise(d, 'brown'), 300), 50)) * (0.11 + 0.03 * w) + base + nrm(bp(noise(d, 'pink'), 240, 950)) * (0.2 + 0.07 * w) + nrm(bp(noise(d, 'pink'), 1300, 6500)) * 0.045)
        return np.stack(ch, 1)
    P = [(pan(lp(anvil(540, 0.32), 3600), 0.5), t0, a) for t0, a in ((0.9, 0.055), (1.5, 0.045), (2.1, 0.06), (5.3, 0.04), (5.9, 0.05), (6.5, 0.042))]
    P += [(pan(nrm(boom(0.5, 84, 48, 0.12)), -0.3), t0, 0.05) for t0 in (0.2, 2.9, 4.6, 7.1)]
    for x, t0, a in links(1.4, 13): P.append((pan(x, -0.6), 3.4 + t0, a * 0.12))
    for i in range(26): P.append((pan(nrm(bp(noise(0.03, 'white'), 1500, 7000)) * perc(0.03, 0.006), rng.uniform(-0.8, 0.8)), rng.uniform(0, L - 0.05), rng.uniform(0.01, 0.035)))
    d = 1.7; P.append((pan(nrm(bp(noise(d, 'white'), 1300, 5200)) * env((0, 0), (0.3, 1), (0.9, 0.5), (d, 0), d), 0.7), 4.4, 0.03))
    write_loop('S_AmbIron', loopbed(L, air) + wrap(verb(lay(*P, d=L + 0.6), 2.6, 0.5, 0.03, 3400, 1100, stereo=True), L))

    # ---- the furnace: the bell and the bar that let it out; iron going along a channel, filling a shape, and on something wet
    seed(4761); d = 1.5; out('S_Tap', verb(lay((nrm(modal([(880, 0.4, 1.0), (1760, 0.26, 0.6), (2620, 0.18, 0.45), (3660, 0.1, 0.3)], 0.9)), 0, 0.55), (nrm(modal(plate(420, 9, 0.12, 1.0, 0.8), 0.5)), 0.2, 0.7), (nrm(thud(100, 0.2, 0.5, 0.06)), 0.2, 0.7), (fireroar(1.2, 500) * env((0, 0), (0.18, 1), (0.7, 0.7), (1.2, 0), 1.2), 0.24, 0.9), (sizzle(0.9) * env((0, 0), (0.05, 1), (0.9, 0), 0.9), 0.3, 0.25), d=d), 1.1, 0.24), r=0.3)
    seed(4762); d = 2.4; e = env((0, 0), (0.12, 1), (1.7, 0.85), (d, 0), d); g = [(bloop(rng.uniform(60, 150), rng.uniform(0.12, 0.24), rng.uniform(1.3, 1.8), 0.08), rng.uniform(0.05, 2.1), rng.uniform(0.2, 0.5)) for _ in range(26)]
    out('S_IronPour', verb((fireroar(d, 380) * 0.8 + nrm(lp(noise(d, 'brown'), 300)) * 0.5) * e + lay(*g, d=d) * 0.8 * e + sizzle(d) * 0.14 * e, 0.7, 0.16), r=0.4)
    seed(4763); d = 1.1; out('S_IronHiss', verb(sizzle(d) * env((0, 0), (0.015, 1), (0.25, 0.6), (d, 0), d) + 0.3 * nrm(tv(noise(d, 'white'), 'bp', line([(0, 5200), (d, 2400)], d, True), 1.2)) * env((0, 0), (0.03, 1), (d, 0), d), 0.5, 0.14), r=0.3)
    seed(4764); d = 2.5; e = env((0, 0), (0.4, 1), (d - 0.5, 1), (d, 0), d); g = [(bloop(rng.uniform(48, 120), rng.uniform(0.16, 0.34), rng.uniform(1.3, 1.9), 0.1), rng.uniform(0.05, 2.1), rng.uniform(0.25, 0.6)) for _ in range(18)]
    out('S_IronRiver', verb((hp(fireroar(d, 340), 70) * 0.9 + nrm(bp(noise(d, 'pink'), 300, 1400)) * 0.3) * e + lay(*g, d=d) * 0.6 * e, 0.9, 0.18), r=0.5)

    # ---- chain, plate, wood
    seed(4765); d = 1.25; out('S_ChainUp', verb(lay(*links(1.15, 24, 1100, 2100), (nrm(bp(noise(1.1, 'pink'), 500, 3000)) * env((0, 0), (0.1, 1), (0.9, 0.7), (1.1, 0), 1.1), 0, 0.2), (nrm(modal(plate(560, 7, 0.06, 1.0, 0.7), 0.3)), 1.02, 0.7), d=d), 0.8, 0.22), r=0.2)
    seed(4766); out('S_Clank', verb(lay((nrm(modal(plate(690, 9, 0.11, 1.0, 0.85), 0.5)), 0, 0.9), (nrm(modal(plate(1520, 6, 0.05, 1.0, 0.8), 0.2)), 0.012, 0.5), (click(4200, 0.02, 0.002), 0, 0.5), (nrm(thud(140, 0.12, 0.5, 0.03)), 0, 0.4), d=0.55), 0.7, 0.2), r=0.2)
    seed(4767); d = 2.1; out('S_BigClang', verb(lay((nrm(modal(plate(148, 13, 0.55, 1.0, 0.85), 1.9)), 0, 1.0), (nrm(modal(plate(410, 9, 0.24, 1.0, 0.85), 0.9)), 0.004, 0.7), (nrm(boom(0.8, 84, 36, 0.2)), 0, 0.9), (click(3000, 0.04, 0.003), 0, 0.7), (nrm(modal(plate(233, 8, 0.3, 1.0, 0.7), 0.9)), 0.13, 0.4), *[(x, t0 + 0.16, a * 0.5) for x, t0, a in links(0.5, 7)], d=d), 1.6, 0.26), r=0.5)
    seed(4768); d = 0.7; out('S_ChainSnap', verb(lay((nrm(modal(plate(980, 9, 0.12, 1.1, 0.95), 0.5)), 0, 1.0), (nrm(hp(noise(0.05, 'white'), 2200)) * perc(0.05, 0.008), 0, 0.9), (osc(line([(0, 2400), (0.3, 760)], 0.3, True), shape='tri') * perc(0.3, 0.06), 0.005, 0.35), *[(x, t0 + 0.06, a) for x, t0, a in links(0.5, 8, 1500, 2600)], d=d), 0.9, 0.24), r=0.25)
    seed(4769); d = 1.3; sp = [(nrm(modal(wood(rng.uniform(170, 520), 5, 0.035), 0.16)), 0.02 + 0.8 * rng.uniform(0, 1) ** 2, rng.uniform(0.2, 0.7)) for _ in range(24)]
    out('S_HitWood', verb(lay((nrm(boom(0.6, 105, 42, 0.14)), 0, 1.0), (nrm(modal(wood(118, 6, 0.09), 0.5)), 0, 1.0), (nrm(bp(noise(0.35, 'pink'), 700, 5200)) * perc(0.35, 0.08), 0, 0.7), *sp, d=d), 1.0, 0.22), r=0.35)

    # ---- the bellows: in, with a creak; out; and for the last time. The forge when it is blown, and when it is fed
    seed(4770); d = 4.6; e = env((0, 0), (0.6, 0.7), (3.9, 1), (d, 0), d); cr = [(nrm(modal(wood(rng.uniform(210, 340), 4, 0.02), 0.07)), 0.3 + 3.9 * (i / 60) ** 0.9 + rng.uniform(-0.02, 0.02), rng.uniform(0.15, 0.4)) for i in range(60)]
    out('S_BellowsIn', verb(nrm(tv(noise(d, 'pink'), 'bp', line([(0, 240), (d, 760)], d, True), 0.8)) * e * 0.55 + lay(*cr, d=d) * e * 0.7 + nrm(osc(line([(0, 88), (2.5, 124), (d, 150)], d) * (1 + 0.02 * np.sin(2 * np.pi * 9 * t_(d))), shape='saw')) * 0.07 * e, 0.8, 0.18), r=0.4)
    seed(4771); d = 3.5; e = env((0, 0), (0.1, 1), (2.7, 0.85), (d, 0), d); w = lp(rng.standard_normal(n_(d)), 5, 2); w = w / (np.abs(w).max() + 1e-9)
    out('S_BellowsOut', verb((nrm(tv(noise(d, 'white'), 'bp', 620 + 260 * w, 0.9)) * 0.9 + nrm(tv(noise(d, 'pink'), 'bp', 1500 + 500 * w, 0.8)) * 0.5 + nrm(lp(noise(d, 'brown'), 160)) * 0.7) * e + lay((nrm(boom(0.6, 90, 42, 0.16)), 0, 0.7), (nrm(modal(wood(130, 5, 0.06), 0.3)), 0, 0.6), d=d), 1.0, 0.2), r=0.5)
    seed(4772); d = 2.8; f = line([(0, 420), (0.5, 330), (1.6, 190), (d, 70)], d, True); flap = 0.5 + 0.5 * np.sign(np.sin(2 * np.pi * np.cumsum(line([(0, 34), (d, 9)], d)) / SR))
    out('S_BellowsDie', verb(lay((nrm(osc(f, shape='saw')) * (0.35 + 0.65 * flap) * env((0, 0), (0.05, 1), (2.0, 0.5), (d, 0), d), 0, 0.5), (nrm(tv(noise(d, 'white'), 'bp', line([(0, 2600), (0.6, 1200), (d, 300)], d, True), 0.8)) * env((0, 0), (0.02, 1), (0.7, 0.5), (d, 0), d), 0, 0.9), (nrm(cloth(0.4, 500, 4200)), 0, 0.8), (nrm(modal(wood(96, 6, 0.1), 0.5)), 2.1, 0.7), (nrm(boom(0.4, 90, 45, 0.1)), 2.1, 0.5), d=d), 1.0, 0.2), r=0.4)
    seed(4773); d = 3.3; out('S_ForgeRoar', verb(fireroar(d, 360) * env((0, 0), (0.25, 1), (2.6, 0.9), (d, 0), d) + nrm(rumble(d, 48)) * 0.25 * env((0, 0), (0.3, 1), (d, 0), d), 1.0, 0.18), r=0.5)
    seed(4774); d = 0.8; out('S_ForgeFed', verb(lay((fireroar(0.7, 520) * env((0, 0), (0.05, 1), (0.7, 0), 0.7), 0, 1.0), (nrm(boom(0.35, 120, 60, 0.09)), 0, 0.7), (nrm(hp(dust(0.7, 500, 0.001), 1500)) * env((0, 1), (0.7, 0), 0.7), 0.03, 0.5), d=d), 0.6, 0.14), r=0.25)

    # ---- the paint shop: a pail going over; a lot of paint landing; your boots in it
    seed(4775); d = 0.75; out('S_PailTip', verb(lay((nrm(modal(plate(820, 7, 0.09, 1.0, 0.7), 0.4)), 0, 0.7), (nrm(scrape(0.3, 700, 2600, 30)), 0.03, 0.4), *[(bloop(rng.uniform(170, 330), 0.12, 0.6, 0.05), 0.24 + i * 0.075, 0.6) for i in range(5)], d=d), 0.5, 0.18), r=0.2)
    seed(4776); d = 0.95; dr = [(bloop(rng.uniform(380, 1200), rng.uniform(0.04, 0.09), 1.8, 0.02), 0.1 + 0.7 * rng.uniform(0, 1) ** 1.6, rng.uniform(0.1, 0.35)) for _ in range(22)]
    out('S_PaintSplat', verb(lay((nrm(squelch(0.34, 340)), 0, 1.0), (nrm(squelch(0.2, 760)), 0.02, 0.6), (nrm(thud(88, 0.24, 0.45, 0.07)), 0, 0.9), (nrm(bp(noise(0.4, 'pink'), 500, 3800)) * perc(0.4, 0.09, 0.004), 0, 0.5), *dr, d=d), 0.5, 0.14), r=0.25)
    seed(4777); out('S_Squelch', verb(lay((nrm(squelch(0.16, 620)), 0, 1.0), (bloop(260, 0.09, 1.9, 0.03), 0.07, 0.5), d=0.2), 0.3, 0.1), r=0.06)

    # ---- the crane going along
    seed(4778); d = 1.5; e = env((0, 0), (0.25, 1), (d - 0.4, 1), (d, 0), d); cg = [(nrm(modal(plate(rng.uniform(300, 360), 6, 0.03, 1.0, 0.6), 0.09)), i * 0.094, rng.uniform(0.2, 0.36)) for i in range(15)]
    out('S_CraneRun', verb((nrm(hp(rumble(d, 86), 70)) * 0.34 + nrm(bp(noise(d, 'pink'), 200, 1100)) * 0.5 + nrm(osc(line([(0, 118), (d, 126)], d), shape='saw')) * 0.05) * e + lay(*cg, d=d) * 0.6 * e, 1.0, 0.24), r=0.35)

    # ---- him. A voice out of a boiler: one word, which is what you shout at somebody touching what they should not
    seed(4780); d = 1.9; f0 = line([(0, 92), (0.22, 138), (0.7, 150), (1.2, 118), (d, 66)], d); v = voice(d, f0, [(0, 'o'), (0.34, 'o'), (0.52, 'e'), (0.66, 'i'), (1, 'i')], tract=1.55, breath=0.2, jitter=0.03, rough=0.55, rough_hz=38, sub=0.7, tilt=1500, growl=0.35)
    can = v + 0.45 * comb(v, 118, 0.72) + 0.25 * comb(v, 187, 0.6); st = nrm(tv(noise(d, 'white'), 'bp', line([(0, 1800), (0.3, 3600), (d, 1500)], d, True), 0.8))
    out('S_GafferRoar', verb(sat(nrm(can) * env((0, 0), (0.05, 1), (1.3, 0.9), (d, 0), d) + 0.22 * st * env((0, 0), (0.1, 1), (d, 0), d), 1.9), 1.5, 0.28, 0.02, 4200, 1100), r=0.4)
    seed(4781); d = 1.7; out('S_GafferDown', verb(lay((nrm(boom(1.1, 80, 34, 0.24)), 0, 0.66), (nrm(modal(plate(112, 13, 0.42, 1.0, 0.85), 1.4)), 0, 0.9), (nrm(modal(plate(330, 9, 0.16, 1.0, 0.8), 0.6)), 0.01, 0.6), (nrm(hp(noise(0.3, 'white'), 900)) * perc(0.3, 0.06), 0, 0.6), *[(x, t0 + 0.1, a) for x, t0, a in links(0.9, 16, 900, 1900)], d=d), 1.4, 0.24), r=0.4)
    seed(4782); d = 0.8; out('S_HookGo', verb(lay((nrm(whoosh(0.6, 260, 1300, 300, 1.4, 0.5, 'pink')), 0, 0.9), (nrm(scrape(0.42, 300, 2400, 34)), 0.12, 0.8), (nrm(modal(plate(520, 8, 0.12, 1.0, 0.8), 0.4)), 0.16, 0.5), *[(x, t0, a * 0.7) for x, t0, a in links(0.6, 10)], d=d), 0.7, 0.2), r=0.25)
    seed(4783); d = 1.1; out('S_GrabHit', verb(lay((nrm(boom(0.6, 98, 40, 0.13)), 0, 0.55), (nrm(modal(plate(262, 11, 0.16, 1.0, 0.85), 0.7)), 0, 0.9), (nrm(modal(plate(890, 7, 0.07, 1.0, 0.85), 0.3)), 0.12, 0.6), (nrm(modal(plate(760, 7, 0.07, 1.0, 0.85), 0.3)), 0.15, 0.6), (nrm(debris(0.7, 1400, 100, 900)), 0.03, 0.4), d=d), 0.9, 0.22), r=0.3)
    seed(4784); d = 0.75; out('S_RivetPuff', verb(lay((chuff(0.34, 700), 0, 1.0), (nrm(boom(0.25, 150, 70, 0.05)), 0, 0.8), *[(osc(line([(0, rng.uniform(1500, 2400)), (0.4, rng.uniform(700, 1100))], 0.4, True), shape='tri') * perc(0.4, 0.09), 0.02 + 0.012 * i, 0.16) for i in range(6)], (sizzle(0.5) * perc(0.5, 0.14), 0.02, 0.2), d=d), 0.6, 0.18), r=0.25)
    seed(4785); d = 0.62; fs = [311.0, 392.0, 466.0]; h = sum(osc(line([(0, f * 0.93), (0.05, f), (d, f * 0.985)], d), shape='pulse', pw=0.3) for f in fs)
    out('S_Hooter', verb(sat((nrm(lp(h, 2600)) * 0.8 + nrm(bp(noise(d, 'white'), 1500, 6000)) * 0.35) * env((0, 0), (0.03, 1), (d - 0.12, 0.9), (d, 0), d), 1.6), 1.4, 0.3, 0.02, 4600, 1300), r=0.3)

    # ---- the engine: it draws its first breath; and goes
    seed(4786); d = 3.2; f = line([(0, 34), (1.6, 58), (d, 92)], d); m = nrm(osc(f, shape='saw') + 0.7 * osc(f * 1.5, shape='saw')); m = tv(m, 'lp', line([(0, 160), (2.2, 900), (d, 1700)], d, True), 1.1)
    out('S_EngineWake', verb(sat(lay((nrm(m) * env((0, 0), (1.8, 0.8), (2.9, 1), (d, 0), d), 0, 0.8), (nrm(tv(noise(d, 'white'), 'bp', line([(0, 500), (d, 3800)], d, True), 0.7)) * env((0, 0), (2.4, 0.8), (d, 0), d), 0, 0.5), *[(nrm(modal(plate(150 + 14 * i, 9, 0.16, 1.0, 0.7), 0.5)), 0.3 + i * 0.42, 0.35 + 0.07 * i) for i in range(6)], (nrm(boom(0.8, 70, 32, 0.25)), 0, 0.8), d=d), 1.5), 1.6, 0.26, 0.02, 4200, 1100), r=0.5)
    seed(4787); d = 0.7; out('S_Chuff', verb(lay((chuff(0.5, 430), 0, 1.0), (nrm(boom(0.4, 92, 42, 0.1)), 0, 0.42), (nrm(bp(noise(0.5, 'pink'), 180, 900)) * perc(0.5, 0.13, 0.01), 0, 0.6), d=d), 1.0, 0.22), r=0.3)

    here = os.path.dirname(os.path.abspath(__file__)); ref = json.load(open(here + '/reference_levels.json')); J = here + '/../../src/audio_trim.js'; js = open(J).read()
    def level(n):
        raw = subprocess.run(['ffmpeg', '-v', 'quiet', '-i', os.path.join(core.OUT, n + '.mp3'), '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True).stdout; return kwin(np.frombuffer(raw, np.float32).astype(float))
    S = ref['S_Slam']
    for n, tgt in dict(S_AmbIron=ref['S_AmbWind'] + 3, S_Tap=S - 5, S_IronPour=S - 7, S_IronHiss=S - 7, S_IronRiver=S - 9, S_ChainUp=S - 7, S_Clank=S - 6, S_BigClang=S + 1, S_ChainSnap=S - 2, S_HitWood=S + 1, S_BellowsIn=S - 8, S_BellowsOut=S - 3, S_BellowsDie=S - 2, S_ForgeRoar=S - 6, S_ForgeFed=S - 5, S_PailTip=S - 6, S_PaintSplat=S - 3, S_Squelch=S - 11, S_CraneRun=S - 9, S_GafferRoar=ref['S_BossRoar'], S_GafferDown=S + 2, S_HookGo=S - 2, S_GrabHit=S, S_RivetPuff=S - 3, S_Hooter=S - 4, S_EngineWake=S, S_Chuff=S - 1).items():
        v = round(10 ** ((tgt - level(n)) / 20), 2); js = re.sub(r'(, )?' + n + r': [\d.]+(?=[,}])', '', js, count=1); js = js.replace('export const TRIM = {', 'export const TRIM = {%s: %s, ' % (n, v), 1); print(n, v, end='  ')
    if 'S_AmbIron: [' not in js: js = js.replace('export const LOOPS = {', 'export const LOOPS = {S_AmbIron: [0.5, 8.5], ', 1)
    js = js.replace('{, ', '{'); open(J, 'w').write(js); print()
