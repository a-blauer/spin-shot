import asyncio, sys, json, os, http.server, threading, functools
from playwright.async_api import async_playwright
D, KEYS = sys.argv[1], sys.argv[2].split(',')
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
JS = r"""()=>{const g=__dmh,W=g.world,G=W.constructor.PRIM_GEOS,seen=new Set(),out={};const slp=(q)=>{const d=q&&Object.getOwnPropertyDescriptor(q,'attributes');return !!(d&&d.get);};const bytes=(geo)=>{let n=0;if(!geo||slp(geo))return 0;const add=(a)=>{if(!a)return;const b=a.array?a.array.buffer:a.isInterleavedBufferAttribute?a.data.array.buffer:null;if(b&&!seen.has(b)){seen.add(b);n+=b.byteLength;}};for(const k in geo.attributes)add(geo.attributes[k]);add(geo.index);if(geo.boundsTree&&geo.boundsTree._roots)for(const r of geo.boundsTree._roots)if(!seen.has(r)){seen.add(r);n+=r.byteLength;}const L=geo.userData&&geo.userData.lods;return n;};
 out.shapes=0;out.nshape=0;for(const q of G){if(q){out.shapes+=bytes(q);if(slp(q)){out.asleep=(out.asleep||0)+1;continue;}out.nshape++;const U=q.userData||{};for(const k in U){const v=U[k];if(v&&v.isBufferGeometry)out.shapes+=bytes(v);else if(Array.isArray(v))for(const e of v){if(e&&e.isBufferGeometry)out.shapes+=bytes(e);else if(e&&e.geo&&e.geo.isBufferGeometry)out.shapes+=bytes(e.geo);else if(Array.isArray(e))for(const z of e)if(z&&z.isBufferGeometry)out.shapes+=bytes(z);}}}}
 out.chunk=0;out.inst=0;for(const m of W.chunkMeshes||[]){out.chunk+=bytes(m.geometry);if(m.instanceMatrix&&!seen.has(m.instanceMatrix.array.buffer)){seen.add(m.instanceMatrix.array.buffer);out.inst+=m.instanceMatrix.array.byteLength;}if(m.instanceColor&&!seen.has(m.instanceColor.array.buffer)){seen.add(m.instanceColor.array.buffer);out.inst+=m.instanceColor.array.byteLength;}}
 out.scene=0;const big={};g.scene.traverse(o=>{if(o.geometry){const n=bytes(o.geometry);out.scene+=n;if(n>1e6){let q=o,nm='';while(q&&nm.length<60){nm+=(q.name||q.type)+(q.userData&&q.userData.book?'[book]':'')+'<';q=q.parent;}big[nm]=(big[nm]||0)+n/1e6;}}if(o.instanceMatrix&&!seen.has(o.instanceMatrix.array.buffer)){seen.add(o.instanceMatrix.array.buffer);out.scene+=o.instanceMatrix.array.byteLength;}});
 const typed=(o,d,S)=>{let n=0;if(!o||d<0||S.has(o))return 0;S.add(o);if(ArrayBuffer.isView(o)){if(!seen.has(o.buffer)){seen.add(o.buffer);return o.byteLength;}return 0;}if(typeof o!=='object')return 0;if(o.isObject3D||o.isMaterial||o===g||o===W)return 0;if(o.isBufferGeometry)return bytes(o);if(o instanceof Map||o instanceof Set){for(const v of o.values())if(typeof v==='object')n+=typed(v,d-1,S);return n;}for(const k of Object.keys(o)){let v;try{v=o[k];}catch(e){continue;}if(v&&typeof v==='object')n+=typed(v,d-1,S);}return n;};
 out.terr=W.terrains?typed(W.terrains,5,new Set()):0;out.phys=typed(g.phys,6,new Set());out.guard=typed(g.guard,5,new Set());out.canv=0;if(W.terrains)for(const T of W.terrains.values())for(const k in T){const v=T[k];if(v&&v.width&&v.getContext)out.canv+=v.width*v.height*4;if(v&&v.isTexture&&v.image&&v.image.width)out.canv+=v.image.width*v.image.height*4;}
 out.folk=0;const bigs=Object.entries(big).sort((a,b)=>b[1]-a[1]).slice(0,6).map(([k,v])=>k.slice(0,50)+' '+v.toFixed(1));for(const k in out)if(k!=='nshape'&&k!=='asleep')out[k]=Math.round(out[k]/1e5)/10;out.big=bigs;return out;}"""
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--js-flags=--expose-gc'])
        pg = await b.new_page(viewport={'width': 320, 'height': 180}); pg.set_default_timeout(280000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:200], flush=True)); c = await pg.context.new_cdp_session(pg)
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__levels', timeout=60000)
        async def show(n):
            for _ in range(2): await pg.evaluate('()=>{for(let i=0;i<3;i++)gc();}'); await pg.wait_for_timeout(300)
            h = await c.send('Runtime.getHeapUsage'); print(f"{n:10s} buffers {round(h.get('backingStorageSize', 0) / 1e6):5d} MB ", json.dumps(await pg.evaluate(JS)), flush=True)
        await show('start')
        for k in KEYS:
            await pg.evaluate("async(k)=>{window.__dmhHold=true;__metaOff();const g=__dmh,D=g.descent;g.godMode=true;D.setLevel(__levels().find(q=>q.key===k).n);D.enter(1);__sim(40,{});for(let i=0;i<4;i++){g.render(0.016);}for(const E of g.enemies)E.dead=E.remove=true;__sim(3,{});}", k); await show(k)
        await b.close()
    s.shutdown()
asyncio.run(main())
