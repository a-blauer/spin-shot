"""Once: how loud every sound of the old set played in the mix (its file's loudest tenth of a second plus its trim), so that what replaces it sits in the same place. → levels.json"""
import re, json, os, glob, numpy as np
from kit import kwin, warp
from look import load
W = '/home/claude/dmh-web'; js = open(W + '/src/audio_trim.js').read(); T = {a: float(b) for a, b in re.findall(r'(S_\w+): ([\d.]+)[,}]', js.split('VAR =')[0])}
L = {}
for f in glob.glob(W + '/public/audio/S_*.mp3') + glob.glob(W + '/tools/sfx/out/S_*.mp3'):
    n = os.path.basename(f)[:-4]
    if re.search(r'_\d$', n) or n in L: continue
    L[n] = round(kwin(load(f)) + 20 * np.log10(T.get(n, 1)), 2)
g = open(W + '/src/gunsound.js').read(); rec = g[g.index('const REC = {'):g.index('const startOf')]
for a, b, code, takes, pitch, gain, ch, lp, dbl, body in re.findall(r"""^  (?:'([^']+)'|"([^"]+)"):?\s*:?\s*\['(\w)', (\d), ([\d.]+), ([\d.]+), (\d), (\d+), ([\d.]+), ([\d.]+)\]""", rec, re.M):
    n = a or b; x = warp(load(f'{W}/public/audio/guns/G_{code}0.mp3'), float(pitch)); L['G_' + re.sub(r'[^A-Za-z]', '', n)] = round(kwin(x) + 20 * np.log10(float(gain)) + 1.2 * float(body), 2)
json.dump(L, open('levels.json', 'w'), indent=0, sort_keys=True); print(len(L), 'levels', {k: v for k, v in L.items() if k.startswith('G_')})
