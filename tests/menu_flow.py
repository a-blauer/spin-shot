import asyncio,http.server,threading,functools,random,sys
sys.path.insert(0,'/home/claude/dmh-test')
from playwright.async_api import async_playwright
PORT=random.randint(20000,40000)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
src=open('/home/claude/dmh-test/menus.py').read(); SAVE=src.split("SAVE='''")[1].split("'''")[0]
async def main():
    s=http.server.ThreadingHTTPServer(('127.0.0.1',PORT),functools.partial(Q,directory='/tmp/fldist')); threading.Thread(target=s.serve_forever,daemon=True).start()
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        pg=await (await b.new_context(viewport={'width':1280,'height':720})).new_page(); pg.set_default_timeout(120000); pg.on('pageerror',lambda e: print('[pe]',e,(e.stack or '')[:500]))
        async def boot():
            await pg.goto(f'http://127.0.0.1:{PORT}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__meta',timeout=240000)
        await boot(); await pg.evaluate('()=>{'+SAVE.replace('LVN','0')+'}'); await boot()
        await pg.evaluate("()=>{document.getElementById('title').style.display='none';__village.goVillage()}"); await pg.wait_for_timeout(4000)
        st="()=>[document.body.className, document.querySelector('#shellbar .on span')?.textContent, ['lobby','locker','vpanel','mb','pause','claim'].filter(i=>getComputedStyle(document.getElementById(i)).display!=='none').join()].join(' | ')"
        async def S(n): print(n,await pg.evaluate(st))
        async def K(k): await pg.keyboard.press(k); await pg.wait_for_timeout(700)
        await S('town'); await pg.screenshot(path='/home/claude/looks/m2/claim.jpg',type='jpeg'); await K('Enter'); await K('Enter'); await pg.evaluate('()=>__metaOff()'); await S('claimed'); await K('Tab'); await S('tab');
        for i in range(4): await K('e'); await S('E')
        await K('q'); await S('Q'); await K('3'); await S('3 (shut)'); print(await pg.evaluate("()=>document.getElementById('shellnote').textContent"))
        await pg.screenshot(path='/home/claude/looks/m2/shut.jpg',type='jpeg'); await K('Escape'); await S('esc'); await K('Tab'); await S('tab'); await K('Tab'); await S('tab again'); await K('Tab')
        await pg.click('#lbnext'); await pg.wait_for_timeout(500); await pg.screenshot(path='/home/claude/looks/m2/new_load.jpg',type='jpeg'); await pg.click('#lbprev'); await pg.wait_for_timeout(1200); await pg.screenshot(path='/home/claude/looks/m2/new_gate.jpg',type='jpeg'); await pg.click('#lbstart'); await pg.wait_for_timeout(6000); await S('playing'); print(await pg.evaluate("()=>[__dmh.phase,__dmh.descent.level&&__dmh.descent.level.n].join()"))
        await pg.evaluate("()=>{const g=__dmh;g.godMode=true;document.getElementById('hud');const D=g.descent;__meta.Meta.giveCos('hat','bowler');g.player.sporesRun=812;g.player.modsRun=__mods.MODS.slice(0,3).map(m=>m.id);g.player.cosRun=['hat:bowler'];g.player.kills=341;D.opened=['trainer'];g.levelDone=true;g.victory=true;}"); await pg.wait_for_timeout(1500); await pg.screenshot(path='/home/claude/looks/m2/done.jpg',type='jpeg')
        await b.close()
    s.shutdown()
asyncio.run(main())
