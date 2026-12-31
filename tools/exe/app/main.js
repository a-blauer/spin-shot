// Gnomes with Guns as a program for Windows (NOTES 604). The game itself is the same as on the page: its files lie in resources/game, and are served to
// the window under gnomes://game/. At every start it asks the page whether there is a newer version and fetches the files that changed (version.json: a
// checksum for every file), so that it is never older than what friends play in their browsers. Without the internet it starts with what it has.
'use strict';
const { app, BrowserWindow, protocol, net, ipcMain, Menu, session, shell, dialog } = require('electron');
const path = require('path'), fs = require('fs'), fsp = fs.promises, crypto = require('crypto'), { Readable } = require('stream');

const PAGE = process.env.GWG_PAGE || 'https://a-blauer.github.io/spin-shot/', NAME = 'Gnomes with Guns', DEV = process.argv.includes('--dev'), WINDOWED = process.argv.includes('--windowed');
app.setName(NAME); if (process.env.GWG_DATA) app.setPath('userData', process.env.GWG_DATA); else app.setPath('userData', path.join(process.env.LOCALAPPDATA || app.getPath('appData'), NAME, 'data'));
if (!app.requestSingleInstanceLock()) app.quit();
const SW = app.commandLine;
SW.appendSwitch('force_high_performance_gpu'); SW.appendSwitch('ignore-gpu-blocklist'); SW.appendSwitch('disable-renderer-backgrounding'); SW.appendSwitch('disable-background-timer-throttling'); SW.appendSwitch('disable-backgrounding-occluded-windows');
SW.appendSwitch('autoplay-policy', 'no-user-gesture-required'); SW.appendSwitch('js-flags', '--max-old-space-size=4096'); SW.appendSwitch('disable-features', 'CalculateNativeWinOcclusion,HardwareMediaKeyHandling');
protocol.registerSchemesAsPrivileged([{ scheme: 'gnomes', privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true, stream: true, codeCache: true } }]);

// ---- the files: those it came with, and those fetched since (one file each, named by its checksum)
const ROOT = process.env.GWG_ROOT || path.join(process.resourcesPath, 'game'), DATA = app.getPath('userData'), BLOBS = path.join(DATA, 'files'), MANI = path.join(DATA, 'version.json');
const readJson = (f) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { return null; } };
const okMani = (m) => m && typeof m.v === 'string' && m.files && m.files['index.html'] && m.files['game.js'];
const base = readJson(path.join(ROOT, 'version.json')) || { v: '', at: 0, files: {} };
let cur = base;
{ const m = readJson(MANI); if (okMani(m) && (m.at || 0) > (base.at || 0) && Object.keys(m.files).every((p) => fileOf(m, p))) cur = m; }
function fileOf(m, p) { const f = Object.prototype.hasOwnProperty.call(m.files, p) ? m.files[p] : null; if (!f) return null; const b = Object.prototype.hasOwnProperty.call(base.files, p) ? base.files[p] : null; if (b && b[0] === f[0]) return path.join(ROOT, ...p.split('/')); const q = path.join(BLOBS, f[0]); return fs.existsSync(q) ? q : null; }

const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.mp3': 'audio/mpeg', '.mp4': 'video/mp4', '.woff2': 'font/woff2', '.wasm': 'application/wasm' };
async function serve(req) {
  let p = ''; try { p = decodeURIComponent(new URL(req.url).pathname).replace(/^\/+/, '') || 'index.html'; } catch (e) { return new Response('', { status: 400 }); }
  const f = fileOf(cur, p); if (!f) return new Response('not here', { status: 404, headers: { 'Content-Type': 'text/plain' } });
  let size; try { size = (await fsp.stat(f)).size; } catch (e) { return new Response('gone', { status: 404 }); }
  const H = { 'Content-Type': MIME[path.extname(p).toLowerCase()] || 'application/octet-stream', 'Accept-Ranges': 'bytes', 'Cache-Control': 'no-cache', 'Access-Control-Allow-Origin': '*' };
  const R = /^bytes=(\d*)-(\d*)$/.exec(req.headers.get('range') || ''); let a = 0, b = size - 1, status = 200;
  if (R && (R[1] || R[2])) { if (R[1]) { a = +R[1]; if (R[2]) b = Math.min(b, +R[2]); } else a = Math.max(0, size - +R[2]); if (a > b || a >= size) return new Response('', { status: 416, headers: { 'Content-Range': `bytes */${size}` } }); status = 206; H['Content-Range'] = `bytes ${a}-${b}/${size}`; }
  H['Content-Length'] = String(b - a + 1); if (req.method === 'HEAD' || !size) return new Response(null, { status, headers: H });
  return new Response(Readable.toWeb(fs.createReadStream(f, { start: a, end: b })), { status, headers: H });
}

// ---- a newer version on the page?
const wait = (ms, what) => new Promise((_, no) => setTimeout(() => no(new Error(what || 'too slow')), ms));
const get = async (url, ms) => { const c = new AbortController(), t = setTimeout(() => c.abort(), ms); try { const r = await net.fetch(url, { signal: c.signal, cache: 'no-store', bypassCustomProtocolHandlers: true }); if (!r.ok) throw new Error('HTTP ' + r.status); return Buffer.from(await r.arrayBuffer()); } finally { clearTimeout(t); } };
const sumOf = (b) => crypto.createHash('md5').update(b).digest('hex');
let skip = false;
async function update(say) {
  let next; try { next = JSON.parse((await get(`${PAGE}version.json?t=${Date.now()}`, 6000)).toString('utf8')); } catch (e) { return 'offline'; }
  if (!okMani(next) || next.v === cur.v) return 'same'; if ((next.at || 0) < (cur.at || 0)) return 'same';
  await fsp.mkdir(BLOBS, { recursive: true });
  const need = Object.entries(next.files).filter(([p, f]) => /^[\w./-]+$/.test(p) && !p.includes('..') && Array.isArray(f) && /^[0-9a-f]{32}$/.test(f[0]) && !fileOf(next, p)), all = need.reduce((t, [, f]) => t + (+f[1] || 0), 0); let got = 0, bad = null;
  const one = async ([p, f]) => { for (let k = 0; ; k++) { try { const b = await get(`${PAGE}${p}?v=${f[0]}${k ? '&r=' + k : ''}`, 180000); if (sumOf(b) !== f[0]) throw new Error('not the same file: ' + p); const q = path.join(BLOBS, f[0]); await fsp.writeFile(q + '.part', b); await fsp.rename(q + '.part', q); got += +f[1] || 0; say(all ? got / all : 1, all); return; } catch (e) { if (k >= 2) throw e; await new Promise((r) => setTimeout(r, 900 * (k + 1))); } } };
  say(0, all); const Q = need.slice(); await Promise.all(Array.from({ length: 4 }, async () => { while (Q.length && !bad) { try { await one(Q.shift()); } catch (e) { bad = e; } } })); if (bad) return 'failed';
  await fsp.writeFile(MANI + '.part', JSON.stringify(next)); await fsp.rename(MANI + '.part', MANI); if (!skip) cur = next; return 'new';
}
async function sweep() { try { const keep = new Set(Object.values(cur.files).map((f) => f[0])); const m = readJson(MANI); if (okMani(m)) for (const f of Object.values(m.files)) keep.add(f[0]); for (const n of await fsp.readdir(BLOBS)) if (!keep.has(n)) await fsp.unlink(path.join(BLOBS, n)).catch(() => 0); } catch (e) { /* nothing fetched yet */ } }

// ---- windows
let win = null, splash = null, started = false, leaving = false;
const icon = path.join(__dirname, 'icon.png');
function openSplash() {
  splash = new BrowserWindow({ width: 640, height: 360, frame: false, resizable: false, show: false, center: true, backgroundColor: '#24160c', icon, title: NAME, webPreferences: { preload: path.join(__dirname, 'splash_preload.js'), contextIsolation: true, sandbox: true } });
  splash.loadURL('gnomes://game/__splash'); splash.once('ready-to-show', () => splash && splash.show()); splash.on('closed', () => { splash = null; if (!started) app.quit(); });
}
const tell = (t, k) => { if (splash && !splash.isDestroyed()) splash.webContents.send('say', t, k); };
const STATE = path.join(DATA, 'window.json');
function openGame() {
  if (started) return; started = true; const S = readJson(STATE) || {}, full = !WINDOWED && S.full !== false;
  win = new BrowserWindow({ width: S.w || 1600, height: S.h || 900, minWidth: 960, minHeight: 540, show: false, fullscreen: full, backgroundColor: '#1a1208', icon, title: NAME, autoHideMenuBar: true, webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, sandbox: true, nodeIntegration: false, backgroundThrottling: false, spellcheck: false } });
  const W = win.webContents; W.loadURL('gnomes://game/index.html' + (process.env.GWG_QUERY || '')); if (DEV) W.openDevTools({ mode: 'detach' });
  const show = () => { if (win && !win.isVisible()) { win.show(); win.focus(); } if (splash) { const s = splash; splash = null; s.removeAllListeners('closed'); s.destroy(); } }; win.once('ready-to-show', show); setTimeout(show, 12000);
  const state = () => { if (win && !win.isDestroyed()) W.send('full', win.isFullScreen()); }; win.on('enter-full-screen', state); win.on('leave-full-screen', state); W.on('did-finish-load', state);
  W.on('before-input-event', (e, i) => { if (i.type !== 'keyDown') return; if (i.key === 'F11' || (i.key === 'Enter' && i.alt)) { e.preventDefault(); win.setFullScreen(!win.isFullScreen()); } else if (DEV && i.key === 'F12') W.toggleDevTools(); });
  W.setWindowOpenHandler(({ url }) => { if (/^https:\/\//.test(url)) shell.openExternal(url); return { action: 'deny' }; }); W.on('will-navigate', (e, url) => { if (!url.startsWith('gnomes://game/')) e.preventDefault(); });
  // the game asks before a tab is closed in the middle of a level; here that question is ours (a window can't be closed at all otherwise)
  W.on('will-prevent-unload', (e) => { if (leaving) { e.preventDefault(); return; } const k = dialog.showMessageBoxSync(win, { type: 'question', title: NAME, message: 'Quit the game?', buttons: ['Quit', 'Keep playing'], defaultId: 1, cancelId: 1 }); if (k === 0) { leaving = true; e.preventDefault(); } });
  W.on('render-process-gone', (e, d) => { if (d.reason === 'clean-exit' || !win) return; const k = dialog.showMessageBoxSync(win, { type: 'error', title: NAME, message: 'The game stopped working.', detail: `Your progress is saved. (${d.reason})`, buttons: ['Start again', 'Quit'] }); if (k === 0) W.reload(); else app.quit(); });
  win.on('close', () => { try { const b = win.getNormalBounds(); fs.writeFileSync(STATE, JSON.stringify({ full: win.isFullScreen(), w: b.width, h: b.height })); } catch (e) { /* no matter */ } }); win.on('closed', () => { win = null; app.quit(); });
}

ipcMain.handle('web', async (e, url, o) => {   // the leaderboard only
  if (!/^https:\/\/([\w-]+\.googleapis\.com|gnomes-with-guns-default-rtdb\.firebaseio\.com)\//.test(String(url))) return null; const h = {}; for (const [k, v] of Object.entries((o && o.headers) || {})) h[String(k)] = String(v);
  try { const r = await Promise.race([net.fetch(url, { method: (o && o.method) || 'GET', headers: h, body: o && o.body !== undefined ? String(o.body) : undefined, bypassCustomProtocolHandlers: true }), wait(15000)]); return { ok: r.ok, status: r.status, text: await r.text() }; } catch (x) { return null; }
});
ipcMain.on('full', (e, on) => { if (win) win.setFullScreen(!!on); }); ipcMain.on('quit', () => { leaving = true; app.quit(); }); ipcMain.on('skip', () => { skip = true; openGame(); });

app.on('second-instance', () => { const w = win || splash; if (w) { if (w.isMinimized()) w.restore(); w.focus(); } });
app.on('before-quit', () => { try { session.defaultSession.flushStorageData(); } catch (e) { /* gone already */ } }); app.on('window-all-closed', () => app.quit());
app.whenReady().then(async () => {
  Menu.setApplicationMenu(null);
  const splashHtml = fs.readFileSync(path.join(__dirname, 'splash.html'), 'utf8');
  protocol.handle('gnomes', (req) => (new URL(req.url).pathname === '/__splash' ? new Response(splashHtml, { headers: { 'Content-Type': 'text/html; charset=utf-8' } }) : serve(req)));
  const OK = new Set(['pointerLock', 'fullscreen', 'keyboardLock', 'clipboard-sanitized-write', 'clipboard-read', 'media']); session.defaultSession.setPermissionRequestHandler((w, p, cb) => cb(OK.has(p) && p !== 'media')); session.defaultSession.setPermissionCheckHandler((w, p) => OK.has(p));
  if (!okMani(cur)) { dialog.showErrorBox(NAME, 'Some of the game’s files are missing. Download the game again.'); app.quit(); return; }
  openSplash(); let r = 'same'; try { r = await update((k, all) => tell(`Updating the game: ${Math.round(k * 100)}% of ${(all / 1048576).toFixed(all < 1e7 ? 1 : 0)} MB`, k)); } catch (e) { r = 'failed'; }
  if (DEV || process.env.GWG_LOG) console.log('update', r, cur.v); tell(r === 'offline' ? 'No connection. Starting the version you have' : r === 'failed' ? 'The update didn’t work. Starting the version you have' : 'Starting', 1);
  openGame(); setTimeout(sweep, 20000); setInterval(() => { try { session.defaultSession.flushStorageData(); } catch (e) { /* closing */ } }, 10000);   // a save is on the disk ten seconds later at the latest
});
