import json, os
# ez/wstill.py DEST ROOM -> ez/wstill.json : stills of a Rootworm and the Great Rootworm doing their new things.
# Every camera spot is checked: clear line to what it looks at, and not inside anything.
import sys
dest = sys.argv[1] if len(sys.argv) > 1 else 'market'; room = int(sys.argv[2]) if len(sys.argv) > 2 else 3
pre = ("const g=__dmh,D=g.descent;g.godMode=true;g.tip=()=>{};g.hud.toast=()=>{};g.banner=()=>{};g.phaseTimer=0;__sim(30);"
       "if(D.room!==%d){D.enter(%d);__sim(5);}g.vm.hidden=true;document.getElementById('hud').style.visibility='hidden';window.__errs=[];const oe=console.error;console.error=(...a)=>{__errs.push(String(a[0]).slice(0,160));oe(...a)};"
       "const P=g.player,V=P.pos.constructor;window.__V=V;"
       "window.__look=(cx,cy,cz,ax,ay,az)=>{window.__dmhHold=false;const k=P.pos.clone();P.pos.set(cx,cy-60,cz);P.vel.set(0,0,0);const dx=ax-cx,dz=az-cz,d=Math.hypot(dx,dz)||1;P.yaw=Math.atan2(-dx,-dz);P.pitch=Math.atan2(ay-cy,d);__sim(1);P.pos.set(cx,cy-60,cz);__sim(0);window.__dmhHold=true;return 1};"
       # a camera eye `dist` from `at`, `h` over its feet, near the angle `pref`, that can see it and is not in anything
       "window.__view=(at,dist,h,pref,ty)=>{const tgt=new V(at.x,at.y+(ty||60),at.z);for(const da of [0,0.45,-0.45,0.9,-0.9,1.4,-1.4,2,-2,2.6,-2.6,3.14]){for(const k of [1,0.8,0.62]){const a=pref+da,c=new V(at.x+Math.cos(a)*dist*k,at.y+h+150,at.z+Math.sin(a)*dist*k);"
       "if(g.phys.lineOfSight(c,tgt)&&!g.phys.overlapsCapsule(new V(c.x,c.y-80,c.z),28,60))return c;}}return null};"
       "window.__shoot=(at,dist,h,pref,ty)=>{const c=__view(at,dist,h,pref,ty);if(!c)return 'no view';return __look(c.x,c.y,c.z,at.x,at.y+(ty||60)*0.8,at.z)};"
       "window.__go=()=>{window.__dmhHold=false;return 1};"
       "window.__until=(c,n,each)=>{for(let i=0;i<n;i++){if(c())return i;if(each)each();P.health=P.maxHealth;__sim(1);}return -1};"
       "window.__clear=()=>{for(const E of g.enemies){E.dead=true;E.remove=true;}g.toSpawn=g.spawned;g.spawnTimer=1e9;g.boss=null;__sim(2);};"
       "window.__pair=(lo,hi)=>{const A=D.A(),[cx,cy]=A.c;for(let k=0;k<300;k++){const p=g.findFreeLocationNear(new V(cx,0,cy),0,Math.min(A.hx,A.hy)*0.5);if(!p)continue;const q=g.findFreeLocationNear(p,lo,hi);if(q&&g.phys.lineOfSight(new V(p.x,p.y+150,p.z),new V(q.x,q.y+60,q.z)))return [p,q];}return null;};"
       "window.__ang=(from,to)=>Math.atan2(to.z-from.z,to.x-from.x);window.__open=(p,r)=>!g.phys.overlapsCapsule(new V(p.x,p.y+200,p.z),r,140);window.__opair=(lo,hi)=>{const A=D.A(),[cx,cy]=A.c;for(let k=0;k<600;k++){const p=g.findFreeLocationNear(new V(cx,0,cy),0,Math.min(A.hx,A.hy)*0.8);if(!p||!__open(p,90))continue;const q=g.findFreeLocationNear(p,lo,hi);if(q&&__open(q,170)&&g.phys.lineOfSight(new V(p.x,p.y+150,p.z),new V(q.x,q.y+60,q.z)))return [p,q];}return __pair(lo,hi);};'a'" % (room, room))
steps = [{"js": pre}]
def js(x): steps.append({"js": "(()=>{const g=__dmh,P=g.player,V=__V;" + x + "})()"})
def shot(n): steps.append({"wait": 300, "shot": n})
hold = "()=>{P.pos.set(p.x,p.y+90,p.z)}"
# ---- a Rootworm
js("__clear();const wi=g.data.enemies.findIndex(e=>e.ai==='Burrower'&&e.map===6);const [p,q]=__pair(1300,1500);window.__p=p;P.pos.set(p.x,p.y+90,p.z);__sim(1);"
   "const W=window.__W=g.spawnEnemy(wi,q.clone().add(new V(0,60,0)),false,-1,1,1,0,false);__until(()=>W.emerge<=0&&W.grounded,300," + hold + ");__sim(25);window.__a=__ang(W.feet(),p);return __shoot(W.feet(),340,0,__a,70)"); shot("w1_front")
js("const W=__W;return __shoot(W.feet(),340,0,__a+1.57,70)"); shot("w2_side")
js("const W=__W;return __shoot(W.feet(),330,0,__a+3.14,70)"); shot("w3_back")
js("const W=__W;return __shoot(W.feet(),200,360,__a+0.6,10)"); shot("w4_above")
# rearing back: someone in its reach
js("const W=__W,f=W.feet(),p=__p;__go();const d=new V(p.x-f.x,0,p.z-f.z).normalize();const n=__until(()=>W.windup>0.25,240,()=>{P.pos.set(f.x+d.x*190,f.y+90,f.z+d.z*190)});return n+' '+__shoot(f,330,0,__a+0.5,70)"); shot("w5_rearing")
# going down: you walk off out of its reach
js("const W=__W,p=__p;__go();const n=__until(()=>W.burrowed&&W.diveK>0.5," + "700," + hold + ");return n+' '+__shoot(W.feet(),340,0,__a+0.4,40)"); shot("w6_going_down")
# digging toward you: from up behind you, and at your eye
js("const W=__W,p=__p;__go();const n=__until(()=>W.burrowed&&W.burrowT>1.9,700," + hold + ");const f=W.feet();const a=__ang(f,p);return n+' '+__shoot(f,Math.hypot(p.x-f.x,p.z-f.z)+250,420,a,0)"); shot("w7_digging_above")
js("const W=__W,p=__p;__go();const n=__until(()=>W.burrowed&&W.burrowT>2.4,300," + hold + ");const f=W.feet();const a=__ang(f,p);return n+' '+__shoot(f,Math.hypot(p.x-f.x,p.z-f.z),0,a,0)"); shot("w8_digging_eye")
js("const W=__W,p=__p;__go();const n=__until(()=>W.upT>0.25,700," + hold + ");const f=W.feet();return n+' '+__shoot(f,420,40,__ang(f,p)+0.5,0)"); shot("w9_cracks")
js("const W=__W,p=__p;__go();const n=__until(()=>!W.burrowed&&W.emerge>0&&W.emerge<0.5,200," + hold + ");const f=W.feet();return n+' '+__shoot(f,420,0,__ang(f,p)+0.5,50)"); shot("w10_coming_up")
# ---- the Great Rootworm
js("__go();__clear();const D=g.descent;const [p,q]=__opair(1100,1400);window.__p=p;P.pos.set(p.x,p.y+90,p.z);__sim(1);const bi=g.data.bosses.findIndex(b=>b.name==='The Great Rootworm');D.bossPick=[bi,bi,bi,bi];D.spawnBoss();const B=window.__B=g.boss;B.bossTimer=99;B.pos.set(q.x,q.y+B.half+40,q.z);B.vel.set(0,0,0);B.anchorAt=null;"
   "__until(()=>B.emerge<=0&&B.grounded,400," + hold + ");__sim(30);B.bossTimer=99;window.__a=__ang(B.feet(),p);return __shoot(B.feet(),750,0,__a,170)"); shot("b1_front")
js("const B=__B;return __shoot(B.feet(),750,0,__a+1.57,170)"); shot("b2_side")
js("const B=__B;return __shoot(B.feet(),420,650,__a+0.4,20)"); shot("b3_above")
# Lash: a line of roots from it to past you, seen from up behind it
js("const B=__B,p=__p;__go();B.bossTimer=99;let li=-1;for(let i=0;i<40;i++)if(B.attackName.call({bossAttack:i})==='Lash')li=i;B.startBossAttack(li);const n=__until(()=>B.bossStep===1&&B.bossT>0.3,300," + hold + ");const f=B.feet();const t=new V(f.x+Math.cos(__a)*650,f.y,f.z+Math.sin(__a)*650);const c=__view(t,900,420,__a+1.57,0);return n+' '+(c?__look(c.x,c.y,c.z,t.x,t.y,t.z):'no view')"); shot("b4_lash")
# Erupt: it goes down, the ground churns toward you, the mark, and up through it
js("const B=__B,p=__p;__go();__until(()=>B.bossAttack<0,300," + hold + ");B.exposedT=0;B.bossTimer=99;let ei=-1;for(let i=0;i<40;i++)if(B.attackName.call({bossAttack:i})==='Erupt')ei=i;B.startBossAttack(ei);const n=__until(()=>B.bossStep===2&&B.bossT>0.4,400," + hold + ");const f=B.feet();return n+' '+__shoot(f,700,520,__ang(f,p)+1.2,0)"); shot("b5_erupt_dig")
js("const B=__B,p=__p;__go();const n=__until(()=>B.bossStep===3&&B.bossT>0.6,400," + hold + ");const f=B.feet();return n+' '+__shoot(f,900,260,__ang(f,p)+0.6,0)"); shot("b6_erupt_mark")
js("const B=__B,p=__p;__go();const n=__until(()=>B.bossStep===4,400," + hold + ");__sim(10);const f=B.feet();return n+' '+__shoot(f,900,60,__ang(f,p)+0.6,140)"); shot("b7_erupt_up")
# Burrow: it moves; the cracks where it is coming up
js("const B=__B,p=__p;__go();__until(()=>B.bossAttack<0,300," + hold + ");B.exposedT=0;B.bossTimer=99;let bi2=-1;for(let i=0;i<40;i++)if(B.attackName.call({bossAttack:i})==='Burrow')bi2=i;B.startBossAttack(bi2);const n=__until(()=>B.bossStep===3&&B.bossT>0.3,700," + hold + ");const f=B.feet();return n+' '+__shoot(f,800,200,__ang(f,p),0)"); shot("b8_burrow_cracks")
steps.append({"js": "window.__dmhHold=false;JSON.stringify({errs:__errs.slice(0,4),dmhErr:!!window.__dmhErr})"})
json.dump({"w": 1000, "h": 560, "query": "&map=6&dest=" + dest, "steps": steps}, open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'wstill.json'), 'w'))
print(len(steps))
