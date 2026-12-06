// (NOTES 353) The Last Stand's leaderboard: everyone who has played the last level, with the longest they lasted.
// It lives in the artifact's shared store (the `db` capability, declared with `user`): one document per player at
// laststand/<their id>, which only they can write (rules: laststand read by all, written by its owner only;
// laststand/{self} by its player). Off the artifact (the GitHub page, the Training Ground) there is no store: the board
// says so and your own best is still kept on this machine (Meta 'lastStand').
let db = null, user = null, ready = null, top = null, topAt = 0, myId = null;
const clean = (s) => String(s || '').replace(/[^\w .\-']/g, '').slice(0, 16).trim() || 'Player';
export function lbInit() {
  if (ready) return ready;
  ready = (async () => {
    try {
      if (!(window.claude && window.claude.use)) return null;
      db = await window.claude.use('db'); user = await window.claude.use('user');
      if (user && user.id) myId = await user.id();
    } catch (e) { db = null; }
    return db;
  })();
  return ready;
}
export const lbOn = () => !!db;
export const lbMine = () => myId;
// Send a time (seconds). Only a better time than the one stored replaces it. Resolves true when it was saved.
export async function lbSubmit(secs, info = {}) {
  await lbInit(); if (!db || !myId || !(secs > 0)) return false;
  try {
    const ref = db.doc('laststand/' + myId), s = await ref.get(), cur = s && s.exists ? s.data() : null;
    if (cur && (+cur.t || 0) >= secs) return false;
    await ref.set({ t: Math.round(secs * 10) / 10, name: clean(info.name), cls: String(info.cls || '').slice(0, 16), power: info.power | 0, at: Date.now() });
    topAt = 0; return true;
  } catch (e) { return false; }
}
// The board, best first: [{ id, name, t, cls, power, me }]. Cached for 20 s. null when there is no store.
export async function lbTop(n = 20) {
  await lbInit(); if (!db) return null;
  if (top && performance.now() - topAt < 20000) return top;
  try {
    const q = await db.collection('laststand').orderBy('t', 'desc').limit(Math.min(100, n)).get();
    top = q.docs.filter((d) => d.exists).map((d) => { const v = d.data() || {}; return { id: d.id, name: clean(v.name), t: +v.t || 0, cls: String(v.cls || ''), power: v.power | 0, me: d.id === myId }; });
    topAt = performance.now(); return top;
  } catch (e) { return top || []; }
}
export const lbCached = () => top;
export const fmtTime = (s) => { s = Math.max(0, Math.floor(s || 0)); const m = Math.floor(s / 60), r = s % 60; return `${m}:${r < 10 ? '0' : ''}${r}`; };
