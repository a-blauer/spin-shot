// (NOTES 591) Work that may take its time: a few milliseconds of it in each picture, so that nobody's game stands still for it. A piece of work is a generator (function*) that yields
// every now and then; run(S) does it at one go, soon(S, done) bit by bit. It came in for a teammate's clothes: whoever clicked through the wardrobe had his whole figure built again on
// everybody else's screen, a fifth of a second and more for every click (the user: "there was lag when a joiner is doing something in their menu").
const JOBS = [];
export const run = (S) => { let r; do r = S.next(); while (!r.done); return r.value; };
// -> { off }: set off to drop it
export function soon(S, done, wrong = null) { const J = { S, done, wrong, off: false }; JOBS.push(J); return J; }
export function soonTick(ms = 3) {
  if (!JOBS.length) return; const t0 = performance.now();
  while (JOBS.length && performance.now() - t0 < ms) {
    const J = JOBS[0]; if (J.off) { JOBS.shift(); continue; }
    let r; try { r = J.S.next(); } catch (e) { JOBS.shift(); if (J.wrong) J.wrong(e); else console.warn('soon', e); continue; }
    if (r.done) { JOBS.shift(); J.done(r.value); }
  }
}
export const soonLeft = () => JOBS.length;
if (typeof window !== 'undefined') window.__soon = { soonTick, soonLeft };
