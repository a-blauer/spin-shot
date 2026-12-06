// (NOTES 353, 354) The Last Stand's leaderboard: everyone who has played the last level, wherever they played it (the
// GitHub page or the artifact), with the longest they lasted. It lives in the game's own Firebase Realtime Database
// (project gnomes-with-guns), spoken to over its REST API, no Firebase library. Players do not sign in: the first time a
// browser sends a time it gets an anonymous Firebase id, kept in localStorage ('dmh-fb'), and the database rules let each
// id write only its own entry, laststand/<id> = { t (seconds), name (the in-game name), cls, power, at }, and only raise
// its time. Anyone can read the board. The key below only names the project; it is meant to be in a web page.
const FB_KEY = 'AIzaSyCFMixrde8PLaxyHJ6tHZ_B2TjDwVn_Ftk', FB_DB = 'https://gnomes-with-guns-default-rtdb.firebaseio.com';
const LS_KEY = 'dmh-fb';
let top = null, topAt = 0, idTok = null, idExp = 0, myId = null;
try { const s = JSON.parse(localStorage.getItem(LS_KEY) || 'null'); if (s && s.uid) myId = s.uid; } catch (e) { /* private mode */ }
const clean = (s) => String(s || '').replace(/[^\w .\-']/g, '').slice(0, 16).trim() || 'Player';
const okNet = () => typeof fetch === 'function';

// a fresh id token for this browser's anonymous player (signing up the first time)
async function token() {
  if (idTok && Date.now() < idExp - 60000) return idTok;
  let s = null; try { s = JSON.parse(localStorage.getItem(LS_KEY) || 'null'); } catch (e) { s = null; }
  let r;
  if (s && s.refresh) {
    r = await fetch(`https://securetoken.googleapis.com/v1/token?key=${FB_KEY}`, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: `grant_type=refresh_token&refresh_token=${encodeURIComponent(s.refresh)}` }).then((x) => x.json()).catch(() => null);
    if (r && r.id_token) { idTok = r.id_token; idExp = Date.now() + (+r.expires_in || 3600) * 1000; myId = r.user_id; try { localStorage.setItem(LS_KEY, JSON.stringify({ uid: r.user_id, refresh: r.refresh_token })); } catch (e) { /* */ } return idTok; }
  }
  r = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${FB_KEY}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ returnSecureToken: true }) }).then((x) => x.json()).catch(() => null);
  if (!r || !r.idToken) return null;
  idTok = r.idToken; idExp = Date.now() + (+r.expiresIn || 3600) * 1000; myId = r.localId;
  try { localStorage.setItem(LS_KEY, JSON.stringify({ uid: r.localId, refresh: r.refreshToken })); } catch (e) { /* */ }
  return idTok;
}

export function lbInit() { return Promise.resolve(okNet()); }
export const lbOn = () => okNet();
export const lbMine = () => myId;
// Send a time (seconds). Only a better time than the one stored replaces it. Resolves true when it was saved.
export async function lbSubmit(secs, info = {}) {
  if (!okNet() || !(secs > 0)) return false;
  try {
    const tok = await token(); if (!tok || !myId) return false;
    const cur = await fetch(`${FB_DB}/laststand/${myId}.json`).then((x) => x.json()).catch(() => null);
    if (cur && (+cur.t || 0) >= secs) return false;
    const body = { t: Math.round(secs * 10) / 10, name: clean(info.name), cls: String(info.cls || '').slice(0, 16), power: info.power | 0, at: Date.now() };
    const res = await fetch(`${FB_DB}/laststand/${myId}.json?auth=${tok}`, { method: 'PUT', body: JSON.stringify(body) });
    topAt = 0; return res.ok;
  } catch (e) { return false; }
}
// The board, best first: [{ id, name, t, cls, power, me }]. Cached for 20 s. [] when it cannot be reached.
export async function lbTop(n = 20) {
  if (!okNet()) return null;
  if (top && performance.now() - topAt < 20000) return top;
  try {
    const o = await fetch(`${FB_DB}/laststand.json?orderBy=%22t%22&limitToLast=${Math.min(100, n | 0 || 20)}`).then((x) => x.json());
    top = Object.entries(o || {}).map(([id, v]) => ({ id, name: clean(v && v.name), t: +(v && v.t) || 0, cls: String((v && v.cls) || '').slice(0, 16), power: (v && v.power) | 0, me: id === myId })).sort((a, b) => b.t - a.t);
    topAt = performance.now(); return top;
  } catch (e) { return top || []; }
}
export const lbCached = () => top;
export const fmtTime = (s) => { s = Math.max(0, Math.floor(s || 0)); const m = Math.floor(s / 60), r = s % 60; return `${m}:${r < 10 ? '0' : ''}${r}`; };
