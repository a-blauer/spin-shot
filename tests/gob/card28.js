// frames to pick the level's picture from
const c=A.c,at=(x,y,z=0)=>V(c[0]+x,A.terrain.H(c[0]+x,c[1]+y)+z,c[1]+y);const log=[];
const cam=(x,y,z,tx,ty,tz)=>{const a=at(x,y,z),b=at(tx,ty,tz);return [a.x,a.y,a.z,b.x,b.y,b.z]};
try{Object.defineProperty(R.buds[0],'gone',{get:()=>true,set(){}});R.buds[0].G.visible=false;R.open1(false);P.health=P.maxHealth=1e6;g.toSpawn=0;g.spawned=999;
const C=[-430,-960,64],L=[60,-120,390],TP=[40,-230];const put=()=>{const p=at(C[0],C[1],91);P.pos.copy(p);P.vel.set(0,0,0);P.yaw=Math.atan2(-(L[0]-C[0]),-(L[1]-C[1]));P.pitch=0.22;};put();sim(0.6);R.inR=true;R.go1=-99;R.stands.e=1.2;
const df=(m)=>g.data.enemies.findIndex(E=>E.folk&&E.model===m);const mk=(m,x,y,s=1)=>{const E=g.spawnEnemy(df(m),at(x,y,100),false,-1,s,1,0,false);if(E){E.emerge=0;E.noLoot=true;E.affixes=0;E.innate=0;E.shieldHp=0;E.shield=0;}return E;};
const T=R.tiny;T.p.copy(at(TP[0],TP[1],0));T.v.set(0,0,0);T.yaw=Math.atan2(C[0]-TP[0],C[1]-TP[1]);put();T.mode='script';T.go=null;T.drive=false;T.act=null;T.begin('slam');T.act.t=0.2;
for(const [m,x,y] of [['Basher',-300,-560],['Nipper',-90,-640],['Slicer',-620,-180],['Nipper',560,-420],['Slinger',560,300],['Nipper',-560,260],['Basher',760,-60]])mk(m,x,y);
for(const [m,x,y,z,k] of [['Nipper',-420,-60,520,0],['Basher',470,-40,560,1],['Nipper',330,-420,330,2],['Slicer',-560,300,640,3]]){const E=mk(m,x,y,1);E.pos.copy(at(x,y,z));E.collides=false;E.heldT=g.time+9;const p=at(x,y,z);E.flung={t:1,T:3,a:p.clone(),b:p.clone(),H:0};E.stance={n:'toss',t:k*.23+.1};}
for(let i=0;i<10;i++){sim(0.07);put();P.health=1e6;R.stands.e=Math.max(R.stands.e,0.9);await shot((T.act?T.act.n+' '+T.act.t.toFixed(2):'-')+' '+g.enemies.length,cam(C[0],C[1],C[2],L[0],L[1],L[2]));}
}catch(e){log.push(String(e&&e.stack||e).slice(0,600));}
return log;
