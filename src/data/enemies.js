// Bugi. behavior to nazwa funkcji z src/entities/behaviors.js,
// sprite to nazwa atlasu z public/assets, size to wielkość grafiki w pikselach świata (trafienia liczą się
// w trochę mniejszym kole, enemyHitbox w balance.js), author to nick autora.
// abilities to nazwy zdolności z src/entities/abilities.js, np. ['blink'] (gotowa, na razie wyłączona).
export const enemies = [
  {
    id: 'bug-404',
    name: 'Bug 404',
    speed: 65,
    hp: 2,
    size: 16,
    behavior: 'chase',
    sprite: 'bug-404',
    abilities: [],
    author: 'coffeecod3r',
  },
];
