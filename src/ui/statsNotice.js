import { areStatsAvailable, areStatsOff, setStatsOff } from '../stats.js';

// Informacja o statystykach na ekranie startowym, z wyłącznikiem.
export function setupStatsNotice() {
  if (!areStatsAvailable()) return;
  const text = document.getElementById('stats-text');
  const button = document.getElementById('stats-toggle');

  const refresh = () => {
    text.textContent = areStatsOff()
      ? 'Statystyki są wyłączone.'
      : 'Gra zbiera anonimowe statystyki, żeby ją ulepszać.';
    button.textContent = areStatsOff() ? 'Włącz statystyki' : 'Wyłącz statystyki';
  };
  button.addEventListener('click', () => {
    setStatsOff(!areStatsOff());
    refresh();
  });
  refresh();
  document.getElementById('stats-notice').hidden = false;
}
