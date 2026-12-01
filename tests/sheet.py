import sys, os
from PIL import Image
tag = sys.argv[1]
for i in sys.argv[2].split(','):
    o2 = Image.new('RGB', (8 * 300, 2 * 300))
    for k in range(8):
        f = f'out/anim/{tag}_{i}_{k}_side.png'
        if os.path.exists(f): o2.paste(Image.open(f).resize((300, 300)), (k * 300, 0))
    c = 0
    for k in range(8, 12):
        for v in ('side', 'front'):
            f = f'out/anim/{tag}_{i}_{k}_{v}.png'
            if os.path.exists(f): o2.paste(Image.open(f).resize((300, 300)), (c * 300, 300))
            c += 1
    o2.save(f'/tmp/anim_{tag}_{i}.jpg', quality=80)
