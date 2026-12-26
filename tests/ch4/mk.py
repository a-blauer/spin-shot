import json,sys
pre="~window.HB=()=>{g.hud.drawHelp=()=>{};g.hud.drawBanners=()=>{};P.health=P.maxHealth};HB();S(2);Object.defineProperty(g.vm.root,'visible',{get:()=>false,set(){}});window.BOSS=()=>{for(const E of g.enemies)E.remove=true;R.k=2;R.buds.forEach(b=>{b.gone=true});R.road.gate(0,false);R.road.gate(1,false);for(let i=1;i<7;i++){const c=R.road.K[i];if(!c.st){R.road.freed(i,false);c.st=2}}g.pickSpawn=()=>null;L(-1500,7600,120,0,9900,200);S(2);D.spawnBoss();return g.boss};const E=BOSS();window.E=E;window.T0=[-1500,7600];window.STAND=(x,y)=>{window.T0=[x,y]};window.GO=(n)=>{for(let i=0;i<n;i++){P.pos.copy(W(T0[0],T0[1],90));P.vel.set(0,0,0);P.health=P.maxHealth;P.shield=0;S(1)}};window.MOVE=(m)=>{for(let i=0;i<600&&(E.bossAttack>=0||E.enterT>0||E.phaseT>0);i++)GO(1);E.ownNext=m;E.bossTimer=0;for(let i=0;i<30&&E.bossAttack<0;i++)GO(1);return [m,E.bossAttack]};window.EYE=(up=300)=>{const h=E.puppet.actor.head;const x=h.x-A.c[0],y=h.z-A.c[1];L(T0[0],T0[1],90,(x+E.pos.x-A.c[0])/2,(y+E.pos.z-A.c[1])/2,up);};window.CAM=(d,a,h,up=250)=>{const x=E.pos.x-A.c[0],y=E.pos.z-A.c[1];L(x+Math.sin(a)*d,y+Math.cos(a)*d,h,x,y,up);};GO(230);const Q=E.puppet.actor;return [E.pos.toArray().map(Math.round),E.act,E.bossAttack]"
def shots(moves):
    L=[pre]
    for m,times,cams in moves:
        L.append("~window.HB();const r=MOVE('%s');return [r,E.act]"%m); t=0
        for tt,cam in zip(times,cams):
            L.append("~let i=0;while(i++<500&&E.bossT<%s&&E.bossAttack>=0)GO(1);const q=E.puppet.actor;return [E.act,E.bossT,q.d&&q.d.root.visible,q.d&&q.d.W.G.visible,q.seen,E.puppet.actor.sp|0,E.puppet.actor.hl.toArray().map(Math.round)]"%tt)
            L.append("const p0=P.pos.clone();%s;g.render();const q=E.puppet.actor;if(!q.d.root.visible)console.warn('NOT SEEN',q.seen);P.pos.copy(p0)"%cam)
    return L
json.dump(shots(eval(sys.argv[2])),open(sys.argv[1],'w'))
