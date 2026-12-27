#!/bin/bash
# ships what is built in /home/claude/hotfix: hotship.sh "subject" [public files...]
set -e
SUBJ="$1"; shift
cd /home/claude/hotfix
python3 - <<'P'
s=open('dist/index.html').read(); import re
m=re.search(r'<script[^>]*src="game\.js[^"]*"[^>]*>',s); t=s[:m.start()]+'<script>window.POLYSHOT_RANGE = 1;</script>'+s[m.start():]
import os; os.makedirs('/home/claude/range_pub',exist_ok=True); open('/home/claude/range_pub/index.html','w').write(t)
P
mkdir -p /home/claude/pub; cp dist/game.js dist/index.html /home/claude/pub/
cd /home/claude/spin-shot; N0=$(git stash list | wc -l); if [ -n "$(git status --porcelain)" ]; then git stash -q -u; fi; git pull -q --rebase; if [ "$(git stash list | wc -l)" -gt "$N0" ]; then git stash pop -q; fi
rm -rf src; cp -r /home/claude/hotfix/src src; cp /home/claude/hotfix/dist/game.js docs/game.js; cp /home/claude/hotfix/dist/index.html docs/index.html; cp /home/claude/range_pub/index.html docs/range.html; cp /home/claude/hotfix/index.html index.html; cp /home/claude/dmh-test/NOTES.md NOTES.md
for f in "$@"; do mkdir -p "$(dirname public/$f)" "$(dirname docs/$f)" "$(dirname /home/claude/pub/$f)"; cp "/home/claude/hotfix/public/$f" "public/$f"; cp "/home/claude/hotfix/public/$f" "docs/$f"; cp "/home/claude/hotfix/public/$f" "/home/claude/pub/$f"; done
V=$(md5sum docs/game.js | cut -c1-10); sed -i -E "s/src=\"game\.js(\?v=[0-9a-f]*)?\"/src=\"game.js?v=$V\"/" docs/index.html docs/range.html
git add -A; git commit -q -m "$SUBJ" -m "Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01ELvDj7os4NRW3mmhV45Fdg"; git push -q; git log --oneline | head -1; git show --stat HEAD | tail -25
