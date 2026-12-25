# stills of the sisters' moves: mk.py NAME  < lines "camera | js" ; writes /tmp/w11/NAME.json
import json,sys
init="~VM(false);NOE();F(1);await new Promise(r=>setTimeout(r,2500));for(let i=0;i<20&&!R.begun;i++)F(0.5);for(const v of [g.vm])for(const k of Object.keys(v||{}))if(v[k]&&v[k].isObject3D)v[k].visible=false;R.run=()=>{};R.stop();R.ph=1;R.t=9;window.ST=(t)=>{let n=Math.round(t*60);while(n-->0){__sim(1,{});K();}g.hud.bossIntro=null;g.hud.roundBanner=null;};window.RS=(m,u,v)=>{R.stop();R.marks.forEach(q=>q.free());R.marks=[];for(const b of R.bits)if(b.o)R.root.remove(b.o);R.bits=[];R.mode=m;R.act=m;if(R.cr===undefined)R.cr=1;R.down=undefined;R.snap.fill(m===1?1:0);R.pull=false;R.hold=null;for(const q of R.si)for(const l of q.legs)l.p=null;if(u)Object.assign(R.U[0],{x:u[0],y:u[1],a:u[2]});if(v)Object.assign(R.U[1],{x:v[0],y:v[1],a:v[2]});ST(1.2);};window.MV=(k,p,t)=>{R.begin1('m_'+k,++R.mid,p);ST(t);};window.PI=Math.PI;RS(1,[0,0,PI]);return [R.si[0].h,R.H,R.ph]"
S=[init]
for l in sys.stdin:
    l=l.strip()
    if l: S.append(l)
json.dump(S,open('/tmp/w11/%s.json'%sys.argv[1],'w'))
