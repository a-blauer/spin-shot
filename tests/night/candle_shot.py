# (NOTES 611) candle_shot.py [NAME=value ...]: writes the scene of level 39's picture into tools/level_shots.json (candle_card.sh takes it)
import json, sys, re
JS = r"""
g.toSpawn=0;g.spawned=999;g.godMode=true;P.god=true;const R=D.rule,at=(x,y,z=0)=>{const X=A.c[0]+x,Z=A.c[1]+y;return new V(X,g.zoneZ(X,Z)+z,Z);},df=(m)=>g.data.enemies.findIndex(E=>E.folk&&E.model===m);
for(const E of g.enemies)E.dead=E.remove=true;R.cxTick=()=>{};R.playT=999;g.pickSpawn=()=>null;const r=g.render;g.render=()=>{};const sim=(n,p,f)=>{for(let i=0;i<n;i++){const q=typeof p==='function'?p(i/n):p;P.pos.copy(at(q[0],q[1],91));P.vel.set(0,0,0);P.health=P.maxHealth;if(f)f(i);__sim(1,{});}};
R.open(0,false);R.open(1,false);for(const K of R.buds)K.G.visible=false;R.k=2;sim(20,[0,5600]);D.bossT=0.05;sim(330,[0,5600],()=>{const q=R.foe;if(q){q.bossTimer=9;q.bossAttack=-1;}});const e=R.foe;
const CAST=[CASTL],ALL=[];for(const [m,x,y,yaw,s,t] of CAST){const E=g.spawnEnemy(df(m),at(x,y,110),false,-1,1,1,0,true);if(!E)continue;E.emerge=0;E.noLoot=true;E.affixes=0;E.innate=0;E.shieldHp=0;E.shield=0;E.health=E.maxHealth=1e9;E.puppet.mods=[];E.__p=at(x,y,E.half);E.__w=t;E.__s=s;E.__y=yaw===null?Math.atan2(GX-x,GY-y):yaw/57.3;ALL.push(E);}
for(const E of ALL){E.takeHit=()=>0;E.think=()=>{};E.physics=()=>{};E.__n=Math.round(E.__w*60);}
const hold=(i)=>{for(const E of g.enemies)if(!E.isBoss&&!ALL.includes(E))E.dead=E.remove=true;for(const E of ALL){const s=Math.sin(E.__y),c=Math.cos(E.__y),v=E.__s?0:330;E.pos.copy(E.__p);E.vel.set(s*v,0,c*v);E.windup=0;E.attackCd=9;E.staggerT=0;E.burnT=0;E.lkP=new V(E.pos.x+s*900,E.pos.y,E.pos.z+c*900);if(E.__s)E.stance={n:E.__s,t:E.__w};if(E.puppet)E.puppet.yaw3=E.__y;}
 if(e){if(!go){e.bossAttack=-1;e.bossTimer=9;e.puppet.yaw3=e.yaw=Math.atan2(GX-BX,GY-BY)+BTURN;}e.pos.copy(at(BX,BY,e.half));e.vel.set(0,0,0);}};let go=false;
const W=[PATH],walk=(k)=>{const u=k*(W.length-1),i=Math.min(W.length-2,Math.floor(u)),f=u-i;return [W[i][0]+(W[i+1][0]-W[i][0])*f,W[i][1]+(W[i+1][1]-W[i][1])*f];};
sim(20,W[0],hold);const w0=Math.round(BT*60)-WALKN;if(w0<0)sim(WALKN,walk,hold);else{go=true;e.bossAttack=-1;e.act=null;e.ownHist=[];e.ownNext='BACT';e.bossTimer=0;e.phase=BPH;sim(w0,W[0],hold);sim(WALKN,walk,hold);}g.hazards.clear();
const K=__charKit,mk=(look,x,y,a,f)=>{const c=K.buildCharacter(Object.assign({},__Meta.look(),look),{}),q=c.userData.rig,p=at(x,y,0);c.position.copy(p);c.rotation.y=a;K.animateCharacter(c,GT,GRUN,{rest:false,still:!GRUN});if(f)f(c,q);g.scene.add(c);return c;};
mk({hat:'gnome',outfit:'drifter',beard:'long',haircol:'ginger',back:'none',shoulder:'none'},GX,GY,GA,(c,q)=>{const di=g.data.weapons.findIndex(w=>w.name===GUN);K.fitHeld(c,g.vm.constructor.displayModel(g,di,0));K.poseHeld(c,0,GP,0);POSE});
g.render=r;
"""
cfg = dict(CAMX=960, CAMY=5290, CAMZ=112, YAW=2.63, PITCH=0.20, FOV=56, GX=808, GY=5835, GA=1.25, GT=1.0, GRUN=0, GUN="'Blunderbuss'", GP=0.1, BX=400, BY=6240, BACT='TalPour', BT=1.15, BPH=1, BTURN=0.0, WALKN=44,
  PATH='[-1300,5650],[-600,5640],[100,5660],[700,5760],[808,5835]', POSE='q.legR.rotation.x=-0.5;q.legL.rotation.x=0.45;',
  CASTL="['Waxling',395,5735,null,'',0.2],['Waxling',150,5830,null,'',0.55],['Waxling',-60,5700,null,'',0.8],['Waxling',-330,5900,null,'',0.35],['Waxling',-520,5740,null,'',0.1],['Chorister',1150,7250,null,'sing',0.8],['Chorister',1400,7050,null,'sing',0.9],['Gargoyle',-1000,7100,null,'',0.4]")
for a in sys.argv[1:]: k, v = a.split('=', 1); cfg[k] = type(cfg[k])(v) if not isinstance(cfg[k], str) else v
js = JS
for k in sorted(cfg, key=len, reverse=True): js = re.sub(r'\b%s\b' % k, lambda m, k=k: '(%s)' % cfg[k] if isinstance(cfg[k], (int, float)) else str(cfg[k]), js)
p = '/home/claude/dmh-web/tools/level_shots.json'; d = json.load(open(p)); d['candle'] = [{'c': [cfg['CAMX'], cfg['CAMY'], cfg['CAMZ'], cfg['YAW'], cfg['PITCH'], cfg['FOV']], 'js': js, 'folk': ['bon1', 'cul1', 'wax1', 'wax2']}]; json.dump(d, open(p, 'w'))
