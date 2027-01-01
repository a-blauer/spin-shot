try{
const c=A.c,H=(x,y)=>A.terrain?A.terrain.H(x,y):0,X=(x)=>c[0]+x,Z=(y)=>c[1]+y;D.stageN=0;g.toSpawn=0;g.pickSpawn=()=>null;for(const E of g.enemies)if(!E.dead)E.kill(P,false);sim(1);
const R=D.rule,L=R.lamps.L,w=(x,y,z,u,v,q)=>[X(x),H(X(x),Z(y))+z,Z(y),X(u),H(X(u),Z(v))+q,Z(v)];
P.pos.set(X(0),0,Z(-9300));P.pos.y=H(P.pos.x,P.pos.z)+92;sim(0.5);
{const e=L[0],p=e.p;await shot('lamp ready',[p.x-170,p.y-40,p.z-250,p.x,p.y-20,p.z]);await shot('lamp side',[p.x+300,p.y-90,p.z+60,p.x,p.y-20,p.z]);R.lamps.light(0,null);sim(0.9);await shot('lamp burning',[p.x-170,p.y-40,p.z-250,p.x,p.y-20,p.z]);e.st=2;e.e=0;sim(1.2);await shot('lamp out',[p.x-170,p.y-40,p.z-250,p.x,p.y-20,p.z]);}
P.pos.set(X(0),0,Z(-2600));P.pos.y=H(P.pos.x,P.pos.z)+92;sim(0.4);
await shot('from the yard 114',w(0,-2600,150,900,-3000,250));await shot('from the yard 249',w(0,-2600,150,-900,-2950,250));
await shot('houses from outside',w(900,-3300,420,2600,-5200,260));await shot('west end',w(-1500,-3600,300,-3200,-5400,300));
P.pos.set(X(0),0,Z(8600));P.pos.y=H(P.pos.x,P.pos.z)+92;sim(0.4);await shot('great gate',w(0,8500,160,0,9900,900));await shot('great gate near',w(-300,9200,160,0,9900,900));
P.pos.set(X(1000),0,Z(3300));P.pos.y=H(P.pos.x,P.pos.z)+92;sim(0.4);await shot('hearse',w(300,3500,160,1009,3932,160));await shot('hearse 2',w(1500,3200,190,1009,3932,160));
P.pos.set(X(1500),0,Z(-8700));P.pos.y=H(P.pos.x,P.pos.z)+92;sim(0.4);await shot('stall bread',w(1700,-8700,170,2113,-8668,110));await shot('stall apples',w(-1600,-9500,170,-2001,-9575,110));
return 'ok';
}catch(e){return String(e&&e.stack||e).slice(0,600);}
