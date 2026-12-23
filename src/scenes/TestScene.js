import Phaser from 'phaser';
import { VERSION } from '../data/version.js';

// Scena testowa: pokazuje, że silnik działa. W kroku 1.1 zastąpi ją ekran startowy.
export class TestScene extends Phaser.Scene {
  constructor() {
    super('TestScene');
  }

  create() {
    this.mug = this.add.rectangle(0, 0, 32, 32, 0xd9a066);
    this.label = this.add
      .text(0, 0, `Bugaccino v${VERSION}`, {
        fontFamily: 'monospace',
        fontSize: '20px',
        color: '#f5e6d3',
      })
      .setOrigin(0.5);

    this.tweens.add({ targets: this.mug, angle: 360, duration: 3000, repeat: -1 });

    this.layout();
    this.scale.on('resize', this.layout, this);
    this.events.once('shutdown', () => this.scale.off('resize', this.layout, this));
  }

  layout() {
    const x = Math.round(this.scale.width / 2);
    const y = Math.round(this.scale.height / 2);
    this.mug.setPosition(x, y - 24);
    this.label.setPosition(x, y + 24);
  }
}
