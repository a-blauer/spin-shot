// The Descent's own progression. Two things are earned by going down, and neither is raw power:
//   machines   account-wide helpers opened by rank, that give you more say over the next run
//   ascension  the gun that carried a winning run is marked, once per difficulty; each mark opens a choice for that gun
import * as THREE from 'three';
import { Meta } from './meta.js';

// Machines: account-wide helpers that appear in the Descent, opened by rank (see RANKS in meta.js). The old deeds are gone.
export const MACHINES = [
  { id: 'compressor', name: 'The Compressor', short: 'A second bench every third room: spend scrap to rank a part up.', text: 'Every third room a second bench stands by the workbench. Spend scrap there to raise any of your gun parts a rank (I to II for 6 scrap, II to III for 12), on a gun or in your bag.' },
  { id: 'showcase', name: 'The Showcase', short: 'The mystery box shows two guns, and you take the one you want.', text: 'The mystery box turns up two guns instead of one, side by side, and you take the one you want.' },
  { id: 'recycler', name: 'The Recycler', short: 'Break parts into scrap; spend scrap to make the part you want.', text: 'At every workbench: break gun parts in your bag down into scrap (more for higher ranks), and spend 8 scrap on a rank I part of any family you have unlocked.' },
  { id: 'fortune', name: 'The Fortune Teller', short: 'Reroll the parts in your bag, or trade two for one of the next rank.', text: 'At every workbench: each room, reroll a part in your bag into another family of the same rank (once each), or give up two parts of a rank for a random one of the next rank.' },
  { id: 'fusion', name: 'Compressor: Fusion', short: 'Two elements at rank II on one gun wake their duo.', text: 'A gun carrying two elements (Fire, Frost, Blood, Shock) both at rank II or higher wakes the duo of those two: Steam Vent, Plasma Arc, Boiling Blood, Storm Cloud, Black Ice or Hemorrhage. Nothing to craft: it is simply on.' },
  { id: 'crucible', name: 'Compressor: Crucible', short: 'Three elements at rank II on one gun wake a trio.', text: 'A gun carrying three elements at rank II or higher wakes their trio instead of a duo: Tempest, Thermal Shock, Bloodstorm or Black Lightning. Each trio is earned by a challenge.' },
];
export const machine = (id) => Meta.machineOn(id);
export const machinesHeld = () => MACHINES.filter((M) => machine(M.id)).map((M) => M.id);

// a gun evolves by being used: kills with it, in this run
export const EVO_NEED = [30, 90, 180, 300];
export const ROMAN = ['', 'I', 'II', 'III', 'IV'];

// ascension: 1 Carried, 2 Tempered, 3 Attuned
export const ASC = [
  { name: 'Tempered', text: 'Choose its temper at any workbench: one strength traded for another.' },
  { name: 'Attuned', text: 'Bind it to an element at any workbench: its hits carry it.' },
  { name: 'Crowned', text: 'It takes one more part than any other gun, and evolves a third faster.' },
];
export const TEMPERS = [
  { id: '', name: 'Balanced', text: 'As it came.', mods: [] },
  { id: 'quick', name: 'Quick', text: '+18% fire rate, -12% damage', mods: [['FireRate', 0.18], ['Damage', -0.12]] },
  { id: 'heavy', name: 'Heavy', text: '+20% damage, -14% fire rate', mods: [['Damage', 0.2], ['FireRate', -0.14]] },
  { id: 'deep', name: 'Deep', text: '+40% magazine, -15% reload speed', mods: [['MagSize', 0.4], ['ReloadSpeed', -0.15]] },
  { id: 'keen', name: 'Keen', text: '+12% crit chance, -10% damage', mods: [['CritChance', 0.12], ['Damage', -0.1]] },
  { id: 'light', name: 'Light', text: '+25% reload speed, -20% magazine', mods: [['ReloadSpeed', 0.25], ['MagSize', -0.2]] },
];
export const ATTUNES = [
  { id: '', name: 'None', text: 'No element.', col: null },
  { id: 'ember', name: 'Ember', text: 'Hits can set the target alight.', col: [1, 0.5, 0.15], hex: '#ff7a1a' },
  { id: 'frost', name: 'Frost', text: 'Hits can chill and slow the target.', col: [0.55, 0.85, 1], hex: '#7fd8ff' },
  { id: 'storm', name: 'Storm', text: 'Hits can arc to two enemies nearby.', col: [0.65, 0.6, 1], hex: '#9a8cff' },
  { id: 'venom', name: 'Venom', text: 'Hits can poison the target.', col: [0.5, 0.9, 0.35], hex: '#8fe08a' },
];
export const temperOf = (name) => (Meta.asc(name) >= 1 ? TEMPERS.find((T) => T.id === (Meta.ascPick(name).temper || '')) || TEMPERS[0] : TEMPERS[0]);
export const attuneOf = (name) => (Meta.asc(name) >= 2 ? ATTUNES.find((A) => A.id === (Meta.ascPick(name).attune || '')) || ATTUNES[0] : ATTUNES[0]);
export const crowned = (name) => Meta.asc(name) >= 3;   // Ascension III
// what an attuned gun does to the thing it hits (about one hit in six, weighed by how much of a shot the hit was)
export function attuneHit(p, E, A, dealt, procCoef, at) {
  if (!A || !A.id || E.dead || Math.random() >= 0.18 * Math.max(0.1, procCoef)) return;
  const G = p.game;
  if (A.id === 'ember') E.applyBurn(Math.max(6, dealt * 0.4), 3);
  else if (A.id === 'frost') { E.applySlow(0.4, 2.5); if (G.time - (E.frFx || -9) > 0.7) { E.frFx = G.time; G.fx.frostBurst(E.pos, 70); } }
  else if (A.id === 'venom') E.applyBleed(dealt * 0.5);
  else if (A.id === 'storm') {
    let k = 0; for (const O of G.enemies) { if (O === E || O.dead || O.emerging || O.pos.distanceTo(E.pos) > 600) continue; if (k++ >= 2) break; G.fx.arc(at || E.pos, O.pos, A.col); p.dealDamage(O, dealt * 0.4, O.pos, new THREE.Vector3(), false, 0, true, 0, 0, 0, 0, A.col); }
  }
}
