"""(NOTES 549) Render only a part of the map picture anew and paste it into public/ui/scene/map.webp, soft at its edges.
   part.py x0,y0,x1,y1 [feather]   in points of the 1920 x 1080 picture (webp.py CROP: the picture in the game is cut out of it). Pieces that are not at hand (ply/) are left out: have those of the part itself."""
import os, sys, json
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H); B = [int(v) for v in sys.argv[1].split(',')]; F = int(sys.argv[2]) if len(sys.argv) > 2 else 14; os.environ['PART'] = sys.argv[1]; os.makedirs(H + '/full', exist_ok=True); out = H + '/full/map_part.png'
if not os.environ.get('PASTE'):
    import kit
    _put = kit.put; kit.put = lambda n, *a, **k: _put(n, *a, **k) if os.path.exists(f'{H}/ply/{n}.ply') else print('not at hand:', n)
    keep = open(H + '/map.json').read(); sys.argv = [H + '/map.py', out]; exec(compile(open(H + '/map.py').read(), H + '/map.py', 'exec'), {'__name__': '__main__', '__file__': H + '/map.py'}); open(H + '/map.json', 'w').write(keep)
from PIL import Image, ImageDraw, ImageFilter
C = (28, 14, 1892, 1080); U = H + '/../../public/ui/scene/map.webp'; big = Image.open(U).convert('RGB'); n = Image.open(out).convert('RGB'); w, h = n.size; m = Image.new('L', (w, h), 0); ImageDraw.Draw(m).rectangle((F, F, w - F - 1, h - F - 1), fill=255); m = m.filter(ImageFilter.GaussianBlur(F / 2.2))
big.paste(n, (B[0] - C[0], B[1] - C[1]), m); big.save(os.environ.get('TO', U), quality=90, method=6); print(big.size, w, h, os.path.getsize(os.environ.get('TO', U)) // 1024, 'KB')
