/**
 * Talking to the Wyzcon Worlds API (jamilton08/wyzcon-api).
 *
 * The address comes from VITE_API_URL at build time and defaults to the live API. The teacher's
 * sign-in is a token kept in this browser and sent in a header. It is not the grading key:
 * signing out, or losing it, loses nothing.
 */
export const API = String(import.meta.env.VITE_API_URL || 'https://api.wyzcon.com').replace(/\/+$/, '');

const TOKEN = 'wyz:teacher-token';
export const token = {
  get: () => { try { return localStorage.getItem(TOKEN); } catch { return null; } },
  set: (t) => { try { localStorage.setItem(TOKEN, t); } catch { /* private window: stays signed in until the tab closes */ } memory = t; },
  clear: () => { try { localStorage.removeItem(TOKEN); } catch { /* nothing to clear */ } memory = null; },
};
let memory = null;

export class ApiError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}

/** call('POST', '/api/assignments/', { world }) -> the answer's JSON, or throws ApiError with the server's own words. */
export async function call(method, path, body) {
  const headers = {};
  const t = memory || token.get();
  if (t) headers.Authorization = 'Bearer ' + t;
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  let res;
  try {
    res = await fetch(API + path, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
  } catch {
    throw new ApiError(0, 'Could not reach Wyzcon Worlds. Check your connection and try again.');
  }
  let data = null;
  try { data = res.status === 204 ? null : await res.json(); } catch { data = null; }
  if (!res.ok) {
    if (res.status === 401 && t && !path.startsWith('/api/auth/login')) token.clear();
    throw new ApiError(res.status, (data && data.detail) || `The server answered ${res.status}.`);
  }
  return data;
}

export const assignmentLink = (code) => `${window.location.origin}/a/${code}`;
