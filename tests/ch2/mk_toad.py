import json,sys
sys.path.insert(0,'/tmp/w1')
PRE="~g.hud.toast=()=>{};NOE();g.toSpawn=300;g.spawned=300;g.killed=300;await __loadBoss('B_OldToad');await new Promise(r=>setTimeout(r,2500));R.fr=1;for(let i=0;i<60*24;i++)__sim(1,{});L(0,4300,95,0,5350,250);S(20);R.burst=()=>{};R.rush=()=>{};R.cx=null;D.beats.ended=true;D.beats.phase=2;D.spawnBoss();for(const E of g.enemies)if(!E.isBoss)E.dead=E.remove=true;window.B=g.boss;g.vm.hidden=true;"\
"window.HOME=[0,5350];window.PX=[0,-900];window.pin=()=>{const x=A.c[0]+HOME[0]+PX[0],z=A.c[1]+HOME[1]+PX[1];P.pos.set(x,A.terrain.H(x,z)+95,z);P.vel.set(0,0,0);g.godMode=true;P.health=P.maxHealth;};"\
"window.GO=(n,ph)=>{B.act=null;B.bossAttack=-1;B.bossTimer=0;B.exposedT=0;B.phaseT=0;B.enterT=0;B.sv={};B.bossStep=0;if(ph)B.phase=ph;B.pos.set(A.c[0]+HOME[0],A.terrain.H(A.c[0]+HOME[0],A.c[1]+HOME[1])+B.half,A.c[1]+HOME[1]);B.puppet.yaw3=Math.atan2(PX[0],PX[1]);g.hazards.clear();g.projectiles.clear();for(const E of g.enemies)if(!E.isBoss)E.dead=E.remove=true;for(let i=0;i<20;i++){pin();B.bossTimer=9;__sim(1,{},1/60);}B.pos.set(A.c[0]+HOME[0],B.pos.y,A.c[1]+HOME[1]);if(n)B.startBossAttack(__ATTACKS.indexOf(n));};"\
"window.AT=(t)=>{for(let i=0;i<900&&B.bossT<t&&B.bossAttack>=0;i++){pin();__sim(1,{},1/90);}};window.CAM=(yaw,d,h,ty=260)=>{const a=Math.atan2(PX[0],PX[1])+yaw,q=R.loc(B.pos),x=q[0]+Math.sin(a)*d,y=q[1]+Math.cos(a)*d;L(x,y,h,q[0],q[1],ty);S(0);};"
def film(M,pre=''):
    st=[PRE+pre,"~F(4);for(const E of g.enemies)if(!E.isBoss)E.dead=E.remove=true;g.pickSpawn=()=>null;"]
    for m,ts,cam,ph in M:
        for i,t in enumerate(ts): st.append(("GO(%s,%d);"%("'%s'"%m if m else 'null',ph) if i==0 else '')+"AT(%.3f);%s"%(t,cam))
    return st
