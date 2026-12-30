// the whole of level 26 from beginning to end: the horde goes down at so many a second, the padlocks are shot, he rides where he has to
const RATE=window.__RATE||3.5,c=A.c,at=(x,y,z=0)=>V(c[0]+x,A.terrain.h(x,y)+z,c[1]+y),log=[],loc=()=>R.loc(P.pos).map(Math.round);const put=(x,y,yaw)=>{const p=at(x,y,91);P.pos.copy(p);P.vel.set(0,0,0);if(yaw!==undefined)P.yaw=yaw;P.pitch=0;};
delete g.pickSpawn;g.toSpawn=D.stageN;g.spawned=g.killed=0;g.hordeK=0;let t=0,acc=0,wp=null,shots=0;P.inputDir=()=>{if(!wp)return V();const p=at(wp[0],wp[1]),dx=p.x-P.pos.x,dz=p.z-P.pos.z,l=Math.hypot(dx,dz)||1;return l<60&&!R.boars.mine?V():V(dx/l,0,dz/l);};
const kill=(dt)=>{acc=Math.min(4,acc+RATE*dt);if(acc<1)return;const L=g.enemies.filter(E=>!E.dead&&!E.burrowed&&!(E.emerge>0.3)&&!E.isBoss).sort((a,b)=>a.pos.distanceTo(P.pos)-b.pos.distanceTo(P.pos));while(acc>=1&&L.length){acc-=1;L.shift().takeHit(1e9,P.pos,V(0,0,1),false);}};
const step=(s,f)=>{sim(s,(q)=>{if(f)f(q);if(R.boars.mine)P.yaw=R.boars.mine.yaw+Math.PI;});t+=s;kill(s);};let mx=0,sumA=0,nA=0;const mix={};
const note=(q)=>{log.push(Math.round(t)+'s '+q+' | alive '+g.enemies.filter(E=>!E.dead).length+' left '+(g.toSpawn-(g.hordeK||0))+' at '+loc());};
const wander=(cx,cy,r)=>{const a=t*0.35;wp=[cx+Math.cos(a)*r,cy+Math.sin(a)*r];};
const count=()=>{let n=0;for(const E of g.enemies)if(!E.dead){n++;const m=E.def.model;mix[m]=(mix[m]||0)+1;}mx=Math.max(mx,n);sumA+=n;nA++;};
const shootLock=async(i)=>{const K=R.buds[i];let u=0;while(!K.lit&&u<400){const B=[[0,-8300,1500],[0,-2300,700],[-300,5600,1500]][i];wander(...B);step(0.5);count();u+=0.5;}note('lock '+i+' '+(K.lit?'open':'NOT OPEN'));const s=K.o.stand;P.pos.copy(s);P.pos.y+=2;const f=K.front();P.yaw=Math.atan2(-(f.x-P.pos.x),-(f.z-P.pos.z));wp=null;step(0.2);if(i<3)await shot('lock '+i);for(let q=0;q<40&&!K.gone;q++){R.took(K.T,1,V(0,0,1),f,3000);step(0.2);}note('lock '+i+' '+(K.gone?'gone':'STILL THERE'));};
await shootLock(0);step(6);
// a boar, and through the wall
const ride=(tries=60)=>{for(let q=0;q<tries&&!R.boars.mine;q++){const b=R.boars.nearest(P.pos);if(!b){step(0.5);continue;}const k=R.loc(b.p);put(k[0]-120,k[1]-60);step(0.05);R.boars.mount(P,b);step(0.1);}return !!R.boars.mine;};
note('riding '+ride());for(let q=0;q<40&&R.leg===1;q++){wp=Math.hypot(loc()[0],loc()[1]+7000)>700&&q<8?[0,-7000]:[0,-5000];step(0.4);if(q===6)await shot('to the wall');}note('through '+(R.k>0));await shot('through the wall');wp=[0,-3000];step(2);R.boars.mine&&R.boars.leave(P,300);step(0.6);
await shootLock(1);step(1.2);await shot('the wagon goes');step(4);note('wagon '+R.wagT.toFixed(1)+' k '+R.k);put(0,1200);wp=[0,4200];step(5);
await shootLock(2);step(2.5);note('the herd '+R.boars.L.filter(B=>B.st==='herd').length+' leg '+R.leg);
const go=[[-200,7700],[0,10600]];let wi=0,last=0;for(let q=0;q<400&&!R.won;q++){if(!R.boars.mine){const b=R.boars.pickOne()||R.boars.L.filter(B=>(B.st==='herd'||B.st==='free')&&!B.by).sort((a,b)=>a.p.distanceTo(P.pos)-b.p.distanceTo(P.pos))[0];if(b){const k=R.loc(b.p);put(k[0],k[1]);R.boars.mount(P,b);}}const k=loc();if(wi===0&&Math.hypot(k[0]-go[0][0],k[1]-go[0][1])<420)wi=1;if(R.rams!==last){last=R.rams;wi=0;note('ram '+last);}wp=go[wi];step(0.2);count();}
note('won '+R.won);step(1);await shot('through the gate');let u=0;while(!D.cleared&&u<60){step(0.5);u+=0.5;}note('cleared '+D.cleared+' after '+u);step(3);await shot('at the end');
return {log,max:mx,mean:Math.round(sumA/nA),mix:Object.fromEntries(Object.entries(mix).map(([k,v])=>[k,+(v/nA).toFixed(1)])),toSpawn:g.toSpawn,killed:g.killed};
