"""The bot plays a level; every sound the game asks for is written down (when, what, how loud, how far, which side) → events.json.   listen.py DIST LEVEL SECONDS OUT.json [GUN]"""
import asyncio, sys, json, http.server, threading, functools, os
from playwright.async_api import async_playwright
DIST, N, SECS, OUT = sys.argv[1], int(sys.argv[2]), float(sys.argv[3]), sys.argv[4]; GUN = sys.argv[5] if len(sys.argv) > 5 else ''
src = open('/tmp/w24/lbot.py').read(); BOT = eval(src[src.index("BOT=") + 4:src.index("\nclass Q")]) ; SET = src[src.index('SET="""') + 7:src.index('"""', src.index('SET="""') + 8)]
STEP = """(secs)=>{const g=__dmh,P=g.player,B=__bot;for(let t=0;t<secs;t+=0.1){__sim(6,B.input);if(P.health<=0){P.dead=false;P.health=P.maxHealth;}}return [g.time,window.__ev.length,g.descent.cleared];}"""
HOOK = """()=>{const g=__dmh,A=g.audio;window.__ev=[];const P=g.player,L=()=>g.camera?P.eye():P.pos;
 const put=(kind,name,vol,pitch,pos)=>{let d=0,pan=0;if(pos){const e=L(),dx=pos.x-e.x,dz=pos.z-e.z;d=Math.hypot(dx,pos.y-e.y,dz);const f=P.forward(),r=[-f.z,f.x];pan=d>1?(dx*r[0]+dz*r[1])/d:0;}__ev.push([+g.time.toFixed(3),kind,name,+(+vol).toFixed(3),+(+pitch).toFixed(3),Math.round(d),+pan.toFixed(2)]);};
 const last=new Map();const thr=(n)=>{const l=last.get(n)??-9;if(g.time-l<0.035)return true;last.set(n,g.time);return false;};
 A.play=(n,v=1,p=1)=>{if(!thr(n))put('p',n,v,p,null);};A.playAt=(n,pos,v=1,p=1)=>{if(pos&&pos.distanceTo(P.pos)>6000)return;if(!thr(n))put('w',n,v,p,pos);};A._play=(n,pos,v,p)=>{if(!thr(n))put(pos?'w':'p',n,v,p,pos);};
 const ctx={state:'running',currentTime:0,createBufferSource(){return {playbackRate:{},connect(){},start(){}};},createGain(){return {gain:{cancelScheduledValues(){},setTargetAtTime(){},setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){}},connect(){},disconnect(){}};},createBiquadFilter(){return {frequency:{setValueAtTime(){},exponentialRampToValueAtTime(){}},Q:{},gain:{},connect(){}};},createOscillator(){return {frequency:{setValueAtTime(){},exponentialRampToValueAtTime(){}},connect(){},start(){},stop(){}};}};
 A.gunSoundLog=(n,v,q,pos)=>put('g',n,v,q?0.5:1,pos||null);A.duck=()=>{};A.preload=()=>{};A.load=()=>Promise.resolve(null);A.ambience=(n)=>{window.__bed=n;};A.loop=()=>{};A.space&&(A.space=()=>{});}"""
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=DIST)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); pg = await b.new_page(viewport={'width': 160, 'height': 90}); pg.set_default_timeout(1200000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:200], flush=True))
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__Meta', timeout=240000); await pg.evaluate(BOT); st = SET.replace('/*VAR*/', ''); st = st.replace("'Copperhead','Quarter Horse'", f"'{GUN}','Quarter Horse'") if GUN else st
        a = await pg.evaluate(st, [N, 900]); 
        if GUN: await pg.evaluate("(n)=>{const g=__dmh,P=g.player,i=__DATA.weapons.findIndex(w=>w.name===n);P.slots&&(P.slots[0].def=i);P.slot&&(P.slot.def=i,P.slot.ammo=P.magSize(P.slot));g.vm&&g.vm.setWeapon&&g.vm.setWeapon(__DATA.weapons[i]);}", GUN)
        await pg.evaluate(HOOK); t = 0
        while t < SECS: r = await pg.evaluate(STEP, 10); t += 10
        ev = await pg.evaluate("()=>window.__ev"); json.dump(dict(ev=ev, bed=await pg.evaluate("()=>window.__bed")), open(OUT, 'w')); print(a, r, len(ev)); await b.close()
    s.shutdown()
asyncio.run(main())
