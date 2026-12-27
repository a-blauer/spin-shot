# ba.py OUT "KEY|x,y,yaw,pitch" ...: the same places before (live) and after, side by side
import subprocess, sys, os
from PIL import Image, ImageDraw, ImageFont
W, H = 760, 430; rows = []
by = {}
for a in sys.argv[2:]: k, q = a.split('|'); by.setdefault(k, []).append(q)
res = {}
for d, n in (('/tmp/w33/live', 'b'), ('/tmp/w33/dist', 'a')):
    for k, L in by.items():
        env = dict(os.environ, AT=';'.join(L), COLS='1', ROWS='50', DIST=d, W=str(W), H=str(H), GUN='0'); subprocess.run(['timeout', '598', '/home/claude/hv', 'timeout', '300', 'python3', '/tmp/w33/rev.py', k, f'/tmp/w33/ba_{n}', '1', 'walk'], env=env, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        im = Image.open(f'/tmp/w33/ba_{n}/{k}_walk0.jpg'); [res.__setitem__((n, k, q), im.crop((0, H * i, W, H * i + H))) for i, q in enumerate(L)]
f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 22) if os.path.exists('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf') else ImageFont.load_default()
S = Image.new('RGB', (W * 2 + 12, (H + 8) * sum(map(len, by.values()))), (24, 20, 16)); y = 0
for a in sys.argv[2:]:
    k, q = a.split('|')
    for n, x, t in (('b', 0, 'before'), ('a', W + 12, 'after')):
        i = res[(n, k, q)].copy(); d = ImageDraw.Draw(i); d.rectangle((0, 0, 130, 36), fill=(24, 20, 16)); d.text((12, 5), t, fill=(255, 236, 190), font=f); S.paste(i, (x, y))
    y += H + 8
S.save(sys.argv[1], quality=88); print(S.size)
