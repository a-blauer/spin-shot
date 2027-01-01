# stat.py DIST KEY WARM "JS" : the same crowd as crowd.py; then an async function body (g, D, P, go) whose result is printed. go(secs) plays picture by picture
import asyncio, sys, os, json, http.server, threading, functools
src = open('/home/claude/spin-shot/tests/review/crowd606.py').read()
i = src.index("        print('first'"); j = src.index("        await b.close()")
src = src[:i] + "        print(json.dumps(await pg.evaluate(\"\"\"async(js)=>{const g=__dmh;return await (new (Object.getPrototypeOf(async()=>{}).constructor)('g','D','P','go',js))(g,g.descent,g.player,window.__go);}\"\"\", open(os.environ['JSF']).read())), flush=True)\n" + src[j:]
exec(compile(src, 'stat', 'exec'))
