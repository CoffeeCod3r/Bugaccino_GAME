import {
  ArcElement,
  BarController,
  BarElement,
  CategoryScale,
  Chart,
  DoughnutController,
  Legend,
  LinearScale,
  LineController,
  LineElement,
  PointElement,
  Tooltip,
} from 'chart.js';
import { formatDay, formatName, formatNumber, formatTime } from './format.js';

Chart.register(
  ArcElement, BarController, BarElement, CategoryScale, DoughnutController, Legend,
  LinearScale, LineController, LineElement, PointElement, Tooltip,
);

const CARD = '#2a1d19';
const CREAM = '#f5e6d3';
const COFFEE = '#c98544';
const GREEN = '#55b81f';
const BLUE = '#3d8fe0';
const VIOLET = '#8f74e8';
const PINK = '#d9569b';

// Kolor należy do nazwy, więc nie zmienia się po zmianie filtrów.
// Sąsiednie kolory są sprawdzone pod kątem daltonizmu, nie zmieniaj kolejności.
const DEVICES = { phone: GREEN, desktop: BLUE, tablet: COFFEE };
const SOURCES = { tiktok: GREEN, youtube: BLUE, instagram: COFFEE, direct: VIOLET, other: PINK };

Chart.defaults.color = '#c4ad98';
Chart.defaults.font.family = 'system-ui, sans-serif';
Chart.defaults.maintainAspectRatio = false;
Chart.defaults.animation = false;
Chart.defaults.plugins.legend.labels.color = CREAM;
Chart.defaults.plugins.legend.labels.boxWidth = 12;
Chart.defaults.plugins.legend.labels.boxHeight = 12;
Chart.defaults.plugins.tooltip.backgroundColor = '#1b1210';
Chart.defaults.plugins.tooltip.borderColor = '#d9a066';
Chart.defaults.plugins.tooltip.borderWidth = 1;

const charts = {};

export function drawCharts(stats) {
  drawLines('chart-daily', stats.daily, [
    { label: 'Gracze', key: 'players', color: GREEN },
    { label: 'Rundy', key: 'runs', color: BLUE },
  ]);
  drawDoughnut('chart-devices', stats.devices, DEVICES);
  drawDoughnut('chart-sources', groupSources(stats.sources), SOURCES);
  drawBars('chart-upgrades', sortedEntries(stats.upgrades), 'Wybrane', true);
  drawBars('chart-killers', sortedEntries(stats.killers), 'Przegrane rundy', true);
  drawBars('chart-versions', versionEntries(stats.versions), 'Rundy', true);
  drawBars('chart-lengths', lengthEntries(stats.histogram), 'Rundy', false);
}

// Gracze dzień po dniu i pionowe linie w dniach publikacji filmów.
export function drawVideoChart(daily, videos) {
  drawLines('chart-videos', daily, [{ label: 'Gracze', key: 'players', color: GREEN }], videos);
}

function drawLines(id, daily, series, videos = []) {
  const videosOn = (index) => videos.filter((video) => video.published_on === daily[index]?.day);
  draw(id, daily.some((day) => series.some(({ key }) => day[key] > 0)), {
    type: 'line',
    data: {
      labels: daily.map(({ day }) => formatDay(day)),
      datasets: series.map(({ label, key, color }) => ({
        label,
        data: daily.map((day) => day[key]),
        borderColor: color,
        backgroundColor: color,
        borderWidth: 2,
        pointRadius: daily.length < 15 ? 4 : 0,
        pointHoverRadius: 5,
      })),
    },
    options: {
      interaction: { mode: 'index', intersect: false },
      layout: { padding: { top: videos.length ? 18 : 0 } },
      scales: countScales('x', 'y'),
      plugins: {
        legend: { display: series.length > 1 },
        tooltip: {
          callbacks: {
            afterBody: ([item]) =>
              videosOn(item.dataIndex).map(
                (video) => `Film #${video.number}: ${formatNumber(video.views)} wyświetleń`,
              ),
          },
        },
      },
    },
    plugins: [
      {
        id: 'videos',
        beforeDatasetsDraw({ ctx, chartArea, scales }) {
          ctx.save();
          ctx.strokeStyle = '#d9a066';
          ctx.fillStyle = CREAM;
          ctx.textAlign = 'center';
          ctx.font = '12px system-ui, sans-serif';
          ctx.setLineDash([4, 4]);
          daily.forEach((_, index) => {
            const label = videosOn(index).map((video) => `#${video.number}`).join(' ');
            if (!label) return;
            const x = scales.x.getPixelForValue(index);
            ctx.beginPath();
            ctx.moveTo(x, chartArea.top);
            ctx.lineTo(x, chartArea.bottom);
            ctx.stroke();
            ctx.fillText(label, x, chartArea.top - 6);
          });
          ctx.restore();
        },
      },
    ],
  });
}

function drawDoughnut(id, counts, colors) {
  const keys = Object.keys(colors).filter((key) => counts[key]);
  const total = keys.reduce((sum, key) => sum + counts[key], 0);
  const percent = (key) => `${Math.round((100 * counts[key]) / total)}%`;
  draw(id, total > 0, {
    type: 'doughnut',
    data: {
      // Procent w legendzie, żeby nie trzeba było zgadywać z koloru i kąta.
      labels: keys.map((key) => `${key === 'other' ? 'Inne' : formatName(key)} ${percent(key)}`),
      datasets: [
        {
          data: keys.map((key) => counts[key]),
          backgroundColor: keys.map((key) => colors[key]),
          borderColor: CARD,
          borderWidth: 2,
        },
      ],
    },
    options: {
      cutout: '60%',
      plugins: {
        legend: { position: 'bottom' },
        tooltip: { callbacks: { label: (item) => ` Wejścia: ${formatNumber(item.raw)}` } },
      },
    },
  });
}

function drawBars(id, entries, label, isHorizontal) {
  draw(id, entries.length > 0, {
    type: 'bar',
    data: {
      labels: entries.map(([name]) => name),
      datasets: [
        { label, data: entries.map(([, count]) => count), backgroundColor: COFFEE, borderRadius: 4, maxBarThickness: 24 },
      ],
    },
    options: {
      indexAxis: isHorizontal ? 'y' : 'x',
      scales: isHorizontal ? countScales('y', 'x') : countScales('x', 'y'),
      plugins: { legend: { display: false } },
    },
  });
}

function countScales(nameAxis, countAxis) {
  return {
    [nameAxis]: { grid: { display: false }, ticks: { maxRotation: 0, autoSkip: nameAxis === 'x' } },
    [countAxis]: { beginAtZero: true, grid: { color: '#3d2b25' }, ticks: { precision: 0 } },
  };
}

function draw(id, hasData, config) {
  const canvas = document.getElementById(id);
  canvas.parentElement.classList.toggle('empty', !hasData);
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', describe(canvas, config));
  charts[id]?.destroy();
  charts[id] = new Chart(canvas, config);
}

function describe(canvas, { data }) {
  const title = canvas.closest('article').querySelector('h2').textContent;
  const values = data.labels.map((name, index) => `${name}: ${data.datasets.map((set) => set.data[index]).join(' / ')}`);
  return `${title}. ${values.join(', ')}`;
}

function groupSources(sources) {
  const groups = {};
  for (const [name, count] of Object.entries(sources)) {
    const key = name in SOURCES ? name : 'other';
    groups[key] = (groups[key] ?? 0) + count;
  }
  return groups;
}

function sortedEntries(counts) {
  return Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([id, count]) => [formatName(id), count]);
}

// Najnowsza wersja na górze.
function versionEntries(counts) {
  return Object.entries(counts)
    .sort((a, b) => b[0].localeCompare(a[0], 'pl', { numeric: true }))
    .slice(0, 10);
}

// Baza pomija puste przedziały, a na wykresie mają być widoczne.
function lengthEntries(histogram) {
  const last = Math.max(-30, ...histogram.map(({ from }) => from));
  const entries = [];
  for (let from = 0; from <= last; from += 30) {
    entries.push([formatTime(from), histogram.find((bin) => bin.from === from)?.runs ?? 0]);
  }
  return entries;
}
