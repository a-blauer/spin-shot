#!/bin/bash
# gnb.sh: the map tests of level 29: the first garden as it is at the start, then all of it with every way open
rm -rf /tmp/w33/dist_gn1 /tmp/w33/dist_gn2 /tmp/w33/mt_gn1 /tmp/w33/mt_gn2; cp -r /tmp/w33/dist /tmp/w33/dist_gn1; cp -r /tmp/w33/dist /tmp/w33/dist_gn2
python3 - <<'P'
p='/tmp/w33/dist_gn2/game.js'; s=open(p).read()
i=s.find('this.tn.open && this.players()'); assert i>0; j=s.rfind('run(dt) {',0,i); assert j>0; k=j+len('run(dt) {')
s=s[:k]+' if (!this.__b) { this.__b = 1; for (const K of this.buds) { Object.defineProperty(K, "gone", { get: () => true, set() {} }); K.G.visible = false; } this.open1(false); this.pulled("", false); this.over(false); this.hutGo(false); this.g.narrowDirty = true; } '+s[k:]
open(p,'w').write(s); print('ok', j)
P
bash /tmp/w33/maptests.sh /tmp/w33/dist_gn2 granny /tmp/w33/mt_gn2 ${G2:-plan pockets reach snag slide floats things feet clip perchall loose}
bash /tmp/w33/maptests.sh /tmp/w33/dist_gn1 granny /tmp/w33/mt_gn1 ${G1:-pockets reach snag shootable}
