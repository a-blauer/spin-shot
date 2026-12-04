# The Jeweler's materials, the rings and amulets made from them, and the Lectern's two items, drawn by hand in SVG with
# kit.py (NOTES 269), replacing tools/blender/jewel_icons.py's renders. Reads src/jewels.js for each material's shape and
# colour and each piece's metal and stone, so a new material or piece only needs a render.
import re, os, math
from kit import *
P = PAL
SRC = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../src/jewels.js')).read()
MATS = {m.group(1): {'shape': m.group(2), 'hex': m.group(3)} for m in re.finditer(r"id: '(\w+)', name: '[^']+', level: '\w+', shape: '(\w+)', hex: '(#\w+)'", SRC)}
PIECES = {m.group(1): {'kind': m.group(2), 'metal': m.group(3), 'gem': m.group(4)} for m in re.finditer(r"P\('(\w+)', '(ring|amulet)', '[^']+', '\w*', '(?:[^'\\]|\\.)*', \{[^}]*\}, \d+, '(\w+)', '(\w+)'", SRC)}
CHEAP = ('r_twig', 'r_acorn', 'r_pebble', 'r_tin', 'r_thimble', 'r_button')
METAL = {'copper': '#d0784a', 'brass': '#d9a441', 'steel': '#a7aaa4', 'silver': '#d8dde4', 'gold': '#e8b43c'}
def norm(h): h = h.lstrip('#'); return '#' + (''.join(c * 2 for c in h) if len(h) == 3 else h[:6])
def sparkle(x, y, r): return shape(star(x, y, 4, r, r * 0.3), '#fff8e6', sw=4, shade=False)

def gem(cx, cy, r, h, sw=7):   # a cut stone seen from the front: an octagon, a lighter table, facet lines
  o = [(cx + r * math.cos(math.radians(22.5 + 45 * i)), cy + r * math.sin(math.radians(22.5 + 45 * i))) for i in range(8)]
  t = [(cx + r * 0.5 * math.cos(math.radians(22.5 + 45 * i)), cy - r * 0.08 + r * 0.5 * math.sin(math.radians(22.5 + 45 * i))) for i in range(8)]
  out = shape(poly(o), h, sw=sw, k=r * 0.12) + shape(poly(t), light(h, 0.35), sw=max(3, sw - 3), shade=False)
  for a, b in zip(o, t): out += line([a, b], dark(h, 0.3), 2.5, sw=0)
  return out
def S_gem(h): return gem(128, 132, 92, h) + sparkle(204, 52, 16) + sparkle(46, 210, 10)
def S_crystal(h):
  out = shape(ell(128, 222, 82, 18), P['stone'])
  for (x, w, hh, a) in ((84, 34, 110, -18), (172, 34, 120, 16), (128, 44, 176, 0)):
    out += g(shape(poly([(-w / 2, 0), (w / 2, 0), (w / 2, -hh + w * 0.8), (0, -hh), (-w / 2, -hh + w * 0.8)]), h, k=6) + line([(0, -hh + 6), (0, -8)], light(h, 0.45), 4, sw=0), f'translate({x} 222) rotate({a})')
  return out
def S_nugget(h):   # a lumpy nugget: knobs of metal run together
  out = ''
  for (x, y, r) in ((92, 150, 52), (160, 160, 48), (128, 104, 50), (176, 104, 32), (70, 104, 30)): out += shape(spoly([(x + r * math.cos(t) * (1 + 0.12 * math.sin(3 * t + x)), y + r * math.sin(t) * (1 + 0.12 * math.cos(2 * t + y))) for t in [6.283 * i / 14 for i in range(14)]], 2), h, k=8)
  return out + shape(ell(118, 92, 14, 9), light(h, 0.65), sw=0, shade=False) + shape(ell(150, 170, 8, 5), dark(h, 0.3), sw=0, shade=False) + sparkle(214, 60, 12)
def S_pearl(h): return ''.join(shape(circ(x, y, r), h, k=r * 0.14) + shape(ell(x - r * 0.35, y - r * 0.35, r * 0.22, r * 0.16), '#ffffff', sw=0, shade=False) for (x, y, r) in ((176, 176, 42), (78, 184, 32), (122, 118, 70)))
def S_ingot(h): return shape('M28,170 L84,90 L228,90 L228,150 L172,214 L28,214 Z', dark(h, 0.15), k=6) + shape('M28,170 L84,90 L228,90 L172,170 Z', light(h, 0.25), sw=6) + line([(172, 170), (172, 214)], INK, 5, sw=0)

def ring(p, cheap=False):
  m, gh = METAL[p['metal']], norm(MATS[p['gem']]['hex']); r, w = 72, (16 if cheap else 26)
  out = curve(f'M{128 - r},150 a{r},{r - 8} 0 1,0 {2 * r},0 a{r},{r - 8} 0 1,0 {-2 * r},0', m, w, sw=8) + curve(f'M{128 - r + 10},{140} a{r - 10},{r - 18} 0 0,1 {2 * r - 20},0', light(m, 0.5), 5, sw=0)
  if cheap: return out + shape(rrect(110, 60, 36, 26, 8), m, sw=6) + shape(circ(128, 62, 15), gh, sw=5)
  return out + shape(poly([(96, 84), (160, 84), (150, 60), (106, 60)]), m, sw=6) + gem(128, 52, 34, gh, 6) + sparkle(196, 40, 13)
def amulet(p):
  m, gh = METAL[p['metal']], norm(MATS[p['gem']]['hex'])
  out = curve('M56,30 Q58,120 116,140', m, 7, sw=5) + curve('M200,30 Q198,120 140,140', m, 7, sw=5)
  return out + shape(circ(128, 172, 62), m, k=8) + shape(circ(128, 172, 48), dark(m, 0.25), sw=5, shade=False) + gem(128, 172, 40, gh, 6) + shape(circ(128, 112, 12), m, sw=5) + sparkle(204, 214, 12)
def binding():   # a Myconid Binding: a knot of pale cord with little mushroom caps on it
  cord = '#ece0c2'; out = ''
  for a in (0, 120, 240):
    cx, cy = 128 + 34 * math.cos(math.radians(a - 90)), 128 + 34 * math.sin(math.radians(a - 90))
    out += curve(f'M{cx - 52},{cy} a52,52 0 1,0 104,0 a52,52 0 1,0 -104,0', cord, 14, sw=7)
  for (x, y, c) in ((206, 70, '#c86a3a'), (52, 92, '#d8a24a'), (150, 222, '#c86a3a')):
    out += shape(rrect(x - 5, y, 10, 20, 4), P['cream'], sw=4) + shape(f'M{x - 22},{y + 4} Q{x},{y - 26} {x + 22},{y + 4} Z', c, sw=5)
  return out + shape(circ(128, 128, 14), P['myco'], sw=5)
def shard():   # a Psiloshard: violet crystal shards from a rock, glowing a little inside
  h = '#9a7aff'; out = shape(ell(128, 222, 86, 20), '#4a4048')
  for (x, w, hh, a) in ((80, 36, 120, -22), (180, 30, 100, 20), (128, 52, 196, 4)):
    out += g(shape(poly([(-w / 2, 0), (w / 2, 0), (w / 2, -hh + w * 0.8), (0, -hh), (-w / 2, -hh + w * 0.8)]), h, k=6) + line([(0, -hh + 8), (0, -12)], light(h, 0.6), 5, sw=0), f'translate({x} 222) rotate({a})')
  return out + sparkle(214, 50, 15) + sparkle(46, 70, 11)

I = {}
for k, v in MATS.items(): I[k] = (lambda v=v: globals()['S_' + v['shape']](norm(v['hex'])))
for k, p in PIECES.items(): I[k] = (lambda p=p, k=k: ring(p, k in CHEAP) if p['kind'] == 'ring' else amulet(p))
I['binding'] = binding; I['shard'] = shard
