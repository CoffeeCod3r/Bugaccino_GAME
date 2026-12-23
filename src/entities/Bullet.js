import Phaser from 'phaser';
import { balance } from '../data/balance.js';

// Ziarno kawy z puli.
export class Bullet extends Phaser.GameObjects.Rectangle {
  constructor(scene) {
    super(scene, 0, 0, balance.bulletSize, balance.bulletSize, 0xf5e6d3);
    this.setDepth(1);
  }

  fire(x, y, angle) {
    this.velocityX = Math.cos(angle) * balance.bulletSpeed;
    this.velocityY = Math.sin(angle) * balance.bulletSpeed;
    this.setPosition(x, y);
    this.setActive(true).setVisible(true);
  }

  move(seconds) {
    this.x += this.velocityX * seconds;
    this.y += this.velocityY * seconds;
  }

  remove() {
    this.setActive(false).setVisible(false);
  }
}
