# the rendered pictures into public/ui as webp: webp.py
import glob, os, json
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); U = H + '/../../public/ui/'; os.makedirs(U + 'gk', exist_ok=True); os.makedirs(U + 'scene', exist_ok=True)
CROP = (28, 14, 1892, 1080)   # the map's own frame
for f in glob.glob(H + '/parts/*.png'):
    n = os.path.basename(f)[:-4]; i = Image.open(f).convert('RGBA'); o = U + f'gk/{n}.webp'
    if n == 'jstand': i = i.crop((44, 53, 597, 679))
    if not os.path.exists(o) or os.path.getmtime(o) < os.path.getmtime(f): i.save(o, quality=88, method=6)
for f in glob.glob(H + '/full/*.png'):
    n = os.path.basename(f)[:-4]; o = U + f'scene/{n}.webp'
    if not os.path.exists(o) or os.path.getmtime(o) < os.path.getmtime(f): (Image.open(f).convert('RGB') if n not in ('map', 'map2') else Image.open(f).convert('RGB').crop(CROP)).save(o, quality=84 if n not in ('map', 'map2') else 88, method=6)
sh = Image.open(H + '/parts/shelf.png').convert('RGBA').resize((1800, 96)); row = Image.new('RGBA', (1800, 316)); row.paste(sh, (0, 214)); row.save(U + 'gk/shelf_row.webp', quality=86, method=6)   # a shelf every 158 px
t = H + '/full/table.png'
if os.path.exists(t): i = Image.open(t).convert('RGB'); w, h = i.size; i.crop((int(w * .16), int(h * .14), int(w * .84), int(h * .86))).save(U + 'gk/board.webp', quality=74, method=6)
if os.path.exists(H + '/map.json'):
    P = json.load(open(H + '/map.json')); P.update(json.load(open(H + '/map2.json')) if os.path.exists(H + '/map2.json') else {}); P = {k: [round((v[0] * 19.2 - CROP[0]) / (CROP[2] - CROP[0]) * 100, 2), round((v[1] * 10.8 - CROP[1]) / (CROP[3] - CROP[1]) * 100, 2)] for k, v in P.items()}; P['regions'] = [[P[str(r * 5 + 1)][0], round(P[str(r * 5 + 1)][1], 2)] for r in range(5)]; P['r5'] = [27, 4.5 + 46]; json.dump(P, open(H + '/../../src/map_pins.json', 'w'))
print(sum(os.path.getsize(f) for d in ('gk', 'scene') for f in glob.glob(U + d + '/*')) // 1024, 'KB')
