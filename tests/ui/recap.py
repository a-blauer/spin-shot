# recap.py OUT W H [few] : the recap with a lot on it
import asyncio, sys, http.server, threading, functools, os
from playwright.async_api import async_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=os.environ.get('DIST','/tmp/fldist'))); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': int(sys.argv[2]), 'height': int(sys.argv[3])}); pg.set_default_timeout(300000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300], (e.stack or '')[:400], flush=True))
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__Meta')
        r = await pg.evaluate("""(few)=>{const M=__Meta;__metaOff();M.setCreated&&M.setCreated();for(let k=1;k<5;k++)M.clearLevel(k);M.setLevelPick(5);window.__dmhHold=true;__beginRun();const g=__dmh,P=g.player;g.godMode=true;__sim(20,{});P.kills=412;P.headshots=97;P.dmgAll=184230;P.sporesRun=1840;P.modsRun=few?['rate']:['rate','reload','mag','crit','critx','split'];if(!few){P.sparesRun=3;P.gunsRun=['Copperhead'];P.cosRun=['hat:tophat','gloves:leather','boots:rain','neck:scarf','back:pack'];P.xpbRun=[1,1,2,3];P.bindRun=1;P.shardRun=1;}
          if(few!=='solo')g.net.ghosts=new Map([['a',{name:'Mossy',kills:388,dmg:172000,fresh:true,pos:P.pos}],['b',{name:'Barnaby Oldroot',kills:301,dmg:140200,fresh:true,pos:P.pos}],['c',{name:'Tilda',kills:255,dmg:99100,fresh:true,pos:P.pos}]]);g.victory=true;g.levelDone=true;return [g.descent.level.name]}""", sys.argv[4] if len(sys.argv)>4 else '')
        await pg.wait_for_timeout(2500); await pg.screenshot(path=sys.argv[1], type='jpeg', quality=88)
        print(r, await pg.evaluate("()=>{const e=document.getElementById('lvdone'),q=document.getElementById('lvlb'),r=q&&q.getBoundingClientRect(),f=e.querySelector('[data-home]').getBoundingClientRect();return [r&&[r.top|0,r.bottom|0],[f.top|0,f.bottom|0],innerHeight,document.pointerLockElement?1:0]}"))
        await b.close()
    s.shutdown()
asyncio.run(main())
