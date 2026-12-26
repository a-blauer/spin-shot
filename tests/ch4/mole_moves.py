import json,sys
# mk.py OUT.json '[["MolSpade",[0.5,1.02,1.6],[[dx,dy,up],...]],...]'  the camera stands at (dx: to his right, dy: ahead of him) from where he is, up above the floor
pre="""~window.HB=()=>{g.hud.drawHelp=()=>{};g.hud.drawBanners=()=>{};P.health=P.maxHealth};HB();S(2);Object.defineProperty(g.vm,'hidden',{get:()=>true,set(){}});R.spawnAt=()=>null;R.burst=()=>0;R.startPiece=()=>{};D.beats.tick=()=>{};
for(const E of g.enemies)E.remove=true;R.sex.skip(0);R.sex.skip(1);R.gate(0,false);R.gate(1,false);R.buds.forEach(b=>{b.gone_=1;b.T.st=1;b.G.visible=false});R.cr.C[0].st=5;R.cr.C[1].st=5;g.pickSpawn=()=>null;
L(0,-2400,150,0,0,300);S(4);await new Promise(r=>setTimeout(r,3000));D.spawnBoss();const E=g.boss;window.E=E;window.T0=[0,-2400];
window.GO=(n)=>{for(let i=0;i<n;i++){P.pos.copy(W(T0[0],T0[1],90));P.vel.set(0,0,0);P.health=P.maxHealth;P.shield=0;S(1)}};
window.AT=(x,y)=>{const h=W(x,y,0);E.pos.x=h.x;E.pos.z=h.z;E.pos.y=h.y+E.half;E.vel.set(0,0,0);E.puppet.yaw3=Math.atan2(P.pos.x-h.x,P.pos.z-h.z)};
window.MOVE=(m)=>{for(let i=0;i<900&&(E.bossAttack>=0||E.enterT>0||E.phaseT>0);i++)GO(1);E.ownNext=null;AT(T0[0]+(window.OX||0),T0[1]-(window.DI||1100));GO(2);AT(T0[0]+(window.OX||0),T0[1]-(window.DI||1100));E.ownNext=m;E.bossTimer=0;for(let i=0;i<40&&E.bossAttack<0;i++)GO(1);return [m,E.bossAttack,E.attackName&&E.attackName()]};
window.EYE=(dx,dy,up,tx,ty,tz)=>{const f=E.puppet.feet,y=window.Y0,s=Math.sin(y),c=Math.cos(y),px=f.x+s*dy-c*dx,pz=f.z+c*dy+s*dx,qx=f.x+s*(ty||0)-c*(tx||0),qz=f.z+c*(ty||0)+s*(tx||0),a=R.A.c;L(px-a[0],pz-a[1],up,qx-a[0],qz-a[1],(tz===undefined?300:tz))};return [E.name,!!E.puppet.actor,E.puppet.creature]"""
def shots(moves):
    L=[pre.replace('\n','')]
    for m in moves:
        n,times,cams=m[:3]; pre2=m[3] if len(m)>3 else ''
        L.append("~window.HB();%s;const r=MOVE('%s');window.Y0=E.puppet.yaw3;return [r,E.act]"%(pre2,n))
        for tt,cam in zip(times,cams):
            L.append("~let i=0;while(i++<700&&E.bossT<%s&&E.bossAttack>=0)GO(1);return [E.act,E.bossT,E.puppet.actor.dressed,E.puppet.actor.crowns]"%tt)
            L.append("const p0=P.pos.clone();EYE(%s);g.render();P.pos.copy(p0)"%','.join(str(q) for q in cam))
    return L
json.dump(shots(json.loads(sys.argv[2])),open(sys.argv[1],'w'))
