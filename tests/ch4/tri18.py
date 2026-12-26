import json
V=[(0,-15900,95,0,-9000,500),(-2600,-14000,95,2500,-6000,500),(0,-9600,95,0,-4600,600),(2600,-5200,95,-2600,-14000,600),(0,-3600,95,0,900,600),(-2600,-600,95,2600,2600,600),(2500,3300,95,-2500,-600,600),(0,5600,95,0,10800,400),(-3600,7200,95,3600,14000,500),(0,14400,95,0,6300,500),(3300,10800,95,-4200,10800,900)]
S=["~VM(false);NOE();S(10);await new Promise(r=>setTimeout(r,1500));window.__q=[];return 1"]
for i,v in enumerate(V):
    if i==4: S.append("~R.cue('cap');S(300);return 1")
    if i==7: S.append("~R.cue('coin');S(260);return 1")
    S.append("~L(%s);S(3);{const r=g.renderer||(g.R&&g.R.renderer)||window.__renderer;r.info.autoReset=false;r.info.reset();g.render();window.__q.push([r.info.render.calls,Math.round(r.info.render.triangles/1000)]);r.info.autoReset=true;}return 1"%','.join(map(str,v)))
S.append("~return JSON.stringify(window.__q)"); json.dump(S,open('/tmp/w21/tri18.json','w'))
