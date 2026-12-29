# tabpic.py DIST OUT.jpg KEY [W H] : what Tab shows in a level. Env SOLO=1 (nobody else), CLS=mage, GUNS='A,B', JS=…
import asyncio, sys, os, json, http.server, threading, functools
from playwright.async_api import async_playwright
DIST, OUT, KEY = sys.argv[1:4]; W, H = (int(x) for x in (sys.argv[4:6] or (1920, 1080)))
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'rev.py')).read(); ENTER = src[src.index('ENTER = """') + 11:src.index('""" % os.environ')] % '4'
SET = """([cls,guns])=>{const g=__dmh,M=__meta.Meta;try{M.setCls(cls);}catch(e){}try{for(const n of guns){M.addGunXp&&M.addGunXp(n,9e4);}}catch(e){}return M.cls();}"""
FILL = """([solo,guns])=>{const g=__dmh,P=g.player,D=__DATA||g.data,V=__THREE.Vector3;P.kills=214;P.headshots=61;P.dmgAll=184230;P.sporesRun=1240;P.runDmg={};P.weapons.forEach((S,i)=>{if(S.def>=0)P.runDmg[S.def]=[96400,51200,9000][i]||0;});P.showInventory=true;P.menu=null;
 if(!solo){const mk=(n,cls,lv,d,k,h,o={})=>({name:n,cls,clv:lv,dmg:d,kills:k,hs:h,fresh:true,hp:.7,pos:new V(),group:null,...o});g.net.ghosts.set('a',mk('Barnaby Mudbeard','bomber',14,231900,268,22,{peer:'a'}));g.net.ghosts.set('b',mk('ThistleQueen','sniper',9,120400,97,71,{peer:'b',down:true}));g.net.ghosts.set('c',mk('Old Fennel','engineer',22,64100,55,8,{peer:'c',dead:true}));}
 __setMode('play');window.__tabTick(g,.016,'play',window.__CH||'Chapter 1: The Siege of Thistlekeep','');const e=document.getElementById('tabscr');const w=e.querySelector('.tw').getBoundingClientRect();return [e.className,Math.round(w.width),Math.round(w.height),innerWidth,innerHeight];}"""
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=DIST)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': W, 'height': H}); pg.set_default_timeout(500000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:400], flush=True)); pg.on('console', lambda q: print('[err]', q.text[:300], flush=True) if q.type == 'error' and '403' not in q.text and 'ERR_' not in q.text else None)
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__levels', timeout=240000)
        g = [x for x in os.environ.get('GUNS', '').split(',') if x]; print('js>', await pg.evaluate(SET, [os.environ.get('CLS', 'mage'), g]), flush=True)
        if os.environ.get('JS'): print('js>', await pg.evaluate(os.environ['JS']), flush=True)
        await pg.evaluate(ENTER, [KEY, '']); await pg.evaluate('()=>{for(let i=0;i<90;i++)__sim(1,{});}')
        if g: await pg.evaluate("(s)=>{const g=__dmh,P=g.player,D=__DATA.weapons;P.weapons.forEach((q)=>{q.def=-1;q.mods=[];});P.active=0;for(const n of s)P.giveWeapon(D.findIndex((w)=>w.name===n));P.switchTo(0);P.recompute();for(let i=0;i<40;i++)__sim(1,{});}", g)
        print('js>', await pg.evaluate(FILL, [bool(os.environ.get('SOLO')), g]), flush=True); await pg.wait_for_timeout(1200); await pg.screenshot(path=OUT, type='jpeg', quality=90); print('js>', OUT)
        await b.close()
    s.shutdown()
asyncio.run(main())
