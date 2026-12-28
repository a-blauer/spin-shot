# every menu, with a mid-game save: menus.py OUTDIR [names,comma] ; DIST=/tmp/fldist W=1600 H=900
import asyncio,sys,os,http.server,threading,functools,random
from playwright.async_api import async_playwright
W,H=int(os.environ.get('W',1600)),int(os.environ.get('H',900)); DIST=os.environ.get('DIST','/tmp/fldist'); PORT=random.randint(20000,40000); OUT=sys.argv[1]; ONLY=sys.argv[2].split(',') if len(sys.argv)>2 else None
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
SAVE='''const M=__meta.Meta,D=__DATA;M.setCreated();const S0=JSON.parse(M.exportSave());let s=typeof S0.save==='string'?JSON.parse(S0.save):S0.save;
s.levels=Object.assign(s.levels||{},{cleared:LVN,pick:Math.min(23,LVN+1)});s.spores=18450;s.ap=40;s.stats=Object.assign(s.stats,{xp:41000,kills:18231,headshots:5210,lvCleared:LVN,cls_gunner:5200,cls_gunslinger:900,cls_mage:2300,runs:61});
S0.save=typeof S0.save==='string'?JSON.stringify(s):s;const e=M.importSave(JSON.stringify(S0));return String(e);'''
MORE='''const M=__meta.Meta,D=__DATA;const ms=__mods.MODS.map(m=>m.id);ms.forEach((id,i)=>{if(i%3!==1)M.giveMod(id);if(i%7===0)M.giveMod(id)});const G=M.ownedGuns();
const C=__COS();let i=0;for(const k in C)for(const I of C[k])if(++i%3===0)M.giveCos(k,I.id);M.setLook('hat','cowboy');for(const id of M.modsOwned().slice(0,9))M.toggleMod(M.loadout()[0],id);__metaOff();M.save();return [G.length,M.modsOwned().length,M.levelsCleared()].join()'''
V="__setMode('village');"
T="document.getElementById('title').style.display='none';"
SHOTS={
 'pause':T+"__setPaused(true)",
 'gate':T+"document.getElementById('pause').style.display='none';__onVillage('gate')",
 'gate2':"document.querySelector('#lbnext').click()",
 'mods':"__onVillage('mods')",'trainer':"__onVillage('trainer')",'gunshop':"__onVillage('gunshop')",'lectern':"__onVillage('lectern')",'wardrobe':"__onVillage('wardrobe')",
 'wardrobe2':"document.querySelector('.wsl[data-page=build]').click()",
 'ward3':"document.querySelector('.wsl[data-page=shoulder]').click();document.querySelector('.wit.far')?.click()",'records':"__onVillage('records')",'settings':"__onVillage('settings')",
 'rangeguns':"KeyClose();__onVillage('rangeguns')",
}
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
        await boot(); print('save',await pg.evaluate('()=>{'+SAVE.replace('LVN',os.environ.get('LVN','13'))+'}')); await boot(); print('more',await pg.evaluate('()=>{'+MORE+'}'))
        await pg.evaluate("()=>{window.KeyClose=()=>dispatchEvent(new KeyboardEvent('keydown',{code:'Escape',key:'Escape',bubbles:true}));window.__dmhHold=true}")
        for n,js in SHOTS.items():
            try: await pg.evaluate('async()=>{'+js+'}')
            except Exception as e: print(n,'ERR',str(e)[:300]); continue
            await pg.wait_for_timeout(500); await pg.evaluate("()=>{for(let i=0;i<4;i++){const c=document.getElementById('claim');if(c&&c.style.display==='flex')c.querySelector('#cok').click()}}")
            if ONLY and n not in ONLY: continue
            await pg.wait_for_timeout(int(os.environ.get('WAIT','2500')))
            print(n, await pg.evaluate('''()=>{const o=[];for(const e of document.querySelectorAll('body *')){const c=getComputedStyle(e);if(!/(auto|scroll)/.test(c.overflowY))continue;const r=e.getBoundingClientRect();if(r.width<20||r.height<20||!e.offsetParent&&c.position!=='fixed')continue;if(e.scrollHeight>e.clientHeight+3)o.push((e.id?'#'+e.id:'')+'.'+String(e.className).slice(0,40)+' '+e.clientHeight+'/'+e.scrollHeight);}return o.join(' | ')}'''))
            await pg.screenshot(path=f'{OUT}/{n}.jpg',type='jpeg',quality=88,timeout=120000)
        for f in [a for a in sys.argv[3:]]:
            n,js=f.split('=',1); 
            try: await pg.evaluate('async()=>{'+js+'}'); await pg.wait_for_timeout(1500); await pg.screenshot(path=f'{OUT}/{n}.jpg',type='jpeg',quality=88)
            except Exception as e: print(n,'ERR',str(e)[:300])
        await b.close()
    s.shutdown()
asyncio.run(main())
