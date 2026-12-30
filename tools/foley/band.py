"""Hear the score without the browser: tunes.json played with the band's notes, as score.js does.   band.py MODE SECONDS OUT.wav"""
import sys, json, re
from kit import *; from look import load, sheet
G = dict(tine=.34, lute=.40, low=.60, mid=.34, slap=.30, spoon=.17, shake=.13, jingle=.10, harp=.20, pipe=.20, horn=.42)
HAVE = dict(tine=(5, 8, 10, 12, 15, 18), lute=(0, 3, 5, 8, 10, 13), pipe=(10, 13, 15)); T = json.load(open('/home/claude/dmh-web/src/tunes.json'))
def play(mode, secs):
    js = open('/home/claude/dmh-web/src/audio_trim.js').read(); tr = {a: float(b) for a, b in re.findall(r'(M_\w+): ([\d.]+)[,}]', js.split('VAR =')[0])}; V = {a: int(b) for a, b in re.findall(r'(M_\w+): (\d+)[,}]', js.split('VAR =')[1].split('LOOPS')[0])}
    M = T[mode]; o = np.zeros((n_(secs + 3), 2)); t = .1; bars = [b for s in M['form'] for b in M['sec'][s]]; i = 0; C = {}
    def st(n):
        if n not in C: raw = subprocess.run(['ffmpeg', '-v', 'quiet', '-i', f'{HERE}/out/{n}.mp3', '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True).stdout; C[n] = np.frombuffer(raw, np.float32).reshape(-1, 2).astype(float)
        return C[n]
    while t < secs:
        for inst, line in bars[i % len(bars)].items():
            for q in line.split():
                s, _, a = q.partition(':'); v = 1.0; r = 1.0
                if inst in HAVE: k = int(a); h = min(HAVE[inst], key=lambda z: abs(z - k)); n = f'M_{inst.capitalize()}{h}'; r = deg(k) / deg(h)
                elif inst == 'horn': n = 'M_Horn' + ('_1' if a == '1' else '')
                else: n = f'M_{inst.capitalize()}'; v = float(a) if a else 1.0
                if inst != 'horn': z = int(R.integers(V.get(n, 1))); n += f'_{z}' if z else ''
                x = st(n); x = warp_(x, r) if abs(r - 1) > .001 else x; j = int((t + int(s) * M['sd'] + u(-.006, .006)) * SR); e = min(len(o), j + len(x)); o[j:e] += x[:e - j] * G[inst] * v * u(.85, 1) * tr.get(n, 1)
        t += M['steps'] * M['sd']; i += 1
    d = st('M_Drone')[n_(.5):-n_(.5)]; o += np.resize(d, (len(o), 2))[:len(o)] * M['drone'] * tr['M_Drone']; return o * M['vol']
def warp_(x, r): m = int(len(x) / r); q = np.arange(m) * r; return np.stack([np.interp(q, np.arange(len(x)), x[:, c]) for c in range(2)], 1)
if __name__ == '__main__':
    I = []
    for m in sys.argv[1].split(','): o = play(m, float(sys.argv[2])); print(m, 'peak', round(float(np.abs(o).max()), 2), 'loudest tenth', round(kwin(o), 1), 'mean', round(10 * np.log10(np.mean(o ** 2)), 1), shares(o)); I.append((m, o.mean(1))); import scipy.io.wavfile as wf; wf.write(sys.argv[3].replace('.wav', f'_{m}.wav'), SR, (np.clip(o, -1, 1) * 32000).astype(np.int16))
    sheet(I, sys.argv[3].replace('.wav', '.png'), 1, None, 18, 2.6)
