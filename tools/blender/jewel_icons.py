# Jeweler icons (NOTES 130): the level materials (cut gems, crystal clusters, nuggets, pearls, ingots) and the rings and
# amulets made from them, in the same lit Cycles style as the mod icons.
#   python3 tools/blender/jewel_icons.py [out_dir] [id ...]
import sys, os, math, json, re
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import mod_icons as MI
from mod_icons import mat, cyl, box, sph, torus, tube, puff, star, gloss, glow
OUT = sys.argv[1] if len(sys.argv) > 1 else '/tmp/jewel_icons'
ONLY = sys.argv[2:]
SRC = open(os.path.join(os.path.dirname(__file__), '../../src/jewels.js')).read()
MATS = {}
for m in re.finditer(r"id: '(\w+)', name: '[^']+', level: '\w+', shape: '(\w+)', hex: '(#\w+)'", SRC): MATS[m.group(1)] = {'shape': m.group(2), 'hex': m.group(3)}
PIECES = {}
for m in re.finditer(r"P\('(\w+)', '(ring|amulet)', '[^']+', '\w+', [\d.]+, '[^']*', \{[^}]*\}, \d+, '(\w+)', '(\w+)'\)", SRC): PIECES[m.group(1)] = {'kind': m.group(2), 'metal': m.group(3), 'gem': m.group(4)}
# the pieces as jewels.js writes them now (the pattern above is from an older layout and finds none of them)
for m in re.finditer(r"P\('(\w+)', '(ring|amulet)', '[^']+', '\w*', '(?:[^'\\]|\\.)*', \{[^}]*\}, \d+, '(\w+)', '(\w+)'", SRC): PIECES[m.group(1)] = {'kind': m.group(2), 'metal': m.group(3), 'gem': m.group(4)}
METAL = {'copper': '#d9784a', 'brass': '#e0a83a', 'steel': '#b8b4ac', 'silver': '#e4e8f0', 'gold': '#f2c24a'}

def gemmat(h, k=''):
  return mat('gem' + h + k, h, 0, 0.04, coat=1, trans=0.6, ior=1.6, emit=0.25)
def metal(h): return mat('met' + h, h, 1, 0.26)
def cut_gem(h, s=1.0, loc=(0, 0, 0), rot=(0, 0, 0), n=8):
  m = gemmat(h); x, y, z = loc
  cyl(0.9 * s, 0.16 * s, m, (x, y, z), rot, n=n, bev=0.01)
  cyl(0.9 * s, 0.38 * s, m, (x, y, z + 0.27 * s), rot, n=n, bev=0.01, r2=0.52 * s)
  cyl(0.9 * s, 0.85 * s, m, (x, y, z - 0.5 * s), (rot[0] + 180, rot[1], rot[2]), n=n, bev=0.01, r2=0.0)
def S_gem(h):
  cut_gem(h, 1.0, (0, 0, 0), (62, 0, 0))
  for (x, z, s2) in ((0.95, 0.75, 0.16), (-0.9, -0.6, 0.12)): puff(star(4, s2, s2 * 0.28), 0.04, glow('#ffffff', 5), (x, -0.6, z), bev=0.012)
def S_crystal(h):
  m = mat('cr' + h, h, 0, 0.06, coat=1, trans=0.45, ior=1.45, emit=0.2)
  for (x, z, r, L, a) in ((0, 0.1, 0.36, 1.5, 6), (-0.48, -0.25, 0.24, 0.95, -28), (0.48, -0.32, 0.2, 0.75, 30), (0.2, -0.45, 0.16, 0.5, 60)):
    cyl(r, L, m, (x, 0, z), (0, a, 0), n=6, bev=0.015)
    ca, sa = math.cos(math.radians(a)), math.sin(math.radians(a))
    cyl(r, r * 1.5, m, (x + sa * (L / 2 + r * 0.75), 0, z + ca * (L / 2 + r * 0.75)), (0, a, 0), n=6, bev=0.01, r2=0.0)
  MI.sph(0.5, mat('rock', '#5a5048', 0, 0.85), (0, 0.1, -0.78), (1.6, 0.9, 0.45))
def S_nugget(h):
  m = mat('ng' + h, h, 1, 0.34)
  for (x, z, r, sc) in ((0, 0, 0.62, (1.2, 0.9, 0.85)), (0.45, 0.25, 0.42, (1, 1, 0.9)), (-0.42, 0.22, 0.38, (1, 0.9, 1)), (0.1, -0.35, 0.4, (1.3, 1, 0.7)), (-0.3, -0.25, 0.3, (1, 1, 1))):
    o = MI.sph(r, m, (x, 0, z), sc, seg=12)
    d = o.modifiers.new('d', 'DISPLACE'); d.strength = 0.06
def S_pearl(h):
  m = mat('pl' + h, h, 0.15, 0.12, coat=1)
  MI.sph(0.62, m, (0, -0.1, 0.12)); MI.sph(0.4, m, (0.72, 0.1, -0.28)); MI.sph(0.3, m, (-0.66, 0.15, -0.32))
  for (x, z, s2) in ((-0.3, 0.45, 0.1),): puff(star(4, s2, s2 * 0.28), 0.03, glow('#ffffff', 5), (x, -0.8, z), bev=0.01)
def S_ingot(h):
  m = mat('ig' + h, h, 1, 0.24)
  cyl(1.0, 0.55, m, (0, 0, 0), (0, 0, 45), n=4, bev=0.05, r2=0.75)
def ring(p):
  mm = metal(METAL[p['metal']]); g = MATS[p['gem']]['hex']
  torus(0.95, 0.17, mm, (0, 0, -0.15), (90, 0, 0))
  cyl(0.38, 0.2, mm, (0, 0, 0.82), (0, 0, 0), n=24, bev=0.03)
  for i in range(4):
    a = math.radians(45 + 90 * i); cyl(0.05, 0.32, mm, (0.33 * math.cos(a), 0.33 * math.sin(a), 1.0), (0, 0, 0), n=8, bev=0)
  cut_gem(g, 0.5, (0, 0, 1.12), (0, 0, 0))
CHEAP = ('r_twig', 'r_acorn', 'r_pebble', 'r_tin', 'r_thimble', 'r_button')
def band(p):   # (NOTES 211) a cheap ring: a plain thin band, a small rubbed-over setting, a small round stone
  mm = metal(METAL[p['metal']]); g = MATS[p['gem']]['hex']
  torus(0.92, 0.12, mm, (0, 0, -0.1), (90, 0, 0))
  cyl(0.27, 0.16, mm, (0, 0, 0.84), (0, 0, 0), n=24, bev=0.03)
  sph(0.2, gemmat(g, 'c'), (0, 0, 0.98))
def amulet(p):
  mm = metal(METAL[p['metal']]); g = MATS[p['gem']]['hex']
  tube([(1.05 * math.cos(math.radians(a)), 0.05, 0.55 + 0.95 * math.sin(math.radians(a))) for a in range(20, 161, 4)], 0.05, mm)
  for x in (-0.99, 0.99): tube([(x, 0.05, 0.87), (x * 0.25, 0.05, -0.05)], 0.045, mm)
  cyl(0.72, 0.18, mm, (0, 0, -0.55), (90, 0, 0), n=40, bev=0.04)
  torus(0.68, 0.06, mm, (0, -0.1, -0.55), (90, 0, 0))
  cyl(0.18, 0.2, mm, (0, 0, 0.2), (90, 0, 0), n=20, bev=0.03)
  cut_gem(g, 0.42, (0, -0.22, -0.55), (90, 0, 0))
ICONS = {}
for k, v in MATS.items(): ICONS[k] = (v['hex'], (lambda v=v: globals()['S_' + v['shape']](v['hex'])))
for k, p in PIECES.items(): ICONS[k] = (MATS[p['gem']]['hex'], (lambda p=p, k=k: (band if k in CHEAP else ring if p['kind'] == 'ring' else amulet)(p)))
os.makedirs(OUT, exist_ok=True)
for k, (hue, fn) in ICONS.items():
  if ONLY and k not in ONLY: continue
  sc = MI.setup(hue); fn(); MI.frame(sc)
  sc.render.filepath = os.path.join(OUT, k + '.png'); MI.bpy.ops.render.render(write_still=True); print('icon', k)
