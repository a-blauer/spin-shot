import json,sys
VIEWS={'kingsroad':[(200,-8800,150,-600,-5000,500),(200,-10250,150,-600,-5000,500),(450,7400,150,450,10500,700),(-1000,-3000,150,2000,2000,300)],
 'gate':[(0,-8300,150,0,-2000,700),(2600,-4600,150,0,0,900),(0,-1500,150,0,-9000,200),(0,1000,150,0,6000,400)],
 'reed':[(0,-8850,150,0,-3000,500),(0,-3600,150,0,2000,500),(-1000,-2400,150,2600,-900,250),(0,2000,150,0,7000,400)]}
key=sys.argv[1]; S=["~VM(false);NOE();F(0.5);await new Promise(r=>setTimeout(r,1500));window.__q=[];"]
for v in VIEWS[key]: S.append("L(%s);S(3);{const r=g.renderer||(g.R&&g.R.renderer)||window.__renderer;r.info.autoReset=false;r.info.reset();g.render();window.__q.push([r.info.render.calls,Math.round(r.info.render.triangles/1000)]);r.info.autoReset=true;}"%','.join(map(str,v)))
S.append("~return window.__q;")
json.dump(S,open('/tmp/w11/tri_%s.json'%key,'w'))
