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

# (NOTES 388) XP balls: a glass marble with a star alight inside. Three of them, each plainly better than the last: green;
# a bigger blue one in a brass ring; and a gold one, crowned, with laurel leaves round it and rays behind.
def marble(cx, cy, r, deep, mid, glow, stars='#fff6c8', sr=0.5, rot=-90):
  a, b, c = uid(), uid(), uid(); k = lambda v: f'{v:.1f}'
  s = f'<radialGradient id="{a}" cx=".5" cy=".56" r=".62"><stop offset="0" stop-color="{glow}"/><stop offset=".42" stop-color="{mid}"/><stop offset="1" stop-color="{deep}"/></radialGradient><clipPath id="{c}"><circle cx="{cx}" cy="{cy}" r="{r}"/></clipPath>'
  s += f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="url(#{a})"/><g clip-path="url(#{c})">'
  for t, o in ((0, .5), (120, .42), (240, .46)):   # three ribbons of colour turning in the glass
    s += f'<path d="M{k(cx)},{k(cy - r * 1.05)} C{k(cx + r * .95)},{k(cy - r * .55)} {k(cx + r * .2)},{k(cy - r * .1)} {k(cx + r * .1)},{k(cy)} C{k(cx + r * .5)},{k(cy - r * .1)} {k(cx + r * 1.3)},{k(cy - r * .5)} {k(cx)},{k(cy - r * 1.05)}Z" fill="{light(glow, .3)}" opacity="{o}" transform="rotate({t + 18} {cx} {cy})"/>'
  s += f'<path d="{circ(cx, cy, r * 1.0)} {circ(cx - r * .16, cy - r * .18, r * .98)}" fill-rule="evenodd" fill="{dark(deep, .35)}" opacity=".55"/></g>'
  s += f'<circle cx="{cx}" cy="{cy + r * .06}" r="{r * sr * 1.25}" fill="{light(glow, .55)}" opacity=".45"/>' + shape(star(cx, cy + r * .06, 5, r * sr, r * sr * .46, rot), stars, sw=max(4, r * .055), k=r * .05)
  s += f'<path d="M{k(cx - r * .72)},{k(cy - r * .2)} C{k(cx - r * .66)},{k(cy - r * .62)} {k(cx - r * .3)},{k(cy - r * .82)} {k(cx + r * .02)},{k(cy - r * .8)} C{k(cx - r * .3)},{k(cy - r * .66)} {k(cx - r * .52)},{k(cy - r * .46)} {k(cx - r * .72)},{k(cy - r * .2)}Z" fill="#fff" opacity=".88"/><circle cx="{k(cx + r * .26)}" cy="{k(cy - r * .72)}" r="{k(r * .07)}" fill="#fff" opacity=".85"/>'
  s += f'<path d="M{k(cx + r * .3)},{k(cy + r * .82)} A{k(r * .88)},{k(r * .88)} 0 0 0 {k(cx + r * .82)},{k(cy + r * .3)}" fill="none" stroke="{light(glow, .5)}" stroke-width="{k(r * .09)}" stroke-linecap="round" opacity=".8"/>'
  return s + f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="none" stroke="{INK}" stroke-width="8"/>'
def spark(x, y, s, col='#fff6c8'): return shape(star(x, y, 4, s, s * .3), col, sw=4.5, shade=False)
def xp1(): return marble(128, 132, 84, '#2f7a2a', '#7fcf3c', '#e2ff8a') + spark(214, 52, 17) + spark(38, 206, 12)
def xp2():
  ring = lambda half: f'<g transform="rotate(-20 128 130)"><clipPath id="r{half}"><rect x="0" y="{130 if half else 40}" width="256" height="90"/></clipPath><g clip-path="url(#r{half})">' + f'<ellipse cx="128" cy="130" rx="116" ry="33" fill="none" stroke="{INK}" stroke-width="25"/><ellipse cx="128" cy="130" rx="116" ry="33" fill="none" stroke="#d9a441" stroke-width="13"/><ellipse cx="128" cy="127.500" rx="116" ry="33" fill="none" stroke="#ffe7a0" stroke-width="4"/></g></g>'
  return ring(0) + marble(128, 128, 88, '#1c4fa0', '#3f9fe8', '#b8f4ff', sr=.52) + ring(1) + spark(220, 46, 19) + spark(34, 44, 13) + spark(208, 222, 12)
def xp3():
  s = '<radialGradient id="xr" cx=".5" cy=".5" r=".5"><stop offset=".45" stop-color="#fff0a0" stop-opacity=".95"/><stop offset="1" stop-color="#ffb52a" stop-opacity="0"/></radialGradient>' + f'<path d="{star(128, 136, 14, 126, 78, -90)}" fill="url(#xr)"/>'
  for sd in (-1, 1):   # laurel up both sides
    for i in range(5):
      t = math.radians(100 - i * 33); x, y = 128 + sd * 98 * math.cos(t - .12), 140 + 92 * math.sin(t - .12); an = math.degrees(t) - 90 - 18
      s += g(shape('M0,0 C10,-14 34,-15 48,0 C34,14 10,13 0,0Z', '#6aa844' if i % 2 else '#86c04a', sw=6, k=4), f'translate({x:.1f} {y:.1f}) scale({sd} 1) rotate({-(90 - math.degrees(t)) + 8:.1f}) translate(-22 0)')
  s += marble(128, 140, 78, '#a8480c', '#ffb01e', '#fff3a0', stars='#ffffff', sr=.56)
  s += shape(poly([(84, 74), (76, 26), (104, 50), (128, 14), (152, 50), (180, 26), (172, 74)]), '#e8b43c', sw=7, k=5) + shape(rrect(82, 66, 92, 17, 7), '#f6d25a', sw=6, k=3) + ''.join(shape(circ(x, y, r), c, sw=5, k=3) for x, y, r, c in ((128, 48, 8, '#c8392e'), (76, 25, 7, '#8fd8f0'), (180, 25, 7, '#8fd8f0'), (128, 13, 8, '#fff6c8')))
  return s + spark(222, 66, 18, '#ffffff') + spark(30, 78, 14, '#ffffff') + spark(222, 226, 12, '#ffffff')
I['xp1'] = xp1; I['xp2'] = xp2; I['xp3'] = xp3
