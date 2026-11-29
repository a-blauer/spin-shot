// The Descent's own progression. Two things are earned by going down, and neither is raw power:
//   machines   account-wide helpers opened by rank, that give you more say over the next run
//   ascension  the gun that carried a winning run is marked, once per difficulty; each mark opens a choice for that gun
import * as THREE from 'three';
import { Meta } from './meta.js';

// Machines: account-wide helpers that appear in the Descent, opened by rank (see RANKS in meta.js). The old deeds are gone.
export const MACHINES = [
  { id: 'compressor', name: 'The Compressor', short: 'Press two parts at V into one slot, and each gains a pressed effect.', text: 'After every room the Compressor stands by the workbench. Two parts at level V press into one: it takes a single slot, keeps what both parts do, and each part gains its pressed effect.' },
  { id: 'showcase', name: 'The Showcase', short: 'The mystery box shows two guns, and you take the one you want.', text: 'The mystery box turns up two guns instead of one, side by side, and you take the one you want.' },
  { id: 'fortune', name: 'The Fortune Teller', short: 'Reroll the parts in your bag, or trade two for one a level higher.', text: 'At every workbench: each room, reroll a part in your bag into another kind at the same level (once each), or give up two parts of one level for a random part a level higher.' },
  { id: 'fusion', name: 'Compressor: Fusion', short: 'Elements react: one element on an enemy carrying another sets off their duo.', text: 'An element going off on an enemy that is already burning, chilled, bleeding or shocked from another element sets off the duo of the two: Steam Vent, Plasma Arc, Boiling Blood, Storm Cloud, Black Ice or Hemorrhage. Carry guns with different elements and switch between them.' },
  { id: 'crucible', name: 'Compressor: Crucible', short: 'An enemy carrying two other elements reacts as a trio.', text: 'An element going off on an enemy that carries the statuses of two other elements sets off their trio instead of a duo: Tempest, Thermal Shock, Bloodstorm or Black Lightning. Each trio is earned by a challenge.' },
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
  if (p.react) p.react({ ember: 'fire', frost: 'ice', storm: 'shock', venom: 'blood' }[A.id], E, dealt * 0.5);   // an attuned gun's element reacts like any other
  if (A.id === 'ember') E.applyBurn(Math.max(6, dealt * 0.4), 3);
  else if (A.id === 'frost') { E.applySlow(0.4, 2.5); if (G.time - (E.frFx || -9) > 0.7) { E.frFx = G.time; G.fx.frostBurst(E.pos, 70); } }
  else if (A.id === 'venom') E.applyBleed(dealt * 0.5);
  else if (A.id === 'storm') {
    let k = 0; for (const O of G.enemies) { if (O === E || O.dead || O.emerging || O.pos.distanceTo(E.pos) > 600) continue; if (k++ >= 2) break; G.fx.arc(at || E.pos, O.pos, A.col); p.dealDamage(O, dealt * 0.4, O.pos, new THREE.Vector3(), false, 0, true, 0, 0, 0, 0, A.col); }
  }
}
