import Phaser from 'phaser';
import { balance } from '../data/balance.js';
import { abilities } from './abilities.js';
import { behaviors } from './behaviors.js';
import { facingFrom, playFacing } from './facing.js';

// Kolor cząsteczek po śmierci buga.
export const ENEMY_COLOR = 0xb8f818;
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
    this.hitRadius = (config.size / 2) * balance.enemyHitbox;
    // Losowy wiek na start, żeby zdolności bugów nie działały wszystkie w tej samej chwili.
    this.age = Math.random() * 10;
    this.setPosition(x, y);
    this.setActive(true).setVisible(true).setAlpha(1);
    this.flash = 0;
    this.clearTint().setTintMode(Phaser.TintModes.MULTIPLY);
    this.face('south');
  }

  face(facing) {
    this.facing = facing;
    playFacing(this, this.config.sprite, 'walk', facing);
  }

  move(player, seconds) {
    const { x, y } = this;
    behaviors[this.config.behavior](this, player, seconds);
    if (this.x !== x || this.y !== y) {
      const facing = facingFrom({ x: this.x - x, y: this.y - y });
      if (facing !== this.facing) this.face(facing);
    }

    this.age += seconds;
    for (const name of this.config.abilities) abilities[name](this, this.age);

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
