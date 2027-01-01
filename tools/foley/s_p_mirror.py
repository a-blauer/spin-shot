"""Level 38: The Other Side (NOTES 609). A manor on the moor, and the night of its last ball. A mirror as big as a door breaks; the bell by the door and the gong; what the guests carry (a fan, a rapier, a tray with three glasses, a goblet, a ship
with guns); their voices, as if out of the next room. And a waltz: written for this house, in A minor, a bar of it 1.2 seconds long, for three fiddles, a cello, a harpsichord, a flute and somebody running a wet finger round the rim of a glass."""
from kit import *
from s_p_hill import rockfall, shatter
from s_p_sea import gust, slow, timber, bed, BL
from s_p_hollow import yard, crypt, soil, glassy
def E_(d, a, s, r): return soft([(0, 0), (a, 1), (d * r, s), (d, 0)], d)
def hall(x, wet=.30, tail=1.9, stereo=False): return place(np.asarray(x, float), (30, 34, 9), .74, .34, wet, tail=tail, stereo=stereo)
def room(x, wet=.18, tail=1.0, stereo=False): return place(np.asarray(x, float), (30, 34, 9), .7, .4, wet, tail=tail, stereo=stereo)
def mid(n): return 440.0 * 2 ** ((n - 69) / 12)
# ================================================================ the band. All of it is heard through a wall or down a long room
def fiddle(f, d, v=1.0, cents=(0, 6, -5), sh=5.6, dark=1.0):
    t = t_(d); out_ = np.zeros(len(t)); rise = np.clip(t / .16, 0, 1)
    for c in cents:
        ph = u(0, 6.28); fr = f * 2 ** (c / 1200) * (1 + rise * .0052 * np.sin(2 * np.pi * (sh + u(-.3, .3)) * t + ph) - .010 * np.exp(-t / .03)); p = 2 * np.pi * np.cumsum(fr) / SR; y = np.zeros(len(t))
        for k in range(1, 26):
            fk = f * k
            if fk > 9500: break
            g = 1 / k ** 1.05 * (1 + 1.1 * np.exp(-((fk - 480) / 190) ** 2) + .9 * np.exp(-((fk - 1150) / 380) ** 2) + 1.0 * np.exp(-((fk - 2700) / 800) ** 2)) * np.exp(-fk / (5200 / dark)); y += g * np.sin(k * p + u(0, 6.28))
        out_ += y
    hair = bp(R.normal(size=len(t)), 1800, 6200) * .10; e = soft([(0, 0), (min(.07, d * .3), .85), (d * .5, 1), (max(d - .07, d * .7), .8), (d, 0)], d); return nrm((nrm(out_) + hair * (.4 + .6 * np.exp(-t / .05))) * e) * v
def cello(f, d, v=1.0): return fiddle(f, d, v, (0, 4), 5.0, .62)
def spinet(f, d, v=1.0): x = gut(np.full(n_(d), float(f)), d, .11, .18, 1.1, .05, .35); y = gut(np.full(n_(d), float(f * 2.003)), d, .09, .22, .7, .05, .3); return nrm(lay((nrm(x), 0, 1), (nrm(y), .001, .45), (nrm(hit(board(820, 'pine', .8, k=.3), .2)), 0, .10))) * v
def flute(f, d, v=1.0): t = t_(d); w = 1 + .004 * np.clip(t / .2, 0, 1) * np.sin(2 * np.pi * 5.2 * t); return nrm(bottle(f * w, soft([(0, 0), (.05, 1), (max(.06, d - .09), .85), (d, 0)], d), 30, 1.0, 6)) * v
def rim(f, d, v=1.0): t = t_(d); w = 1 + .0016 * np.sin(2 * np.pi * 3.1 * t); p = 2 * np.pi * np.cumsum(f * w) / SR; e = soft([(0, 0), (.16, .8), (d * .6, 1), (d, 0)], d); return nrm((np.sin(p) + .12 * np.sin(2.32 * p) + .05 * np.sin(4.25 * p)) * e * (1 + .10 * np.sin(2 * np.pi * 5.9 * t))) * v
# the tune: (length in beats, note), a bar to a line; the chords: bass, and what is struck on the second and third beat
TUNE_A = [[(2, 76), (1, 75)], [(1, 76), (1, 72), (1, 69)], [(2, 77), (1, 76)], [(1, 74), (1, 71), (1, 68)], [(2, 72), (1, 71)], [(1, 72), (1, 69), (1, 65)], [(1.5, 71), (.5, 72), (1, 74)], [(3, 76)], [(2, 76), (1, 75)], [(1, 76), (1, 81), (1, 84)], [(2, 83), (1, 81)], [(1, 79), (1, 77), (1, 74)], [(2, 76), (1, 79)], [(1, 77), (1, 76), (1, 74)], [(1, 72), (1, 71), (1, 68)], [(3, 69)]]
TUNE_B = [[(1, 79), (1, 76), (1, 72)], [(2, 79), (1, 81)], [(1, 77), (1, 74), (1, 71)], [(2, 77), (1, 79)], [(1, 81), (1, 77), (1, 74)], [(1, 83), (1, 79), (1, 77)], [(1.5, 76), (.5, 77), (1, 76)], [(1, 74), (1, 71), (1, 68)], [(1, 69), (1, 72), (1, 76)], [(2, 81), (1, 78)], [(1, 79), (1, 83), (1, 86)], [(1, 84), (1, 83), (1, 80)], [(2, 81), (1, 76)], [(1, 77), (1, 74), (1, 69)], [(1, 71), (1, 74), (1, 68)], [(3, 69)]]
AM, DM, E7, FM, G7, CM, D7, GM = (45, (57, 60, 64)), (50, (57, 62, 65)), (40, (56, 62, 64)), (41, (57, 60, 65)), (43, (59, 62, 65)), (48, (55, 60, 64)), (50, (54, 60, 62)), (43, (55, 59, 62))
CH_A = [AM, AM, DM, E7, AM, FM, DM, E7, AM, AM, DM, G7, CM, FM, E7, AM]; CH_B = [CM, CM, G7, G7, DM, G7, CM, E7, AM, D7, GM, E7, AM, DM, E7, AM]
BEAT = .4; BAR = 1.2
def score(tunes, chords, full=1.0, lead=('f',), wrap=None):
    """-> [(sound, when, loudness, where)]"""
    L = []
    for b, (T, (bass, ch)) in enumerate(zip(tunes, chords)):
        t = b * BAR; hum = lambda: u(-.008, .012); L.append((cello(mid(bass), .62, 1), t + hum(), .50 * full, .25)); L.append((gut(np.full(n_(1.0), mid(bass)), 1.0, .2, .4, .8), t + hum(), .32, .22))
        for k in (1, 2): L += [(spinet(mid(n), .55, 1), t + k * BEAT + hum() + .006 * j, .13 * (1 if k == 1 else .85), -.35) for j, n in enumerate(ch)]; L.append((lay(*[(fiddle(mid(n), .26, 1, (0, 5)), 0, .5) for n in ch]), t + k * BEAT + hum(), .12 * full, .4))
        q = 0
        for ln, n in T:
            d = ln * BEAT * (1.04 if ln >= 1 else .96) + .05; acc = 1.0 if q == 0 else .86
            if 'f' in lead: L.append((fiddle(mid(n), d, 1), t + q * BEAT + hum(), .42 * acc, -.12))
            if 'o' in lead: L.append((fiddle(mid(n - 12), d, 1, (0, -6)), t + q * BEAT + hum(), .24 * acc, .15))
            if 'l' in lead and b % 4 != 3: L.append((flute(mid(n + (0 if b % 2 else 12)) if n < 80 else mid(n), d, 1), t + q * BEAT + hum(), .20 * acc, .5))
            if 'g' in lead: L.append((rim(mid(n + 12), max(d, .5) + .25, 1), t + q * BEAT, .085 * acc, .0))
            q += ln
    return L
def ring_(L, D):      # everything laid down on a loop D long: what hangs over the end comes in again at the beginning
    n = n_(D); y = np.zeros((n, 2))
    for x, t, a, p in L:
        s = pan(np.asarray(x, float), p) * a if np.ndim(x) == 1 else np.asarray(x) * a; i = int(round(t * SR)) % n; k = 0
        while k < len(s): m = min(n - i, len(s) - k); y[i:i + m] += s[k:k + m]; k += m; i = 0
    return y
def far_(y, D, size, hard, dark, wet, tail):      # the same through a room, still a loop
    Z = [place(y[:, c], size, hard, dark, 1.0, tail=tail, stereo=True) for c in (0, 1)]; n = len(y); o = np.zeros((n, 2))
    for c, z in enumerate(Z):
        z = z if z.ndim == 2 else np.stack([z, z], 1)
        k = 0; i = 0
        while k < len(z): m = min(n - i, len(z) - k); o[i:i + m] += z[k:k + m] * (.9 if c else 1.0); k += m; i = 0
    return y * (1 - wet) + o / (np.abs(o).max() + 1e-9) * np.abs(y).max() * wet
# people in a big room: many voices, none of them to be understood
def chat(d=.7): f = u(110, 240); n = int(u(2, 5)); V = [(0, 'mnb'[int(u(0, 3))] if False else 'm')] + [((j + 1) / (n + 1), 'aeiou'[int(u(0, 5))]) for j in range(n)] + [(1, 'uh')]; return throat(d, f * soft([(0, 1.0), (d * .3, u(1.0, 1.25)), (d, u(.78, .95))], d), V, u(.85, 1.15), .4, .25, .2, .1, .4, E_(d, .05, .7, .7) * (.6 + .4 * np.abs(np.sin(2 * np.pi * u(2.2, 3.4) * t_(d)))))
def titter(f, n=5, per=.115, up=-.12): return lay(*[(throat(per * 1.1, f * (1 + up * j / n) * soft([(0, 1.12), (per * .4, 1.0), (per * 1.1, .9)], per * 1.1), [(0, 'i'), (.5, 'e'), (1, 'i')], .82, .6, .1, .15, .1, .45, E_(per * 1.1, .012, .5, .5)), j * per, 1 - .09 * j) for j in range(n)])
def clink(f=2300): return lay((nrm(hit(cup(f, 'glass', 1.0, 7, .006), .12, .9, .05, .03)), 0, 1), (nrm(hit(cup(f * 1.19, 'glass', .9, 7, .006), .12, .8, .05, .03)), .004, .7))
def ball():
    D = 32 * BAR; L = score(TUNE_A, CH_A, 1, ('f', 'g')); L += [(x, t + 16 * BAR, a, p) for x, t, a, p in score(TUNE_B, CH_B, 1, ('f', 'o', 'l'))]; y = far_(ring_(L, D), D, (30, 34, 9), .74, .45, .55, 2.0); y = lp(np.concatenate([y[-n_(.5):], y]), 5200, 1)[n_(.5):]
    G = [(chat(u(.4, 1.1)), t, u(.035, .085), u(-.95, .95)) for t in R.uniform(0, D, 120)] + [(titter(u(300, 430), int(u(3, 7))), t, u(.04, .07), u(-.9, .9)) for t in R.uniform(0, D, 7)] + [(clink(u(1900, 3000)), t, u(.03, .07), u(-.9, .9)) for t in R.uniform(0, D, 14)] + [(nrm(strew('spark', .5, 20, 9, 1.0)), t, .04, u(-.6, .6)) for t in R.uniform(0, D, 22)]; g = far_(ring_(G, D), D, (30, 34, 9), .74, .5, .5, 1.6); z = nrm(y) * 1.0 + g * .9; return np.concatenate([z[-n_(.5):], z, z[:n_(.5)]])      # half a second of it over at either end (LOOPS)
S('S_AmbBall', 1, lambda i: ball(), level=-21.5, loops=True, own=True, br='112k', r=0, peak_=-5)
def owl(f=390): return lay(*[(nrm(bottle(np.full(n_(d), f * k) * (1 + .012 * np.sin(2 * np.pi * 7 * t_(d))), soft([(0, 0), (.05, 1), (d * .7, .8), (d, 0)], d), 20, 1.0, 6)), t, a) for t, d, k, a in ((0, .34, 1, .8), (.9, .12, 1.02, .5), (1.06, .12, 1.0, .5), (1.24, .62, .98, 1))])
S('S_AmbMoor', 1, lambda i: bed(lambda d: lay((gust(d, slow(d, 4, 11), .006, .2, .6), 0, 1), (nrm(blow(d, slow(d, .15, 1, 7), ((170, 2.2), (330, 2.4), (640, 2.2)), .5, .15)), 0, .55)), [(owl(u(360, 400)), 2.4, -.8, .10), (owl(340), 8.2, .75, .05), (nrm(creak(soft([(0, 5), (.6, 17), (1.1, 6)], 1.1), board(88, 'oak', 2.1, k=.9), jit=.4)), 5.1, .5, .07), (nrm(creak(soft([(0, 9), (.4, 24), (.7, 8)], .7), board(150, 'oak', 2.0, k=.9), jit=.4)), 10.4, -.5, .05), (clink(1500), 6.9, .3, .02), (nrm(hit(cup(880, 'glass', 1.2, 7, .006), .2, 1.0, .05, .03)), 11.1, -.6, .016)], far=(70, 60, 18), wet=.5, tail=2.6, dark=.6), level=-24, loops=True, own=True, br='96k', r=0, peak_=-5)
# the last one: the whole band, and at the end, for once, a chord with the sun in it
def last():
    T = TUNE_A[8:16] + [[(1, 77), (1, 81), (1, 86)], [(1, 83), (1, 80), (1, 76)], [(3, 81)]]; C = CH_A[8:16] + [DM, E7, (45, (57, 61, 64))]; L = score(T, C, 1.5, ('f', 'o', 'l', 'g')); t = 11 * BAR; L += [(fiddle(mid(n), 2.6, 1, (0, 7, -6)), t, .30, p) for n, p in ((69, -.4), (73, -.1), (76, .2), (81, .4))] + [(cello(mid(45), 2.8), t, .6, .2), (cello(mid(33), 2.8), t, .4, .2)] + [(spinet(mid(n), 2.2), t + .03 * j, .18, -.3) for j, n in enumerate((57, 61, 64, 69, 73, 76, 81, 85))] + [(rim(mid(n), 3.4), t + .1, .09, 0) for n in (81, 85, 88)] + [(flute(mid(88), 2.2), t, .2, .5)]; d = t + 4.0; y = np.zeros((n_(d + 1), 2))
    for x, a, v, p in L: s = pan(np.asarray(x, float), p) * v; i = int(a * SR) if a > 0 else 0; m = min(len(s), len(y) - i); y[i:i + m] += s[:m]
    w = [place(y[:, c], (30, 34, 9), .74, .34, .42, tail=2.6, stereo=True) for c in (0, 1)]; n = max(len(q) for q in w); o = np.zeros((n, 2))
    for c, q in enumerate(w): q = q if q.ndim == 2 else np.stack([q, q], 1); o[:len(q)] += q * np.array([1.0, .55] if c == 0 else [.55, 1.0])
    return o
S('S_WaltzLast', 1, lambda i: last(), level=-12.5, own=True, br='128k', r=.3)
# ================================================================ the mirrors
def pane_(k=1.0): return lay((snap(join(bar(210 * k, 'glass', .3, n=9, k=1.4), lump(1200 * k, 'glass', 26, .5)), 26, .05, .10, 'glass', .14, 2.0), 0, 1), (nrm(hit(join(bar(340 * k, 'glass', .28, n=9, k=1.6), cup(720 * k, 'glass', 1.4, 8, .01)), .5, 1.1, .3, .08)), 0, .8), (thud(74 * k, 'stone', 9, 18), 0, .5))
S('S_GlassBreak', 2, lambda i: place(lay((pane_((1.0, .92)[i]), 0, 1), (shatter((.9, 1.0)[i], 1.7), .07, .85), (nrm(strew('glass', 1.7, 210, 7, 2.0, .45)), .12, .75), (nrm(strew('ice', 1.6, 120, 6, 1.6, .5)), .2, .45), (nrm(blow(.9, soft([(0, 0), (.09, 1), (.9, 0)], .9), ((190, 1.3), (620, 1.4), (1900, 1.4)), .3, .3)), .05, .45), (thud(44, 'cork', 30, 18), .08, .8), (nrm(rim(mid(81), 1.6)), .12, .14), (nrm(rim(mid(88), 1.5)), .18, .10)), (26, 22, 12), .6, .35, .24, tail=1.6, stereo=True), level=-9, air=.9, dense=.10, r=.2)
S('S_GreatBreak', 1, lambda i: place(lay((pane_(.62), 0, 1), (pane_(.78), .09, .7), (shatter(.62, 2.6), .08, .9), (shatter(.84, 2.2), .3, .6), (nrm(strew('glass', 2.8, 260, 6, 3.0, .8)), .12, .8), (nrm(strew('ice', 2.4, 130, 5, 2.0, .7)), .3, .4), (thud(36, 'cork', 40, 24), .05, 1.0), (nrm(blow(1.6, soft([(0, 0), (.12, 1), (1.6, 0)], 1.6), ((150, 1.3), (480, 1.4), (1500, 1.4)), .3, .3)), .05, .5), *[(nrm(rim(mid(n), 2.8)), .2 + .07 * j, .12) for j, n in enumerate((69, 76, 81, 85))]), (30, 30, 14), .66, .32, .34, tail=2.6, stereo=True), level=-7.5, air=.88, dense=.10, r=.3)
S('S_GlassCrack', 4, lambda i: lay((snap(lump((1500, 1700, 1340, 1600)[i], 'glass', 14, .25), 5, .002, .07, 'glass', .05, .8), 0, 1), (nrm(hit(bar((420, 470, 390, 445)[i], 'glass', .28, n=8, k=1.0), .25, .5, .2, .08)), 0, .8), (nrm(strew('glass', .22, 90, 10, .8, .06)), .01, .35)), level=-15, air=.9, r=.03)
S('S_GlassClear', 2, lambda i: room(lay((rim(mid((81, 79)[i]), 1.3), 0, 1), (rim(mid((88, 86)[i]), 1.2), .22, .8), (nrm(hit(cup(mid((93, 91)[i]), 'glass', 1.6, 7, .004), .2, 1.2, .05, .03)), .22, .18)), .3, 1.6), level=-18, air=.9, r=.1)
def chord_(ns, d): return lay(*[(rim(mid(n), d), .05 * j, .8) for j, n in enumerate(ns)], *[(fiddle(mid(n - 12), d * .9, 1, (0, 6, -6)), .04 * j, .35) for j, n in enumerate(ns)])
S('S_OverThere', 1, lambda i: place(lay((chord_((72, 76, 79, 84), 2.4), 0, 1), (nrm(crowd([titter(u(310, 420), 4) for _ in range(3)] + [chat(.8) for _ in range(5)], R.uniform(0, 1.4, 8), R.uniform(.3, .7, 8), 2.2)), .1, .35), (clink(2400), .5, .25), (clink(2800), .9, .18)), (30, 34, 9), .74, .34, .5, tail=2.4, stereo=True), level=-17, air=.86, r=.3)
S('S_OverHere', 1, lambda i: yard(lay((gust(2.2, soft([(0, 3), (.3, 15), (1.1, 8), (2.2, 3)], 2.2), .006, .25, .6), 0, 1), (nrm(wheel(np.full(n_(2.2), 55.), soft([(0, 0), (.5, .5), (2.2, 0)], 2.2), 1.6, .12, .4, 1.0)), 0, .35), (nrm(creak(soft([(0, 6), (.5, 18), (1.0, 7)], 1.0), board(92, 'oak', 2.1, k=.9), jit=.35)), .5, .35), (rim(mid(57), 2.0), .1, .2)), .3, 2.2, True), level=-17, air=.72, r=.3)
# ================================================================ the bell by the door, the gong, the doors
def bell(f, d=2.0, k=1.4): return lay((nrm(hit(cup(f, 'brass', k, 9, .006, None, 1.1), .55, d, .15, .08)), 0, 1), (nrm(hit(cup(f * 2.5, 'brass', k * .5, 7, .006), .3, d * .5, .1, .05)), 0, .4), (nrm(hit(lump(f * 3.6, 'iron', 10, .3), .15)), 0, .18))
S('S_BellHit', 3, lambda i: yard(lay((bell((784, 800, 768)[i], 1.3, 1.1), 0, 1), (nrm(hit(lump(2100, 'iron', 9, .25), .05)), 0, .3)), .10, .8), level=-14.5, air=.88, r=.06)
S('S_BellBig', 1, lambda i: yard(lay((bell(784, 2.2, 1.6), 0, 1), (bell(622, 2.6, 1.8), .46, 1), (bell(784, 1.6, 1.4), 1.0, .6), (bell(622, 2.2, 1.6), 1.38, .5), (nrm(creak(soft([(0, 60), (.2, 120)], .2), lump(900, 'iron', 10, .5), jit=.2)), 0, .2)), .22, 1.9, True), level=-9.5, air=.86, dense=.05, r=.2)
def gong_(f, d, k): return lay((nrm(hit(disc(f, 'brass', k, .7, .012), 5.0, d, .15, .2)), 0, 1), (nrm(hit(disc(f * 1.62, 'brass', k * .8, .6, .014), 3.2, d * .8, .15, .15)), .01, .6), (nrm(disc_swell(f, d)), .05, .5), (thud(f * .5, 'leather', 20, 16), 0, .5))
def disc_swell(f, d): t = t_(d); return bp(R.normal(size=len(t)), f * 3.2, f * 9) * soft([(0, .0), (.35, 1), (d, 0)], d) * (1 + .3 * np.sin(2 * np.pi * 6.3 * t))
S('S_GongHit', 3, lambda i: room(gong_((147, 151, 143)[i], 1.5, 1.6), .18, 1.0), level=-14, air=.7, r=.08)
S('S_GongBig', 1, lambda i: hall(lay((gong_(110, 4.0, 3.0), 0, 1), (gong_(147, 3.0, 2.4), .02, .5)), .30, 2.8, True), level=-8.5, air=.66, dense=.05, r=.3)
S('S_BigDoor', 1, lambda i: hall(lay((nrm(hit(lump(360, 'iron', 16, 1.0), .8)), 0, .8), (nrm(hit(board(90, 'oak', 2.0, k=1.3), 2.6)), .02, .7), (creak(soft([(0, 8), (.4, 26), (1.1, 40), (1.9, 14), (2.3, 5)], 2.3), lump(250, 'iron', 22, 2.0), jit=.3), .12, .55), (creak(soft([(0, 6), (.6, 18), (1.8, 24), (2.3, 5)], 2.3), board(120, 'oak', 2.1, k=1.2), jit=.35), .16, .6), (nrm(blow(2.0, soft([(0, 0), (.5, 1), (2.0, 0)], 2.0), ((130, 1.3), (380, 1.4), (1200, 1.4)), .35, .25)), .2, .4), (thud(42, 'cork', 24, 18), 1.72, 1.0), (nrm(hit(board(64, 'oak', 2.0, k=1.4), 4.0)), 1.72, .9), (nrm(hit(board(70, 'oak', 2.0, k=1.3), 4.0)), 1.80, .6)), .30, 2.0, True), level=-9.5, air=.7, dense=.1, r=.2)
# ================================================================ the guests: how they come and go
def sighs(d, f0, f1, v='u'): e = E_(d, d * .25, .7, .55); return lay((glassy(d, soft([(0, f0), (d, f1)], d), e, .45), 0, 1), (nrm(blow(d, e, ((700, 1.3), (1900, 1.4), (4200, 1.4)), .1, .4)), 0, .25))
S('S_GhostCome', 3, lambda i: room(lay((sighs(.75, (420, 470, 390)[i], (660, 740, 620)[i]), 0, 1), (rim(mid((84, 86, 81)[i]), .8), .12, .35), (nrm(strew('ice', .5, 50, 24, .8, None, shape=[0, .6, 1, .3])), .05, .25)), .26, 1.3), level=-20, air=.86, r=.08)
S('S_GhostGo', 4, lambda i: room(lay((sighs(.7, (720, 640, 780, 680)[i], (340, 300, 380, 320)[i]), 0, 1), (nrm(strew('ice', .8, 140, 16, 1.0, .22)), .02, .55), (rim(mid((88, 84, 86, 91)[i]), .7), .03, .3), (nrm(blow(.5, soft([(0, 0), (.02, 1), (.5, 0)], .5), ((420, 1.3), (1400, 1.4), (4000, 1.4)), .1, .4)), 0, .35)), .22, 1.2), level=-15.5, air=.88, r=.06)
def voice_(d, f, v, size=1.0, a=.03, rough=.15, tense=.5, nose=.1): return lay((throat(d, f, v, size, .35, rough, .2, .1, tense, E_(d, a, .75, .7), nose=nose), 0, 1), (glassy(d, f * 2, E_(d, a, .6, .6), .3), 0, .16))
S('S_BelleLaugh', 1, lambda i: 0 * t_(.1), level=-20) if False else None
for j_, (f_, n_2, p_) in enumerate(((392, 5, .12), (440, 6, .105), (349, 4, .14))): S(f'S_BelleLaugh{j_}', 1, (lambda f, n, p: lambda i: hall(lay((titter(f, n, p, -.18), 0, 1), (glassy(n * p + .2, np.full(n_(n * p + .2), f * 2.), E_(n * p + .2, .05, .5, .5), .3), 0, .14)), .26, 1.4))(f_, n_2, p_), level=-16, air=.86, r=.06)
for j_, (f_, v_) in enumerate(((150, 'a'), (168, 'e'))): S(f'S_BeauHa{j_}', 1, (lambda f, v: lambda i: hall(lay((voice_(.34, soft([(0, f * .8), (.05, f * 1.35), (.34, f * .9)], .34), [(0, 'h' if False else 'uh'), (.12, v), (1, 'uh')], 1.1, .018, .35, .7), 0, 1), (nrm(blow(.1, soft([(0, 0), (.02, 1), (.1, 0)], .1), ((800, 1.2), (2400, 1.3)), .2, .4)), 0, .35)), .22, 1.2))(f_, v_), level=-15, air=.84, r=.05)
S('S_FootHem', 3, lambda i: hall(lay((voice_(.16, np.full(n_(.16), (128, 120, 136)[i]), [(0, 'uh'), (1, 'm')], 1.15, .01, .5, .5, .6), 0, .9), (voice_(.30, soft([(0, (118, 112, 126)[i]), (.3, (102, 98, 108)[i])], .3), [(0, 'uh'), (.4, 'm'), (1, 'm')], 1.15, .02, .4, .5, .7), .20, 1)), .2, 1.1), level=-18, air=.76, r=.05)
S('S_DuchFire', 2, lambda i: hall(lay((voice_(.72, soft([(0, 330), (.10, (520, 480)[i]), (.5, (560, 510)[i]), (.72, 380)], .72), [(0, 'a'), (.3, 'ae'), (.7, 'i'), (1, 'uh')], .9, .03, .4, .8), 0, 1), (nrm(blow(.12, soft([(0, 0), (.04, 1), (.12, 0)], .12), ((2400, 1.3), (5200, 1.3)), .1, .5)), 0, .35)), .3, 1.7), level=-12, air=.88, r=.08)
S('S_DuchDie', 1, lambda i: hall(lay((voice_(1.5, soft([(0, 620), (.15, 760), (.7, 540), (1.5, 260)], 1.5) * (1 + .03 * np.sin(2 * np.pi * 6 * t_(1.5))), [(0, 'o'), (.3, 'a'), (.7, 'o'), (1, 'u')], .9, .05, .35, .6), 0, 1), (sighs(1.5, 760, 260), .1, .5), (nrm(strew('ice', 1.2, 160, 10, 1.2, .35)), .3, .4)), .36, 2.2), level=-11, air=.86, r=.12)
S('S_PortHarumph', 3, lambda i: hall(lay((voice_(.52, soft([(0, (104, 96, 112)[i]), (.12, (132, 122, 142)[i]), (.52, (86, 80, 94)[i])], .52), [(0, 'uh'), (.25, 'a'), (.6, 'uh'), (1, 'm')], 1.25, .03, .6, .5, .4), 0, 1), (nrm(flap(52, 5, .06, 7, .5, 'leather', (1, .8, .6, .5, .4))), .05, .2)), .22, 1.2), level=-16, air=.74, r=.06)
for j_ in range(4): S(f'S_GuestTalk{j_}', 1, (lambda j: lambda i: hall(lay((chat((.7, .9, .6, 1.0)[j]), 0, 1), (glassy((.7, .9, .6, 1.0)[j], np.full(n_((.7, .9, .6, 1.0)[j]), 380. + 40 * j), E_((.7, .9, .6, 1.0)[j], .1, .5, .6), .3), 0, .15)), .34, 1.5))(j_), level=-21, air=.78, r=.06)
# ================================================================ what they carry
S('S_FanCut', 3, lambda i: lay((flap((240, 260, 226)[i], 9, .008, 3, .5, 'paper' if False else 'leather', (.6, .8, 1, .9, .8, .7, .6, .5, .4)), 0, .7), (swish(.24, arc(.24, (30, 33, 28)[i], .45), .02), .02, 1), (nrm(hit(lump(3200, 'glass', 9, .2), .04)), .09, .25)), level=-16, air=.9, r=.04)
S('S_KissBlow', 3, lambda i: room(lay((snap(lump((900, 980, 840)[i], 'skin', 8, .3), 2, .002, .12, 'wet' if False else 'scale', .02, .4), 0, .8), (nrm(bubble(.9, .03)), .0, .6), (nrm(blow(.5, soft([(0, 0), (.06, .2), (.16, 1), (.5, 0)], .5), ((1100, 1.3), (2900, 1.4)), .05, .5)), .05, .45), (rim(mid((88, 90, 86)[i]), .7), .08, .45), (rim(mid((92, 94, 90)[i]), .6), .16, .3)), .2, 1.0), level=-16.5, air=.9, r=.05)
S('S_KissHit', 2, lambda i: room(lay((snap(lump((700, 760)[i], 'skin', 8, .3), 2, .002, .14, 'scale', .02, .4), 0, .9), (nrm(bubble(1.3, .03)), 0, .7), (rim(mid((85, 87)[i]), .5), .0, .5), (rim(mid((81, 83)[i]), .6), .07, .4), (nrm(strew('ice', .4, 90, 14, .8, .1)), .01, .4)), .16, .8), level=-14.5, air=.88, r=.05)
def blade(f, k=1.0, d=.9): return lay((nrm(hit(bar(f, 'iron', .24, n=11, k=1.3 * k), .2, d, .1, .05)), 0, 1), (nrm(hit(lump(f * 3.3, 'iron', 12, .4), .06)), 0, .4))
S('S_RapierLunge', 3, lambda i: room(lay((swish(.34, arc(.34, (52, 56, 48)[i], .62, 3.0), .006), 0, 1), (nrm(flap(64, 1, .1, 8, .6, 'leather')), .02, .5), (blade((1250, 1340, 1180)[i], .5, .5), .12, .22)), .12, .7), level=-13.5, air=.92, r=.04)
S('S_RapierHit', 2, lambda i: lay((blade((980, 1060)[i], .7, .5), 0, .7), (thud(120, 'leather', 5, 10), 0, .9), (snap(lump(1400, 'leather', 8, .3), 4, .002, .12, 'fibre', .03, .8), .002, .5)), level=-12.5, air=.86, r=.04)
S('S_RapierCut', 3, lambda i: lay((swish(.20, arc(.20, (40, 44, 37)[i], .5, 2.6), .006), 0, 1), (blade((1420, 1500, 1350)[i], .4, .35), .07, .25)), level=-16.5, air=.92, r=.03)
def salver(f, d=1.1, k=1.0): return lay((nrm(hit(disc(f, 'iron', 1.0 * k, .5, .01), .5, d, .2, .08)), 0, 1), (nrm(hit(disc(f * 1.5, 'brass', .8 * k, .5, .01), .3, d * .7, .2, .06)), .001, .5))
S('S_TrayThrow', 3, lambda i: room(lay((swish(.45, arc(.45, (30, 33, 28)[i], .4), .03), 0, 1), (salver((620, 660, 590)[i], .6, .5), .02, .35), (clink(u(2100, 2600)), .03, .35), (clink(u(2400, 2900)), .09, .25), (nrm(wheel(np.full(n_(.5), 190.), soft([(0, 0), (.1, 1), (.5, 0)], .5), 1.8, .12, .4, 1.0)), .05, .12)), .14, .8), level=-14.5, air=.9, r=.05)
S('S_TrayHit', 3, lambda i: lay((salver((470, 510, 440)[i], 1.0, 1.1), 0, 1), (thud(130, 'leather', 5, 10), 0, .6), (clink(2300), .012, .5), (snap(lump(2400, 'glass', 12, .2), 5, .002, .05, 'glass', .03, .6), .01, .35)), level=-12, air=.9, r=.04)
S('S_TrayCatch', 3, lambda i: room(lay((thud(210, 'leather', 4, 8), 0, .6), (salver((690, 730, 650)[i], .4, .35), 0, .5), (clink(u(2300, 2700)), .01, .6), (clink(u(2600, 3000)), .05, .4)), .12, .6), level=-17, air=.9, r=.03)
S('S_TrayClang', 2, lambda i: room(lay((salver((420, 460)[i], 1.6, 1.4), 0, 1), *[(salver((430, 470)[i] * u(.98, 1.03), .5, .5), t, a) for t, a in ((.22, .5), (.36, .38), (.45, .28), (.52, .2), (.57, .15))], (nrm(strew('glass', .7, 190, 10, 1.3, .14)), .01, .7)), .2, 1.1), level=-12, air=.9, r=.06)
S('S_GobletThrow', 2, lambda i: room(lay((swish(.34, arc(.34, (24, 27)[i], .45), .035), 0, 1), (nrm(splash(.3, .25, .5)), .03, .3), (nrm(hit(cup((940, 1010)[i], 'brass', .5, 7, .01), .25, .4)), .02, .25)), .12, .7), level=-16.5, air=.84, r=.04)
S('S_GobletHit', 3, lambda i: room(lay((nrm(hit(cup((820, 880, 770)[i], 'brass', .9, 8, .01), .5, .9, .2, .1)), 0, 1), (nrm(hit(cup((850, 910, 800)[i], 'brass', .6, 8, .01), .4, .5)), .13, .4), (nrm(splash(.45, .45, .8)), 0, .7), (thud(160, 'stone', 4, 9), 0, .4)), .14, .8), level=-14, air=.84, r=.04)
S('S_WigGun', 3, lambda i: hall(lay((powder(.45, .8, .8), 0, 1), (thud((96, 104, 90)[i], 'cork', 12, 14), 0, .8), (nrm(hit(tube((210, 224, 198)[i], 9, 5, True), 1.2, .4)), 0, .5), (nrm(strew('spark', .2, 90, 20, .6)), .01, .2)), .22, 1.3), level=-11.5, air=.8, dense=.12, r=.05)
S('S_ShotLand', 3, lambda i: room(lay((thud((70, 76, 64)[i], 'stone', 10, 16), 0, 1), (nrm(hit(board((110, 120, 102)[i], 'oak', 1.8, k=1.0), 2.4)), 0, .7), (rockfall(.5, 3), .02, .35), (nrm(strew('ice', .5, 120, 12, 1.1, .12)), .01, .35)), .18, 1.0), level=-12.5, air=.78, dense=.08, r=.05)
def silk(d, v, k=1.0): return lay((nrm(swish(d, v, .05, (.4, 1), 8, 1.5, by=False)), 0, 1), (flap(38, max(1, int(d * 9)), .11, 9, .8, 'leather', (.7, 1, .9, .8, .7)), 0, .45), (nrm(tear(d, 260, None, 220, soft([(0, 0), (d * .4, .5), (d, 0)], d), .5)) if False else nrm(strew('seed', d, 500, 300, .8)), 0, .22)) * k
S('S_SkirtRise', 2, lambda i: room(lay((silk(.55, soft([(0, 3), (.3, 9), (.55, 16)], .55)), 0, 1), (rim(mid((69, 71)[i]), .6), .0, .25)), .14, .7), level=-16, air=.8, r=.04)
S('S_SkirtWhirl', 2, lambda i: room(lay((silk(.6, soft([(0, 24), (.12, 30), (.6, 4)], .6)), 0, 1), (thud(78, 'leather', 14, 14), 0, .7), (nrm(strew('ice', .5, 110, 14, 1.0, .12)), .02, .35)), .18, .9), level=-12.5, air=.82, r=.05)
