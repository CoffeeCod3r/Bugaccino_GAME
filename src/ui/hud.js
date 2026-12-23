import { balance } from '../data/balance.js';

export function showLives(lives) {
  const element = document.getElementById('lives');
  element.setAttribute('aria-label', `Życia: ${lives}`);
  element.replaceChildren(
    ...Array.from({ length: balance.lives }, (_, index) => {
      const cup = document.createElement('span');
      cup.textContent = '☕';
      cup.classList.toggle('lost', index >= lives);
      return cup;
    }),
  );
}

export function showXp(xp, needed, level) {
  document.getElementById('xp-fill').style.width = `${(xp / needed) * 100}%`;
  document.getElementById('xp-label').textContent = `Poziom ${level}`;
}

export function showTime(seconds) {
  document.getElementById('time').textContent = formatTime(seconds);
}

// 125 → „2:05”
export function formatTime(seconds) {
  const whole = Math.floor(seconds);
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`;
}
