# before/after of the shipped lighting: python3 lx/ba.py out "name:cx,cy,cz>tx,ty,tz" ...  (village coordinates) or "name@arena:dx,dz,h" for a Descent room -> out/<out>.jpg
import json, sys, subprocess
from PIL import Image, ImageDraw
out = sys.argv[1]; cams = sys.argv[2:]; steps = [{"js": "const g=__dmh;g.godMode=true;g.tip=()=>{};g.hud.toast=()=>{};g.banner=()=>{};__sim(10);g.villageRT.enter();__sim(30);document.getElementById('hud').style.visibility='hidden';g.vm.hidden=true;for(const p of g.villageRT.people)p.root.visible=true;window.__dmhHold=true;'v'"}, {"wait": 1200}]
names = []
for a in cams:
    if '@' in a:
        n, r = a.split('@'); ar, off = r.split(':')[:2]; room = (r.split(':') + ['10'])[2]; dx, dz, h = off.split(',')
        js = f"const g=__dmh,D=g.descent,C=g.camera;g.villageRT.leave&&g.villageRT.on&&g.villageRT.leave();g.phaseTimer=0;__sim(20);for(const E of g.enemies)E.remove=true;__sim(3);D.arena={ar};D.room={room};D.flip=1;g.world.showChunk({ar});const A=D.A();C.position.set(A.c[0]+({dx}),{h},A.c[1]+({dz}));C.up.set(0,1,0);C.lookAt(A.c[0]+({dx})*-1.2,120,A.c[1]+({dz})*-1.2);g.vm.hidden=true;C.updateMatrixWorld();'c'"
    else:
        n, r = a.split(':'); c, t = r.split('>'); c = c.split(','); t = t.split(',')
        js = f"const g=__dmh,V=g.villageRT,C=g.camera;const [a,b]=V.w({c[0]},{c[1]}),[e,f]=V.w({t[0]},{t[1]});C.position.set(a,{c[2]},b);C.up.set(0,1,0);C.lookAt(e,{t[2]},f);C.fov=62;C.updateProjectionMatrix();C.updateMatrixWorld();'c'"
    names.append(n)
    steps += [{"js": js}, {"js": "__dmh.noSunShadow=true;__dmh.noCreep=true;__lxG.surf.value.set(0,0,0,0);__lxG.lx.value.set(0,0,0,0);__dmh.bloomOff=true;window.__lxRim&&(__lxRim.value=0);'off'"}, {"wait": 450}, {"shot": f"ba_{n}_0"}, {"js": "__dmh.noSunShadow=false;__dmh.noCreep=false;__lxG.surf.value.x=1;__lxG.surf.value.y=1;{const D=__dmh.descent;if(!(__dmh.villageRT&&__dmh.villageRT.on))__lxG.surf.value.z=Math.min(1,0.22+0.78*(D.room-1)/19);}__lxG.lx.value.set(1,0,1,0.6);__dmh.bloomOff=false;window.__lxRim&&(__lxRim.value=1);JSON.stringify([(__dmh.world.lights||[]).length])"}, {"wait": 1600}, {"shot": f"ba_{n}_1"}]
json.dump({"w": 1120, "h": 630, "query": "&map=6", "steps": steps}, open('/tmp/ba.json', 'w'))
r = subprocess.run(['python3', '/tmp/shot_fl2.py', '/tmp/ba.json'], capture_output=True, text=True, timeout=1200).stdout
print([l[:160] for l in r.splitlines() if 'pageerror' in l or 'rror:' in l][:6], [l for l in r.splitlines() if 'js> [' in l][:2])
g = Image.new('RGB', (2240, 630 * len(names))); d = ImageDraw.Draw(g)
for i, n in enumerate(names):
    for k in (0, 1):
        try: g.paste(Image.open(f'out/ba_{n}_{k}.png').convert('RGB'), (k * 1120, i * 630))
        except Exception as e: print('missing', n, k)
        d.rectangle([k * 1120, i * 630, k * 1120 + 70, i * 630 + 26], fill=(0, 0, 0)); d.text((k * 1120 + 8, i * 630 + 7), 'before' if k == 0 else 'after', fill=(255, 255, 255))
g.save(f'out/{out}.jpg', quality=86)
