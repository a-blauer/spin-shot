# strip.py OUT.jpg COLS W SHOT:i,j,k ... : pictures of finished shots side by side
import sys
from PIL import Image, ImageDraw
out, cols, w = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]); L = []
for a in sys.argv[4:]:
    s, q = a.split(':'); 
    for i in q.split(','): im = Image.open(f'/tmp/film/f/{s}/{int(i):05d}.jpg').convert('RGB'); im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS); ImageDraw.Draw(im).text((8, 6), f'{s} {i}', fill=(255, 255, 0)); L.append(im)
h = L[0].height; R = (len(L) + cols - 1) // cols; S = Image.new('RGB', (cols * w, R * h)); [S.paste(im, ((i % cols) * w, (i // cols) * h)) for i, im in enumerate(L)]; S.save(out, quality=88); print(S.size)
