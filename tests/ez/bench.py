import json, os
# ez/bench.py -> ez/bench.json : stills of the workbench in its states (parts that level, elements, the Compressor)
pre = ("const g=__dmh,D=g.descent;g.godMode=true;g.tip=()=>{};g.hud.toast=()=>{};g.banner=()=>{};g.phaseTimer=0;__sim(30);if(D.room!==2){D.enter(2);__sim(5);}"
       "for(const E of g.enemies){E.dead=true;E.remove=true;}g.toSpawn=g.spawned;g.spawnTimer=1e9;__sim(2);window.__errs=[];const oe=console.error;console.error=(...a)=>{__errs.push(String(a[0]).slice(0,160));oe(...a)};"
       "const P=g.player,U=g.data.upgrades,M=__meta.Meta;window.__on=new Set(['compressor','recycler','fortune','fusion']);M.machineOn=(id)=>__on.has(id);P.toast=()=>{};"
       "window.__fam=(k,r)=>U.findIndex(x=>x.fam===k&&x.rank===r);P.giveWeapon(5);__sim(2);P.giveWeapon(12);__sim(2);P.switchTo(0);__sim(2);"
       "const S=P.weapons[0];S.cores=[__fam('dmg',3),__fam('rof',1),__fam('pierce',2)];S.coreXp=[30,9,40];S.packs=[];S.tunes=[];P.coreInv={};P.bagXp={};"
       "P.bagPut(__fam('dmg',4),12);P.bagPut(__fam('bounce',1));P.bagPut(__fam('leech',2),20);P.bagPut(__fam('crt',1));P.bagPut(__fam('crt',1));P.bagPut(__fam('primer',1));P.scrap=17;"
       "P.weapons[1].cores=[__fam('blast',1)];P.weapons[1].coreXp=[3];P.bladeCores=[];P.bladeXp=[];P.recompute();window.__dmhHold=true;'a'")
steps = [{"js": pre}]
def js(x): steps.append({"js": x})
def shot(n): steps.append({"wait": 450, "shot": n})
hover = lambda sel: "(()=>{const c=document.querySelector('%s');if(!c)return 'none';c.dispatchEvent(new PointerEvent('pointerenter'));return 1})()" % sel
js("__craft.show(false);1"); shot("bn1_open")
js("(()=>{const c=[...document.querySelectorAll('#craft [data-bu]')].find(x=>__dmh.data.upgrades[+x.dataset.bu].fam==='dmg');c.dispatchEvent(new PointerEvent('pointerenter'));return 1})()"); shot("bn2_hover_swap")
js(hover('#craft [data-su]')); shot("bn3_hover_slot")
js("(()=>{const P=__dmh.player,S=P.weapons[0];P.evolve(S);P.evolve(S);__craft.close();__craft.show(false);return S.tunePend})()"); shot("bn4_choose")
js(hover('#craft [data-tune]')); shot("bn5_hover_element")
js("(()=>{document.querySelector('#craft [data-tune=\"fire\"]').click();document.querySelector('#craft [data-tune=\"ice\"]').click();return 1})()"); shot("bn6_duo")
js("(()=>{document.querySelector('#craft #chelp').click();return 1})()"); shot("bn7_help")
js("(()=>{const P=__dmh.player,S=P.weapons[0];S.cores=[__fam('dmg',5),__fam('rof',5),__fam('pierce',4),__fam('crt',5)];S.coreXp=[0,0,60,0];__craft.close();__craft.show(false,'press');return 1})()"); shot("bn8_compressor")
js("(()=>{const c=[...document.querySelectorAll('#craft [data-su]')].find(x=>__dmh.data.upgrades[+x.dataset.su].fam==='dmg');c.dispatchEvent(new PointerEvent('pointerdown',{clientX:5,clientY:5,button:0}));window.dispatchEvent(new PointerEvent('pointerup',{clientX:5,clientY:5}));return 1})()"); shot("bn9_press_pick")
js("(()=>{const c=[...document.querySelectorAll('#craft [data-su]')].find(x=>__dmh.data.upgrades[+x.dataset.su].fam==='rof');c.dispatchEvent(new PointerEvent('pointerdown',{clientX:5,clientY:5,button:0}));window.dispatchEvent(new PointerEvent('pointerup',{clientX:5,clientY:5}));return __dmh.player.weapons[0].packs.length})()"); shot("bn10_pressed")
js(hover('#craft [data-pk]')); shot("bn11_hover_pair")
js("(()=>{__craft.close();__craft.show(false);document.querySelector('#craft #cmake').click();return 1})()"); shot("bn12_make")
js("(()=>{__craft.close();__craft.show(true);return 1})()"); shot("bn13_blade")
js("(()=>{__craft.close();__craft.show(false);document.querySelector('#craft [data-mode=\"trade\"]').click();return JSON.stringify({errs:__errs.slice(0,3),dmhErr:!!window.__dmhErr})})()"); shot("bn14_trade")
json.dump({"w": 1600, "h": 900, "query": "&map=6&dest=market", "steps": steps}, open(os.path.join(os.path.dirname(__file__), 'bench.json'), 'w'))
