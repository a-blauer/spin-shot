import json, subprocess, sys
HIDE="for(const m of g.world.chunkMeshes||[]){const k=(m.geometry.userData.shape||'');if(/^(mceil|mtite|gceil|gsun|gtite|ghcryst|hceil|hroof|hcorb|inroof)/.test(k))m.visible=false;}"
V={'a':(1800,1300,2200,False),'b':(-1300,750,-1700,True),'c':(-2600,1900,-600,False),'d':(900,700,1500,True)}
for spec in sys.argv[1:]:
    n,v=spec.split(':'); x,h,y,hide=V[v]
    js=(f"const g=__dmh,D=g.descent;g.godMode=true;g.tip=()=>{{}};g.hud.toast=()=>{{}};g.banner=()=>{{}};document.getElementById('hud').style.visibility='hidden';D.setLevel({n});D.enter(1);__sim(30);g.toSpawn=0;g.spawned=0;g.bossSpawned=true;for(const E of g.enemies){{E.dead=true;E.remove=true;}}__sim(30);"
        +(HIDE if hide else "")+
        f"g.vm.hidden=true;if(g.hud)g.hud.roundBanner=null;const A=D.A(),[cx,cy]=A.c;const C=g.camera;window.__dmhHold=true;"
        f"C.position.set(cx+({x}),{h},cy+({y}));C.lookAt(cx,60,cy);C.fov=58;C.updateProjectionMatrix();D.nameOf()")
    json.dump({"w":1280,"h":720,"query":"","steps":[{"js":js},{"wait":80,"shot":f"lv/h{n}{v}"}]},open('/tmp/lv1.json','w'))
    r=subprocess.run(['timeout','300','python3','/tmp/shot_fl2.py','/tmp/lv1.json'],capture_output=True,text=True)
    print(spec,[l for l in r.stdout.splitlines() if l.startswith('js>') or 'pageerror' in l][:2])
