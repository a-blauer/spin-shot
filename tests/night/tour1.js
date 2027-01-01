try{
const c=A.c,Tn=A.terrain,H=(x,y)=>Tn.h(x,y),log=[];D.stageN=0;g.toSpawn=0;g.pickSpawn=()=>null;for(const E of g.enemies)if(!E.dead)E.remove=true;
const put=(x,y)=>{P.pos.set(c[0]+x,H(x,y)+92,c[1]+y);P.vel.set(0,0,0);P.safeAt&&P.safeAt.copy(P.pos);};
const look=async(l,x,y,z,tx,ty,tz)=>{put(x,y);sim(0.6);await shot(l,[c[0]+x,H(x,y)+z,c[1]+y,c[0]+tx,H(tx,ty)+tz,c[1]+ty]);};
await look('first lamp',-200,-10300,150,760,-9650,120);
await look('spawn',0,-10950,150,0,-7850,250);
await look('square',-300,-9300,150,700,-6500,260);
await look('square left',300,-8800,150,3200,-7400,300);
await look('square right',300,-8600,150,-3200,-7600,300);
await look('back',0,-6200,170,0,-10900,220);
await look('yard gate',0,-5700,150,0,-4650,300);
await look('churchyard',0,-4200,170,-300,-900,300);
await look('yew',500,-2100,150,0,-950,420);
await look('chapel',1400,-1500,150,3860,-700,400);
await look('graves',-1100,-1700,150,-2500,-300,120);
await look('hill gate',0,1700,150,0,2900,350);
await look('hill',0,3300,170,0,7200,300);
await look('crypts',600,4700,150,3200,5900,300);
await look('hill right',-300,5600,150,-3200,6900,300);
await look('great gate',0,8300,150,0,9900,600);
await look('from the gate back',0,9300,300,0,2900,200);
await shot('over A',[c[0]-3600,H(0,-11000)+2600,c[1]-12600,c[0]+300,H(0,-7800),c[1]-7600]);
await shot('over B',[c[0]-3400,H(0,-4600)+2300,c[1]-5600,c[0]+200,H(0,-900),c[1]-700]);
await shot('over C',[c[0]-3200,H(0,2900)+2400,c[1]+1900,c[0]+200,H(0,6500),c[1]+6700]);
return log.concat(['stats '+JSON.stringify(g.perfStats?g.perfStats():0).slice(0,200)]);
}catch(e){return ['TOP '+String(e&&e.stack||e).slice(0,900)];}
