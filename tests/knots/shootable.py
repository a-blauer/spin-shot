# Can every knot be SHOT, by a real bullet, from where one stands? shootable.py DIST KEY [KEY ...]
# (NOTES 512: the knot on the claw of level 22 sat behind the invisible wall that keeps people out: no bullet reached it and the level could not be finished. The level bots
# never saw it, because they take a knot down by asking the rule for it. This goes through a level the same way, and at every thing that is there to be shot it looks along a
# real ray, with everything a bullet stops at, from every place round about where one can stand.)
import asyncio, sys, json, os, http.server, threading, functools
from playwright.async_api import async_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
JS = """async([key,TM])=>{window.__dmhHold=true;__metaOff();const g=__dmh,D=g.descent,P=g.player,V=__THREE.Vector3;g.godMode=true;D.setLevel(__levels().find(q=>q.key===key).n);D.enter(1);g.tip=()=>{};const R=D.rule;if(!R)return {key,none:true};const A=D.A();let acc=0,t=0;const out=[],seen=new Map();
 const look=(T,nm,st)=>{const c=A.c,at=[];let n=0,ok=0,near=0,nok=0,sk=null;const hits=(e)=>{for(const [u,v] of [[0,0],[0,0.34],[0,-0.34],[0.5,0],[-0.5,0]]){const s=new V(e.z-T.pos.z,0,T.pos.x-e.x).normalize(),q=T.pos.clone().addScaledVector(s,u*T.r);q.y+=v*T.h;const d=q.sub(e).normalize(),w=g.phys.raycast(e,d,30000),far=w?w.distance:30000;if(g.rayCyl(e,d,far+60,T.pos.x,T.pos.z,T.r+10,T.pos.y-T.h/2-10,T.pos.y+T.h/2+10)!==null)return true;}return false;};
  const R0=3600;for(let x=T.pos.x-R0;x<=T.pos.x+R0;x+=200)for(let z=T.pos.z-R0;z<=T.pos.z+R0;z+=200){const q=g.cellOf(x,z);if(!g.navFree(q[0],q[1])||!(g.navDist[q[1]*g.navW+q[0]]<1e8))continue;const y=g.zoneZ(x,z),e=new V(x,y+150,z),d=Math.hypot(x-T.pos.x,z-T.pos.z);if(Math.abs(y-T.pos.y)>3000)continue;const h=hits(e);n++;if(h)ok++;if(d<2200){near++;if(h)nok++;}}
  if(st)sk=hits(new V(st.x,g.zoneZ(st.x,st.z)+150,st.z));return {nm,at:[Math.round(T.pos.x-c[0]),Math.round(T.pos.z-c[1]),Math.round(T.pos.y)],from:n,can:n?Math.round(100*ok/n):0,near:near?Math.round(100*nok/near):0,stand:sk};};
 for(;t<TM&&!D.cleared;){__sim(30,{});t+=0.5;acc=4;const L=g.enemies.filter(E=>!E.dead&&!(E.emerge>0.3)&&!E.isBoss);while(acc>0&&L.length){acc--;L.shift().takeHit(1e9,P.pos,new V(0,0,1),false);}const B=g.boss;if(B&&!B.dead&&t%6<0.5&&!(B.emerge>0))B.takeHit(B.maxHealth*0.34,P.pos,new V(0,0,1),false);
  const m0=R.bot&&R.bot(),m=(m0&&m0.at)||m0||P.pos;for(let q=0;q<12;q++){const a=q*2.4+t*0.22,x=m.x+Math.cos(a)*(420+q*30),z=m.z+Math.sin(a)*(420+q*30),c=g.cellOf(x,z);if(g.navFree(c[0],c[1])&&g.navDist[c[1]*g.navW+c[0]]<1e8){P.pos.set(x,g.zoneZ(x,z)+95,z);P.vel.set(0,0,0);break;}}
  for(const K of R.buds||[])if(K.lit){if(!seen.has(K)){seen.set(K,t);__sim(20,{});out.push(look(K.T,'knot '+K.i,K.stand&&K.stand.isVector3?K.stand:K.o&&K.o.stand||null));}else if(t-seen.get(K)>1)R.set(K.T,1,[0,0]);}
  if(!R.buds)for(const T of R.T||[])if(R.ready(T)&&!seen.has(T)&&T.pos.distanceTo(P.pos)<4200){seen.set(T,t);out.push(look(T,'thing '+T.i+(T.kind?' '+T.kind:''),null));}}
 return {key,time:t,cleared:D.cleared,buds:(R.buds||[]).length,out};}"""
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=sys.argv[1])); threading.Thread(target=s.serve_forever, daemon=True).start(); bad = 0
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        for key in sys.argv[2:]:
            pg = await b.new_page(viewport={'width': 160, 'height': 90}); pg.set_default_timeout(1200000); pg.on('pageerror', lambda e: print('[pageerror]', str(e)[:300], flush=True))
            await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__Meta', timeout=60000)
            try: r = await pg.evaluate(JS, [key, float(os.environ.get('TMAX', '420'))])
            except Exception as e: print(key, 'FAILED', str(e)[:300], flush=True); await pg.close(); continue
            L = r.pop('out', []); print(key, json.dumps(r), flush=True)
            for q in L: w = q['can'] < 12 or q['near'] < 12 and q['near'] >= 0 or q['stand'] is False; bad += w; print('  ', 'BAD' if w else 'ok ', json.dumps(q), flush=True)
            await pg.close()
        await b.close()
    s.shutdown(); print('knots that cannot be shot:', bad)
asyncio.run(main())
