import type { Block } from '../../types';
import d1 from './d1.ts';
import d2 from './d2.ts';
import d3 from './d3.ts';
import d4 from './d4.ts';
import d5 from './d5.ts';

/** Worked questions, reflection checks and related topics, by topic id. */
const practice: Record<string, Block[]> = { ...d1, ...d2, ...d3, ...d4, ...d5 };
export default practice;
