# films.py SPEC.json [w h]: several moves of the Leviathan, one after another in one page. SPEC: [[name, pose, move, times, camera, cols, pre], …]; see film.py
import sys, json, subprocess, os
L = json.load(open(sys.argv[1])); w, h = (sys.argv[2:4] + ['480', '290'][len(sys.argv[2:4]):]); st = ["~window.FR=async()=>{const c=__renderer.getContext(),b=new Uint8Array(4);for(let i=0;i<3;i++){await new Promise(r=>requestAnimationFrame(r));c.readPixels(0,0,1,1,c.RGBA,c.UNSIGNED_BYTE,b);}};Object.defineProperty(g.vm,'hidden',{get:()=>true,set(){}});NOE();await new Promise(r=>setTimeout(r,3500));D.bossT=-1;R.begin();R.t=8;R.go(1);R.t=5;R.run=()=>{};S(4)"]; at = []
for q in L:
    name, pose, move, ts, cam = q[:5]; pre = q[6] if len(q) > 6 else ''; k, p = move.split(':', 1); x, y, a = [float(z) for z in pose.split(',')[:3]]; roof = pose.endswith('roof'); at.append(len([s for s in st if not s.startswith('~')]))
    st.append("~R.stop();R.mv=[];R.marks.forEach(m=>m.free());R.marks=[];R.act=1;%s;R.side='%s';R.lv.lay((u)=>{const X=%f+Math.sin(%f)*u,Y=%f+Math.cos(%f)*u;%s},0,30);R.lv.back=0;R.look2=[%f+Math.sin(%f)*3000,%f+Math.cos(%f)*3000];S(30)" % (pre, 'roof' if roof else 'floor', x, a, y, a, "return R.roofLay(X,Y)" if roof else "return [R.w(X,Y,396),new __THREE.Vector3(0,1,0)]", x, a, y, a)); st.append("~R.cast('%s',%s)" % (k, p)); last = 0
    for z in ts.split(' '):
        t, c = (z.split('@') + [cam])[:2]; t = float(t); n = round((t - last) * 60); last = t; st.append("L(%s);S(%d);K();await FR();return [R.mv.map(m=>m.k+m.t.toFixed(2)).join(),R.here()]" % (c, max(0, n)))
json.dump(st, open('/tmp/w24/films_.json', 'w')); env = dict(os.environ, W=w, H=h); r = subprocess.run(['/tmp/w24/run.sh', '/tmp/w24/fs_', '/tmp/w24/films_.json', 'cistern'], env=env, capture_output=True, text=True); print(r.stdout[-2500:])
for i, q in enumerate(L):
    n = len(q[3].split(' ')); cols = str(q[5]) if len(q) > 5 and q[5] else '4'; subprocess.run(['python3', '/tmp/mb/sh.py', f'/tmp/w24/f_{q[0]}.jpg', cols, w] + [f'/tmp/w24/fs_{at[i] + j}.jpg' for j in range(n)], cwd='/tmp/w24', capture_output=True)
