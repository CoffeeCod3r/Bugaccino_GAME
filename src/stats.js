import { supabase } from './data/supabase.js';
import { VERSION } from './data/version.js';

// Anonimowe statystyki: losowy identyfikator i zdarzenia z gry, wysyłane paczkami.
// Pola każdego zdarzenia sprawdza baza (supabase/migrations), więc nowe pole trzeba dodać też tam.

const PLAYER_KEY = 'bugaccino_pid';
const OFF_KEY = 'bugaccino_stats_off';
const SEND_EVERY = 15_000;
const MAX_QUEUE = 200;

// Lokalnie statystyki działają tylko z ?stats w adresie, żeby testy nie mieszały się z danymi graczy.
const isAvailable =
  Boolean(supabase.url && supabase.publicKey) &&
  (import.meta.env.PROD || new URLSearchParams(location.search).has('stats'));

let isOff = read(OFF_KEY) === '1';
let playerId;
let sessionId;
let queue = [];
let isSending = false;
let run = 0;
let readRun = null; // funkcja zwracająca { time, kills, level } trwającej rundy

export function setupStats() {
  if (!isAvailable) return;
  if (!isOff) startSession();

  setInterval(() => send(), SEND_EVERY);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) leave();
  });
  window.addEventListener('pagehide', () => send(true));
}

export function areStatsAvailable() {
  return isAvailable;
}

export function areStatsOff() {
  return isOff;
}

export function setStatsOff(value) {
  isOff = value;
  write(OFF_KEY, value ? '1' : null);
  if (value) {
    // Wyłączenie kasuje też identyfikator i to, co czekało na wysłanie.
    queue = [];
    write(PLAYER_KEY, null);
  } else {
    startSession();
  }
}

export function track(type, data = {}) {
  if (!isAvailable || isOff) return;
  if (queue.length >= MAX_QUEUE) queue.shift();
  queue.push({ player_id: playerId, session_id: sessionId, version: VERSION, type, data });
}

export function startRun(readState) {
  run += 1;
  readRun = readState;
  track('run_start', { run });
}

// details: { result, killer, upgrades }
export function endRun(details) {
  if (!readRun) return;
  track('run_end', { run, ...readRun(), ...details });
  readRun = null;
}

export function trackInRun(type, data) {
  track(type, { run, ...data });
}

function startSession() {
  playerId = read(PLAYER_KEY) ?? randomId();
  write(PLAYER_KEY, playerId);
  sessionId = randomId();
  run = 0;
  readRun = null; // runda zaczęta przed włączeniem statystyk się nie liczy
  track('session_start', describeVisit());
}

function leave() {
  if (readRun) track('page_hidden', { run, ...readRun() });
  send(true);
}

// isLeaving: strona się zamyka, keepalive pozwala dokończyć wysyłkę.
async function send(isLeaving = false) {
  if (queue.length === 0 || (isSending && !isLeaving)) return;
  const events = queue;
  queue = [];
  isSending = true;
  let isDelivered = false;
  try {
    const response = await fetch(`${supabase.url}/rest/v1/bugaccino_events`, {
      method: 'POST',
      headers: { apikey: supabase.publicKey, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
      body: JSON.stringify(events),
      keepalive: isLeaving,
    });
    // Paczki odrzuconej przez bazę (4xx) nie ponawiamy, bo znów zostałaby odrzucona.
    isDelivered = response.status < 500 && response.status !== 429;
  } catch {
    // Brak sieci albo Supabase nie odpowiada: spróbujemy przy następnej wysyłce.
  }
  isSending = false;
  if (!isDelivered && !isOff) queue = [...events, ...queue].slice(-MAX_QUEUE);
}

function describeVisit() {
  const isTikTok = /tiktok|musical_ly|bytedance|trill/i.test(navigator.userAgent);
  const isTouch = matchMedia('(pointer: coarse)').matches;
  const isSmall = Math.min(screen.width, screen.height) < 600;
  return {
    device: isTouch ? (isSmall ? 'phone' : 'tablet') : 'desktop',
    // W tle przeglądarka potrafi podać ekran 0x0, a baza przyjmuje rozmiar od 1.
    width: Math.round(screen.width || innerWidth) || 1,
    height: Math.round(screen.height || innerHeight) || 1,
    orientation: innerWidth > innerHeight ? 'landscape' : 'portrait',
    language: (navigator.language || 'unknown').replace(/[^A-Za-z0-9-]/g, '-').slice(0, 20),
    source: findSource(isTikTok),
    tiktok_browser: isTikTok,
  };
}

const SOURCES = { tt: 'tiktok', yt: 'youtube', ig: 'instagram' };

// ?src z adresu, potem strona, z której ktoś przyszedł (tylko domena), potem przeglądarka TikToka.
function findSource(isTikTok) {
  const src = new URLSearchParams(location.search).get('src');
  if (Object.hasOwn(SOURCES, src ?? '')) return SOURCES[src];

  const host = document.referrer ? new URL(document.referrer).hostname.replace(/^www\./, '') : '';
  if (host && host !== location.hostname) {
    if (/(^|\.)tiktok\.com$/.test(host)) return 'tiktok';
    if (/(^|\.)(youtube\.com|youtu\.be)$/.test(host)) return 'youtube';
    if (/(^|\.)instagram\.com$/.test(host)) return 'instagram';
    if (/^[a-z0-9.-]{1,100}$/.test(host)) return host;
  }
  return isTikTok ? 'tiktok' : 'direct';
}

// UUID v4. crypto.randomUUID nie działa na starszych iPhone'ach.
function randomId() {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
  return hex.replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/, '$1-$2-$3-$4-$5');
}

function read(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function write(key, value) {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  } catch {
    // Brak dostępu do localStorage: wybór działa do odświeżenia strony.
  }
}
