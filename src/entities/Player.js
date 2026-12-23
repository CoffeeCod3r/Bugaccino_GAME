import Phaser from 'phaser';
import { balance } from '../data/balance.js';
import { upgrades } from '../data/upgrades.js';

const FLASH_TIME = 100;

// Kubek. Klatki mają 40x40, sama postać ok. 24x24, dlatego trafienia liczymy z playerHitRadius.
export class Player extends Phaser.GameObjects.Sprite {
  constructor(scene, x, y) {
    super(scene, x, y, 'mug');
    scene.add.existing(this);
    this.setDepth(2);

    this.lives = balance.lives;
    this.invulnerable = 0;
    // Poziomy ulepszeń: { espresso: 0, latte: 0, ... }
    this.upgrades = Object.fromEntries(upgrades.map(({ id }) => [id, 0]));

    this.shield = scene.add.circle(x, y, 20).setDepth(2).setVisible(false);

    // Squash and stretch przy ruchu, niezależny od klatek animacji.
    this.wobble = scene.tweens.add({
      targets: this,
      scaleX: { from: 1.05, to: 0.96 },
      scaleY: { from: 0.95, to: 1.05 },
      duration: 150,
      yoyo: true,
      repeat: -1,
      paused: true,
    });

    this.facing = 'south';
    this.animate('idle');
  }

  get shotInterval() {
    return balance.shotInterval / (1 + balance.espressoSpeedup) ** this.upgrades.espresso;
  }

  get bulletCount() {
    return 1 + this.upgrades.sugar;
  }

  upgrade(id) {
    this.upgrades[id] += 1;
    this.drawShield();
  }

  // direction: { x, y } o długości od 0 do 1
  move(direction, seconds) {
    this.x += direction.x * balance.playerSpeed * seconds;
    this.y += direction.y * balance.playerSpeed * seconds;
    this.shield.setPosition(this.x, this.y);

    const isMoving = direction.x !== 0 || direction.y !== 0;
    if (isMoving) this.facing = facingFrom(direction);
    this.setWobble(isMoving);
    if (!this.isBeingHit()) this.animate(isMoving ? 'walk' : 'idle');

    // Po trafieniu kubek miga, dopóki jest nietykalny.
    this.invulnerable = Math.max(0, this.invulnerable - seconds);
    this.setAlpha(Math.floor(this.invulnerable * 10) % 2 === 1 ? 0.3 : 1);
  }

  // Zwraca true, jeśli trafienie się liczyło (kubek nie był nietykalny).
  hit() {
    if (this.invulnerable > 0) return false;
    this.invulnerable = balance.invulnerableTime;

    // Poziom Latte to liczba warstw tarczy. Trafienie zużywa warstwę zamiast życia.
    if (this.upgrades.latte > 0) this.upgrades.latte -= 1;
    else this.lives -= 1;
    this.drawShield();

    this.animate('hit');
    this.setTint(0xffffff).setTintMode(Phaser.TintModes.FILL);
    this.scene.time.delayedCall(FLASH_TIME, () => this.clearTint().setTintMode(Phaser.TintModes.MULTIPLY));
    return true;
  }

  heal() {
    this.lives = Math.min(balance.lives, this.lives + 1);
  }

  // Animacja śmierci, potem onComplete.
  die(onComplete) {
    this.setWobble(false);
    this.setAlpha(1);
    this.animate('death');
    this.once('animationcomplete', onComplete);
  }

  // Zaczyna animację w bieżącym kierunku. Ta sama animacja nie zaczyna się od nowa.
  animate(name) {
    this.play(`mug-${name}-${this.facing}`, true);
  }

  isBeingHit() {
    return this.anims.isPlaying && this.anims.getName().startsWith('mug-hit');
  }

  setWobble(isOn) {
    if (isOn) {
      this.wobble.resume();
    } else {
      this.wobble.pause();
      this.setScale(1);
    }
  }

  // Pianka wokół kubka, grubsza przy każdej warstwie.
  drawShield() {
    const layers = this.upgrades.latte;
    this.shield.setVisible(layers > 0).setStrokeStyle(layers * 2, 0xffffff);
  }
}

// Kierunek z dominującej osi ruchu.
function facingFrom({ x, y }) {
  if (Math.abs(x) >= Math.abs(y)) return x > 0 ? 'east' : 'west';
  return y > 0 ? 'south' : 'north';
}
