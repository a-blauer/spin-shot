#!/usr/bin/env python3
# Stills of the Gunner's sentry: four sides at eye height, top-down, close-ups, and beside the player's height.
#   python3 r211/turret.py <out>   -> out/<out>.jpg
import json, sys, subprocess
from PIL import Image
out = sys.argv[1]
setup = """(()=>{const g=__dmh; g.descent.setLevel(1); g.descent.enter(1); return 1})()"""
place = """(()=>{const g=__dmh,T=__THREE,P=g.player; for(const e of g.enemies) e.dead=true; g.enemies.length=0; g.descent.toSpawn=0; g.toSpawn=0; P.receiveDamage=()=>{}; g.vm.hidden=true;
 const at=P.pos.clone(); at.y-=92; at.z-=260; const h=g.phys.raycastDown(new T.Vector3(at.x,at.y+200,at.z),600,true); if(h) at.y=h.point.y; window.__t=new __Turret(g,at,true); window.__tp=at; window.__dmhHold=true; const hd=g.hud; const c2=hd.ctx||hd.c; hd.draw=function(){ const x=this.ctx||this.g; if(x&&x.clearRect) x.clearRect(0,0,99999,99999); }; const r0=g.render.bind(g); g.render=(...a)=>{ if(window.__cf) window.__cf(); return r0(...a); }; const st=g.step.bind(g); g.step=()=>{}; return JSON.stringify(at)})()"""
def cam(dx, dy, dz, ty=70, pitchdeg=None):
    return "(()=>{window.__cf=()=>{const g=__dmh,c=g.camera,p=__tp; __t.yawG.rotation.y=0.0; __t.head.rotation.x=%s; c.position.set(p.x+(%f),p.y+(%f),p.z+(%f)); c.lookAt(p.x,p.y+%f,p.z); c.updateMatrixWorld();}; return 1})()" % ('-0.25' if pitchdeg else '0', dx, dy, dz, ty)
views = [('front', 0, 120, 200), ('right', 200, 120, 0), ('back', 0, 120, -200), ('left', -200, 120, 0), ('top', 1, 260, 0), ('close', 95, 135, 110), ('low', -120, 50, 140), ('up', 120, 115, -130)]
steps = [{"wait": 500}, {"js": setup}, {"wait": 6000}, {"js": place}, {"wait": 500}]
for n, dx, dy, dz in views:
    steps += [{"js": cam(dx, dy, dz, pitchdeg=(n == 'up'))}, {"wait": 350}, {"shot": "_t_" + n}]
json.dump({"w": 640, "h": 560, "query": "", "steps": steps}, open('/tmp/_turret.json', 'w'))
r = subprocess.run(['python3', '/tmp/shot_fl2.py', '/tmp/_turret.json'], capture_output=True, text=True, timeout=600)
for l in r.stdout.splitlines() + r.stderr.splitlines():
    if 'pageerror' in l: print(l[:300])
W = Image.new('RGB', (640 * 4, 560 * 2))
for i, (n, *_) in enumerate(views): W.paste(Image.open('out/_t_%s.png' % n).convert('RGB'), ((i % 4) * 640, (i // 4) * 560))
W.save('out/%s.jpg' % out, quality=88); print('out/%s.jpg' % out)
