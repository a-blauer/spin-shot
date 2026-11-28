import json, sys, os
# ez/bstep.py DEST ROOM SECS "Boss A;Boss B;..." -> ez/bstep.json : each boss in turn, the player running to a new open
# spot every 5 s. The largest move it makes in one frame (a dash is ~45; a jump through space would be hundreds), what
# it did, and errors.
dest, room, secs, names = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4].split(';')
pre = ("const g=__dmh,D=g.descent;g.godMode=true;g.tip=()=>{};g.hud.toast=()=>{};g.banner=()=>{};g.phaseTimer=0;__sim(30);"
       "if(D.room!==%d){D.enter(%d);__sim(5);}window.__errs=[];const oe=console.error;console.error=(...a)=>{__errs.push(String(a[0]).slice(0,160));oe(...a)};'a'" % (room, room))
run = r"""(()=>{const g=__dmh,D=g.descent,A=D.A(),[cx,cy]=A.c,P=g.player,V=P.pos.constructor,out=[];
for(const name of %NAMES%){
for(const E of g.enemies){E.dead=true;E.remove=true;}g.toSpawn=g.spawned;g.spawnTimer=1e9;g.boss=null;__sim(2);
const bi=g.data.bosses.findIndex(b=>b.name===name);D.bossPick=[bi,bi,bi,bi];D.spawnBoss();const B=g.boss;if(!B){out.push(name+': no boss');continue;}
const spot=()=>{for(let k=0;k<80;k++){const p=g.findFreeLocationNear(new V(cx,0,cy),0,Math.min(A.hx,A.hy)*0.7);if(p&&Math.hypot(p.x-P.pos.x,p.z-P.pos.z)>700)return p;}return P.pos.clone();};
let S=spot();P.pos.set(S.x,S.y+90,S.z);const atk={};let big=0,bigAt='',lastP=B.pos.clone(),from=null,to=null,mt=0,la=-2;
for(let f=0;f<%SECS%*60;f++){if(f%300===0&&f>0){from=P.pos.clone();const q=spot();to=new V(q.x,q.y+90,q.z);mt=0;}if(to){mt++;P.pos.lerpVectors(from,to,Math.min(1,mt/50));if(mt>=50)to=null;}
if(f===Math.round(%SECS%*60*0.45))B.health=B.maxHealth*0.6;if(f===Math.round(%SECS%*60*0.75))B.health=B.maxHealth*0.3;
P.health=P.maxHealth;__sim(1);if(B.bossAttack!==la){if(B.bossAttack>=0){const n=B.attackName();atk[n]=(atk[n]||0)+1;}la=B.bossAttack;}
const st=Math.hypot(B.pos.x-lastP.x,B.pos.z-lastP.z);if(st>big&&f>5){big=st;bigAt=B.bossAttack>=0?B.attackName():'-';}lastP.copy(B.pos);if(B.dead)break;}
out.push(name+': maxStep '+Math.round(big)+' ('+bigAt+') '+JSON.stringify(atk));B.takeHit&&(B.ward=0,B.health=1);}
return JSON.stringify({out,errs:__errs.slice(0,4),dmhErr:!!window.__dmhErr})})()""".replace('%NAMES%', json.dumps(names)).replace('%SECS%', str(secs))
json.dump({"w": 480, "h": 270, "query": "&map=6&dest=" + dest, "steps": [{"js": pre}, {"js": run}]}, open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'bstep.json'), 'w'))
