import Phaser from 'phaser';
import { behaviors } from './behaviors.js';

export const ENEMY_COLOR = 0xd95763;

// Bug z puli: po śmierci jest ukrywany i używany ponownie.
export class Enemy extends Phaser.GameObjects.Rectangle {
  constructor(scene) {
    super(scene, 0, 0, 24, 24, ENEMY_COLOR);
    this.setDepth(1);
  }

  // config: wpis z src/data/enemies.js
  spawn(config, x, y, extraHp) {
    this.config = config;
    this.hp = config.hp + extraHp;
    this.setSize(config.size, config.size);
    this.setPosition(x, y);
    this.setActive(true).setVisible(true);
  }

  move(player, seconds) {
    behaviors[this.config.behavior](this, player, seconds);
  }

  hit(damage) {
    this.hp -= damage;
    if (this.hp <= 0) this.setActive(false).setVisible(false);
  }
}
