/** Certification being studied. App holds the same value in state, so changing it re-renders the tree. */
export type Cert = 'ccar-f' | 'ccao-f';

const KEY = 'ccarf-cert';
const isCert = (value: unknown): value is Cert => value === 'ccar-f' || value === 'ccao-f';
const stored = (): Cert | null => { try { const c = localStorage.getItem(KEY); return isCert(c) ? c : null; } catch { return null; } };

export let cert: Cert | null = stored();
export function setCert(next: Cert | null) {
  cert = next;
  try { if (next) localStorage.setItem(KEY, next); else localStorage.removeItem(KEY); } catch { /* private mode: keep in memory */ }
}
