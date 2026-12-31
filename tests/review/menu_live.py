# menu_mate.py : two games in the town; one of them changes things in his menu. How long do the frames of BOTH take, and what is made anew? (user 2026-12-30 22:17: "lag when a joiner is doing something in their menu")
import asyncio, os, random, sys, json, re, http.server, threading, functools
from playwright.async_api import async_playwright
PORT = random.randint(20000, 40000); SRC = open('/home/claude/spin-shot/tests/review/coop_guns.py').read(); MOCK = re.search(r"MOCK = r'''(.*?)'''", SRC, re.S).group(1)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
FR = """(n)=>{const g=__dmh,out=[],R=g.renderer;for(let k=0;k<n;k++){const p0=R.info.programs.length,q0=R.info.memory.geometries,t0=R.info.memory.textures;const G=[...g.net.ghosts.values()][0],s0=G&&G.skin;const a=performance.now();__sim(1,{});const b=performance.now();window.__rr(0.016);const c=performance.now();out.push([Math.round(b-a),Math.round(c-b),R.info.programs.length-p0,R.info.memory.geometries-q0,R.info.memory.textures-t0,G&&G.skin!==s0?'BODY':'']);}return out;}"""
def show(nm, L, lim):
    big = [x for x in L if x[0] > lim or x[2] or x[5]]; m = sorted(x[0] for x in L)[len(L) // 2]; d = sorted(x[1] for x in L)[len(L) // 2]
    print('     ', nm, 'step median', m, 'draw median', d, '| notable [step, draw, programs, geometries, textures, what]:', big[:6], flush=True)
async def main():
    threading.Thread(target=http.server.ThreadingHTTPServer(('127.0.0.1', PORT), functools.partial(Q, directory=os.environ.get('DIST', '/tmp/w33/live'))).serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows'])
        ctx = await b.new_context(viewport={'width': 320, 'height': 180}); await ctx.add_init_script(MOCK); pages = []
        for i in range(2):
            pg = await ctx.new_page(); pg.set_default_timeout(400000); pg.on('pageerror', lambda e, i=i: print('[pe]', i, str(e)[:200])); await pg.goto(f'http://127.0.0.1:{PORT}/index.html?test'); await pg.wait_for_function('!!(window.__dmh && window.__dmh.player && window.__meta && window.__mods)'); pages.append(pg)
        A, B = pages
        for pg in pages: await pg.evaluate("()=>{const M=__meta.Meta;M.setCreated&&M.setCreated();for(let k=1;k<=29;k++)M.clearLevel(k);const C=__COS();for(const k in C)for(const I of C[k])M.giveCos(k,I.id);for(const m of __mods.MODS)M.giveMod(m.id);M.ownsGun=()=>true;M.cosUnlocked=()=>true;M.cosOwned=()=>true;__metaOff();document.getElementById('title').style.display='none';}")
        await A.evaluate("async()=>{await __dmh.net.host('Hosty');}"); await A.wait_for_timeout(600); code = await A.evaluate('__dmh.net.code'); await B.evaluate("async(c)=>{await __dmh.net.join(c,'Joiner');}", code); await B.wait_for_timeout(600)
        for pg in pages: await pg.bring_to_front(); await pg.evaluate("async()=>{await __goVillage();}"); await pg.wait_for_timeout(5000)
        # both games run by themselves, as on two real machines; what the host's picture does while the guest clicks through his wardrobe
        for pg in pages: await pg.evaluate("()=>{const g=__dmh;g.godMode=true;g.net.pruneStale=()=>{};g.net.hostGone=()=>{g.net.lastHost=performance.now()};g.renderer.render=()=>{};window.__gaps=[];window.__lt=[];let l=performance.now();const f=()=>{const n=performance.now();window.__gaps.push(Math.round(n-l));l=n;requestAnimationFrame(f);};requestAnimationFrame(f);new PerformanceObserver((L)=>{for(const e of L.getEntries())window.__lt.push(Math.round(e.duration));}).observe({entryTypes:['longtask']});}")
        await A.bring_to_front(); await A.wait_for_timeout(6000)
        print('ghosts', await A.evaluate("[...__dmh.net.ghosts.values()].map(G=>[G.fresh,!!G.group,G.inTown,G.skin.slice(0,30)])"))
        RD = "()=>{const a=window.__gaps.splice(0),b=window.__lt.splice(0),s=a.slice().sort((x,y)=>x-y);const G=[...__dmh.net.ghosts.values()][0];return {frames:a.length,median:s[s.length>>1],p95:s[Math.floor(s.length*0.95)],worst:s.slice(-6),longtasks:b.filter(x=>x>70),skin:G&&G.skin.slice(0,60)};}"
        await A.evaluate(RD); await A.wait_for_timeout(5000); print('standing about      ', await A.evaluate(RD), flush=True)
        H = await B.evaluate("()=>{const C=__COS();return {hat:C.hat.slice(1,40).map(I=>I.id),beard:C.beard.slice(1,8).map(I=>I.id),outfit:C.outfit.slice(1,20).map(I=>I.id),back:C.back.slice(1,20).map(I=>I.id)};}")
        for rnd in range(3):
            for k in ('hat', 'outfit', 'back', 'beard'):
                for q in range(2): await B.evaluate("([k,v])=>{__meta.Meta.setLook(k,v);__dmh.net.refreshPresence();}", [k, H[k][(rnd * 5 + q * 3 + 1) % len(H[k])]]); await A.wait_for_timeout(420)
            print('he clicks, round', rnd, await A.evaluate(RD), flush=True)
        await A.wait_for_timeout(5000); print('he has stopped      ', await A.evaluate(RD), flush=True); print('as he looks', await B.evaluate("__meta.Meta.lookStr().slice(0,60)"))
        await b.close()
asyncio.run(main())
