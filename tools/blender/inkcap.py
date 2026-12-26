# Inkcap (Spitter; NOTES 365, resculpted): a tall shaggy bell of a cap melting into ink from the hem up, over a lean stooped
# stalk of a body. Ink runs from the torn hem down its face, chest and forearms; under it a black face with lit eyes and a
# throat that swells when it spits. Long hands held ready before it.
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from hum import *; from hew import *
reset(); parts = []
INK, INK2 = C(0x1b1626), C(0x2e2640); STEM = bark(mix(FLESH(0.8), C(0x6e5a48), 0.25), mix(FLESH(0.6), C(0x3a2a20), 0.5), FLESH(0.92), f=(0.16, 0.025, 0.16), seed=3)
RT = bark(ROOT, ROOT_D, ROOT_L, seed=4, foot=(2, 40, mix(ROOT_D, BLACK, 0.4))); CLAW = flat(C(0x1c1420)); BK = bark(INK2, INK, C(0x3e3454), seed=9)
def inked(p, y0, y1):                                              # ink dried on from the bottom up (hands) or running down
    def f(m, n):
        v = n1(m, (0.25, 0.04, 0.25), 7) * 9; t = (y0 - m.y + v) / max(1, y0 - y1); return BK(m, n) if t > 0.6 else p(m, n)
    return f
BODY = Part('Body', [0, 70, 0]); K = Clay(0.95)
def chest(m, n): return BK(m, n) if m.z > 3 and m.y > 104 + 11 * math.sin(m.x * 0.55 + 1) + 6 * math.sin(m.x * 1.3) else STEM(m, n)
K.limb([(0, 72, -1), (0, 84, -3), (0, 100, -3), (0, 116, 0), (0, 126, 4), (0, 136, 7)], [13, 11.5, 13.5, 15.5, 11.5, 8.6], chest, k=0, wide=(1.12, 1, 0.92))
K.egg((0, 121, 1), (22, 8, 10.5), chest, k=6); K.egg((0, 74, -1), (14.5, 9, 11), RT, k=5); K.egg((0, 126, 12), (9, 9, 7.5), BK, k=4)             # shoulders, hips, the swollen throat
for s in (-1, 1): K.limb([(s * 4, 118, 12.5), (s * 10, 106, 11), (s * 11, 92, 8)], [3.2, 2.6, 1.5], chest, k=3); K.limb([(s * 3, 126, -7), (s * 4, 106, -13), (s * 3, 84, -11)], [3.4, 3.6, 2.4], chest, k=3)
b, bp = K.build(2100, 'body'); BODY.add(b, bp); pj = projector(b)
sore(BODY.add, pj, (12, 104, 10), (0.8, 0, 0.7), 3.4, 5); rot_patch(BODY.add, pj, (-8, 88, -12), (-0.4, 0, -1), 6, 8)
shag(BODY, (0, 76, -1), 14.5, 11, 24, [flat(mix(FLESH(0.6), C(0x3a2a20), 0.35)), flat(ROOT_D), flat(C(0x54502c))], n=16, r=3.2); parts.append(BODY)
for s in (-1, 1): parts.append(leg(s, (9.5, 76, -1), (12, 44, 9), (12, 16, -3), 9.2, RT, toes=3, foot=15, toe=12, toe_r=3.1, spread=8, claw=CLAW, tris=820))
for s in (-1, 1):
    A = arm(s, (21, 121, 1), (30, 98, -5), (24, 80, 18), 7.4, inked(STEM, 98, 84), fingers=3, flen=20, fr=2.2, claw=CLAW, tris=1000, aim=(-0.12, -0.62, 0.8), curl=(-0.15, -0.5, 0.1), fan=0.36); parts.append(A)
    A.add(skin([(s * 24, 79, 17), (s * 24, 71, 18), (s * 24, 66, 18)], [2.0, 1.4, 0.4], sub=1, name='drip'), flat(INK), 24)
HEAD = Part('Head', [0, 128, 3])
face(HEAD, (0, 140, 6), 11.5, 13, 11.5, BK, eye=(5.6, 3.4, 3.7), mouth=(6.2, 4.4, -5.6), teeth=(5, 4.4), neck=[([(0, 126, 3), (0, 134, 5)], [8.5, 9.5])], tris=1200, tooth=flat(C(0xc8b890)))
M = Matrix.Translation(Vector((0, 151, 1))) @ Matrix.Rotation(-0.06, 4, 'X')
bell = lathe([(0, 68), (4, 66.5), (9, 61), (14, 51), (18, 39), (21, 26), (23, 13), (24.5, 2), (26, -7), (24.6, -8.5), (21, -3), (17, 4), (10, 9), (0, 10)], seg=60, name='bell')
def tatter(v):
    a = math.atan2(v.z, v.x); r = math.hypot(v.x, v.z); y = v.y
    if v.y < 6 and r > 20: y -= max(0, 6 - v.y) * 0.09 * (5 + 5 * math.sin(a * 5 + 1) + 4 * math.sin(a * 9 + 2))
    if v.y < 22: y += 15 * max(0, math.sin(a)) ** 3 * (1 - max(0, v.y + 8) / 30)      # drawn up in front, like a hood
    k = 1 + 0.035 * math.sin(a * 8) * (1 - min(1, abs(v.y - 25) / 50)); return Vector((v.x * k, y, v.z * k))
deform(bell, tatter); bell.matrix_world = M; bake_world(bell); decimate(bell, 1500); MI = M.inverted()
def bell_paint(m, n):
    q = MI @ m; a = math.atan2(q.z, q.x); r = math.hypot(q.x, q.z); edge = 15 + 7 * math.sin(a * 5) + 5 * math.sin(a * 11 + 1)
    if q.y < edge: return BK(m, n)
    if q.y < edge + 7: return mix(CAP(0.7), INK, 0.6)
    return mix(CAP(1), C(0x2a120c), 0.35 * max(0, math.sin(a * 16))) if q.y < 52 else mix(CAP(1), FLESH(1), 0.35)
HEAD.add(bell, bell_paint); pc = projector(bell)
for i in range(30):                                                # the shag: curled scales lifting off the bell, in rows
    row = i // 10; a = i * 0.6283 + row * 0.31; y = 24 + row * 13; r = 24 - row * 4.6; p = M @ Vector((math.cos(a) * r, y, math.sin(a) * r)); o = (M.to_3x3() @ Vector((math.cos(a), 0.25, math.sin(a)))).normalized(); h = pc.ray_cast(p + o * 20, -o, 40)
    if h[0] is None: continue
    q = h[0]; dn = Vector((0, -1, 0)); HEAD.add(skin([tuple(q + Vector((0, 4.5, 0)) - o), tuple(q + o * 1.2), tuple(q + o * 4.6 + dn * 5.5)], [(2.9, 1.3), (2.6, 1.1), 0.2], sub=1, name='scale'), flat(mix(CAP(0.8), FLESH(0.7), 0.45) if row else mix(CAP(0.8), FLESH(0.7), 0.25)), 22)
for i, a in enumerate((0.3, 1.2, 1.9, 2.9, 3.9, 4.9, 5.7)):
    p = M @ Vector((math.cos(a) * 25, -5, math.sin(a) * 25)); L = 9 + (i * 5) % 9
    HEAD.add(skin([tuple(p + Vector((0, 4, 0))), tuple(p - Vector((0, L * 0.6, 0))), tuple(p - Vector((0, L, 0)))], [2.6, 1.5, 1.9], sub=1, name='drip'), flat(INK), 34)
rot_patch(HEAD.add, pc, tuple(M @ Vector((-8, 36, -17))), (-0.4, 0.3, -1), 6, 21); parts.append(HEAD)
export('Inkcap', parts, out_path('Inkcap'), height=214)
