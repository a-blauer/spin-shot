# inside her ribs, played by a bot: rbot.py KEY rate [DIST]; env TMAX, LOOK=0 (the bot looks at the sky, so that he has nothing to burn)
import asyncio, sys, json, os, http.server, threading, functools
from playwright.async_api import async_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
DIST = sys.argv[3] if len(sys.argv) > 3 else '/tmp/fldist'
JS = """async([key,rate,TM,look])=>{window.__dmhHold=true;__metaOff();const g=__dmh,D=g.descent,P=g.player,V=__THREE.Vector3;g.godMode=true;D.setLevel(__levels().find(q=>q.key===key).n);D.enter(1);g.tip=()=>{};const R=D.rule,A=D.A(),T=A.terrain,W=R.whelp;let acc=0,t=0,off=0,under=0,stuck=0,n=0,far=0,ms=0,fr=0,worst=0;const log=[],hist=new Map();let k=R.k,on=false,md=W.mode,br=0,runs=0,late=0;const own={lost:[],dist:{},hop:0,wn:0,in_:0,pmax:0,ride:{t:0,on:0,h:0,z0:1e9},rk:0};window.OWN=own;for(let i=0;i<200&&!W.d.rig;i++)await new Promise(r=>setTimeout(r,30));
 {const f=W.fire.bind(W);W.fire=(...a)=>{br++;return f(...a);};const sg=R.singe.bind(R);R.singe=(E,k,d,b,h)=>{const a=E.dead;sg(E,k,d,b,h);if(!a&&E.dead){const kk=h+(W.mode==='ride'?'R':W.age);own.by=own.by||{};own.by[kk]=(own.by[kk]||0)+1;}};const tk=R.runs.take.bind(R.runs);R.runs.take=(...a)=>{runs++;return tk(...a);};}
 const rd=P.receiveDamage.bind(P);P.receiveDamage=(a,...r)=>{const w=String(r[5]||(r[0]&&r[0].label)||(r[0]&&r[0].name)||'?');(own.dmg=own.dmg||{})[w]=(own.dmg[w]||0)+Math.round(a);return rd(a,...r);};for(const nm of ['recycle','enemyEscaped']){const f=g[nm].bind(g);g[nm]=(E,...a)=>{const r=f(E,...a);own.lost.push([nm,E.ai,t]);return r;};}
 for(;t<TM&&!D.cleared;){for(let s=0;s<30;s++){const t0=performance.now();__sim(1,{});const q=performance.now()-t0;ms+=q;worst=Math.max(worst,q);fr++;if(q>60){own.slow=own.slow||[];own.slow.push([Math.round(q),+(t+s/60).toFixed(1),W.mode]);}
   if(W.mode!==md){log.push([+(t+s/60).toFixed(1),'he '+md+' > '+W.mode,g.killed+'/'+g.toSpawn,W.here().map(q=>Math.round(q*10)/10).join(' ')]);md=W.mode;}
   if(W.mode==='ride'){own.ride.t+=1/60;if(W.mine&&W.mine.u>=1){own.ride.on+=1/60;own.ride.h=Math.max(own.ride.h,W.h);if(W.t>5&&W.t<W.path.T-5)own.ride.z0=Math.min(own.ride.z0,W.h);}}
   if(W.mode==='walk'){own.wn++;const d=Math.hypot(W.d.pos.x-P.pos.x,W.d.pos.z-P.pos.z),b=d<250?'near':d<700?'by':d<1500?'off':'far';own.dist[b]=(own.dist[b]||0)+1;if(W.age<3&&W.h>30)own.hop++;const [x,y]=[W.x,W.y];if(!(Math.abs(x)<4700&&y>-11000&&y<11500))own.in_++;}}
  t+=0.5;acc+=rate*0.5;const L=g.enemies.filter(E=>!E.dead&&!E.burrowed&&!(E.emerge>0.3)).sort((a,b)=>a.pos.distanceTo(P.pos)-b.pos.distanceTo(P.pos));
  for(const E of L){if(E.ai==='Flyer'||E.isBoss||E.rn||!E.grounded)continue;n++;const h=T.H(E.pos.x,E.pos.z),d=E.pos.y-E.half-h;if(d<-30){under++;(own.u=own.u||[]).length<9&&own.u.push([Math.round(E.pos.x-A.c[0]),Math.round(E.pos.z-A.c[1]),Math.round(d),t,E.ai]);}if(d>60){off++;const kk=Math.round((E.pos.x-A.c[0])/200)+','+Math.round((E.pos.z-A.c[1])/200)+','+Math.round(d/50);(own.off=own.off||{})[kk]=((own.off||{})[kk]||0)+1;}const p=hist.get(E);if(p&&E.pos.distanceTo(P.pos)>700&&p.distanceTo(E.pos)<12&&E.moveDir.lengthSq()>0){stuck++;(own.s=own.s||[]).push([Math.round(E.pos.x-A.c[0]),Math.round(E.pos.z-A.c[1]),E.ai,E.state||'',Math.round(E.pos.distanceTo(P.pos)),t]);}hist.set(E,E.pos.clone());if(E.pos.distanceTo(P.pos)>5200)far++;}
  own.al=(own.al||0)+g.aliveCount();own.an=(own.an||0)+1;const st=(own.st=own.st||{})[W.mode==='ride'?'ride':R.k]=(own.st||{})[W.mode==='ride'?'ride':R.k]||[0,0,0,0];st[0]++;st[1]+=g.aliveCount();st[2]+=L.filter(E=>E.pos.distanceTo(P.pos)<1500).length;st[3]+=R.runs.held();
  if(W.mode!=='ride'){const m=R.bot?R.bot():P.pos;for(let q=0;q<12;q++){const a=q*2.4+t*0.22,x=m.x+Math.cos(a)*(520+q*30),z=m.z+Math.sin(a)*(520+q*30),c=g.cellOf(x,z);if(g.navFree(c[0],c[1])&&g.navDist[c[1]*g.navW+c[0]]<1e8){P.pos.set(x,g.zoneZ(x,z)+95,z);P.vel.set(0,0,0);break;}}}
  {const E=L.find(E=>E.pos.distanceTo(P.pos)>350)||L[0];if(E&&look){const d=E.pos.clone().sub(P.pos);P.yaw=Math.atan2(-d.x,-d.z);P.pitch=Math.atan2(d.y,Math.hypot(d.x,d.z));}else P.pitch=1.2;}
  while(acc>=1&&L.length){acc-=1;const E=L.shift();if(E.dead)continue;E.takeHit(1e9,P.pos,new V(0,0,1),false);} acc=Math.min(acc,3);
  for(const K of R.buds||[])if(K.lit){if(!K.__l){K.__l=t;log.push([t,'knot '+K.i+' open',g.killed+'/'+g.toSpawn]);}else if(t-K.__l>2.5)R.set(K.T,1,[0,0]);}
  if(R.k!==k){k=R.k;log.push([t,'stage '+k,g.killed+'/'+g.toSpawn]);} if(D.beats&&D.beats.on!==on){on=D.beats.on;log.push([t,on?'piece':'piece over',g.killed+'/'+g.toSpawn]);} if(R.won&&!own.w){own.w=1;log.push([t,'won',g.killed+'/'+g.toSpawn]);}
  own.maxA=Math.max(own.maxA||0,g.aliveCount());}
 for(let i=0;i<700;i++){__sim(1,{});if(W.mode!==md){log.push([+(t+i/60).toFixed(1),'he '+md+' > '+W.mode,'',W.here().map(q=>Math.round(q*10)/10).join(' ')]);md=W.mode;}}
 const s={};for(const q of own.s||[]){const kk=Math.round(q[0]/200)*200+','+Math.round(q[1]/200)*200+' '+q[2];s[kk]=(s[kk]||0)+1;}
 return {key,rate,time:t,cleared:D.cleared,killed:g.killed,toSpawn:g.toSpawn,spawned:g.spawned,log,perStepMs:+(ms/fr).toFixed(2),worstMs:+worst.toFixed(1),slow:(own.slow||[]).sort((a,b)=>b[0]-a[0]).slice(0,14),alive:+(own.al/own.an).toFixed(1),maxAlive:own.maxA,stages:Object.fromEntries(Object.entries(own.st).map(([k,v])=>[k,[v[0]/2,+(v[1]/v[0]).toFixed(1),+(v[2]/v[0]).toFixed(1),+(v[3]/v[0]).toFixed(1)]])),n,off,under,stuck,far,u:own.u,offAt:own.off,stuckAt:Object.entries(s).sort((a,b)=>b[1]-a[1]).slice(0,8),breaths:br,sing:R.sing,by:own.by,runs,dist:own.dist,hop:own.hop,outside:own.in_,walk:own.wn,ride:own.ride,lost:own.lost.length,dmg:Object.fromEntries(Object.entries(own.dmg||{}).sort((a,b)=>b[1]-a[1]).slice(0,8)),hold:R.holdOpen(),lits:R.mould.act.size};}"""
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=DIST)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': 160, 'height': 90}); pg.set_default_timeout(1200000); pg.on('pageerror', lambda e: print('[pageerror]', str(e)[:300], flush=True)); seen = set()
        def con(m):
            if m.type == 'error' and m.text[:80] not in seen and len(seen) < 6: seen.add(m.text[:80]); print('[err]', m.text[:260], flush=True)
        pg.on('console', con)
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__Meta', timeout=60000)
        r = await pg.evaluate(JS, [sys.argv[1], float(sys.argv[2]), float(os.environ.get('TMAX', '600')), int(os.environ.get('LOOK', '1'))]); L = r.pop('log')
        for q in L: print(' ', q, flush=True)
        print(json.dumps(r), flush=True); await b.close()
    s.shutdown()
asyncio.run(main())
