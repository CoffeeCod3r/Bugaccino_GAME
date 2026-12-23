import Phaser from 'phaser';
import { playFacing } from './facing.js';

// Animacja śmierci buga. Ma własną pulę, więc sam bug od razu wraca do gry.
export class EnemyDeath extends Phaser.GameObjects.Sprite {
  constructor(scene) {
    super(scene, 0, 0, 'fx');
    this.setDepth(1);
    this.on('animationcomplete', () => {
      this.setActive(false).setVisible(false);
      this.onEnd(this.x, this.y);
    });
  }

  // onEnd(x, y): wywoływane, gdy animacja się skończy
  show(enemy, onEnd) {
    this.onEnd = onEnd;
    this.setPosition(enemy.x, enemy.y);
    this.setActive(true).setVisible(true);
    this.stop();
    playFacing(this, enemy.config.sprite, 'death', enemy.facing);
  }
}
