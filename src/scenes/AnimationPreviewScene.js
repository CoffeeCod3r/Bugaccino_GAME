import Phaser from 'phaser';
import { ANIMATIONS, DIRECTIONS } from '../data/animations.js';

// Tryb deweloperski: wszystkie animacje postaci naraz. ?anims pokazuje kubek, ?anims=bug buga.
// Animacje jednorazowe (hit, death) powtarzają się tu po krótkiej przerwie.
export class AnimationPreviewScene extends Phaser.Scene {
  create() {
    this.draw();
    this.scale.on('resize', this.draw, this);
  }

  draw() {
    this.children.removeAll(true);
    const atlas = new URLSearchParams(location.search).get('anims') || 'mug';
    const ratio = window.devicePixelRatio;
    const animations = Object.keys(ANIMATIONS);
    const cellWidth = this.scale.width / DIRECTIONS.length;
    const cellHeight = this.scale.height / animations.length;
    const zoom = Math.max(1, Math.floor(Math.min(cellWidth / 40, (cellHeight - 20 * ratio) / 40)));

    animations.forEach((animation, row) => {
      DIRECTIONS.forEach((direction, column) => {
        const key = `${atlas}-${animation}-${direction}`;
        if (!this.anims.exists(key)) return;
        const x = Math.round((column + 0.5) * cellWidth);
        const y = Math.round((row + 0.5) * cellHeight);
        const repeatDelay = ANIMATIONS[animation].loop ? 0 : 700;
        this.add
          .sprite(x, y - 8 * ratio, atlas)
          .setScale(zoom)
          .play({ key, repeat: -1, repeatDelay });
        this.add
          .text(x, y + zoom * 20 - 6 * ratio, `${animation} ${direction}`, { fontFamily: 'monospace', fontSize: `${12 * ratio}px` })
          .setOrigin(0.5, 0);
      });
    });
  }
}
