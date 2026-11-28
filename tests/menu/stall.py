import json, math, os
# menu/stall.py -> menu/stall.json : the Hall of Records stall in Thimblewick, from all four sides at eye height, from
# above, close on the desk, and from the square; people shown (Penwick at his desk), a gnome-height marker for scale.
RECS = (-700, 640); A = math.atan2(-RECS[1], -RECS[0]); F = (math.cos(A), math.sin(A)); S = (-math.sin(A), math.cos(A))
L = lambda u, v: (RECS[0] + u * F[0] + v * S[0], RECS[1] + u * F[1] + v * S[1])
pre = ("const g=__dmh;g.godMode=true;g.tip=()=>{};g.hud.toast=()=>{};g.banner=()=>{};__sim(10);__metaOff();__meta.Meta.addXp(1900);__meta.Meta.check(true);g.villageRT.enter();__sim(40);"
       "document.getElementById('hud').style.visibility='hidden';g.vm.hidden=true;'a'")
steps = [{"js": pre}]
def cam(name, eye, at, h=150, ah=90, fov=70):
    steps.append({"js": "const g=__dmh,V=g.villageRT,C=g.camera;window.__dmhHold=false;__sim(2);window.__dmhHold=true;const [a,b]=V.w(%f,%f),[e,f]=V.w(%f,%f);C.position.set(a,%f,b);C.up.set(0,1,0);C.lookAt(e,%f,f);C.fov=%f;C.updateProjectionMatrix();C.updateMatrixWorld();'c'" % (eye[0], eye[1], at[0], at[1], h, ah, fov)})
    steps.append({"wait": 500, "shot": name})
c = L(0, 0)
cam('st_front', L(720, 0), c)
cam('st_left', L(60, 760), L(0, 120))
cam('st_right', L(160, -760), L(0, -60))
cam('st_back', L(-700, 40), c)
cam('st_desk', L(300, 70), L(30, 0), 150, 105, 60)
cam('st_square', (60, -80), c, 150, 120, 70)
steps.append({"js": "const g=__dmh,V=g.villageRT,C=g.camera;const [a,b]=V.w(%f,%f);C.position.set(a,1500,b);C.up.set(0,0,1);C.lookAt(a,0,b);C.fov=60;C.updateProjectionMatrix();C.updateMatrixWorld();'c'" % c})
steps.append({"wait": 500, "shot": "st_top"})
steps.append({"js": "window.__dmhHold=false;JSON.stringify({penwick:(()=>{const p=__dmh.villageRT.people.find(q=>q.key==='records');return p?[p.root.visible,Math.round(p.at[0]),Math.round(p.at[1])]:null})(),mark:!!(__dmh.villageRT.mark&&__dmh.villageRT.mark.visible)})"})
json.dump({"w": 1000, "h": 600, "query": "&map=6", "steps": steps}, open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'stall.json'), 'w'))
print(len(steps))
