import json, subprocess, sys
HIDE="for(const m of g.world.chunkMeshes||[]){const k=(m.geometry.userData.shape||'');if(/^(mceil|mtite|gceil|gsun|gtite|ghcryst|hceil|hroof|hcorb|inroof)/.test(k))m.visible=false;}"
V={'':(-1700,1250,-2300,False,55),'a':(1800,1300,2200,False,58),'b':(-1300,750,-1700,True,58),'c':(-2600,1900,-600,False,58),'d':(900,700,1500,True,58)}
for spec in sys.argv[1:]:
    n,v=spec.split(':')
    pre=(f"const g=__dmh,D=g.descent;g.godMode=true;g.tip=()=>{{}};g.hud.toast=()=>{{}};g.banner=()=>{{}};document.getElementById('hud').style.visibility='hidden';D.setLevel({n});D.enter(1);__sim(30);g.toSpawn=0;g.spawned=0;g.bossSpawned=true;for(const E of g.enemies){{E.dead=true;E.remove=true;}}__sim(30);g.vm.hidden=true;if(g.hud)g.hud.roundBanner=null;")
    if v=='eye':
        js=pre+"const P=g.player,C=g.camera;P.pitch=0.06;P.updateCamera(0);window.__dmhHold=true;C.fov=68;C.updateProjectionMatrix();1"
    else:
        x,h,y,hide,fov=V[v]
        js=pre+(HIDE if hide else "")+f"const A=D.A(),[cx,cy]=A.c;const C=g.camera;window.__dmhHold=true;C.position.set(cx+({x}),{h},cy+({y}));C.lookAt(cx,{80 if v=='' else 60},cy);C.fov={fov};C.updateProjectionMatrix();1"
    json.dump({"w":1920,"h":1080,"query":"","steps":[{"js":js},{"wait":200,"shot":f"lvhi/{n}"}]},open('/tmp/lvhi.json','w'))
    r=subprocess.run(['timeout','300','python3','/tmp/shot_fl2.py','/tmp/lvhi.json'],capture_output=True,text=True,cwd='/home/claude/dmh-test')
    print(spec,[l for l in r.stdout.splitlines() if 'pageerror' in l][:2], flush=True)
