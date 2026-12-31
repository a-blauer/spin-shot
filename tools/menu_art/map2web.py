"""(NOTES 569) full/map2.png into public/ui/scene/map2.webp, and its pins (map2.json) into src/map_pins.json beside the valley's.   map2web.py"""
import json, os
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); C = (28, 14, 1892, 1080); im = Image.open(H + '/full/map2.png').convert('RGB'); assert im.size == (1920, 1080), im.size
o = H + '/../../public/ui/scene/map2.webp'; im.crop(C).save(o, quality=88, method=6); q = H + '/../../src/map_pins.json'; P = json.load(open(q)); M = json.load(open(H + '/map2.json'))
P.update({k: [round((v[0] * 19.2 - C[0]) / (C[2] - C[0]) * 100, 2), round((v[1] * 10.8 - C[1]) / (C[3] - C[1]) * 100, 2)] for k, v in M.items()}); P['r5'] = [46, 47.5]; P['r6'] = [28.8, 8.8]; json.dump(P, open(q, 'w')); print(os.path.getsize(o) // 1024, 'KB', {k: P[k] for k in M})
