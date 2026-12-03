import * as SecureStore from 'expo-secure-store';
import { API_URL } from '../config';

let tokens = null;
let expiredHandler = null;
let refreshing = null;

export const getTokens = () => tokens;
export const onSessionExpired = (fn) => {
  expiredHandler = fn;
};

export async function loadTokens() {
  try {
    const raw = await SecureStore.getItemAsync('caju_tokens');
    tokens = raw ? JSON.parse(raw) : null;
  } catch {
    tokens = null;
  }
  return tokens;
}

export async function saveTokens(r) {
  tokens = { accessToken: r.accessToken, refreshToken: r.refreshToken };
  try {
    await SecureStore.setItemAsync('caju_tokens', JSON.stringify(tokens));
  } catch {}
}

export async function clearTokens() {
  tokens = null;
  try {
    await SecureStore.deleteItemAsync('caju_tokens');
  } catch {}
}

async function send(path, { method = 'GET', body, auth = true, timeout = 20000 } = {}) {
  const headers = { 'Content-Type': 'application/json', Accept: 'application/json' };
  if (auth && tokens?.accessToken) headers.Authorization = `Bearer ${tokens.accessToken}`;
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeout);
  try {
    return await fetch(API_URL + path, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: ctrl.signal,
    });
  } catch (e) {
    const err = new Error(
      e?.name === 'AbortError'
        ? 'O servidor demorou para responder. Tente de novo.'
        : 'Sem conexão com o servidor. Confira a internet e tente de novo.'
    );
    err.network = true;
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

async function refresh() {
  if (!tokens?.refreshToken) return false;
  if (!refreshing) {
    refreshing = (async () => {
      try {
        const res = await send('/auth/refresh', {
          method: 'POST',
          body: { refreshToken: tokens.refreshToken },
          auth: false,
        });
        if (!res.ok) return false;
        await saveTokens(await res.json());
        return true;
      } catch {
        return false;
      } finally {
        refreshing = null;
      }
    })();
  }
  return refreshing;
}

export async function api(path, opts = {}) {
  let res = await send(path, opts);
  if (res.status === 401 && opts.auth !== false && tokens?.refreshToken) {
    const ok = await refresh();
    if (ok) {
      res = await send(path, opts);
    } else {
      await clearTokens();
      if (expiredHandler) expiredHandler();
    }
  }
  if (res.status === 204) return null;
  let data = null;
  try {
    data = await res.json();
  } catch {}
  if (!res.ok) {
    const err = new Error(data?.message || 'Algo deu errado. Tente de novo.');
    err.status = res.status;
    err.fields = data?.fields || null;
    throw err;
  }
  return data;
}
