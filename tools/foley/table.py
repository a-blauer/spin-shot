"""How loud every sound is where it is heard: its own loudness (loudest 100 ms), how loud it is asked for, how far away it is.   table.py [group...]   (from the recorded sessions, /tmp/snd/ses)"""
import sys, json, re, glob, os, collections, numpy as np
from kit import *; from look import load
from groups import group
def trims():
    js = open('/home/claude/dmh-web/src/audio_trim.js').read(); T = {a: float(b) for a, b in re.findall(r'(\w+): ([\d.]+)[,}]', js[js.index('TRIM = {'):js.index('VAR =')])}; V = {a: int(b) for a, b in re.findall(r'(\w+): (\d+)[,}]', js[js.index('VAR = {'):js.index('LOOPS =')])}; return T, V
def own(cache='/tmp/snd/own.json'):
    T, V = trims(); C = json.load(open(cache)) if os.path.exists(cache) else {}; O = {}
    for n in [n for n in T if not re.search(r'_\d$', n)]:
        L = []
        for k in range(V.get(n, 1)):
            f = f'{n}_{k}' if k else n; p = f'{HERE}/out/{f}.mp3'
            if not os.path.exists(p): continue
            key = f + str(int(os.path.getmtime(p)))
            if key not in C: x = load(p); C[key] = [round(float(kwin(x)), 2), round(len(x) / SR, 2), [round(float(v), 3) for v in shares(x)]]
            L.append((C[key][0] + 20 * np.log10(T.get(f, 1)), C[key][1], C[key][2]))
        if L: O[n] = (float(np.mean([l[0] for l in L])), L[0][1], L[0][2])
    json.dump(C, open(cache, 'w')); return O
def dist(r): d = float(np.sqrt(sum(v * v for v in r))); g = 350 / (350 + 1.2 * (max(d, 350) - 350)); return 20 * np.log10(g)
def heard():
    H = collections.defaultdict(list)
    for f in glob.glob('/tmp/snd/ses/*.json'):
        for e in json.load(open(f))['ev']:
            if e[1] in 'pwg': H[(e[1], e[2])].append((e[3], dist(e[5]) if e[5] else 0, group(e)))
    return H
if __name__ == '__main__':
    O = own(); H = heard(); want = sys.argv[1:]; R = []; DRY = set(re.findall(r"'(S_\w+)'", open('/home/claude/dmh-web/src/audio.js').read().split('const DRY')[1].split(']);')[0]))
    for (k, n), L in H.items():
        f = 'G_' + re.sub(r'[^A-Za-z]', '', n) if k == 'g' else n
        if f not in O: continue
        v = np.array([l[0] for l in L]); d = np.array([l[1] for l in L]); e = O[f][0] + 20 * np.log10(np.maximum(v, .001)) + d + (0 if k == 'g' or n in DRY else -1.9); R.append((L[0][2] or '-', float(np.percentile(e, 80)), k, n, len(L), O[f][0], float(np.median(v)), float(np.median(d)), float(e.max()), O[f][1]))
    for g in sorted(set(r[0] for r in R)):
        if want and g not in want: continue
        print('==', g)
        for r in sorted([r for r in R if r[0] == g], key=lambda r: -r[1]): print(f'  {r[2]}:{r[3]:16s} n {r[4]:5d}  own {r[5]:6.1f}  vol {r[6]:4.2f}  far {r[7]:5.1f}  heard (80th) {r[1]:6.1f}  most {r[8]:6.1f}  {r[9]:.2f} s')
