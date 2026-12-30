// (NOTES 573) The guns. Every one has its own shot, three to five takes of it, made in tools/foley/s_guns.py: what its powder, its barrel, its lock
// and its stock sound like. The browser only plays them: nothing is put together out of tones here any more.
import { VAR } from './audio_trim.js';
const keyOf = (n) => 'G_' + String(n).replace(/^Legendary /, '').replace(/[^A-Za-z]/g, '');
// quick guns: the tail of the shot before goes as the next one comes, so that a burst stays clear
const QUICK = new Set(['G_Copperhead', 'G_BackAlley', 'G_Rustler', 'G_Chatterbox', 'G_Carpenter', 'G_HouseEdge', 'G_Lawman', 'G_TripleCrown', 'G_IronMule', 'G_Thresher', 'G_WilloWisp', 'G_LongRider', 'G_Stampede']);
const HEAVY = { G_SaloonSix: 0.7, G_Mammoth: 1, G_Sawbuck: 0.9, G_Homesteader: 0.85, G_DragonsBreath: 0.9, G_Blunderbuss: 1, G_Doorknocker: 0.95, G_Intervention: 1, G_Boomtown: 1, G_DynamiteDan: 0.6, G_Thumper: 0.6, G_Windfall: 0.5, G_QuarterHorse: 0.5, G_Surveyor: 0.6, G_LongRider: 0.5, G_Thunderhead: 0.6 };
const live = []; let heat = 0, heatT = 0;
export function preloadGunSounds(audio) {   // the file of them all at once; then one take after the other, so that no frame has to wait
  const L = []; for (const n in VAR) if (n.startsWith('G_')) for (let i = 0; i < VAR[n]; i++) L.push(i ? n + '_' + i : n);
  const next = () => { const n = L.shift(); if (n) audio.load(n).then(() => setTimeout(next, 25)); }; next(); next();
}
export function gunSound(audio, name, vol = 1, quiet = false, pos = null) {
  if (audio.gunSoundLog) return audio.gunSoundLog(name, vol, quiet, pos);   // (tools/foley/listen.py writes down what is heard)
  const ctx = audio.ctx; if (!ctx || ctx.state !== 'running' || audio.hush) return;
  let key = keyOf(name); if (!VAR[key]) key = 'G_BackAlley';
  const file = audio.take(key), buf = audio.buffers.get(file), t = ctx.currentTime; if (!buf) { audio.load(file); return; }
  const own = !pos && vol > 0.5;   // (a turret's shots come without a place too, at a third)
  if (QUICK.has(key) && own) for (const g of live) { g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0, t + 0.03, 0.06); }
  if (own) { heat = heat * Math.exp((heatT - t) / 0.5) + 1; if (heat > 20 || t < heatT) heat = 1; heatT = t; } const long = !own ? 1 : 1 - 0.32 * Math.max(0, Math.min(1, (heat - 2.5) / 4.5));   // (NOTES 575) a burst that goes on steps back by up to 3 dB: the first shots hit, then the rest of the fight can be heard
  const src = ctx.createBufferSource(), g = ctx.createGain(), w = HEAVY[key] || 0.25;
  src.buffer = buf; src.playbackRate.value = 1 + (Math.random() * 2 - 1) * 0.02; g.gain.value = (audio.TRIM[file] || 1) * vol * long * (0.95 + Math.random() * 0.08); src.connect(g);
  if (pos) audio.place(g, pos, 'MateGun').connect(audio.master); else { g.connect(audio.gunBus); if (own) live.push(g); if (!quiet && own) audio.duck(0.85 - 0.3 * w, 0.08); }   // the music steps back for your own
  src.onended = () => { const i = live.indexOf(g); if (i >= 0) live.splice(i, 1); g.disconnect(); }; src.start();
}
