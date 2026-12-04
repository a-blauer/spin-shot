# Hand-made 2D icon kit (NOTES 268). Every icon is SVG built from a few rules so the set reads as one hand:
#   - a thick dark-brown ink outline round every shape (never black), round joins
#   - flat paint with a cel shadow down the lower right and a light lip on the upper left, cut from the shape itself
#   - a wobble filter over the whole icon so the lines look drawn by hand, and a dry-brush grain in the paint
#   - the game's folk palette: brass, wood, cream, mushroom red, mycelium green, and each element's own colour
import math
INK = '#2b1a0e'
def hexrgb(c): c = c.lstrip('#'); return [int(c[i:i + 2], 16) for i in (0, 2, 4)]
def rgbhex(r): return '#' + ''.join(f'{max(0, min(255, int(round(v)))):02x}' for v in r)
def mix(c, d, t): a, b = hexrgb(c), hexrgb(d); return rgbhex([a[i] + (b[i] - a[i]) * t for i in range(3)])
def dark(c, t=0.32): return mix(c, '#2b1a2e', t)
def light(c, t=0.45): return mix(c, '#fff8e6', t)

PAL = dict(brass='#d9a441', wood='#8f5d34', cream='#f2e6c8', red='#c8392e', green='#6aa844', myco='#5fd0a0', steel='#a7aaa4', dsteel='#5c5a55',
           leather='#80502c', purple='#8a5cc0', ice='#8fd8f0', fire='#f08a24', yellow='#f6d25a', blood='#b0202c', bone='#efe2c4', gold='#e8b43c',
           copper='#c8703e', sky='#6ab8e8', pink='#f090c0', stone='#8f8a80', teal='#4fb8c8', orange='#f0a040')

_n = [0]
def uid(): _n[0] += 1; return f'u{_n[0]}'

def shape(d, fill, sw=7, shade=True, k=6, ink=INK, op=1):
  """A filled shape: paint, cel shadow lower right, light lip upper left, ink outline."""
  if not shade:
    return f'<path d="{d}" fill="{fill}" stroke="{ink}" stroke-width="{sw}" stroke-linejoin="round" stroke-linecap="round" opacity="{op}"/>'
  c, m = uid(), uid()
  return (f'<clipPath id="{c}"><path d="{d}"/></clipPath><mask id="{m}" maskUnits="userSpaceOnUse" x="-50" y="-50" width="400" height="400"><rect x="-50" y="-50" width="400" height="400" fill="#fff"/><path d="{d}" fill="#000" transform="translate({-k} {-k})"/></mask>'
          f'<g clip-path="url(#{c})" opacity="{op}"><rect x="-50" y="-50" width="400" height="400" fill="{light(fill)}"/><path d="{d}" fill="{fill}" transform="translate({k * 0.6} {k * 0.6})"/>'
          f'<rect x="-50" y="-50" width="400" height="400" fill="{dark(fill)}" mask="url(#{m})"/></g>'
          f'<path d="{d}" fill="none" stroke="{ink}" stroke-width="{sw}" stroke-linejoin="round" stroke-linecap="round"/>')
def line(pts, col, w=9, ink=INK, sw=6, close=False):
  d = 'M' + ' L'.join(f'{x:.1f},{y:.1f}' for x, y in pts) + (' Z' if close else '')
  return (f'<path d="{d}" fill="none" stroke="{ink}" stroke-width="{w + sw}" stroke-linejoin="round" stroke-linecap="round"/>'
          f'<path d="{d}" fill="none" stroke="{col}" stroke-width="{w}" stroke-linejoin="round" stroke-linecap="round"/>')
def curve(d, col, w=9, ink=INK, sw=6):
  return (f'<path d="{d}" fill="none" stroke="{ink}" stroke-width="{w + sw}" stroke-linecap="round"/>'
          f'<path d="{d}" fill="none" stroke="{col}" stroke-width="{w}" stroke-linecap="round"/>')
def dot(x, y, r, col=INK): return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{col}"/>'
def g(inner, tf=''): return f'<g transform="{tf}">{inner}</g>' if tf else f'<g>{inner}</g>'

# ---- path builders (0..256 space)
def circ(cx, cy, r): return f'M{cx - r},{cy} a{r},{r} 0 1,0 {2 * r},0 a{r},{r} 0 1,0 {-2 * r},0 Z'
def ell(cx, cy, rx, ry): return f'M{cx - rx},{cy} a{rx},{ry} 0 1,0 {2 * rx},0 a{rx},{ry} 0 1,0 {-2 * rx},0 Z'
def rrect(x, y, w, h, r): r = min(r, w / 2, h / 2); return f'M{x + r},{y} H{x + w - r} Q{x + w},{y} {x + w},{y + r} V{y + h - r} Q{x + w},{y + h} {x + w - r},{y + h} H{x + r} Q{x},{y + h} {x},{y + h - r} V{y + r} Q{x},{y} {x + r},{y} Z'
def poly(pts): return 'M' + ' L'.join(f'{x:.1f},{y:.1f}' for x, y in pts) + ' Z'
def smooth(pts, it=3):
  for _ in range(it):
    q = []
    for i in range(len(pts)):
      a, b = pts[i], pts[(i + 1) % len(pts)]; q += [(a[0] * .75 + b[0] * .25, a[1] * .75 + b[1] * .25), (a[0] * .25 + b[0] * .75, a[1] * .25 + b[1] * .75)]
    pts = q
  return pts
def spoly(pts, it=3): return poly(smooth(pts, it))
def star(cx, cy, n, r1, r2, rot=-90): return poly([(cx + (r1 if i % 2 == 0 else r2) * math.cos(math.radians(rot + 180 * i / n)), cy + (r1 if i % 2 == 0 else r2) * math.sin(math.radians(rot + 180 * i / n))) for i in range(2 * n)])
def heart(cx, cy, s): return poly([(cx + s * 16 * math.sin(t) ** 3 / 17, cy - s * (13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t)) / 17) for t in [2 * math.pi * i / 72 for i in range(72)]])
def drop(cx, cy, s): return poly([(cx + s * 0.8 * math.sin(t) * math.sin(t / 2) ** 0.9, cy - s * math.cos(t)) for t in [2 * math.pi * i / 64 for i in range(64)]])
FLAME = [(0, 1), (0.62, 0.78), (0.8, 0.2), (0.55, -0.35), (0.48, -0.05), (0.22, -0.55), (0.05, -1.05), (-0.2, -0.45), (-0.42, -0.62), (-0.7, -0.05), (-0.75, 0.55)]
def flame(cx, cy, s): return spoly([(cx + x * s, cy + y * s) for x, y in FLAME], 3)
BOLT = [(0.2, -1.0), (-0.55, 0.08), (-0.05, 0.08), (-0.3, 1.0), (0.6, -0.18), (0.1, -0.18), (0.45, -1.0)]
def bolt(cx, cy, s): return poly([(cx + x * s, cy + y * s) for x, y in BOLT])
def leaf(x0, y0, L, W, ang):
  a = [(L * i / 20, W * math.sin(math.pi * i / 20) * (1 - 0.3 * i / 20)) for i in range(21)]; pts = a + [(x, -y) for x, y in reversed(a[1:-1])]
  c, s = math.cos(math.radians(ang)), math.sin(math.radians(ang)); return poly([(x0 + x * c - y * s, y0 + x * s + y * c) for x, y in pts])
def arc_pts(cx, cy, r, a0, a1, n=24): return [(cx + r * math.cos(math.radians(a0 + (a1 - a0) * i / n)), cy + r * math.sin(math.radians(a0 + (a1 - a0) * i / n))) for i in range(n + 1)]
def arrow_head(x, y, ang, s, col): c, si = math.cos(math.radians(ang)), math.sin(math.radians(ang)); P = [(s, 0), (-s * 0.6, s * 0.75), (-s * 0.6, -s * 0.75)]; return shape(poly([(x + a * c - b * si, y + a * si + b * c) for a, b in P]), col, sw=6, shade=False)

# ---- pieces
def bullet(x, y, L=120, r=22, ang=0, case=None, tip=None):
  """A cartridge from (x, y) pointing at ang degrees: brass case, rim, a round copper nose."""
  case = case or PAL['brass']; tip = tip or PAL['copper']; cl = L * 0.6
  inner = shape(rrect(0, -r, cl, 2 * r, 4), case) + shape(rrect(-6, -r - 3, 10, 2 * r + 6, 3), dark(case, 0.15)) + shape(f'M{cl - 2},{-r * 0.92} Q{L},{-r * 0.85} {L},0 Q{L},{r * 0.85} {cl - 2},{r * 0.92} Z', tip)
  return g(inner, f'translate({x} {y}) rotate({ang})')
def target(cx, cy, r, cols=None):
  cols = cols or [PAL['cream'], PAL['red'], PAL['cream'], PAL['red']]; return ''.join(shape(circ(cx, cy, r * (1 - i / len(cols))), c, sw=6 if i else 7, k=5 if i else 7) for i, c in enumerate(cols))
def pistol(x, y, s=1.0, ang=0, body=None):
  """A six-gun pointing along +x: long barrel, cylinder, hammer, a wooden grip sweeping down and back."""
  body = body or PAL['dsteel']
  inner = (shape(rrect(28, -14, 104, 18, 5), body) + shape(rrect(124, -20, 10, 8, 2), body, sw=5)
           + shape(spoly([(-4, 18), (22, 18), (8, 80), (-30, 84), (-36, 70)], 2), PAL['wood'])
           + shape(rrect(-14, -22, 48, 42, 8), body) + shape(rrect(4, -20, 34, 30, 6), PAL['steel'], sw=5)
           + shape(poly([(-14, -20), (-26, -34), (-16, -38), (-4, -22)]), body, sw=5)
           + curve('M14,20 Q18,40 38,32', INK, 4, sw=0))
  return g(inner, f'translate({x} {y}) rotate({ang}) scale({s})')

FILTER = '''<filter id="hand" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="2" seed="{seed}" result="n"/>
<feDisplacementMap in="SourceGraphic" in2="n" scale="3.2" xChannelSelector="R" yChannelSelector="G" result="w"/>
<feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="1" seed="3" result="gr"/><feColorMatrix in="gr" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -0.9 0.62" result="gm"/>
<feComposite in="w" in2="gm" operator="arithmetic" k1="0" k2="1" k3="-0.10" k4="0" result="t"/><feComposite in="t" in2="w" operator="in"/></filter>'''
def svg(inner, seed=1):
  return f'<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 256 256"><defs>{FILTER.format(seed=seed)}</defs><g filter="url(#hand)">{inner}</g></svg>'
