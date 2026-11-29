import json, os
# ez/bench.py -> ez/bench.json : stills of the workbench and the Compressor's own screen
pre = ("const g=__dmh,D=g.descent;g.godMode=true;g.tip=()=>{};g.hud.toast=()=>{};g.banner=()=>{};g.phaseTimer=0;__sim(30);if(D.room!==2){D.enter(2);__sim(5);}"
       "for(const E of g.enemies){E.dead=true;E.remove=true;}g.toSpawn=g.spawned;g.spawnTimer=1e9;__sim(2);window.__errs=[];const oe=console.error;console.error=(...a)=>{__errs.push(String(a[0]).slice(0,160));oe(...a)};"
       "const P=g.player,U=g.data.upgrades,M=__meta.Meta;window.__on=new Set(['compressor','fortune','fusion']);M.machineOn=(id)=>__on.has(id);P.toast=()=>{};"
       "window.__fam=(k,r)=>U.findIndex(x=>x.fam===k&&x.rank===r);window.__elm=(k)=>U.findIndex(x=>x.elem===k);P.giveWeapon(5);__sim(2);P.giveWeapon(12);__sim(2);P.switchTo(0);__sim(2);"
       "const S=P.weapons[0],T=P.weapons[1];P.evolve(S);P.evolve(S);S.tunePend=0;S.tunes=[__elm('fire')];S.cores=[__fam('dmg',3),__fam('rof',1),__fam('pierce',2)];S.coreXp=[30,9,40];S.packs=[];"
       "P.evolve(T);T.cores=[__fam('blast',1)];T.coreXp=[3];P.coreInv={};P.bagXp={};"
       "P.bagPut(__fam('dmg',4),12);P.bagPut(__fam('bounce',1));P.bagPut(__fam('leech',2),20);P.bagPut(__fam('crt',1));P.bagPut(__fam('crt',1));P.bagPut(__fam('primer',1));"
       "P.bladeCores=[];P.bladeXp=[];P.recompute();window.__dmhHold=true;'a'")
steps = [{"js": pre}]
def js(x): steps.append({"js": x})
def shot(n): steps.append({"wait": 450, "shot": n})
hover = lambda sel: "(()=>{const c=document.querySelector('%s');if(!c)return 'none';c.dispatchEvent(new PointerEvent('pointerenter'));return 1})()" % sel
# the workbench
js("(()=>{const P=__dmh.player;P.weapons[1].tunes=[__elm('ice')];__craft.show(false);return 1})()"); shot("bn1_open")
js("(()=>{const c=[...document.querySelectorAll('#craft [data-bu]')].find(x=>__dmh.data.upgrades[+x.dataset.bu].fam==='dmg');c.dispatchEvent(new PointerEvent('pointerenter'));return 1})()"); shot("bn2_hover_swap")
js(hover('#craft [data-el]')); shot("bn3_hover_element")
js("(()=>{const P=__dmh.player;P.weapons[1].tunes=[];P.weapons[1].tunePend=1;__craft.close();P.switchTo(1);__craft.show(false);return P.slot.tunePend})()"); shot("bn4_choose")
js(hover('#craft [data-tune]')); shot("bn5_hover_choice")
js("(()=>{document.querySelector('#craft [data-tune=\"ice\"]').click();return 1})()"); shot("bn6_chosen")
js("(()=>{document.querySelector('#craft #chelp').click();return 1})()"); shot("bn7_help")
js("(()=>{__craft.close();__craft.show(true);return 1})()"); shot("bn8_blade")
# the Compressor
js("(()=>{const P=__dmh.player,S=P.weapons[0];__craft.close();P.switchTo(0);S.mods.push(S.mods[0],S.mods[0]);S.tier=4;S.cores=[__fam('dmg',5),__fam('rof',5),__fam('pierce',4),__fam('crt',5)];S.coreXp=[0,0,60,0];P.bagPut(__fam('hed',5));P.bagPut(__fam('echo',5));P.recompute();__press.show();return 1})()"); shot("cp1_open")
js("(()=>{const t=[...document.querySelectorAll('#press .tok')].find(x=>__dmh.data.upgrades[+x.dataset.u].fam==='dmg');t.click();return 1})()"); shot("cp2_one")
js("(()=>{const t=[...document.querySelectorAll('#press .tok')].find(x=>__dmh.data.upgrades[+x.dataset.u].fam==='hed');t.click();return document.querySelector('#press #ppress').disabled})()"); shot("cp3_ready")
js("(()=>{const m=document.querySelector('#press .machine');m.classList.add('go');for(const q of m.querySelectorAll('.platen,.dish,.out'))q.style.animationPlayState='paused',q.style.animationDelay='-0.26s';return 1})()"); shot("cp4_pressing")
js("(()=>{document.querySelector('#press #ppress').click();return __dmh.player.weapons[0].packs.length})()"); steps.append({"wait": 900, "shot": "cp5_pressed"})
js("(()=>{const t=[...document.querySelectorAll('#press .tok')].find(x=>__dmh.data.upgrades[+x.dataset.u].fam==='rof');t.click();const b=[...document.querySelectorAll('#press .tok')].find(x=>__dmh.data.upgrades[+x.dataset.u].fam==='crt');b.click();return document.querySelector('#press .why').textContent})()"); shot("cp6_blocked")
js("(()=>{document.querySelector('#press #phelp').click();return 1})()"); shot("cp7_help")
js("(()=>{__press.close();const P=__dmh.player;for(const S of P.weapons)if(S.def>=0){S.cores=S.cores.filter(u=>__dmh.data.upgrades[u].rank<5);S.packs=[];}P.coreInv={};P.bagXp={};__press.show();return JSON.stringify({errs:__errs.slice(0,3),dmhErr:!!window.__dmhErr})})()"); shot("cp8_nothing")
json.dump({"w": 1600, "h": 900, "query": "&map=6&dest=market", "steps": steps}, open(os.path.join(os.path.dirname(__file__), 'bench.json'), 'w'))
