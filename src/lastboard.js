// (NOTES 353, 354) The Last Stand's leaderboard: everyone who has played the last level, wherever they played it (the
// GitHub page or the artifact), with the longest they lasted. It lives in the game's own Firebase Realtime Database
// (project gnomes-with-guns), spoken to over its REST API, no Firebase library. Players do not sign in: the first time a
// browser sends a time it gets an anonymous Firebase id, kept in localStorage ('dmh-fb'), and the database rules let each
// id write only its own entry, laststand/<id> = { t (seconds), name (the in-game name), cls, power, at }, and only raise
// its time. Anyone can read the board. The key below only names the project; it is meant to be in a web page.
const FB_KEY = 'AIzaSyCFMixrde8PLaxyHJ6tHZ_B2TjDwVn_Ftk', FB_DB = 'https://gnomes-with-guns-default-rtdb.firebaseio.com';
const LS_KEY = 'dmh-fb';
const tops = { solo: null, group: null }, topAt = { solo: 0, group: 0 }; let idTok = null, idExp = 0, myId = null;
try { const s = JSON.parse(localStorage.getItem(LS_KEY) || 'null'); if (s && s.uid) myId = s.uid; } catch (e) { /* private mode */ }
const clean = (s) => String(s || '').replace(/[^\w .\-']/g, '').slice(0, 16).trim() || 'Player';
const okNet = () => typeof fetch === 'function';
// (NOTES 604, the user: "yes clear the leaderboard") Level 25 gets harder from five minutes on since this moment: runs from before it don't count any more.
// They are not shown, and a player's own one is taken away when he sends his next (the database lets nobody else do that).
const SINCE = Date.UTC(2026, 11, 31, 23, 4), counts = (v) => !!v && (+v.at || 0) >= SINCE;
// in the program for Windows (tools/exe) it is the program that asks, so that no other site's rules are in the way
const APP = typeof window !== 'undefined' && window.gnomeApp && window.gnomeApp.web ? window.gnomeApp : null, web = async (url, o) => { if (!APP) return fetch(url, o); const r = await APP.web(url, o || {}); if (!r) throw new Error('offline'); return { ok: r.ok, status: r.status, json: async () => JSON.parse(r.text) }; };

// a fresh id token for this browser's anonymous player (signing up the first time)
async function token() {
  if (idTok && Date.now() < idExp - 60000) return idTok;
  let s = null; try { s = JSON.parse(localStorage.getItem(LS_KEY) || 'null'); } catch (e) { s = null; }
  let r;
  if (s && s.refresh) {
    r = await web(`https://securetoken.googleapis.com/v1/token?key=${FB_KEY}`, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: `grant_type=refresh_token&refresh_token=${encodeURIComponent(s.refresh)}` }).then((x) => x.json()).catch(() => null);
    if (r && r.id_token) { idTok = r.id_token; idExp = Date.now() + (+r.expires_in || 3600) * 1000; myId = r.user_id; try { localStorage.setItem(LS_KEY, JSON.stringify({ uid: r.user_id, refresh: r.refresh_token })); } catch (e) { /* */ } return idTok; }
  }
  r = await web(`https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${FB_KEY}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ returnSecureToken: true }) }).then((x) => x.json()).catch(() => null);
  if (!r || !r.idToken) return null;
  idTok = r.idToken; idExp = Date.now() + (+r.expiresIn || 3600) * 1000; myId = r.localId;
  try { localStorage.setItem(LS_KEY, JSON.stringify({ uid: r.localId, refresh: r.refreshToken })); } catch (e) { /* */ }
  return idTok;
}

export function lbInit() { return Promise.resolve(okNet()); }
export const lbOn = () => okNet();
export const lbMine = () => myId;
// (NOTES 356) Two boards. Solo: laststand/<id>, one entry a player. Group: lsgroup/<host id>_<team>, written by the party's
// host, one entry for each party (the same names, in any order, make the same team), with its size and everyone's names.
const PATH = { solo: 'laststand', group: 'lsgroup' };
const teamKey = (names) => { const k = names.map((n) => n.toLowerCase()).sort().join('|'); let h = 5381; for (let i = 0; i < k.length; i++) h = ((h * 33) ^ k.charCodeAt(i)) >>> 0; return h.toString(36); };
// Send a time (seconds). Only a better time than the one stored replaces it. Resolves true when it was saved.
// group: info.names (everyone in the party); only the host sends it.
// (NOTES 357) ranked by kills (k); the time stays beside it. A run replaces the stored one when it has more kills.
export async function lbSubmit(secs, info = {}, kind = 'solo') {
  if (!okNet() || !(secs > 0)) return false; const kills = Math.max(0, info.kills | 0);
  try {
    const tok = await token(); if (!tok || !myId) return false;
    let key = myId, body = { t: Math.round(secs * 10) / 10, k: kills, name: clean(info.name), cls: String(info.cls || '').slice(0, 16), power: info.power | 0, at: Date.now() };
    if (kind === 'group') { const names = (info.names || []).map(clean).slice(0, 8); if (names.length < 2) return false; key = `${myId}_${teamKey(names)}`; body = { t: body.t, k: kills, size: names.length, names: names.join('|').slice(0, 160), power: body.power, at: body.at }; }
    const cur = await web(`${FB_DB}/${PATH[kind]}/${key}.json`).then((x) => x.json()).catch(() => null);
    if (counts(cur) && (+cur.k || 0) >= kills) return false;
    if (cur && !counts(cur)) await web(`${FB_DB}/${PATH[kind]}/${key}.json?auth=${tok}`, { method: 'DELETE' }).catch(() => null);
    const res = await web(`${FB_DB}/${PATH[kind]}/${key}.json?auth=${tok}`, { method: 'PUT', body: JSON.stringify(body) });
    topAt[kind] = 0; return res.ok;
  } catch (e) { return false; }
}
// A board, best first. Solo rows: { id, name, t, cls, power, me }; group rows: { id, names: [...], size, t, power, me }.
// Cached for 20 s. [] when it cannot be reached. me: a solo row of this browser; a group row naming `myName`.
export async function lbTop(n = 20, kind = 'solo', myName = '') {
  if (!okNet()) return null;
  if (tops[kind] && performance.now() - topAt[kind] < 20000) return tops[kind];
  try {
    const o = await web(`${FB_DB}/${PATH[kind]}.json?orderBy=%22k%22&limitToLast=${Math.min(100, n | 0 || 20) + 60}`).then((x) => x.json());
    const me = clean(myName).toLowerCase();
    tops[kind] = Object.entries(o || {}).filter(([, v]) => counts(v)).map(([id, v]) => { v = v || {};
      if (kind === 'group') { const names = String(v.names || '').split('|').map(clean).slice(0, 8); return { id, names, size: v.size | 0 || names.length, t: +v.t || 0, k: v.k | 0, power: v.power | 0, me: (myId && id.startsWith(myId + '_')) || names.some((x) => x.toLowerCase() === me) }; }
      return { id, name: clean(v.name), t: +v.t || 0, k: v.k | 0, cls: String(v.cls || '').slice(0, 16), power: v.power | 0, me: id === myId }; }).sort((a, b) => b.k - a.k || b.t - a.t).slice(0, Math.min(100, n | 0 || 20));
    topAt[kind] = performance.now(); return tops[kind];
  } catch (e) { return tops[kind] || []; }
}
export const lbCached = (kind = 'solo') => tops[kind];
export const fmtTime = (s) => { s = Math.max(0, Math.floor(s || 0)); const m = Math.floor(s / 60), r = s % 60; return `${m}:${r < 10 ? '0' : ''}${r}`; };
