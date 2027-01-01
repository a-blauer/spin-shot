try{
const E=(x,y,z,ax,ay,az)=>[A.c[0]+x,z,A.c[1]+y,A.c[0]+ax,az,A.c[1]+ay];
g.godMode=true;P.god=true;R.cxTick=()=>{};const out=[];R.mir.lazy=false;R.sow=()=>{};R.pen=[[],[]];
R.open(0,false);R.over(1,-1,false);R.comes=()=>null;for(const q of g.enemies)q.dead=q.remove=true;
const df=(m)=>g.data.enemies.findIndex(e=>e.folk&&e.model===m);const me=[0,-3600];
const hold=()=>{P.pos.set(A.c[0]+me[0],240,A.c[1]+me[1]);P.vel.set(0,0,0);P.health=P.maxHealth;P.yaw=Math.PI;P.pitch=0;};
await sim(1.5,hold);
const mk=(m,x,y)=>{const q=g.spawnEnemy(df(m),V(A.c[0]+x,250,A.c[1]+y),false,-1,1,1,0,false);q.emerge=0;q.noLoot=true;q.affixes=0;q.innate=0;q.hereT=1;q.attackCd=3;q.puppet.yaw3=Math.PI;q.kinIn=true;return q;};
const clear=()=>{for(const q of g.enemies)q.dead=q.remove=true;};
const run=async(m,x,y,kind,times,cam,pre)=>{clear();await sim(0.1,hold);const q=mk(m,x,y);await sim(0.3,hold);q.k=Object.assign(q.k||{cd:0,t:-1,s:1,n:0,sp:0},{cd:0});if(pre)pre(q);let t0=0,n=0;q.myTurn=()=>true;for(let i=0;i<300&&!(q.k&&q.k.t>=0);i++){await sim(1/60,hold);q.k.cd=Math.min(q.k.cd,0);}out.push(m,q.k?Math.round(q.k.t*100)/100:'-',q.stance?q.stance.n:'-');for(const t of times){while(q.k.t<t&&q.k.t>=0&&n++<400)await sim(1/60,hold);await shot(m+' '+t,cam);}};
await run('Belle',120,-2900,'kiss',[0.3,0.72],E(-260,-3500,190,110,-3000,190));
await run('Beau',60,-3150,'lunge',[0.3,0.5],E(-420,-3350,190,40,-3380,160));
await run('Footman',80,-2700,'tray',[0.5,1.0,1.9],E(-420,-3350,230,60,-2950,160));
await run('Duchess',100,-2600,'guns',[0.8,1.4],E(-520,-3500,260,90,-2900,200));
await run('Duchess',60,-3380,'whirl',[0.3,0.62],E(-420,-3750,300,60,-3380,140));
await run('Portrait',80,-2900,'toss',[0.4,0.8],E(-260,-3500,210,80,-2950,260));
return JSON.stringify(out);
}catch(e){return String(e&&e.stack||e).slice(0,1200);}
