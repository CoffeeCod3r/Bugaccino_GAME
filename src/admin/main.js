import { callFunction, isLoggedIn, login, logout } from './api.js';
import { drawVideoChart } from './charts.js';
import { createCsv, downloadCsv } from './csv.js';
import { addDays, today, TIME_ZONE } from './format.js';
import { showStats } from './stats.js';
import { loadVideos, setupVideos, showVideos } from './videos.js';

const REFRESH_EVERY = 60_000;
const MAX_DAYS = 400; // tyle przyjmuje baza

const byId = (id) => document.getElementById(id);
const loginForm = byId('login');
const loginError = byId('login-error');
const status = byId('status');
const versionSelect = byId('version');
const dateFrom = byId('date-from');
const dateTo = byId('date-to');

let range = '7';
let tab = 'stats';
let lastLoad = 0; // numer zapytania: spóźniona odpowiedź nie nadpisuje nowszej

setupLogin();
setupFilters();
setupTabs();
setupVideos(load);
showPage();

setInterval(() => {
  if (isLoggedIn() && !document.hidden) load();
}, REFRESH_EVERY);

function showPage(message = '') {
  loginForm.hidden = isLoggedIn();
  byId('panel').hidden = !isLoggedIn();
  loginError.textContent = message;
  if (isLoggedIn()) load();
}

function setupLogin() {
  loginForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const button = loginForm.querySelector('button');
    const { email, password } = Object.fromEntries(new FormData(loginForm));
    button.disabled = true;
    loginError.textContent = '';
    try {
      await login(email, password);
      loginForm.reset();
      showPage();
    } catch (error) {
      if (error.status === 400) loginError.textContent = 'Zły e-mail lub hasło.';
      else if (error.status === 429) loginError.textContent = 'Za dużo prób. Poczekaj chwilę.';
      else loginError.textContent = 'Nie udało się połączyć. Spróbuj ponownie.';
    } finally {
      button.disabled = false;
    }
  });

  byId('logout').addEventListener('click', () => leave());
}

function leave(message) {
  lastLoad++;
  logout();
  showPage(message);
}

function setupFilters() {
  dateTo.value = today();
  dateFrom.value = addDays(today(), -6);

  const buttons = document.querySelectorAll('[data-range]');
  const markRange = () => {
    for (const button of buttons) button.setAttribute('aria-pressed', String(button.dataset.range === range));
    byId('custom-dates').hidden = range !== 'custom';
  };
  for (const button of buttons) {
    button.addEventListener('click', () => {
      range = button.dataset.range;
      markRange();
      load();
    });
  }
  markRange();

  for (const input of [dateFrom, dateTo, versionSelect]) input.addEventListener('change', load);
  byId('refresh').addEventListener('click', load);
  byId('export').addEventListener('click', exportCsv);
}

function setupTabs() {
  const buttons = document.querySelectorAll('[data-tab]');
  for (const button of buttons) {
    button.addEventListener('click', () => {
      tab = button.dataset.tab;
      for (const other of buttons) other.setAttribute('aria-pressed', String(other === button));
      byId('tab-stats').hidden = tab !== 'stats';
      byId('tab-videos').hidden = tab !== 'videos';
      load();
    });
  }
}

// Dni w czasie polskim. Zakres kończący się dziś sięga do teraz.
function getDays() {
  if (range !== 'custom') return { from: addDays(today(), 1 - Number(range)), to: today() };
  const { value: from } = dateFrom;
  const { value: to } = dateTo;
  if (!from || !to || from > to) throw new Error('Data „od” musi być przed datą „do”.');
  if (from > today()) throw new Error('Ten zakres jeszcze się nie zaczął.');
  if (addDays(from, MAX_DAYS - 1) < to) throw new Error(`Zakres może mieć najwyżej ${MAX_DAYS} dni.`);
  return { from, to };
}

function getParams() {
  const { from, to } = getDays();
  return {
    p_from: `${from} 00:00 ${TIME_ZONE}`,
    p_to: to >= today() ? new Date().toISOString() : `${addDays(to, 1)} 00:00 ${TIME_ZONE}`,
    p_version: versionSelect.value || null,
  };
}

async function load() {
  const number = ++lastLoad;
  showStatus('Wczytuję…');
  try {
    const [stats, videos] = await Promise.all([
      callFunction('bugaccino_admin_stats', getParams()),
      tab === 'videos' ? loadVideos() : null,
    ]);
    if (number !== lastLoad) return;
    showVersions(stats.all_versions);
    if (videos) {
      showVideos(videos);
      drawVideoChart(stats.daily, videos);
    } else {
      showStats(stats);
    }
    showStatus(`Dane z ${new Date().toLocaleTimeString('pl-PL', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}`);
  } catch (error) {
    if (number === lastLoad) showError(error);
  }
}

async function exportCsv() {
  const button = byId('export');
  button.disabled = true;
  try {
    const { from, to } = getDays();
    const runs = await callFunction('bugaccino_admin_runs', getParams());
    if (runs.length) downloadCsv(`bugaccino_${from}_${to}.csv`, createCsv(runs));
    showStatus(runs.length ? `Zapisano rundy: ${runs.length}` : 'Brak rund w tym zakresie');
  } catch (error) {
    showError(error);
  } finally {
    button.disabled = false;
  }
}

function showError(error) {
  if (!isLoggedIn()) showPage('Sesja wygasła. Zaloguj się ponownie.');
  else if (error.code === '42501') leave('To konto nie ma dostępu do panelu.');
  else showStatus(error instanceof TypeError ? 'Brak połączenia. Spróbuję ponownie za minutę.' : error.message, true);
}

function showStatus(text, isError = false) {
  status.textContent = text;
  status.classList.toggle('error', isError);
}

function showVersions(versions) {
  // Bez potrzeby nie ruszamy listy, bo odświeżenie zamknęłoby ją w trakcie wybierania.
  if (versions.length + 1 === versionSelect.length && versions.every((version, i) => versionSelect[i + 1].value === version)) return;
  const selected = versionSelect.value;
  const options = versions.map((version) => new Option(version, version));
  versionSelect.replaceChildren(new Option('Wszystkie wersje', ''), ...options);
  versionSelect.value = versions.includes(selected) ? selected : '';
}
