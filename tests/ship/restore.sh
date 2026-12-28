#!/bin/bash
# restore.sh: everything a new machine needs, from the repository alone (run from its root, after tests/setup.sh). The scripts expect these places.
set -e
R=/home/claude/spin-shot; T=$R/tests
cp $T/ship/hv $T/ship/hotbuild.sh $T/ship/hotship.sh $T/ship/hotdone.sh /home/claude/; chmod +x /home/claude/hv /home/claude/hot*.sh
mkdir -p /home/claude/hotfix /home/claude/pub /home/claude/range_pub /home/claude/out_clay /tmp/ng /tmp/w14 /tmp/w21 /tmp/w24 /tmp/w27 /tmp/w31 /tmp/w32 /tmp/w33 /tmp/w28
ln -sfn /home/claude/dmh-web/node_modules /home/claude/hotfix/node_modules
for d in ch1 ch2 ch3 ch4; do cp -r $T/$d/* /tmp/ng/ 2>/dev/null || true; done; cp $T/ship/final.py /tmp/ng/
cp $T/ch4/things.py $T/ch4/pockets.py /tmp/w14/; cp $T/ch4/enter.py /tmp/w21/; cp $T/behemoth/chk.sh /tmp/w24/; cp $T/town/town.py /tmp/w27/; cp -r $T/heart/* /tmp/w31/; cp -r $T/jaws/* /tmp/w32/; cp -r $T/review/* /tmp/w33/
cp $R/docs/game.js $R/docs/index.html /home/claude/pub/; cp $R/docs/range.html /home/claude/range_pub/index.html
mkdir -p /tmp/w33/live; cp -r /tmp/fldist/* /tmp/w33/live/; cp $R/docs/game.js /tmp/w33/live/game.js; chmod +x /tmp/w33/*.sh; echo restored
# (NOTES 527) reg.sh wants these two in /tmp
sed 's/8767/8768/g' /home/claude/dmh-test/shot_fl.py > /tmp/shot_fl2.py; cp /home/claude/spin-shot/tests/ch2/perr.py /tmp/perr.py
