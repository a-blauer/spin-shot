import os, re
def procmem(mark='--use-angle=swiftshader'):
    R = {}
    for d in os.listdir('/proc'):
        if not d.isdigit(): continue
        try: c = open(f'/proc/{d}/cmdline').read().replace('\0', ' ')
        except Exception: continue
        if 'chrome' not in c or '--' not in c: continue
        m = re.search(r'--type=([\w-]+)', c); t = m.group(1) if m else 'browser'
        try: s = open(f'/proc/{d}/status').read()
        except Exception: continue
        q = re.search(r'RssAnon:\s+(\d+)', s); sh = re.search(r'RssShmem:\s+(\d+)', s); r = (int(q.group(1)) if q else 0) + (int(sh.group(1)) if sh else 0); R[t] = R.get(t, 0) + r // 1024
    return {k: v for k, v in R.items() if v > 60}
if __name__ == '__main__': print(procmem())
