# gpuproc.py DIST KEY WARM SECS : processor time of Chrome's graphics process for the crowd (the drawing itself stubbed: what is left is taking in messages and data), ms a picture
src = open('/home/claude/spin-shot/tests/review/crowd606.py').read()
i = src.index("        if os.environ.get('PROF'"); j = src.index("        await b.close()")
src = src[:i] + """
        import subprocess, time
        def cpu():
            out = subprocess.run(['ps', '-eo', 'pid,args'], capture_output=True, text=True).stdout; t = 0
            for l in out.split('\\n'):
                if '--type=gpu-process' in l and 'python' not in l:
                    f = open('/proc/%s/stat' % l.split()[0]).read().rsplit(')', 1)[1].split(); t += int(f[11]) + int(f[12])
            return t * 10
        await pg.evaluate("()=>{const gl=__dmh.renderer.getContext();window.__fin=()=>{const px=new Uint8Array(4);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);};__fin();}")
        a = cpu(); t0 = time.time(); r = await pg.evaluate("(s)=>{const r=__go(s);__fin();return r;}", SECS); b_ = cpu(); print('measured', json.dumps(r)); print('graphics process: %.2f ms of processor a picture' % ((b_ - a) / (SECS * 60)))
""" + src[j:]
exec(compile(src, 'gp', 'exec'))
