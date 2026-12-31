import re
s=open('/home/claude/spin-shot/tests/sea/duo_reef.py').read()
a=s.index("        await A.evaluate(\"async()=>{await __dmh.net.host('Hosty');}\")"); b=s.index("        async def two(")
s=s[:a]+"""        await A.evaluate("async()=>{await __dmh.net.host('Hosty');}"); await A.wait_for_timeout(500); code = await A.evaluate('__dmh.net.code'); await A.evaluate('__beginRun()'); await A.evaluate('__sim(60)')
        await A.evaluate("()=>{const g=__dmh,R=g.descent.rule;g.godMode=true;g.phaseTimer=0;R.sw.dive=false;R.cue('free',0);}")
        for _ in range(60): await A.evaluate('__sim(6)')
        await A.evaluate("__dmh.descent.rule.cue('free',1)")
        for _ in range(60): await A.evaluate('__sim(6)')
        await B.evaluate("async(c)=>{await __dmh.net.join(c,'Joiner');}", code); await B.wait_for_timeout(500); await B.evaluate('__beginRun()'); await B.wait_for_timeout(500)
        for pg in L: await pg.evaluate("()=>{const g=__dmh;g.godMode=true;g.player.god=true;}")
        for _ in range(40):
            for pg in L: await pg.evaluate('__sim(4)')
            await B.wait_for_timeout(6)
        for pg in L: print(await pg.evaluate("()=>{const g=__dmh,R=g.descent.rule,P=g.player,A=g.descent.A();return JSON.stringify({lv:g.descent.level&&g.descent.level.n,freed:R.freed,k:R.k,netA:R.netA,houses:R.B.map(b=>b.st+':'+Math.round(b.h)).join(' '),nets:R.nets.map(n=>Math.round(n.up||n.h||0)),king:R.kg.on,at:[P.pos.x-A.c[0],P.pos.y,P.pos.z-A.c[1]].map(Math.round),panel:R.panel&&R.panel()});}"), flush=True)
        for l in logs[:6]: print(l[:300])
        await b.close(); return
"""+s[b:]
exec(compile(s,'late33','exec'),{'__file__':'/home/claude/spin-shot/tests/sea/duo_reef.py','__name__':'__main__'})
