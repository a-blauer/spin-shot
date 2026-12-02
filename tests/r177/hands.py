# the hands on several guns, close: python3 r177/hands.py out_name "Gun:x,y,w" ...   (box as fractions of the view; default the lower right)
import sys, subprocess
from PIL import Image
out = sys.argv[1]; tiles = []
for a in sys.argv[2:]:
    nm, _, bx = a.partition(':'); marks = ['idle']
    if '@' in nm: nm, m = nm.split('@'); marks = m.split('+')
    r = subprocess.run(['python3', 'r177/zoom.py', nm] + marks + (['box=' + bx] if bx else []), capture_output=True, text=True)
    print(nm, r.stdout.strip()[-40:], r.stderr.strip()[-200:])
    tiles.append(Image.open('out/z.jpg').copy())
W = max(t.width for t in tiles); H = sum(t.height for t in tiles); g = Image.new('RGB', (W, H)); y = 0
for t in tiles: g.paste(t, (0, y)); y += t.height
g.save('out/' + out + '.jpg', quality=88)
