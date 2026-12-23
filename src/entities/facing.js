// Kierunek z dominującej osi ruchu.
export function facingFrom({ x, y }) {
  if (Math.abs(x) >= Math.abs(y)) return x > 0 ? 'east' : 'west';
  return y > 0 ? 'south' : 'north';
}
