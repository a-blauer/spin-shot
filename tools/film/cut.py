"""The shots put together (cut.json): cut.py link SHOTDIR OUTDIR [STEP]    links every picture of the film, in order, to OUTDIR/00000.jpg ...
cut.py sheet OUTDIR SHEET.jpg [PER_BAR]    the whole film on one sheet, a bar to a row
cut.py list                                  which shot is on from when to when, in seconds and pictures"""
import json, os, sys, glob
HERE = os.path.dirname(os.path.abspath(__file__)); C = json.load(open(HERE + '/cut.json')); BEAT = 60 / C['bpm']; FPS = C['fps']; N = round(C['bars'] * 4 * BEAT * FPS)
at, L = 0, []
for name, beats in C['cut']: L.append((name, round(at * BEAT * FPS), round((at + beats) * BEAT * FPS), at)); at += beats
assert at == C['bars'] * 4, at
def where(n):
    for name, a, b, _ in L:
        if a <= n < b: return name, n - a
    return L[-1][0], n - L[-1][1]
if sys.argv[1] == 'list':
    for name, a, b, q in L: print(f'{name:5} bar {int(q // 4) + 1:2} beat {q % 4 + 1:g}  {a / FPS:6.3f} - {b / FPS:6.3f} s  pictures {a} - {b - 1} ({b - a})')
    print('all', N, 'pictures', round(N / FPS, 3), 's')
elif sys.argv[1] == 'link':
    D, O = sys.argv[2], sys.argv[3]; ST = int(sys.argv[4]) if len(sys.argv) > 4 else 1; os.makedirs(O, exist_ok=True); [os.remove(f) for f in glob.glob(O + '/*.jpg')]; miss = {}; k = 0
    for n in range(0, N, ST):
        s, i = where(n); f = f'{D}/{s}/{i // ST * ST:05d}.jpg'
        while not os.path.exists(f) and i > 0: i -= 1; f = f'{D}/{s}/{i:05d}.jpg'; miss[s] = miss.get(s, 0) + 1
        if os.path.exists(f): os.symlink(os.path.abspath(f), f'{O}/{k:05d}.jpg')
        else: miss[s] = 9999
        k += 1
    print(k, 'pictures', 'missing: ' + str(miss) if miss else 'none missing')
else:
    from PIL import Image
    O, S = sys.argv[2], sys.argv[3]; P = int(sys.argv[4]) if len(sys.argv) > 4 else 12; F = sorted(glob.glob(O + '/*.jpg')); W = 1920 // P; im0 = Image.open(F[0]); H = round(W * im0.height / im0.width); R = C['bars']; sh = Image.new('RGB', (W * P, H * R))
    for r in range(R):
        for c in range(P): f = F[min(len(F) - 1, int((r + c / P) / R * len(F)))]; sh.paste(Image.open(f).convert('RGB').resize((W, H), Image.LANCZOS), (c * W, r * H))
    sh.save(S, quality=86); print(S, sh.size)
