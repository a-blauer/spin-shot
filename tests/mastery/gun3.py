import asyncio,http.server,threading,functools,random,json
from playwright.async_api import async_playwright
import os; OUT='/tmp/ng/gun3'; os.makedirs(OUT,exist_ok=True); PORT=random.randint(20000,40000)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
async def main():
    s=http.server.ThreadingHTTPServer(('127.0.0.1',PORT),functools.partial(Q,directory='/tmp/fldist')); threading.Thread(target=s.serve_forever,daemon=True).start()
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--mute-audio'])
        c=await b.new_context(viewport={'width':1600,'height':900}); pg=await c.new_page(); pg.set_default_timeout(200000); pg.on('pageerror',lambda e: print('[pe]',e,(e.stack or '')[:500]))
        S=json.load(open('/tmp/menus_state.json')); key=[k for k in S if '"mods"' in S[k]][0]; sv=json.loads(S[key]); sv.setdefault('owned',{}).setdefault('guns',{}).update({g:1 for g in ('Copperhead','Lawman','Stampede','Rustler')}); sv['loadout']=['Lawman','Copperhead','Stampede']; sv['cls']='gunslinger'; sv.setdefault('classes',{})['gunslinger']=1; S[key]=json.dumps(sv)
        await c.add_init_script('if(!localStorage.getItem("__m")){const S='+json.dumps(S)+';for(const k in S)localStorage.setItem(k,S[k]);localStorage.setItem("__m","1")}')
        await pg.goto(f'http://127.0.0.1:{PORT}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__meta && window.__mods',timeout=240000)
        await pg.evaluate("()=>{document.getElementById('title').style.display='none';}")
        await pg.evaluate("()=>{__modBench.show(()=>{});}"); await pg.wait_for_timeout(1500); lo=lambda: pg.evaluate("()=>__meta.Meta.loadout()")
        await pg.evaluate("()=>{const b=[...document.querySelectorAll('#claim button')].find(q=>/Continue/.test(q.textContent));if(b)b.click();}"); print('size',await pg.evaluate("()=>[__meta.Meta.cls(),__meta.Meta.loadoutSize()]"),await lo())
        await pg.click('#mb .it[data-gun="Rustler"]'); await pg.wait_for_timeout(1500); await pg.screenshot(path=OUT+'/bench0.png'); await pg.click('#mb [data-lo="1"]'); await pg.wait_for_timeout(700); print('Rustler to slot 2',await lo()); await pg.click('#mb [data-lo="2"]'); await pg.wait_for_timeout(900); print('to slot 3 (swaps)',await lo()); await pg.screenshot(path=OUT+'/bench1.png')
        await pg.evaluate("()=>{const M=__meta.Meta;M.setCls('gunner');}"); print('gunner',await lo())
        await pg.evaluate("()=>{const M=__meta.Meta;M.setCls('gunslinger');}"); await pg.keyboard.press('Escape'); await pg.wait_for_timeout(500)
        r=await pg.evaluate("""()=>{const g=__dmh,D=g.descent,P=g.player,W=g.data.weapons;P.setClass('gunslinger');P.recompute();P.weapons.forEach(S=>{S.def=-1;});P.active=0;for(const n of ['Lawman','Copperhead','Stampede'])P.giveWeapon(W.findIndex(w=>w.name===n));P.switchTo(0);D.setLevel(5);D.enter(1);return [P.maxSlots,P.weapons.map(s=>s.def>=0?W[s.def].name:'-')];}"""); print(r)
        await pg.wait_for_timeout(1500); hold=lambda: pg.evaluate("()=>{const P=__dmh.player;return __dmh.data.weapons[P.weapons[P.active].def].name}")
        print('mode',await pg.evaluate("()=>window.__mode?__mode():''")); await pg.mouse.move(800,450)
        for nm,fn in [('click',lambda: pg.mouse.click(800,450,button='middle')),('up',lambda: pg.mouse.wheel(0,-100)),('down',lambda: pg.mouse.wheel(0,100)),('click',lambda: pg.mouse.click(800,450,button='middle')),('down',lambda: pg.mouse.wheel(0,100)),('up',lambda: pg.mouse.wheel(0,-100))]:
            await fn(); await pg.wait_for_timeout(1200); print(nm,'->',await hold())
        await pg.screenshot(path=OUT+'/hud.png'); await b.close()
    s.shutdown()
asyncio.run(main())
