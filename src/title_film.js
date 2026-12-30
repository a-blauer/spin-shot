// (NOTES 581) The film behind the title. It is shot in the game itself, one picture after the other however long each takes (tools/film), and played as a video: any level without loading it,
// far better pictures than can be drawn live, and nothing at all to draw behind the menus. Cut to the title song: 24 bars at 145 a minute, every cut on a beat. The song leads and the film
// keeps its beat, by running a hair faster or slower; where the song starts or comes round it is set on the film's own beat.
const BEAT = 60 / 145, BAR = 4 * BEAT, SONG0 = 0.026;   // the song's first beat
const DIR = 'ui/title/';
// what there is, best first: how wide a window has to be (in real pixels) for it to be worth it
export const FILMS = [
  { src: 'film_big.mp4', type: 'video/mp4; codecs="av01.0.12M.08"', w: 2560, h: 1072, br: 9e6, from: 1960 },
  { src: 'film.mp4', type: 'video/mp4; codecs="av01.0.09M.08"', w: 1920, h: 804, br: 6.1e6, from: 0 },
  { src: 'film_plain.mp4', type: 'video/mp4; codecs="avc1.640020"', w: 1280, h: 536, br: 4.6e6, from: 0 },
];
async function can(F) {
  try { const v = document.createElement('video'); if (!v.canPlayType(F.type)) return false; const M = navigator.mediaCapabilities; if (!M || !M.decodingInfo) return true; const q = await M.decodingInfo({ type: 'file', video: { contentType: F.type, width: F.w, height: F.h, bitrate: F.br, framerate: 60 } }); return q.supported && (q.smooth || q.powerEfficient); } catch (e) { return true; }
}

export class TitleFilm {
  constructor(box, opt = {}) {
    this.box = box; this.on = false; this.i = -1; this.has = opt.has || FILMS.map((F) => F.src); this.still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const G = (this.el = document.createElement('div')); G.id = 'tfilm'; G.innerHTML = '<i></i><video muted playsinline loop disablepictureinpicture tabindex="-1" aria-hidden="true"></video>'; this.v = G.lastChild; this.v.muted = true; this.v.defaultMuted = true; box.prepend(G);
    this.v.addEventListener('playing', () => { clearTimeout(this.wt); if (this.on) G.classList.add('rolling'); });
    // a line too slow for this one: after a wait of 4 seconds (8 at the start) the next smaller one
    this.v.addEventListener('waiting', () => { clearTimeout(this.wt); if (!this.on || this.cov || this.i >= FILMS.length - 1) return; this.wt = setTimeout(() => { if (this.on && !this.cov && this.v.readyState < 3) this.next(); }, G.classList.contains('rolling') ? 4000 : 8000); });
    this.v.addEventListener('error', () => { if (this.on && this.v.getAttribute('src')) this.next(); });
  }
  async next() {   // the best of them that this machine plays without a stutter; if none, the picture stays
    const wide = innerWidth * Math.min(2, devicePixelRatio || 1); while (++this.i < FILMS.length) { const F = FILMS[this.i]; if (!this.has.includes(F.src) || F.from > wide) continue; if (!(await can(F))) continue; if (!this.on) { this.i--; return; } this.v.src = DIR + F.src; this.play(); return; }
  }
  play() { const p = this.v.play(); if (p && p.catch) p.catch(() => { /* a browser that lets nothing play by itself: at the first click */ }); }
  start() { if (this.on) return; this.on = true; this.cov = false; this.el.style.display = ''; this.i = -1; if (!this.still) this.next(); this.poke = () => { if (this.on && this.v.paused && this.v.getAttribute('src')) this.play(); }; addEventListener('pointerdown', this.poke); }
  // off, and what it holds given back: the game wants all there is
  stop() { if (!this.on) return; this.on = false; clearTimeout(this.wt); removeEventListener('pointerdown', this.poke); this.v.pause(); this.v.removeAttribute('src'); this.v.load(); this.v.playbackRate = 1; this.el.classList.remove('rolling'); this.el.style.display = 'none'; }
  // something lies over the whole of it: it waits
  cover(k) { k = !!k; if (k === !!this.cov) return; this.cov = k; if (k) this.v.pause(); else if (this.on && this.v.getAttribute('src')) this.play(); }
  get running() { return this.on && !this.v.paused && this.v.readyState > 2; }
  // where the song has to start so that its bars and the film's fall together: at its first verse
  songStart() { return this.running ? SONG0 + BAR + (this.v.currentTime % BAR) : SONG0 + BAR; }
  // a few times a second: is the film on the song's beat? It is put right when it is a thirtieth of a second off, and then left alone: a rate that is always being changed stutters
  follow(song) {
    const v = this.v; if (!this.running) return; if (!song || song.paused || song.readyState < 3) { if (v.playbackRate !== 1) v.playbackRate = 1; this.off = 0; return; }
    let d = (song.currentTime - SONG0 - v.currentTime) % BEAT; if (d > BEAT / 2) d -= BEAT; if (d < -BEAT / 2) d += BEAT; this.off = (this.off || 0) + (d - (this.off || 0)) * (Math.abs(d - (this.off || 0)) > 0.1 ? 1 : 0.15);
    const a = Math.abs(this.off); if (v.playbackRate === 1 ? a < 0.033 : a > 0.006 && Math.sign(this.off) === Math.sign(v.playbackRate - 1)) return; v.playbackRate = a < 0.033 ? 1 : 1 + Math.sign(this.off) * (a > 0.1 ? 0.05 : 0.025);
  }
}
