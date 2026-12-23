import Phaser from 'phaser';
import { balance } from '../data/balance.js';

// Commit (XP) z puli, zostaje po bugu. Zielony jak na wykresie aktywności GitHuba.
export class Commit extends Phaser.GameObjects.Rectangle {
  constructor(scene) {
    super(scene, 0, 0, 10, 10, 0x6abe30);
  }

  drop(x, y) {
    this.setPosition(x, y);
    this.setActive(true).setVisible(true);
  }

  // Leci do kubka, gdy ten jest blisko. Zwraca true, gdy został zebrany.
  collect(player, seconds) {
    const x = player.x - this.x;
    const y = player.y - this.y;
    const distance = Math.hypot(x, y);
    if (distance > balance.commitPickupRadius) return false;

    const step = balance.commitSpeed * seconds;
    if (distance <= step + balance.playerHitRadius) {
      this.setActive(false).setVisible(false);
      return true;
    }
    this.x += (x / distance) * step;
    this.y += (y / distance) * step;
    return false;
  }
}
