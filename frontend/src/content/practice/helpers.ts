import type { Block } from '../types';

/** Exam-style worked question. `answer` is the letter of the right option; each option carries why it is right or wrong. */
export const q = (setup: string, question: string, answer: 'A' | 'B' | 'C' | 'D', ...options: [text: string, why: string][]): Block =>
  ({ scenario: { setup, question, answer: 'ABCD'.indexOf(answer), options: options.map(([text, why]) => ({ text, why })) } });

/** Reflection question with a hidden answer. */
export const check = (question: string, answer: string): Block => ({ check: { q: question, a: answer } });

/** Related topics. */
export const see = (...ids: string[]): Block => ({ see: ids });
