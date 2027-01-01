"""(NOTES 605) full/map3.png into public/ui/scene/map3.webp, and its pins (map3.json, those of the levels there are) into src/map_pins.json.   map3web.py 36[,37 ...]"""
import json, os, sys
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); C = (28, 14, 1892, 1080); im = Image.open(H + '/full/map3.png').convert('RGB'); assert im.size == (1920, 1080), im.size
o = H + '/../../public/ui/scene/map3.webp'; im.crop(C).save(o, quality=88, method=6); q = H + '/../../src/map_pins.json'; P = json.load(open(q)); M = json.load(open(H + '/map3.json')); N = sys.argv[1].split(',')
P.update({k: [round((v[0] * 19.2 - C[0]) / (C[2] - C[0]) * 100, 2), round((v[1] * 10.8 - C[1]) / (C[3] - C[1]) * 100, 2)] for k, v in M.items() if k in N}); P['r7'] = [50, 8.8]; json.dump(P, open(q, 'w')); print(os.path.getsize(o) // 1024, 'KB', {k: P[k] for k in N})
