#!/bin/bash
# hotbuild.sh file... : the live source plus these source files, built in /home/claude/hotfix, and put in /tmp/fldist for the last checks (the working build waits in /tmp/fldist_wip)
set -e
cd /home/claude/hotfix && rm -rf src public dist index.html && git -C /home/claude/spin-shot archive HEAD src public index.html build.sh package.json | tar -xf -
for f in "$@"; do case "$f" in public/*) mkdir -p "$(dirname /home/claude/hotfix/$f)"; cp "/home/claude/dmh-web/$f" "/home/claude/hotfix/$f";; index.html) cp /home/claude/dmh-web/index.html /home/claude/hotfix/;; *) if [ -f "/home/claude/hotover/$f" ]; then cp "/home/claude/hotover/$f" /home/claude/hotfix/src/; else cp "/home/claude/dmh-web/src/$f" /home/claude/hotfix/src/; fi;; esac; done
./build.sh 2>&1 | grep -A8 ERROR || true; ls -la dist/game.js | cut -c20-
if [ ! -d /tmp/fldist_wip ]; then mv /tmp/fldist /tmp/fldist_wip; else rm -rf /tmp/fldist; fi; cp -r dist /tmp/fldist
cd /home/claude/dmh-test; N=30 timeout 280 bash reg.sh 2>&1 | grep "js>\|PAGE\|pageerr\|Error" || true
timeout 280 python3 /tmp/ng/lv.py /tmp/fldist all 2>&1 | grep "^levels\|rror\|\[p" || true
