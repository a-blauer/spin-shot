import json, os
# ez/bench.py -> ez/bench.json : stills of the new workbench screen in its states
pre = ("const g=__dmh,D=g.descent;g.godMode=true;g.tip=()=>{};g.hud.toast=()=>{};g.banner=()=>{};g.phaseTimer=0;__sim(30);if(D.room!==2){D.enter(2);__sim(5);}"
       "for(const E of g.enemies){E.dead=true;E.remove=true;}g.toSpawn=g.spawned;g.spawnTimer=1e9;__sim(2);window.__errs=[];const oe=console.error;console.error=(...a)=>{__errs.push(String(a[0]).slice(0,160));oe(...a)};"
       "const P=g.player,U=g.data.upgrades,M=__meta.Meta;window.__on=new Set(['compressor','recycler','fortune','fusion']);M.machineOn=(id)=>__on.has(id);"
       "window.__fam=(k,r)=>U.findIndex(x=>x.fam===k&&x.rank===r);P.giveWeapon(5);__sim(2);P.giveWeapon(12);__sim(2);P.switchTo(0);__sim(2);"
       "const S=P.weapons[0];S.cores=[__fam('fire',2),__fam('frost',1),__fam('pierce',1)];P.coreInv={};P.coreInv[__fam('blood',1)]=1;P.coreInv[__fam('split',2)]=1;P.coreInv[__fam('leech',1)]=1;P.coreInv[__fam('frost',1)]=1;P.scrap=17;"
       "P.weapons[1].cores=[__fam('blast',1)];P.bladeCores=[];P.recompute();window.__dmhHold=true;'a'")
steps = [{"js": pre}]
def js(x): steps.append({"js": x})
def shot(n): steps.append({"wait": 450, "shot": n})
js("__craft.show(false);1"); shot("bn1_open")
js("(()=>{const c=document.querySelector('#craft [data-bu]');c.dispatchEvent(new PointerEvent('pointerenter'));return c.dataset.bu})()"); shot("bn2_hover_bag")
js("(()=>{const c=[...document.querySelectorAll('#craft [data-bu]')].find(x=>__dmh.data.upgrades[+x.dataset.bu].fam==='frost');c.dispatchEvent(new PointerEvent('pointerenter'));return 1})()"); shot("bn3_hover_rankup")
# click the frost in the bag: ranks Frost I on the gun up to II -> the duo wakes
js("(()=>{const c=[...document.querySelectorAll('#craft [data-bu]')].find(x=>__dmh.data.upgrades[+x.dataset.bu].fam==='frost');c.dispatchEvent(new PointerEvent('pointerdown',{clientX:5,clientY:5,button:0}));window.dispatchEvent(new PointerEvent('pointerup',{clientX:5,clientY:5}));return 1})()"); shot("bn4_duo")
js("(()=>{const P=__dmh.player,S=P.weapons[0];P.evolve(S);P.evolve(S);__craft.close();__craft.show(false);return S.tunePend})()"); shot("bn5_tune")
js("(()=>{document.querySelector('#craft #chelp').click();return 1})()"); shot("bn6_help")
js("(()=>{__craft.close();__craft.show(false,'press');return 1})()"); shot("bn7_compressor")
js("(()=>{__craft.close();__craft.show(false);document.querySelector('#craft #cmake').click();return 1})()"); shot("bn8_make")
js("(()=>{__craft.close();__craft.show(true);return 1})()"); shot("bn9_blade")
js("(()=>{__craft.close();__dmh.player.coreInv={};__craft.show(false);document.querySelector('#craft [data-mode=scrap]')&&document.querySelector('#craft [data-mode=scrap]').click();return 1})()"); shot("bn10_empty")
steps.append({"js": "JSON.stringify({errs:__errs.slice(0,4),dmhErr:!!window.__dmhErr})"})
json.dump({"w": 1600, "h": 900, "query": "&map=6&dest=market", "steps": steps}, open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'bench.json'), 'w'))
