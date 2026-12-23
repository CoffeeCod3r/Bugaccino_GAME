import { sounds } from './data/sounds.js';

const KEY = 'bugaccino_muted';

// Najwięcej nut naraz, żeby przy tłumie bugów nie było hałasu ani spadku płynności.
const MAX_NOTES = 8;

let context = null;
let playingNotes = 0;
let muted = loadMuted();
const lastPlayed = {};

// Trzeba wywołać w reakcji na dotknięcie lub kliknięcie: inaczej przeglądarka (np. na iPhonie) nie włączy dźwięku.
export function resumeAudio() {
  try {
    context ??= new AudioContext();
    context.resume().catch(() => {});
  } catch {
    // Przeglądarka bez Web Audio: gra działa bez dźwięku.
  }
}

export function suspendAudio() {
  context?.suspend().catch(() => {});
}

export function playSound(name) {
  if (muted || context?.state !== 'running') return;

  const { notes, minGap = 0, important = false } = sounds[name];
  const now = context.currentTime;
  if (now - (lastPlayed[name] ?? -Infinity) < minGap) return;
  if (!important && playingNotes >= MAX_NOTES) return;

  lastPlayed[name] = now;
  for (const note of notes) {
    playingNotes += 1;
    playNote(context, note).onended = () => {
      playingNotes -= 1;
    };
  }
}

export function playNote(audioContext, { wave, from, to, at, duration, volume }) {
  const start = audioContext.currentTime + at;
  const end = start + duration;

  const oscillator = audioContext.createOscillator();
  oscillator.type = wave;
  oscillator.frequency.setValueAtTime(from, start);
  oscillator.frequency.exponentialRampToValueAtTime(to, end);

  // Krótkie narastanie i łagodne wyciszenie, żeby nie było trzasków.
  const gain = audioContext.createGain();
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.005);
  gain.gain.exponentialRampToValueAtTime(0.0001, end);

  oscillator.connect(gain).connect(audioContext.destination);
  oscillator.start(start);
  oscillator.stop(end);
  return oscillator;
}

export function isMuted() {
  return muted;
}

export function setMuted(value) {
  muted = value;
  try {
    localStorage.setItem(KEY, value ? '1' : '0');
  } catch {
    // Brak dostępu do localStorage: wybór zadziała tylko do odświeżenia strony.
  }
}

function loadMuted() {
  try {
    return localStorage.getItem(KEY) === '1';
  } catch {
    return false;
  }
}

// Cisza, gdy karta lub aplikacja jest w tle.
window.addEventListener('blur', suspendAudio);
window.addEventListener('focus', () => {
  if (context) resumeAudio();
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) suspendAudio();
  else if (context) resumeAudio();
});
