import asyncio, os, subprocess, sys, json, time, shutil
from playwright.async_api import async_playwright
ROOT='/tmp/w40/exeroot'; DATA='/tmp/w40/exedata3'
async def run(js, leave):
    e=dict(os.environ,GWG_ROOT=ROOT,GWG_DATA=DATA,GWG_PAGE='http://127.0.0.1:9/',GWG_LOG='1'); p=subprocess.Popen(['xvfb-run','-a','-s','-screen 0 1280x720x24','/home/claude/exe/linux/electron','--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--remote-debugging-port=9334'],env=e,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
    async with async_playwright() as pw:
        b=None
        for _ in range(80):
            try: b=await pw.chromium.connect_over_cdp('http://127.0.0.1:9334'); break
            except Exception: await asyncio.sleep(0.5)
        pg=None
        for _ in range(200):
            pg=next((q for c in b.contexts for q in c.pages if q.url.startswith('gnomes://game/index.html')),None)
            if pg: break
            await asyncio.sleep(0.25)
        pg.on('dialog', lambda d: print('   (the page asks before it is left)'))
        await pg.wait_for_function("document.body.classList.contains('ready')",timeout=240000); r=await pg.evaluate(js); print(json.dumps(r),flush=True); t=time.time()
        if leave=='quit':
            try: await pg.evaluate("document.getElementById('quitbtn').click()")
            except Exception as x: pass
            while p.poll() is None and time.time()-t<20: await asyncio.sleep(0.1)
            print('ended by itself after', round(time.time()-t,1), 's' if p.poll() is not None else 'NOT ENDED')
        else: await asyncio.sleep(14); subprocess.run(['pkill','-KILL','-f','/home/claude/exe/linux/electron']); await asyncio.sleep(1)
    subprocess.run(['pkill','-KILL','-f','/home/claude/exe/linux/electron']); time.sleep(1)
async def main():
    shutil.rmtree(DATA,ignore_errors=True)
    await run("()=>{localStorage.setItem('a','1');return Object.keys(localStorage).length}",'quit'); await run("()=>{const a=localStorage.getItem('a');localStorage.setItem('b','2');return a}",'kill after 14 s'); await run("()=>[localStorage.getItem('a'),localStorage.getItem('b')]",'quit')
asyncio.run(main())
