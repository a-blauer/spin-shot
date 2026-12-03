#!/usr/bin/env python3
# Stills of a class's spells being cast in first person in a live level.
#   python3 r220/cls_stills.py <out> <class> "<slot>:<ms>,<ms>..." ...     e.g.  gs gunslinger "0:250,600" "3:500,1200,1600"
# Each slot is cast in front of a small frozen crowd; a still is taken that many ms of GAME time after the cast.
import json, sys, subprocess, os
from PIL import Image
out, cls, specs = sys.argv[1], sys.argv[2], sys.argv[3:]
prep = """(()=>{__metaOff(); const M=__meta.Meta,g=__dmh,P=g.player; for(let n=1;n<=15;n++) M.clearLevel(n); let gd=0; while(M.clsLevel('%s')<8&&gd++<6000) M.bump('cls_%s'); M.setCls('%s'); g.descent.setLevel(3); g.descent.enter(1); P.setClass('%s'); P.receiveDamage=()=>{}; g.tip=()=>{}; window.__dmhHold=true; return P.spells.slots.join(',')})()""" % (cls, cls, cls, cls)
crowd = """(()=>{const g=__dmh,P=g.player,T=__THREE; g.toSpawn=g.spawned; for(const E of g.enemies) E.dead=true; __sim(5); P.pitch=0; const f=P.forward(), r=new T.Vector3(-f.z,0,f.x); window.__crowd=[];
 for(let i=0;i<7;i++){ const E=g.spawnEnemy(g.map.enemies[i%%3], P.pos.clone().addScaledVector(f,520+(i%%3)*170).addScaledVector(r,(i-3)*120), false,-1,1,1,0,false); if(E){E.health=E.maxHealth=1e7; window.__crowd.push(E);} }
 __sim(110); for(const E of window.__crowd){ E.baseSpeed=0; E.attackDamage=0; } for(const k in (P.spells.cd||{})) P.spells.cd[k]=0; P.health=P.maxHealth; return window.__crowd.length})()"""
steps = [{"wait": 500}, {"js": prep}, {"wait": 2500}]
# EXT="back,up,side": film from outside instead (camera that far behind, above and beside the player, looking at them), HUD and hands hidden
if os.environ.get('EXT'):
    b, u, sd, *la = [float(x) for x in os.environ['EXT'].split(',')]; lh = la[1] if len(la) > 1 else 0; la = la[0] if la else 120
    steps += [{"js": """(()=>{const g=__dmh,P=g.player,T=__THREE; g.vm.hidden=true; const hd=g.hud; hd.draw=function(){const x=this.g||this.ctx; if(x&&x.clearRect)x.clearRect(0,0,99999,99999)}; const r0=g.render.bind(g); g.render=(...a)=>{ const f=P.forward(), r=new T.Vector3(-f.z,0,f.x), c=g.camera; if(window.__heli&&P.chop){ const h=P.chop.m.position, o=window.__heli; c.position.set(h.x+o[0],h.y+o[1],h.z+o[2]); c.lookAt(h); c.updateMatrixWorld(true); return r0(...a) } c.position.copy(P.pos).addScaledVector(f,-(%f)).addScaledVector(r,%f); c.position.y+=%f; c.lookAt(P.pos.x+f.x*%f,P.pos.y+%f,P.pos.z+f.z*%f); c.updateMatrixWorld(true); return r0(...a) }; return !!g.camera})()""" % (b, sd, u, la, lh, la)}]
names = []
if os.environ.get('NOHUD'): steps += [{"js": "(()=>{const hd=__dmh.hud; hd.draw=function(){const x=this.g||this.ctx; if(x&&x.clearRect)x.clearRect(0,0,99999,99999)}; return 1})()"}]
for sp in specs:
    slot, times = sp.split(':'); times = [int(t) for t in times.split(',')]
    steps += [{"js": crowd % ()}, {"js": "(()=>{const P=__dmh.player; %s return String(P.spells.cast(%s))})()" % ("P.health=P.maxHealth*0.3;" if 'low' in sp else "", slot)}]
    last = 0
    for t in times:
        steps += [{"js": "__sim(%d,%s); 1" % (max(1, round((t - last) * 60 / 1000)), "{fire:true}" if os.environ.get("FIRE") else "{}")}, {"js": "window.__dmhHold=false; 1"}, {"wait": 900}, {"js": "window.__dmhHold=true; 1"}, {"shot": "_c_%s_%s_%d" % (cls, slot, t)}]; names.append("_c_%s_%s_%d" % (cls, slot, t)); last = t
    steps += [{"js": "__sim(600,{}); 1"}]
json.dump({"w": 960, "h": 540, "query": "", "steps": ([{"js": "window.__heli=[%s]; 1" % os.environ['HELI']}] if os.environ.get('HELI') else []) + steps}, open('/tmp/_cls.json', 'w'))
r = subprocess.run(['python3', '/tmp/shot_fl2.py', '/tmp/_cls.json'], capture_output=True, text=True, timeout=900)
for l in (r.stdout + r.stderr).splitlines():
    if 'pageerror' in l or 'Error' in l or l.startswith('js> ') and ('false' in l or ',' in l): print(l[:260])
cols = 3 if len(names) > 4 else 2; rows = (len(names) + cols - 1) // cols
W = Image.new('RGB', (960 * cols, 540 * rows))
for i, n in enumerate(names): W.paste(Image.open('out/%s.png' % n).convert('RGB'), ((i % cols) * 960, (i // cols) * 540))
W.save('out/%s.jpg' % out, quality=86); print('out/%s.jpg' % out)
