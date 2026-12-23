import { loadBest, saveIfBest } from '../bestScore.js';
import { formatTime } from './hud.js';

// Wypełnia ekran końca i zapisuje rekord. score: { time, kills }, czas w pełnych sekundach.
export function fillEndScreen(isWin, score) {
  const isRecord = saveIfBest(score);
  const best = loadBest() ?? score;

  setText('end-title', isWin ? 'Kod obroniony!' : 'Kubek się wylał');
  setText('end-time', formatTime(score.time));
  setText('end-kills', score.kills);
  setText('end-best', isRecord ? 'Nowy rekord!' : `Rekord: ${formatTime(best.time)}, bugi: ${best.kills}`);
}

function setText(id, text) {
  document.getElementById(id).textContent = text;
}
