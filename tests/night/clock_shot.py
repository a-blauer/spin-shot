import json, sys
JS = r"""
g.toSpawn=0;g.spawned=999;g.godMode=true;P.god=true;const R=D.rule,at=(x,y,z=0)=>{const X=A.c[0]+x,Z=A.c[1]+y;return new V(X,(A.terrain?A.terrain.H(X,Z):0)+z,Z);};
for(const E of g.enemies)E.dead=E.remove=true;R.cxTick=()=>{};R.spawnAt=()=>null;g.pickSpawn=()=>null;const r=g.render;g.render=()=>{};const p0=at(GX-60,GY-500,92),sim=(n,f)=>{for(let i=0;i<n;i++){for(const E of g.enemies)if(!E.isBoss)E.dead=E.remove=true;P.pos.copy(p0);P.vel.set(0,0,0);P.health=P.maxHealth;if(f)f(i);__sim(1,{});}};
R.open(0,false);R.open(1,false);R.k=2;sim(10);D.bossT=0.05;sim(60*4);const E=g.boss;for(let i=0;i<700&&E.enterT>0;i++)sim(1);E.haltK=1;
const B=E.puppet,Q=B.actor,hp=at(HX,HY,0);E.pos.copy(hp).y+=E.half;B.feet.copy(hp);B.yaw3=HA;Q.still();Q.set(null);const eye=at(GX,GY,150);Q.look=at(CAMX,CAMY,150);for(let i=0;i<40;i++)Q.tick(1/60);for(let i=0;i<Math.round(HT*60);i++){Q.set({n:HN,t:i/60});Q.tick(1/60);B.feet.copy(hp);}
const FL=[FIRES];for(const [x,y,l,a] of FL)g.hazards.marker(at(x,y,0),1,l,0.02,[1,0.3,0.1],80,{kind:1,w:120,yaw:a});
const mw=R.skyTick.bind(R);R.skyTick=(dt)=>{const m=R.moon;m.x=MX;m.y=MY;m.z=MZ;mw(0);};
sim(26,()=>{B.feet.copy(hp);E.pos.copy(hp).y+=E.half;});for(const H of g.hazards.list)if(H.kind==='Marker')H.age=99;
const K=__charKit,mk=(look,x,y,a,f)=>{const c=K.buildCharacter(Object.assign({},__Meta.look(),look),{}),q=c.userData.rig,p=at(x,y,0);c.position.copy(p);c.rotation.y=a;K.animateCharacter(c,1.0,0,{rest:false,still:true});if(f)f(c,q);g.scene.add(c);return c;};
mk({hat:'gnome',outfit:'drifter',beard:'long',haircol:'ginger'},GX,GY,GA,(c,q)=>{q.legR.rotation.x=-0.50;q.legL.rotation.x=0.44;q.body.rotation.x=-0.14;q.head.rotation.x=-0.18;});
g.render=r;
"""
cfg = dict(CAMX=560, CAMY=7180, CAMZ=96, YAW=3.1416 + 0.10, PITCH=0.215, FOV=54, GX=430, GY=7560, GA=0.25, HX=930, HY=8000, HA=-2.35, HN="'rear'", HT=0.74, MX=0.235, MY=0.40, MZ=0.9, FIRES='[760,7820,420,0.5]')
for a in sys.argv[1:]: k, v = a.split('=', 1); cfg[k] = type(cfg[k])(v) if not isinstance(cfg[k], str) else v
js = JS
for k in sorted(cfg, key=len, reverse=True):
    import re; js = re.sub(r'\b%s\b' % k, str(cfg[k]), js)
p = '/home/claude/dmh-web/tools/level_shots.json'; d = json.load(open(p)); d['clock'] = [{'c': [cfg['CAMX'], cfg['CAMY'], cfg['CAMZ'], cfg['YAW'], cfg['PITCH'], cfg['FOV']], 'js': js, 'folk': ['bon1', 'cul1', 'bon2']}]; json.dump(d, open(p, 'w'))
