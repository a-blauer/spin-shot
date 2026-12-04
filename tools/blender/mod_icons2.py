# Mod icons, second style (NOTES 268). The user: the first set (mod_icons.py) did not fit the game and some did not say
# what they do. This keeps mod_icons.py's shapes and layouts but draws them the way the world is drawn: matte painted
# surfaces, faceted low-poly forms, a dark ink outline round every piece (like the lines between the village's paving),
# warm sun from the upper left and a cool sky fill. Nothing glossy, no neon: "magic" bits are bright paint with a faint
# glow. Icons that read badly are redrawn here (crit, critx, hair, air, slide, still, giant, spellcd, qdraw, sling,
# bloodround), and each I_ here replaces the one of the same name.
#   python3 tools/blender/mod_icons2.py [out_dir] [id ...]
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, bmesh
from mathutils import Vector
import mod_icons as M

INK = '#2a1a10'

# ---------------------------------------------------------------- the look
_M = M._M
def mat(name, col, metal=0.0, rough=0.4, emit=0.0, coat=0.0, alpha=1.0, trans=0.0, ior=1.45):
  if name in _M: return _M[name]
  m = bpy.data.materials.new(name); m.use_nodes = True; p = m.node_tree.nodes['Principled BSDF']
  c = M.hx(col) if isinstance(col, str) else col
  p.inputs['Base Color'].default_value = c
  p.inputs['Metallic'].default_value = min(0.35, metal * 0.35)           # painted metal, not chrome
  p.inputs['Roughness'].default_value = max(0.62, rough)                  # matte, like the world
  p.inputs['Specular IOR Level'].default_value = 0.25
  if emit: p.inputs['Emission Color'].default_value = c; p.inputs['Emission Strength'].default_value = min(0.6, emit)
  if trans or alpha < 1:   # glass reads as a pale painted tint that lets a little through
    p.inputs['Alpha'].default_value = 0.72 if trans else alpha
  _M[name] = m; return m
def glow(col, k=4.0): return mat('glow' + col + str(k), col, 0, 0.7, emit=0.22 + 0.04 * min(k, 5))
def gloss(col, name=None): return mat(name or ('paint' + col), col, 0, 0.7)
def glass(col): return mat('glass' + col, col, 0, 0.7, trans=1)
M.mat = mat; M.glow = glow; M.gloss = gloss; M.glass = glass
M.BRASS = lambda: mat('brass', '#c8963a', 1, 0.5); M.COPPER = lambda: mat('copper', '#c06a3e', 1, 0.5)
M.STEEL = lambda: mat('steel', '#9a9a94', 1, 0.55); M.DSTEEL = lambda: mat('dsteel', '#55514a', 1, 0.6)
M.WOOD = lambda: mat('wood', '#8a5a32', 0, 0.8); M.DARK = lambda: mat('dark', '#24180f', 0, 0.8)

def flat(ob, ang=40):
  M._sel(ob); bpy.ops.object.shade_flat(); return ob
M.smooth = flat
_cyl, _sph, _torus = M.cyl, M.sph, M.torus
def cyl(r, d, m, loc=(0, 0, 0), rot=(0, 0, 0), n=40, bev=0.03, r2=None): return _cyl(r, d, m, loc, rot, n if n <= 8 else 12 if r < 0.4 else 16, min(bev, 0.02) if bev else 0, r2)
def sph(r, m, loc=(0, 0, 0), scale=(1, 1, 1), rot=(0, 0, 0), seg=40): ob = _sph(r, m, loc, scale, rot, 12 if r < 0.35 else 16); M.smooth(ob); return ob
def torus(R, r, m, loc=(0, 0, 0), rot=(0, 0, 0), arc=360, seg=64): return _torus(R, r, m, loc, rot, arc, 28)
M.cyl, M.sph, M.torus = cyl, sph, torus
_puff = M.puff
def puff(pts, depth, m, loc=(0, 0, 0), rot=(0, 0, 0), bev=0.12, seg=5): return _puff(pts, depth, m, loc, rot, bev * 0.7, 1)
M.puff = puff
_box = M.box
def box(sx, sy, sz, m, loc=(0, 0, 0), rot=(0, 0, 0), bev=0.04, seg=3): return _box(sx, sy, sz, m, loc, rot, bev, 1)
M.box = box
_tube = M.tube
def tube(pts, r, m, cyclic=False): ob = _tube(pts, r, m, cyclic); ob.data.bevel_resolution = 1; ob.data.resolution_u = 2; return ob
M.tube = tube

def outline_mat():
  if '_ink' in _M: return _M['_ink']
  m = bpy.data.materials.new('ink'); m.use_nodes = True; N, L = m.node_tree.nodes, m.node_tree.links
  for n in list(N): N.remove(n)
  out = N.new('ShaderNodeOutputMaterial'); mix = N.new('ShaderNodeMixShader'); geo = N.new('ShaderNodeNewGeometry')
  em = N.new('ShaderNodeEmission'); em.inputs[0].default_value = M.hx(INK); em.inputs[1].default_value = 1.0
  tr = N.new('ShaderNodeBsdfTransparent')
  L.new(geo.outputs['Backfacing'], mix.inputs[0]); L.new(tr.outputs[0], mix.inputs[1]); L.new(em.outputs[0], mix.inputs[2]); L.new(mix.outputs[0], out.inputs[0])
  _M['_ink'] = m; return m

def setup(hue):
  bpy.ops.wm.read_factory_settings(use_empty=True); _M.clear()
  sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.samples = 40; sc.cycles.device = 'CPU'; sc.cycles.use_denoising = True
  sc.cycles.transparent_max_bounces = 16
  sc.render.resolution_x = sc.render.resolution_y = M.SIZE; sc.render.film_transparent = True
  sc.view_settings.view_transform = 'Standard'; sc.view_settings.look = 'None'
  sc.world = bpy.data.worlds.new('w'); sc.world.use_nodes = True; bg = sc.world.node_tree.nodes['Background']; bg.inputs[0].default_value = (0.62, 0.7, 0.8, 1); bg.inputs[1].default_value = 0.7
  def light(name, kind, energy, loc, col=(1, 1, 1), size=3, ang=None):
    L = bpy.data.objects.new(name, bpy.data.lights.new(name, kind)); L.data.energy = energy; L.data.color = col
    if kind == 'AREA': L.data.size = size
    if kind == 'SUN': L.data.angle = math.radians(ang or 8)
    L.location = loc; d = (Vector((0, 0, 0)) - Vector(loc)).normalized(); L.rotation_euler = Vector((0, 0, -1)).rotation_difference(d).to_euler(); sc.collection.objects.link(L)
  light('sun', 'SUN', 3.2, (-4, -5, 6), (1, 0.9, 0.76), ang=10)        # warm sun, upper left, like the village at day
  light('rim', 'AREA', 500, (3, 5, 2), tuple(M.hx(hue)[:3]), 4)        # a touch of the family colour behind
  M.ROOT = bpy.data.objects.new('root', None); sc.collection.objects.link(M.ROOT)
  return sc
M.setup = setup

_frame = M.frame
def frame(sc):
  dg = bpy.context.evaluated_depsgraph_get()
  for ob in list(sc.objects):   # curves become meshes, then everything gets an ink outline (a shell drawn only from behind)
    if ob.type == 'CURVE':
      M._sel(ob); bpy.ops.object.convert(target='MESH')
  ink = outline_mat()
  for ob in ([] if os.environ.get('NOINK') else list(sc.objects)):   # a copy of each piece, pushed out a little and drawn only from behind
    if ob.type != 'MESH': continue
    d = ob.copy(); d.data = ob.data.copy(); sc.collection.objects.link(d); d.parent = ob.parent; d.matrix_world = ob.matrix_world.copy()
    d.data.materials.clear(); d.data.materials.append(ink)
    k = d.modifiers.new('ink', 'DISPLACE'); k.strength = 0.045 / max(0.2, max(ob.scale)); k.mid_level = 0
  _frame(sc)
M.frame = frame

# ---------------------------------------------------------------- redrawn icons
B = M
def I_crit():   # Crit Chance: a die, its top face a red bullseye: a chance at the mark
  B.box(1.2, 1.2, 1.2, mat('die', '#efe4cc', 0, 0.7), (0, 0, -0.1), (0, 0, 22), bev=0.12)
  for i, (r, c) in enumerate([(0.42, '#c8392e'), (0.28, '#efe4cc'), (0.14, '#c8392e')]): B.cyl(r, 0.04, gloss(c), (0, 0, 0.51 + 0.01 * i), (0, 0, 0), n=20, bev=0)
  for (x, z) in ((-0.35, -0.35), (0.35, 0.15), (0.0, -0.1)): B.sph(0.09, B.DARK(), (x * 0.9 - 0.15, -0.62, z - 0.15), (1, 0.4, 1))
def I_critx():   # Crit Damage: a bullseye blown apart, a big burst through its middle
  for i, (r, c) in enumerate([(1.0, '#efe4cc'), (0.75, '#c8392e'), (0.5, '#efe4cc'), (0.25, '#c8392e')]): B.cyl(r, 0.14, gloss(c), (0, 0.1 - 0.05 * i, 0), (90, 0, 0), n=20, bev=0.01)
  B.puff(B.star(9, 0.95, 0.42, 10), 0.2, glow('#ffb02a', 4), (0, -0.3, 0), bev=0.05); B.puff(B.star(9, 0.55, 0.26, 30), 0.24, glow('#fff0a0', 5), (0, -0.4, 0), bev=0.04)
  for (x, z, a) in ((1.05, 0.7, 30), (-1.1, -0.6, -20), (0.9, -0.85, 60)): B.box(0.3, 0.1, 0.22, gloss('#efe4cc'), (x, -0.2, z), (0, a, 0), bev=0.02)
def I_hair():   # Light Trigger: a trigger in its guard with a feather resting on it: it barely needs touching
  B.box(2.3, 0.4, 0.34, B.DSTEEL(), (0, 0.05, 0.7), bev=0.06)
  B.tube(B.arc_pts(0.85, 185, 355, y=0.05, cx=0.05, cz=-0.05), 0.1, B.DSTEEL())
  trig = B.chaikin([(0.0, 0.6), (0.18, 0.45), (0.22, 0.05), (0.08, -0.45), (-0.12, -0.55), (-0.05, -0.2), (-0.06, 0.2), (-0.16, 0.55)], 2)
  B.puff(trig, 0.22, B.BRASS(), (0, 0, 0.05), bev=0.05)
  B.puff(B.leaf(1.5, 0.28), 0.06, mat('feather', '#f4efe4', 0, 0.7), (-0.75, -0.3, -0.1), (0, 12, 0), bev=0.03)
  B.tube([(-0.75, -0.33, -0.1), (0.75, -0.33, 0.22)], 0.025, mat('quill', '#c8b490', 0, 0.7))
def I_air():   # High Ground: a gnome's red hat on top of a tall rock, a dotted line down to a small target below
  rock = mat('rock', '#8a8478', 0, 0.85)
  B.cyl(0.55, 1.6, rock, (-0.45, 0, -0.15), n=7, r2=0.35, bev=0); B.cyl(0.32, 0.4, rock, (-0.45, 0, 0.82), n=7, r2=0.26, bev=0)
  B.cyl(0.3, 0.6, gloss('#c8392e'), (-0.45, 0, 1.3), n=10, r2=0.0, bev=0); B.cyl(0.33, 0.08, gloss('#5a3a20'), (-0.45, 0, 1.02), n=10, bev=0)
  for k in range(5): B.sph(0.06, glow('#ff8a5a', 4), (-0.15 + 0.22 * k, -0.2, 0.85 - 0.33 * k))
  for i, (r, c) in enumerate([(0.32, '#efe4cc'), (0.2, '#c8392e'), (0.08, '#efe4cc')]): B.cyl(r, 0.06, gloss(c), (1.0, -0.03 * i, -0.85), (90, 0, 0), n=16, bev=0)
def I_slide():   # Velocity: a brass speed gauge, needle hard over in the red
  B.cyl(1.0, 0.35, B.BRASS(), (0, 0.05, 0), (90, 0, 0), n=20, bev=0.04); B.cyl(0.86, 0.08, gloss('#efe4cc'), (0, -0.16, 0), (90, 0, 0), n=20, bev=0)
  B.torus(0.7, 0.07, gloss('#c8392e'), (0, -0.2, 0), (90, 0, 0), arc=70)
  for k in range(7): a = math.radians(210 - 40 * k); B.box(0.05, 0.04, 0.16, B.DARK(), (0.62 * math.cos(a), -0.22, 0.62 * math.sin(a)), (0, 90 - math.degrees(a), 0), bev=0)
  B.box(0.07, 0.05, 0.72, gloss('#c8392e'), (0.25, -0.25, 0.2), (0, -55, 0), bev=0.01); B.sph(0.11, B.DARK(), (0, -0.26, 0))
  for z in (0.55, 0.2, -0.15): B.tube([(-1.8, -0.1, z), (-1.15, -0.1, z)], 0.035, glow('#ff8a5a', 3))
def I_still():   # Planted: two boots set square on the ground, roots growing down out of them
  lea = mat('leather', '#7a4a28', 0, 0.8)
  for x in (-0.42, 0.42): B.box(0.45, 0.8, 0.55, lea, (x, 0, 0.0), bev=0.12); B.box(0.42, 0.45, 0.55, lea, (x, 0.15, 0.45), bev=0.1); B.box(0.5, 0.85, 0.1, B.DARK(), (x, 0, -0.3), bev=0.03)
  B.box(2.4, 1.0, 0.12, mat('ground', '#7a6a3e', 0, 0.9), (0, 0.1, -0.42), bev=0.02)
  root = mat('root', '#c8b07a', 0, 0.8)
  for x in (-0.6, -0.3, 0.25, 0.6): B.tube([(x, -0.35, -0.42), (x + 0.1, -0.35, -0.75), (x - 0.08, -0.35, -1.05)], 0.05, root)
  for x in (-0.45, 0.45): B.puff(B.leaf(0.35, 0.16), 0.05, gloss('#6aa040'), (x + 0.15, -0.3, 0.85), (0, -60, 0), bev=0.02)
def I_giant():   # Big Game: a crown with a crosshair on it: the big ones
  gold = mat('gold', '#e0b040', 1, 0.5)
  B.cyl(0.85, 0.5, gold, (0, 0, -0.35), n=16, bev=0.03)
  for k in range(5): a = math.radians(-60 + 30 * k); B.cyl(0.18, 0.7, gold, (0.85 * math.sin(a), -0.85 * math.cos(a) * 0.4, 0.15), n=4, r2=0.0, bev=0); B.sph(0.08, gloss('#c8392e'), (0.85 * math.sin(a), -0.85 * math.cos(a) * 0.4 - 0.02, 0.55))
  B.torus(0.62, 0.05, gloss('#ff5a4a'), (0, -0.7, -0.1), (90, 0, 0))
  for a in (0, 90, 180, 270): B.box(0.3 if a % 180 == 0 else 0.05, 0.05, 0.05 if a % 180 == 0 else 0.3, gloss('#ff5a4a'), (0.75 * math.cos(math.radians(a)), -0.72, -0.1 + 0.75 * math.sin(math.radians(a))), bev=0)
def I_spellcd():   # Quick Hands: an open spellbook, a little clock on its page and sparks off it
  pg = mat('page', '#efe4cc', 0, 0.8)
  B.box(1.0, 1.2, 0.12, mat('cover', '#5a3a70', 0, 0.8), (-0.52, 0, -0.35), (0, 10, 0), bev=0.03); B.box(1.0, 1.2, 0.12, mat('cover', '#5a3a70', 0, 0.8), (0.52, 0, -0.35), (0, -10, 0), bev=0.03)
  B.box(0.9, 1.1, 0.12, pg, (-0.48, -0.04, -0.25), (0, 10, 0), bev=0.02); B.box(0.9, 1.1, 0.12, pg, (0.48, -0.04, -0.25), (0, -10, 0), bev=0.02)
  B.cyl(0.42, 0.12, gloss('#efe4cc'), (0.05, -0.2, 0.45), (90, 0, 0), n=16, bev=0.02); B.torus(0.42, 0.04, B.BRASS(), (0.05, -0.27, 0.45), (90, 0, 0))
  B.box(0.04, 0.04, 0.28, B.DARK(), (0.05, -0.3, 0.56), bev=0); B.box(0.2, 0.04, 0.04, B.DARK(), (0.14, -0.3, 0.45), bev=0)
  for (x, z, s) in ((0.75, 0.9, 0.18), (-0.6, 0.75, 0.14), (0.85, 0.3, 0.1)): B.puff(B.star(4, s, s * 0.3), 0.05, glow('#c08bff', 5), (x, -0.4, z), bev=0.01)
def I_qdraw():   # Quick Draw: two pistols, swap arrows going round between them
  for (x, z, a, f) in ((-0.45, 0.35, -20, 1), (0.45, -0.35, 160, -1)): M._pistol((x, 0, z), (0, a, 0), 0.75)
  for a0 in (30, 210): B.tube(B.arc_pts(1.2, a0, a0 + 110, y=-0.35), 0.06, glow('#6affb0', 3))
  B.cone_tip((1.2 * math.cos(math.radians(140)), -0.35, 1.2 * math.sin(math.radians(140))), (-0.64, 0, -0.77), 0.16, 0.3, glow('#6affb0', 3))
  B.cone_tip((1.2 * math.cos(math.radians(320)), -0.35, 1.2 * math.sin(math.radians(320))), (0.64, 0, 0.77), 0.16, 0.3, glow('#6affb0', 3))
def I_sling():   # Spellslinger: a pistol and a wand crossed, sparks where they meet
  M._pistol((-0.1, 0, -0.1), (0, -25, 0), 0.95)
  B.cyl(0.07, 1.9, mat('wand', '#6a4a2a', 0, 0.8), (0.1, -0.2, 0.05), (0, 50, 0), bev=0); B.sph(0.13, glow('#c08bff', 4), (0.83, -0.2, 0.66))
  for (x, z, s) in ((1.15, 0.95, 0.2), (0.55, 1.05, 0.13), (1.25, 0.45, 0.12)): B.puff(B.star(4, s, s * 0.3), 0.05, glow('#e0c8ff', 5), (x, -0.4, z), bev=0.01)
def I_bloodround():   # Blood Rounds: one big cartridge with a glass body full of blood, a drop falling off its tip
  B.cyl(0.42, 0.18, B.BRASS(), (0, 0, -1.0), bev=0.02); B.cyl(0.38, 1.2, glass('#f4d8d8'), (0, 0, -0.3), bev=0.02)
  B.cyl(0.33, 0.95, gloss('#a8141e'), (0, 0, -0.42), bev=0)
  B.cyl(0.38, 0.6, B.COPPER(), (0, 0, 0.6), r2=0.08, bev=0.02)
  B.puff(B.drop(0.3), 0.2, gloss('#c8202c'), (0.75, -0.1, 0.4), bev=0.05)
for k, v in list(globals().items()):
  if k.startswith('I_'): setattr(M, k, v)
M.ICONS = {k[2:]: v for k, v in vars(M).items() if k.startswith('I_')}
M.ICONS.pop('k_mom', None); M.ICONS.pop('binding', None); M.ICONS.pop('shard', None)
if __name__ == '__main__':
  M.OUT = sys.argv[1] if len(sys.argv) > 1 else '/tmp/mod_icons2'; M.ONLY = sys.argv[2:]
  M.run()
