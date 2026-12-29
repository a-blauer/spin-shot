"""(NOTES 549) Make a few sounds of one script anew, and put them into the pack they lie in, without the others being made again.
   python3 only.py sounds_t heart PinHit PinDraw ...   (the script; the pack; the sounds, without S_). Levels (audio_trim.js) are set from the script's own table LV."""
import sys, re, os, json, subprocess
import numpy as np
scr, pack, names = sys.argv[1], sys.argv[2], ['S_' + n for n in sys.argv[3:]]; H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H)
import core
_o = core.out; made = []
def out(n, x, **k):
    if re.sub(r'_\d$', '', n) in names: made.append(n); return _o(n, x, **k)
core.out = out; src = open(f'{H}/{scr}.py').read(); body, tail = src.split("    # ---- how much of each is cut off", 1)
import parts; parts.out = out
G = {'__name__': '__main__', '__file__': f'{H}/{scr}.py'}; exec(compile(body, scr, 'exec'), G); print('made', made)
ref = json.load(open(H + '/reference_levels.json')); S = ref['S_Slam']; LV = eval(re.search(r'LV = (dict\(.*?\))\n', tail, re.S).group(1), {'ref': ref, 'S': S, 'dict': dict}); J = H + '/../../src/audio_trim.js'; js = open(J).read()
for n in names:
    raw = subprocess.run(['ffmpeg', '-v', 'quiet', '-i', os.path.join(core.OUT, n + '.mp3'), '-f', 'f32le', '-ac', '1', '-ar', str(core.SR), '-'], capture_output=True).stdout; v = round(10 ** ((LV[n] - core.kwin(np.frombuffer(raw, np.float32).astype(float))) / 20), 2); js, c = re.subn(r'\b' + n + r': [\d.]+(?=[,}])', f'{n}: {v}', js, count=1); print(n, v, c)
    if not c: js = js.replace('export const TRIM = {', f'export const TRIM = {{{n}: {v}, ', 1)   # one that is new (NOTES 553), and how many takes there are of it
    k = len([m for m in made if re.sub(r'_\d$', '', m) == n])
    if k > 1 and re.search(r'VAR = \{[^}]*\b' + n + r':', js) is None: js = js.replace('export const VAR = {', f'export const VAR = {{{n}: {k}, ', 1)
open(J, 'w').write(js)
P = json.load(open(H + '/../../src/audio_packs.json')); i = P['files'].index('pk_' + pack); f = H + '/../../public/audio/pk_' + pack + '.mp3'; old = open(f, 'rb').read(); PACKS = eval(re.search(r'PACKS = (\{.*?\n\})', open(H + '/pack.py').read(), re.S).group(1)); b = b''; keep = {k: v for k, v in P['at'].items() if v[0] != i}
for n in ['S_' + q for q in PACKS[pack].split()]:
    if n in made: d = open(os.path.join(core.OUT, n + '.mp3'), 'rb').read()
    else: _, o, l = P['at'][n]; d = old[o:o + l]
    keep[n] = [i, len(b), len(d)]; b += d
open(f, 'wb').write(b); P['at'] = keep; json.dump(P, open(H + '/../../src/audio_packs.json', 'w'), separators=(',', ':')); print(os.path.basename(f), len(old), '->', len(b))
