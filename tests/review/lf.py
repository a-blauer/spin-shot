import json,glob,os,sys
fs=sorted(glob.glob('/tmp/claude-tool-results/*/toolu_*.json'),key=os.path.getmtime)[-2:]
for f in fs:
    try: t=json.load(open(f))[0]['text']
    except Exception as e: print('bad',f,e); continue
    d,_=json.JSONDecoder().raw_decode(t)
    print(os.path.basename(f)[:30],{k:(v if not isinstance(v,(list,dict)) else type(v).__name__+str(len(v))) for k,v in d.items() if k!='version_note'})
    for x in d['files']:
        if x['path'] in ('index.html','game.js'): print('  ',x['path'],x.get('size'),x.get('sha256','')[:16])
