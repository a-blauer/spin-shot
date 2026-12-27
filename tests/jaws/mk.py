import json,sys
def st(name, steps): json.dump(steps, open('/tmp/w32/%s.json'%name,'w'))
FR="~window.FR=async()=>{const c=__renderer.getContext(),b=new Uint8Array(4);for(let i=0;i<3;i++){await new Promise(r=>requestAnimationFrame(r));c.readPixels(0,0,1,1,c.RGBA,c.UNSIGNED_BYTE,b);}};g.godMode=true;window.NOE();S(30);await new Promise(r=>setTimeout(r,2500));S(30);Object.defineProperty(g.vm,'hidden',{get:()=>true,set(){}});window.HX=(n=1)=>{for(let i=0;i<n;i++){if(window.__pp)P.pos.copy(window.__pp);P.vel.set(0,0,0);P.health=P.maxHealth;__sim(1,{});if(window.__pp)P.pos.copy(window.__pp);}g.hud.bossIntro=null;g.hud.roundBanner=null;};window.AT=(x,y)=>{window.__pp=W(x,y,90);P.pos.copy(window.__pp);window.__hold=null;};return [A.hx,A.hy,D.rule&&D.rule.name]"
def cam(x,y,z,tx,ty,tz): return "const p0=P.pos.clone();window.__pp=null;L(%s,%s,%s,%s,%s,%s);g.render();P.pos.copy(p0);await FR();"%(x,y,z,tx,ty,tz)
def go(name, steps): st(name,[FR]+steps)
exec(open('/tmp/w32/shots.py').read())
