import Phaser from 'phaser';
import { TestScene } from './scenes/TestScene.js';

new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  backgroundColor: '#1b1210',
  pixelArt: true,
  scale: {
    mode: Phaser.Scale.RESIZE,
  },
  scene: [TestScene],
});
