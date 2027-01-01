# (NOTES 612) barrow_shot.py [NAME=value ...]: writes the scene of level 40's picture into tools/level_shots.json (barrow_card.sh takes it)
import json, sys, re
JS = r"""
const r=g.render;g.render=()=>{};g.godMode=true;P.god=true;const F=D.raid,at=(x,y,z=0)=>new V(A.c[0]+x,z,A.c[1]+y),me=at(CAMX,CAMY-260,95),sim=(n,f)=>{for(let i=0;i<n;i++){P.pos.copy(me);P.vel.set(0,0,0);P.health=P.maxHealth;if(f)f(i);__sim(1,{});}};
D.bossT=0.01;sim(500);F.next=()=>{};F.mv.length=0;for(const m of F.marks)m.age=99;const {HAND,POSE,mix}=F.constructor.moves,C=F.cult,L=[CULT];
const ps=F.pose.bind(F),H0={W:null,s:null};F.eyeP=at(GX,GY,100);F.watch=()=>null;F.pose=(dt)=>{F.sway=SWAY;F.wish.push((H,A)=>{H.p.copy(F.w(SWAY,HEADY,HEADH));const a=A[0];a.w.copy(at(WX,WY,WZ));a.d.set(DX,DZ,DY).normalize();a.u.set(UX,UZ,UY).normalize();a.c=HC;H.jaw=JAW;H.bl=H.br=-0.9;H.bt=-1;H.pitch=HPITCH;H.roll=HROLL;const b=A[1];b.w.copy(at(LX,LY,LZ));b.d.set(0.42,-0.1,-0.9).normalize();b.u.set(0,1,0.1);b.c=POSE.claw;});ps(dt);};
C.P.forEach((p,i)=>{const q=L[i];if(!q){p.on=false;return;}Object.assign(p,{on:true,blown:false,st:'up',t:1+i*0.13,low:0,lean:0,roll:0,flip:0,z:0,a:q[2],to:q[2],x:q[0]-Math.sin(q[2])*620*1.5,y:q[1]-Math.cos(q[2])*620*1.5});});sim(90);
const K=__charKit,mk=(look,x,y,a,f)=>{const c=K.buildCharacter(Object.assign({},__Meta.look(),look),{}),q=c.userData.rig;c.position.copy(at(x,y,0));c.rotation.y=a;K.animateCharacter(c,1.0,0,{rest:false,still:true});if(f)f(c,q);g.scene.add(c);return c;};
mk({hat:'gnome',outfit:'drifter',beard:'long',haircol:'ginger',back:'none',shoulder:'none'},GX,GY,GA,(c,q)=>{const di=g.data.weapons.findIndex(w=>w.name===GUN);K.fitHeld(c,g.vm.constructor.displayModel(g,di,0));K.poseHeld(c,0,GP,0);q.legR.rotation.x=-0.42;q.legL.rotation.x=0.36;});
for(const m of F.marks)m.age=99;g.hazards.clear();g.render=r;
"""
cfg = dict(CAMX=980, CAMY=40, CAMZ=78, YAW=2.80, PITCH=0.22, FOV=58, GX=1010, GY=720, GA=-0.3, GP=0.55, GUN="'Blunderbuss'", WX=2000, WY=1900, WZ=1000, DX=-0.80, DY=-0.60, DZ=0.10, UX=-0.1, UY=0.2, UZ=1, HC='POSE.claw', SWAY=0, HEADY=3010, HEADH=520, JAW=0.5, HPITCH=8, HROLL=3, LX=-2390, LY=1120, LZ=150, CULT="[500,560,3.3],[290,820,3.6],[40,620,3.9],[-420,1300,2.9]")
for a in sys.argv[1:]: k, v = a.split('=', 1); cfg[k] = type(cfg[k])(v) if not isinstance(cfg[k], str) else v
js = JS
for k in sorted(cfg, key=len, reverse=True): js = re.sub(r'\b%s\b' % k, lambda m, k=k: '(%s)' % cfg[k] if isinstance(cfg[k], (int, float)) else str(cfg[k]), js)
p = '/home/claude/dmh-web/tools/level_shots.json'; d = json.load(open(p)); d['barrow'] = [{'c': [cfg['CAMX'], cfg['CAMY'], cfg['CAMZ'], cfg['YAW'], cfg['PITCH'], cfg['FOV']], 'js': js, 'folk': ['gobking', 'cul1', 'bonmar']}]; json.dump(d, open(p, 'w'))
