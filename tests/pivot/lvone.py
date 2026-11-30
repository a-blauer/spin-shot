import json, subprocess, sys
for n in [int(x) for x in sys.argv[1:]]:
    js=(f"const g=__dmh,D=g.descent;g.godMode=true;g.tip=()=>{{}};g.hud.toast=()=>{{}};g.banner=()=>{{}};document.getElementById('hud').style.visibility='hidden';D.setLevel({n});D.enter(1);__sim(30);g.toSpawn=0;g.spawned=0;g.bossSpawned=true;for(const E of g.enemies){{E.dead=true;E.remove=true;}}__sim(30);"
        "g.vm.hidden=true;if(g.hud)g.hud.roundBanner=null;const A=D.A(),[cx,cy]=A.c;const C=g.camera;window.__dmhHold=true;"
        "C.position.set(cx-1700,1250,cy-2300);C.lookAt(cx,80,cy);C.fov=55;C.updateProjectionMatrix();D.nameOf()")
    json.dump({"w":1280,"h":720,"query":"","steps":[{"js":js},{"wait":80,"shot":f"lv/h{n}"}]},open('/tmp/lv1.json','w'))
    r=subprocess.run(['timeout','300','python3','/tmp/shot_fl2.py','/tmp/lv1.json'],capture_output=True,text=True)
    print(n,[l for l in r.stdout.splitlines() if l.startswith('js>') or 'pageerror' in l][:2])
