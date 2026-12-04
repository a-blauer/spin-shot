# Mod icons (NOTES 120): one small lit 3D piece per mod, rendered in Cycles with a clear background, for the Mutation
# Bench's specimen jars and sockets. Chunky, bevelled, glossy: metal for gun parts, puffy extruded shapes for symbols,
# glass and glow where it helps. A coloured rim light in the mod's hue ties each one to its family.
#   python3 tools/blender/mod_icons.py [out_dir] [id ...]
import bpy, bmesh, math, sys, os
from mathutils import Vector, Matrix, Euler

OUT = sys.argv[1] if len(sys.argv) > 1 and not sys.argv[1].startswith('-') else '/tmp/mod_icons'
ONLY = sys.argv[2:]
SIZE = 384
HUE = {
  'rate': '#ffb347', 'reload': '#ffb347', 'mag': '#ffb347', 'dmg': '#ff5a4a', 'crit': '#ffd24d', 'critx': '#ffd24d',
  'split': '#5fd6ff', 'bounce': '#5fd6ff', 'pierce': '#5fd6ff', 'size': '#5fd6ff', 'speed': '#5fd6ff',
  'range': '#c08bff', 'dur': '#c08bff', 'heal': '#7dff8a', 'fire': '#ff7a1a', 'ice': '#7fd8ff', 'blood': '#e0303a',
  'shock': '#9a8cff', 'eldmg': '#ff9ad0', 'vit': '#7dff8a', 'shield': '#7fc8ff', 'armor': '#c9b48a', 'move': '#8affc1', 'evade': '#b8f0ff',
  'reserve': '#e8c070', 'ammodrop': '#7fb0ff', 'nadedrop': '#8ad860', 'spellcd': '#c08bff', 'weaken': '#b06cff',
}
def hx(h, a=1):
  h = h.lstrip('#'); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
  return tuple([x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c] + [a])

# ------------------------------------------------------------------ materials
_M = {}
def mat(name, col, metal=0.0, rough=0.4, emit=0.0, coat=0.0, alpha=1.0, trans=0.0, ior=1.45):
  if name in _M: return _M[name]
  m = bpy.data.materials.new(name); m.use_nodes = True; p = m.node_tree.nodes['Principled BSDF']
  c = hx(col) if isinstance(col, str) else col
  p.inputs['Base Color'].default_value = c; p.inputs['Metallic'].default_value = metal; p.inputs['Roughness'].default_value = rough
  if emit: p.inputs['Emission Color'].default_value = c; p.inputs['Emission Strength'].default_value = emit
  if coat: p.inputs['Coat Weight'].default_value = coat; p.inputs['Coat Roughness'].default_value = 0.08
  if trans: p.inputs['Transmission Weight'].default_value = trans; p.inputs['IOR'].default_value = ior
  if alpha < 1: p.inputs['Alpha'].default_value = alpha
  _M[name] = m; return m
BRASS = lambda: mat('brass', '#e0a83a', 1, 0.28)
COPPER = lambda: mat('copper', '#d9784a', 1, 0.3)
STEEL = lambda: mat('steel', '#b8b4ac', 1, 0.32)
DSTEEL = lambda: mat('dsteel', '#5a5650', 1, 0.38)
WOOD = lambda: mat('wood', '#9a6232', 0, 0.6)
DARK = lambda: mat('dark', '#1c1612', 0, 0.6)
def glow(col, k=4.0): return mat('glow' + col + str(k), col, 0, 0.5, emit=k * 0.3)   # strengths here are relative: x0.3 keeps the hue
def gloss(col, name=None): return mat(name or ('gloss' + col), col, 0, 0.22, coat=1)
def glass(col): return mat('glass' + col, col, 0, 0.05, trans=1, ior=1.3)

# ------------------------------------------------------------------ shapes
ROOT = None
def _link(ob, m):
  if m: ob.data.materials.append(m)
  ob.parent = ROOT; return ob
def _sel(ob):
  for o in bpy.context.selected_objects: o.select_set(False)
  ob.select_set(True); bpy.context.view_layer.objects.active = ob
def smooth(ob, ang=40):
  _sel(ob)
  try: bpy.ops.object.shade_auto_smooth(angle=math.radians(ang))
  except Exception: bpy.ops.object.shade_smooth()
  return ob
def bevel(ob, w, seg=3, ang=35):
  b = ob.modifiers.new('bev', 'BEVEL'); b.width = w; b.segments = seg; b.limit_method = 'ANGLE'; b.angle_limit = math.radians(ang); b.harden_normals = False
  return ob
def place(ob, loc=(0, 0, 0), rot=(0, 0, 0), scale=None):
  ob.location = loc; ob.rotation_euler = [math.radians(a) for a in rot]
  if scale: ob.scale = scale
  return ob
def cyl(r, d, m, loc=(0, 0, 0), rot=(0, 0, 0), n=40, bev=0.03, r2=None):
  if r2 is None: bpy.ops.mesh.primitive_cylinder_add(vertices=n, radius=r, depth=d)
  else: bpy.ops.mesh.primitive_cone_add(vertices=n, radius1=r, radius2=r2, depth=d)
  ob = bpy.context.object; _link(ob, m); place(ob, loc, rot)
  if bev: bevel(ob, bev)
  return smooth(ob)
def box(sx, sy, sz, m, loc=(0, 0, 0), rot=(0, 0, 0), bev=0.04, seg=3):
  bpy.ops.mesh.primitive_cube_add(size=1); ob = bpy.context.object; ob.scale = (sx, sy, sz)
  _sel(ob); bpy.ops.object.transform_apply(scale=True); _link(ob, m); place(ob, loc, rot)
  if bev: bevel(ob, bev, seg)
  return smooth(ob)
def sph(r, m, loc=(0, 0, 0), scale=(1, 1, 1), rot=(0, 0, 0), seg=40):
  bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=seg // 2, radius=r); ob = bpy.context.object
  _link(ob, m); place(ob, loc, rot, scale); bpy.ops.object.shade_smooth(); return ob
def torus(R, r, m, loc=(0, 0, 0), rot=(0, 0, 0), arc=360, seg=64):
  # a ring, or part of one (arc in degrees), lying in the XY plane
  bm = bmesh.new(); n = max(8, int(seg * arc / 360)); k = 16
  rings = []
  for i in range(n + 1):
    a = math.radians(arc) * i / n; c, s = math.cos(a), math.sin(a); ring = []
    for j in range(k):
      b = 2 * math.pi * j / k; ring.append(bm.verts.new(((R + r * math.cos(b)) * c, (R + r * math.cos(b)) * s, r * math.sin(b))))
    rings.append(ring)
  last = n if arc < 360 else n - 1
  for i in range(n if arc < 360 else n):
    A, B = rings[i], rings[(i + 1) if arc < 360 else (i + 1) % n]
    for j in range(k): bm.faces.new((A[j], A[(j + 1) % k], B[(j + 1) % k], B[j]))
  if arc < 360:
    bm.faces.new(list(reversed(rings[0]))); bm.faces.new(rings[n])
  return _from_bm(bm, m, loc, rot)
def _from_bm(bm, m, loc=(0, 0, 0), rot=(0, 0, 0)):
  me = bpy.data.meshes.new('m'); bm.to_mesh(me); bm.free(); ob = bpy.data.objects.new('o', me)
  bpy.context.scene.collection.objects.link(ob); _link(ob, m); place(ob, loc, rot); return smooth(ob, 60)
def chaikin(pts, it=3):
  for _ in range(it):
    q = []
    for i in range(len(pts)):
      a, b = pts[i], pts[(i + 1) % len(pts)]
      q += [(a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25), (a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75)]
    pts = q
  return pts
def puff(pts, depth, m, loc=(0, 0, 0), rot=(0, 0, 0), bev=0.12, seg=5):
  # a flat outline (x, z) given thickness along y, its edges rounded: a chunky badge shape
  bm = bmesh.new(); vs = [bm.verts.new((x, -depth / 2, z)) for x, z in pts]; f = bm.faces.new(vs)
  r = bmesh.ops.extrude_face_region(bm, geom=[f]); top = [e for e in r['geom'] if isinstance(e, bmesh.types.BMVert)]
  bmesh.ops.translate(bm, verts=top, vec=(0, depth, 0)); bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
  bmesh.ops.triangulate(bm, faces=[x for x in bm.faces if len(x.verts) > 4])
  ob = _from_bm(bm, m, loc, rot); bevel(ob, bev, seg, 30); smooth(ob, 30); return ob
def tube(pts, r, m, cyclic=False):
  cu = bpy.data.curves.new('c', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r; cu.bevel_resolution = 4; cu.use_fill_caps = True
  sp = cu.splines.new('POLY'); sp.points.add(len(pts) - 1)
  for i, p in enumerate(pts): sp.points[i].co = (*p, 1)
  sp.use_cyclic_u = cyclic; ob = bpy.data.objects.new('t', cu); bpy.context.scene.collection.objects.link(ob); return _link(ob, m)
def arc_pts(R, a0, a1, n=40, y=0.0, cx=0.0, cz=0.0):
  return [(cx + R * math.cos(math.radians(a0 + (a1 - a0) * i / n)), y, cz + R * math.sin(math.radians(a0 + (a1 - a0) * i / n))) for i in range(n + 1)]
def cone_tip(at, dirv, r, L, m):
  bpy.ops.mesh.primitive_cone_add(vertices=24, radius1=r, radius2=0, depth=L); ob = bpy.context.object; _link(ob, m)
  d = Vector(dirv).normalized(); ob.rotation_euler = Vector((0, 0, 1)).rotation_difference(d).to_euler(); ob.location = Vector(at) + d * L / 2
  return smooth(ob)

# outlines (x, z), roughly -1..1
def heart(s=1.0, n=64): return [(s * 16 * math.sin(t) ** 3 / 17, s * (13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t)) / 17) for t in [2 * math.pi * i / n for i in range(n)]]
def star(n=5, r1=1.0, r2=0.45, rot=90): return [((r1 if i % 2 == 0 else r2) * math.cos(math.radians(rot + 180 * i / n)), (r1 if i % 2 == 0 else r2) * math.sin(math.radians(rot + 180 * i / n))) for i in range(2 * n)]
def drop(s=1.0, n=64): return [(s * 0.78 * math.sin(t) * math.sin(t / 2) ** 0.9, s * (math.cos(t) * 0.95)) for t in [2 * math.pi * i / n for i in range(n)]]
BOLT = [(0.2, 1.0), (-0.55, -0.08), (-0.05, -0.08), (-0.3, -1.0), (0.6, 0.18), (0.1, 0.18), (0.45, 1.0)]
FLAME = chaikin([(0, -1), (0.62, -0.78), (0.78, -0.2), (0.55, 0.35), (0.48, 0.05), (0.22, 0.55), (0.05, 1.05), (-0.2, 0.45), (-0.42, 0.62), (-0.7, 0.05), (-0.75, -0.55)], 3)
def leaf(L=1.0, W=0.42, n=24):
  a = [(L * i / n, W * math.sin(math.pi * i / n) * (1 - 0.3 * i / n)) for i in range(n + 1)]
  return [(x, y) for x, y in a] + [(x, -y) for x, y in reversed(a[1:-1])]

# ------------------------------------------------------------------ pieces
def bullet(m_case=None, m_tip=None, L=1.0, r=0.2, loc=(0, 0, 0), rot=(0, 0, 0)):
  # a cartridge pointing +X, base at the origin, grouped under an empty
  e = bpy.data.objects.new('bullet', None); bpy.context.scene.collection.objects.link(e); e.parent = ROOT
  parts = [cyl(r, L * 0.62, m_case or BRASS(), (L * 0.31, 0, 0), (0, 90, 0), bev=0.02), cyl(r * 1.08, L * 0.07, m_case or BRASS(), (L * 0.035, 0, 0), (0, 90, 0), bev=0.01),
           sph(r * 0.98, m_tip or COPPER(), (L * 0.62, 0, 0), (L * 0.6 / r * 0.55, 1, 1))]
  for p in parts: p.parent = e
  place(e, loc, rot); return e
def gnome(body='#3a6aa8', loc=(0, 0, 0), s=1.0, ghost=None):
  e = bpy.data.objects.new('gnome', None); bpy.context.scene.collection.objects.link(e); e.parent = ROOT
  mb = ghost or gloss(body); mh = ghost or gloss('#c8392e', 'hat'); mf = ghost or mat('skin', '#f0c49a', 0, 0.5); mw = ghost or mat('beard', '#f4efe4', 0, 0.6)
  parts = [cyl(0.42, 0.7, mb, (0, 0, 0.35), r2=0.3, bev=0.06), sph(0.28, mf, (0, 0, 0.92)), sph(0.26, mw, (0, -0.1, 0.76), (1, 0.8, 1.1)),
           cyl(0.32, 0.75, mh, (0, 0, 1.35), r2=0.0, bev=0.02), sph(0.07, mat('nose', '#e89a7a', 0, 0.4) if not ghost else ghost, (0, -0.27, 0.92))]
  for p in parts: p.parent = e
  e.location = loc; e.scale = (s, s, s); return e

# ------------------------------------------------------------------ the icons: each builds around the origin, x right, z up, facing -y
def I_rate():
  cyl(0.85, 0.9, STEEL(), (0, 0, 0), (90, 0, 0), bev=0.06)
  for i in range(6):
    a = math.radians(90 + 60 * i); x, z = 0.5 * math.cos(a), 0.5 * math.sin(a)
    cyl(0.19, 0.2, DARK(), (x, -0.42, z), (90, 0, 0), bev=0.02); cyl(0.13, 0.08, BRASS(), (x, -0.5, z), (90, 0, 0), bev=0.02)
  cyl(0.15, 0.3, DSTEEL(), (0, -0.4, 0), (90, 0, 0), bev=0.03)
  for a0 in (20, 140, 260): tube(arc_pts(1.2, a0, a0 + 75, y=-0.2), 0.055, glow('#ff9a2a', 3))
def I_reload():
  e = box(0.6, 0.38, 1.25, STEEL(), (0, 0, -0.05), (0, -12, 0), bev=0.07)
  box(0.5, 0.3, 0.16, BRASS(), (0.12, 0, 0.62), (0, -12, 0), bev=0.04)
  for z in (-0.35, 0.0, 0.3): box(0.62, 0.05, 0.04, DSTEEL(), (0.0 - z * 0.2, -0.2, z), (0, -12, 0), bev=0.01)
  tube(arc_pts(1.1, 120, 300, y=-0.1), 0.07, glow('#ff9a2a', 3)); cone_tip((1.1 * math.cos(math.radians(300)), -0.1, 1.1 * math.sin(math.radians(300))), (0.87, 0, 0.5), 0.17, 0.32, glow('#ff9a2a', 3))
  tube(arc_pts(1.1, -60, 120, y=-0.1), 0.07, glow('#ff9a2a', 3)); cone_tip((1.1 * math.cos(math.radians(120)), -0.1, 1.1 * math.sin(math.radians(120))), (-0.87, 0, -0.5), 0.17, 0.32, glow('#ff9a2a', 3))
def I_mag():
  box(0.66, 0.38, 1.7, DSTEEL(), (0, 0, 0.0), (0, -8, 0), bev=0.07)
  box(0.8, 0.46, 0.42, mat('ambermag', '#e8a33a', 0.4, 0.3), (0.1, 0, -0.9), (0, -8, 0), bev=0.09)
  box(0.12, 0.42, 1.0, DARK(), (0.1, -0.02, 0.05), (0, -8, 0), bev=0.03)
  for k in range(5): cyl(0.05, 0.2, BRASS(), (0.1 + 0.02 * k, -0.2, -0.32 + k * 0.19), (90, 0, 0), bev=0.0)
  for i in range(3): bullet(L=0.74, r=0.13, loc=(-0.32 + 0.07 * (i % 2) + 0.12 * i, -0.02, 0.9 + i * 0.24), rot=(0, -8, 0))
def I_dmg():
  bullet(mat('dkbrass', '#c88a2a', 1, 0.3), mat('lead', '#8a8a92', 1, 0.35), L=1.9, r=0.34, loc=(-1.0, 0, -0.35), rot=(0, -20, 0))
  puff(star(8, 0.75, 0.38, 0), 0.18, glow('#ff9a2a', 4), (0.78, 0.2, 0.32), (0, 0, 0), bev=0.04)
  puff(star(8, 0.45, 0.22, 22), 0.2, glow('#ffd24d', 5), (0.78, 0.1, 0.32), (0, 0, 0), bev=0.03)
def I_crit():
  for i, (r, c) in enumerate([(1.0, '#f4efe4'), (0.8, '#d83a2e'), (0.6, '#f4efe4'), (0.4, '#d83a2e'), (0.2, '#ffd24d')]):
    cyl(r, 0.14 + 0.03 * i, gloss(c), (0, -0.07 * i, 0), (90, 0, 0), n=64, bev=0.02)
  torus(1.2, 0.05, glow('#ff4a3a', 3), (0, -0.4, 0), (90, 0, 0))
  for a in (0, 90, 180, 270): box(0.42 if a % 180 == 0 else 0.08, 0.08, 0.08 if a % 180 == 0 else 0.42, glow('#ff4a3a', 3), (1.25 * math.cos(math.radians(a)), -0.4, 1.25 * math.sin(math.radians(a))), bev=0.02)
def I_critx():
  bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=0.9); g = bpy.context.object; _link(g, mat('gem', '#ffcd3a', 0.2, 0.12, coat=1, emit=0.4)); g.scale = (1, 0.8, 1.15)
  bm = bmesh.new(); bm.from_mesh(g.data); bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(0, 0, 0), plane_no=(1, 0, 0.3), clear_outer=True); bmesh.ops.holes_fill(bm, edges=bm.edges[:]); bm.to_mesh(g.data); bm.free()
  g.location = (-0.12, 0, -0.05); g.rotation_euler = (0, 0.2, 0)
  bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=0.9); h = bpy.context.object; _link(h, mat('gem', '#ffcd3a')); h.scale = (1, 0.8, 1.15)
  bm = bmesh.new(); bm.from_mesh(h.data); bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(0, 0, 0), plane_no=(-1, 0, -0.3), clear_outer=True); bmesh.ops.holes_fill(bm, edges=bm.edges[:]); bm.to_mesh(h.data); bm.free()
  h.location = (0.28, 0, 0.12); h.rotation_euler = (0, -0.25, 0)
  for p, s in (((0.9, -0.5, 0.9), 0.32), ((-1.0, -0.5, -0.7), 0.24), ((1.1, -0.4, -0.4), 0.18)): puff(star(4, s, s * 0.28), 0.06, glow('#fff3c4', 6), p, bev=0.02)
def I_split():
  bullet(L=1.0, r=0.17, loc=(-1.45, 0, 0))
  for a in (-28, 0, 28):
    tube([(-0.35, -0.05, 0), (0.05, -0.05, 0.35 * math.sin(math.radians(a))), (0.35, -0.05, 0.7 * math.sin(math.radians(a)))], 0.04, glow('#4ad0ff', 3))
    bullet(L=0.8, r=0.13, loc=(0.4, 0, 0.72 * math.sin(math.radians(a))), rot=(0, -a, 0))
  sph(0.12, glow('#ffffff', 6), (-0.38, -0.05, 0))
def I_bounce():
  box(0.22, 0.9, 2.0, STEEL(), (1.05, 0.1, 0), bev=0.05)
  for z in (-0.8, 0.8): sph(0.07, BRASS(), (0.93, -0.25, z))
  tube([(-1.3, -0.1, -0.9), (0.9, -0.1, 0.0), (-1.0, -0.1, 0.85)], 0.045, glow('#4ad0ff', 3))
  puff(star(6, 0.3, 0.12), 0.06, glow('#fff3c4', 6), (0.86, -0.3, 0.0), bev=0.02)
  bullet(L=0.8, r=0.13, loc=(-0.55, -0.1, 0.55), rot=(0, -27.6, 180))
def I_pierce():
  for x in (-0.7, 0.0, 0.7):
    box(0.24, 0.55, 1.8, mat('plank', '#b07a42', 0, 0.65), (x, 0.0, 0), bev=0.04)
    cyl(0.13, 0.6, DARK(), (x, 0, 0), (0, 90, 0), bev=0)
  tube([(-1.5, -0.0, 0), (1.05, -0.0, 0)], 0.035, glow('#4ad0ff', 3)); bullet(L=0.85, r=0.13, loc=(1.0, 0, 0))
def I_size():
  sph(0.28, STEEL(), (-0.95, 0, -0.55)); sph(0.8, STEEL(), (0.45, 0.1, 0.2))
  tube(arc_pts(1.0, 200, 300, y=-0.6, cx=-0.05, cz=0.25), 0.05, glow('#4ad0ff', 3)); cone_tip((0.45, -0.6, -0.62), (0.9, 0, 0.45), 0.14, 0.28, glow('#4ad0ff', 3))
def I_speed():
  bullet(L=1.6, r=0.27, loc=(-0.6, 0, 0))
  for z, x0, L in ((0.45, -1.7, 1.0), (0.0, -1.8, 1.1), (-0.45, -1.6, 0.9), (0.22, -1.4, 0.6), (-0.25, -1.5, 0.7)): tube([(x0, 0.1, z), (x0 + L, 0.1, z)], 0.035, glow('#4ad0ff', 3))
  torus(0.42, 0.03, glow('#4ad0ff', 4), (1.1, 0, 0), (0, 90, 0))
def I_range():
  sph(0.45, glow('#ff9a3a', 4)); puff(star(10, 0.72, 0.44, 0), 0.1, glow('#ffc23a', 3), (0, 0.15, 0), bev=0.03)
  torus(0.92, 0.07, glow('#b07aff', 3), rot=(90, 0, 0)); torus(1.3, 0.05, glow('#8a5aff', 3), rot=(90, 0, 0))
  for a in (45, 135, 225, 315): cone_tip((1.4 * math.cos(math.radians(a)), 0, 1.4 * math.sin(math.radians(a))), (math.cos(math.radians(a)), 0, math.sin(math.radians(a))), 0.14, 0.28, glow('#b07aff', 3))
def I_dur():
  for z in (-1.0, 1.0): cyl(0.78, 0.16, WOOD(), (0, 0, z), bev=0.04)
  for x in (-0.6, 0.6): cyl(0.06, 1.9, WOOD(), (x, 0.3, 0), bev=0.01)
  g = glass('#e8f4ff')
  sph(0.55, g, (0, 0, 0.48), (1, 1, 0.95)); sph(0.55, g, (0, 0, -0.48), (1, 1, 0.95))
  cyl(0.42, 0.42, glow('#b07aff', 1.5), (0, 0, -0.68), r2=0.08, bev=0.02); cyl(0.32, 0.3, glow('#b07aff', 1.5), (0, 0, 0.32), r2=0.02, bev=0.0, rot=(180, 0, 0))
  cyl(0.03, 0.4, glow('#d8b8ff', 3), (0, 0, -0.12), bev=0)
def I_heal():
  puff(heart(1.05), 0.55, gloss('#ff4a4a', 'healred'), (0, 0, -0.1), bev=0.22, seg=6)
  for r in ((0.0, 0), (90, 0)): box(0.42 if r[0] == 0 else 0.13, 0.12, 0.13 if r[0] == 0 else 0.42, mat('white', '#ffffff', 0, 0.3), (0, -0.4, -0.05), bev=0.04)
  puff(leaf(0.8, 0.3), 0.12, gloss('#6ad04a', 'leafg'), (0.15, 0, 0.72), (0, -48, 0), bev=0.05)
  tube([(0.1, 0, 0.6), (0.16, 0, 0.78)], 0.035, mat('stem', '#3e7a2a', 0, 0.5))
def I_fire():
  puff(FLAME, 0.4, glow('#ff6a10', 2.2), bev=0.14, seg=6)
  puff([(x * 0.68, z * 0.62 - 0.32) for x, z in FLAME], 0.5, glow('#ffb02a', 3), (0, -0.05, 0), bev=0.1)
  puff([(x * 0.36, z * 0.33 - 0.58) for x, z in FLAME], 0.6, glow('#fff3b0', 4), (0, -0.1, 0), bev=0.06)
def I_ice():
  m = mat('ice', '#9fe4ff', 0, 0.08, coat=1, trans=0.6, ior=1.31, emit=0.25)
  for (h, a, r, y) in ((1.9, 0, 0.3, 0), (1.35, -32, 0.24, 0.15), (1.45, 30, 0.25, 0.1), (0.9, -62, 0.18, -0.15), (0.85, 60, 0.17, -0.12), (1.0, 12, 0.18, -0.35)):
    d = (math.sin(math.radians(a)), math.cos(math.radians(a))); base = (0, -0.95)
    cyl(r, h, m, (base[0] + d[0] * h / 2, y, base[1] + d[1] * h / 2), (0, a, 0), n=6, bev=0.02)
    cyl(r, r * 1.7, m, (base[0] + d[0] * (h + r * 0.85), y, base[1] + d[1] * (h + r * 0.85)), (0, a, 0), n=6, bev=0.01, r2=0.0)
  sph(0.5, mat('snow', '#eef8ff', 0, 0.7), (0, 0, -1.0), (1.4, 0.8, 0.35))
def I_blood():
  puff(drop(1.15), 0.7, gloss('#c8202c', 'bloodred'), (0, 0, -0.1), bev=0.3, seg=7)
  puff(drop(0.32), 0.24, gloss('#c8202c', 'bloodred'), (0.95, 0, -0.55), bev=0.1); puff(drop(0.22), 0.18, gloss('#c8202c', 'bloodred'), (-0.95, 0, -0.75), bev=0.07)
def I_shock():
  puff(chaikin(BOLT, 1), 0.36, glow('#ffe14a', 2.2), bev=0.1, seg=4)
  for a0, R in ((150, 1.05), (330, 1.05)): tube([(R * math.cos(math.radians(a0 + 8 * i)) + (0.06 if i % 2 else -0.06), -0.2, R * math.sin(math.radians(a0 + 8 * i))) for i in range(8)], 0.035, glow('#9a8cff', 4))
def I_eldmg():
  sph(0.5, glow('#ff7ac0', 3)); torus(0.95, 0.035, glow('#ff9ad0', 3), rot=(90, 0, 0))
  puff([(x * 0.3, z * 0.3) for x, z in FLAME], 0.16, glow('#ff6a10', 2.5), (0, -0.05, 0.95), bev=0.05)
  puff(drop(0.3), 0.2, gloss('#c8202c', 'bloodred'), (-0.95, -0.05, 0), bev=0.08)
  puff([(x * 0.3, z * 0.3) for x, z in chaikin(BOLT, 1)], 0.14, glow('#ffe14a', 2.5), (0.95, -0.05, 0), bev=0.04)
  cyl(0.15, 0.5, mat('ice', '#9fe4ff', 0, 0.08, coat=1, trans=0.6, ior=1.31, emit=0.25), (0, -0.05, -0.95), n=6, bev=0.02)
def I_vit():
  cyl(0.3, 0.95, mat('stemw', '#efe4cc', 0, 0.55), (0, 0, -0.55), r2=0.24, bev=0.08)
  puff([(x * 1.1, z * 0.95) for x, z in heart(1.0)], 0.6, gloss('#d8263a', 'vitred'), (0, 0, 0.35), bev=0.24, seg=6)
  for (x, z, r) in ((-0.45, 0.5, 0.12), (0.35, 0.62, 0.1), (0.0, 0.2, 0.11), (0.55, 0.25, 0.08), (-0.25, 0.85, 0.07)): sph(r, mat('spot', '#fff6e8', 0, 0.4), (x, -0.42, z), (1, 0.4, 1))
def I_shield():
  sh = chaikin([(0, -1.15), (0.85, -0.35), (0.85, 0.85), (0, 1.0), (-0.85, 0.85), (-0.85, -0.35)], 3)
  puff(sh, 0.3, STEEL(), bev=0.08); puff([(x * 0.8, z * 0.8 + 0.02) for x, z in sh], 0.42, glass('#7fc8ff'), (0, -0.04, 0), bev=0.1)
  puff([(x * 0.5, z * 0.5) for x, z in leaf(1.0, 0.45)], 0.1, glow('#bff0ff', 2.5), (-0.25, -0.3, -0.1), (0, -60, 0), bev=0.03)
def I_armor():
  out = chaikin([(-0.95, 0.85), (-0.45, 1.0), (0, 0.78), (0.45, 1.0), (0.95, 0.85), (0.8, 0.0), (0.9, -0.3), (0.7, -1.0), (-0.7, -1.0), (-0.9, -0.3), (-0.8, 0.0)], 2)
  puff(out, 0.45, STEEL(), bev=0.18, seg=5)
  box(0.08, 0.1, 1.6, DSTEEL(), (0, -0.3, -0.1), bev=0.03)
  for z in (-0.25, -0.6): box(1.4, 0.06, 0.06, DSTEEL(), (0, -0.3, z), bev=0.02)
  for (x, z) in ((-0.6, 0.6), (0.6, 0.6), (-0.55, -0.8), (0.55, -0.8)): sph(0.08, BRASS(), (x, -0.32, z))
def I_move():
  lea = mat('leather', '#7a4a28', 0, 0.55, coat=0.3)
  box(0.62, 0.62, 1.1, lea, (-0.3, 0, 0.15), bev=0.12); box(1.35, 0.66, 0.5, lea, (0.05, 0, -0.55), bev=0.18)
  box(1.45, 0.7, 0.12, DARK(), (0.05, 0, -0.84), bev=0.04); box(0.7, 0.68, 0.14, mat('cuff', '#5a3418', 0, 0.5), (-0.3, 0, 0.72), bev=0.05)
  for k, (a, L, c) in enumerate(((172, 1.05, '#f6f2e8'), (150, 0.95, '#ece6d8'), (128, 0.8, '#e0dccc'))):
    puff(leaf(L, 0.22), 0.1, mat('feather' + c, c, 0, 0.45, coat=0.4), (-0.6, -0.38 - 0.06 * k, 0.25 + 0.14 * k), (0, -a, 0), bev=0.045)
  for z, L in ((-0.25, 0.5), (-0.55, 0.65)): tube([(-1.75, 0.0, z), (-1.75 + L, 0.0, z)], 0.04, glow('#6affb0', 3))
def I_evade():
  for dx, a in ((-0.95, 0.18), (-0.48, 0.38)): gnome(loc=(dx, 0.25, -0.9), ghost=mat('ghost' + str(a), '#b8f0ff', 0, 0.3, emit=0.6, alpha=a))
  gnome(loc=(0.3, 0, -0.9))
  tube([(-1.6, -0.6, 0.15), (1.5, -0.6, 0.15)], 0.03, glow('#ff5a4a', 3)); cone_tip((1.5, -0.6, 0.15), (1, 0, 0), 0.1, 0.22, glow('#ff5a4a', 3))

# ---- supply and spell mods (NOTES 150)
def I_reserve():   # Deep Pockets: a fat leather pouch, flap open, cartridges spilling out of it
  lea = mat('pouch', '#8a5430', 0, 0.55, coat=0.25)
  box(1.3, 0.7, 1.05, lea, (0, 0, -0.25), bev=0.28, seg=5)
  box(1.34, 0.74, 0.12, mat('pstrap', '#5a3418', 0, 0.5), (0, 0, 0.05), bev=0.05)
  box(1.36, 0.2, 0.62, lea, (0, -0.42, 0.42), (-28, 0, 0), bev=0.12)
  sph(0.1, BRASS(), (0, -0.56, 0.18))
  for i, (x, a) in enumerate(((-0.42, -14), (-0.14, -4), (0.14, 6), (0.42, 16))): bullet(L=0.9, r=0.13, loc=(x, -0.05, 0.2), rot=(0, -90 - a, 0))
  for x, z, a in ((-0.95, -0.85, 20), (0.85, -0.88, -30)): bullet(L=0.8, r=0.12, loc=(x, -0.3, z), rot=(0, a, 0))
def I_ammodrop():   # Scavenger: an ammo box with its lid off and a glowing arrow coming down on it
  ol = mat('olive', '#5a6a32', 0, 0.5, coat=0.2)
  box(1.5, 0.8, 0.8, ol, (0, 0, -0.55), bev=0.08); box(1.56, 0.84, 0.1, mat('oliveD', '#3a4420', 0, 0.5), (0, 0, -0.12), bev=0.03)
  for x in (-0.55, 0.55): box(0.08, 0.86, 0.84, mat('oliveD', '#3a4420', 0, 0.5), (x, 0, -0.55), bev=0.02)
  for k in range(6): bullet(L=0.7, r=0.11, loc=(-0.6 + k * 0.24, 0.05, -0.12), rot=(0, -90, 0))
  tube([(0, -0.2, 1.25), (0, -0.2, 0.55)], 0.1, glow('#7fb0ff', 4)); cone_tip((0, -0.2, 0.55), (0, 0, -1), 0.28, 0.4, glow('#7fb0ff', 4))
def I_nadedrop():   # Bandolier: a leather strap across, three grenades hung on it
  tube([(-1.5, 0, 0.9), (-0.5, 0, 0.35), (0.5, 0, -0.1), (1.5, 0, -0.45)], 0.13, mat('band', '#7a4a28', 0, 0.55, coat=0.2))
  for i, (x, z) in enumerate(((-0.75, 0.05), (0.15, -0.38), (1.0, -0.72))):
    sph(0.36, gloss('#6a8a3a', 'nade'), (x, -0.15, z), (1, 1, 1.15))
    for zz in (-0.12, 0.08): torus(0.33, 0.035, DARK(), (x, -0.15, z + zz), (0, 0, 0))
    cyl(0.14, 0.18, DSTEEL(), (x, -0.15, z + 0.44), bev=0.02); torus(0.12, 0.03, BRASS(), (x + 0.18, -0.15, z + 0.5), (0, 90, 0))
def I_spellcd():   # Quick Hands: an hourglass with its sand running fast and glowing
  wd = WOOD()
  for z in (-1.05, 1.05): cyl(0.78, 0.16, wd, (0, 0, z), bev=0.04)
  for a in (45, 135, 225, 315): cyl(0.06, 2.0, wd, (0.62 * math.cos(math.radians(a)), 0.62 * math.sin(math.radians(a)), 0), bev=0.0)
  cyl(0.55, 0.95, glass('#e8f4ff'), (0, 0, 0.5), r2=0.06, bev=0.0); cyl(0.06, 0.95, glass('#e8f4ff'), (0, 0, -0.5), r2=0.55, bev=0.0)
  cyl(0.32, 0.3, glow('#c08bff', 3), (0, 0, 0.35), r2=0.08, bev=0.0); cyl(0.42, 0.25, glow('#c08bff', 3), (0, 0, -0.82), r2=0.2, bev=0.0)
  tube([(0, 0, 0.1), (0, 0, -0.7)], 0.03, glow('#e0c8ff', 5))
  for a0 in (200, 320): tube(arc_pts(1.25, a0, a0 + 70, y=-0.1), 0.05, glow('#c08bff', 3))

def I_weaken():   # Weaken (NOTES 164): a round buckler split by a jagged crack with violet light coming through it, and three stacked pips
  zz = [(0.0, 1.02), (0.14, 0.7), (-0.1, 0.42), (0.16, 0.12), (-0.12, -0.2), (0.12, -0.5), (-0.06, -0.78), (0.04, -1.02)]
  ring = lambda a0, a1, n=28: [(1.0 * math.cos(math.radians(a0 + (a1 - a0) * i / n)), 1.0 * math.sin(math.radians(a0 + (a1 - a0) * i / n))) for i in range(n + 1)]
  L = [(x - 0.09, z) for x, z in zz] + [p for p in ring(272, 88)[1:-1]]
  R = [(x + 0.09, z) for x, z in reversed(zz)] + [p for p in ring(-88, 88)[1:-1]]
  wd = mat('buckler', '#8a5a34', 0, 0.55, coat=0.3)
  puff(L, 0.26, wd, (-0.08, 0, 0), bev=0.07, seg=4); puff(R, 0.26, wd, (0.08, 0, 0), bev=0.07, seg=4)
  for z in (0.48, -0.48):   # iron bands across the planks, broken where the crack runs
    box(0.62, 0.08, 0.13, DSTEEL(), (-0.55, -0.16, z), bev=0.03); box(0.62, 0.08, 0.13, DSTEEL(), (0.57, -0.16, z), bev=0.03)
  tube([(x, 0.02, z) for x, z in zz], 0.1, glow('#b06cff', 4))
  for k in range(3): sph(0.17, glow('#b06cff', 4), (-0.5 + k * 0.5, -0.1, -1.42))

# ---- conditional and trade-off mods (NOTES 258)
def I_close():   # Point Blank: a short barrel right up against a target, the flash between them
  cyl(0.3, 1.2, DSTEEL(), (-1.05, 0, 0), (0, 90, 0), bev=0.05); cyl(0.36, 0.18, STEEL(), (-0.5, 0, 0), (0, 90, 0), bev=0.04); cyl(0.12, 0.2, DARK(), (-0.42, 0, 0), (0, 90, 0), bev=0)
  for i, (r, c) in enumerate([(1.0, '#f4efe4'), (0.75, '#d83a2e'), (0.5, '#f4efe4'), (0.25, '#d83a2e')]): cyl(r, 0.12, gloss(c), (0.95 + 0.03 * i, 0.1 - 0.05 * i, 0), (90, 0, -40), n=64, bev=0.02)
  puff(star(9, 0.55, 0.25, 0), 0.12, glow('#ffb02a', 4), (0.18, -0.35, 0), (0, 0, 0), bev=0.03); puff(star(9, 0.3, 0.14, 20), 0.14, glow('#fff3b0', 5), (0.18, -0.42, 0), bev=0.02)
def I_far():   # Long Shot: a scope, and far down a dotted line a small target
  cyl(0.24, 1.7, DSTEEL(), (-0.6, 0, 0.35), (0, 90, 0), bev=0.04); cyl(0.36, 0.45, DSTEEL(), (0.35, 0, 0.35), (0, 90, 0), r2=0.26, bev=0.04)
  cyl(0.3, 0.06, glass('#9fd8ff'), (0.58, 0, 0.35), (0, 90, 0), bev=0); cyl(0.12, 0.28, STEEL(), (-0.6, 0, 0.66), bev=0.02)
  for k in range(5): sph(0.06, glow('#ff8a5a', 4), (0.75 + 0.2 * k, -0.1, 0.35 - 0.16 * k))
  for i, (r, c) in enumerate([(0.3, '#f4efe4'), (0.2, '#d83a2e'), (0.1, '#f4efe4')]): cyl(r, 0.06, gloss(c), (1.55, -0.03 * i, -0.55), (90, 0, 0), n=48, bev=0.01)
def I_air():   # Airborne: a bullet carried on two feathers, clouds below
  bullet(L=1.3, r=0.24, loc=(-0.55, 0, 0.25), rot=(0, -18, 0))
  for k, a in enumerate((165, 125, 95)): puff(leaf(0.95 - 0.1 * k, 0.2), 0.08, mat('fth' + str(k), ('#f6f2e8', '#ece6d8', '#e0dccc')[k], 0, 0.45, coat=0.4), (-0.45 + 0.12 * k, 0.15 + 0.05 * k, 0.4), (0, -a, 0), bev=0.04)
  for (x, z, r) in ((-0.6, -0.75, 0.32), (-0.2, -0.68, 0.4), (0.25, -0.78, 0.3), (0.6, -0.72, 0.22)): sph(r, mat('cloud', '#eef4ff', 0, 0.7), (x, 0.2, z), (1.2, 0.6, 0.8))
  for z in (0.0, 0.3): tube([(-1.9, -0.2, z - 0.2), (-1.2, -0.2, z + 0.05)], 0.04, glow('#ff8a5a', 3))
def I_slide():   # Slide Shot: a boot skidding flat along the ground, dust thrown up behind it
  lea = mat('leather', '#7a4a28', 0, 0.55, coat=0.3)
  box(1.4, 0.62, 0.45, lea, (0.25, 0, -0.35), (0, 8, 0), bev=0.16); box(0.55, 0.6, 0.75, lea, (-0.2, 0, 0.12), (0, 8, 0), bev=0.12); box(1.5, 0.66, 0.11, DARK(), (0.25, 0, -0.62), (0, 8, 0), bev=0.04)
  box(2.8, 0.9, 0.08, mat('ground', '#8a6a44', 0, 0.8), (0, 0.1, -0.8), bev=0.02)
  for (x, z, r) in ((-1.0, -0.55, 0.22), (-1.3, -0.35, 0.17), (-0.75, -0.3, 0.15), (-1.5, -0.6, 0.12)): sph(r, mat('dust', '#d8c8a8', 0, 0.8), (x, -0.1, z))
  for z in (0.1, 0.4): tube([(-1.6, -0.3, z), (-0.6, -0.3, z)], 0.035, glow('#ff8a5a', 3))
def I_low():   # Cornered: a glass heart, nearly empty, its last bit glowing hot
  hz = heart(1.0); puff(hz, 0.5, glass('#ffd8d8'), (0, 0, 0), bev=0.2, seg=5)
  puff([(x * 0.86, z * 0.86) for x, z in hz if z < -0.35] or [(0, -0.9)], 0.42, glow('#ff3a2a', 3), (0, 0, -0.05), bev=0.06)
  tube([(0.05, -0.32, 0.75), (-0.12, -0.32, 0.45), (0.1, -0.32, 0.2), (-0.05, -0.32, -0.05)], 0.035, mat('crack', '#2a1010', 0, 0.6))
def I_still():   # Steady Aim: a rifle on a bipod, perfectly level, a crosshair at its muzzle
  cyl(0.15, 2.2, DSTEEL(), (-0.1, 0, 0.25), (0, 90, 0), bev=0.03); box(0.7, 0.3, 0.34, WOOD(), (-1.05, 0, 0.12), bev=0.08)
  for a in (-22, 22): cyl(0.05, 0.95, STEEL(), (0.45 + a * 0.012, 0, -0.18), (0, a, 0), bev=0.0)
  torus(0.42, 0.04, glow('#ff8a5a', 3), (1.35, -0.1, 0.25), (90, 0, 0))
  for a in (0, 90, 180, 270): box(0.25 if a % 180 == 0 else 0.05, 0.05, 0.05 if a % 180 == 0 else 0.25, glow('#ff8a5a', 3), (1.35 + 0.42 * math.cos(math.radians(a)), -0.1, 0.25 + 0.42 * math.sin(math.radians(a))), bev=0.01)
def I_giant():   # Giant Slayer: a great horned helmet, a small bullet driven into it
  sph(0.9, STEEL(), (0, 0, 0), (1.05, 0.9, 0.85)); box(1.9, 0.9, 0.18, DSTEEL(), (0, 0, -0.62), bev=0.06)
  for sx in (-1, 1): cyl(0.24, 1.0, mat('horn', '#efe0c0', 0, 0.45, coat=0.3), (sx * 1.05, 0, 0.45), (0, sx * 40, 0), r2=0.02, bev=0.02)
  box(0.12, 0.2, 0.7, DSTEEL(), (0, -0.62, -0.15), bev=0.03)
  bullet(L=0.9, r=0.14, loc=(-1.1, -0.35, 0.55), rot=(0, 20, 0)); puff(star(6, 0.28, 0.1), 0.05, glow('#ff8a5a', 5), (-0.3, -0.75, 0.32), bev=0.02)
def I_head():   # Skull Splitter: a skull with a glowing crack across the crown
  bone = mat('bone', '#efe6d0', 0, 0.5, coat=0.2)
  sph(0.9, bone, (0, 0, 0.2), (1, 0.95, 0.95)); box(0.9, 0.7, 0.5, bone, (0, -0.12, -0.55), bev=0.2)
  for x in (-0.33, 0.33): sph(0.22, DARK(), (x, -0.72, 0.05), (1, 0.5, 1.1))
  sph(0.09, DARK(), (0, -0.82, -0.25), (1, 0.6, 1.3))
  for x in (-0.24, -0.08, 0.08, 0.24): box(0.11, 0.08, 0.16, mat('tooth', '#fff8ea', 0, 0.4), (x, -0.5, -0.72), bev=0.03)
  tube([(-0.55, -0.55, 0.85), (-0.25, -0.75, 0.6), (0.0, -0.8, 0.78), (0.2, -0.8, 0.5), (0.45, -0.7, 0.7)], 0.05, glow('#ff8a5a', 4))
def I_heavy():   # Heavy Rounds: a fat round bowing the plank it rests on
  bullet(mat('dkbrass', '#c88a2a', 1, 0.3), mat('lead', '#8a8a92', 1, 0.35), L=2.1, r=0.5, loc=(-1.0, 0, 0.0), rot=(0, 0, 0))
  for x, a in ((-0.9, 8), (0.9, -8)): box(1.2, 0.8, 0.14, mat('plank', '#b07a42', 0, 0.65), (x, 0, -0.6 - 0.06), (0, a, 0), bev=0.03)
  for x in (-0.25, 0.3): tube([(x, -0.45, -0.55), (x + 0.1, -0.45, -0.75)], 0.03, mat('crack', '#2a1010', 0, 0.6))
  for z in (0.75, 0.95): tube([(-0.6, 0, z), (0.6, 0, z)], 0.03, glow('#e6d27a', 3))
def I_hair():   # Hair Trigger: a trigger and its guard, a single fine glowing hair across it
  out = chaikin([(0.0, 0.6), (0.2, 0.4), (0.25, 0.0), (0.15, -0.5), (-0.15, -0.85), (-0.35, -0.7), (-0.1, -0.35), (-0.05, 0.05), (-0.15, 0.55)], 3)
  puff(out, 0.3, STEEL(), (0, 0, 0), bev=0.08)
  tube(arc_pts(0.95, 190, 350, y=0.05, cx=0.0, cz=-0.05), 0.11, DSTEEL()); box(2.2, 0.4, 0.25, DSTEEL(), (0, 0.05, 0.75), bev=0.06)
  tube([(-1.2, -0.3, -0.1), (1.2, -0.3, -0.3)], 0.015, glow('#fff3b0', 6)); puff(star(6, 0.22, 0.08), 0.04, glow('#e6d27a', 6), (0.2, -0.35, -0.2), bev=0.01)
def I_drum():   # Drum Magazine: a round drum, its face spiral and cartridges on top
  cyl(1.0, 0.6, DSTEEL(), (0, 0, -0.15), (90, 0, 0), n=64, bev=0.06); cyl(0.85, 0.05, STEEL(), (0, -0.32, -0.15), (90, 0, 0), n=64, bev=0.01)
  tube([(0.75 * (1 - t / 40) * math.cos(t * 0.5), -0.36, -0.15 + 0.75 * (1 - t / 40) * math.sin(t * 0.5)) for t in range(40)], 0.03, BRASS())
  cyl(0.18, 0.1, BRASS(), (0, -0.36, -0.15), (90, 0, 0), bev=0.02); box(0.5, 0.45, 0.45, DSTEEL(), (0, 0, 0.95), bev=0.06)
  for i in range(3): bullet(L=0.7, r=0.12, loc=(-0.15 + 0.15 * i, 0, 1.15), rot=(0, -75, 0))
def I_light():   # Speed Loader: a loader holding six rounds nose-down, arrows of speed beside it
  cyl(0.62, 0.28, DSTEEL(), (0, 0, 0.55), n=48, bev=0.05); cyl(0.2, 0.55, STEEL(), (0, 0, 0.95), bev=0.04); sph(0.24, BRASS(), (0, 0, 1.25), (1, 1, 0.6))
  for i in range(6):
    a = math.radians(60 * i); bullet(L=0.9, r=0.14, loc=(0.4 * math.cos(a), 0.4 * math.sin(a), 0.45), rot=(0, 90, 0))
  for x in (-1.0, 1.0): tube([(x, -0.3, 0.7), (x, -0.3, -0.5)], 0.05, glow('#e6d27a', 3)); [cone_tip((x, -0.3, -0.5), (0, 0, -1), 0.13, 0.25, glow('#e6d27a', 3)) for _ in (0,)]

# ---- character mods that work through guns (NOTES 262)
def _pistol(loc=(0, 0, 0), rot=(0, 0, 0), s=1.0):
  e = bpy.data.objects.new('pistol', None); bpy.context.scene.collection.objects.link(e); e.parent = ROOT
  for p in (box(1.2, 0.26, 0.3, DSTEEL(), (0.1, 0, 0.2), bev=0.05), box(0.32, 0.24, 0.75, WOOD(), (-0.32, 0, -0.25), (0, -15, 0), bev=0.08), cyl(0.2, 0.3, STEEL(), (-0.05, 0, 0.12), (90, 0, 0), bev=0.03)): p.parent = e
  e.location = loc; e.rotation_euler = [math.radians(a) for a in rot]; e.scale = (s, s, s); return e
def I_qdraw():   # Quick Draw: a pistol coming up out of its holster, swap arrows round it
  lea = mat('leather', '#7a4a28', 0, 0.55, coat=0.3)
  box(0.6, 0.4, 1.1, lea, (-0.2, 0.1, -0.45), (0, 15, 0), bev=0.14); _pistol((0.15, -0.05, 0.35), (0, -35, 0), 0.9)
  for a0 in (20, 200): tube(arc_pts(1.15, a0, a0 + 120, y=-0.35), 0.06, glow('#6affb0', 3)); 
  cone_tip((1.15 * math.cos(math.radians(140)), -0.35, 1.15 * math.sin(math.radians(140))), (-0.5, 0, -0.87), 0.15, 0.3, glow('#6affb0', 3))
  cone_tip((1.15 * math.cos(math.radians(320)), -0.35, 1.15 * math.sin(math.radians(320))), (0.5, 0, 0.87), 0.15, 0.3, glow('#6affb0', 3))
def I_sling():   # Spellslinger: a pistol, a trail of violet sparks winding round its barrel
  _pistol((-0.1, 0, -0.1), (0, -10, 0), 1.0)
  tube([(-0.6 + 0.12 * t, -0.3 * math.cos(t * 0.9), 0.25 + 0.35 * math.sin(t * 0.9)) for t in range(16)], 0.04, glow('#c08bff', 4))
  for (x, z, r) in ((1.1, 0.6, 0.22), (1.35, 0.15, 0.14), (0.9, 0.95, 0.12)): puff(star(4, r, r * 0.3), 0.05, glow('#e0c8ff', 5), (x, -0.4, z), bev=0.015)
def I_bloodround():   # Blood Rounds: cartridges of glass, full of blood
  for i, x in enumerate((-0.55, 0.0, 0.55)):
    bullet(glass('#ffe0e0'), gloss('#c8202c', 'bloodred'), L=1.5, r=0.22, loc=(x, 0, -0.75), rot=(0, -90, 0))
    cyl(0.17, 0.7 - 0.12 * i, gloss('#c8202c', 'bloodred'), (x, 0, -0.4 - 0.06 * i), bev=0.02)
  puff(drop(0.28), 0.2, gloss('#c8202c', 'bloodred'), (0.0, -0.1, 0.95), bev=0.08)
def I_holster():   # Holster: a holstered pistol, a little clock face beside it
  lea = mat('leather', '#7a4a28', 0, 0.55, coat=0.3)
  box(0.7, 0.45, 1.3, lea, (-0.25, 0, -0.2), (0, 12, 0), bev=0.16); box(0.75, 0.5, 0.12, mat('pstrap', '#5a3418', 0, 0.5), (-0.2, 0, 0.25), (0, 12, 0), bev=0.04)
  box(0.32, 0.24, 0.6, WOOD(), (-0.38, 0, 0.6), (0, 12, 0), bev=0.08)
  cyl(0.5, 0.12, gloss('#f4efe4'), (0.75, -0.1, 0.1), (90, 0, 0), n=48, bev=0.03); torus(0.5, 0.04, BRASS(), (0.75, -0.17, 0.1), (90, 0, 0))
  box(0.05, 0.04, 0.32, DARK(), (0.75, -0.2, 0.23), bev=0.01); box(0.24, 0.04, 0.05, DARK(), (0.85, -0.2, 0.1), bev=0.01)
def I_adren():   # Adrenaline: a heart with a jolt through it
  puff(heart(0.95), 0.5, gloss('#d8263a', 'vitred'), (0, 0, 0), bev=0.2, seg=5)
  puff(chaikin(BOLT, 1), 0.2, glow('#ffe14a', 3), (0.05, -0.32, 0.0), bev=0.05)
  for (x, z) in ((-1.15, 0.5), (1.15, 0.45)): tube([(x - 0.2, -0.2, z), (x, -0.2, z + 0.15), (x + 0.15, -0.2, z - 0.1)], 0.035, glow('#ff8a5a', 3))

# ---- element payoffs (NOTES 261)
def I_kindle():   # Kindling: a little stack of split sticks catching
  for i, (x, z, a) in enumerate(((-0.35, -0.55, 25), (0.35, -0.55, -25), (0.0, -0.75, 90), (-0.1, -0.35, 60), (0.15, -0.38, -60))): cyl(0.1, 1.3, WOOD(), (x, 0.05 * i, z), (0, a, 0), n=8, bev=0.02)
  puff([(x * 0.7, z * 0.7 + 0.3) for x, z in FLAME], 0.3, glow('#ff6a10', 2.4), (0, -0.25, 0), bev=0.1)
  puff([(x * 0.4, z * 0.4 + 0.15) for x, z in FLAME], 0.36, glow('#ffd23a', 3.5), (0, -0.3, 0), bev=0.06)
def I_brittle():   # Brittle: a block of ice, cracked through
  m = mat('ice', '#9fe4ff', 0, 0.08, coat=1, trans=0.6, ior=1.31, emit=0.25)
  box(1.3, 1.0, 1.3, m, (0, 0, 0), (0, 0, 12), bev=0.1)
  tube([(-0.55, -0.55, 0.6), (-0.15, -0.6, 0.2), (0.1, -0.6, 0.35), (0.25, -0.62, -0.1), (0.6, -0.6, -0.45)], 0.04, glow('#ffffff', 5))
  for (x, z, r) in ((0.95, -0.7, 0.12), (1.1, -0.5, 0.08), (-0.95, -0.75, 0.1)): cyl(r, r * 2.2, m, (x, -0.3, z), (0, 30, 0), n=5, bev=0.01)
def I_hemo():   # Hemorrhage: a jagged slash, drops running from it
  puff([(-0.9, 0.55), (-0.5, 0.25), (-0.2, 0.42), (0.15, 0.05), (0.45, 0.2), (0.9, -0.3), (0.4, -0.05), (0.1, -0.15), (-0.25, 0.2), (-0.55, 0.05)], 0.16, gloss('#8a1018', 'wound'), (0, 0, 0.3), bev=0.05)
  for (x, z, s2) in ((-0.3, -0.35, 0.3), (0.25, -0.55, 0.26), (0.65, -0.75, 0.2)): puff(drop(s2), 0.2, gloss('#c8202c', 'bloodred'), (x, -0.15, z), bev=0.08)
def I_overload():   # Overload: one bolt splitting into three
  puff(chaikin(BOLT, 1), 0.3, glow('#ffe14a', 2.2), (-0.55, 0, 0.1), bev=0.08, seg=4)
  for a in (-35, 0, 35):
    pts = [(-0.1, -0.1, 0.1)]; x, z = -0.1, 0.1
    for k in range(5): x += 0.22; z += 0.22 * math.tan(math.radians(a)) + (0.08 if k % 2 else -0.08); pts.append((x, -0.1, z))
    tube(pts, 0.05, glow('#9a8cff', 4)); sph(0.11, glow('#ffffff', 5), pts[-1])
def I_exploit():   # Exploit: a crosshair over three little marks of fire, frost and blood
  torus(0.85, 0.05, glow('#ff9ad0', 3), (0, -0.2, 0), (90, 0, 0))
  for a in (0, 90, 180, 270): box(0.36 if a % 180 == 0 else 0.06, 0.06, 0.06 if a % 180 == 0 else 0.36, glow('#ff9ad0', 3), (1.0 * math.cos(math.radians(a)), -0.2, 1.0 * math.sin(math.radians(a))), bev=0.01)
  puff([(x * 0.28, z * 0.28) for x, z in FLAME], 0.16, glow('#ff6a10', 2.5), (-0.32, 0, 0.18), bev=0.05)
  puff(drop(0.24), 0.16, gloss('#c8202c', 'bloodred'), (0.32, 0, 0.18), bev=0.07)
  cyl(0.12, 0.42, mat('ice', '#9fe4ff', 0, 0.08, coat=1, trans=0.6, ior=1.31, emit=0.25), (0, 0, -0.32), n=6, bev=0.02)

# ---- keystones (NOTES 260): each sits on a carved keystone of violet stone
def keystone():
  out = [(-0.72, 1.05), (0.72, 1.05), (0.5, -1.05), (-0.5, -1.05)]
  puff(out, 0.3, mat('kstone', '#5a4a6e', 0, 0.55, coat=0.3), (0, 0.45, 0), bev=0.1, seg=4)
  puff([(x * 0.86, z * 0.88) for x, z in out], 0.08, mat('kface', '#2e2440', 0, 0.5, coat=0.4), (0, 0.28, 0), bev=0.03)
  tube([(x * 0.93, 0.25, z * 0.95) for x, z in out], 0.03, glow('#d9a8ff', 3), cyclic=True)
def I_k_glass():
  keystone(); g = glass('#dff4ff')
  cyl(0.24, 1.3, g, (0.15, 0, 0.2), (0, 70, 0), r2=0.3, bev=0.04); sph(0.32, g, (-0.45, 0, -0.02))
  for x in (-0.35, 0.25): cyl(0.3, 0.1, WOOD(), (x, -0.32, -0.42), (90, 0, 0), bev=0.02)
  tube([(0.2, -0.32, 0.25), (0.35, -0.32, 0.1), (0.3, -0.32, -0.05)], 0.02, glow('#ffffff', 5))
def I_k_bottom():
  keystone()
  tube([(0.6 * math.sin(t), -0.2, 0.25 + 0.28 * math.sin(2 * t)) for t in [2 * math.pi * i / 64 for i in range(64)]], 0.08, glow('#d9a8ff', 3), cyclic=True)
  for i in range(5): bullet(L=0.5, r=0.08, loc=(-0.5 + 0.25 * i, -0.3, -0.75), rot=(0, -90, 0))
def I_k_through():
  keystone()
  for x in (-0.4, 0.05, 0.5): box(0.12, 0.4, 0.9, mat('plank', '#b07a42', 0, 0.65), (x, -0.1, 0.1), bev=0.03)
  tube([(-1.0, -0.2, 0.1), (0.75, -0.2, 0.1), (1.0, -0.2, 0.6)], 0.035, glow('#4ad0ff', 3)); bullet(L=0.55, r=0.09, loc=(0.85, -0.2, 0.45), rot=(0, -60, 0))
def I_k_sat():
  keystone()
  cyl(0.55, 0.7, glass('#eef6ff'), (0, -0.1, -0.25), r2=0.35, bev=0.03); cyl(0.14, 0.35, glass('#eef6ff'), (0, -0.1, 0.25), bev=0.02)
  for (x, z, c) in ((-0.2, -0.35, '#ff7a1a'), (0.2, -0.4, '#7fd8ff'), (0.0, -0.1, '#e0303a'), (0.15, -0.15, '#9a8cff')): sph(0.17, glow(c, 3), (x, -0.1, z))
  for (x, z, c) in ((-0.3, 0.75, '#ff7a1a'), (0.3, 0.85, '#9a8cff'), (0.0, 0.6, '#7fd8ff')): puff(drop(0.15), 0.1, glow(c, 3), (x, -0.25, z), bev=0.03)
def I_k_cull():
  keystone()
  cyl(0.05, 1.8, WOOD(), (0.15, -0.2, -0.05), (0, 18, 0), bev=0.0)
  blade = chaikin([(0.4, 0.85), (-0.2, 0.95), (-0.75, 0.7), (-0.95, 0.35), (-0.55, 0.55), (-0.1, 0.65), (0.35, 0.62)], 2)
  puff(blade, 0.06, STEEL(), (0, -0.25, 0), bev=0.02); tube([(x, -0.3, z - 0.02) for x, z in blade[2:9]], 0.015, glow('#d9a8ff', 4))
def I_k_marks():
  keystone(); bone = mat('bone', '#efe6d0', 0, 0.5, coat=0.2)
  sph(0.38, bone, (0, -0.15, 0.1)); box(0.4, 0.3, 0.22, bone, (0, -0.2, -0.22), bev=0.08)
  for x in (-0.14, 0.14): sph(0.09, DARK(), (0, -0.45, 0.06) if False else (x, -0.46, 0.06), (1, 0.5, 1.1))
  torus(0.62, 0.035, glow('#ffd24d', 4), (0, -0.4, 0.05), (90, 0, 0))
  for a in (0, 90, 180, 270): box(0.3 if a % 180 == 0 else 0.05, 0.05, 0.05 if a % 180 == 0 else 0.3, glow('#ffd24d', 4), (0.75 * math.cos(math.radians(a)), -0.4, 0.05 + 0.75 * math.sin(math.radians(a))), bev=0.01)
def I_k_mom():
  keystone()
  for i, x in enumerate((-0.45, 0.0, 0.45)): puff([(-0.18, 0.4), (0.22, 0.0), (-0.18, -0.4), (-0.02, -0.4), (0.38, 0.0), (-0.02, 0.4)], 0.14, glow('#ffb347', 2 + i), (x, -0.25, 0.05), bev=0.03)
  for z in (-0.65, 0.75): tube([(-0.8, -0.25, z), (0.6, -0.25, z)], 0.03, glow('#ffb347', 3))
def I_k_focus():   # Focus: a bullseye with three hits stacked in its middle
  keystone()
  for i, (r, c) in enumerate([(0.62, '#f4efe4'), (0.46, '#d83a2e'), (0.3, '#f4efe4'), (0.15, '#d83a2e')]): cyl(r, 0.08, gloss(c), (0, -0.05 - 0.04 * i, 0.05), (90, 0, 0), n=48, bev=0.015)
  for k, (dx, dz) in enumerate(((0.0, 0.05), (0.07, 0.1), (-0.06, 0.0))): sph(0.07, glow('#ffd24d', 4 + k), (dx, -0.3 - 0.02 * k, dz))
  for z in (0.85, -0.75): tube([(-0.45, -0.3, z), (0.45, -0.3, z)], 0.03, glow('#d9a8ff', 3))
def I_k_spin():
  keystone()
  for i in range(6):
    a = math.radians(60 * i); cyl(0.11, 1.4, DSTEEL(), (0.3 * math.cos(a), -0.2 + 0.3 * math.sin(a) * 0.4, 0.05 + 0.3 * math.sin(a)), (0, 90, 0), bev=0.02)
  cyl(0.42, 0.14, STEEL(), (-0.45, -0.2, 0.05), (0, 90, 0), bev=0.03); cyl(0.42, 0.14, STEEL(), (0.45, -0.2, 0.05), (0, 90, 0), bev=0.03)
  for a0 in (40, 220): tube(arc_pts(0.75, a0, a0 + 100, y=-0.5), 0.04, glow('#d9a8ff', 4))

# ---- items (NOTES 126): the Lectern's two resources
def I_binding():   # a Myconid Binding: a knot of pale mycelium cord with little caps growing on it
  m = mat('cord', '#e8dcc0', 0, 0.55, coat=0.2)
  for k in range(3):
    a0 = k * 120
    tube([(0.55 * math.cos(math.radians(a0 + t * 9)) + 0.35 * math.cos(math.radians(a0 + 60)), 0.25 * math.sin(math.radians(t * 18)), 0.55 * math.sin(math.radians(a0 + t * 9)) + 0.35 * math.sin(math.radians(a0 + 60))) for t in range(41)], 0.11, m)
  for (x, z, r, c) in ((0.55, 0.62, 0.17, '#c86a3a'), (-0.62, 0.45, 0.13, '#d8a24a'), (0.15, -0.78, 0.15, '#c86a3a'), (-0.35, -0.55, 0.1, '#e8c070')):
    cyl(0.04, 0.16, mat('stalk', '#f2e8d0', 0, 0.5), (x, -0.2, z - 0.06), bev=0); sph(r, gloss(c, 'cap' + c), (x, -0.2, z + 0.04), (1, 1, 0.55))
  sph(0.16, glow('#bfff9a', 2.5), (0, -0.05, 0))
def I_shard():   # a Psiloshard: a blue-violet crystal shard that glows from inside
  m = mat('shard', '#9a7aff', 0, 0.06, coat=1, trans=0.55, ior=1.45, emit=0.6)
  cyl(0.42, 1.8, m, (0, 0, 0.1), (0, 8, 0), n=6, bev=0.02); cyl(0.42, 0.7, m, (0.06, 0, 1.25), (0, 8, 0), n=6, bev=0.01, r2=0.0)
  cyl(0.26, 1.0, m, (-0.5, 0.1, -0.35), (0, -28, 0), n=6, bev=0.02); cyl(0.26, 0.45, m, (-0.77, 0.1, 0.23), (0, -28, 0), n=6, bev=0.01, r2=0.0)
  cyl(0.2, 0.7, m, (0.5, 0.1, -0.5), (0, 32, 0), n=6, bev=0.02); cyl(0.2, 0.35, m, (0.73, 0.1, -0.08), (0, 32, 0), n=6, bev=0.01, r2=0.0)
  sph(0.5, mat('rock', '#4a4048', 0, 0.8), (0, 0.1, -1.0), (1.5, 0.9, 0.4))
  for (x, z, s2) in ((0.9, 0.9, 0.22), (-0.9, 1.0, 0.16)): puff(star(4, s2, s2 * 0.28), 0.05, glow('#e0d0ff', 5), (x, -0.4, z), bev=0.015)
HUE.update({'binding': '#bfff9a', 'shard': '#9a7aff'})
HUE.update({'qdraw': '#8affc1', 'sling': '#c08bff', 'bloodround': '#e0303a', 'holster': '#e8c070', 'adren': '#ff8a5a'})
HUE.update({'kindle': '#ff7a1a', 'brittle': '#7fd8ff', 'hemo': '#e0303a', 'overload': '#9a8cff', 'exploit': '#ff9ad0'})
HUE.update({k: '#ff8a5a' for k in ('close', 'far', 'air', 'slide', 'low', 'still', 'giant', 'head')}); HUE.update({k: '#e6d27a' for k in ('heavy', 'hair', 'drum', 'light')}); HUE.update({k: '#d9a8ff' for k in ('k_glass', 'k_bottom', 'k_through', 'k_sat', 'k_cull', 'k_marks', 'k_mom', 'k_focus', 'k_spin')})
ICONS = {k[2:]: v for k, v in globals().items() if k.startswith('I_')}

# ------------------------------------------------------------------ render
def setup(hue):
  bpy.ops.wm.read_factory_settings(use_empty=True); _M.clear()
  sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.samples = 48; sc.cycles.device = 'CPU'; sc.cycles.use_denoising = True
  sc.render.resolution_x = sc.render.resolution_y = SIZE; sc.render.film_transparent = True
  sc.view_settings.view_transform = 'Standard'; sc.view_settings.look = 'None'
  sc.world = bpy.data.worlds.new('w'); sc.world.use_nodes = True; bg = sc.world.node_tree.nodes['Background']; bg.inputs[0].default_value = (0.55, 0.6, 0.55, 1); bg.inputs[1].default_value = 0.55
  def light(name, kind, energy, loc, col=(1, 1, 1), size=3):
    L = bpy.data.objects.new(name, bpy.data.lights.new(name, kind)); L.data.energy = energy; L.data.color = col
    if kind == 'AREA': L.data.size = size
    L.location = loc; d = (Vector((0, 0, 0)) - Vector(loc)).normalized(); L.rotation_euler = Vector((0, 0, -1)).rotation_difference(d).to_euler(); sc.collection.objects.link(L)
  light('key', 'AREA', 900, (-4, -5, 5), (1, 0.95, 0.88), 4)
  light('fill', 'AREA', 220, (5, -4, 0), (0.85, 0.92, 1), 5)
  light('rim', 'AREA', 1400, (2, 5, 3), tuple(hx(hue)[:3]), 3)
  light('rim2', 'AREA', 700, (-4, 4, -1), tuple(hx(hue)[:3]), 3)
  global ROOT
  ROOT = bpy.data.objects.new('root', None); sc.collection.objects.link(ROOT)
  return sc
def frame(sc):
  ROOT.rotation_euler = (math.radians(-8), 0, math.radians(-18)); bpy.context.view_layer.update()
  lo, hi = Vector((1e9,) * 3), Vector((-1e9,) * 3)
  dg = bpy.context.evaluated_depsgraph_get()
  for ob in sc.objects:
    if ob.type not in ('MESH', 'CURVE'): continue
    ev = ob.evaluated_get(dg)
    try: me = ev.to_mesh()
    except Exception: continue
    for v in me.vertices:
      w = ev.matrix_world @ v.co; lo = Vector(map(min, lo, w)); hi = Vector(map(max, hi, w))
    ev.to_mesh_clear()
  c = (lo + hi) / 2; ext = max(hi.x - lo.x, hi.z - lo.z)
  cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam
  cam.data.type = 'ORTHO'; cam.data.ortho_scale = ext * 1.12; cam.location = (c.x, c.y - 20, c.z); cam.rotation_euler = (math.radians(90), 0, 0)
def run():
  os.makedirs(OUT, exist_ok=True)
  for k, fn in ICONS.items():
    if ONLY and k not in ONLY: continue
    sc = setup(HUE[k]); fn(); frame(sc)
    sc.render.filepath = os.path.join(OUT, k + '.png'); bpy.ops.render.render(write_still=True); print('icon', k)
if __name__ == '__main__': run()
