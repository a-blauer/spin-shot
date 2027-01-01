// (NOTES 609) The clock of the waltz in the manor: three beats to a bar. On the first they sink and glide, on the second and third they rise and turn. The level's rule sets t by the music (rules_mirror.js); how the guests move
// (ghost_moves.js) and what they do in a fight (kin_ghost.js) go by it. (A file of its own: it must be there before any of them.)
export const WALTZ = { t: 0, bar: 1.2, get u() { return (this.t / this.bar) % 1; }, get beat() { return Math.floor(this.u * 3); }, get n() { return Math.floor(this.t / this.bar); } };      // u: where in the bar it is, 0 to 1; n: which bar
