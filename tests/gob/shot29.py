import json
p='/home/claude/dmh-web/tools/level_shots.json'; d=json.load(open(p))
js=r"""g.toSpawn=0;g.spawned=999;g.godMode=true;P.god=true;const R=D.rule,T=__THREE,at=(x,y,z=0)=>new V(A.c[0]+x,A.terrain.H(A.c[0]+x,A.c[1]+y)+z,A.c[1]+y),df=(m)=>g.data.enemies.findIndex(E=>E.folk&&E.model===m);for(const E of g.enemies)E.dead=E.remove=true;for(const K of R.buds){Object.defineProperty(K,'gone',{get:()=>true,set(){}});K.G.visible=false;}R.open1(false);R.pulled('',false);R.over(false);R.hutGo(false);
const r=g.render;g.render=()=>{};const p0=P.pos.clone(),sim=(n)=>{for(let i=0;i<n;i++){P.pos.copy(p0);P.vel.set(0,0,0);P.health=P.maxHealth;__sim(1,{});}};sim(20);
const H=R.hut;H.p.copy(at(-1050,-3150));H.p.y=0;H.yaw=Math.PI-0.42;H.o.face=H.yaw;for(const q of H.legs){H.under(q,q.f);q.yaw=H.yaw;q.u=-1;}H.lk=0;H.rl=0.09;H.pt=0.12;H.h=960;H.tick=()=>{};H.pose();
const L={hat:'gnome'};const K=__charKit,c=K.buildCharacter(Object.assign({},__Meta.look(),L),{hands:['fist','fist']}),q=c.userData.rig,B=4.6;c.scale.setScalar(B);c.position.copy(at(-60,-1900,0));c.rotation.y=0.12;K.animateCharacter(c,1.0,0,{rest:true,still:true});if(q.gun)q.gun.visible=false;
q.legR.rotation.x=-0.95;q.legR.position.y+=7;q.legL.rotation.x=0.10;q.body.rotation.x=-0.06;q.body.rotation.z=0.05;q.armL.rotation.set(-2.62,0,-0.62);q.armR.rotation.set(-2.62,0,0.62);q.head.rotation.x=0.22;q.head.rotation.y=-0.1;g.scene.add(c);
const u=R.gi.pump(0);u.position.copy(at(-30,-1850,0));u.position.y+=172*B+150;u.rotation.set(0.12,0.4,0.1);u.scale.setScalar(0.92);
const mk=(m,x,y,s,vx,vy)=>{const E=g.spawnEnemy(df(m),at(x,y,120),false,-1,1,1,0,false);if(!E)return;E.emerge=0;E.noLoot=true;E.affixes=0;E.innate=0;E.shieldHp=0;E.shield=0;E.puppet.mods=[];E.fleeT=9;E.stance={n:'flee',t:s};E.heldT=g.time+9;E.__v=[vx,vy,x,y];return E;};
const G=[['Nipper',-150,-1120,.2,-.15,1],['Nipper',-230,-1560,.36,-.1,1],['Basher',-330,-1500,.5,-.25,1],['Nipper',330,-1330,.1,.2,1],['Slinger',560,-1700,.35,.3,1],['Slicer',-640,-1780,.6,-.3,1],['Nipper',240,-1660,.3,.1,1],['Basher',470,-1470,.15,.3,1],['Nipper',-560,-1330,.42,-.4,1]].map(a=>mk(...a)).filter(Boolean);
for(let i=0;i<26;i++){for(const E of G){const v=E.__v;E.pos.copy(at(v[2]+v[0]*i*7,v[3]+v[1]*i*7,E.half));E.vel.set(v[0]*420,0,v[1]*420);E.grounded=true;E.puppet.yaw3=Math.atan2(v[0],v[1]);E.yaw=E.puppet.yaw3;E.stance={n:'flee',t:.3+i/60};}sim(1);}
g.hazards.clear();g.render=r;"""
d['granny']=[{"c":[210,-640,74,0.19,0.33],"js":js,"folk":["gob1","gob2","gob3"]}]
json.dump(d,open(p,'w'),ensure_ascii=False,indent=0) if False else open(p,'w').write(json.dumps(d))
