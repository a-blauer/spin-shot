# every level: go in, a mixed horde with every modifier, its boss, 6 seconds of fire, kill all, render as it goes. Prints errors only.
import asyncio, sys, json, os, http.server, threading, functools, random
from playwright.async_api import async_playwright
PORT=random.randint(20000,40000)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
JS='''async(lv)=>{const g=__dmh,D=g.descent,P=g.player,V=__THREE.Vector3;window.__dmhHold=true;__metaOff();g.godMode=true;const errs=[];const ce=console.error;console.error=(...a)=>{errs.push(a.map(x=>String(x&&x.stack||x)).join(' ').slice(0,300));};
 D.setLevel(lv);D.enter(1);__sim(30,{});P.giveWeapon((lv*3)%40);const f=P.forward(),M=['Blazing','Volatile','Frozen','Shielded','Vampiric','Splitting','Hasted','Darting','Gilded','Armored'];
 const at=(d,a)=>{const q=P.pos.clone().add(new V(f.x*Math.cos(a)-f.z*Math.sin(a),0,f.x*Math.sin(a)+f.z*Math.cos(a)).multiplyScalar(d));const h=g.phys.raycastDown(q.clone().setY(q.y+400),3000);if(h)q.y=h.point.y+110;return q;};
 for(let i=0;i<27;i++){const E=g.spawnEnemy(i,at(420+(i%4)*220,(i%9-4)*0.14),false,-1,1,1,i%5,false);if(E){E.puppet.mods=[M[i%10]];E.shield=i%10===3?50:0;}}
 const nb=__DATA.bosses.length;for(const bi of [lv%nb,(lv+24)%nb]){const B=__DATA.bosses[bi];if(B.model)try{await __loadBoss(B.model)}catch(e){}const E=g.spawnEnemy(B.minion||0,at(1000,(bi%3-1)*0.4),false,bi,1,1,0,false);if(E)E.introDone=true;}
 for(let i=0;i<6;i++)g.pickups.spawn(['Ammo','Grenade'][i%2],at(200+i*40,0.3),i%5);
 for(let k=0;k<12;k++){__sim(25,{fire:k%3!==2});if(k%4===0){P.grenades.push(k%5);P.throwGrenade&&P.throwGrenade();}g.render();}
 for(const E of [...g.enemies])if(!E.dead)try{E.kill(P,Math.random()<0.4)}catch(e){errs.push('kill '+e.stack.slice(0,200))}
 for(let k=0;k<8;k++){__sim(22,{});g.render();}
 console.error=ce;let nan=0;g.scene.traverse(o=>{if(Number.isNaN(o.matrixWorld.elements[12]))nan++;});return JSON.stringify({lv,errs:[...new Set(errs)].slice(0,4),nan,geos:g.renderer.info.memory.geometries,tex:g.renderer.info.memory.textures,progs:g.renderer.info.programs.length});}'''
async def main():
    s=http.server.ThreadingHTTPServer(('127.0.0.1',PORT),functools.partial(Q,directory=os.environ.get('DIST','/tmp/fldist'))); threading.Thread(target=s.serve_forever,daemon=True).start()
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        pg=await b.new_page(viewport={'width':320,'height':180}); pg.on('pageerror',lambda e: print('[pageerror]',e,(e.stack or '')[:400],flush=True)); pg.on('console',lambda m: print('[console]',m.text[:300],flush=True) if m.type=='error' and '404' not in m.text else None)
        await pg.goto(f'http://127.0.0.1:{PORT}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player',timeout=240000)
        for lv in [int(x) for x in sys.argv[1].split(',')]:
            try: print(await pg.evaluate(JS,lv),flush=True)
            except Exception as e: print('FAIL',lv,str(e)[:600],flush=True)
        await b.close()
    s.shutdown()
asyncio.run(main())
