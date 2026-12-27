# (NOTES 517) both hands busy, and then a grenade, a spell or a quick blow: steps for stills (tt.py OUT kingsroad STEPS.json): both_busy.py mage|gunner|brawler|slinger|rest -> STEPS (/tmp/w29/hands3.json)
# there must never be a third arm on any of them
import json,sys
PRE="""~NOE();const M=__meta.Meta;M.setUnlockAll(true);M.clsLevel=()=>10;g.hud.floater=()=>{};window.CLS=(c)=>{M.setCls(c);P.setClass(c);P.clsGiven&&0;S(20);return [c,P.spells.slots.slice()]};window.CD0=()=>{for(const q in P.spells.cd||{})P.spells.cd[q]=0;P.abilityCd=0;P.nadeCd=0;for(let i=0;i<P.grenades.length;i++)P.grenades[i]=3;P.qCd=0;P.meleeCd=0;};window.WI=(n)=>__DATA.weapons.findIndex(w=>w.name===n);S(20);return 1"""
S=[PRE]; N=[]
def pics(ts):
    for t in ts: S.append('~S(%d)'%t); S.append('g.render()'); N.append(1)
def cls(c,ult):
    S.append("~return CLS('%s')"%c); S.append("~CD0();const ok=P.spells.cast(%d);S(50);return ['ult',ok,!!g.vm.wild,!!g.vm.offG]"%ult); S.append('g.render()')
def do(js,ts=(5,5,8,16)):
    S.append('~CD0();'+js+";return [%s,!!g.vm.wild,!!g.vm.offG,g.vm.cK]"%json.dumps(js[:40])); pics(ts); S.append('~S(40)')
S[0]=S[0].replace("S(20);return 1","for(const n of ['Lawman AR','Back-Alley']){const d=WI(n);P.giveWeapon(d);S(40);}return [P.weapons.map(w=>w&&w.def),P.offIdx&&P.offIdx()]")
w=sys.argv[1]; T=(3,4,6,10,14)
if w=='mage': cls('mage',3); do('P.throwGrenade()',T); do('P.useMelee?P.useMelee():P.castMelee&&P.castMelee()',T); do('P.spells.cast(0)',T); do('P.quickMelee()',T)
if w=='gunner': cls('gunner',3); do('P.throwGrenade()',T); do('P.spells.cast(1)',T); do('P.quickMelee()',T)
if w=='brawler': cls('brawler',3); do('P.throwGrenade()',T); do('P.spells.cast(0)',T)
if w=='slinger': cls('gunslinger',0); do('P.throwGrenade()',T); do('P.useAbility()',T)
json.dump(S,open('/tmp/w29/hands3.json','w'))
if w=='rest':
    S.append("~const d=WI('Lawman AR');P.giveWeapon(d);S(40);P.slot.ammo=3;P.slot.reserve=90;P.startReload();S(26);return ['reloading',P.reloading]"); S.append('g.render()'); do('P.throwGrenade()',T)
    S.append("~const d=WI('Tin Star');P.giveWeapon(d);S(60);return 'pistol'"); S.append('g.render()'); do('P.throwGrenade()',T)
    json.dump(S,open('/tmp/w29/hands3.json','w'))
