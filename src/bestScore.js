const KEY = 'bugaccino_best';

// Najlepszy wynik: { time, kills }. Liczy się czas, a przy równym czasie liczba bugów.
// Zapis może być zablokowany (np. tryb prywatny), wtedy gra działa bez rekordu.
export function loadBest() {
  try {
    const best = JSON.parse(localStorage.getItem(KEY));
    return Number.isFinite(best?.time) && Number.isFinite(best?.kills) ? best : null;
  } catch {
    return null;
  }
}

// Zapisuje wynik, jeśli jest lepszy od poprzedniego. Zwraca true, gdy rekord się zapisał.
export function saveIfBest(score) {
  const best = loadBest();
  const isBetter = !best || score.time > best.time || (score.time === best.time && score.kills > best.kills);
  if (!isBetter) return false;
  try {
    localStorage.setItem(KEY, JSON.stringify(score));
    return true;
  } catch {
    return false;
  }
}
