# town.py DIST [SECS] : the town as it stands: processor time of a step and a picture, draws, triangles, messages; and where the time goes
src = open('/home/claude/spin-shot/tests/review/crowd606.py').read()
i = src.index("        await pg.evaluate(\"async(k)=>"); j = src.index("        await pg.evaluate(\"\"\"()=>{const G=__dmh,P=G.player,R=G.renderer;R.info.autoReset=false;")
src = src[:i] + """        await pg.evaluate(BOT); await pg.evaluate("async()=>{const M=__Meta;M.setCreated&&M.setCreated();for(let k=1;k<26;k++)M.clearLevel(k);await __goVillage();window.__dmhHold=true;const G=__dmh;window.__rr=G.render;__bot.input=()=>({});for(let i=0;i<120;i++)__sim(1,{});for(let i=0;i<20;i++)G.render();}")
""" + src[j:]
src = src.replace("P.health=P.maxHealth;P.dead=P.downed=false;const a=", "P.yaw+=0.01;const a=")
exec(compile(src, 'town', 'exec'))
