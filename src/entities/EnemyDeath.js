import Phaser from 'phaser';

// Animacja śmierci buga. Ma własną pulę, więc sam bug od razu wraca do gry.
export class EnemyDeath extends Phaser.GameObjects.Sprite {
  constructor(scene) {
    super(scene, 0, 0, 'fx');
    this.on('animationcomplete', () => this.setActive(false).setVisible(false));
  }

  show(enemy) {
    this.setPosition(enemy.x, enemy.y);
    this.setActive(true).setVisible(true);
    this.play(`${enemy.config.sprite}-death-south`);
  }
}
