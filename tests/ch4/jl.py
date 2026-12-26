# a journey played by a bot that keeps by the objective: jrun.py KEY rate ; how it goes, and whether the horde walks the ground
import asyncio, sys, json, os, http.server, threading, functools, random
from playwright.async_api import async_playwright
PORT = 0
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
JS = """async([key,rate])=>{window.__dmhHold=true;__metaOff();const g=__dmh,D=g.descent,P=g.player,V=__THREE.Vector3;g.godMode=true;D.setLevel(__levels().find(q=>q.key===key).n);D.enter(1);g.tip=()=>{};const R=D.rule,A=D.A(),T=A.terrain;let acc=0,t=0,off=0,under=0,stuck=0,n=0,far=0,resc=0,ms=0,fr=0;const log=[],hist=new Map();let k=R.k,on=false;const own={};
 for(;t<760&&!D.cleared;){const t0=performance.now();__sim(30,{});ms+=performance.now()-t0;fr+=30;t+=0.5;acc+=rate*0.5;
  const L=g.enemies.filter(E=>!E.dead&&!E.burrowed&&!(E.emerge>0.3)).sort((a,b)=>a.pos.distanceTo(P.pos)-b.pos.distanceTo(P.pos));
  for(const E of L){if(E.ai==='Flyer'||E.isBoss)continue;n++;const h=T.H(E.pos.x,E.pos.z),d=E.pos.y-E.half-h;if(d<-30){under++;(own.u=own.u||[]).length<9&&own.u.push([Math.round(E.pos.x-A.c[0]),Math.round(E.pos.z-A.c[1]),Math.round(d),t,E.ai,E.name||E.kind||'',hist.get(E)?[Math.round(hist.get(E).x-A.c[0]),Math.round(hist.get(E).z-A.c[1]),Math.round(hist.get(E).y)]:'new',Math.round(E.pos.y),R.oakSt]);}if(E.grounded&&d>60)off++;const p=hist.get(E);if(p&&E.pos.distanceTo(P.pos)>700&&p.distanceTo(E.pos)<12&&E.moveDir.lengthSq()>0){stuck++;(own.s=own.s||[]).push([Math.round(E.pos.x-A.c[0]),Math.round(E.pos.z-A.c[1]),E.ai,E.state||'',Math.round(E.pos.distanceTo(P.pos)),t,E.fid=E.fid||(window.__fid=(window.__fid||0)+1),E.stunT>0?'stun':'',E.rootT>0?'root':'',Math.round(E.vel.length())]);}hist.set(E,E.pos.clone());if(E.pos.distanceTo(P.pos)>5200)far++;}
  own.al=(own.al||0)+g.aliveCount();own.an=(own.an||0)+1;own.nr=(own.nr||0)+L.filter(E=>E.pos.distanceTo(P.pos)<1500).length;
  while(acc>=1&&L.length){acc-=1;const E=L.shift();if(E.isBoss){E.health-=E.maxHealth*0.03;if(E.health<=0)E.takeHit(1e9,E.pos,new V(0,0,1),false);}else E.takeHit(1e9,P.pos,new V(0,0,1),false);} acc=Math.min(acc,3);
  // stand by the objective, on open ground
  const m=R.bot?R.bot():R.ram?R.ram.position:P.pos;for(let q=0;q<12;q++){const a=q*2.4+t*0.3,x=m.x+Math.cos(a)*(520+q*30),z=m.z+Math.sin(a)*(520+q*30),c=g.cellOf(x,z);if(g.navFree(c[0],c[1])&&g.navDist[c[1]*g.navW+c[0]]<1e8){P.pos.set(x,T.H(x,z)+95,z);P.vel.set(0,0,0);break;}}
  if(R.dbg&&t%12===0)(own.dbgL=own.dbgL||[]).push(t+': '+R.dbg()+' fr'+(R.fr||0).toFixed(2)+' alive'+g.aliveCount()+' me'+Math.round(P.pos.z-A.c[1]));
  for(const K of R.buds||[])if(K.lit){if(!K.__l){K.__l=t;log.push([t,'knot '+K.i+' open',g.killed+'/'+g.toSpawn]);}else if(t-K.__l>2.5)R.set(K.T,1,[0,0]);}
  if(!R.__lo){R.__lo=1;own.lk=0;own.lh=0;own.sw=0;own.bk=0;const f=R.lightOn.bind(R);R.lightOn=(E,d)=>{own.lh++;const w=E.dead;f(E,d);if(E.dead&&!w)own.lk++;};const g2=R.grow.burst.bind(R.grow);R.grow.burst=(c,dir)=>{const n=g.killed;g2(c,dir);own.bk+=g.killed-n;};}for(const c of R.road.K)if(c.st===2&&c.ch>=1&&c.sw<0){c.__w=(c.__w||0)+0.5;if(c.__w>=2.5&&Math.hypot(P.pos.x-c.H.position.x,P.pos.z-c.H.position.z)<5200){c.__w=0;own.sw++;R.road.broke(c.T,new V(Math.random()-0.5,0,Math.random()-0.5));}}for(const c of R.grow.L)if(c.st==='up'&&Math.random()<0.12){const dx=c.H.position.x-P.pos.x,dz=c.H.position.z-P.pos.z,l=Math.hypot(dx,dz)||1;if(l<2600)R.set(c.T,1,[dx/l,dz/l]);}
  if(R.k!==k){k=R.k;log.push([t,'stage '+k,g.killed+'/'+g.toSpawn]);} if(D.beats.on!==on){on=D.beats.on;log.push([t,on?'piece':'piece over',g.killed+'/'+g.toSpawn]);} if(g.bossSpawned&&!own.b){own.b=1;log.push([t,'boss '+(g.boss&&g.boss.boss.name)]);}}
 return {key,t,cleared:D.cleared,killed:g.killed,alive:g.aliveCount(),avgAlive:+(own.al/own.an).toFixed(1),near:+(own.nr/own.an).toFixed(1),pays:D.beats.pays,log,checks:n,under,off,stuck,far,rescues:g.rescues||0,scars:g.scars||0,own,msPerFrame:+(ms/fr).toFixed(2)};}"""
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', PORT), functools.partial(Q, directory='/tmp/w20/kdist')); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': 160, 'height': 90}); pg.set_default_timeout(1200000)
        pg.on('pageerror', lambda e: print('[pageerror]', e, (e.stack or '')[:600], flush=True)); pg.on('console', lambda m: print('[err]', m.text[:700], flush=True) if m.type == 'error' and '404' not in m.text and 'ERR_' not in m.text else None)
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player', timeout=240000)
        for key in sys.argv[1].split(','):
            r = await pg.evaluate(JS, [key, float(sys.argv[2])]); print(json.dumps(r), flush=True)
        await b.close()
    s.shutdown()
asyncio.run(main())
