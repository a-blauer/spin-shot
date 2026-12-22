# Effects, one after another, a strip of moments each: fxshot.py OUT.jpg   (env DIST, LV, ONLY=names)
import asyncio, sys, json, os, http.server, threading, functools, random, io
from PIL import Image
from playwright.async_api import async_playwright
PORT=random.randint(20000,40000); OUT=sys.argv[1]; LV=int(os.environ.get('LV','2')); ONLY=os.environ.get('ONLY')
FX=[('explosion',"g.fx.explosion(q,300,[1,0.6,0.2])",[2,8,18,36]),('explosion big',"g.fx.explosion(q,520,[1,0.6,0.2])",[3,10,24,50]),('fire',"g.fx.fireBurst(q,320)",[3,9,18,36]),('frost',"g.fx.frostBurst(q,320)",[3,9,18,36]),('shock',"g.fx.shockStrike(q,320)",[1,4,8,14]),('quake',"g.fx.quake(q,320)",[3,10,20,40]),('blood',"g.fx.bloodBurst(q,220)",[3,9,18,40]),('gibs',"g.fx.withSap(SAP,()=>{g.fx.gibs(q,[0.5,0.3,0.2],1,12);})",[3,12,26,70]),('fleshHit',"g.fx.withSap(SAP,()=>{g.fx.fleshHit(q,P.forward().clone().negate(),1.2,true);})",[2,5,9,16]),('sparks',"{const w=q.clone();w.y=q.y;g.fx.sparks(w,P.forward().clone().negate(),[1,0.8,0.4],8);}",[1,4,8,16]),('ring',"g.fx.ring(q.clone().setY(q.y-90),320,[0.6,0.8,1],0.4)",[3,9,16,26]),('rune',"g.fx.rune(q,280,[0.6,1,0.5],0.9)",[6,20,36,50]),('markers',"{const gd=q.clone();gd.y=q.y-95;g.hazards.marker(gd,0,300,1.0,[1,0.35,0.1]);g.hazards.marker(gd.clone().add(new V(500,0,300)),0,220,1.0,[0.6,0.85,0.2]);}",[8,28,50,58]),('pools',"{const gd=q.clone();gd.y=q.y-95;g.hazards.fire(gd,0,230,3,[1,0.35,0.05]);g.hazards.fire(gd.clone().add(new V(-460,0,120)),0,215,3,[0.35,0.95,0.2]);}",[8,28,60,110]),('wave',"{const gd=q.clone();gd.y=q.y-95;g.hazards.ring(gd,0,900,900,[0.7,0.5,1]);}",[4,14,26,44]),('orbs',"{let i=0;for(const c of [[0.3,0.85,1],[0.55,0.95,0.2],[1,0.4,0.9],[1,0.5,0.15]]){const p=q.clone().add(new V((i-1.5)*150,20,0));g.projectiles.spawn({pos:p,vel:new V(0,0,0),color:c,radius:26,life:9,hostile:true,damage:0});i++;}}",[4,14,26,44]),('mist',"g.fx.mistBurst(q,220,[0.5,1,0.7],q.y-90)",[2,6,12,24])]
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
async def main():
    s=http.server.ThreadingHTTPServer(('127.0.0.1',PORT),functools.partial(Q,directory=os.environ.get('DIST','/tmp/fldist'))); threading.Thread(target=s.serve_forever,daemon=True).start()
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        pg=await b.new_page(viewport={'width':640,'height':400}); pg.on('pageerror',lambda e: print('[pageerror]',e,(e.stack or '')[:300]))
        await pg.goto(f'http://127.0.0.1:{PORT}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player',timeout=240000)
        await pg.evaluate("(lv)=>{window.__dmhHold=true;window.__fd=FDIST;__metaOff();const g=__dmh,D=g.descent;g.godMode=true;D.setLevel(lv);D.enter(1);__sim(30,{});g.vm.hidden=true;g.tip=()=>{};document.getElementById('hud').style.visibility='hidden';for(const E of g.enemies){E.dead=true;E.remove=true;}g.spawnEnemy=()=>null;__sim(5,{});return 1}".replace("FDIST",os.environ.get("FDIST","700")),LV)
        L=[f for f in FX if not ONLY or f[0] in ONLY.split(',')]; W=Image.new('RGB',(4*480,len(L)*270))
        for r,(n,js,T) in enumerate(L):
            await pg.evaluate("()=>{const g=__dmh,P=g.player,V=__THREE.Vector3;g.hazards.clear();g.projectiles.clear();g.fx.parts=[];g.fx.decals=[];if(g.fx.puffs)g.fx.puffs.list=[];if(g.fx.chips)g.fx.chips.list=[];g.pickups&&g.pickups.list&&(g.pickups.list.length=0);const f=P.forward(),SAP={cap:[0.64,0.17,0.08],flesh:[0.75,0.66,0.5],glow:[0.77,1,0.35]};const q=P.pos.clone().addScaledVector(f,+(window.__fd||700));const h=g.phys.raycastDown(q.clone().setY(q.y+300),2000);if(h)q.y=h.point.y+95;"+js+";return 1}")
            t=0
            for c,f in enumerate(T):
                await pg.evaluate("(n)=>{__sim(n,{});return 1}",f-t); t=f; await pg.wait_for_timeout(150); im=Image.open(io.BytesIO(await pg.screenshot(type='jpeg',quality=90))); W.paste(im.resize((480,300)).crop((0,20,480,290)),(c*480,r*270))
        W.save(OUT,quality=90); await b.close()
    s.shutdown()
asyncio.run(main())
