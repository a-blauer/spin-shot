# lf.py : from the two newest saved list_files answers: version, number of files, and which of the files that changed they hold
import json, glob, os, re, hashlib, sys
F = sorted(glob.glob('/tmp/claude-tool-results/*/toolu_*.json'), key=os.path.getmtime)[-2:]
for f in F:
    d = json.load(open(f)); t = d[0]['text'] if isinstance(d, list) else d['text']; i = t.index('{'); o = json.loads(t[i:t.rindex('}') + 1]); L = {q['path']: q for q in o['files']}
    v = {k: o[k] for k in o if k not in ('files', 'version_note')}; ch = []; new = []
    for p in sys.argv[1:]:
        if p in L:
            h = hashlib.sha256(open('/home/claude/pub/' + p, 'rb').read()).hexdigest(); ch.append(p) if h != L[p].get('sha256') else None
        else: new.append(p)
    print(os.path.basename(f)[:24], json.dumps(v)[:300], len(L), 'files; changed here:', len(ch), 'not there:', len(new)); print('   not there e.g.', new[:3])
