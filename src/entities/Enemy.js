import Phaser from 'phaser';
import { behaviors } from './behaviors.js';
import { facingFrom } from './facing.js';

export const ENEMY_COLOR = 0xd95763;
const FLASH_TIME = 0.08;

// Bug z puli: po śmierci jest ukrywany i używany ponownie.
export class Enemy extends Phaser.GameObjects.Sprite {
  constructor(scene) {
    super(scene, 0, 0, 'fx');
    this.setDepth(1);
  }

  // config: wpis z src/data/enemies.js
  spawn(config, x, y, extraHp) {
    this.config = config;
    this.hp = config.hp + extraHp;
    this.setPosition(x, y);
    this.setActive(true).setVisible(true);
    this.flash = 0;
    this.clearTint().setTintMode(Phaser.TintModes.MULTIPLY);
    this.play(`${config.sprite}-walk-south`);
  }

  move(player, seconds) {
    const { x, y } = this;
    behaviors[this.config.behavior](this, player, seconds);
    if (this.x !== x || this.y !== y) {
      const facing = facingFrom({ x: this.x - x, y: this.y - y });
      this.play(`${this.config.sprite}-walk-${facing}`, true);
    }

    if (this.flash > 0) {
      this.flash -= seconds;
      if (this.flash <= 0) this.clearTint().setTintMode(Phaser.TintModes.MULTIPLY);
    }
  }

  hit(damage) {
    this.hp -= damage;
    if (this.hp <= 0) {
      this.setActive(false).setVisible(false);
      return;
    }
    this.flash = FLASH_TIME;
    this.setTint(0xffffff).setTintMode(Phaser.TintModes.FILL);
  }
}
