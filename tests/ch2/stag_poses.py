# contact sheets of his moves: sg.py OUT "name:t1,t2,..." ... (seen from the side he faces, YAW camera round him)
import sys, json; sys.path.insert(0,'/tmp/w1')
from pre import film
import os
yaw=float(os.environ.get('CY','-0.9')); dist=float(os.environ.get('CD','1500')); out=sys.argv[1]
S=["~R.spawnAt=()=>null;g.pickSpawn=()=>null;for(const E of g.enemies)E.dead=E.remove=true;g.spawnOne=()=>null;ST(0.6);R.sSt='loose';for(const H of R.hv)for(const l of H.limb)l.visible=false;for(const b of R.bonds)b.visible=false;R.free&&0;window.SG=(n,t,hart)=>{const Q=hart?(window.HQ=window.HQ||(()=>{const q=new R.stag.constructor({time:1,walk:0,stride:0,hurtT:0},true);q.dress(R.root);return q;})()):R.stag;Q.rise=undefined;Q.set(n?{n,t}:null);Q.from=null;Q.mix=1;Q.tick(0.001);Q.look=null;Q.B.time=1.3;const a=R.w(0,0);R.pose(Q,a,Math.PI);Q.wear(R.root,R.sm);Q.show(true);if(hart)R.stag.show(false);};window.CAM=(yw,d,h,ty)=>{const a=Math.PI+yw;C(Math.sin(a)*d,Math.cos(a)*d,124+h,0,0,124+ty);}"]
for a in sys.argv[2:]:
    n,ts=a.split(':'); hart = n.startswith('*'); n=n.lstrip('*')
    for t in ts.split(','): S.append(f"CAM({yaw},{dist},{float(os.environ.get("CH","430"))},{float(os.environ.get("CT","430"))});SG({json.dumps(n) if n!='-' else 'null'},{t},{str(hart).lower()});F(0.016);SG({json.dumps(n) if n!='-' else 'null'},{t},{str(hart).lower()})")
film(out,S)
