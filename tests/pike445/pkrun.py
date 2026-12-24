# how the pike gets about: where it is, how long it is up, how often it has to dive, what a charge takes
import asyncio, sys, json, os, http.server, threading, functools, random
from playwright.async_api import async_playwright
PORT = random.randint(20000, 40000)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
JS = """async([lv,secs,shoot])=>{window.__dmhHold=true;__metaOff();const g=__dmh,D=g.descent,P=g.player;g.godMode=true;D.setLevel(lv);D.enter(1);g.tip=()=>{};const R=D.rule,K=R.K,V=__THREE.Vector3;const acts={},log=[];let last='',blocked=0,n=0,dist=[],took=0,hits=0,first=null,eaten=[];
 const o=P.receiveDamage;P.receiveDamage=function(d,...a){if(a[5]==='The old pike')hits++;return o.call(this,d,...a);};
 let ang=0;for(let t=0;t<secs;t+=0.1){__sim(6,{});if(K.act!==last){if(last==='go'||(last==='under'&&K.act==='swim'))0;if(last==='go')eaten.push(K.eaten);log.push([+t.toFixed(1),K.act]);last=K.act;}acts[K.act]=(acts[K.act]||0)+0.1;
  if(K.act==='swim'){n++;const d=Math.hypot(K.H.x-P.pos.x,K.H.z-P.pos.z);dist.push(d);if(!R.free(K.H.x,K.H.z))blocked++;if(first===null)first=t;}
  // walk about slowly in a ring, killing what is near now and then
  ang+=0.02; const c=R.w(Math.cos(ang)*900,Math.sin(ang)*900-300,0); if(R.free(c.x,c.z)){P.pos.x=c.x;P.pos.z=c.z;}
  if(shoot&&t%6<0.1&&R.ready(R.T0)){const e=P.eye(),d=R.T0.pos.clone().sub(e).normalize();for(let k=0;k<3;k++)if(R.shot(e,d,6000,10))took++;}
  if(Math.floor(t*10)%4===0){const L=g.enemies.filter(E=>!E.dead&&!E.isBoss).sort((a,b)=>a.pos.distanceTo(P.pos)-b.pos.distanceTo(P.pos));if(L[0])L[0].takeHit(1e9,L[0].pos,new V(0,0,1),false);} }
 dist.sort((a,b)=>a-b);return {acts,first,blocked:blocked+'/'+n,dist:[0.05,0.25,0.5,0.75,0.95].map(q=>Math.round(dist[Math.floor(q*dist.length)])),took,hits,eaten,gn:R.gn,gr:R.gr,killed:g.killed,alive:g.aliveCount(),log:log.slice(0,40).map(x=>x.join(' ')).join(', ')};}"""
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', PORT), functools.partial(Q, directory='/tmp/fldist')); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': 160, 'height': 90}); pg.set_default_timeout(1200000)
        pg.on('pageerror', lambda e: print('[pageerror]', e, (e.stack or '')[:600], flush=True)); pg.on('console', lambda m: print('[err]', m.text[:700], flush=True) if m.type == 'error' and '404' not in m.text and 'ERR_' not in m.text else None)
        await pg.goto(f'http://127.0.0.1:{PORT}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player', timeout=240000)
        print(json.dumps(await pg.evaluate(JS, [7, float(sys.argv[1]), int(sys.argv[2])]), indent=0), flush=True)
        await b.close()
    s.shutdown()
asyncio.run(main())
