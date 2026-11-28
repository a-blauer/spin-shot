import json, sys
# ez/mk.py ROOM SECONDS -> ez/run.json : kite in a circle round a Descent room and count jumps, jumps through space, and
# where new ones come up (in front / beside / close behind)
room = int(sys.argv[1]) if len(sys.argv) > 1 else 1
secs = int(sys.argv[2]) if len(sys.argv) > 2 else 60
pre = ("const g=__dmh,D=g.descent;g.godMode=true;g.tip=()=>{};g.hud.toast=()=>{};g.banner=()=>{};g.phaseTimer=0;__sim(30);"
       "if(D.room!==%d){D.enter(%d);__sim(5);}window.__errs=[];const oe=console.error;console.error=(...a)=>{__errs.push(String(a[0]).slice(0,160));oe(...a)};'a'" % (room, room))
run = r"""(()=>{const g=__dmh,D=g.descent,A=D.A(),[cx,cy]=A.c,P=g.player,V=P.pos.constructor;
for(const E of g.enemies){E.dead=true;E.remove=true;}__sim(2);g.toSpawn=g.spawned+9999;g.spawnTimer=0;
let k=0;while(!g.enemies.some(e=>!e.dead)&&k<600){__sim(1);k++;}
const any=g.enemies.find(e=>!e.dead);if(!any)return 'no enemy';const proto=Object.getPrototypeOf(any);
let jumps=0,jumpBy={};const ol=proto.launch;proto.launch=function(v,a,b){if(!this.isBoss&&v.y>200){jumps++;const n=this.def.name;jumpBy[n]=(jumpBy[n]||0)+1;}return ol.call(this,v,a,b)};
const who=[];for(const [o,k] of [[g,'unstick'],[g,'tickStragglers'],[D,'contain'],[g,'evictCasino']]){if(typeof o[k]!=='function')continue;const f0=o[k].bind(o);o[k]=(...q)=>{const b4=g.enemies.map(E=>[E,E.pos.x,E.pos.z]);const r=f0(...q);for(const [E,x,z] of b4){const d=Math.hypot(E.pos.x-x,E.pos.z-z);if(d>100&&!E.dead)who.push([k,E.def.name,Math.round(d)]);}return r};}
const R=Math.min(A.hx,A.hy)*0.5,w=700/R,last=new Map(),seen=new Set(g.enemies);let ang=0,eSec=0,tele=[],sp={n:0,front:0,side:0,behind:0,closeBehind:0,close:0,dsum:0},near=0,fr=0,fwd=new V();
const F=%SECS%*60;for(let f=0;f<F;f++){ang+=w/60;const x=cx+Math.cos(ang)*R,z=cy+Math.sin(ang)*R,tx=-Math.sin(ang),tz=Math.cos(ang);
P.pos.set(x,P.pos.y,z);P.vel.x=tx*700;P.vel.z=tz*700;P.yaw=Math.atan2(-tx,-tz);P.pitch=0;P.health=P.maxHealth;__sim(1);
g.camera.getWorldDirection(fwd);fwd.y=0;fwd.normalize();
for(const E of g.enemies){if(E.dead||E.remove)continue;if(!E.isBoss)eSec+=1/60;
const L=last.get(E);if(L){const d=Math.hypot(E.pos.x-L[0],E.pos.z-L[1]);if(d>160)tele.push([E.def.name,Math.round(d),E.burrowed?1:0]);}last.set(E,[E.pos.x,E.pos.z]);
const dx=E.pos.x-P.pos.x,dz=E.pos.z-P.pos.z,d=Math.hypot(dx,dz)||1;if(d<320)near++;
if(!seen.has(E)){seen.add(E);if(E.isBoss)continue;if(!E.fromSpawner){sp.other=(sp.other||0)+1;continue;}const c=(dx*fwd.x+dz*fwd.z)/d;sp.n++;sp.dsum+=d;if(c>0.5)sp.front++;else if(c<-0.5){sp.behind++;if(d<2600)sp.closeBehind++;}else sp.side++;if(d<1400)sp.close++;}}fr++;}
proto.launch=ol;const camOk=(()=>{const tx=-Math.sin(ang),tz=Math.cos(ang);return (fwd.x*tx+fwd.z*tz).toFixed(2)})();
return JSON.stringify({room:D.room,arena:D.arena,secs:%SECS%,camAlongRun:camOk,enemyMin:+(eSec/60).toFixed(1),jumps,jumpsPerEnemyMin:+(jumps/Math.max(eSec/60,0.01)).toFixed(2),jumpBy,teleports:tele.length,tele:tele.slice(0,6),moved:who.slice(0,6),spawns:{...sp,meanD:Math.round(sp.dsum/Math.max(1,sp.n))},nearPerSec:+(near/fr*60/60).toFixed(2),errs:__errs.slice(0,3),dmhErr:!!window.__dmhErr})})()""".replace('%SECS%', str(secs))
dest = sys.argv[3] if len(sys.argv) > 3 else ""
json.dump({"w": 480, "h": 270, "query": "&map=6" + ("&dest=" + dest if dest else ""), "steps": [{"js": pre}, {"js": run}]}, open(__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)), 'run.json'), 'w'))
print('ok')
