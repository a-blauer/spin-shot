import sys; sys.path.insert(0,'/tmp/w1')
from pre import film
st="const G=(t)=>{const p=R.loc(P.pos);return [t,Math.round(p[0]),Math.round(p[1]),Math.round(P.pos.y-90),Math.round(P.health),R.lift?'lift':R.ride?'ride':'-',P.grounded]};"
film('/tmp/w4/c2.json',[
 "~window.__hold=null;R.spawnAt=()=>null;for(const E of g.enemies)E.dead=E.remove=true;g.godMode=false;window.PUT=(x,y,z)=>{P.pos.copy(R.abs(x,y,z+92));P.vel.set(0,0,0);};PUT(1600,-4700,760);__sim(30,{});"+st+"const o=[G('stand')];P.vel.set(0,0,0);P.pos.x+=350;for(let i=0;i<40;i++){__sim(6,{});if(i%4==0||R.lift)o.push(G(i));}return o;",
 # walk into the rail
 "~PUT(1600,-4700,760);P.yaw=0;__sim(20,{});"+st+"const o=[];for(let i=0;i<12;i++){P.vel.set(900,0,0);P.pos.x+=6;__sim(6,{});o.push(G(i));}return o;",
 # a line
 "~R.fr=0.15;__sim(240,{});"+st+"const L=R.ln[0],b=R.bar(L);const q=R.loc(b);PUT(q[0],q[1]-60,760);__sim(10,{});const o=[[L.st,q.map(Math.round),Math.round(b.y)],G('by it')];P.launch(new __THREE.Vector3(0,620,0),false,true);for(let i=0;i<30;i++){__sim(6,{});o.push(G(i));}return o;",
])
