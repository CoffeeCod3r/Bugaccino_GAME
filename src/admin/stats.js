import { drawCharts } from './charts.js';
import { element, formatDateTime, formatName, formatNumber, formatTime } from './format.js';
import { createTable } from './table.js';

// Zakładka „Statystyki”: kafelki, lejek, mapa godzin i tabela rund. Wykresy są w charts.js.

const TILES = [
  { key: 'players', label: 'Gracze' },
  { key: 'sessions', label: 'Sesje' },
  { key: 'runs', label: 'Rundy' },
  { key: 'play_seconds', label: 'Godziny grania', text: (seconds) => formatNumber(seconds / 3600) },
  { key: 'avg_run_seconds', label: 'Średnia runda', text: formatTime },
  { key: 'returned_pct', label: 'Wraca następnego dnia', text: (value) => `${formatNumber(value)}%`, isPercent: true },
  { key: 'coffee_clicks', label: 'Kliknięcia ☕' },
];

const STEPS = [
  { key: 'visit', label: 'Wejście' },
  { key: 'run', label: 'Start rundy' },
  { key: 'minute', label: 'Przeżyta minuta' },
  { key: 'boss', label: 'Boss' },
  { key: 'win', label: 'Wygrana' },
];

const DAYS = ['Pn', 'Wt', 'Śr', 'Cz', 'Pt', 'Sb', 'Nd'];

const showRuns = createTable(
  document.getElementById('runs'),
  [
    { label: 'Kiedy', value: (run) => run.started_at, text: (run) => formatDateTime(run.started_at) },
    { label: 'Czas', value: (run) => run.seconds, text: (run) => formatTime(run.seconds) },
    { label: 'Wersja', value: (run) => run.version, text: (run) => run.version },
    { label: 'Urządzenie', value: (run) => formatName(run.device), text: (run) => formatName(run.device) },
    { label: 'Źródło', value: (run) => formatName(run.source), text: (run) => formatName(run.source) },
    { label: 'Wynik', value: resultName, text: resultName },
    { label: 'Bugi', value: (run) => run.kills, text: (run) => formatNumber(run.kills) },
    { label: 'Poziom', value: (run) => run.level, text: (run) => formatNumber(run.level) },
    { label: 'Koniec przez', value: endCause, text: endCause },
  ],
  'Brak rund w tym zakresie',
);

export function showStats(stats) {
  showTiles(stats.kpi, stats.kpi_previous);
  showFunnel(stats.funnel);
  showHeatmap(stats.heatmap);
  drawCharts(stats);
  showRuns(stats.recent_runs);
}

// Runda bez wyniku trwa albo gracz zamknął stronę.
export function resultName({ result }) {
  return result ? formatName(result) : 'Niedokończona';
}

function endCause({ result, killer }) {
  if (!result) return 'Zamknięta strona';
  return result === 'win' ? 'Koniec czasu' : formatName(killer);
}

function showTiles(kpi, previous) {
  document.getElementById('tiles').replaceChildren(
    ...TILES.map(({ key, label, text = formatNumber, isPercent }) => {
      const tile = element('div', 'tile');
      const change = describeChange(kpi[key], previous[key], isPercent);
      const changeNode = element('div', `tile-change ${change.direction}`, change.text);
      if (previous[key] !== null) changeNode.title = `Poprzednio: ${text(previous[key])}`;
      tile.append(
        element('div', 'tile-label', label),
        element('div', 'tile-value', kpi[key] === null ? '–' : text(kpi[key])),
        changeNode,
      );
      return tile;
    }),
  );
}

// Zmiana względem poprzedniego okresu. Dla wartości w procentach to różnica w punktach procentowych.
function describeChange(value, previous, isPercent) {
  if (value === null) return { direction: '', text: isPercent ? 'Wynik po 2 dniach' : 'Brak danych' };
  if (previous === null || (previous === 0 && value > 0)) return { direction: '', text: 'Wcześniej brak danych' };
  const change = Math.round(isPercent ? value - previous : previous ? (100 * (value - previous)) / previous : 0);
  const unit = isPercent ? ' p.p.' : '%';
  if (change === 0) return { direction: '', text: `→ 0${unit}` };
  return change > 0
    ? { direction: 'up', text: `↑ ${formatNumber(change)}${unit}` }
    : { direction: 'down', text: `↓ ${formatNumber(-change)}${unit}` };
}

function showFunnel(funnel) {
  let previous = null;
  const items = STEPS.map(({ key, label }) => {
    const count = funnel[key];
    // Dopóki w grze nie ma bossa, ten krok nie jest odpadnięciem graczy.
    const isSkipped = key === 'boss' && count === 0;
    const lost = previous ? Math.round(100 * (1 - count / previous)) : 0;
    let drop = '';
    if (isSkipped) drop = 'nikt jeszcze nie spotkał';
    else if (previous) drop = lost >= 0 ? `odpada ${lost}%` : '';

    const text = element('div', 'step-text');
    text.append(element('span', '', `${label}: ${formatNumber(count)}`), element('span', 'step-drop', drop));
    const track = element('div', 'step-track');
    const fill = element('div', 'step-fill');
    fill.style.width = `${funnel.visit ? Math.min(100, (100 * count) / funnel.visit) : 0}%`;
    track.append(fill);
    const item = element('li');
    item.append(text, track);
    if (!isSkipped) previous = count;
    return item;
  });
  document.getElementById('funnel').replaceChildren(...items);
}

function showHeatmap(heatmap) {
  const note = document.getElementById('heatmap-note');
  const counts = new Map(heatmap.map(({ dow, hour, sessions }) => [`${dow}-${hour}`, sessions]));
  const max = Math.max(1, ...counts.values());
  const defaultNote = 'Wejścia na stronę, czas polski. Im jaśniej, tym więcej. Dotknij pola, aby zobaczyć liczbę.';
  note.textContent = defaultNote;

  const cells = [element('span')];
  for (let hour = 0; hour < 24; hour++) cells.push(element('span', 'hour', hour % 3 ? '' : String(hour)));
  DAYS.forEach((day, index) => {
    cells.push(element('span', 'day', day));
    for (let hour = 0; hour < 24; hour++) {
      const count = counts.get(`${index + 1}-${hour}`) ?? 0;
      const cell = element('div', 'cell');
      const text = `${day}, ${hour}:00–${hour + 1}:00, wejścia: ${formatNumber(count)}`;
      cell.style.background = count
        ? `color-mix(in oklab, #8dff4a ${Math.round(20 + (80 * count) / max)}%, #1b1210)`
        : '#1b1210';
      cell.title = text;
      cell.addEventListener('click', () => (note.textContent = text));
      cells.push(cell);
    }
  });
  document.getElementById('heatmap').replaceChildren(...cells);
}
