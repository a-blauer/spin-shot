# The mod icons, drawn by hand in SVG with kit.py (NOTES 268). One function per mod id; render.py turns them into webp.
# Families keep a colour in their accents: handling amber, damage red and gold, projectile teal, effects violet,
# elements their own, trade-offs pale gold, conditionals coral, character mods green, keystones on a violet stone.
from kit import *
P = PAL
I = {}
def icon(f): I[f.__name__[2:]] = f; return f
def pl(pts): return 'M' + ' L'.join(f'{x:.1f},{y:.1f}' for x, y in pts)
def arcd(cx, cy, r, a0, a1): return pl(arc_pts(cx, cy, r, a0, a1, 20))
def spark(x, y, r, col=None): return shape(star(x, y, 4, r, r * 0.32, -90), col or P['yellow'], sw=4, shade=False)
def plank(x, y, w, h, col=None): return shape(rrect(x, y, w, h, 5), col or P['wood']) + line([(x + w * 0.5, y + 10), (x + w * 0.5, y + h - 12)], dark(col or P['wood'], 0.25), 3, sw=0)
def keystone():
  st = mix(P['stone'], P['purple'], 0.3)
  return shape('M44,18 L212,18 L186,240 L70,240 Z', st, k=8) + shape('M60,34 L196,34 L174,224 L82,224 Z', dark(st, 0.5), sw=4, shade=False)
def hat(x, y, s=1): return shape(poly([(x - 26 * s, y), (x + 26 * s, y), (x + 4 * s, y - 62 * s)]), P['red'], sw=6) + shape(rrect(x - 30 * s, y - 6 * s, 60 * s, 12 * s, 5), P['leather'], sw=5)
def gnome(x, y, s=1, body=None, op=1, ink=INK):
  b = body or P['sky']
  return (shape(rrect(x - 26 * s, y - 40 * s, 52 * s, 62 * s, 16 * s), b, sw=6, op=op, ink=ink) + shape(ell(x, y - 50 * s, 22 * s, 20 * s), '#f2c49a', sw=5, op=op, ink=ink)
          + shape(spoly([(x - 22 * s, y - 50 * s), (x + 22 * s, y - 50 * s), (x + 10 * s, y - 6 * s), (x - 10 * s, y - 6 * s)], 2), P['cream'], sw=5, op=op, ink=ink)
          + shape(poly([(x - 26 * s, y - 62 * s), (x + 26 * s, y - 62 * s), (x + 4 * s, y - 120 * s)]), P['red'], sw=6, op=op, ink=ink))
def boot(x, y, s=1, col=None):
  c = col or P['leather']
  return shape(spoly([(x - 30 * s, y - 70 * s), (x + 8 * s, y - 70 * s), (x + 10 * s, y - 24 * s), (x + 56 * s, y - 16 * s), (x + 60 * s, y + 6 * s), (x - 32 * s, y + 6 * s)], 1), c) + shape(rrect(x - 34 * s, y, 98 * s, 14 * s, 5), dark(c, 0.5), sw=5)
def gun_mag(x, y, w, h, ang=0, col=None):
  c = col or P['dsteel']
  inner = shape(rrect(-w / 2, -h / 2, w, h, 10), c) + shape(rrect(-w / 2 - 4, h / 2 - 26, w + 8, 30, 8), P['orange'], sw=6)
  return g(inner, f'translate({x} {y}) rotate({ang})')

# ---------------------------------------------------------------- handling
@icon
def i_rate():
  out = shape(circ(128, 128, 84), P['steel'], k=9)
  for i in range(6): a = math.radians(-90 + 60 * i); out += shape(circ(128 + 50 * math.cos(a), 128 + 50 * math.sin(a), 20), P['brass'], sw=5, k=4) + dot(128 + 50 * math.cos(a), 128 + 50 * math.sin(a), 7, dark(P['brass'], 0.5))
  out += shape(circ(128, 128, 15), P['dsteel'], sw=5)
  out += curve(arcd(128, 128, 112, 150, 210), P['orange'], 10) + curve(arcd(128, 128, 112, -30, 30), P['orange'], 10)
  return out + arrow_head(128 + 112 * math.cos(math.radians(30)), 128 + 112 * math.sin(math.radians(30)), 120, 16, P['orange']) + arrow_head(128 + 112 * math.cos(math.radians(210)), 128 + 112 * math.sin(math.radians(210)), 300, 16, P['orange'])
@icon
def i_reload():
  return (gun_mag(124, 128, 70, 140, -14) + curve(arcd(128, 128, 104, 200, 330), P['orange'], 11) + arrow_head(128 + 104 * math.cos(math.radians(330)), 128 + 104 * math.sin(math.radians(330)), 60, 18, P['orange'])
          + curve(arcd(128, 128, 104, 20, 150), P['orange'], 11) + arrow_head(128 + 104 * math.cos(math.radians(150)), 128 + 104 * math.sin(math.radians(150)), 240, 18, P['orange']))
@icon
def i_mag():
  out = shape(rrect(76, 60, 104, 184, 14), P['dsteel'], k=8) + shape(rrect(96, 90, 64, 120, 8), dark(P['dsteel'], 0.4), sw=5, shade=False)
  for i in range(4): out += shape(rrect(102, 98 + i * 28, 52, 20, 9), P['brass'], sw=5, k=3)
  out += shape(rrect(70, 214, 116, 34, 10), P['orange'])
  return out + bullet(92, 58, 76, 15, -78) + bullet(134, 58, 76, 15, -98)

# ---------------------------------------------------------------- damage
@icon
def i_dmg():
  return shape(star(188, 78, 9, 66, 30, -80), P['orange'], k=8) + shape(star(188, 78, 9, 36, 16, -60), P['yellow']) + bullet(24, 200, 196, 38, -34)
@icon
def i_crit():   # Crit Chance: a die, a bullseye on its top face
  out = shape('M128,40 L224,90 L128,140 L32,90 Z', P['cream'], k=6) + shape('M32,90 L128,140 L128,236 L32,186 Z', dark(P['cream'], 0.2)) + shape('M224,90 L128,140 L128,236 L224,186 Z', dark(P['cream'], 0.4))
  for i, (rx, c) in enumerate([(62, P['red']), (42, P['cream']), (22, P['red'])]): out += shape(ell(128, 90, rx, rx * 0.5), c, sw=5, shade=False)
  out += dot(80, 165, 9) + dot(176, 140, 9) + dot(176, 188, 9)
  return out
@icon
def i_critx():   # Crit Damage: a bullseye blown open
  out = target(128, 134, 92)
  out += shape(star(128, 134, 10, 86, 40, -72), P['orange'], k=8) + shape(star(128, 134, 10, 48, 22, -54), P['yellow'])
  for (x, y, a) in ((212, 40, 30), (34, 216, -20), (222, 214, 60), (30, 54, 10)): out += g(shape(rrect(-14, -9, 28, 18, 4), P['cream'], sw=5), f'translate({x} {y}) rotate({a})')
  return out

# ---------------------------------------------------------------- projectile
@icon
def i_split():
  out = bullet(14, 128, 96, 20, 0) + spark(116, 128, 22, P['yellow'])
  for a in (-32, 0, 32):
    r = math.radians(a); out += line([(124, 128), (124 + 62 * math.cos(r), 128 + 62 * math.sin(r))], P['teal'], 7) + bullet(150 + 44 * math.cos(r) - 20, 128 + 74 * math.sin(r), 76, 15, a)
  return out
@icon
def i_bounce():
  return (shape(rrect(196, 24, 40, 212, 8), P['steel'], k=8) + dot(216, 50, 6) + dot(216, 210, 6)
          + line([(24, 220), (196, 128), (40, 44)], P['teal'], 8) + spark(194, 128, 30, P['yellow']) + bullet(98, 82, 76, 16, 207))
@icon
def i_pierce():
  out = ''.join(plank(x, 40, 34, 176) + shape(circ(x + 17, 128, 9), INK, sw=0, shade=False) for x in (50, 106, 162))
  return out + line([(8, 128), (214, 128)], P['teal'], 7) + bullet(194, 128, 58, 15, 0)
@icon
def i_size():
  return shape(circ(54, 166, 26), P['steel']) + shape(circ(170, 122, 70), P['steel'], k=10) + curve('M60,118 Q84,60 128,58', P['teal'], 9) + arrow_head(132, 58, 0, 17, P['teal'])
@icon
def i_speed():
  out = bullet(70, 128, 176, 38, 0)
  for y, x0, L in ((70, 6, 60), (104, 14, 50), (152, 14, 50), (186, 6, 60)): out += line([(x0, y), (x0 + L, y)], P['teal'], 8)
  return out

# ---------------------------------------------------------------- effects
@icon
def i_range():
  out = curve(arcd(128, 128, 104, 0, 359), P['purple'], 7) + curve(arcd(128, 128, 76, 0, 359), mix(P['purple'], '#ffffff', 0.3), 6)
  out += shape(star(128, 128, 10, 54, 28, -90), P['orange'], k=7) + shape(circ(128, 128, 22), P['yellow'], sw=5)
  for a in (45, 135, 225, 315): r = math.radians(a); out += arrow_head(128 + 116 * math.cos(r), 128 + 116 * math.sin(r), a, 16, P['purple'])
  return out
@icon
def i_dur():
  return (shape(rrect(52, 18, 152, 24, 10), P['wood']) + shape(rrect(52, 214, 152, 24, 10), P['wood']) + line([(64, 42), (64, 214)], P['wood'], 10) + line([(192, 42), (192, 214)], P['wood'], 10)
          + shape('M80,42 L176,42 Q176,100 136,128 Q176,156 176,214 L80,214 Q80,156 120,128 Q80,100 80,42 Z', light(P['ice'], 0.6), k=5)
          + shape('M96,62 L160,62 Q156,98 128,118 Q100,98 96,62 Z', P['purple'], sw=4) + shape('M128,170 L170,206 L86,206 Z', P['purple'], sw=4) + line([(128, 128), (128, 168)], P['purple'], 5, sw=3))
@icon
def i_heal():
  return shape(heart(128, 140, 96), P['red'], k=9) + shape('M114,96 H142 V124 H170 V152 H142 V180 H114 V152 H86 V124 H114 Z', P['cream'], sw=6) + shape(leaf(150, 58, 70, 22, -40), P['green'])

# ---------------------------------------------------------------- elements
@icon
def i_fire(): return shape(flame(128, 136, 104), P['fire'], k=9) + shape(flame(128, 168, 66), P['orange'], sw=6) + shape(flame(128, 194, 34), P['yellow'], sw=5)
@icon
def i_ice():
  out = ''
  for (x, y, h, w, a) in ((128, 226, 200, 44, 0), (128, 226, 150, 34, -36), (128, 226, 150, 34, 36), (128, 226, 96, 26, -66), (128, 226, 96, 26, 66)):
    out += g(shape(poly([(-w / 2, 0), (w / 2, 0), (w / 2, -h + w), (0, -h), (-w / 2, -h + w)]), P['ice'], k=6), f'translate({x} {y}) rotate({a})')
  return out + shape(ell(128, 228, 70, 16), light(P['ice'], 0.7), sw=6)
@icon
def i_blood(): return shape(drop(118, 128, 100), P['blood'], k=10) + shape(drop(196, 186, 30), P['blood'], sw=5) + shape(drop(50, 206, 20), P['blood'], sw=5) + shape(ell(96, 116, 12, 22), light(P['blood'], 0.5), sw=0, shade=False)
@icon
def i_shock():
  return shape(bolt(128, 128, 110), P['yellow'], k=8) + curve('M26,80 l16,10 l-10,12 l18,10', P['purple'], 6) + curve('M214,150 l-16,10 l10,12 l-18,10', P['purple'], 6) + spark(206, 64, 16, P['cream']) + spark(46, 196, 13, P['cream'])
@icon
def i_weaken():
  out = shape(spoly([(128, 22), (36, 108), (128, 234), (220, 108)], 2), P['wood'], k=8)
  out += shape(spoly([(128, 44), (60, 110), (128, 210), (196, 110)], 2), mix(P['wood'], P['cream'], 0.3), sw=5)
  out += line([(130, 26), (112, 70), (140, 104), (114, 140), (138, 178), (124, 230)], P['purple'], 9)
  for i in range(3): out += shape(circ(84 + i * 44, 244, 10), P['purple'], sw=4)
  return out
@icon
def i_eldmg():
  out = shape(circ(128, 128, 40), P['pink'], k=6) + curve(arcd(128, 128, 82, 0, 359), mix(P['pink'], '#ffffff', 0.3), 5)
  out += shape(flame(128, 46, 30), P['fire'], sw=5) + shape(drop(46, 132, 30), P['blood'], sw=5) + shape(bolt(210, 128, 30), P['yellow'], sw=5)
  out += g(shape(poly([(-12, 0), (12, 0), (12, -34), (0, -46), (-12, -34)]), P['ice'], sw=5), 'translate(128 238)')
  return out
@icon
def i_kindle():
  out = ''
  for (a, x) in ((28, 112), (-28, 144), (90, 128)): out += g(shape(rrect(-60, -12, 120, 24, 10), P['wood']) + dot(-52, 0, 6, dark(P['wood'], 0.4)), f'translate({x} 206) rotate({a if a != 90 else 0})')
  return out + shape(flame(128, 120, 86), P['fire'], k=8) + shape(flame(128, 148, 50), P['yellow'], sw=5)
@icon
def i_brittle():
  return (shape(rrect(40, 52, 160, 160, 18), P['ice'], k=10) + shape(rrect(58, 68, 40, 18, 8), light(P['ice'], 0.7), sw=0, shade=False)
          + line([(52, 70), (100, 120), (90, 150), (140, 160), (150, 204)], '#ffffff', 6, sw=4) + line([(100, 120), (170, 98)], '#ffffff', 5, sw=4)
          + g(shape(poly([(-14, -10), (14, -14), (10, 14), (-10, 12)]), P['ice'], sw=5), 'translate(224 214) rotate(20)') + g(shape(poly([(-10, -8), (10, -10), (8, 10), (-8, 8)]), P['ice'], sw=5), 'translate(214 172)'))
@icon
def i_hemo():
  out = shape(spoly([(24, 104), (90, 64), (120, 86), (176, 44), (232, 32), (186, 74), (150, 102), (110, 96), (60, 120)], 1), dark(P['blood'], 0.35), k=5)
  for (x, y, s) in ((92, 166, 34), (150, 186, 28), (200, 120, 22)): out += shape(drop(x, y, s), P['blood'], sw=5)
  return out
@icon
def i_overload():
  out = shape(bolt(64, 128, 84), P['yellow'], k=7)
  for a in (-36, 0, 36):
    r = math.radians(a); pts = [(92, 128)]
    for k in range(1, 6): pts.append((92 + k * 26 * math.cos(r) - (8 if k % 2 else -8) * math.sin(r), 128 + k * 26 * math.sin(r) + (8 if k % 2 else -8) * math.cos(r)))
    out += line(pts, P['purple'], 7) + shape(circ(pts[-1][0], pts[-1][1], 12), P['cream'], sw=5)
  return out
@icon
def i_exploit():
  out = curve(arcd(128, 128, 98, 0, 359), P['pink'], 9)
  for a in (0, 90, 180, 270): r = math.radians(a); out += line([(128 + 82 * math.cos(r), 128 + 82 * math.sin(r)), (128 + 122 * math.cos(r), 128 + 122 * math.sin(r))], P['pink'], 9)
  return out + shape(flame(92, 108, 36), P['fire'], sw=5) + shape(drop(164, 108, 34), P['blood'], sw=5) + g(shape(poly([(-16, 0), (16, 0), (16, -40), (0, -56), (-16, -40)]), P['ice'], sw=5), 'translate(128 196)')

# ---------------------------------------------------------------- trade-offs
@icon
def i_heavy():
  return (shape('M14,206 Q128,236 242,206 L242,226 Q128,254 14,226 Z', P['wood']) + bullet(36, 158, 196, 52, 0, P['gold'], P['steel'])
          + line([(120, 230), (112, 246)], INK, 4, sw=0) + line([(140, 232), (148, 248)], INK, 4, sw=0) + line([(64, 74), (180, 74)], P['gold'], 9) + line([(84, 46), (160, 46)], P['gold'], 9))
@icon
def i_hair():   # Light Trigger: a trigger in its guard, a feather resting on it
  return (shape(rrect(14, 30, 228, 40, 12), P['dsteel']) + curve('M48,72 Q46,218 132,218 Q218,218 212,72', P['dsteel'], 18)
          + shape(poly([(112, 70), (154, 70), (156, 128), (146, 160), (122, 178), (114, 168), (130, 150), (134, 124), (128, 70)]), P['steel'], k=5) + dot(140, 88, 6) + line([(140, 132), (150, 134)], INK, 3, sw=0) + line([(136, 146), (146, 150)], INK, 3, sw=0)
          + shape(leaf(150, 196, 96, 18, -38), P['cream']) + line([(150, 196), (226, 136)], dark(P['cream'], 0.25), 3, sw=0))
@icon
def i_drum():
  out = shape(circ(128, 150, 92), P['dsteel'], k=10) + shape(circ(128, 150, 74), P['steel'], sw=5)
  pts = [(128 + 64 * (1 - t / 48) * math.cos(t * 0.42), 150 + 64 * (1 - t / 48) * math.sin(t * 0.42)) for t in range(48)]
  out += line(pts, P['brass'], 5, sw=3) + shape(circ(128, 150, 14), P['brass'], sw=5)
  return out + shape(rrect(100, 30, 56, 40, 8), P['dsteel']) + bullet(110, 34, 64, 12, -100) + bullet(134, 34, 64, 12, -80)
@icon
def i_light():
  out = ''
  for i, x in enumerate((70, 104, 138, 172)): out += bullet(x + 14, 104, 112, 15, 90)
  out += shape(rrect(52, 84, 152, 34, 12), P['dsteel'], k=6) + shape(rrect(108, 34, 40, 56, 10), P['steel']) + shape(ell(128, 30, 30, 14), P['brass'])
  for x in (22, 234): out += line([(x, 70), (x, 196)], P['gold'], 9) + arrow_head(x, 210, 90, 18, P['gold'])
  return out

# ---------------------------------------------------------------- conditional (character)
@icon
def i_close():
  return (shape(rrect(8, 108, 104, 40, 10), P['dsteel']) + shape(rrect(96, 100, 22, 56, 6), P['steel']) + target(190, 128, 62)
          + shape(star(132, 128, 9, 40, 18), P['yellow']) + shape(star(132, 128, 9, 22, 10), '#fff6c0', sw=4))
@icon
def i_far():
  out = shape(rrect(10, 52, 150, 36, 14), P['dsteel']) + shape(rrect(130, 40, 46, 60, 12), P['dsteel']) + shape(ell(176, 70, 10, 26), P['ice'], sw=5) + shape(rrect(56, 86, 20, 26, 4), P['steel'])
  for k in range(5): out += shape(circ(186 + k * 9, 102 + k * 22, 6), P['red'], sw=3, shade=False)
  return out + target(212, 218, 28)
@icon
def i_air():
  st = P['stone']
  return (shape('M28,244 L62,136 L120,124 L146,244 Z', st, k=8) + line([(70, 180), (98, 190)], dark(st, 0.3), 4, sw=0) + gnome(92, 140, 0.95)
          + ''.join(shape(circ(144 + k * 18, 112 + k * 22, 6), P['red'], sw=3, shade=False) for k in range(4)) + target(214, 212, 32))
@icon
def i_slide():
  out = shape(circ(146, 132, 92), P['brass'], k=9) + shape(circ(146, 132, 72), P['cream'], sw=5)
  out += curve(arcd(146, 132, 56, -60, 10), P['red'], 14) 
  for k in range(7): a = math.radians(150 + 40 * k); out += line([(146 + 58 * math.cos(a), 132 + 58 * math.sin(a)), (146 + 68 * math.cos(a), 132 + 68 * math.sin(a))], INK, 4, sw=0)
  out += line([(146, 132), (196, 94)], P['red'], 9) + shape(circ(146, 132, 12), P['dsteel'], sw=5)
  for y in (92, 132, 172): out += line([(8, y), (40, y)], P['orange'], 9)
  return out
@icon
def i_low():
  hz = heart(128, 128, 104)
  c = uid()
  return (shape(hz, light(P['ice'], 0.75), k=6) + f'<clipPath id="{c}"><path d="{hz}"/></clipPath><g clip-path="url(#{c})"><rect x="0" y="176" width="256" height="90" fill="{P["blood"]}"/><rect x="0" y="176" width="256" height="8" fill="{light(P["blood"], 0.4)}"/></g>'
          + f'<path d="{hz}" fill="none" stroke="{INK}" stroke-width="7" stroke-linejoin="round"/>' + line([(150, 52), (130, 84), (150, 104), (134, 136)], INK, 5, sw=0))
@icon
def i_still():
  out = shape(rrect(10, 168, 236, 24, 8), mix(P['wood'], P['green'], 0.4))
  for x in (62, 160): out += boot(x, 162, 0.9)
  rt = mix(P['cream'], P['wood'], 0.4)
  for x in (40, 84, 140, 190): out += curve(f'M{x},190 q-8,18 4,30', rt, 7) + curve(f'M{x + 2},208 q10,8 14,22', rt, 5)
  return out + shape(leaf(90, 74, 44, 16, -60), P['green'], sw=5) + shape(leaf(190, 74, 44, 16, -120), P['green'], sw=5)
@icon
def i_giant():
  gold = P['gold']; out = shape('M30,206 L30,96 L78,140 L128,58 L178,140 L226,96 L226,206 Z', gold, k=9) + shape(rrect(24, 196, 208, 34, 8), dark(gold, 0.15))
  for x in (30, 128, 226): out += shape(circ(x, 96 if x != 128 else 58, 12), P['red'], sw=5)
  out += curve(arcd(128, 150, 44, 0, 359), P['red'], 7)
  for a in (0, 90, 180, 270): r = math.radians(a); out += line([(128 + 34 * math.cos(r), 150 + 34 * math.sin(r)), (128 + 60 * math.cos(r), 150 + 60 * math.sin(r))], P['red'], 7)
  return out
@icon
def i_head():
  b = P['bone']
  return (shape(spoly([(128, 22), (210, 64), (214, 140), (180, 172), (176, 214), (80, 214), (76, 172), (42, 140), (46, 64)], 2), b, k=9)
          + shape(ell(94, 130, 26, 30), INK, sw=0, shade=False) + shape(ell(162, 130, 26, 30), INK, sw=0, shade=False) + shape(poly([(128, 160), (140, 184), (116, 184)]), INK, sw=0, shade=False)
          + ''.join(shape(rrect(x, 194, 18, 28, 4), '#fff8ea', sw=4) for x in (92, 112, 132, 152))
          + line([(70, 44), (106, 70), (126, 50), (150, 82), (184, 60)], P['orange'], 7))

# ---------------------------------------------------------------- character
@icon
def i_vit():
  return shape(spoly([(100, 150), (156, 150), (166, 240), (90, 240)], 2), P['cream']) + shape(heart(128, 108, 108), P['red'], k=10) + ''.join(shape(ell(x, y, r, r * 0.8), P['cream'], sw=5, shade=False) for x, y, r in ((86, 84, 15), (154, 66, 13), (128, 126, 14), (178, 112, 10)))
@icon
def i_shield():
  sh = spoly([(40, 36), (216, 36), (216, 120), (128, 238), (40, 120)], 2)
  return shape(sh, P['steel'], k=9) + shape(spoly([(62, 56), (194, 56), (194, 118), (128, 208), (62, 118)], 2), P['sky'], sw=5) + shape(leaf(82, 150, 64, 18, -60), light(P['sky'], 0.6), sw=0, shade=False)
@icon
def i_armor():
  out = shape(spoly([(36, 48), (96, 30), (128, 52), (160, 30), (220, 48), (206, 128), (214, 228), (42, 228), (50, 128)], 1), P['steel'], k=9)
  out += line([(128, 60), (128, 216)], dark(P['steel'], 0.3), 6, sw=0) + line([(64, 150), (192, 150)], dark(P['steel'], 0.3), 5, sw=0) + line([(64, 186), (192, 186)], dark(P['steel'], 0.3), 5, sw=0)
  return out + ''.join(shape(circ(x, y, 8), P['brass'], sw=4) for x, y in ((70, 70), (186, 70), (70, 206), (186, 206)))
@icon
def i_move():
  out = boot(104, 200, 1.35)
  for k, a in enumerate((-160, -140, -118)): out += shape(leaf(80, 116 + k * 8, 96 - k * 14, 20, a), [P['cream'], light(P['cream'], 0.3), mix(P['cream'], P['sky'], 0.2)][k], sw=5)
  for y in (150, 182): out += line([(6, y), (40, y)], P['myco'], 8)
  return out
@icon
def i_evade():
  ghost = mix(P['sky'], '#ffffff', 0.5)
  return gnome(70, 212, 1.0, ghost, 0.35) + gnome(110, 212, 1.0, ghost, 0.6) + gnome(166, 212, 1.0) + line([(30, 238), (214, 238)], P['myco'], 6) + arrow_head(226, 238, 0, 14, P['myco'])
@icon
def i_reserve():
  out = ''.join(bullet(x, 120, 92, 16, -96 + (x - 128) / 8) for x in (88, 116, 144, 172))
  return out + shape(spoly([(36, 104), (220, 104), (226, 232), (30, 232)], 1), P['leather'], k=9) + shape('M36,104 L220,104 L210,150 L46,150 Z', dark(P['leather'], 0.2)) + shape(circ(128, 150, 11), P['brass'], sw=5)
@icon
def i_ammodrop():
  ol = mix(P['green'], P['dsteel'], 0.45)
  out = shape(rrect(28, 128, 200, 110, 10), ol, k=9) + shape(rrect(22, 118, 212, 24, 6), dark(ol, 0.3))
  out += line([(92, 142), (92, 236)], dark(ol, 0.35), 6, sw=0) + line([(164, 142), (164, 236)], dark(ol, 0.35), 6, sw=0)
  return out + line([(128, 14), (128, 86)], P['sky'], 14) + arrow_head(128, 104, 90, 26, P['sky'])
@icon
def i_nadedrop():
  out = curve('M12,70 Q128,150 244,96', P['leather'], 22)
  for (x, y) in ((64, 124), (128, 148), (192, 132)):
    out += shape(ell(x, y + 34, 30, 36), mix(P['green'], P['dsteel'], 0.3), k=6) + line([(x - 28, y + 30), (x + 28, y + 30)], INK, 4, sw=0) + shape(rrect(x - 12, y - 8, 24, 18, 4), P['dsteel'], sw=5) + curve(f'M{x + 10},{y - 4} a12,12 0 1,1 14,10', P['brass'], 4, sw=3)
  return out
@icon
def i_spellcd():
  out = shape('M128,90 Q80,66 20,80 L20,210 Q80,196 128,218 Z', P['purple'], k=7) + shape('M128,90 Q176,66 236,80 L236,210 Q176,196 128,218 Z', dark(P['purple'], 0.15))
  out += shape('M128,98 Q84,78 32,90 L32,198 Q84,188 128,206 Z', P['cream'], sw=5) + shape('M128,98 Q172,78 224,90 L224,198 Q172,188 128,206 Z', P['cream'], sw=5)
  out += shape(circ(176, 140, 32), '#fff8ea', sw=5) + line([(176, 140), (176, 120)], INK, 5, sw=0) + line([(176, 140), (192, 148)], INK, 5, sw=0)
  for (x, y, s) in ((70, 120, 14), (92, 160, 10), (60, 34, 18), (214, 36, 14)): out += spark(x, y, s, P['purple'] if y > 100 else light(P['purple'], 0.4))
  return out
@icon
def i_qdraw():
  out = pistol(58, 76, 0.95, 0) + pistol(198, 180, 0.95, 180)
  out += curve(arcd(128, 128, 112, 196, 250), P['myco'], 10) + arrow_head(128 + 112 * math.cos(math.radians(250)), 128 + 112 * math.sin(math.radians(250)), 340, 17, P['myco'])
  out += curve(arcd(128, 128, 112, 16, 70), P['myco'], 10) + arrow_head(128 + 112 * math.cos(math.radians(70)), 128 + 112 * math.sin(math.radians(70)), 160, 17, P['myco'])
  return out
@icon
def i_sling():
  out = pistol(46, 112, 1.1, -10) + line([(40, 236), (196, 70)], P['wood'], 14) + shape(star(206, 58, 5, 30, 13, -90), P['purple'], k=5)
  return out + spark(232, 112, 16, light(P['purple'], 0.5)) + spark(160, 26, 14, light(P['purple'], 0.5)) + spark(240, 30, 10, P['cream'])
@icon
def i_bloodround():
  c = uid(); body = rrect(84, 92, 88, 120, 12)
  return (shape(body, light(P['blood'], 0.85), k=4) + f'<clipPath id="{c}"><path d="{body}"/></clipPath><g clip-path="url(#{c})"><rect x="80" y="122" width="96" height="100" fill="{P["blood"]}"/><rect x="80" y="122" width="96" height="7" fill="{light(P["blood"], 0.4)}"/></g>'
          + f'<path d="{body}" fill="none" stroke="{INK}" stroke-width="7"/>' + shape(rrect(78, 206, 100, 32, 8), P['brass']) + shape('M84,94 Q84,22 128,16 Q172,22 172,94 Z', P['copper']) + shape(drop(214, 166, 26), P['blood'], sw=5))
@icon
def i_holster():
  out = shape(rrect(52, 22, 40, 70, 10), P['wood']) + shape(spoly([(36, 74), (124, 74), (132, 236), (60, 236), (30, 150)], 1), P['leather'], k=9) + shape(rrect(30, 96, 104, 22, 6), dark(P['leather'], 0.35))
  out += shape(circ(186, 150, 50), '#fff8ea', k=5) + curve(arcd(186, 150, 50, 0, 359), P['brass'], 6, sw=4) + line([(186, 150), (186, 118)], INK, 6, sw=0) + line([(186, 150), (208, 160)], INK, 6, sw=0)
  return out
@icon
def i_adren():
  return shape(heart(124, 132, 112), P['red'], k=10) + shape(bolt(130, 126, 70), P['yellow'], sw=6) + curve('M20,70 l14,-14 l10,14 l14,-14', P['orange'], 6) + curve('M200,46 l14,-14 l10,14 l14,-14', P['orange'], 6)

# ---------------------------------------------------------------- keystones (each on its carved stone)
@icon
def i_k_glass():
  gl = light(P['ice'], 0.55)
  return keystone() + shape(spoly([(84, 132), (178, 70), (194, 92), (102, 158)], 1), gl, k=6) + shape(circ(92, 148, 24), gl) + line([(150, 92), (140, 110), (154, 118)], '#ffffff', 4, sw=3) + shape(circ(110, 186, 30), P['wood']) + dot(110, 186, 8, dark(P['wood'], 0.5))
@icon
def i_k_bottom():
  out = keystone() + curve('M128,104 C100,62 64,78 70,104 C76,132 108,126 128,104 C148,82 182,72 188,104 C194,132 156,146 128,104 Z', P['purple'], 12)
  for i in range(4): out += bullet(88 + i * 26, 214, 46, 10, -90)
  return out
@icon
def i_k_through():
  out = keystone() + ''.join(plank(x, 74, 22, 126) for x in (84, 118, 152))
  return out + line([(64, 140), (180, 140), (200, 70)], P['teal'], 6) + bullet(186, 104, 40, 9, -70)
@icon
def i_k_sat():
  out = keystone() + shape('M108,70 L148,70 L148,104 L182,186 Q186,206 166,206 L90,206 Q70,206 74,186 L108,104 Z', light(P['ice'], 0.7), k=5)
  for (x, y, c) in ((104, 180, P['fire']), (128, 172, P['ice']), (152, 182, P['blood']), (126, 194, P['yellow'])): out += shape(circ(x, y, 13), c, sw=4)
  for (x, y, c) in ((104, 52, P['fire']), (152, 46, P['purple']), (128, 34, P['ice'])): out += shape(drop(x, y, 13), c, sw=4)
  return out
@icon
def i_k_cull(): return keystone() + line([(150, 52), (104, 226)], P['wood'], 10) + shape('M150,50 Q100,36 70,70 Q60,90 72,108 Q88,78 152,66 Z', P['steel'], k=5)
@icon
def i_k_marks():
  b = P['bone']; out = keystone() + shape(spoly([(128, 84), (164, 104), (164, 140), (150, 154), (150, 172), (106, 172), (106, 154), (92, 140), (92, 104)], 2), b)
  out += dot(114, 128, 10) + dot(142, 128, 10) + curve(arcd(128, 130, 60, 0, 359), P['gold'], 6)
  for a in (0, 90, 180, 270): r = math.radians(a); out += line([(128 + 50 * math.cos(r), 130 + 50 * math.sin(r)), (128 + 76 * math.cos(r), 130 + 76 * math.sin(r))], P['gold'], 6)
  return out
@icon
def i_k_focus():
  return keystone() + target(128, 126, 54) + dot(124, 122, 7) + dot(134, 128, 7) + dot(126, 133, 7) + line([(100, 206), (156, 206)], P['purple'], 6)
@icon
def i_k_spin():
  out = keystone() + shape(circ(128, 128, 50), P['steel'])
  for i in range(6): a = math.radians(60 * i); out += shape(circ(128 + 30 * math.cos(a), 128 + 30 * math.sin(a), 11), P['dsteel'], sw=4) + dot(128 + 30 * math.cos(a), 128 + 30 * math.sin(a), 4)
  return out + curve(arcd(128, 128, 74, 200, 280), P['purple'], 7) + curve(arcd(128, 128, 74, 20, 100), P['purple'], 7)
