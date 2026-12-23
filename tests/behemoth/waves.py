import asyncio,http.server,threading,functools,random,json,sys
from playwright.async_api import async_playwright
PORT=random.randint(20000,40000); WHAT=sys.argv[1]
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
HOOK="""()=>{const g=__dmh;window.CN={wave:0,ring:0,by:{}};const H=g.hazards,r0=H.ring.bind(H);H.ring=(...a)=>{CN.wave++;const h=r0(...a);setTimeout(()=>{},0);window.LAST=h;return h;};
 const fx=g.fx,a0=fx.add.bind(fx);fx.add=(o)=>{if(o&&(o.tex==='FX_Ring'||o.tex==='FX_Shock')&&Math.max(o.size0||0,o.size1||0)>=500)CN.ring++;return a0(o);};}"""
BEH="""async([lv,secs])=>{const g=__dmh,D=g.descent,P=g.player;D.setLevel(lv);D.enter(1);const R=D.raid,out={};const PHN={};const at=(hp)=>{for(const E of g.enemies)if(E.isBoss&&!E.dead){E.health=E.maxHealth*hp;}};
 for(let k=0;k<20;k++)__sim(30,{});CN.wave=CN.ring=0;const labels={};const w0=R.wave.bind(R);R.wave=(...a)=>{labels[a[5]+' ph'+R.ph]=(labels[a[5]+' ph'+R.ph]||0)+1;return w0(...a);};const mv={};const b0=R.begin1.bind(R);R.begin1=(k,...a)=>{mv[k]=(mv[k]||0)+1;return b0(k,...a);};
 const res=[];for(const hp of [0.9,0.5,0.2]){const w=CN.wave,r=CN.ring;let ph={};for(let t=0;t<secs;t+=0.5){P.health=P.maxHealth;P.dead=false;at(hp);if(t%9===0)for(const S of R.sacs)if(S.alive&&S.E&&!S.E.dead&&(S.open||1))S.E.health=0.01,S.E.takeHit(1e9,S.E.pos,new P.pos.constructor(0,1,0),false);P.pos.x+=Math.sin(t)*60;P.pos.z+=Math.cos(t*0.7)*60;__sim(30,{});ph[R.ph]=(ph[R.ph]||0)+0.5;}res.push({hp,wavesPerMin:+((CN.wave-w)*60/secs).toFixed(1),ringsPerMin:+((CN.ring-r)*60/secs).toFixed(1),ph});}
 return {key:D.level.key,res,labels,mv};}"""
ORD="""async([i,secs])=>{const g=__dmh,D=g.descent,P=g.player;const B=__DATA.bosses[i];if(!B||B.raid)return null;for(const E of g.enemies){E.dead=true;E.remove=true;}g.hazards&&g.hazards.clear&&g.hazards.clear();__sim(5,{});const at=P.pos.clone();at.x+=700;const E=g.spawnEnemy(0,at,false,i,1,1,0,false);if(!E)return null;E.emerge=0;g.boss=E;const res=[];for(const hp of [0.95,0.5,0.25]){const w=CN.wave,r=CN.ring;for(let t=0;t<secs;t+=0.5){P.health=P.maxHealth;P.dead=false;E.health=E.maxHealth*hp;for(const O of g.enemies)if(O!==E&&!O.isBoss){O.dead=true;O.remove=true;}__sim(30,{});}res.push([+((CN.wave-w)*60/secs).toFixed(1),+((CN.ring-r)*60/secs).toFixed(1)]);}E.dead=true;E.remove=true;return [B.name,B.art,JSON.stringify(res)];}"""
async def main():
    s=http.server.ThreadingHTTPServer(('127.0.0.1',PORT),functools.partial(Q,directory=sys.argv[2] if len(sys.argv)>2 else '/tmp/fldist')); threading.Thread(target=s.serve_forever,daemon=True).start()
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--mute-audio'])
        pg=await b.new_page(viewport={'width':160,'height':90}); pg.set_default_timeout(900000); pg.on('pageerror',lambda e: print('[pe]',str(e)[:300],flush=True))
        await pg.goto(f'http://127.0.0.1:{PORT}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player',timeout=180000)
        await pg.evaluate("()=>{window.requestAnimationFrame=()=>0;window.__dmhHold=true;__metaOff();__dmh.godMode=true;__dmh.tip=()=>{};}"); await pg.evaluate(HOOK)
        if WHAT=='beh':
            for lv in (6,12,18,23):
                try: print(json.dumps(await pg.evaluate(BEH,[lv,60])),flush=True)
                except Exception as e: print(lv,str(e)[:300],flush=True)
        else:
            await pg.evaluate("()=>{const D=__dmh.descent;D.setLevel(9);D.enter(1);__sim(120,{});}"); n=await pg.evaluate("()=>__DATA.bosses.length")
            for i in range(n):
                try:
                    r=await pg.evaluate(ORD,[i,20]); 
                    if r: print(i,r,flush=True)
                except Exception as e: print(i,str(e)[:160],flush=True)
        await b.close()
    s.shutdown()
asyncio.run(main())
