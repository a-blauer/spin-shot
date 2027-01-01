import json, sys, re
JS = r"""
g.toSpawn=0;g.spawned=999;g.godMode=true;P.god=true;const R=D.rule,at=(x,y,z=0)=>{const X=A.c[0]+x,Z=A.c[1]+y;return new V(X,(A.terrain?A.terrain.H(X,Z):0)+z,Z);},df=(m)=>g.data.enemies.findIndex(E=>E.folk&&E.model===m);
for(const E of g.enemies)E.dead=E.remove=true;R.cxTick=()=>{};R.comes=()=>null;R.mir.lazy=false;R.sow=()=>{};const r=g.render;g.render=()=>{};const p0=at(CAMX-200,CAMY-400,92),sim=(n,f)=>{for(let i=0;i<n;i++){P.pos.copy(p0);P.vel.set(0,0,0);P.health=P.maxHealth;if(f)f(i);__sim(1,{});}};
R.open(0,false);sim(20);R.pen=[[],[]];for(let i=0;i<60;i++)R.pen[1].push({m:'Belle',h:1,x:0,y:0,el:0,soul:null,ca:0});
const M=R.mir;M.size=1024;for(const q of M.L){for(const t of q.rt)if(t)t.dispose();q.rt=[null,null];}const MQ=M.L[MI];M.take(MQ,1);M.o.done();M.cool=0;
const CAST=[CASTL];
const ALL=[];for(const [m,x,y,yaw,s,t,k,up] of CAST){const E=g.spawnEnemy(df(m),at(x,y,110),false,-1,1,1,0,true);if(!E)continue;E.emerge=0;E.noLoot=true;E.affixes=0;E.innate=0;E.shieldHp=0;E.shield=0;E.puppet.mods=[];E.__p=at(x,y,E.half+(up||0));E.__w=t;E.__s=s;E.__y=yaw===null?Math.atan2(GX-x,GY-y):yaw/57.3;ALL.push(E);}
for(const E of ALL){E.think=()=>{};E.physics=()=>{};E.__v=()=>{const s=Math.sin(E.__y),c=Math.cos(E.__y);E.vel.set(s*300,0,c*300);};}
const hold=()=>{for(const E of ALL){E.pos.copy(E.__p);E.__v();E.windup=0;E.attackCd=9;E.staggerT=0;E.lkP=new V(E.pos.x+E.vel.x*9,E.pos.y,E.pos.z+E.vel.z*9);if(E.__s)E.stance={n:E.__s,t:E.__w};if(E.puppet){E.puppet.yaw3=E.__y;}}};
for(const E of ALL){const n=Math.round(E.__w*60);E.__n=n;}
sim(70,(i)=>{hold();for(const E of ALL)if(i>=30+E.__n%40)E.vel.multiplyScalar(0.9);});
const K=__charKit,mk=(look,x,y,a,f)=>{const c=K.buildCharacter(Object.assign({},__Meta.look(),look),{}),q=c.userData.rig,p=at(x,y,0);c.position.copy(p);c.rotation.y=a;K.animateCharacter(c,1.0,0,{rest:false,still:true});if(f)f(c,q);g.scene.add(c);return c;};
mk({hat:'gnome',outfit:'drifter',beard:'long',haircol:'ginger',back:'none',shoulder:'none'},GX,GY,GA,(c,q)=>{const di=g.data.weapons.findIndex(w=>w.name===GUN);K.fitHeld(c,g.vm.constructor.displayModel(g,di,0));K.poseHeld(c,0,GP,0);POSE});
if(LIGHT){const L=__THREE;const pl=at(GX,GY,180);g.fx.light&&g.fx.light(pl,[1,0.72,0.38],900,0.05);}
const FG=[FIGS];MQ.m.uniforms.F.value.forEach((f,k)=>{const q=FG[k];if(q)f.set(q[0],q[1],q[2],q[3]);else f.w=0;});MQ.m.uniforms.O.value=GLOW;
window.__holdCard=hold;g.render=r;
"""
cfg = dict(CAMX=2120, CAMY=-2920, CAMZ=118, YAW=-2.520, PITCH=0.085, FOV=56, MI=3, GX=2560, GY=-2420, GA=1.5, LIGHT=0, GLOW=0.9, GUN="'Winchester'", GP=0.2, FIGS='[124,170,0.4,1],[-124,170,-0.5,1],[330,330,-0.6,1],[-330,330,0.5,1]', POSE='q.legR.rotation.x=-0.18;q.legL.rotation.x=0.16;',
  CASTL="['Rattler',2620,-2054,null,'',0.2,1],['Rattler',2427,-2160,null,'',0.55,1],['GraveGuard',2374,-1880,null,'',0.3,1],['Rattler',2198,-2023,null,'',0.8,1],['Candlehead',2734,-1662,null,'',0.3,1],['Rattler',2380,-1443,null,'',0.1,1],['Headpitcher',2120,-1620,null,'',0.3,1],['Pallbearer',2420,-1050,null,'',0.4,1],['Rattler',2650,-1250,null,'',0.7,1],['Candlehead',2001,-1224,null,'',0.7,1]")
for a in sys.argv[1:]: k, v = a.split('=', 1); cfg[k] = type(cfg[k])(v) if not isinstance(cfg[k], str) else v
js = JS
for k in sorted(cfg, key=len, reverse=True): js = re.sub(r'\b%s\b' % k, lambda m, k=k: str(cfg[k]), js)
p = '/home/claude/dmh-web/tools/level_shots.json'; d = json.load(open(p)); d['mirror'] = [{'c': [cfg['CAMX'], cfg['CAMY'], cfg['CAMZ'], cfg['YAW'], cfg['PITCH'], cfg['FOV']], 'js': js, 'folk': ['bon1', 'cul1', 'gho1']}]; json.dump(d, open(p, 'w'))
