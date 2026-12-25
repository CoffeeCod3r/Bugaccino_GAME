import { enemies } from '../data/enemies.js';
import { upgrades } from '../data/upgrades.js';

export const TIME_ZONE = 'Europe/Warsaw';

const numberFormat = new Intl.NumberFormat('pl-PL', { maximumFractionDigits: 1 });
const dateTimeFormat = new Intl.DateTimeFormat('pl-PL', {
  timeZone: TIME_ZONE,
  day: '2-digit',
  month: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
});

const names = {
  phone: 'Telefon',
  desktop: 'Komputer',
  tablet: 'Tablet',
  tiktok: 'TikTok',
  youtube: 'YouTube',
  instagram: 'Instagram',
  direct: 'Bezpośrednio',
  win: 'Wygrana',
  lose: 'Przegrana',
};
for (const { id, name } of [...enemies, ...upgrades]) names[id] = name;

export const formatNumber = (value) => numberFormat.format(value);
export const formatDateTime = (value) => dateTimeFormat.format(new Date(value));
export const formatName = (id) => names[id] ?? id ?? '';

// 95 -> '1:35'
export function formatTime(seconds) {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}

// '2026-12-25' -> '25.12'
export function formatDay(day) {
  return `${day.slice(8, 10)}.${day.slice(5, 7)}`;
}

// Dzień w Polsce jako '2026-12-25'.
export function today() {
  return new Date().toLocaleDateString('sv-SE', { timeZone: TIME_ZONE });
}

export function addDays(day, count) {
  const date = new Date(`${day}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + count);
  return date.toISOString().slice(0, 10);
}

// Element z tekstem. Zawsze textContent, bo dane w bazie mógł wpisać każdy.
export function element(tag, className = '', text = '') {
  const node = document.createElement(tag);
  if (className) node.className = className;
  node.textContent = text;
  return node;
}
