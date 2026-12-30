#!/bin/bash
# bwb.sh: the map tests of level 28 under the stands, then in the ring and at the top (all gates open, the troll out of the way)
rm -rf /tmp/w33/dist_bw1 /tmp/w33/dist_bw2 /tmp/w33/mt_bw1 /tmp/w33/mt_bw2; cp -r /tmp/w33/dist /tmp/w33/dist_bw1; cp -r /tmp/w33/dist /tmp/w33/dist_bw2
python3 - <<'P'
p='/tmp/w33/dist_bw2/game.js'; s=open(p).read()
i=s.find('rnd(1450, 2250)'); 
if i<0:
    import re
    m=re.search(r'1450, 2250\)',s); i=m.start()
j=s.rfind('run(dt) {',0,i); assert j>0; k=j+len('run(dt) {')
s=s[:k]+' if (!this.__b) { this.__b = 1; for (const K of this.buds) { Object.defineProperty(K, "gone", { get: () => true, set() {} }); K.G.visible = false; } this.open1(false); this.inR = true; this.free(); this.fr_.t = 99; this.burst_(false); this.lift = 1; if (this.shutO) { this.shutO(); this.shutO = null; } this.tiny.vis = false; this.tiny.p.copy(this.w(0, 60000)); this.tiny.T.shut = true; this.k = 1; const p_ = this.w(0, -1500, 91); this.g.player.pos.copy(p_); this.g.player.vel.set(0, 0, 0); this.g.narrowDirty = true; } '+s[k:]
open(p,'w').write(s); print('ok', j)
P
bash /tmp/w33/maptests.sh /tmp/w33/dist_bw1 bowl /tmp/w33/mt_bw1 floats pockets things reach snag clip
bash /tmp/w33/maptests.sh /tmp/w33/dist_bw2 bowl /tmp/w33/mt_bw2 plan pockets reach snag slide clip feet perchall loose shootable
