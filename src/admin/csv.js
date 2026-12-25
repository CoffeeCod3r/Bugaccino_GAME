import { TIME_ZONE } from './format.js';

const COLUMNS = [
  ['data', (run) => new Date(run.started_at).toLocaleString('sv-SE', { timeZone: TIME_ZONE })],
  ['gracz', (run) => run.player_id],
  ['sesja', (run) => run.session_id],
  ['runda', (run) => run.run],
  ['wersja', (run) => run.version],
  ['urzadzenie', (run) => run.device],
  ['zrodlo', (run) => run.source],
  ['czas_s', (run) => run.seconds],
  ['bugi', (run) => run.kills],
  ['poziom', (run) => run.level],
  ['wynik', (run) => run.result ?? 'niedokonczona'],
  ['zabojca', (run) => run.killer],
  ['ulepszenia', (run) => run.upgrades],
];

// Jeden wiersz = jedna runda. Średnik i znacznik BOM, żeby polski Excel dobrze otworzył plik.
export function createCsv(runs) {
  const lines = [COLUMNS.map(([name]) => name), ...runs.map((run) => COLUMNS.map(([, value]) => value(run)))];
  return '\ufeff' + lines.map((line) => line.map(escape).join(';')).join('\r\n');
}

export function downloadCsv(name, text) {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([text], { type: 'text/csv' }));
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 10_000);
}

function escape(value) {
  let text = String(value ?? '');
  // Excel traktuje taki tekst jak formułę, a dane w bazie mógł wpisać każdy.
  if (/^[=+\-@]/.test(text)) text = `'${text}`;
  return /[;"\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}
