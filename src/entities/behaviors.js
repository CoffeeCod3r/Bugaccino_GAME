// Zachowania bugów, wybierane polem behavior w src/data/enemies.js.
// Każda funkcja przesuwa buga o jedną klatkę; seconds to czas tej klatki.
export const behaviors = {
  // Idzie prosto do kubka.
  chase(enemy, player, seconds) {
    const x = player.x - enemy.x;
    const y = player.y - enemy.y;
    const distance = Math.hypot(x, y) || 1;
    enemy.x += (x / distance) * enemy.config.speed * seconds;
    enemy.y += (y / distance) * enemy.config.speed * seconds;
  },
};
