import { cert } from './cert';

export type User = { id: number; name: string };

const KEY = 'ccarf-user';
const stored = (): User | null => { try { const u = JSON.parse(localStorage.getItem(KEY) || 'null'); return u && Number.isInteger(u.id) && typeof u.name === 'string' ? u : null; } catch { return null; } };
let current = stored();

export const remembered = () => current;
export function remember(user: User) {
  current = user;
  try { localStorage.setItem(KEY, JSON.stringify(user)); } catch { /* private mode: keep in memory */ }
}
export function forget() {
  current = null;
  try { localStorage.removeItem(KEY); } catch { /* private mode */ }
}

export async function request(path: string, payload?: unknown, method = 'GET') {
  const headers: Record<string, string> = current ? { 'X-User-Id': String(current.id) } : {};
  if (cert) headers['X-Certification'] = cert;
  if (payload !== undefined) headers['Content-Type'] = 'application/json';
  const response = await fetch('/api/' + path, payload === undefined ? { method, headers } : { method: 'POST', headers, body: JSON.stringify(payload) });
  if (response.status === 401) window.dispatchEvent(new Event('ccarf-signout'));
  if (!response.ok) throw Error((await response.json().catch(() => null))?.message || response.statusText);
  return response.json();
}
