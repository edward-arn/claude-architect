export type Lang = 'pt' | 'en';

const KEY = 'ccarf-lang';
const stored = (): Lang => { try { return localStorage.getItem(KEY) === 'en' ? 'en' : 'pt'; } catch { return 'pt'; } };

/** Current UI language. App holds the same value in state, so changing it re-renders the whole tree. */
export let lang: Lang = stored();
export function setLang(next: Lang) {
  lang = next;
  document.documentElement.lang = next === 'pt' ? 'pt-BR' : 'en';
  try { localStorage.setItem(KEY, next); } catch { /* private mode: keep in memory */ }
}
setLang(lang);

export const t = (pt: string, en: string) => lang === 'pt' ? pt : en;
