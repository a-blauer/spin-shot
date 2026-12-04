# The class icons (NOTES 269): each class an emblem of what it does, on a round badge in the class's colour, drawn by
# hand in SVG with kit.py like the mod icons. (A first pass drew each as a gnome in an outfit; the user wanted the
# class itself shown.) They replace ui_kit.js ukGnome on the class chips, the Mutation Bench and the Trainer.
# render.py writes public/ui/cls/<id>.webp; a locked class is the same picture greyed.
import math
from kit import *
P = PAL
HEX = {'gunner': '#ffcd5a', 'mage': '#b98cff', 'gunslinger': '#e8a84a', 'brawler': '#ff6a4d', 'engineer': '#6ec8ff', 'sniper': '#8fe08f', 'bomber': '#ffa23a'}
def badge(hexc): return shape(circ(128, 128, 116), hexc, k=10) + shape(circ(128, 128, 94), dark(hexc, 0.55), sw=5, shade=False)
I = {}
def cls(f): I[f.__name__[2:]] = f; return f

@cls
def c_gunner():   # a rifle, a belt of rounds across it
  out = badge(HEX['gunner'])
  out += g(shape(rrect(-96, -12, 150, 22, 6), P['dsteel']) + shape(rrect(40, -8, 66, 12, 4), P['dsteel']) + shape(spoly([(-96, -10), (-60, -10), (-56, 28), (-104, 40)], 1), P['wood']) + shape(rrect(-20, 8, 22, 40, 6), P['dsteel']) + shape(rrect(-6, 8, 18, 46, 4), P['brass'], sw=5), 'translate(128 128) rotate(-30)')
  return out
@cls
def c_mage():   # a staff with a glowing orb and sparks
  out = badge(HEX['mage']) + line([(84, 220), (156, 78)], P['wood'], 14) + curve('M150,90 q20,-14 12,-34', P['wood'], 8)
  out += shape(circ(166, 66, 30), '#d8b8ff', k=6) + shape(circ(158, 58, 10), '#ffffff', sw=0, shade=False)
  for (x, y, s) in ((80, 86, 16), (204, 128, 12), (112, 50, 10)): out += shape(star(x, y, 4, s, s * 0.3), P['yellow'], sw=4, shade=False)
  return out
@cls
def c_gunslinger():   # two six-guns crossed
  one = pistol(80, 160, 0.7, -52)
  return badge(HEX['gunslinger']) + one + g(one, 'translate(256 0) scale(-1 1)')
@cls
def c_brawler():   # a clenched fist
  sk = '#f2c49a'; out = badge(HEX['brawler'])
  out += shape(rrect(78, 150, 100, 70, 14), sk, k=7) + shape(rrect(82, 206, 92, 26, 8), P['leather'], sw=6)
  for i in range(4): out += shape(rrect(78 + i * 25, 86, 26, 74, 12), sk, sw=6, k=5)
  return out + shape(spoly([(62, 150), (96, 132), (130, 150), (124, 170), (78, 176)], 1), sk, sw=6)
@cls
def c_engineer():   # a spanner across a gear
  out = badge(HEX['engineer']); teeth = []
  for i in range(16): a = math.radians(360 * i / 16); r = 74 if i % 2 == 0 else 58; teeth += [(128 + r * math.cos(a - 0.12), 128 + r * math.sin(a - 0.12)), (128 + r * math.cos(a + 0.12), 128 + r * math.sin(a + 0.12))]
  out += shape(poly(teeth), P['steel'], k=7) + shape(circ(128, 128, 22), dark(HEX['engineer'], 0.55), sw=6, shade=False)
  out += g(shape('M-12,-40 L12,-40 L12,96 L-12,96 Z', P['brass']) + shape('M-34,-56 Q-34,-92 0,-92 Q34,-92 34,-56 L16,-56 L16,-74 L-16,-74 L-16,-56 Z', P['brass']), 'translate(128 128) rotate(40)')
  return out
@cls
def c_sniper():   # a scope's view: crosshair on a far mark
  out = badge(HEX['sniper']) + shape(circ(128, 128, 78), '#cfe8d8', k=6)
  out += line([(128, 54), (128, 104)], INK, 5, sw=0) + line([(128, 152), (128, 202)], INK, 5, sw=0) + line([(54, 128), (104, 128)], INK, 5, sw=0) + line([(152, 128), (202, 128)], INK, 5, sw=0)
  out += curve('M108,128 a20,20 0 1,0 40,0 a20,20 0 1,0 -40,0', P['red'], 5, sw=0) + dot(128, 128, 5, P['red'])
  return out
@cls
def c_bomber():   # a round bomb with its fuse lit
  out = badge(HEX['bomber']) + shape(circ(120, 146, 62), '#3a3a40', k=9) + shape(ell(98, 122, 14, 10), '#8a8a96', sw=0, shade=False)
  out += shape(rrect(130, 70, 30, 24, 5), P['dsteel'], sw=5) + curve('M146,72 Q156,44 182,42', P['cream'], 6, sw=4)
  return out + shape(star(186, 40, 8, 24, 10), P['yellow'], sw=4) + shape(star(186, 40, 8, 12, 5), '#fff6c0', sw=0, shade=False)
