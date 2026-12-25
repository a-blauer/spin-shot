# Dual Wield: which gun fires on which button
import asyncio, sys, json, http.server, threading, functools
from playwright.async_api import async_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
JS="""()=>{const M=__Meta;__metaOff();window.__dmhHold=true;const g=__dmh,D=g.descent,P=g.player;g.godMode=true;D.setLevel(1);D.enter(1);M.clsRounds=()=>400;const out={cls:P.cls.id,guns:P.weapons.map(w=>w.def>=0?g.data.weapons[w.def].name:'-'),active:P.active};
 const G2=g.data.weapons.findIndex(w=>w.name===(window.__g2||'Homesteader'));P.giveWeapon(G2);if(window.__g1){const q=g.data.weapons.findIndex(w=>w.name===window.__g1);P.weapons[0].def=q;}P.active=0;P.recompute&&P.recompute();for(let i=0;i<60;i++)__sim(1,{});out.guns=P.weapons.map(w=>w.def>=0?g.data.weapons[w.def].name:'-');out.active=P.active; const cnt={L:0,R:0};const f=P.fireWeapon.bind(P);P.fireWeapon=(e)=>{const a=P.slot.ammo,c0=P.fireCd;const r=f(e);if(P.fireCd>0&&(P.slot.ammo<a||P.dualFiring))cnt[P.dualFiring?'L':'R']++;return r;};
 const sp=P.spells;out.slots=sp.slots;const I=sp;let ok=null;try{ok=sp.cast?sp.cast(3):null;}catch(e){ok=String(e)};out.cast=ok;for(let i=0;i<20;i++)__sim(1,{});out.on=!!sp.on('dual');if(!sp.on('dual')){sp.buff('dual',15);}
 const run=(inp,n=120)=>{cnt.L=cnt.R=0;P.slot.reserve=9999;P.slot.ammo=P.magSize(P.slot);P.reloading=false;for(let i=0;i<n;i++)__sim(1,inp(i));return [cnt.L,cnt.R,P.aiming,!!P.dualOn];};
 out.left=run((i)=>({fire:true,firePressed:i===0?1:0}));out.right=run((i)=>({aim:true,aimPressed:i===0?1:0}));out.both=run((i)=>({fire:true,aim:true,firePressed:i===0?1:0,aimPressed:i===0?1:0}));out.none=run(()=>({}));
 out.tapR=run((i)=>({aim:i%8<4,aimPressed:i%8===0?1:0}));out.tapL=run((i)=>({fire:i%8<4,firePressed:i%8===0?1:0}));out.touch=run((i)=>({fire:true,both:true,firePressed:i===0?1:0}));
 sp.st&&(sp.st.dual=0);for(const k of ['buffs','B','on_'])if(sp[k]&&sp[k].dual)sp[k].dual=0;for(let i=0;i<1100;i++)__sim(1,{});out.after=[!!sp.on('dual'),run((i)=>({fire:true,firePressed:i===0?1:0})),run((i)=>({aim:true}))];return out;}"""
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=sys.argv[1])); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': 160, 'height': 90}); pg.set_default_timeout(200000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300], (e.stack or '')[:400], flush=True))
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__Meta', timeout=240000)
        
        for g1,g2 in [('Copperhead','Homesteader'),('Homesteader','Copperhead'),('Dynamite Dan','Copperhead')]:
            await pg.evaluate('([a,b])=>{window.__g1=a;window.__g2=b;}',[g1,g2]); print(json.dumps(await pg.evaluate(JS))[:700])
        await b.close()
    s.shutdown()
asyncio.run(main())
