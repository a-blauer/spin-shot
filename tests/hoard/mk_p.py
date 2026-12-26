# the fight from your own eyes: he does a move, you stand at a distance and look at him
import json, sys
S = json.load(open('/tmp/w26/f3.json'))[:1]
S[0] = S[0].replace("Object.defineProperty(g.vm,'hidden',{get:()=>true,set(){}});", "")
S += ["~window.SEE=(up=0)=>{const f=E.puppet.feet,p=P.pos,dx=f.x-p.x,dz=f.z-p.z;P.yaw=Math.atan2(-dx,-dz);P.pitch=Math.atan2(f.y+300+up-p.y-60,Math.hypot(dx,dz));P.updateCamera(0.016);window.__hold=[p.clone(),P.yaw,P.pitch];};window.GO2=(n)=>{for(let i=0;i<n;i++){P.vel.set(0,0,0);P.health=P.maxHealth;SEE();S(1);}};window.TO=(t)=>{let i=0;while(i++<900&&E.bossT<t&&E.bossAttack>=0){P.pos.copy(W(T0[0],T0[1],90));GO2(1);}return [E.act,+(E.bossT||0).toFixed(2)]};"]
for q in sys.argv[2:]:
    m, ph, di, ox, ts = q.split(':')
    S.append("~HB();PH(%s);const r=MOVE('%s',%s,%s);return r" % (ph, m, di, ox))
    for t in ts.split(','): S.append("const r=TO(%s);SEE();await FR();return r" % t)
json.dump(S, open(sys.argv[1], 'w'))
