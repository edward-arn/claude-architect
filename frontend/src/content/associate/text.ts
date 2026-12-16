import type { Lang } from '../../i18n';
import type { Block, Video } from '../types';

/** Text in both languages. Content is written once, so the structure cannot differ between them. */
export type Both = { pt: string; en: string };
export const b = (pt: string, en: string): Both => ({ pt, en });

type Localized<T> = T extends Both ? string : T extends object ? { [K in keyof T]: Localized<T[K]> } : T;

/** Replaces every { pt, en } pair with the text of one language. */
export function localize<T>(value: T, lang: Lang): Localized<T> {
  if (Array.isArray(value)) return value.map(item => localize(item, lang)) as Localized<T>;
  if (value && typeof value === 'object') {
    const pair = value as unknown as Partial<Both>;
    if (typeof pair.pt === 'string' && typeof pair.en === 'string') return pair[lang] as Localized<T>;
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, localize(item, lang)])) as Localized<T>;
  }
  return value as Localized<T>;
}

/** A block whose texts may still be in both languages. */
type Draft<T> = T extends string ? string | Both : T extends object ? { [K in keyof T]: Draft<T[K]> } : T;
export type DraftBlock = Draft<Block>;

export type DraftTopic = {
  id: string; priority: 'high' | 'medium' | 'low'; title: Both; summary: Both;
  concept: [Both, Both, Both]; blocks: DraftBlock[]; practice: DraftBlock[]; videos?: Video[];
};
export type DraftDomain = { domain: number; intro: Both; mantra: Both; topics: DraftTopic[] };

/** Worked question: options in order A–D, each with its text and the reason it is right or wrong. */
export const q = (setup: Both, question: Both, answer: 'A' | 'B' | 'C' | 'D', ...options: [text: Both, why: Both][]): DraftBlock =>
  ({ scenario: { setup, question, answer: 'ABCD'.indexOf(answer), options: options.map(([text, why]) => ({ text, why })) } });
export const check = (question: Both, answer: Both): DraftBlock => ({ check: { q: question, a: answer } });
export const see = (...ids: string[]): DraftBlock => ({ see: ids });
