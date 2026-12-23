import Phaser from 'phaser';
import { enemies } from '../data/enemies.js';
import { ANIMATIONS, DIRECTIONS } from '../data/animations.js';

// Wczytuje grafiki i tworzy animacje.
export class PreloadScene extends Phaser.Scene {
  constructor() {
    super('PreloadScene');
  }

  preload() {
    this.load.setPath(`${import.meta.env.BASE_URL}assets/`);
    this.characters = [...new Set(['mug', ...enemies.map(({ sprite }) => sprite)])];
    for (const name of [...this.characters, 'fx']) this.load.atlas(name, `${name}.png`, `${name}.json`);
  }

  create() {
    for (const name of this.characters) this.createAnimations(name);

    // Podgląd wszystkich animacji pod adresem z ?anims, tylko w trybie deweloperskim.
    if (import.meta.env.DEV && new URLSearchParams(location.search).has('anims')) {
      import('./AnimationPreviewScene.js').then(({ AnimationPreviewScene }) => {
        this.scene.add('AnimationPreviewScene', AnimationPreviewScene, true);
      });
      return;
    }
    this.scene.start('StartScene');
  }

  // Tworzy animacje <atlas>-<animacja>-<kierunek>, np. mug-walk-east. Brakujące w atlasie pomija.
  createAnimations(atlas) {
    const names = this.textures.get(atlas).getFrameNames();
    for (const [animation, { frameRate, loop }] of Object.entries(ANIMATIONS)) {
      for (const direction of DIRECTIONS) {
        const prefix = `${atlas}_${animation}_${direction}_`;
        const count = names.filter((name) => name.startsWith(prefix)).length;
        if (count === 0) continue;
        this.anims.create({
          key: `${atlas}-${animation}-${direction}`,
          frames: this.anims.generateFrameNames(atlas, { prefix, start: 0, end: count - 1 }),
          frameRate,
          repeat: loop ? -1 : 0,
        });
      }
    }
  }
}
