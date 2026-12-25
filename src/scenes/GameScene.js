import Phaser from 'phaser';
import { playSound, resumeAudio, suspendAudio } from '../audio.js';
import { balance } from '../data/balance.js';
import { enemies } from '../data/enemies.js';
import { upgrades } from '../data/upgrades.js';
import { Bullet } from '../entities/Bullet.js';
import { Commit } from '../entities/Commit.js';
import { Enemy, ENEMY_COLOR } from '../entities/Enemy.js';
import { EnemyDeath } from '../entities/EnemyDeath.js';
import { Player } from '../entities/Player.js';
import { endRun, startRun, trackInRun } from '../stats.js';
import { Joystick } from '../ui/Joystick.js';
import { fillEndScreen } from '../ui/endScreen.js';
import { showLives, showTime, showXp } from '../ui/hud.js';
import { showScreen } from '../ui/screens.js';
import { clickUpgradeCard, showUpgradeCards } from '../ui/upgradeCards.js';

const TILE = 64;

// Po przycięciu gra nie nadrabia więcej niż tyle sekund, żeby ziarna nie przelatywały przez bugi.
const MAX_STEP = 0.05;

// Jak daleko za krawędzią ekranu bug może zostać, zanim przeniesiemy go bliżej.
const LEFT_BEHIND = 150;

export class GameScene extends Phaser.Scene {
  constructor() {
    super('GameScene');
  }

  create() {
    this.isPaused = false;
    this.isChoosing = false;
    this.isOver = false;
    this.floor = this.createFloor();
    this.player = new Player(this, 0, 0);
    showLives(this.player.lives);

    // Pule: obiekty są używane ponownie zamiast tworzenia nowych, żeby telefon nie zwalniał.
    this.enemies = this.add.group({ classType: Enemy, maxSize: balance.maxEnemies });
    this.enemyDeaths = this.add.group({ classType: EnemyDeath, maxSize: balance.maxEnemyDeaths });
    this.bullets = this.add.group({ classType: Bullet, maxSize: balance.maxBullets });
    this.commits = this.add.group({ classType: Commit, maxSize: balance.maxCommits });
    this.sparks = this.createSparks();
    this.elapsed = 0;
    this.kills = 0;
    showTime(0);
    this.untilSpawn = 0;
    this.untilShot = 0;

    this.level = 1;
    this.xp = 0;
    showXp(this.xp, this.xpNeeded(), this.level);

    this.cameras.main.startFollow(this.player, true);

    this.layout();
    this.scale.on('resize', this.layout, this);
    this.createControls();

    this.events.once('shutdown', () => {
      this.scale.off('resize', this.layout, this);
      this.game.events.off('blur', this.pauseGame, this);
      this.game.events.off('hidden', this.pauseGame, this);
      this.listeners.abort();
      this.joystick.reset();
    });

    this.pickedUpgrades = {}; // { espresso: 2, ... }, do statystyk
    startRun(() => ({ time: Math.floor(this.elapsed), kills: this.kills, level: this.level }));

    showScreen('game');
  }

  createFloor() {
    if (!this.textures.exists('floor')) {
      const graphics = this.make.graphics({}, false);
      graphics.fillStyle(0x2a1d19).fillRect(0, 0, TILE, TILE);
      graphics.fillStyle(0x3a2a24).fillRect(0, 0, TILE, 2).fillRect(0, 0, 2, TILE);
      graphics.generateTexture('floor', TILE, TILE);
      graphics.destroy();
    }
    return this.add.tileSprite(0, 0, TILE, TILE, 'floor');
  }

  // Cząsteczki przy śmierci buga. Jeden emiter dla wszystkich, z limitem dla słabszych telefonów.
  createSparks() {
    if (!this.textures.exists('spark')) {
      const graphics = this.make.graphics({}, false);
      graphics.fillStyle(0xffffff).fillRect(0, 0, 4, 4);
      graphics.generateTexture('spark', 4, 4);
      graphics.destroy();
    }
    return this.add
      .particles(0, 0, 'spark', {
        tint: ENEMY_COLOR,
        speed: { min: 40, max: 130 },
        lifespan: { min: 200, max: 400 },
        alpha: { start: 1, end: 0 },
        maxAliveParticles: 120,
        emitting: false,
      })
      .setDepth(1);
  }

  createControls() {
    this.keys = this.input.keyboard.addKeys('W,A,S,D,UP,LEFT,DOWN,RIGHT');

    // Jeden signal odpina wszystkie zdarzenia HTML, gdy scena się kończy.
    this.listeners = new AbortController();
    const { signal } = this.listeners;
    this.joystick = new Joystick(signal);

    document.getElementById('pause-button').addEventListener('click', () => this.pauseGame(), { signal });
    document.getElementById('resume').addEventListener('click', () => this.resumeGame(), { signal });
    document.getElementById('restart').addEventListener('click', () => this.restartGame(), { signal });
    window.addEventListener(
      'keydown',
      (event) => {
        if (event.repeat || this.isOver) return;
        if (this.isChoosing) clickUpgradeCard(Number(event.key) - 1);
        else if (event.key !== 'Escape') return;
        else if (this.isPaused) this.resumeGame();
        else this.pauseGame();
      },
      { signal },
    );

    // Karta lub aplikacja straciła fokus.
    this.game.events.on('blur', this.pauseGame, this);
    this.game.events.on('hidden', this.pauseGame, this);
  }

  // Dopasowuje widok do ekranu. Zoom jest całkowity, żeby pixel art się nie rozmywał.
  layout() {
    const { width, height } = this.scale;
    const zoom = Math.max(1, Math.round(Math.min(width, height) / balance.viewShortSide));
    this.cameras.main.setZoom(zoom);
    this.viewWidth = width / zoom;
    this.viewHeight = height / zoom;

    // Podłoga większa niż widok, w parzystej liczbie kafelków.
    const cover = (size) => (Math.ceil(size / zoom / (2 * TILE)) + 1) * 2 * TILE;
    this.floor.setSize(cover(width), cover(height));
  }

  update(time, delta) {
    if (this.isOver) return;
    const seconds = Math.min(delta / 1000, MAX_STEP);
    this.elapsed += seconds;
    showTime(this.elapsed);
    if (this.elapsed >= balance.roundTime) {
      this.isOver = true;
      playSound('win');
      endRun({ result: 'win', killer: null, upgrades: this.pickedUpgrades });
      this.showEnd(true);
      return;
    }

    this.player.move(this.readDirection(), seconds);

    // Podłoga idzie za kubkiem skokami o cały kafelek, więc plansza wygląda na nieskończoną.
    this.floor.setPosition(
      Math.round(this.player.x / TILE) * TILE,
      Math.round(this.player.y / TILE) * TILE,
    );

    this.spawnEnemies(seconds);
    this.shoot(seconds);
    this.updateBullets(seconds);
    this.collectCommits(seconds);
    if (this.isPaused) return; // wybór ulepszenia
    this.updateEnemies(seconds);
  }

  spawnEnemies(seconds) {
    this.untilSpawn -= seconds;
    if (this.untilSpawn > 0) return;

    const progress = Math.min(1, this.elapsed / balance.spawnRampTime);
    this.untilSpawn += Phaser.Math.Linear(balance.spawnIntervalStart, balance.spawnIntervalEnd, progress);

    const config = Phaser.Utils.Array.GetRandom(enemies);
    const { x, y } = this.randomEdgePoint(config.size);
    const extraHp = Math.floor(this.elapsed / balance.enemyHpEvery);
    this.enemies.get()?.spawn(config, x, y, extraHp);
  }

  // Losowy punkt tuż za krawędzią ekranu.
  randomEdgePoint(size) {
    const width = this.viewWidth + size;
    const height = this.viewHeight + size;
    let x = Phaser.Math.FloatBetween(-width / 2, width / 2);
    let y = Phaser.Math.FloatBetween(-height / 2, height / 2);

    // Dłuższa krawędź jest losowana częściej, więc bugi rozkładają się równo.
    if (Math.random() * (width + height) < width) y = (Math.sign(y) || 1) * (height / 2);
    else x = (Math.sign(x) || 1) * (width / 2);
    return { x: this.player.x + x, y: this.player.y + y };
  }

  // Czy obiekt jest na ekranie powiększonym z każdej strony o margin.
  isInView(object, margin = 0) {
    return (
      Math.abs(object.x - this.player.x) < this.viewWidth / 2 + margin &&
      Math.abs(object.y - this.player.y) < this.viewHeight / 2 + margin
    );
  }

  shoot(seconds) {
    this.untilShot = Math.max(0, this.untilShot - seconds);
    if (this.untilShot > 0) return;

    const target = this.nearestVisibleEnemy();
    if (!target) return;

    const angle = Phaser.Math.Angle.BetweenPoints(this.player, target);
    const spread = Phaser.Math.DegToRad(balance.sugarSpread);
    const count = this.player.bulletCount;
    for (let i = 0; i < count; i++) {
      // Pociski rozchodzą się wachlarzem, środek wachlarza trafia w cel.
      const offset = (i - (count - 1) / 2) * spread;
      this.bullets.get()?.fire(this.player.x, this.player.y, angle + offset);
    }
    this.untilShot = this.player.shotInterval;
    playSound('shot');
  }

  nearestVisibleEnemy() {
    let nearest = null;
    let nearestDistance = Infinity;
    for (const enemy of this.enemies.getChildren()) {
      if (!enemy.active || !this.isInView(enemy)) continue;
      const distance = Phaser.Math.Distance.BetweenPointsSquared(this.player, enemy);
      if (distance < nearestDistance) {
        nearest = enemy;
        nearestDistance = distance;
      }
    }
    return nearest;
  }

  updateBullets(seconds) {
    for (const bullet of this.bullets.getChildren()) {
      if (!bullet.active) continue;
      bullet.move(seconds);

      const enemy = this.enemies
        .getChildren()
        .find((enemy) => enemy.active && isTouching(bullet, enemy, balance.bulletSize / 2 + enemy.hitRadius));
      if (enemy) {
        enemy.hit(balance.bulletDamage);
        playSound('hit');
        if (!enemy.active) {
          this.kills += 1;
          this.enemyDeaths.get()?.show(enemy, (x, y) => this.sparks.explode(8, x, y));
          this.dropCommit(enemy.x, enemy.y);
        }
      }
      if (enemy || !this.isInView(bullet, balance.bulletSize)) bullet.remove();
    }
  }

  dropCommit(x, y) {
    // Gdy pula jest pełna, przenosimy commit, którego i tak nie widać.
    const commit = this.commits.get() ?? this.commits.getChildren().find((commit) => !this.isInView(commit));
    commit?.drop(x, y);
  }

  collectCommits(seconds) {
    for (const commit of this.commits.getChildren()) {
      if (!commit.active || !commit.collect(this.player, seconds)) continue;

      this.xp += 1;
      const levelUp = this.xp >= this.xpNeeded();
      if (levelUp) {
        this.xp = 0;
        this.level += 1;
      }
      playSound(levelUp ? 'levelUp' : 'commit');
      showXp(this.xp, this.xpNeeded(), this.level);
      if (levelUp) {
        this.offerUpgrades();
        return;
      }
    }
  }

  xpNeeded() {
    return balance.firstLevelXp + (this.level - 1) * balance.extraLevelXp;
  }

  offerUpgrades() {
    const levels = this.player.upgrades;
    const available = upgrades.filter(({ id, maxLevel }) => levels[id] < maxLevel);
    if (available.length === 0) {
      this.player.heal();
      showLives(this.player.lives);
      return;
    }

    this.isChoosing = true;
    this.stopGame('levelup');
    showUpgradeCards(Phaser.Utils.Array.Shuffle(available).slice(0, 3), levels, (id) => {
      this.player.upgrade(id);
      this.pickedUpgrades[id] = (this.pickedUpgrades[id] ?? 0) + 1;
      trackInRun('upgrade_picked', { id, level: this.level });
      this.isChoosing = false;
      this.resumeGame();
    });
  }

  updateEnemies(seconds) {
    for (const enemy of this.enemies.getChildren()) {
      if (!enemy.active) continue;
      enemy.move(this.player, seconds);

      // Kubek jest szybszy od bugów. Te zostawione daleko wracają na krawędź ekranu.
      if (!this.isInView(enemy, LEFT_BEHIND)) {
        const { x, y } = this.randomEdgePoint(enemy.config.size);
        enemy.setPosition(x, y);
      }

      if (isTouching(enemy, this.player, enemy.hitRadius + balance.playerHitRadius)) {
        const livesBefore = this.player.lives;
        if (!this.player.hit()) continue;

        this.cameras.main.shake(150, 0.006);
        showLives(this.player.lives);
        if (this.player.lives <= 0) {
          this.loseGame(enemy.config.id);
          return;
        }
        // Trafienie przyjęte przez tarczę Latte brzmi łagodniej niż utrata życia.
        playSound(this.player.lives < livesBefore ? 'hurt' : 'hit');
      }
    }
  }

  // killer: id buga, który zabrał ostatnie życie
  loseGame(killer) {
    this.isOver = true;
    endRun({ result: 'lose', killer, upgrades: this.pickedUpgrades });
    playSound('lose');
    for (const enemy of this.enemies.getChildren()) enemy.anims.pause();
    this.player.die(() => this.time.delayedCall(400, () => this.showEnd(false)));
  }

  showEnd(isWin) {
    fillEndScreen(isWin, { time: Math.floor(this.elapsed), kills: this.kills });
    this.stopGame('end');
    document.getElementById('restart').focus();
  }

  readDirection() {
    const { W, A, S, D, UP, LEFT, DOWN, RIGHT } = this.keys;
    const x = (D.isDown || RIGHT.isDown) - (A.isDown || LEFT.isDown);
    const y = (S.isDown || DOWN.isDown) - (W.isDown || UP.isDown);
    if (x === 0 && y === 0) return this.joystick.direction;

    // Po skosie nie może być szybciej niż na wprost.
    const length = Math.hypot(x, y);
    return { x: x / length, y: y / length };
  }

  pauseGame() {
    if (this.isPaused || this.isOver) return;
    this.stopGame('pause');
    suspendAudio();
    document.getElementById('resume').focus();
  }

  restartGame() {
    resumeAudio();
    this.scene.restart();
  }

  stopGame(screen) {
    this.isPaused = true;
    this.joystick.reset();
    this.scene.pause();
    showScreen(screen);
  }

  resumeGame() {
    this.isPaused = false;
    resumeAudio();
    // Klawisz puszczony w trakcie pauzy zostałby inaczej „wciśnięty”.
    this.input.keyboard.resetKeys();
    this.scene.resume();
    showScreen('game');
  }
}

function isTouching(a, b, distance) {
  return Phaser.Math.Distance.BetweenPointsSquared(a, b) < distance * distance;
}
