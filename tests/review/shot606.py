# shot.py DIST KEY WARM OUT.png [FRAMES] [JS] : the same crowd as crowd.py, really drawn: pictures to lay side by side (the same numbers from the dice, so the same scene in both)
import os, sys
os.environ.setdefault('STUB', '0'); os.environ.setdefault('W', '1280'); os.environ.setdefault('H', '536')
OUT = sys.argv[4]; FR = int(sys.argv[5]) if len(sys.argv) > 5 else 8; JS2 = sys.argv[6] if len(sys.argv) > 6 else ''
src = open('/home/claude/spin-shot/tests/review/crowd606.py').read().replace("SECS = sys.argv[1], sys.argv[2], float(sys.argv[3]), float(sys.argv[4]); JS = sys.argv[5] if len(sys.argv) > 5 else ''", "SECS = sys.argv[1], sys.argv[2], float(sys.argv[3]), 1.0; JS = os.environ.get('JS', '')")
i = src.index("        print('first'"); j = src.index("        await b.close()")
src = src[:i] + """        r = await pg.evaluate("async([n,js])=>{const G=__dmh,P=G.player,R=G.renderer;const T=[];for(let i=0;i<n;i++){P.health=P.maxHealth;__seed(i+90001);__sim(1,__bot.input);__seed(i+50001);R.info.reset();const a=performance.now();__rr.call(G);const gl=R.getContext(),px=new Uint8Array(4);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);T.push(Math.round(performance.now()-a));}let q=null;if(js)q=await (new (Object.getPrototypeOf(async()=>{}).constructor)('g','D','P',js))(G,G.descent,P);__seed(77);__rr.call(G);window.__u=document.querySelector('canvas').toDataURL('image/png');return {T,calls:R.info.render.calls,tris:R.info.render.triangles,stats:G.b3&&G.b3(),at:G.enemies.slice(0,3).map(E=>[+E.pos.x.toFixed(2),+E.pos.z.toFixed(2)]),n:G.enemies.length,q};}", [FR, JS2]); print(json.dumps(r)[:900]); u = await pg.evaluate('()=>__u'); import base64; open(OUT, 'wb').write(base64.b64decode(u.split(',')[1]))
""" + src[j:]
src = src.replace("sys.argv[5] if len(sys.argv) > 5 else ''", "''")
exec(compile(src, 'shot', 'exec'))
