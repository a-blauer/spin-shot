# the jewelry pictures into two sheets and where each one is: jewel_sheets.py -> public/ui/jewels.webp (icons), public/ui/jewels_top.webp (as they lie on the hands), src/jewel_pics.json
import json, os, sys
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); U = H + '/../../public/ui/'; A = json.load(open(H + '/jewels.json')); S, COLS = 208, 8; rows = -(-len(A) // COLS); O = {'cols': COLS, 'rows': rows, 'pic': {}, 'top': {}}
im = Image.new('RGBA', (COLS * S, rows * S))
for k, j in enumerate(A):
    i = Image.open(f"{H}/parts/jw/{j['id']}.png").convert('RGBA'); i = i.crop(i.getbbox()); q = max(i.size); p = Image.new('RGBA', (q, q)); p.paste(i, ((q - i.size[0]) // 2, (q - i.size[1]) // 2)); i = p.resize((S - 10, S - 10), Image.LANCZOS); im.paste(i, (k % COLS * S + 5, k // COLS * S + 5)); O['pic'][j['id']] = k
im.save(U + 'jewels.webp', quality=86, method=6)
if os.path.isdir(H + '/parts/jt'):
    h = 180; one = [j['id'] for j in A if j['k'] != 'neck' and j['f'] == 1]; big = [j['id'] for j in A if j['f'] > 1]; W = 7 * h; r1 = -(-len(one) // 7); r2 = -(-len(big) // 3); T = Image.new('RGBA', (W, (r1 + r2) * h))
    for k, n in enumerate(one): i = Image.open(f'{H}/parts/jt/{n}.png').convert('RGBA'); w, g = i.size; i = i.crop(((w - g) // 2, 0, (w + g) // 2, g)).resize((h, h), Image.LANCZOS); x, y = k % 7 * h, k // 7 * h; T.paste(i, (x, y)); O['top'][n] = [x, y, h]
    for k, n in enumerate(big): i = Image.open(f'{H}/parts/jt/{n}.png').convert('RGBA').resize((405, h), Image.LANCZOS); x, y = k % 3 * 405, (r1 + k // 3) * h; T.paste(i, (x, y)); O['top'][n] = [x, y, 405]
    O['tw'], O['th'], O['h'] = T.size[0], T.size[1], h; T.save(U + 'jewels_top.webp', quality=86, method=6)
O['at'] = json.load(open(H + '/jhands.json')); json.dump(O, open(H + '/../../src/jewel_pics.json', 'w'), separators=(',', ':')); print({f: os.path.getsize(U + f) // 1024 for f in ('jewels.webp', 'jewels_top.webp', 'jewels_3d.json') if os.path.exists(U + f)})
