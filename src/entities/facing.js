// Kierunek z dominującej osi ruchu.
export function facingFrom({ x, y }) {
  if (Math.abs(x) >= Math.abs(y)) return x > 0 ? 'east' : 'west';
  return y > 0 ? 'south' : 'north';
}

const MIRROR = { east: 'west', west: 'east' };

// Puszcza animację w danym kierunku. Gdy jej brakuje, używa odbicia w poziomie albo innego kierunku.
export function playFacing(sprite, atlas, animation, facing) {
  const find = (direction) => {
    const key = `${atlas}-${animation}-${direction}`;
    return sprite.scene.anims.exists(key) ? key : null;
  };
  const exact = find(facing);
  const mirrored = exact ? null : find(MIRROR[facing]);
  const key = exact ?? mirrored ?? find('south') ?? find('east') ?? find('west') ?? find('north');
  sprite.setFlipX(mirrored !== null);
  if (key) sprite.play(key, true);
}
