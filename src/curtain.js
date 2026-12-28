// (NOTES 534) The loading screen between the town and a level: the place you are going to, its name, a bar. It lies over everything while the level is set up and what the graphics card needs for it is made
// (warm.js), so that nothing stands still once you are in it. It moves by the browser's own animation, so it goes on moving while the game is busy.
import { REGIONS } from './descent.js';
let el = null, on = false, off = 0, near = '', pic = null;
const PIC = (key) => `ui/places/${key}.webp`, SMALL = (key) => `ui/levels/${key}.webp`;   // (NOTES 536) 2560 across; the small one stands behind it until it is there
const CSS = `#curtain { position: fixed; inset: 0; z-index: 88; display: none; background: #15110b center / cover no-repeat; overflow: hidden; opacity: 1; }
#curtain.off { opacity: 0; pointer-events: none; transition: opacity 0.5s ease-out; }
#curtain img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; transform-origin: 58% 46%; animation: cuzoom 16s ease-out forwards; }
@keyframes cuzoom { from { transform: scale(1.02); } to { transform: scale(1.1); } }
#curtain .sh { position: absolute; inset: 0; background: linear-gradient(to top, rgba(18, 13, 7, 0.86) 0%, rgba(18, 13, 7, 0.5) 24%, rgba(18, 13, 7, 0) 52%), radial-gradient(ellipse at 50% 45%, rgba(18, 13, 7, 0) 55%, rgba(18, 13, 7, 0.5) 100%); }
#curtain .bx { position: absolute; left: clamp(24px, 5.5vw, 120px); right: clamp(24px, 5.5vw, 120px); bottom: clamp(26px, 7.5vh, 96px); }
#curtain .ch { font: 700 clamp(17px, 1.5vw, 28px)/1.25 "Fraunces", serif; color: #edc56a; text-shadow: 0 2px 0 rgba(20, 13, 6, 0.75); }
#curtain h1 { margin: 0.02em 0 0.32em; font: 900 clamp(40px, 5.6vw, 104px)/1.04 "Fraunces", serif; color: #f7ecd2; text-shadow: 0 0.045em 0 #2a1b0d, 0 0.09em 0.5em rgba(12, 8, 4, 0.6); }
#curtain .br { width: min(100%, 680px); height: 18px; box-sizing: border-box; border: 3px solid #21160b; border-radius: 10px; background: #33261a; overflow: hidden; box-shadow: 0 0 0 2px #94733f, 0 5px 14px rgba(0, 0, 0, 0.45); }
#curtain .br i { display: block; width: 100%; height: 100%; background: linear-gradient(#f2c25c, #c68a2e); transform-origin: 0 50%; transform: scaleX(0.02); transition: transform 0.45s ease-out; }
@media (prefers-reduced-motion: reduce) { #curtain img { animation: none; } }`;
function make() {
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  el = document.createElement('div'); el.id = 'curtain'; el.setAttribute('role', 'status'); el.innerHTML = '<img alt=""><div class="sh"></div><div class="bx"><div class="ch"></div><h1></h1><div class="br"><i></i></div></div>'; document.body.appendChild(el);
}
export const curtain = {
  get on() { return on; },
  // its picture is fetched while you are still in town, so that it is there when it is wanted
  near(key) { if (!key || key === near) return; near = key; pic = new Image(); pic.src = PIC(key); },
  // L: the level, as levels.js has it (nothing: a guest who does not know yet where it goes)
  show(L) {
    if (!el) make(); clearTimeout(off); const im = el.querySelector('img'), src = L ? PIC(L.key) : ''; if (src) { if (im.getAttribute('src') !== src) im.src = src; im.style.display = ''; } else { im.removeAttribute('src'); im.style.display = 'none'; }
    el.style.backgroundImage = L ? `url(${SMALL(L.key)})` : 'none';
    el.querySelector('.ch').textContent = L && REGIONS[L.region] ? `Chapter ${L.region + 1}: ${REGIONS[L.region].name}` : ''; el.querySelector('h1').textContent = L ? L.name : ''; if (!on) { this.set(0.02, true); im.style.animation = 'none'; void im.offsetWidth; im.style.animation = ''; }
    on = true; el.classList.remove('off'); el.style.display = 'block';
  },
  set(k, now = false) { if (!el) return; const b = el.querySelector('.br i'); if (now) { b.style.transition = 'none'; b.style.transform = `scaleX(${k})`; void b.offsetWidth; b.style.transition = ''; } else b.style.transform = `scaleX(${Math.max(0.02, Math.min(1, k))})`; },
  hide() { if (!on || !el) return; on = false; el.classList.add('off'); clearTimeout(off); off = setTimeout(() => { if (!on) el.style.display = 'none'; }, 560); },
};
