// key: abbey  secs: 1.655
// bar 17. The Brawler's blade, through his own eyes, in the dragon's gold: a cut on every half beat
const B=L.BEAT,X=-640,Y=4700,GR={con:1.13,sat:1.13,vig:0.42,hi:[1.08,1.01,0.88],lo:[0.93,0.96,1.12]};L.bare();
L.kit('brawler',['Sawbuck']);L.put(X,Y,null,Math.PI);const V1=690,HT=[0.35,0.85,1.35,1.85,2.35,2.85,3.35].map(q=>q*B),RW=[];
HT.forEach((q,i)=>{const s=i%2?1:-1,y=Y+V1*q+215,G_=[];for(const [dx,k] of [[s*30,0],[s*150,1],[-s*130,i%3===1?2:0]]){const E=L.foe(k,X+dx,y+Math.abs(dx)*0.35,{yaw:Math.PI,hp:0.3});if(E){E.baseSpeed=0;G_.push(E);}}RW.push(G_);});
for(let i=0;i<46;i++){const s=i%2?1:-1,E=L.foe([0,1,2,3,0,1,5][i%7],X+s*(330+L.rnd(0,560)),Y+300+i*52,{yaw:Math.PI,hp:0.3});if(E)E.baseSpeed*=0.5;}const BIG=L.foe(7,X+30,Y+V1*4*B+420,{yaw:Math.PI,hp:0.3});if(BIG)BIG.baseSpeed=0;
const yaw=L.way([[-1,0],[0.1*B,-10],[0.35*B,9],[0.85*B,-9],[1.35*B,10],[1.85*B,-9],[2.35*B,9],[2.85*B,-8],[3.35*B,8],[4*B,0]]),pit=L.way([[-1,-3],[1*B,-3],[2*B,-1],[3*B,-3],[4*B,4]]);let c0=0,n=0;
return {pre:1.5,input(t){L.face(yaw(t)[0],pit(t)[0]);if(!c0&&t>=-1.2){c0=1;L.cast(4);}if(t<0){P.pos.copy(L.w3([X,Y,L.G(X,Y)+91]));P.vel.set(0,0,0);}const o={fwd:t>0?0.85:0,fire:t>-0.35};if(t>-0.35&&Math.round(t*60)%6===0)o.firePressed=1;return o;},
 frame(t,dt){if(t>0){const y=Y+V1*t;P.pos.x=L.w3([X,0,0]).x;P.pos.z=L.w3([X,y,0]).z;}while(n<HT.length&&t>=HT[n]){const s=n%2?1:-1;for(const E of RW[n])if(E&&!E.dead){const e=L.loc(E.pos),sd=(e[0]-X)>=0?1:-1;L.kill(E,E.pos.clone().add(L.V(-sd*160,-50,-150)),3.6);}g.fx.sparks(P.eye().add(L.V(-s*30,-20,150)),L.V(0,0.3,1),[1,0.85,0.5],10);n++;}
  L.eyes({fov:100,shut:0.6,grade:GR});}};
