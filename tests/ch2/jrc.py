# a journey played by a bot that keeps by the objective: jrun.py KEY rate ; how it goes, and whether the horde walks the ground
import asyncio, sys, json, os, http.server, threading, functools, random
from playwright.async_api import async_playwright
PORT = 0
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
JS = """async([key,rate])=>{window.__dmhHold=true;__metaOff();const g=__dmh,D=g.descent,P=g.player,V=__THREE.Vector3;g.godMode=true;D.setLevel(__levels().find(q=>q.key===key).n);D.enter(1);g.tip=()=>{};const R=D.rule,A=D.A(),T=A.terrain;let acc=0,t=0,off=0,under=0,stuck=0,n=0,far=0,resc=0,ms=0,fr=0;window.__rc={};window.__rl=[];const RC=g.recycle.bind(g);g.recycle=(E)=>{if(E&&!E.dead){const st=(new Error().stack.split(String.fromCharCode(10)).slice(2,4).map(q=>q.trim().split(' ')[1])).join('<');window.__rc[st]=(window.__rc[st]||0)+1;const n=window.__rl.filter(q=>q[0]===st).length;if(n<14)window.__rl.push([st,E.ai,E.life.toFixed(1),Math.round(E.pos.x-A.c[0]),Math.round(E.pos.z-A.c[1]),'y'+Math.round(E.pos.y-E.half),'H'+Math.round(T.H(E.pos.x,E.pos.z)),'over'+(E.over||0).toFixed(1),'col'+E.collides,'gz'+Math.round(E.gz||0),'lost'+(E.lostT||0).toFixed(1),'lv'+(E.leapt?1:0)+(E.sunk?1:0),E.grounded?'gr':'air','b'+R.nb+'g'+R.ng]);}return RC(E);};const log=[],hist=new Map();let k=R.k,on=false;const own={};
 for(;t<330&&!D.cleared;){const t0=performance.now();__sim(30,{});ms+=performance.now()-t0;fr+=30;t+=0.5;acc+=rate*0.5;
  const L=g.enemies.filter(E=>!E.dead&&!E.burrowed&&!(E.emerge>0.3)).sort((a,b)=>a.pos.distanceTo(P.pos)-b.pos.distanceTo(P.pos));
  for(const E of L){if(E.ai==='Flyer'||E.isBoss)continue;n++;const h=T.H(E.pos.x,E.pos.z),d=E.pos.y-E.half-h;if(d<-30){under++;(own.u=own.u||[]).length<9&&own.u.push([Math.round(E.pos.x-A.c[0]),Math.round(E.pos.z-A.c[1]),Math.round(d),t,E.ai,E.name||E.kind||'',hist.get(E)?[Math.round(hist.get(E).x-A.c[0]),Math.round(hist.get(E).z-A.c[1]),Math.round(hist.get(E).y)]:'new',Math.round(E.pos.y),R.oakSt]);}if(E.grounded&&d>60)off++;const p=hist.get(E);if(p&&E.pos.distanceTo(P.pos)>700&&p.distanceTo(E.pos)<12&&E.moveDir.lengthSq()>0){stuck++;(own.s=own.s||[]).push([Math.round(E.pos.x-A.c[0]),Math.round(E.pos.z-A.c[1]),E.ai,E.state||'',Math.round(E.pos.distanceTo(P.pos)),t,E.fid=E.fid||(window.__fid=(window.__fid||0)+1),E.stunT>0?'stun':'',E.rootT>0?'root':'',Math.round(E.vel.length())]);}hist.set(E,E.pos.clone());if(E.pos.distanceTo(P.pos)>5200)far++;}
  while(acc>=1&&L.length){acc-=1;const E=L.shift();if(E.isBoss){E.health-=E.maxHealth*0.03;if(E.health<=0)E.takeHit(1e9,E.pos,new V(0,0,1),false);}else E.takeHit(1e9,P.pos,new V(0,0,1),false);} acc=Math.min(acc,3);
  // stand by the objective, on open ground
  const m=(R.going>=0&&R.dk&&R.dk[R.going].t<11.5)?R.w(R.dk[R.going].S.mx,R.dk[R.going].S.my):R.bot?R.bot():R.ram?R.ram.position:P.pos;for(let q=0;q<12;q++){const a=q*2.4+t*0.3,x=m.x+Math.cos(a)*(520+q*30),z=m.z+Math.sin(a)*(520+q*30),c=g.cellOf(x,z);if(g.navFree(c[0],c[1])&&g.navDist[c[1]*g.navW+c[0]]<1e8){P.pos.set(x,T.H(x,z)+95,z);P.vel.set(0,0,0);break;}}
  if(R.dbg&&t%12===0)(own.dbgL=own.dbgL||[]).push(t+': '+R.dbg()+' fr'+(R.fr||0).toFixed(2)+' alive'+g.aliveCount()+' me'+Math.round(P.pos.z-A.c[1]));
  if(R.k!==k){k=R.k;log.push([t,'stage '+k,g.killed+'/'+g.toSpawn]);} if(D.beats.on!==on){on=D.beats.on;log.push([t,on?'piece':'piece over',g.killed+'/'+g.toSpawn]);} if(g.bossSpawned&&!own.b){own.b=1;log.push([t,'boss '+(g.boss&&g.boss.boss.name)]);}}
 own.rc=window.__rc;own.rl=window.__rl;return {key,t,cleared:D.cleared,killed:g.killed,alive:g.aliveCount(),pays:D.beats.pays,log,checks:n,under,off,stuck,far,rescues:g.rescues||0,scars:g.scars||0,own,msPerFrame:+(ms/fr).toFixed(2)};}"""
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', PORT), functools.partial(Q, directory='/tmp/fldist')); threading.Thread(target=s.serve_forever, daemon=True).start()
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
