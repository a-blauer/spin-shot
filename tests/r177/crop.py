# crop a filmstrip to its reload rows (or rows a..b): python3 crop.py name [a b]
import sys
from PIL import Image
n = sys.argv[1]; a = int(sys.argv[2]) if len(sys.argv) > 2 else 2; b = int(sys.argv[3]) if len(sys.argv) > 3 else 5
im = Image.open(f'out/f_{n}.jpg'); im.crop((0, a * 400, 2800, min(im.height, b * 400))).save(f'out/c_{n}.jpg', quality=88)
