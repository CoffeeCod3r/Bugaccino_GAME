import { supabase } from '../data/supabase.js';

// Logowanie i zapytania do Supabase. Dostęp do danych sprawdza baza (RLS), nie ta strona.
// Sesja jest w sessionStorage, więc zamknięcie karty wylogowuje.

const SESSION_KEY = 'bugaccino_admin';

let session = JSON.parse(sessionStorage.getItem(SESSION_KEY) ?? 'null');
let refreshing = null;

export function isLoggedIn() {
  return Boolean(session);
}

export async function login(email, password) {
  saveSession(await getToken('password', { email, password }));
}

export async function logout() {
  const token = session?.token;
  saveSession(null);
  if (!token) return;
  // Kończy tylko tę sesję, inne urządzenia zostają zalogowane.
  await fetch(`${supabase.url}/auth/v1/logout?scope=local`, {
    method: 'POST',
    headers: { apikey: supabase.publicKey, Authorization: `Bearer ${token}` },
  }).catch(() => {});
}

export function callFunction(name, params = {}) {
  return request(`rpc/${name}`, 'POST', params);
}

export async function request(path, method, body) {
  if (session && session.expiresAt < Date.now() + 60_000) await refreshSession();
  if (!session) throw apiError(401);

  const response = await fetch(`${supabase.url}/rest/v1/${path}`, {
    method,
    headers: {
      apikey: supabase.publicKey,
      Authorization: `Bearer ${session.token}`,
      'Content-Type': 'application/json',
    },
    body: body && JSON.stringify(body),
  });
  const text = await response.text();
  if (response.ok) return text ? JSON.parse(text) : null;

  if (response.status === 401) saveSession(null);
  throw apiError(response.status, text);
}

// Kilka zapytań naraz czeka na jedno odświeżenie, bo token odświeżania jest jednorazowy.
function refreshSession() {
  const old = session;
  refreshing ??= getToken('refresh_token', { refresh_token: old.refreshToken })
    .then((value) => session === old && saveSession(value), (error) => {
      if (session === old && error.status >= 400 && error.status < 500 && error.status !== 429) saveSession(null);
      throw error;
    })
    .finally(() => (refreshing = null));
  return refreshing;
}

async function getToken(type, body) {
  const response = await fetch(`${supabase.url}/auth/v1/token?grant_type=${type}`, {
    method: 'POST',
    headers: { apikey: supabase.publicKey, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!response.ok) throw apiError(response.status, await response.text());
  const data = await response.json();
  return {
    token: data.access_token,
    refreshToken: data.refresh_token,
    expiresAt: Date.now() + data.expires_in * 1000,
  };
}

function saveSession(value) {
  session = value;
  if (value) sessionStorage.setItem(SESSION_KEY, JSON.stringify(value));
  else sessionStorage.removeItem(SESSION_KEY);
}

// status to kod HTTP, code to kod błędu bazy, np. 42501 (brak dostępu).
function apiError(status, text = '') {
  const error = new Error(`Błąd serwera (${status})`);
  error.status = status;
  try {
    error.code = JSON.parse(text).code;
  } catch {
    // odpowiedź nie jest w JSON
  }
  return error;
}
