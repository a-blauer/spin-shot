import json,sys
p='/home/claude/dmh-web/tools/level_shots.json'; d=json.loads(open(p).read())
kx,ky,ka,gx,gy,gr=180,600,3.141592+0.40,-395,-300,0.50
js=f"""const r=g.render;g.render=()=>{{}};g.godMode=true;P.god=true;const F=D.raid,at=(x,y,z=0)=>new V(A.c[0]+x,z,A.c[1]+y),me=at(-420,-760,95),sim=(n)=>{{for(let i=0;i<n;i++){{P.pos.copy(me);P.vel.set(0,0,0);P.health=P.maxHealth;__sim(1,{{}});}}}};
D.bossT=0.01;sim(450);F.next=()=>{{}};F.choose=()=>{{F.goal=null;}};F.prowl=()=>{{}};const ps=F.pose.bind(F);F.pose=(dt)=>{{F.st={{n:'boast',t:0.98}};F.px={kx};F.py={ky};F.pa={ka};F.pz=0;F.vel.set(0,0,0);F.look2=at({gx},{gy},60);ps(dt);}};sim(70);F.hour=F.hourW=0.35;sim(2);
const K=__charKit,mk=(look,x,y,ry,f)=>{{const c=K.buildCharacter(Object.assign({{}},__Meta.look(),look),{{}}),q=c.userData.rig;c.position.copy(at(x,y,0));c.rotation.y=ry;K.animateCharacter(c,1.0,0,{{rest:false,still:true}});if(f)f(c,q);g.scene.add(c);return c;}};
mk({{hat:'gnome'}},{gx},{gy},{gr},(c,q)=>{{q.legR.rotation.x=-0.42;q.legL.rotation.x=0.36;q.body.rotation.x=-0.10;q.head.rotation.x=-0.34;}});
g.render=r;"""
d['bigthrone']=[{"c":[-330,-668,74,3.27,0.30],"js":js}]
open(p,'w').write(json.dumps(d))
