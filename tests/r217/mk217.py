import json
js = open('/tmp/js217.txt').read()
tab = "(()=>{const b=document.querySelector('#mb [data-gun=\"@spells\"]'); if(!b) return 'no spells tab'; b.click(); return 1})()"
prep = "(()=>{const M=__meta.Meta; M.setCls('mage'); __dmh.player.setClass('mage'); for(const id of M.spellModsOn('mage')) M.toggleSpellMod('mage',id); for(const id of ['fb_size','fb_pow','st_bounce']) M.toggleSpellMod('mage',id); __modBench.show(); return 1})()"
json.dump({"w":1280,"h":860,"query":"","steps":[{"wait":500},{"js":"__dmh.descent.setLevel(2); __dmh.descent.enter(1); 1"},{"wait":3000},{"js":js},{"js":prep},{"wait":600},{"js":tab},{"wait":700},{"shot":"s217_spells"},{"js":"(()=>{const m=document.querySelector('#mb .main'); if(m) m.scrollTop=430; return 1})()"},{"wait":400},{"shot":"s217_spells2"}]},open('r217/spellmods.json','w'))
