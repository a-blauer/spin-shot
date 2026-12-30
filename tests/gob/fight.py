# fight.py KEY OUT.jpg 'Name,Name' 't,t,t' [dist] : those of the folk against a player who stands still, in the game, as he sees it. env: STEP (js each frame), INV=1 no harm
import asyncio, sys, os, io, http.server, threading, functools
from PIL import Image, ImageDraw
from playwright.async_api import async_playwright
KEY, OUT, NS, TS = sys.argv[1], sys.argv[2], sys.argv[3].split(','), [float(x) for x in sys.argv[4].split(',')]; DIST = os.environ.get('DIST', '/tmp/w33/dist'); W, H = 800, 460; D0 = float(sys.argv[5]) if len(sys.argv) > 5 else 900
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
src = open('/tmp/w33/rev.py').read(); ENTER = src[src.index('ENTER = """') + 11:src.index('""" % os.environ')] % os.environ.get('PERF', '0')
PUT = """async([N,D,q])=>{const g=__dmh,P=g.player,A=g.descent.A(),V=__THREE.Vector3,DA=window.__DATA||g.DATA;await Promise.all(['gob1','gob2','gob3'].map(k=>__loadFolk(k)));window.__dmhHold=true;for(const E of g.enemies)E.dead=E.remove=true;g.toSpawn=0;g.spawned=999;const h=(x,z)=>A.terrain?A.terrain.H(x,z):0;
 if(q){const x=A.c[0]+q[0],z=A.c[1]+q[1];P.pos.set(x,h(x,z)+90,z);P.yaw=q[2];}P.vel.set(0,0,0);P.pitch=0;const fx=-Math.sin(P.yaw),fz=-Math.cos(P.yaw);__sim(2,{});if(g.vm){g.vm.group&&(g.vm.group.visible=false);}
 window.__E=N.map((n,i)=>{const d=DA.enemies.findIndex(e=>e.folk&&(e.model===n||e.name===n)),o=(i-(N.length-1)/2)*190,x=P.pos.x+fx*D-fz*o,z=P.pos.z+fz*D+fx*o;const E=g.spawnEnemy(d,new V(x,h(x,z)+110,z),!!window.__EL,-1,1,1,window.__AF?window.__AF[i%window.__AF.length]:0,false);E.emerge=0;E.fromSpawner=false;return E;});g.phase='Round';return N.length}"""
RUN = """async([dt,inv,step])=>{const g=__dmh,P=g.player,n=Math.round(dt*60),rr=g.render;g.render=()=>{};for(let i=0;i<n;i++){if(inv){P.health=P.maxHealth;P.dead=false;P.invuln=Math.max(P.invuln||0,inv>1?1:0);}g.toSpawn=0;if(step)eval(step);__sim(1,{});}
 g.render=rr;P.updateCamera(0.016);g.render();return g.enemies.filter(E=>!E.remove).map(E=>[E.def.model,E.dead?'dead':'',Math.round(E.health),E.stance?E.stance.n:'',Math.round(Math.hypot(E.pos.x-P.pos.x,E.pos.z-P.pos.z)),Math.round(E.pos.y-E.feetOffset-(g.descent.A().terrain?g.descent.A().terrain.H(E.pos.x,E.pos.z):0)),E.grown?'BIG':''].join(' ')).join(' | ')}"""
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=DIST)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': W, 'height': H}); pg.on('pageerror', lambda e: print('[pageerror]', str(e)[:700], flush=True)); pg.on('console', lambda q: print('[con]', q.text[:500], flush=True) if q.type in ('error', 'warning') and not any(k in q.text for k in ('404', 'ERR_', 'GPU stall', 'swiftshader', 'AudioContext')) else None)
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('!!(window.__dmh && window.__dmh.player && window.__levels)', timeout=240000)
        await pg.evaluate(ENTER, [KEY, '']); await pg.evaluate('([a,b])=>{window.__EL=a;window.__AF=b}', [bool(os.environ.get('ELITE')), [int(v) for v in os.environ['AFF'].split(',')] if os.environ.get('AFF') else None]); at = os.environ.get('AT'); await pg.evaluate(PUT, [NS, D0, [float(v) for v in at.split(',')] if at else None]); T, t0 = [], 0
        for t in TS:
            v = await pg.evaluate(RUN, [t - t0, int(os.environ.get('INV', '1')), os.environ.get('STEP', '')]); t0 = t; print(t, v[:900]); await pg.wait_for_timeout(50); im = Image.open(io.BytesIO(await pg.screenshot(type='jpeg', quality=90))).convert('RGB'); ImageDraw.Draw(im).text((6, 4), str(t), fill=(255, 255, 0)); T.append(im)
        await b.close(); c = 2 if len(T) < 5 else 3; R = (len(T) + c - 1) // c; S = Image.new('RGB', (c * W, R * H)); [S.paste(im, ((i % c) * W, (i // c) * H)) for i, im in enumerate(T)]; S = S.resize((min(1900, S.width), S.height * min(1900, S.width) // S.width), Image.LANCZOS); S.save(OUT, quality=90)
    s.shutdown()
asyncio.run(main())
