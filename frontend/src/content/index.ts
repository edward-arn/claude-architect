import d1 from './d1';
import d2 from './d2';
import d3 from './d3';
import d4 from './d4';
import d5 from './d5';
import e1 from './en/d1';
import e2 from './en/d2';
import e3 from './en/d3';
import e4 from './en/d4';
import e5 from './en/d5';
import conceptsPt from './concepts';
import conceptsEn from './en/concepts';
import { tips as tipsPt } from './tips';
import { tips as tipsEn } from './en/tips';
import * as extraPt from './extra';
import * as extraEn from './en/extra';
import practicePt from './practice';
import practiceEn from './en/practice';

export const guide = {
  pt: { domains: [d1, d2, d3, d4, d5], concepts: conceptsPt, practice: practicePt, tips: tipsPt, ...extraPt },
  en: { domains: [e1, e2, e3, e4, e5], concepts: conceptsEn, practice: practiceEn, tips: tipsEn, ...extraEn },
};
