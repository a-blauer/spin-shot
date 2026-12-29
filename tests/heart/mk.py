import json,sys
def st(name, steps): json.dump(steps, open('/tmp/w31/%s.json'%name,'w'))
FR="~window.FR=async()=>{const c=__renderer.getContext(),b=new Uint8Array(4);for(let i=0;i<3;i++){await new Promise(r=>requestAnimationFrame(r));c.readPixels(0,0,1,1,c.RGBA,c.UNSIGNED_BYTE,b);}};g.godMode=true;S(30);await new Promise(r=>setTimeout(r,2500));S(30);"
HID="Object.defineProperty(g.vm,'hidden',{get:()=>true,set(){}});"
# begins the fight and stops her from choosing; ACT(n) as she is in an act; MV(name, p) one of her moves; TO(t) on to there in it; EY(d,a,h) the player's eye that far from her, a from where she looks
PRE=("~window.HX=(n=1)=>{for(let i=0;i<n;i++){if(window.__pp)P.pos.copy(window.__pp);P.vel.set(0,0,0);P.health=P.maxHealth;__sim(1,{});if(window.__pp)P.pos.copy(window.__pp);}g.hud.bossIntro=null;g.hud.roundBanner=null;};"
 "window.AT=(x,y)=>{window.__pp=W(x,y,90);P.pos.copy(window.__pp);window.__hold=null;};AT(0,-2500);"
 "window.FIGHT=()=>{for(let i=0;i<900&&R.ph!==1;i+=10)HX(10);R.run0=R.run;R.run=function(){};R.mv=[];R.then=null;return [R.ph,R.t,!!g.boss];};"
 "window.ACT=(n)=>{R.act=n;if(n>1&&R.mode==='sit'){R.mode='walk';R.hour=R.hourW=1;R.ember.k=R.ember.want=0.85;(R.felt||R.cloth).set(1500);R.bx=0;R.by=-600;R.sk.forEach((s)=>{const e=s.i?-1:1;s.x=s.tx=e*-430;s.y=s.ty=-930;s.u=1;s.z=0;});R.yawT=Math.PI;R.mo.snap();HX(40);}if(n>2&&R.hung3)R.hung3();return [R.act,R.mode];};"
 "window.MV=(k,p)=>{R.mv=[];R.marks.forEach(m=>m.free());R.marks=[];R.arcs=[];R.burns=[];R.tp=null;R.cast(k,p);window.MM=R.mv[R.mv.length-1];window.T0=0;};"
 "window.TO=(t)=>{let i=0;while(MM.t<t&&!MM.done&&i++<900)HX(1);return [MM.k,Math.round(MM.t*100)/100,!!MM.done];};")
def cam(x,y,z,tx,ty,tz): return "const p0=P.pos.clone();window.__pp=null;L(%s,%s,%s,%s,%s,%s);g.render();P.pos.copy(p0);await FR();"%(x,y,z,tx,ty,tz)
def go(name, steps, hid=True): st(name,[FR+(HID if hid else ''),PRE]+steps)
exec(open('/tmp/w31/shots.py').read())
