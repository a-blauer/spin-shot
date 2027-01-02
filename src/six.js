// (NOTES 614) six numbers that say where a part of a creature is: pitch, roll, lift, size, forward, yaw. Whoever asks reads them at once, so they are written into one of a ring of lists that is used again and
// again: a new list for every part of every creature in every picture was a fifth of all the memory the game threw away, and every sweep of it is a picture that comes late
const RING = Array.from({ length: 64 }, () => [0.5, 0.5, 0.5, 1.5, 0.5, 0.5]); let at = 0;
export const six = (a, b, c, d, e, f) => { at = (at + 1) & 63; const r = RING[at]; r[0] = a; r[1] = b; r[2] = c; r[3] = d; r[4] = e; r[5] = f; return r; };
