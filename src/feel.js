// (NOTES 411) What a shot feels like past the gun's own movement (guns.js FEEL): how heavy it lands, how much of the climb
// stays on your aim, what it leaves behind. Everything here is felt and none of it takes your aim away: the climb is a little
// over half of what it was and comes back by itself the moment you let up, and what you pull down yourself is yours to keep.
//   w      how heavy a hit is, 0.2 (a needle) to 2 (a cannon): shoves the body it hits, sets the pitch and weight of the sound
//   k      how much more the gun itself jumps in your hands (looks only)
//   roll   degrees the view tips with a shot, and back
//   back   how fast the aim settles
//   heat   what one shot adds to the barrel (1 is glowing); a hot barrel smokes when you stop
//   dust   the push of air on the ground in front of you
//   snd    a second voice for the hit: [sound, volume, pitch]
const CLS = {
  Pistol: { w: 0.5, k: 1.2, roll: 0.35, back: 11, heat: 0.05 }, SMG: { w: 0.35, k: 1.12, roll: 0.18, back: 12, heat: 0.035 }, Rifle: { w: 0.7, k: 1.18, roll: 0.35, back: 10, heat: 0.05 },
  Shotgun: { w: 1.35, k: 1.3, roll: 1.1, back: 9, heat: 0.2, dust: 0.8, snd: ['S_Blunt', 0.4, 0.8] }, LMG: { w: 0.6, k: 1.15, roll: 0.25, back: 9, heat: 0.03 }, Sniper: { w: 1.7, k: 1.25, roll: 1.3, back: 8, heat: 0.45, dust: 1, snd: ['S_Blunt', 0.5, 0.68] },
  Launcher: { w: 1.6, k: 1.25, roll: 1.2, back: 8, heat: 0.4, dust: 1 }, Energy: { w: 0.4, k: 1.15, roll: 0.25, back: 11, heat: 0 }, Wonder: { w: 0.8, k: 1.15, roll: 0.5, back: 10, heat: 0 }, Oddity: { w: 1.1, k: 1.2, roll: 0.7, back: 9, heat: 0 }, Crossbow: { w: 1.4, k: 1.25, roll: 0.6, back: 9, heat: 0, snd: ['S_Blade', 0.35, 0.8] },
};
const GUN = {
  'Saloon Six': { w: 1.25, k: 1.35, roll: 1.1, heat: 0.24, dust: 0.3, snd: ['S_Blunt', 0.35, 0.95] },      // a hand cannon
  Copperhead: { w: 0.32, k: 1.1, roll: 0.14, heat: 0.03, snd: ['S_Spit', 0.12, 1.5] },                      // a snake: quick little bites
  Sidewinders: { w: 0.42, k: 1.25, roll: 0.3, heat: 0.05 },
  Rustler: { w: 0.34, k: 1.08, roll: 0.1, heat: 0.035 },
  'Quarter Horse': { w: 1, k: 1.3, roll: 0.6, back: 12, heat: 0.1, snd: ['S_Blunt', 0.28, 1.1] },            // one clean crack, and level again before the lever is home
  Lawman: { w: 0.62, k: 1.2, roll: 0.22, heat: 0.04 },
  Sawbuck: { w: 1.6, k: 1.35, roll: 1.6, heat: 0.4, dust: 1.2 }, Homesteader: { w: 1.4, k: 1.3, roll: 1.2, heat: 0.25, dust: 0.9 }, Stampede: { w: 0.9, k: 1.2, roll: 0.6, heat: 0.12, dust: 0.4 },
  'Iron Mule': { w: 0.75, k: 1.2, roll: 0.35, back: 8, heat: 0.028, dust: 0.15 }, Thresher: { w: 0.34, k: 1.1, roll: 0.12, heat: 0.022 },
  'Dynamite Dan': { w: 1.3, k: 1.25, roll: 0.9, heat: 0.3, dust: 0.5 }, Boomtown: { w: 1.9, k: 1.3, roll: 1.7, heat: 0.6, dust: 1.5 },
  'Triple Crown': { w: 0.66, k: 1.2, roll: 0.24, back: 12, heat: 0.05 }, Surveyor: { w: 1.15, k: 1.25, roll: 0.6, back: 11, heat: 0.14, dust: 0.3, snd: ['S_Blunt', 0.26, 1.05] }, 'Long Rider': { w: 0.85, k: 1.2, roll: 0.4, heat: 0.07 },
  Mammoth: { w: 2, k: 1.4, roll: 2.1, back: 7, heat: 0.5, dust: 1.6, snd: ['S_Blunt', 0.6, 0.55] }, Chatterbox: { w: 0.42, k: 1.15, roll: 0.16, heat: 0.03 },
  Blunderbuss: { w: 1.7, k: 1.4, roll: 1.9, back: 8, heat: 0.7, dust: 1.6, snd: ['S_Blunt', 0.5, 0.7] }, Doorknocker: { w: 1.6, k: 1.3, roll: 1.1, back: 10, heat: 0.22, dust: 0.8, snd: ['S_Blunt', 0.45, 0.72] }, "Dragon's Breath": { w: 1.2, k: 1.3, roll: 1, heat: 0.35, dust: 0.7 },
  Carpenter: { w: 0.4, k: 1.1, roll: 0.12, heat: 0, snd: ['S_Blade', 0.1, 1.7] }, Windfall: { w: 1.1, k: 1.25, roll: 0.8, heat: 0.2, dust: 0.4 }, Thumper: { w: 1.05, k: 1.25, roll: 0.55, back: 8, heat: 0.08, dust: 0.5 },
  'Tesla Coil': { w: 0.6, k: 1.25, roll: 0.35, snd: ['S_Zap', 0.3, 1.2] }, "Will-o'-Wisp": { w: 0.45, k: 1.25, roll: 0.25, snd: ['S_Plasma', 0.16, 1.4] }, 'Hellfire Hose': { w: 0.16, k: 1, roll: 0, heat: 0.012, snd: ['S_Flame', 0.1, 1.2] },
  Buzzsaw: { w: 1, k: 1.15, roll: 0.5, snd: ['S_Saw', 0.25, 1.15] }, Thunderhead: { w: 0.8, k: 1.2, roll: 0.5, snd: ['S_Zap', 0.35, 0.8] }, 'Fan of Knives': { w: 0.6, k: 1.2, roll: 0.5, snd: ['S_Blade', 0.3, 1.25] },
  Intervention: { w: 2, k: 1.25, roll: 1.6, back: 7, heat: 0.6, dust: 1.2, snd: ['S_Blunt', 0.55, 0.62] },
  'Come-Back Kid': { w: 1.2, k: 1.2, roll: 0.5, snd: ['S_Blunt', 0.4, 1.05] }, Whaler: { w: 1.8, k: 1.25, roll: 1.2, dust: 0.5, snd: ['S_Blade', 0.45, 0.65] }, 'Bear Trap': { w: 1.5, k: 1.2, roll: 0.8, snd: ['S_Chain', 0.35, 0.9] },
  'William Tell': { w: 1.5, k: 1.3, roll: 0.7, snd: ['S_Blade', 0.4, 0.75] }, 'Loaded Dice': { w: 1, k: 1.2, roll: 0.5 }, Gusher: { w: 0.18, k: 1, roll: 0 }, 'Old Faithful': { w: 0.3, k: 1, roll: 0.1 },
};
const HAND = { w: 1.2, k: 1, roll: 0, back: 10, heat: 0 }, memo = new Map();
export const touchOf = (W) => { if (!W) return HAND; const n = W.legendOf || W.name; let T = memo.get(n); if (!T) memo.set(n, T = Object.assign({ dust: 0, snd: null }, CLS[W.feelCls || W.cls] || CLS.Rifle, GUN[n] || {})); return T; };
export const CLIMB = 0.58;   // how much of a gun's climb goes on the aim itself
