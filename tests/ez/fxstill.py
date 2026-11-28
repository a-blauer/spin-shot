import json, os, sys
# ez/fxstill.py [DEST] -> ez/fxstill.json : stills of what the elements and gun parts look like on enemies, where they
# land, and at the gun. A row of Rotcaps held in place in front of you, one effect each, frozen at a good moment.
dest = sys.argv[1] if len(sys.argv) > 1 else 'market'; room = 1
pre = ("const g=__dmh,D=g.descent;g.godMode=true;g.tip=()=>{};g.hud.toast=()=>{};g.banner=()=>{};g.phaseTimer=0;__sim(30);"
       "if(D.room!==%d){D.enter(%d);__sim(5);}g.vm.hidden=true;document.getElementById('hud').style.visibility='hidden';window.__errs=[];const oe=console.error;console.error=(...a)=>{__errs.push(String(a[0]).slice(0,160));oe(...a)};"
       "window.addEventListener('error',(e)=>__errs.push('ERR '+e.message));"
       "const P=g.player,V=P.pos.constructor;window.__V=V;"
       "window.__look=(cx,cy,cz,ax,ay,az)=>{window.__dmhHold=false;window.__camAt=new V(cx,cy-60,cz);P.pos.set(cx,cy-60,cz);P.vel.set(0,0,0);const dx=ax-cx,dz=az-cz,d=Math.hypot(dx,dz)||1;P.yaw=Math.atan2(-dx,-dz);P.pitch=Math.atan2(ay-cy,d);__sim(1);P.pos.set(cx,cy-60,cz);__sim(0);window.__dmhHold=true;return 1};"
       "window.__until=(c,n,each)=>{for(let i=0;i<n;i++){if(c())return i;if(each)each();P.health=P.maxHealth;__sim(1);}return -1};"
       "window.__clear=()=>{window.__dmhHold=false;for(const E of g.enemies){E.dead=true;E.remove=true;}g.toSpawn=g.spawned;g.spawnTimer=1e9;g.boss=null;__sim(2);};"
       "window.__open=(p,r)=>!g.phys.overlapsCapsule(new V(p.x,p.y+200,p.z),r,140);"
       # a row of n Rotcaps `dist` in front of an open spot, `gap` apart, all in sight; they are held where they stand
       "window.__row=(n,gap,dist)=>{__clear();let ti=g.data.enemies.findIndex(e=>e.name==='Rotcap'&&e.map===6);if(ti<0)ti=g.data.enemies.findIndex(e=>e.name==='Rotcap');const A=D.A(),[cx,cy]=A.c;"
       "for(let k=0;k<500;k++){const p=g.findFreeLocationNear(new V(cx,0,cy),0,Math.min(A.hx,A.hy)*0.8);if(!p||!__open(p,90))continue;const a=Math.random()*6.283,f=new V(Math.cos(a),0,Math.sin(a)),s=new V(-f.z,0,f.x);const spots=[];let ok=true;"
       "for(let i=0;i<n;i++){const o=(i-(n-1)/2)*gap;const q=new V(p.x+f.x*dist+s.x*o,p.y,p.z+f.z*dist+s.z*o);const r=g.findFreeLocationNear(q,0,25);if(!r||Math.abs(r.y-p.y)>30||!__open(r,50)||!g.phys.lineOfSight(new V(p.x,p.y+150,p.z),new V(r.x,r.y+60,r.z))){ok=false;break;}spots.push(r);}"
       "if(!ok)continue;P.pos.set(p.x,p.y+90,p.z);__sim(1);const list=spots.map(r=>{const E=g.spawnEnemy(ti,r.clone().add(new V(0,60,0)),false,-1,1,1,0,false);E.health=E.maxHealth=1e7;return E;});"
       "window.__camAt=null;const keep=()=>{if(window.__camAt)P.pos.copy(window.__camAt);else P.pos.set(p.x,p.y+90,p.z);P.vel.set(0,0,0);for(let i=0;i<list.length;i++){const E=list[i],r=spots[i];E.pos.x=r.x;E.pos.z=r.z;E.vel.x=E.vel.z=0;E.attackT=0;}};"
       "__until(()=>list.every(E=>!(E.emerge>0)&&E.grounded),400,keep);__until(()=>false,20,keep);"
       "const mid=new V(p.x+f.x*dist,p.y,p.z+f.z*dist);window.__R={p,a,f,s,list,spots,keep,mid};return 'ok';}return 'no row';};"
       # look from where you stand, at eye height, at the middle of the row
       "window.__eye=(y)=>{const R=__R;return __look(R.p.x,R.p.y+150,R.p.z,R.mid.x,R.mid.y+(y||70),R.mid.z)};"
       # step closer along the line to the row, toward one of them
       "window.__near=(E,d,h)=>{const R=__R,t=E.pos,dx=R.p.x-t.x,dz=R.p.z-t.z,L=Math.hypot(dx,dz)||1;return __look(t.x+dx/L*d,R.p.y+(h||150),t.z+dz/L*d,t.x,t.y,t.z)};"
       "window.__view=(at,dist,h,pref,ty)=>{const tgt=new V(at.x,at.y+(ty||60),at.z);for(const da of [0,0.45,-0.45,0.9,-0.9,1.4,-1.4,2,-2,2.6,-2.6,3.14]){for(const k of [1,0.8,0.62]){const a=pref+da,c=new V(at.x+Math.cos(a)*dist*k,at.y+h+150,at.z+Math.sin(a)*dist*k);if(g.phys.lineOfSight(c,tgt)&&!g.phys.overlapsCapsule(new V(c.x,c.y-80,c.z),28,60))return c;}}return null};window.__shoot=(at,dist,h,pref,ty)=>{const c=__view(at,dist,h,pref,ty);if(!c)return 'no view';return __look(c.x,c.y,c.z,at.x,at.y+(ty||60)*0.8,at.z)};window.__hp=(E)=>{const c=g.camera.position,d=c.clone().sub(E.pos);d.y=0;d.normalize();return E.pos.clone().addScaledVector(d,E.radius).add(new V(0,20,0))};'a'" % (room, room))
steps = [{"js": pre}]
def js(x): steps.append({"js": "(()=>{const g=__dmh,P=g.player,V=__V;" + x + "})()"})
def shot(n): steps.append({"wait": 300, "shot": n})
run = "window.__dmhHold=false;const R=__R,L=R.list;"
# ---- statuses on the body: none, burning, chilled, bleeding, shocked (left to right)
js("return __row(5,120,420)")
js(run + "L[1].applyBurn(1,60);L[2].applySlow(0.5,60);L[3].applyBleed(30);L[4].shockT=g.time+60;__until(()=>false,30,R.keep);"
   "__eye();window.__dmhHold=false;const n=__until(()=>Math.sin(g.time*41+L[4].id*3)>0.75,200,()=>{R.keep();L[3].bleedT=3;});window.__dmhHold=true;return n"); shot("s1_status_row")
js(run + "__near(L[1],230,150);window.__dmhHold=false;__until(()=>Math.sin(g.time*19+L[1].id)>0.6,60,R.keep);window.__dmhHold=true;return 1"); shot("s2_burning_close")
js(run + "__near(L[2],230,150);return 1"); shot("s3_chilled_close")
js(run + "__near(L[3],230,150);window.__dmhHold=false;__until(()=>Math.sin(g.time*7+L[3].id)>0.85,120,()=>{R.keep();L[3].bleedT=3;});window.__dmhHold=true;return 1"); shot("s4_bleeding_close")
js(run + "__near(L[4],230,150);window.__dmhHold=false;__until(()=>Math.sin(g.time*41+L[4].id*3)>0.75,120,R.keep);window.__dmhHold=true;return 1"); shot("s5_shocked_close")
# ---- what the parts put on them: marked, Lodestone charges, Static Build, tied pair, pinned
js("return __row(6,115,440)")
js(run + "const T=()=>{R.keep();L[0].markUntil=g.time+9;L[0].markAmt=0.25;L[1].lode=3;L[2].statN=6;L[3].tetherTo=L[4];L[4].tetherTo=L[3];L[3].tetherUntil=L[4].tetherUntil=g.time+9;L[5].pinT=g.time+9;L[5].pinAt=L[5].pos.clone().addScaledVector(R.f,140).add(new V(0,-20,0));};"
   "window.__T=T;__until(()=>false,30,T);__eye(60);window.__dmhHold=false;__until(()=>false,4,T);window.__dmhHold=true;return 1"); shot("m1_marks_row")
js(run + "__near(L[1],220,170);window.__dmhHold=false;__until(()=>false,3,__T);window.__dmhHold=true;return 1"); shot("m2_lodestone_close")
js(run + "__near(L[2],220,150);window.__dmhHold=false;__until(()=>false,3,__T);window.__dmhHold=true;return 1"); shot("m3_static_close")
js(run + "__near(L[0],220,150);window.__dmhHold=false;__until(()=>false,3,__T);window.__dmhHold=true;return 1"); shot("m4_marked_close")
# from above, to read the tether line and the pin bolt
js("return __row(3,300,420)")
js(run + "const T=()=>{R.keep();L[0].tetherTo=L[1];L[1].tetherTo=L[0];L[0].tetherUntil=L[1].tetherUntil=g.time+9;L[2].pinT=g.time+9;L[2].pinAt=L[2].pos.clone().addScaledVector(R.f,(L[2].radius||30)+20).add(new V(0,-60,0));};window.__T=T;__until(()=>false,30,T);__eye(60);window.__dmhHold=false;__until(()=>false,4,T);window.__dmhHold=true;return 1"); shot("m5_tied_pinned_row")
js(run + "const f=L[2].pos.clone().add(new V(0,-L[2].half,0));const r=__shoot(f,300,20,Math.atan2(R.s.z,R.s.x),70);window.__dmhHold=false;__until(()=>false,3,__T);window.__dmhHold=true;return r"); shot("m6_pinned_side")
# ---- where a part lands: fire, frost, blood, shock; then mark, echo, stagger, pin
js("return __row(4,150,400)")
js(run + "const k=['fire','ice','blood','shock'];__eye();window.__dmhHold=false;L.forEach((E,i)=>g.fx.partHit(k[i],__hp(E)));__until(()=>false,5,R.keep);window.__dmhHold=true;return 1"); shot("h1_element_hits")
js(run + "__near(L[0],200,150);window.__dmhHold=false;g.fx.partHit('fire',__hp(L[0]));g.fx.partHit('ice',__hp(L[1]));__until(()=>false,5,R.keep);window.__dmhHold=true;return 1"); shot("h2_fire_frost_close")
js(run + "__near(L[2],200,150);window.__dmhHold=false;g.fx.partHit('blood',__hp(L[2]));g.fx.partHit('shock',__hp(L[3]));__until(()=>false,3,R.keep);window.__dmhHold=true;return 1"); shot("h3_blood_shock_close")
js(run + "__eye();window.__dmhHold=false;g.fx.partHit('mark',L[0].pos.clone().add(new V(0,L[0].half+30,0)));g.fx.partHit('echo',__hp(L[1]));g.fx.partHit('stagger',__hp(L[2]));__until(()=>false,4,R.keep);window.__dmhHold=true;return 1"); shot("h4_trick_hits")
# ---- life, scrap and cooldown flying back to you, seen from the side
js("return __row(3,150,420)")
js(run + "__eye(90);const e=P.eye().add(new V(0,-50,0));window.__dmhHold=false;g.fx.toward('leech',L[0].pos.clone(),e);g.fx.toward('scrap',L[1].pos.clone(),e);g.fx.toward('sink',L[2].pos.clone(),e);__until(()=>false,13,R.keep);window.__dmhHold=true;return 1"); shot("t1_toward_eye")
js(run + "window.__camAt=null;R.keep();__sim(1);const e=P.eye().add(new V(0,-50,0));window.__dmhHold=false;g.fx.toward('leech',L[0].pos.clone(),e);g.fx.toward('scrap',L[1].pos.clone(),e);g.fx.toward('sink',L[2].pos.clone(),e);__until(()=>false,12,R.keep);const m=new V((R.p.x+R.mid.x)/2,R.p.y,(R.p.z+R.mid.z)/2);return __shoot(m,420,40,Math.atan2(R.s.z,R.s.x),90)"); shot("t2_toward_side")
# ---- the gun: parts set its elements; each fires in its colour (plain first)
js("__clear();g.vm.hidden=false;const U=g.data.upgrades,fam=(k,r)=>U.findIndex(x=>x.fam===k&&x.rank===r);P.slot.cores=[fam('fire',1),fam('frost',1)];P.recompute();const got=JSON.stringify(g.vm.elems);__until(()=>false,30);return got")
for el in ['', 'fire', 'ice', 'blood', 'shock']:
    js("window.__dmhHold=false;P.pitch=0.05;__sim(20);g.vm.elems=%s;for(let i=0;i<2;i++){g.vm.fire(1,false);__sim(2);}g.vm.fire(1,false);__sim(2);window.__dmhHold=true;return g.vm.flash[0].visible" % (json.dumps([el] if el else [])))
    shot("g_%s" % (el or 'plain'))
steps.append({"js": "window.__dmhHold=false;JSON.stringify({errs:__errs.slice(0,4),dmhErr:!!window.__dmhErr})"})
json.dump({"w": 1000, "h": 560, "query": "&map=6&dest=" + dest, "steps": steps}, open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'fxstill.json'), 'w'))
print(len(steps))
