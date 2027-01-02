import asyncio, http.server, threading, functools
from playwright.async_api import async_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory='/home/claude/dmh-web')); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome'); pg = await b.new_page(); pg.set_default_timeout(300000); await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/tools/')
        print(await pg.evaluate("""async()=>{const AT=await (await fetch('/src/audio_packs.json')).json(),c=new OfflineAudioContext(1,10,48000),out={};let secs=0;for(let ix=0;ix<AT.files.length;ix++){let f;try{f=await (await fetch('/public/audio/'+AT.files[ix]+'.mp3')).arrayBuffer();}catch(e){continue;}let one=0,two=[],same=0,t=0;for(const n in AT.at)if(AT.at[n][0]===ix){const K=AT.at[n];try{const b=await c.decodeAudioData(f.slice(K[1],K[1]+K[2]));t+=b.duration;if(b.numberOfChannels===1)one++;else{const x=b.getChannelData(0),y=b.getChannelData(1);let d=0,s=0;for(let i=0;i<x.length;i+=3){d=Math.max(d,Math.abs(x[i]-y[i]));s=Math.max(s,Math.abs(x[i]));}if(d<0.002*s+1e-5)same++;else two.push(n+(d/s).toFixed(2));}}catch(e){two.push('!'+n);}}out[AT.files[ix]]=[one,same,two.join(' ').slice(0,300),Math.round(t)];}return JSON.stringify(out,null,0).replace(/\\],/g,'],'+String.fromCharCode(10));}""")); await b.close()
    s.shutdown()
asyncio.run(main())
