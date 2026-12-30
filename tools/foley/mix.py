"""What the bot's game sounded like: the events of listen.py mixed as the game mixes them.   mix.py events.json OUT.wav old|new [seconds from] [seconds]  → loudness, what is loud, a picture"""
import json, sys, re, os, numpy as np
from kit import *; from look import load, sheet
def mixdown(ev, which, t0=0, dur=30, seed_=3):
    r = np.random.default_rng(seed_); W = '/home/claude/dmh-web'
    if which == 'old': js = open('/tmp/w33/audio_trim_old.js').read(); f_ = lambda n: next((p for p in (f'/tmp/w33/oldaudio/{n}.mp3', f'/tmp/w33/oldsfx/out/{n}.mp3') if os.path.exists(p)), None)
    else: js = open(W + '/src/audio_trim.js').read(); f_ = lambda n: next((p for p in (f'{HERE}/out/{n}.mp3', f'/tmp/w33/oldsfx/out/{n}.mp3', f'/tmp/w33/oldaudio/{n}.mp3') if os.path.exists(p)), None)
    T = {a: float(b) for a, b in re.findall(r'(\w+): ([\d.]+)[,}]', js[js.index('TRIM = {'):js.index('VAR =')])}; V = {a: int(b) for a, b in re.findall(r'(\w+): (\d+)[,}]', js[js.index('VAR = {'):js.index('LOOPS =')])}
    rec = {}
    if which == 'old':
        g = open('/tmp/w33/gunsound_old.js').read(); g = g[g.index('const REC = {'):g.index('const startOf')]
        for a, b, code, takes, pitch, gain, ch, lpf, dbl, body in re.findall(r"""^  (?:'([^']+)'|"([^"]+)"):?\s*:?\s*\['(\w)', (\d), ([\d.]+), ([\d.]+), (\d), (\d+), ([\d.]+), ([\d.]+)\]""", g, re.M): rec[a or b] = (code, int(takes), float(pitch), float(gain))
    C = {}; n = n_(dur + 3); o = np.zeros((n, 2)); by = {}
    def get(p): C[p] = C[p] if p in C else load(p); return C[p]
    for t, kind, name, vol, pit, d, pan_ in ev:
        if t < t0 or t >= t0 + dur: continue
        if kind == 'g':
            if which == 'old':
                q = rec.get(name.replace('Legendary ', ''))
                if not q: continue
                x = get(f'/tmp/w33/oldaudio/guns/G_{q[0]}{r.integers(q[1])}.mp3'); g = q[3] * vol; rate = q[2]
            else: k = 'G_' + re.sub(r'[^A-Za-z]', '', name.replace('Legendary ', '')); i = r.integers(V.get(k, 1)); k = k + (f'_{i}' if i else ''); x = get(f_(k)); g = T[k] * vol; rate = 1
            nm = name
        else:
            i = r.integers(V.get(name, 1)); k = name + (f'_{i}' if i else ''); p = f_(k)
            if not p: continue
            x = get(p); g = T.get(k, T.get(name, 1)) * vol; rate = pit; nm = name
        if kind != 'p' and d: g *= 350 / (350 + 1.2 * max(0, d - 350)); g *= .8
        elif kind == 'w': g *= .8
        y = warp(x, rate) if abs(rate - 1) > .01 else x
        if d > 900: y = lp(y, max(2500, 16000 * .5 ** ((d - 900) / 1500)), 2)
        i = int((t - t0) * SR); j = min(n, i + len(y)); a = (np.clip(pan_, -1, 1) + 1) * np.pi / 4 if kind != 'p' else np.pi / 4; o[i:j, 0] += y[:j - i] * g * np.cos(a); o[i:j, 1] += y[:j - i] * g * np.sin(a); by.setdefault(nm, []).append(float(np.sum((y * g) ** 2)))
    return o, by
def lim(o): e = np.abs(o).max(1); w = n_(.004); e = np.maximum.reduce([np.roll(e, k) for k in range(-w, w, w // 4)]); g = np.minimum(1, .89 / (e * .7 + 1e-9)); g = signal.lfilter([.02], [1, -.98], g[::-1])[::-1]; g = np.minimum(g, np.minimum(1, .89 / (e * .7 + 1e-9))); return (o.T * g * .7).T, g
if __name__ == '__main__':
    E = json.load(open(sys.argv[1])); t0 = float(sys.argv[4]) if len(sys.argv) > 4 else E['ev'][0][0]; dur = float(sys.argv[5]) if len(sys.argv) > 5 else 30; I = []
    for w in sys.argv[3].split(','):
        o, by = mixdown(E['ev'], w, t0, dur); y, g = lim(o); m = y.mean(1); tot = sum(sum(v) for v in by.values()); k = signal.lfilter(*__import__('kit')._rb('hs', 1680, .707, 4.0), m); print(w, 'loudness', round(10 * np.log10(np.mean(k ** 2) + 1e-12), 1), 'dB; limiter at work', round(float(np.mean(g < .8)) * 100, 1), '% of the time; bands', shares(y)); print('   ', [(n, len(v), round(100 * sum(v) / tot, 1)) for n, v in sorted(by.items(), key=lambda q: -sum(q[1]))[:16]]); I.append((w, m[:n_(min(dur, 12))])); import scipy.io.wavfile as wf; wf.write(sys.argv[2].replace('.wav', f'_{w}.wav'), SR, (np.clip(y, -1, 1) * 32000).astype(np.int16))
    sheet(I, sys.argv[2].replace('.wav', '.png'), 1, None, 18, 3.4)
