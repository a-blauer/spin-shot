# heap.py DIST KEY WARM SECS : the same crowd as crowd.py; who makes the garbage (Chrome's allocation sampler), KB a picture
src = open('/home/claude/spin-shot/tests/review/crowd606.py').read()
i = src.index("        if os.environ.get('PROF'"); j = src.index("        await b.close()")
src = src[:i] + """        c = await pg.context.new_cdp_session(pg); await c.send('HeapProfiler.enable'); await c.send('HeapProfiler.startSampling', {'samplingInterval': 2048, 'includeObjectsCollectedByMajorGC': True, 'includeObjectsCollectedByMinorGC': True}); print('measured', json.dumps(await pg.evaluate("(s)=>__go(s)", SECS)), flush=True); pr = (await c.send('HeapProfiler.stopSampling'))['profile']; own = collections.Counter(); inc = collections.Counter(); n = SECS * 60
        def walk(q, path):
            f = q['callFrame']; k = (f['functionName'] or '(anon)') + ':' + str(f['lineNumber'] + 1); own[k] += q['selfSize']; 
            for z in set(path + [k]): inc[z] += q['selfSize']
            for ch in q.get('children', []): walk(ch, path + [k])
        import sys as _s; _s.setrecursionlimit(20000); walk(pr['head'], []); T_ = sum(own.values()); print('KB a picture %.0f' % (T_ / 1024 / n)); print('OWN', ', '.join('%s %.1f' % (k, v / 1024 / n) for k, v in own.most_common(60))); print('WITH', ', '.join('%s %.1f' % (k, v / 1024 / n) for k, v in inc.most_common(70)))
""" + src[j:]
exec(compile(src, 'heap', 'exec'))
