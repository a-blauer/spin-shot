import json,sys
V=[(0,-12700,95,0,-7700,500),(-3900,-12900,95,2500,-8200,500),(3900,-8500,95,-3000,-13000,500),(0,-7000,95,0,-2400,5200),(-2800,-4900,95,1500,0,600),(2900,-1200,95,-3000,-4400,600),(0,1500,95,0,-8000,500),(0,5700,95,0,13000,400),(-3300,9600,95,3000,9600,500),(0,13300,95,0,6000,300)]
S=["~VM(false);NOE();R.faceDown(false);R.gateUp(false);F(0.5);await new Promise(r=>setTimeout(r,1500));window.__q=[];"]
for v in V: S.append("~L(%s);S(3);{const r=g.renderer||(g.R&&g.R.renderer)||window.__renderer;r.info.autoReset=false;r.info.reset();g.render();window.__q.push([r.info.render.calls,Math.round(r.info.render.triangles/1000)]);r.info.autoReset=true;}"%','.join(map(str,v)))
S.append("~return window.__q"); json.dump(S,open('/tmp/w19/tri.json','w'))
