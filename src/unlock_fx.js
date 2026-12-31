// (NOTES 407) Something has opened: a class to play, or a keeper who has set up in town. It used to be one line of text
// that slid by at the end of a level. Now it is waiting for you when you are back in Thimblewick: the lights go down, the
// one who has come steps out into a spotlight, a drum and a fanfare, leaves and sparks, who they are and what they do
// for you, and a button that takes you straight there. One at a time if there are several.
const KEEP = {
  trainer: { pic: 'hobnail', kick: 'New in town', name: 'Old Hobnail', title: 'opened the Training Yard', text: 'Spend class points on new versions, upgrades and add-ons for your abilities.', go: 'trainer', btn: 'Go to the Training Yard', glow: '#f0a848' },
  forge: { pic: 'pennywhistle', kick: 'New in town', name: 'Pennywhistle', title: 'opened his jewelry shop', text: 'He sells rings and earrings for spores. The selection changes after every level.', go: 'gunshop', btn: 'Visit the Jeweler', glow: '#6ad0a8' },
  lectern: { pic: 'inkcap', kick: 'New in town', name: 'Mother Inkcap', title: 'opened the Lectern', text: 'She evolves guns that have reached level 30 and combines two mods into one.', go: 'lectern', btn: 'Visit the Lectern', glow: '#e8c860' },
  // (NOTES 569) beyond the valley: somebody comes to ask for help
  dwarves: { pic: 'brokk', kick: 'A visitor in town', name: 'Brokk of the Red Hills', title: 'needs your help', text: 'You’re a legend now, and the dwarves have heard about you. Goblins have taken their road and their bridge, and the dwarves can’t get them out. That’s level 26. You need mastery level 3 for it: three guns at level 30.', go: 'gate', btn: 'Look at the map', glow: '#f0803c' },
};
let el = null;
export function unlockShowing() { return !!el; }
export function showUnlock(id, { cls, play, go, pick, done }) {
  const K = cls ? { pic: cls.id, kick: 'New class', name: `The ${cls.name}`, title: 'is unlocked', text: cls.blurb, glow: cls.hex, btn: `Play as the ${cls.name}` } : KEEP[id]; if (!K) { done(); return; }
  if (el) el.remove(); el = document.createElement('div'); el.id = 'unl'; el.style.setProperty('--g', K.glow);
  const leaves = Array.from({ length: 46 }, (_, i) => { const a = Math.random() * 6.283, d = 24 + Math.random() * 46; return `<i class="${i % 3 ? 'lf' : 'sp'}" style="--x:${(Math.cos(a) * d).toFixed(1)}vmin;--y:${(Math.sin(a) * d * 0.8 - 8).toFixed(1)}vmin;--r:${Math.round(Math.random() * 900 - 450)}deg;--d:${(Math.random() * 0.25).toFixed(2)}s;--h:${['#e8782a', '#f2bb3c', '#c8401c', '#7f9a3e', '#d9541e'][i % 5]}"></i>`; }).join('');
  el.innerHTML = `<div class="u-dark"></div><div class="u-rays"></div><div class="u-beam"></div><div class="u-burst">${leaves}</div><div class="u-in"><div class="u-fig"><span></span><img src="ui/gk/p_${K.pic}.webp" alt=""></div><div class="u-card gkpaper"><small>${K.kick}</small><h1 class="gkf">${K.name}</h1><h2 class="gkf">${K.title}</h2><p>${K.text}</p><div class="u-b"><button class="gkb red" data-u="go">${K.btn}</button><button class="gkb" data-u="ok">Later</button></div></div></div>`;
  document.body.appendChild(el); requestAnimationFrame(() => el && el.classList.add('on'));
  play('S_RoundStart', 0.8, 0.8); setTimeout(() => el && play('S_LevelUp', 1, 0.82), 520); setTimeout(() => el && play('S_Jackpot', 0.5, 1), 760);
  const out = (act) => { if (!el || el.classList.contains('off')) return; const E = el; E.classList.remove('on'); E.classList.add('off'); removeEventListener('keydown', key, true); setTimeout(() => { E.remove(); if (el === E) el = null; if (act === 'go') { if (cls) pick(cls.id); else go(K.go); } done(act === 'go'); }, 260); };
  const t0 = performance.now(), key = (e) => { e.stopPropagation(); if (performance.now() - t0 < 900) { e.preventDefault(); return; } if (e.code === 'Enter' || e.code === 'KeyF') { e.preventDefault(); out('go'); } else if (e.code === 'Escape' || e.code === 'Space') { e.preventDefault(); out(); } };
  addEventListener('keydown', key, true); el.onclick = (e) => { e.stopPropagation(); const b = e.target.closest('[data-u]'); if (b) out(b.dataset.u); };
}
