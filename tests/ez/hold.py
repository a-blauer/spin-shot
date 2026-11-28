import json, sys, os
# ez/hold.py ROOM DEST SPOTS SECS -> ez/hold.json : hold the player on SPOTS open spots in turn (SECS each); after each
# move, how long until three of the horde are on you; jumps, jumps through space, and where new ones come up
room, dest, n, secs = int(sys.argv[1]), sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
pre = ("const g=__dmh,D=g.descent;g.godMode=true;g.tip=()=>{};g.hud.toast=()=>{};g.banner=()=>{};g.phaseTimer=0;__sim(30);"
       "if(D.room!==%d){D.enter(%d);__sim(5);}window.__errs=[];const oe=console.error;console.error=(...a)=>{__errs.push(String(a[0]).slice(0,160));oe(...a)};'a'" % (room, room))
run = r"""(()=>{const g=__dmh,D=g.descent,A=D.A(),[cx,cy]=A.c,P=g.player,V=P.pos.constructor;
for(const E of g.enemies){E.dead=true;E.remove=true;}__sim(2);g.toSpawn=g.spawned+9999;g.spawnTimer=0;
let k=0;while(!g.enemies.some(e=>!e.dead)&&k<600){__sim(1);k++;}
const any=g.enemies.find(e=>!e.dead);if(!any)return 'no enemy';const proto=Object.getPrototypeOf(any);
let jumps=0,jumpBy={};const ol=proto.launch;proto.launch=function(v,a,b){if(!this.isBoss&&v.y>200){jumps++;const n=this.def.name;jumpBy[n]=(jumpBy[n]||0)+1;}return ol.call(this,v,a,b)};
const spots=[];let tries=0;while(spots.length<%N%&&tries<400){tries++;const p=g.findFreeLocationNear(new V(cx,0,cy),0,Math.min(A.hx,A.hy)*0.8);if(p&&spots.every(q=>Math.hypot(q.x-p.x,q.z-p.z)>1800))spots.push(p);}
const last=new Map(),seen=new Set(g.enemies);let eSec=0,tele=[],sp={n:0,front:0,side:0,behind:0,closeBehind:0,close:0,other:0},fwd=new V(),reach=[],burrowSeen=0;
for(const S of spots){let t3=null;const yaw=Math.random()*6.28;for(let f=0;f<%SECS%*60;f++){P.pos.set(S.x,S.y+90,S.z);P.vel.set(0,0,0);P.yaw=yaw;P.pitch=0;P.health=P.maxHealth;__sim(1);
g.camera.getWorldDirection(fwd);fwd.y=0;fwd.normalize();let on=0;
for(const E of g.enemies){if(E.dead||E.remove)continue;if(!E.isBoss)eSec+=1/60;if(E.burrowed)burrowSeen++;
const L=last.get(E);if(L){const d=Math.hypot(E.pos.x-L[0],E.pos.z-L[1]);if(d>160)tele.push([E.def.name,Math.round(d)]);}last.set(E,[E.pos.x,E.pos.z]);
const dx=E.pos.x-P.pos.x,dz=E.pos.z-P.pos.z,d=Math.hypot(dx,dz)||1;if(d<400&&!E.burrowed)on++;
if(!seen.has(E)){seen.add(E);if(E.isBoss)continue;if(!E.fromSpawner&&E.fromSpawner!==undefined){sp.other++;continue;}const c=(dx*fwd.x+dz*fwd.z)/d;sp.n++;if(c>0.5)sp.front++;else if(c<-0.5){sp.behind++;if(d<2600){sp.closeBehind++;(sp.cbAt=sp.cbAt||[]).push([f,Math.round(d)]);}}else sp.side++;if(d<1400)sp.close++;}}
if(on>=3&&t3===null)t3=+(f/60).toFixed(1);}reach.push(t3);}
proto.launch=ol;
return JSON.stringify({room:D.room,arena:D.arena,spots:spots.length,enemyMin:+(eSec/60).toFixed(1),jumps,jumpsPerEnemyMin:+(jumps/Math.max(eSec/60,0.01)).toFixed(2),jumpBy,teleports:tele.length,tele:tele.slice(0,5),spawns:sp,secsTill3On:reach,errs:__errs.slice(0,3),dmhErr:!!window.__dmhErr})})()""".replace('%N%', str(n)).replace('%SECS%', str(secs))
json.dump({"w": 480, "h": 270, "query": "&map=6&dest=" + dest, "steps": [{"js": pre}, {"js": run}]}, open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'hold.json'), 'w'))
