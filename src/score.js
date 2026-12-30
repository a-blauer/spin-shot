// (NOTES 573) The game's own music, for whoever has no songs in the radio: a few gnomes with a thumb piano, a lute, a frame drum, spoons, a jaw harp, a bottle,
// a horn and a hurdy-gurdy that hums under it all. The notes and strokes are made in tools/foley/s_band.py; the tunes are written down in tunes.json, in seven, in
// six and in five, on the gnomes' own five notes. Here they are only played, step by step, a little unevenly, as hands do.
import TUNES from './tunes.json';
import { VAR, LOOPS } from './audio_trim.js';
const JI = [1, 8 / 7, 4 / 3, 3 / 2, 7 / 4], hz = (k) => Math.pow(2, Math.floor(k / 5)) * JI[k % 5];
const HAVE = { tine: [5, 8, 10, 12, 15, 18], lute: [0, 3, 5, 8, 10, 13], pipe: [10, 13, 15] }, LOUD = { tine: 0.34, lute: 0.4, low: 0.6, mid: 0.34, slap: 0.3, spoon: 0.17, shake: 0.13, jingle: 0.1, harp: 0.2, pipe: 0.2, horn: 0.42 };
const cap = (s) => s[0].toUpperCase() + s.slice(1), tunes = {};
// a tune as a list of bars, each a list of steps, each what is struck on it: [file, how fast, how loud]
function tune(mode) {
  const m = mode === 'casino' ? 'village' : TUNES[mode] ? mode : 'calm'; if (tunes[m]) return tunes[m]; const T = TUNES[m], bars = [];
  for (const s of T.form) for (const B of T.sec[s]) {
    const bar = Array.from({ length: T.steps }, () => []); for (const inst in B) for (const q of B[inst].split(' ')) {
      const [st, a] = q.split(':'); let f = 'M_' + cap(inst), r = 1, v = LOUD[inst];
      if (HAVE[inst]) { const k = +a, h = HAVE[inst].reduce((x, y) => (Math.abs(y - k) < Math.abs(x - k) ? y : x)); f += h; r = hz(k) / hz(h); } else if (inst === 'horn') f += a === '1' ? '_1' : ''; else if (a) v *= +a;
      bar[+st].push([f, r, v]);
    }
    bars.push(bar);
  }
  return (tunes[m] = { bars, sd: T.sd, vol: T.vol, drone: T.drone * T.vol });
}
export class Score {
  constructor(audio, out) { this.a = audio; this.out = out; this.mode = 'off'; this.T = null; this.bar = this.step = 0; this.next = 0; this.dg = null; }
  set(mode) {
    mode = mode || 'off'; if (mode === this.mode) return; const was = this.mode; this.mode = mode; const c = this.a.ctx;
    if (mode === 'off') { if (this.dg) this.dg.gain.setTargetAtTime(0, c.currentTime, 0.6); return; }
    const T = tune(mode); if (T !== this.T || was === 'off') { this.T = T; this.bar = this.step = 0; this.next = Math.max(this.next, c.currentTime + 0.1); }
    if (!this.timer) { for (const n in VAR) if (n.startsWith('M_')) this.a.preload([n]); this.a.preload(['M_Drone']); for (const k of HAVE.pipe) this.a.preload(['M_Pipe' + k]); this.timer = setInterval(() => this.tick(), 70); }
    if (!this.dg) { this.dg = c.createGain(); this.dg.gain.value = 0; this.dg.connect(this.out); this.a.load('M_Drone').then((b) => { if (!b) return; const s = c.createBufferSource(), R = LOOPS.M_Drone; s.buffer = b; s.loop = true; if (R) { s.loopStart = R[0]; s.loopEnd = Math.min(R[1], b.duration - 0.05); } s.connect(this.dg); s.start(0, R ? R[0] : 0); }); }
    this.dg.gain.setTargetAtTime(T.drone * (this.a.TRIM.M_Drone || 1), c.currentTime, 1.2);
  }
  tick() {
    const c = this.a.ctx, T = this.T; if (this.mode === 'off' || !T || c.state !== 'running') return; if (this.next < c.currentTime - 0.3) this.next = c.currentTime + 0.05;   // back from a tab that slept
    while (this.next < c.currentTime + 0.25) {
      for (const [n, r, v] of T.bars[this.bar][this.step]) { const f = n.startsWith('M_Horn') ? n : this.a.take(n), b = this.a.buffers.get(f); if (!b) { this.a.load(f); continue; } const s = c.createBufferSource(), g = c.createGain(); s.buffer = b; s.playbackRate.value = r; g.gain.value = v * T.vol * (this.a.TRIM[f] || 1) * (0.85 + Math.random() * 0.15); s.connect(g); g.connect(this.out); s.start(Math.max(c.currentTime, this.next + (Math.random() - 0.5) * 0.012)); s.onended = () => g.disconnect(); }
      this.next += T.sd; if (++this.step >= T.bars[this.bar].length) { this.step = 0; this.bar = (this.bar + 1) % T.bars.length; }
    }
  }
}
