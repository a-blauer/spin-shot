# the Jeweler with an old save: what became of the pieces, then the page itself with real clicks. jw.py DIST OUTDIR ; W H
import asyncio,sys,os,http.server,threading,functools,random,json
from playwright.async_api import async_playwright
W,H=int(os.environ.get('W',1600)),int(os.environ.get('H',900)); DIST=sys.argv[1]; OUT=sys.argv[2]; PORT=random.randint(20000,40000)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
OLD='''const M=__meta.Meta;M.setCreated();const S0=JSON.parse(M.exportSave());let s=typeof S0.save==='string'?JSON.parse(S0.save):S0.save;
s.levels=Object.assign(s.levels||{},{cleared:19,pick:20});s.spores=9000;s.stats=Object.assign(s.stats,{xp:41000,kills:18231,lvCleared:19,cls_gunner:5200,cls_mage:2300,lvClears:33,jewelsFound:12,jewelsBought:3});
s.xpb={1:6,2:3,3:2};s.jwV=1;
s.jw={n:20,L:[{u:1,b:'r_heart',p:3,q:0},{u:2,b:'r_heart',p:12,q:1},{u:3,b:'r_match',p:9,q:0,n:1},{u:4,b:'r_copper',p:14,q:0},{u:5,b:'n_king',p:19,q:2},{u:6,b:'r2_toad',p:10,q:0},{u:7,b:'r_match',p:5,q:2},{u:8,b:'r_heart',p:1,q:0},{u:9,b:'r_badger',p:8,q:0},{u:10,b:'r_hawk',p:4,q:1},{u:11,b:'gone_piece',p:4,q:1}],
on:{gunner:[1,3,4,6,5],mage:[8,7]},last:[1,3,4,6,5],at:{gunner:{1:2,3:0,2:5}},shop:{at:33,r:1,L:[{b:'r_heart',p:19,q:0},{b:'r_bear',p:19,q:1}]}};
s.presets={gunner:[{guns:[],mods:{},keys:{},jw:[8,7,4],spell:[]}]};
S0.save=typeof S0.save==='string'?JSON.stringify(s):s;return String(M.importSave(JSON.stringify(S0)));'''
async def main():
    os.makedirs(OUT,exist_ok=True)
    s=http.server.ThreadingHTTPServer(('127.0.0.1',PORT),functools.partial(Q,directory=DIST)); threading.Thread(target=s.serve_forever,daemon=True).start()
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        c=await b.new_context(viewport={'width':W,'height':H}); pg=await c.new_page(); pg.set_default_timeout(120000)
        pg.on('pageerror',lambda e: print('[pe]',e,(e.stack or '')[:600]))
        u=f'http://127.0.0.1:{PORT}/index.html?test'
        async def boot():
            await pg.goto(u); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__meta && window.__mods',timeout=240000)
        await boot(); print('save',await pg.evaluate('()=>{'+OLD+'}')); await boot()
        st='''()=>{const M=__meta.Meta,s=(()=>{const S0=JSON.parse(M.exportSave());return typeof S0.save==='string'?JSON.parse(S0.save):S0.save})();return JSON.stringify({L:M.jewels().map(it=>[it.u,it.b,it.x,M.jewelInfo(it.u).level]),on:s.jw.on,last:s.jw.last,at:s.jw.at,pre:s.presets.gunner[0].jw,spores:s.spores,jwV:s.jwV,note:(s.notes||[]).slice(-1)})}'''
        print(await pg.evaluate(st))
        await pg.evaluate("()=>{__metaOff();window.__dmhHold=true;document.getElementById('title').style.display='none'}")
        await pg.evaluate("()=>{__onVillage('gunshop')}"); await pg.wait_for_timeout(1200); await pg.evaluate("()=>{for(let i=0;i<4;i++){const c=document.getElementById('claim');if(c&&c.style.display==='flex')c.querySelector('#cok').click()}}")
        await pg.wait_for_timeout(1500); await pg.screenshot(path=f'{OUT}/box_{W}.jpg',type='jpeg',quality=90)
        info=lambda: pg.evaluate("()=>{const q=document.querySelector('#vpanel .jl-sheet');return q?q.innerText.replace(/\\n+/g,' | ').slice(0,420):'no sheet'}")
        print('sheet',await info())
        # an XP ball, by hand
        for t in (3,3,1):
            x=pg.locator(f'#vpanel .jl-sheet [data-xpb="{t}"]')
            if await x.count(): await x.click(); await pg.wait_for_timeout(350); print('ball',t,(await info())[:260])
        await pg.screenshot(path=f'{OUT}/ball_{W}.jpg',type='jpeg',quality=90)
        T=pg.locator('#vpanel .jt[data-u]'); n=await T.count(); print('tiles',n)
        for i in range(n):
            await T.nth(i).click(); await pg.wait_for_timeout(120); print(i,(await info())[:330])
            o=await pg.evaluate("()=>{const q=document.querySelector('#vpanel .jl-sheet');return [q.scrollHeight-q.clientHeight,q.scrollWidth-q.clientWidth]}")
            if o[0]>1 or o[1]>1: print('   OVER',o)
        await pg.screenshot(path=f'{OUT}/last_{W}.jpg',type='jpeg',quality=90)
        await pg.locator('#vpanel [data-tab="shop"]').click(); await pg.wait_for_timeout(500); await pg.screenshot(path=f'{OUT}/shop_{W}.jpg',type='jpeg',quality=90); print('shop',await info())
        bu=pg.locator('#vpanel [data-buy]')
        if await bu.count(): await bu.click(); await pg.wait_for_timeout(400); print('bought',await pg.evaluate("()=>[__meta.Meta.jewels().length,__meta.Meta.spores(),document.querySelectorAll('#vpanel .jt.sold').length].join()"))
        await pg.locator('#vpanel [data-tab="box"]').click(); await pg.wait_for_timeout(300); print('box',await info())
        await b.close()
    s.shutdown()
asyncio.run(main())
