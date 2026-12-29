# twoviews.py KEY N OUT.jpg : the same N places of a level (four ways each) in two builds (env A, B); the views that differ most, one above the other
import sys, os, subprocess, re
import numpy as np
from PIL import Image
KEY, N, OUT = sys.argv[1], sys.argv[2], sys.argv[3]; TW, TH = int(os.environ.get('W', 640)), int(os.environ.get('H', 360)); TOP = int(os.environ.get('TOP', 3))
def run(d, o):
    e = dict(os.environ, DIST=d, COLS='4', ROWS='99', W=str(TW), H=str(TH)); subprocess.run(['timeout', '598', '/home/claude/hv', 'timeout', '560', 'python3', '/tmp/w33/rev.py', KEY, o, N, 'walk'], env=e, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); return Image.open(f'{o}/{KEY}_walk0.jpg').convert('RGB')
a = run(os.environ.get('A', '/tmp/w33/distL'), '/tmp/w33/tv_a'); b = run(os.environ.get('B', '/tmp/w33/dist'), '/tmp/w33/tv_b'); D = []
for y in range(0, a.height, TH):
    for x in range(0, a.width, TW):
        box = (x, y, x + TW, y + TH); p, q = [np.asarray(i.crop(box).resize((TW // 4, TH // 4))).astype(float) for i in (a, b)]; d = np.abs(p - q).max(2); D.append(((d > 22).mean(), box))
D.sort(reverse=True); S = Image.new('RGB', (TW * TOP, TH * 2 + 6))
for i, (v, box) in enumerate(D[:TOP]): S.paste(a.crop(box), (i * TW, 0)); S.paste(b.crop(box), (i * TW, TH + 6))
S.save(OUT, quality=88); print(KEY, [round(v, 3) for v, _ in D[:6]])
