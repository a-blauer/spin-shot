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
        for pg in pages: await pg.evaluate("()=>{const M=__meta.Meta;M.setCreated&&M.setCreated();for(let k=1;k<=29;k++)M.clearLevel(k);const C=__COS();for(const k in C)for(const I of C[k])M.giveCos(k,I.id);for(const m of __mods.MODS)M.giveMod(m.id);M.ownsGun=()=>true;__metaOff();document.getElementById('title').style.display='none';}")
        await A.evaluate("async()=>{await __dmh.net.host('Hosty');}"); await A.wait_for_timeout(600); code = await A.evaluate('__dmh.net.code'); await B.evaluate("async(c)=>{await __dmh.net.join(c,'Joiner');}", code); await B.wait_for_timeout(600)
        for pg in pages: await pg.bring_to_front(); await pg.evaluate("async()=>{await __goVillage();}"); await pg.wait_for_timeout(5000)
        for pg in pages: await pg.evaluate("()=>{const g=__dmh;window.__dmhHold=true;g.godMode=true;g.net.pruneStale=()=>{};g.net.hostGone=()=>{g.net.lastHost=performance.now()};window.__rr=g.render.bind(g);g.render=()=>{};}")
        for k in range(20): await A.evaluate('__sim(3)'); await B.evaluate('__sim(3)'); await B.wait_for_timeout(10)
        print('ghosts', await A.evaluate("[...__dmh.net.ghosts.values()].map(G=>[G.fresh,!!G.group,G.inTown,Math.round(G.pos.x),Math.round(G.pos.z)])"), await B.evaluate("[...__dmh.net.ghosts.values()].map(G=>[G.fresh,!!G.group,G.inTown])"))
        for pg in pages: await pg.evaluate("()=>{const g=__dmh,G=[...g.net.ghosts.values()][0],P=g.player;if(G){const d=G.pos.clone().sub(P.pos);if(d.length()<60)P.pos.x+=300;const e=G.pos.clone().sub(P.pos);P.yaw=Math.atan2(-e.x,-e.z);P.pitch=0;}}")
        async def turn(n):
            a0, b0 = [], []
            for k in range(n): b0 += await B.evaluate(FR, 2); await B.wait_for_timeout(12); a0 += await A.evaluate(FR, 2); await A.wait_for_timeout(12)
            return a0, b0
        a0, b0 = await turn(12); print('nothing going on'); show('host ', a0, 60); show('guest', b0, 60)
        acts = [('hat', "Meta.setLook('hat','cowboy')"), ('hat', "Meta.setLook('hat','mushroom')"), ('hat', "Meta.setLook('hat','henhouse')"), ('outfit', "Meta.setLook('outfit','dragon')"), ('beard', "Meta.setLook('beard','braids')"), ('back', "Meta.setLook('back','wings')"), ('gloves', "Meta.setLook('gloves','leather')"),
                ('mod on', "Meta.toggleMod(Meta.loadout()[0],Meta.modsOwned()[0])"), ('mod on', "Meta.toggleMod(Meta.loadout()[0],Meta.modsOwned()[1])"), ('mod off', "Meta.toggleMod(Meta.loadout()[0],Meta.modsOwned()[1])"), ('other gun', "Meta.setLoadoutSlot(0,'Copperhead')"), ('class', "Meta.setCls('mage')")]
        for nm, js in acts:
            t = await B.evaluate("()=>{const M=__meta.Meta,Meta=M;const t=performance.now();%s;const g=__dmh;if(g.net.refreshPresence)g.net.refreshPresence();if(g.round===0&&%s)g.player.setBody(Meta.look());return Math.round(performance.now()-t);}" % (js, 'true' if 'setLook' in js else 'false'))
            a0, b0 = await turn(8); print(nm, js[:60], '| his own click', t, 'ms'); show('host ', a0, 60); show('guest', b0, 60)
        await b.close()
asyncio.run(main())
