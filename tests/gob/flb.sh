#!/bin/bash
# flb.sh: the map tests of level 27 on its first hill, then on the two behind (the bridge down, he stands on the second)
rm -rf /tmp/w33/dist_fl1 /tmp/w33/dist_fl2 /tmp/w33/mt_fling /tmp/w33/mt_fling2; cp -r /tmp/w33/dist /tmp/w33/dist_fl1; cp -r /tmp/w33/dist /tmp/w33/dist_fl2
python3 - <<'P'
import re
p='/tmp/w33/dist_fl2/game.js'; s=open(p).read()
i=s.find('=== 1 && this.players().some((p'); assert i>0; j=s.rfind('run(dt) {',0,i); assert j>0; k=j+len('run(dt) {')
s=s[:k]+' if (!this.__b) { this.__b = 1; for (const K of this.buds) Object.defineProperty(K, "gone", { get: () => true, set() {} }); this.open1(false); this.over(false); this.ogreGo(false); const p_ = this.w(0, 300, 91); this.g.player.pos.copy(p_); this.g.player.vel.set(0, 0, 0); this.g.narrowDirty = true; } '+s[k:]
open(p,'w').write(s); print('ok', j)
P
bash /tmp/w33/maptests.sh /tmp/w33/dist_fl1 fling /tmp/w33/mt_fling floats pockets things
bash /tmp/w33/maptests.sh /tmp/w33/dist_fl2 fling /tmp/w33/mt_fling2 plan pockets reach snag slide clip feet perchall loose
