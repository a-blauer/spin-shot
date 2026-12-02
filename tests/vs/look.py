# stills from chosen cameras in the village: python3 vs/look.py out_name "name:cx,cy,cz>tx,ty,tz" ...   (village coordinates, z up)
import json,sys,subprocess
from PIL import Image
out=sys.argv[1]; cams=[]
for a in sys.argv[2:]:
    n,r=a.split(':'); c,t=r.split('>'); cams.append((n,[float(v) for v in c.split(',')],[float(v) for v in t.split(',')]))
import os; os.makedirs('out/'+out,exist_ok=True)
steps=[{"js":"const g=__dmh;g.godMode=true;g.tip=()=>{};g.hud.toast=()=>{};g.banner=()=>{};__sim(10);g.villageRT.enter();__sim(30);document.getElementById('hud').style.visibility='hidden';g.vm.hidden=true;for(const p of g.villageRT.people)p.root.visible=true;'v'"},{"wait":1500}]
for n,c,t in cams:
    steps+=[{"js":f"const g=__dmh,V=g.villageRT,C=g.camera;window.__dmhHold=true;const [a,b]=V.w({c[0]},{c[1]}),[e,f]=V.w({t[0]},{t[1]});C.position.set(a,{c[2]},b);C.up.set(0,1,0);C.lookAt(e,{t[2]},f);C.fov=62;C.updateProjectionMatrix();C.updateMatrixWorld();'c'"},{"wait":350},{"shot":f"{out}/{n}"}]
json.dump({"w":960,"h":600,"query":"&map=6","steps":steps},open('vs/lk.json','w'))
o=subprocess.run(['python3','shot_fl.py','vs/lk.json'],capture_output=True,text=True,timeout=3000).stdout
cols=min(3,len(cams)); rows=(len(cams)+cols-1)//cols; g=Image.new('RGB',(960*cols,600*rows))
for i,(n,_,_) in enumerate(cams):
    try: g.paste(Image.open(f'out/{out}/{n}.png'),((i%cols)*960,(i//cols)*600))
    except Exception as e: print('missing',n)
g.save(f'out/{out}.png'); print(o.count('js>'), [l for l in o.splitlines() if 'pageerror' in l][:3])
