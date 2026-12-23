import { balance } from './balance.js';

// Ulepszenia. Poziomy trzyma kubek (player.upgrades[id]), a ich działanie jest w src/entities/Player.js.
// author to nick autora pomysłu, pokazywany na karcie.
export const upgrades = [
  {
    id: 'espresso',
    name: 'Espresso',
    description: 'Szybsze strzały',
    maxLevel: balance.espressoMaxLevel,
    author: 'coffeecod3r',
  },
  {
    id: 'latte',
    name: 'Latte',
    description: 'Tarcza z pianki blokuje 1 trafienie',
    maxLevel: balance.latteMaxLevel,
    author: 'coffeecod3r',
  },
  {
    id: 'sugar',
    name: 'Cukier',
    description: '+1 pocisk',
    maxLevel: balance.sugarMaxLevel,
    author: 'coffeecod3r',
  },
];
