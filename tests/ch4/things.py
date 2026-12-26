# things.py DIST KEYS : whatever can be used in a level (ammo boxes, bench, chest, ...): from how many of 12 places round it can a gnome stand (on the horde's walking grid too: inside a pile there is room, but no way in) and see it.
# prints  key: name (x, y) ok/12  and marks those with fewer than 5 with ***
import asyncio, sys, http.server, threading, functools
from playwright.async_api import async_playwright
DIST, KEYS = sys.argv[1], sys.argv[2].split(',')
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
JS = """async(key)=>{window.__dmhHold=true;__metaOff();const g=__dmh,D=g.descent,P=g.player,V=__THREE.Vector3;g.godMode=true;P.god=true;D.setLevel(__levels().find(q=>q.key===key).n);D.enter();
 for(let i=0;i<900&&!(D.things.length&&g.navDist);i++){__sim(1);if(i%20===0)await new Promise(r=>setTimeout(r,30));}for(let i=0;i<30;i++)__sim(1);
 const R=D.rule,ph=g.phys,o=[];for(const t of D.things){if(!t.pos||t.dead)continue;const p=t.pos,L=R&&R.loc?R.loc(p):[p.x,p.z];let ok=0,fit=0;const r0=Math.max(100,Math.min(150,(t.useRadius||170)-20));for(let k=0;k<12;k++){const a=k*Math.PI/6,x=p.x+Math.sin(a)*r0,z=p.z+Math.cos(a)*r0,h=ph.raycastDown(new V(x,p.y+140,z),600,true);if(!h||Math.abs(h.point.y-p.y)>120)continue;const y=h.point.y,[cx,cy]=g.cellOf(x,z);if(!g.navFree(cx,cy))continue;if(ph.overlapsCapsule(new V(x,y+94,z),36,88))continue;fit++;const e=new V(x,y+150,z),d=new V(p.x-x,p.y+60-(y+150),p.z-z),n=d.length();d.normalize();const w=ph.raycast(e,d,n);if(!w||w.distance>n-110)ok++;}o.push([t.type+(t.label?':'+t.label:''),Math.round(L[0]),Math.round(L[1]),Math.round(p.y),ok,fit]);}return o;}"""
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=DIST)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        for key in KEYS:
            pg = await b.new_page(viewport={'width': 160, 'height': 90}); pg.set_default_timeout(1200000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300], flush=True))
            await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player', timeout=240000)
            try: r = await pg.evaluate(JS, key)
            except Exception as e: print(key, 'FAIL', str(e)[:300], flush=True); await pg.close(); continue
            await pg.close(); print(key, ' '.join(f"{'*** ' if q[4] < 5 else ''}{q[0]}({q[1]},{q[2]},{q[3]}) {q[4]}/{q[5]}" + (' ***' if q[4] < 5 else '') for q in r), flush=True)
        await b.close()
    s.shutdown()
asyncio.run(main())
