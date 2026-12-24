import asyncio,http.server,threading,functools,random,json
from playwright.async_api import async_playwright
PORT=random.randint(20000,40000)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
async def main():
    s=http.server.ThreadingHTTPServer(('127.0.0.1',PORT),functools.partial(Q,directory='/tmp/fldist')); threading.Thread(target=s.serve_forever,daemon=True).start()
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--mute-audio'])
        pg=await b.new_page(viewport={'width':320,'height':180}); pg.on('pageerror',lambda e: print('[pe]',str(e)[:300]))
        await pg.goto(f'http://127.0.0.1:{PORT}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player',timeout=180000)
        for sig in (True,False):
            r=await pg.evaluate("""(sig)=>{window.__dmhHold=true;__metaOff();const g=__dmh,D=g.descent,P=g.player,V=P.pos.constructor;g.godMode=true;D.setLevel(1);D.enter(1);__sim(30,{});for(const E of g.enemies){E.dead=true;E.remove=true;}__sim(2,{});const W=g.data.weapons,d=W.findIndex(w=>w.name==='Buzzsaw');P.weapons[0].def=d;P.weapons[0].ammo=8;P.switchTo(0);
              const M=__meta.Meta,ge=M.gunEvolved.bind(M);M.gunEvolved=(n)=>sig?true:false;P.recompute();const out=[];
              const f=P.forward?P.forward():new V(0,0,1);f.y=0;f.normalize();const rt=new V(-f.z,0,f.x);const Es=[];for(const [a,b] of [[600,0],[760,260],[900,-150],[1050,200]]){const E=g.spawnEnemy(0,P.pos.clone().addScaledVector(f,a).addScaledVector(rt,b),false,-1,1,1,0,false);E.emerge=0;E.maxHealth=E.health=1e7;E.speed=0;E.stunT=1e9;Es.push(E);}
              __sim(1,{});const n0=g.projectiles.list.length;const h0=P.handleProjectileHit.bind(P);P.handleProjectileHit=(Q,E,at)=>{out.push([Es.indexOf(E),Math.round(Q.damage),Q.nb||0]);return h0(Q,E,at);};
              const Q=P.fireProjectile(P.pos.clone(),Es[0].pos.clone().sub(P.pos).normalize(),100,1,W[d]);if(sig&&Q.sx===null)Q.sx={sig:{bounceGain:0.3}};for(let k=0;k<200&&!Q.done;k++)__sim(1,{});return {out,done:Q.done,nb:Q.nb,age:Q.age};}""",sig); print(sig,json.dumps(r))
        await b.close()
    s.shutdown()
asyncio.run(main())
