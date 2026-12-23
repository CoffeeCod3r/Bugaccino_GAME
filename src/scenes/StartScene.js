import Phaser from 'phaser';
import { resumeAudio } from '../audio.js';
import { showScreen } from '../ui/screens.js';

export class StartScene extends Phaser.Scene {
  constructor() {
    super('StartScene');
  }

  create() {
    showScreen('start');
    document.getElementById('start').addEventListener('click', () => this.startGame(), { once: true });
  }

  startGame() {
    // iPhone pozwala włączyć dźwięk tylko w odpowiedzi na dotknięcie.
    resumeAudio();
    this.scene.start('GameScene');
  }
}
