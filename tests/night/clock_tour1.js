try{
const c=A.c,Tn=A.terrain,H=(x,y)=>Tn.h(x,y),log=[];D.stageN=0;g.toSpawn=0;g.pickSpawn=()=>null;for(const E of g.enemies)if(!E.dead)E.remove=true;
const put=(x,y)=>{P.pos.set(c[0]+x,H(x,y)+92,c[1]+y);P.vel.set(0,0,0);P.safeAt&&P.safeAt.copy(P.pos);};
const look=async(l,x,y,z,tx,ty,tz)=>{put(x,y);sim(0.6);await shot(l,[c[0]+x,H(x,y)+z,c[1]+y,c[0]+tx,H(tx,ty)+tz,c[1]+ty]);};
await look('spawn',0,-10560,150,0,-7350,500);
await look('first clock',300,-10050,150,900,-9560,260);
await look('street',-500,-9300,150,300,-6000,420);
await look('hourglass',-700,-8500,150,0,-7350,400);
await look('left',300,-8300,150,3200,-6900,300);
await look('right',300,-8300,150,-3200,-6900,300);
await look('gate 1',0,-5750,150,0,-4600,360);
await look('back',0,-5200,170,0,-10900,420);
await look('yard',0,-4000,170,-200,-900,330);
await look('sheds',300,-3000,150,3300,-1700,200);
await look('valley',-900,-1900,150,-3600,-400,160);
await look('orrery',-700,-2200,150,0,-900,420);
await look('gate 2',0,1500,150,0,2800,400);
await look('climb',0,3300,160,0,9000,900);
await look('square in',0,5200,170,0,9600,900);
await look('square left',-400,6300,150,2800,8000,300);
await look('square right',400,6300,150,-2800,8000,300);
await look('tower near',-300,8300,150,0,9640,700);
await look('from the tower',0,9200,300,0,3000,100);
await shot('over A',[c[0]-3600,H(0,-11000)+2600,c[1]-12600,c[0]+300,H(0,-7800),c[1]-7600]);
await shot('over B',[c[0]-4400,H(0,-4600)+2600,c[1]-5600,c[0]+200,H(0,-900),c[1]-700]);
await shot('over C',[c[0]-3600,H(0,2900)+2600,c[1]+1900,c[0]+200,H(0,6500),c[1]+6900]);
return log;
}catch(e){return ['TOP '+String(e&&e.stack||e).slice(0,900)];}
