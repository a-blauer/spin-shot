import asyncio,sys,os,http.server,threading,functools,random,json
from playwright.async_api import async_playwright
OUT='/tmp/ng/onegun'; os.makedirs(OUT,exist_ok=True); PORT=random.randint(20000,40000); W,H=1600,900
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
ST="()=>{const M=__meta.Meta,o={};for(const g of M.ownedGuns()){const m=M.modsOn(g),k=M.keyOn(g);if(m.length||k)o[g]=m.concat(k?['KEY '+k]:[]);}return o;}"
DUP="()=>{const M=__meta.Meta,c={},R=JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k=>{try{return JSON.parse(localStorage.getItem(k)).modsGun!==undefined}catch(e){return false}})));for(const g in R.modsGun)for(const id of new Set(R.modsGun[g]))(c[id]=c[id]||[]).push(g);for(const g in R.keyGun||{})(c['K'+R.keyGun[g]]=c['K'+R.keyGun[g]]||[]).push(g);return Object.entries(c).filter(q=>q[1].length>1);}"
async def main():
    s=http.server.ThreadingHTTPServer(('127.0.0.1',PORT),functools.partial(Q,directory='/tmp/fldist')); threading.Thread(target=s.serve_forever,daemon=True).start()
    S=json.load(open('/tmp/menus_state.json')); key=[k for k in S if '"modsGun"' in S[k] or '"loadout"' in S[k]][0]; sv=json.loads(S[key])
    sv.setdefault('owned',{}).setdefault('guns',{}).update({g:1 for g in ('Copperhead','Lawman','Come-Back Kid','Stampede')}); own=list(sv['owned']['guns']); sv['loadout']=['Lawman','Copperhead']; LO=sv.get('loadout') or ['Copperhead']; print('loadout',LO,'owned',len(own),'mods',len(sv.get('mods',{})))
    ids=[m for m in ('crit','rate','mag','heavy','split','pierce','burn','reload') ]
    sv['mods']={**sv.get('mods',{}),**{i:5 for i in ids},'k_glass':1,'k_cull':1}; guns=LO+[g for g in own if g not in LO][:3]
    for g in guns: sv.setdefault('gunXp',{})[g]=10**7
    sv['modsGun']={g:ids[:4] for g in reversed(guns)}; sv['modsGun'][guns[-1]]=ids[:6]; sv['keyGun']={g:'k_glass' for g in reversed(guns)}; S[key]=json.dumps(sv)
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--mute-audio'])
        c=await b.new_context(viewport={'width':W,'height':H}); pg=await c.new_page(); pg.set_default_timeout(200000); pg.on('pageerror',lambda e: print('[pe]',e,(e.stack or '')[:500]))
        await c.add_init_script('if(!localStorage.getItem("__m")){const S='+json.dumps(S)+';for(const k in S)localStorage.setItem(k,S[k]);localStorage.setItem("__m","1")}')
        async def go():
            await pg.goto(f'http://127.0.0.1:{PORT}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__meta && window.__mods',timeout=240000)
            await pg.evaluate("()=>{window.__dmhHold=true;__metaOff();document.getElementById('title').style.display='none';}")
        await go(); print('before',{g:sv['modsGun'][g] for g in guns}); print('after load',json.dumps(await pg.evaluate(ST))); print('note',await pg.evaluate("()=>__meta.Meta.takeNotes()"))
        await pg.evaluate("()=>{__meta.Meta.addSpores(5);__meta.Meta.save();__modBench.show(()=>{});}"); await pg.wait_for_timeout(1500); print('dups',await pg.evaluate(DUP))
        A,B=LO[0],guns[1] if len(guns)>1 else own[0]
        clk=lambda sel: pg.evaluate("(s)=>{const e=document.querySelector(s);if(!e)return 'NONE '+s;e.scrollIntoView({block:'center'});e.click();return e.textContent.trim().slice(0,60);}",sel)
        await pg.evaluate("()=>{const b=[...document.querySelectorAll('#claim button')].find(q=>/Continue/.test(q.textContent));if(b)b.click();}")
        print('pick',B,await clk(f'#mb .it[data-gun="{B}"]')); await pg.wait_for_timeout(700); print(await clk('#mb .jr[data-sel="crit"]')); await pg.wait_for_timeout(1500)
        print('sheet',await pg.evaluate("()=>document.querySelector('#mb .bn-sheet header').innerText+' | '+document.querySelector('#mb .bn-sheet footer').innerText")); await pg.screenshot(path=OUT+'/a.png')
        print('fit',await clk('#mb .bn-sheet [data-fit]')); print('now',json.dumps(await pg.evaluate(ST))); await pg.wait_for_timeout(500); await pg.screenshot(path=OUT+'/b.png')
        print(await clk('#mb .jr[data-sel="k_glass"]')); await pg.wait_for_timeout(500); print('sheet',await pg.evaluate("()=>document.querySelector('#mb .bn-sheet').innerText")); await pg.screenshot(path=OUT+'/c.png'); print('key',await clk('#mb .bn-sheet [data-key]')); print('now',json.dumps(await pg.evaluate(ST)))
        await pg.evaluate("()=>{const M=__meta.Meta;M.S;for(const g of ['Come-Back Kid'])M.setKey(g,'k_glass');}"); print(await clk('#mb .it[data-gun="Lawman"]')); await pg.wait_for_timeout(300); print(await clk('#mb .jr[data-sel="k_glass"]')); await pg.wait_for_timeout(1200); await pg.screenshot(path=OUT+'/d.png')
        await clk('#mb .it[data-gun="Copperhead"]'); await pg.wait_for_timeout(300); await clk('#mb .jr[data-sel="rate"]'); await pg.wait_for_timeout(300); await clk('#mb .bn-sheet [data-fit]'); await pg.wait_for_timeout(1200); await pg.screenshot(path=OUT+'/e.png'); await pg.evaluate('()=>{const M=__meta.Meta;M.toggleMod("Lawman","rate");M.setKey("Copperhead","k_glass");}')
        # sets: save this, move things about, load it back
        r=await pg.evaluate("""([A,B])=>{const M=__meta.Meta,o={};o.save=M.savePreset(0);M.toggleMod(A,'crit');M.setKey(A,'k_glass');o.moved=[M.modsOn(A),M.keyOn(A),M.modsOn(B),M.keyOn(B)];const C=M.ownedGuns().find(g=>!M.loadout().includes(g));o.C=C;for(const id of ['rate','mag'])o['to'+id]=M.toggleMod(C,id);o.c1=M.modsOn(C);o.load=M.loadPreset(0);o.back=M.loadout().map(g=>[g,M.modsOn(g),M.keyOn(g)]);o.c2=M.modsOn(C);
          M.giveMod('crit');o.spare=M.modSpare('crit');const f=M.loadout()[1]||C;M.toggleMod(f,'crit');o.withSpare=M.ownedGuns().filter(g=>M.modsOn(g).includes('crit'));M.save();return o;}""",[A,B]); print(json.dumps(r,indent=0)); print('dups',await pg.evaluate(DUP))
        was=await pg.evaluate(ST); await go(); print('same after reload',was==await pg.evaluate(ST),'note',await pg.evaluate("()=>__meta.Meta.takeNotes()"))
        await b.close()
    s.shutdown()
asyncio.run(main())
