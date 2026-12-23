export const DIRECTIONS = ['south', 'north', 'east', 'west'];

// Animacje postaci. Klatki w atlasie nazywają się <atlas>_<animacja>_<kierunek>_<nr>.
// loop: true = w pętli, false = raz
export const ANIMATIONS = {
  idle: { frameRate: 8, loop: true },
  walk: { frameRate: 10, loop: true },
  hit: { frameRate: 12, loop: false },
  death: { frameRate: 8, loop: false },
};
