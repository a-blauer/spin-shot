# Playtest driver: a fresh save played level by level by the bot (bot.js), with a sensible player's spending between levels.
# usage: python3 drive.py <out.jsonl> <maxLevel> [cls] [port] [maxMinutesPerAttempt] [maxAttemptsPerLevel]
import asyncio, sys, json, os, http.server, threading, functools, time
from playwright.async_api import async_playwright

DIST = '/tmp/fldist'
OUTF = sys.argv[1]; MAXLV = int(sys.argv[2]); CLS = sys.argv[3] if len(sys.argv) > 3 else 'gunner'
PORT = int(sys.argv[4]) if len(sys.argv) > 4 else 8790
MAXMIN = float(sys.argv[5]) if len(sys.argv) > 5 else 20
MAXATT = int(sys.argv[6]) if len(sys.argv) > 6 else 4
SHOTS = '/home/claude/dmh-test/out/bot'
os.makedirs(SHOTS, exist_ok=True)
BOT = open('/home/claude/dmh-test/bot/bot.js').read()

class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass

def log(rec):
    with open(OUTF, 'a') as f: f.write(json.dumps(rec) + '\n')
    print(json.dumps(rec)[:900], flush=True)

# the village between levels: claim what is waiting, fit mods, spend spores the way the game's own advice does, learn with class points
META = r"""(() => { const M = __Meta, out = { bought: [], fit: [], learned: [], hyb: [], claims: 0 };
  M.setCreated && M.setCreated();
  for (let k = 0; k < 12; k++) { const L = M.claimAll(); if (!L.length) break; out.claims += L.length; }
  const cls = M.cls(); const LO = M.loadout(cls);
  // a rescue: the first prize on offer the run can hold
  const po = M.prizeOptions().filter((p) => M.prizeOk(p, M.difficulty())); if (po.length && !M.prizePick()) M.setPrizePick(po[0].kind + ':' + po[0].id);
  const MODS = __mods.MODS;
  const fitAll = () => { for (const g of LO) { for (const m of MODS) { if (!M.modLevel(m.id) || m.body || m.key || m.spell) continue; if (M.modsOn(g).includes(m.id)) continue; if (M.modsOn(g).length >= M.modRoom(g)) break; if (M.toggleMod(g, m.id)) out.fit.push(g + ':' + m.id); } }
    for (const m of MODS) { if (!M.modLevel(m.id)) continue; if (m.body && !M.bodyModsOn(cls).includes(m.id)) { if (M.toggleBodyMod(cls, m.id)) out.fit.push('body:' + m.id); }
      if (m.spell && m.cls === cls && !M.spellModsOn(cls).includes(m.id)) { if (M.toggleSpellMod(cls, m.id)) out.fit.push('spell:' + m.id); }
      if (m.key) for (const g of LO) if (!M.keyOn(g)) M.setKey(g, m.id); } };
  fitAll();
  // hybrids: two mods at top rank on the same gun
  for (const g of LO) { const on = M.modsOn(g); for (let i = 0; i < on.length; i++) for (let j = i + 1; j < on.length; j++) if (M.modLevel(on[i]) >= __mods.MOD_MAX && M.modLevel(on[j]) >= __mods.MOD_MAX && M.canHybrid(g) && M.makeHybrid(g, on[i], on[j])) { out.hyb.push(g + ':' + on[i] + '+' + on[j]); } }
  fitAll();
  // spend: what the game suggests, best first, while it can
  for (let k = 0; k < 200; k++) { const P = M.payoffs(cls); const c = P.can[0]; if (!c) break; let ok = false;
    const ev = /^Evolve the (.*)$/.exec(c.t); if (ev) ok = M.evolveGun(ev[1]);
    else if (/hybrid to level/.test(c.t)) { for (const g of LO) M.hybridsOf(g).forEach((H, i) => { if (!ok && M.levelHybrid(g, i)) ok = true; }); }
    else { const nm = /^(.*) to rank (\d+)$/.exec(c.t); const m = nm && MODS.find((q) => q.name === nm[1] && M.modLevel(q.id) === +nm[2] - 1); if (m) ok = M.upgradeMod(m.id); }
    if (!ok) break; out.bought.push(c.t + ' (' + c.c + ')'); }
  // class points: abilities' variants first, then talents, then the old training list
  const V = __meta.VARIANTS && __meta.VARIANTS[cls]; let guard = 0;
  while (guard++ < 40 && M.cp(cls) > 0) { let did = false;
    if (V) { const all = []; for (const sl of V) if (sl.vars && sl.vars[0]) all.push(sl.vars[0].id); for (const sl of V) for (const f of (sl.alts || [])) all.push(f.id); for (const sl of V) for (const f of (sl.vars || []).slice(1)) all.push(f.id); for (const id of all) { if (!M.varOwned(cls, id) && M.learnVar(cls, id)) { out.learned.push('var:' + id); did = true; break; } } }
    if (!did) break; }
  out.spores = M.spores(); return JSON.stringify(out); })()"""

SNAP = r"""(() => { const M = __Meta, cls = M.cls(), LO = M.loadout(cls); const ri = M.rankInfo ? M.rankInfo() : {};
  return { spores: M.spores(), xp: M.xp(), rank: ri.rank, rankName: ri.name, cls, clsLv: M.clsLevel(cls), clsXp: +(M.clsRounds(cls)).toFixed(2), cp: M.cp(cls),
    lvCleared: M.levelsCleared(), mods: Object.keys(__mods.MODS.reduce((o, m) => (M.modLevel(m.id) ? (o[m.id + ':' + M.modLevel(m.id)] = 1, o) : o), {})),
    guns: LO.map((g) => g + ' L' + M.gunLevel(g) + ' slots' + M.gunSlots(g) + ' [' + M.modsOn(g).join(',') + ']'), owned: M.ownedGuns().length,
    heap: performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1e6) : -1, glMem: (() => { try { const r = __renderer && __renderer.info && __renderer.info.memory; return r ? r.geometries + '/' + r.textures : ''; } catch (e) { return ''; } })(), classes: ['mage','gunslinger','brawler','engineer','sniper','bomber'].filter((c) => M.classOpen(c)), town: JSON.stringify((M.prizeOptions ? M.prizeOptions().map(p=>p.id) : [])) }; })()"""

DMGREP = r"""(() => { const P = __dmh.player, g = __dmh; let R = []; try { R = P.damageReport().slice(0, 6).map((r) => r.pct + '% ' + r.who + ' ' + r.total + '/' + r.hits + 'h max' + r.max); } catch (e) {} const last = (P.dmgRecent || []).filter((d) => (g.deathTime || g.time) - d.t < 8).slice(-8).map((d) => Math.round(d.dmg) + ' ' + d.who); return { R, last, beat: g.descent && g.descent.beats ? [g.descent.beats.kind, g.descent.beats.phase, g.descent.beats.done, g.descent.beats.ok] : null }; })()"""

START = r"""((n, cls) => { const M = __Meta; window.__dmhHold = true; if (M.classOpen(cls)) M.setCls(cls); M.setLevelPick(n); __beginRun(); const g = __dmh; g.render = () => {}; return JSON.stringify({ pick: M.levelPick(), phase: g.phase, cls: g.player.cls && g.player.cls.id }); })"""

CHUNK = r"""((frames) => { const g = __dmh, P = g.player, D = g.descent, B = __bot; const k0 = P.kills, h0 = P.health;
  const ms = __sim(frames, B.input);
  const L = D && D.level; const boss = g.enemies.find((E) => E.isBoss && !E.dead);
  return { ms: Math.round(ms), t: +(g.time).toFixed(1), phase: g.phase, dead: !!P.dead, over: g.phase === 'GameOver', cleared: !!(D && D.cleared), victory: !!g.victory,
    hp: Math.round(P.health), maxHp: Math.round(P.maxHealth), kills: P.kills, alive: g.enemies.filter((E) => !E.dead).length, spawned: g.spawned, toSpawn: g.toSpawn, depth: D && D.depth, stage: D && D.stage,
    boss: boss ? { name: boss.displayName ? boss.displayName() : boss.name, hp: Math.round(boss.health), max: Math.round(boss.maxHealth) } : null, sporesRun: P.sporesRun || 0, dmg: Math.round(P.dmgAll || 0),
    lvl: L ? { n: L.n, name: L.name, power: L.power, boss: !!L.boss, beh: !!L.behemoth, last: !!L.last } : null,
    weap: P.weapons.map((S) => (S.def >= 0 ? __DATA.weapons[S.def].name + ' ' + S.ammo + '/' + S.reserve : '-')).join(' | '), st: B.st }; })"""

async def main():
    h = functools.partial(Q, directory=DIST)
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', PORT), h)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required', '--disable-background-timer-throttling', '--disable-renderer-backgrounding'])
        pg = await b.new_page(viewport={'width': 960, 'height': 540})
        errs = []
        pg.on('pageerror', lambda e: errs.append(f'{e} {(e.stack or "")[:400]}'))
        await pg.goto(f'http://127.0.0.1:{PORT}/index.html?test')
        await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__mods && window.__Meta', timeout=240000)
        await pg.evaluate('(() => { __metaOff(); __Meta.setCreated && __Meta.setCreated(); })()')
        await pg.add_script_tag(content=BOT)
        BEH = set(await pg.evaluate('(() => { const out = []; for (let n = 1; n <= 30; n++) { __Meta.setLevelPick && 0; } return [6, 12, 18, 23]; })()'))
        if os.environ.get('ASSIST'): await pg.evaluate(f"window.__botDmgK = {float(os.environ['ASSIST'])}")
        lv = 1; attempt = 0; T0 = time.time(); grinding = False; fails = 0; target = 1
        if os.environ.get('RESUME'):
            recs = [json.loads(l) for l in open(os.environ['RESUME']) if '"save"' in l]
            last = recs[-1]; print('import:', await pg.evaluate('(s) => __Meta.importSave(s)', last['save'])); lv = int(os.environ.get('RESUME_LV', last['lv']))
            await pg.reload(); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__mods && window.__Meta', timeout=240000)
            await pg.evaluate('(() => { __metaOff(); })()'); await pg.add_script_tag(content=BOT)
            if os.environ.get('ASSIST'): await pg.evaluate(f"window.__botDmgK = {float(os.environ['ASSIST'])}")
            print('resumed at', lv, await pg.evaluate('__Meta.levelsCleared()'), flush=True)
        while lv <= MAXLV:
            # home, the village, a fresh game
            await pg.evaluate('(() => { const g = __dmh; if (g.metaRun || g.round > 0 || g.phase === "GameOver") { window.__oldG = g; __village.goVillage(); } else window.__oldG = null; })()')
            await pg.wait_for_function('(!window.__oldG || window.__dmh !== window.__oldG) && window.__dmh.built', timeout=240000)
            meta = json.loads(await pg.evaluate(META))
            before = await pg.evaluate(SNAP)
            st = json.loads(await pg.evaluate(START + f'({lv}, "{CLS}")'))
            await pg.add_script_tag(content=open('/home/claude/dmh-test/bot/bot.js').read()); await pg.evaluate('__bot.reset()')
            attempt += 0 if grinding else 1
            res = None; boss_t0 = None; boss_name = None; boss_time = None; last = None; samples = []; cleared_at = None; shot_n = 0
            gt0 = await pg.evaluate('__dmh.time')
            while True:
                r = await pg.evaluate(CHUNK + '(600)')
                last = r; samples.append({k: r[k] for k in ('t', 'hp', 'kills', 'alive', 'spawned', 'toSpawn', 'depth', 'sporesRun')})
                if r['boss'] and boss_t0 is None: boss_t0 = r['t']; boss_name = r['boss']['name']; boss_max = r['boss']['max']
                if boss_t0 is not None and not r['boss'] and boss_time is None: boss_time = round(r['t'] - boss_t0, 1)
                el = r['t'] - gt0
                if shot_n < 2 and el > (90 if shot_n == 0 else 300):
                    await pg.evaluate('(() => { const g = __dmh; delete g.render; const c = document.getElementById("claim"); if (c) c.style.display = "none"; })()'); await pg.wait_for_timeout(400)
                    await pg.screenshot(path=f'{SHOTS}/{CLS}_L{lv}_a{attempt}_{shot_n}.png'); shot_n += 1
                    await pg.evaluate('(() => { __dmh.render = () => {}; })()')
                if r['over'] or r['dead'] and r['phase'] == 'GameOver': res = 'died'; break
                if r['cleared'] and cleared_at is None: cleared_at = r['t']
                if cleared_at is not None and r['t'] - cleared_at > 4:
                    await pg.evaluate('(() => { const D = __dmh.descent; if (!D.done) D.next(); })()'); res = 'cleared'; break
                if r['victory']: res = 'cleared'; break
                if el > MAXMIN * 60: res = 'timeout'; break
            dmgrep = await pg.evaluate(DMGREP)
            after = await pg.evaluate(SNAP)
            rec = {'lv': lv, 'grind': grinding, 'attempt': attempt, 'res': res, 'gameSec': round(last['t'] - gt0), 'wallSec': round(time.time() - T0), 'lvl': last['lvl'], 'kills': last['kills'],
                   'dmgDealt': last['dmg'], 'sporesRun': last['sporesRun'], 'bot': last['st'], 'boss': boss_name, 'dmgrep': dmgrep, 'bossMax': boss_max if boss_name else None, 'bossSec': boss_time,
                   'hpEnd': last['hp'], 'maxHp': last['maxHp'], 'weap': last['weap'], 'before': before, 'after': after, 'meta': meta, 'curve': samples[::3], 'errs': errs[-3:]}
            try: rec['save'] = await pg.evaluate('__Meta.exportSave()')
            except Exception as e: rec['save'] = None
            log(rec); errs.clear()
            if grinding:
                grinding = False; lv = target; continue
            if res == 'cleared': lv += 1; attempt = 0; fails = 0
            elif os.environ.get('SKIP_AFTER') and attempt >= int(os.environ['SKIP_AFTER']) and not grinding:
                await pg.evaluate(f'__Meta.clearLevel({lv})'); log({'skip': lv, 'name': last['lvl']['name'] if last['lvl'] else ''}); lv += 1; attempt = 0; fails = 0
            elif last['lvl'] and last['lvl'].get('beh') and attempt >= 3:
                await pg.evaluate(f'__Meta.clearLevel({lv})'); log({'behemothSkip': lv, 'name': last['lvl']['name']}); lv += 1; attempt = 0; fails = 0
            elif last['lvl'] and last['lvl'].get('beh'):
                pass
            else:
                fails += 1
                if attempt >= MAXATT: log({'lv': lv, 'gaveUp': True}); break
                if fails >= 2 and lv > 1:
                    grinding = True; target = lv; lv = lv - 1; fails = 0
                    if lv in BEH: lv -= 1
                    log({'grind': lv, 'for': target})
        await b.close()
    srv.shutdown()

asyncio.run(main())
