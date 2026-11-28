import json, sys, os
# ez/worm.py DEST ROOM -> ez/worm.json : one Rootworm against a player who stands, then runs off, then comes close.
# Prints its timeline (up / going down / digging / cracks / coming up), how far it drifted while up (should be 0),
# a blast and a shove while up (should not move it), bites and hits, and how near it came up.
dest, room = sys.argv[1], int(sys.argv[2])
pre = ("const g=__dmh,D=g.descent;g.godMode=true;g.tip=()=>{};g.hud.toast=()=>{};g.banner=()=>{};g.phaseTimer=0;__sim(30);"
       "if(D.room!==%d){D.enter(%d);__sim(5);}window.__errs=[];const oe=console.error;console.error=(...a)=>{__errs.push(String(a[0]).slice(0,160));oe(...a)};'a'" % (room, room))
run = r"""(()=>{const g=__dmh,D=g.descent,A=D.A(),[cx,cy]=A.c,P=g.player,V=P.pos.constructor;
const stop=()=>{for(const E of g.enemies){E.dead=true;E.remove=true;}g.toSpawn=g.spawned;g.spawnTimer=1e9;};stop();__sim(2);
const wi=g.data.enemies.findIndex(e=>e.ai==='Burrower'&&e.map===6);
let S=null;for(let k=0;k<200&&!S;k++){const p=g.findFreeLocationNear(new V(cx,0,cy),0,Math.min(A.hx,A.hy)*0.5);if(p&&g.findFreeLocationNear(p,1800,2300))S=p;}
const at=g.findFreeLocationNear(S,1800,2300);P.pos.set(S.x,S.y+90,S.z);__sim(1);
const W=g.spawnEnemy(wi,at.clone().add(new V(0,60,0)),false,-1,1,1,0,false);
let bites=0,hits=0;const ms=W.meleeStrike.bind(W);W.meleeStrike=()=>{bites++;return ms()};const rd=P.receiveDamage.bind(P);P.receiveDamage=(d,src,...r)=>{if(src===W)hits++;return rd(d,src,...r)};
const tl=[];let st='',t=0,drift=0,maxStep=0,upFrom=null,lastP=W.pos.clone(),ups=[];
const state=()=>W.dead?'dead':W.burrowed?(W.diveK<1?'down':W.upT>0?'cracks':'digging'):W.emerge>0?'coming up':'up';
const tick=(n,mv)=>{for(let i=0;i<n;i++){if(mv)mv();P.health=P.maxHealth;__sim(1);t+=1/60;const s=state();if(s!==st){const d=Math.round(Math.hypot(W.pos.x-P.pos.x,W.pos.z-P.pos.z));tl.push(t.toFixed(1)+' '+s+' @'+d);if(s==='coming up')ups.push(d);st=s;}
const step=Math.hypot(W.pos.x-lastP.x,W.pos.z-lastP.z);maxStep=Math.max(maxStep,step);lastP.copy(W.pos);
if(s==='up'&&W.anchorAt){drift=Math.max(drift,Math.hypot(W.pos.x-W.anchorAt.x,W.pos.z-W.anchorAt.z));}}};
tick(60*14);
// run off in a straight line for 3 s (840 a second), then stand
const dir=new V(S.x-W.pos.x,0,S.z-W.pos.z).normalize();let far=null;for(let k=0;k<60&&!far;k++){const p=g.findFreeLocationNear(new V(S.x+dir.x*2500,0,S.z+dir.z*2500),0,600);if(p)far=p;}
if(far){const from=P.pos.clone();let f=0;tick(180,()=>{f++;P.pos.lerpVectors(from,new V(far.x,far.y+90,far.z),Math.min(1,f/180));});}
tick(60*14);
// up and near: a blast and a shove do not move it
let knock='n/a';{let k=0;while(state()!=='up'&&k<900){tick(1);k++;}if(state()==='up'){const p0=W.pos.clone();W.applyKnock(new V(3000,900,0));W.vel.x=2500;W.vel.z=-1800;W.launch(new V(0,900,0),false,true);tick(12);knock=Math.round(Math.hypot(W.pos.x-p0.x,W.pos.z-p0.z))+' up '+Math.round(W.pos.y-p0.y);}}
// walk right up to it: it should bite
{const k0=bites;let k=0;while(state()!=='up'&&k<900){tick(1);k++;}const q=W.pos.clone(),d=new V(P.pos.x-q.x,0,P.pos.z-q.z).normalize();P.pos.set(q.x+d.x*200,P.pos.y,q.z+d.z*200);tick(120,()=>{P.pos.x=q.x+d.x*200;P.pos.z=q.z+d.z*200;});}
const cell=g.cellOf(W.pos.x,W.pos.z);
return JSON.stringify({dest:'%DEST%',room:D.room,timeline:tl.slice(0,40),cameUpAt:ups,maxDriftWhileUp:+drift.toFixed(1),maxStepPerFrame:Math.round(maxStep),knock,bites,hits,onGrid:g.navFree(cell[0],cell[1]),alive:!W.dead,errs:__errs.slice(0,3),dmhErr:!!window.__dmhErr})})()""".replace('%DEST%', dest)
json.dump({"w": 480, "h": 270, "query": "&map=6&dest=" + dest, "steps": [{"js": pre}, {"js": run}]}, open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'worm.json'), 'w'))
