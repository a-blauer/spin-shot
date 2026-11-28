import json, sys, os
# ez/wboss.py DEST ROOM BOSSNAME SECS -> ez/wboss.json : a worm boss in a room; the player stands, then runs to a new
# open spot every 6 s. Prints what it did, whether it ever moved while up (it should not), how it moved under the floor
# (no jumps), and where it came up.
dest, room, boss, secs = sys.argv[1], int(sys.argv[2]), sys.argv[3], int(sys.argv[4])
pre = ("const g=__dmh,D=g.descent;g.godMode=true;g.tip=()=>{};g.hud.toast=()=>{};g.banner=()=>{};g.phaseTimer=0;__sim(30);"
       "if(D.room!==%d){D.enter(%d);__sim(5);}window.__errs=[];const oe=console.error;console.error=(...a)=>{__errs.push(String(a[0]).slice(0,160));oe(...a)};'a'" % (room, room))
run = r"""(()=>{const g=__dmh,D=g.descent,A=D.A(),[cx,cy]=A.c,P=g.player,V=P.pos.constructor;
const stop=()=>{for(const E of g.enemies){E.dead=true;E.remove=true;}g.toSpawn=g.spawned;g.spawnTimer=1e9;};stop();__sim(2);
const bi=g.data.bosses.findIndex(b=>b.name==='%BOSS%');D.bossPick=[bi,bi,bi,bi];D.spawnBoss();const B=g.boss;if(!B)return 'no boss';
const spot=()=>{for(let k=0;k<80;k++){const p=g.findFreeLocationNear(new V(cx,0,cy),0,Math.min(A.hx,A.hy)*0.7);if(p&&Math.hypot(p.x-P.pos.x,p.z-P.pos.z)>900)return p;}return P.pos.clone();};
let S=spot();P.pos.set(S.x,S.y+90,S.z);
const atk={},ups=[],tl=[];let t=0,st='',drift=0,upStep=0,digStep=0,lastP=B.pos.clone(),hits=0,dmg=0,stillT=0;
const rd=P.receiveDamage.bind(P);P.receiveDamage=(d,src,...r)=>{hits++;dmg+=d;return rd(d,src,...r)};
const state=()=>B.dead?'dead':B.burrowed?'under':B.emerge>0?'coming up':'up';
let from=null,to=null,mt=0;
for(let f=0;f<%SECS%*60;f++){
 if(f%360===0&&f>0){from=P.pos.clone();const q=spot();to=new V(q.x,q.y+90,q.z);mt=0;}
 if(to){mt++;P.pos.lerpVectors(from,to,Math.min(1,mt/60));if(mt>=60)to=null;}
 if(f===Math.round(%SECS%*60*0.4)){B.health=B.maxHealth*0.6;}if(f===Math.round(%SECS%*60*0.7)){B.health=B.maxHealth*0.3;}
 P.health=P.maxHealth;__sim(1);t+=1/60;
 if(B.bossAttack!==B.__la){if(B.bossAttack>=0){const n=B.attackName();atk[n]=(atk[n]||0)+1;}B.__la=B.bossAttack;}
 const s=state(),d=Math.round(Math.hypot(B.pos.x-P.pos.x,B.pos.z-P.pos.z));if(s!==st){tl.push(t.toFixed(1)+' '+s+(B.bossAttack>=0?'('+B.attackName()+')':'')+' @'+d);if(s==='coming up')ups.push(d);st=s;}
 const step=Math.hypot(B.pos.x-lastP.x,B.pos.z-lastP.z);lastP.copy(B.pos);
 if(s==='up'){upStep=Math.max(upStep,step);if(B.anchorAt)drift=Math.max(drift,Math.hypot(B.pos.x-B.anchorAt.x,B.pos.z-B.anchorAt.z));}
 if(s==='under')digStep=Math.max(digStep,step);
 if(B.dead)break;}
const n={};for(const x of tl){const m=x.match(/\((\w+)\)/);if(m&&/under/.test(x))n[m[1]]=(n[m[1]]||0)+1;}
return JSON.stringify({boss:B.boss.name,anchored:B.anchored,mask:B.attackMask.map(i=>B.attackName.call({bossAttack:i})),phase:B.phase,digsBy:n,attacks:atk,timeline:tl.slice(0,30),cameUpAt:ups,maxUpStep:Math.round(upStep),maxDrift:Math.round(drift),maxDigStep:Math.round(digStep),hits,dmg:Math.round(dmg),errs:__errs.slice(0,3),dmhErr:!!window.__dmhErr})})()""".replace('%BOSS%', boss).replace('%SECS%', str(secs))
json.dump({"w": 480, "h": 270, "query": "&map=6&dest=" + dest, "steps": [{"js": pre}, {"js": run}]}, open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'wboss.json'), 'w'))
