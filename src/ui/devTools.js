import { enemies } from '../data/enemies.js';
import { upgrades } from '../data/upgrades.js';

const STRESS_ENEMIES = 150;
const HORDE = 20;

// Tylko w trybie deweloperskim: licznik klatek na sekundę i liczba bugów na dole ekranu.
// Klawisz B wypuszcza naraz 20 bugów 404, klawisz F chowa licznik (do nagrań).
// Adres z ?stress uruchamia test obciążenia: stale 150 bugów, wszystkie ulepszenia, kubek niezniszczalny.
export function setupDevTools(game) {
  const label = document.createElement('div');
  label.id = 'fps';
  document.body.append(label);

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    if (event.code === 'KeyF') label.hidden = !label.hidden;
    const scene = game.scene.getScene('GameScene');
    if (event.code === 'KeyB' && scene?.scene.isActive() && !scene.isOver) spawnHorde(scene);
  });

  const isStress = new URLSearchParams(location.search).has('stress');
  setInterval(() => {
    const scene = game.scene.getScene('GameScene');
    const isPlaying = scene?.scene.isActive();
    if (isPlaying && isStress) stress(scene);

    const count = isPlaying ? scene.enemies.countActive() : 0;
    label.textContent = `${Math.round(game.loop.actualFps)} kl./s, bugi: ${count}`;
  }, 250);
}

function spawnHorde(scene) {
  const config = enemies.find(({ id }) => id === 'bug-404');
  for (let i = 0; i < HORDE; i++) {
    const { x, y } = scene.randomEdgePoint(config.size);
    scene.enemies.get()?.spawn(config, x, y, 0);
  }
}

function stress(scene) {
  for (const { id, maxLevel } of upgrades) scene.player.upgrades[id] = maxLevel;
  scene.player.invulnerable = Infinity;
  scene.elapsed = Math.min(scene.elapsed, 200);

  for (let count = scene.enemies.countActive(); count < STRESS_ENEMIES; count++) {
    const { x, y } = scene.randomEdgePoint(enemies[0].size);
    scene.enemies.get()?.spawn(enemies[0], x, y, 2);
  }
}
