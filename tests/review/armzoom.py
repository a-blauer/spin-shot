# armzoom.py DIST OUT.jpg KEY T "GUN" : the engineer's arms large, out of the picture you see (left and right third). env JS ENEMY W H PRE
import subprocess, sys, os
from PIL import Image
D, OUT, KEY, T = sys.argv[1:5]; W, H = int(os.environ.get('W', 2540)), int(os.environ.get('H', 1058)); e = dict(os.environ, CW=str(W), COLS='1', GUN=sys.argv[5] if len(sys.argv) > 5 else 'Lawman')
subprocess.run(['python3', '/tmp/w33/gear.py', D, '/tmp/w33/_az.jpg', KEY, T, str(W), str(H)], env=e, stderr=subprocess.DEVNULL, stdout=subprocess.DEVNULL)
im = Image.open('/tmp/w33/_az.jpg'); w = W * 34 // 100; n = im.height // (H + 4); R = Image.new('RGB', (2 * w + 6, n * (int(H * 0.8) + 4)))
for i in range(n):
    y = i * (H + 4); R.paste(im.crop((0, y, w, y + int(H * 0.8))), (0, i * (int(H * 0.8) + 4))); R.paste(im.crop((W - w, y, W, y + int(H * 0.8))), (w + 6, i * (int(H * 0.8) + 4)))
R.save(OUT, quality=88); print(R.size)
