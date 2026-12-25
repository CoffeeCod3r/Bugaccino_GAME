import Phaser from 'phaser';
import { VERSION } from './data/version.js';
import { PreloadScene } from './scenes/PreloadScene.js';
import { StartScene } from './scenes/StartScene.js';
import { GameScene } from './scenes/GameScene.js';
import { fitScreen, screenSize } from './ui/fitScreen.js';
import { setupIdeas } from './ui/ideas.js';
import { setupLinks } from './ui/links.js';
import { setupMuteButtons } from './ui/muteButtons.js';
import { setupStatsNotice } from './ui/statsNotice.js';
import { setupStats } from './stats.js';

document.getElementById('version').textContent = `Bugaccino v${VERSION}`;
setupIdeas();
setupLinks();
setupMuteButtons();
setupStats();
setupStatsNotice();

const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  backgroundColor: '#1b1210',
  pixelArt: true,
  audio: {
    // Dźwiękiem zajmuje się src/audio.js.
    noAudio: true,
  },
  scale: {
    // Rozmiar płótna ustawia fitScreen, a na ekranie rozciąga je CSS.
    mode: Phaser.Scale.NONE,
    ...screenSize(),
  },
  callbacks: {
    postBoot: fitScreen,
  },
  fps: {
    // Wygładzanie czasu klatek spowalniało grę na urządzeniach z 30 kl./s.
    smoothStep: false,
  },
  scene: [PreloadScene, StartScene, GameScene],
});

// Tylko w trybie deweloperskim: podgląd stanu gry w konsoli i licznik FPS.
if (import.meta.env.DEV) {
  window.game = game;
  import('./ui/devTools.js').then(({ setupDevTools }) => setupDevTools(game));
}
