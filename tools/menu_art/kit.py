# (NOTES 399) the scenes behind the menus: the game's own props (ply/, from export.py) set out in Blender and lit warmly. One unit is a metre; a gnome is 1.6.
import bpy, numpy as np, math, os, sys, random
from mathutils import Vector, Matrix, Euler
HERE = os.path.dirname(os.path.abspath(__file__)); _mesh = {}; _mat = {}
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True); _mesh.clear(); _mat.clear()
def srgb(h):
    h = h if isinstance(h, int) else int(h.lstrip('#'), 16); c = [((h >> s) & 255) / 255 for s in (16, 8, 0)]
    return [x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c]
def nt(m): return m.node_tree.nodes, m.node_tree.links
def vmat(rough=0.75, glow=0.0, ao=True, sat=1.0, val=1.0):   # painted by its vertex colours, darker in the creases
    k = ('v', rough, glow, ao, sat, val)
    if k in _mat: return _mat[k]
    m = bpy.data.materials.new('v'); m.use_nodes = True; N, L = nt(m); b = N['Principled BSDF']; a = N.new('ShaderNodeVertexColor'); a.layer_name = 'Col'; out = a.outputs[0]
    if sat != 1 or val != 1: h = N.new('ShaderNodeHueSaturation'); h.inputs['Saturation'].default_value = sat; h.inputs['Value'].default_value = val; L.new(out, h.inputs['Color']); out = h.outputs[0]
    if ao: o = N.new('ShaderNodeAmbientOcclusion'); o.inputs['Distance'].default_value = 0.25; o.samples = 4; mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs[0].default_value = 0.6; L.new(out, mx.inputs[6]); L.new(o.outputs['AO'], mx.inputs[7]); out = mx.outputs[2]
    L.new(out, b.inputs['Base Color']); b.inputs['Roughness'].default_value = rough; b.inputs['Specular IOR Level'].default_value = 0.25
    if glow: L.new(a.outputs[0], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = glow
    _mat[k] = m; return m
def cmat(col, rough=0.7, glow=0.0, metal=0.0, alpha=1.0, bump=0.0, scale=8.0):
    k = ('c', str(col), rough, glow, metal, alpha, bump, scale)
    if k in _mat: return _mat[k]
    m = bpy.data.materials.new('c'); m.use_nodes = True; N, L = nt(m); b = N['Principled BSDF']; c = srgb(col); b.inputs['Base Color'].default_value = (*c, 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal; b.inputs['Specular IOR Level'].default_value = 0.3
    if glow: b.inputs['Emission Color'].default_value = (*c, 1); b.inputs['Emission Strength'].default_value = glow
    if alpha < 1: b.inputs['Alpha'].default_value = alpha
    if bump: n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = scale; n.inputs['Detail'].default_value = 3; bp = N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = bump; L.new(n.outputs[0], bp.inputs['Height']); L.new(bp.outputs[0], b.inputs['Normal'])
    _mat[k] = m; return m
def wood(col=0x8a5a32, dark=0x5a3820, light=0xa8733f, scale=1.0, along='X', rough=0.62, seed=0.0):   # painted planks: broad brushed grain, dark lines, each piece its own shade
    k = ('w', col, dark, light, scale, along, rough, seed)
    if k in _mat: return _mat[k]
    m = bpy.data.materials.new('w'); m.use_nodes = True; N, L = nt(m); b = N['Principled BSDF']; tc = N.new('ShaderNodeTexCoord'); mp = N.new('ShaderNodeMapping'); st = {'X': (0.35, 5, 5), 'Y': (5, 0.35, 5), 'Z': (5, 5, 0.35)}[along]; mp.inputs['Scale'].default_value = [s * scale for s in st]
    oi = N.new('ShaderNodeObjectInfo'); add = N.new('ShaderNodeVectorMath'); add.operation = 'ADD'; cmb = N.new('ShaderNodeCombineXYZ'); mul = N.new('ShaderNodeMath'); mul.operation = 'MULTIPLY'; mul.inputs[1].default_value = 37; L.new(oi.outputs['Random'], mul.inputs[0]); [L.new(mul.outputs[0], cmb.inputs[i]) for i in range(3)]
    L.new(tc.outputs['Object'], add.inputs[0]); L.new(cmb.outputs[0], add.inputs[1]); L.new(add.outputs[0], mp.inputs[0])
    n1 = N.new('ShaderNodeTexNoise'); n1.inputs['Scale'].default_value = 1.6; n1.inputs['Detail'].default_value = 5; n1.inputs['Distortion'].default_value = 0.6; L.new(mp.outputs[0], n1.inputs['Vector'])
    r = N.new('ShaderNodeValToRGB'); e = r.color_ramp.elements; e[0].position = 0.32; e[0].color = (*srgb(dark), 1); e[1].position = 0.72; e[1].color = (*srgb(light), 1); q = e.new(0.42); q.color = (*srgb(col), 1); q = e.new(0.58); q.color = (*srgb(col), 1); L.new(n1.outputs[0], r.inputs[0])
    hs = N.new('ShaderNodeHueSaturation'); mr = N.new('ShaderNodeMapRange'); mr.inputs[3].default_value = 0.8; mr.inputs[4].default_value = 1.16; L.new(oi.outputs['Random'], mr.inputs[0]); L.new(mr.outputs[0], hs.inputs['Value']); L.new(r.outputs[0], hs.inputs['Color'])
    o = N.new('ShaderNodeAmbientOcclusion'); o.inputs['Distance'].default_value = 0.12; o.samples = 4; mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs[0].default_value = 0.75; L.new(hs.outputs[0], mx.inputs[6]); L.new(o.outputs['AO'], mx.inputs[7]); L.new(mx.outputs[2], b.inputs['Base Color'])
    bp = N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = 0.22; bp.inputs['Distance'].default_value = 0.02; L.new(n1.outputs[0], bp.inputs['Height']); L.new(bp.outputs[0], b.inputs['Normal']); b.inputs['Roughness'].default_value = rough; b.inputs['Specular IOR Level'].default_value = 0.3
    _mat[k] = m; return m
def link(o): bpy.context.scene.collection.objects.link(o); return o
def ply(name):
    if name in _mesh: return _mesh[name]
    f = open(f'{HERE}/ply/{name}.ply', 'rb'); nv = nf = 0
    while True:
        l = f.readline().decode().split()
        if l[0] == 'element': nv, nf = (int(l[2]), nf) if l[1] == 'vertex' else (nv, int(l[2]))
        if l[0] == 'end_header': break
    V = np.frombuffer(f.read(nv * 15), dtype=[('p', '<f4', 3), ('c', 'u1', 3)]); F = np.frombuffer(f.read(nf * 13), dtype=[('n', 'u1'), ('i', '<i4', 3)])
    p, col, I = V['p'], V['c'], F['i']; _, first, inv = np.unique(np.concatenate([np.round(p * 20).astype('i4'), col.astype('i4') // 6], 1), axis=0, return_index=True, return_inverse=True); I = inv.ravel()[I]; p, col = p[first], col[first]; nv = len(p)   # one point where the game has several, or the caps shade black
    A = p[I]; I = I[np.linalg.norm(np.cross(A[:, 1] - A[:, 0], A[:, 2] - A[:, 0]), axis=1) > 1e-5]; co = np.stack([p[:, 0], -p[:, 2], p[:, 1]], 1) * 0.01; me = bpy.data.meshes.new(name); ok = (I[:, 0] != I[:, 1]) & (I[:, 1] != I[:, 2]) & (I[:, 0] != I[:, 2]); I = I[ok]; I = I[ok] if len(ok) == len(I) else I; _, pid = np.unique(np.round(p * 20).astype('i4'), axis=0, return_inverse=True); _, one = np.unique(np.sort(pid.ravel()[I], axis=1), axis=0, return_index=True); I = I[np.sort(one)]; nf = len(I)      # a face that is there twice lies in its own shadow, and is black
    me.vertices.add(nv); me.vertices.foreach_set('co', co.astype('f4').ravel()); me.loops.add(nf * 3); me.loops.foreach_set('vertex_index', I.ravel().astype('i4')); me.polygons.add(nf); me.polygons.foreach_set('loop_start', np.arange(0, nf * 3, 3, dtype='i4')); me.polygons.foreach_set('loop_total', np.full(nf, 3, dtype='i4'))
    ca = me.color_attributes.new('Col', 'BYTE_COLOR', 'POINT'); c = np.concatenate([col / 255.0, np.ones((nv, 1))], 1).astype('f4'); ca.data.foreach_set('color_srgb' if SRGB else 'color', c.ravel()); me.update(calc_edges=True); me.validate(); me.polygons.foreach_set('use_smooth', np.ones(len(me.polygons), bool)); me.set_sharp_from_angle(angle=math.radians(18 if name.startswith('mr_') else 42)); _mesh[name] = me; return me
SRGB = True
def put(name, loc=(0, 0, 0), rot=0, s=1.0, mat=None, smooth=None, tilt=(0, 0), h=None, base=True):   # a prop: rot in degrees about z; h: make it this tall
    me = ply(name); o = bpy.data.objects.new(name, me); link(o); co = np.empty(len(me.vertices) * 3, 'f4'); me.vertices.foreach_get('co', co); z = co[2::3]
    if h: s = h / (z.max() - z.min())
    m = mat or vmat()
    if m.name not in [q.name for q in me.materials if q]: o.data = me if not me.materials else me.copy(); o.data.materials.clear(); o.data.materials.append(m)
    o.scale = (s,) * 3 if not hasattr(s, '__len__') else s; o.rotation_euler = Euler((math.radians(tilt[0]), math.radians(tilt[1]), math.radians(rot))); s1 = s if not hasattr(s, '__len__') else s[2]; o.location = (loc[0], loc[1], loc[2] - (z.min() * s1 if base else 0)); return o
def dims(name): me = ply(name); co = np.empty(len(me.vertices) * 3, 'f4'); me.vertices.foreach_get('co', co); co = co.reshape(-1, 3); return co.min(0), co.max(0)
def box(x, y, z, w, d, h, mat, bev=0.02, rot=(0, 0, 0), seg=3, rough=0.0, name='box'):   # its centre at x, y, z
    import bmesh; bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); [setattr(v, 'co', Vector((v.co.x * w, v.co.y * d, v.co.z * h))) for v in bm.verts]
    if rough: bmesh.ops.subdivide_edges(bm, edges=bm.edges[:], cuts=5, use_grid_fill=True); rs = random.Random(hash((x, y, z, w))); [setattr(v, 'co', v.co + Vector([(rs.random() - 0.5) * rough for _ in range(3)])) for v in bm.verts]
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); o = link(bpy.data.objects.new(name, me)); o.location = (x, y, z); o.rotation_euler = Euler([math.radians(a) for a in rot]); me.materials.append(mat)
    if bev: b = o.modifiers.new('b', 'BEVEL'); b.width = bev; b.segments = seg; b.limit_method = 'ANGLE'; [setattr(p, 'use_smooth', True) for p in me.polygons]; w2 = o.modifiers.new('w', 'WEIGHTED_NORMAL')
    return o
def cyl(x, y, z, r, h, mat, rot=(0, 0, 0), n=32, bev=0.0, r2=None):
    bpy.ops.mesh.primitive_cone_add(vertices=n, radius1=r, radius2=r if r2 is None else r2, depth=h, location=(x, y, z), rotation=[math.radians(a) for a in rot]); o = bpy.context.object; o.data.materials.append(mat); [setattr(p, 'use_smooth', len(p.vertices) == 4) for p in o.data.polygons]
    if bev: b = o.modifiers.new('b', 'BEVEL'); b.width = bev; b.segments = 3; b.limit_method = 'ANGLE'
    return o
def ball(x, y, z, r, mat, sc=(1, 1, 1), n=24):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=n, ring_count=n // 2, radius=r, location=(x, y, z)); o = bpy.context.object; o.scale = sc; o.data.materials.append(mat); bpy.ops.object.shade_smooth(); return o
def tube(pts, r, mat, res=6, bez=True):
    c = bpy.data.curves.new('t', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = r; c.bevel_resolution = res // 2; c.use_fill_caps = True; s = c.splines.new('NURBS' if bez else 'POLY'); s.points.add(len(pts) - 1); [setattr(s.points[i], 'co', (*p, 1)) for i, p in enumerate(pts)]
    if bez: s.use_endpoint_u = True; s.order_u = 3; s.resolution_u = 8
    o = link(bpy.data.objects.new('t', c)); c.materials.append(mat); return o
def planks(x0, x1, z0, z1, y, mat, n=8, vert=False, th=0.06, gap=0.012, jit=0.012, seed=1):   # a wall of boards facing -y
    R = random.Random(seed); a, b = (x0, x1) if vert else (z0, z1); cuts = [a]; w = (b - a) / n; [cuts.append(a + w * (i + 1) + (R.random() - 0.5) * w * 0.3 * (i < n - 1)) for i in range(n)]
    for i in range(n):
        c, e = (cuts[i] + cuts[i + 1]) / 2, cuts[i + 1] - cuts[i] - gap
        box(*( (c, y + R.random() * jit, (z0 + z1) / 2, e, th, z1 - z0) if vert else ((x0 + x1) / 2, y + R.random() * jit, c, x1 - x0, th, e)), mat, 0.014)
def floor(x0, x1, y0, y1, z, mat, n=10, seed=2):   # boards running away from the camera
    R = random.Random(seed); w = (x1 - x0) / n
    for i in range(n): box(x0 + w * (i + 0.5), (y0 + y1) / 2, z - 0.04 + R.random() * 0.008, w - 0.012, y1 - y0, 0.08, mat, 0.012)
_leaf = {}
def leafmesh(kind='maple'):
    if kind in _leaf and _leaf[kind].name in bpy.data.meshes: return _leaf[kind]
    P = {'maple': [(0, -.5), (.12, -.2), (.42, -.28), (.32, -.05), (.52, .1), (.28, .14), (.3, .36), (.12, .26), (0, .56), (-.12, .26), (-.3, .36), (-.28, .14), (-.52, .1), (-.32, -.05), (-.42, -.28), (-.12, -.2)], 'oak': [(0, -.5), (.1, -.3), (.24, -.24), (.16, -.08), (.32, .04), (.2, .16), (.28, .34), (.1, .38), (0, .52), (-.1, .38), (-.28, .34), (-.2, .16), (-.32, .04), (-.16, -.08), (-.24, -.24), (-.1, -.3)], 'ivy': [(0, -.4), (.2, -.3), (.42, -.34), (.34, 0), (.18, .1), (0, .5), (-.18, .1), (-.34, 0), (-.42, -.34), (-.2, -.3)]}[kind]
    V = [(0, 0, .06)] + [(x, y, -abs(x) * .22 - max(0, y) * .12) for x, y in P]; n = len(P); me = bpy.data.meshes.new(kind); me.from_pydata(V, [], [(0, 1 + i, 1 + (i + 1) % n) for i in range(n)]); [setattr(p, 'use_smooth', True) for p in me.polygons]; _leaf[kind] = me; return me
def leaf(loc, s, col, rot=None, kind='maple', R=random):
    me = leafmesh(kind).copy(); me.materials.append(cmat(col, 0.6)); o = link(bpy.data.objects.new('leaf', me)); o.location = loc; o.scale = (s,) * 3; o.rotation_euler = rot or Euler((R.random() * 6.28, R.random() * 6.28, R.random() * 6.28)); return o
AUT = ['#e8782a', '#d9541e', '#f0a02c', '#c8401c', '#f2bb3c', '#b8621e']
def garland(p0, p1, sag=0.4, n=60, s=0.16, cols=AUT, kind='maple', seed=1, y=0.0, berries=True, vine='#5a4020', thick=0.09):   # leaves along a hanging vine between two points
    R = random.Random(seed); a, b = Vector(p0), Vector(p1); at = lambda t: a.lerp(b, t) - Vector((0, 0, sag * 4 * t * (1 - t))); tube([at(i / 14) for i in range(15)], 0.018, cmat(vine))
    for i in range(n):
        t = (i + R.random()) / n; q = at(t) + Vector([(R.random() - 0.5) * thick * 2 for _ in range(3)]) + Vector((0, -abs(R.random()) * thick, 0)); leaf(q, s * (0.7 + R.random() * 0.6), R.choice(cols), Euler((math.radians(90 + R.uniform(-45, 45)), R.uniform(-.6, .6), R.uniform(0, 6.28))), kind)
        if berries and i % 6 == 0: ball(q.x, q.y - 0.06, q.z - 0.02, 0.03, cmat('#c8281c', 0.3), n=10)
def lamp(loc, e, col='#ffb050', r=0.08): l = bpy.data.lights.new('p', 'POINT'); l.energy = e; l.color = srgb(col); l.shadow_soft_size = r; o = link(bpy.data.objects.new('p', l)); o.location = loc; return o
def area(loc, look, size, e, col='#ffffff', sy=None):
    l = bpy.data.lights.new('a', 'AREA'); l.energy = e; l.color = srgb(col); l.size = size
    if sy: l.shape = 'RECTANGLE'; l.size_y = sy
    o = link(bpy.data.objects.new('a', l)); o.location = loc; o.rotation_euler = (Vector(look) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); return o
def sun(rot, e, col='#fff0d8', ang=4): l = bpy.data.lights.new('s', 'SUN'); l.energy = e; l.color = srgb(col); l.angle = math.radians(ang); o = link(bpy.data.objects.new('s', l)); o.rotation_euler = [math.radians(a) for a in rot]; return o
def world(col='#2a1a10', e=0.6): w = bpy.data.worlds.new('w'); bpy.context.scene.world = w; w.use_nodes = True; b = w.node_tree.nodes['Background']; b.inputs[0].default_value = (*srgb(col), 1); b.inputs[1].default_value = e
def camera(loc, look, fov=35, ortho=None):
    c = bpy.data.cameras.new('c'); o = link(bpy.data.objects.new('c', c)); o.location = loc; o.rotation_euler = (Vector(look) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); c.sensor_fit = 'HORIZONTAL'
    if ortho: c.type = 'ORTHO'; c.ortho_scale = ortho
    else: c.angle = math.radians(fov)
    bpy.context.scene.camera = o; return o
def project(p):   # where a point falls in the picture, 0 to 1, from the top left
    from bpy_extras.object_utils import world_to_camera_view as w; q = w(bpy.context.scene, bpy.context.scene.camera, Vector(p)); return q.x, 1 - q.y
def render(out, w=1920, h=1080, spp=48, alpha=False, look='Medium High Contrast', expo=0.0, scale=None):
    s = bpy.context.scene; s.render.engine = 'CYCLES'; c = s.cycles; c.device = 'CPU'; c.samples = spp; c.use_adaptive_sampling = True; c.adaptive_threshold = 0.03; c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.max_bounces = 5; c.diffuse_bounces = 3; c.glossy_bounces = 2; c.transparent_max_bounces = 6; c.transmission_bounces = 3; c.caustics_reflective = c.caustics_refractive = False; c.sample_clamp_indirect = 4
    k = scale or float(os.environ.get('SCALE', 1)); s.render.resolution_x = int(w * k); s.render.resolution_y = int(h * k); s.render.film_transparent = alpha; s.view_settings.view_transform = 'Khronos PBR Neutral' if not alpha else 'Standard'; s.view_settings.exposure = expo
    s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA' if alpha else 'RGB'; s.render.filepath = out; s.render.use_persistent_data = False; b = os.environ.get('PART')   # PART=x0,y0,x1,y1 (points of the picture, y down): only that much of it, to be pasted in (part.py)
    if b: x0, y0, x1, y1 = [float(v) for v in b.split(',')]; s.render.use_border = s.render.use_crop_to_border = True; s.render.border_min_x, s.render.border_max_x, s.render.border_min_y, s.render.border_max_y = x0 / w, x1 / w, 1 - y1 / h, 1 - y0 / h
    bpy.ops.render.render(write_still=True)
